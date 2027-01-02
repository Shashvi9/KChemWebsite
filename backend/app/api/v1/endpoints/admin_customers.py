from datetime import date, datetime
from typing import Annotated, List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Path, Query
from pydantic import BaseModel, BeforeValidator, Field, field_validator
from sqlalchemy import String, cast, delete, func, insert, or_, select, text
from sqlalchemy.orm import Session

from app.core.auth import get_current_admin
from app.db.models import FOLLOWUP_STAGES, SAMPLE_RESULTS, Customer, CustomerFollowup, CustomerSample
from app.db.session import get_db

router = APIRouter(dependencies=[Depends(get_current_admin)])

MAX_INT = 2**31 - 1
Stage = Literal[FOLLOWUP_STAGES]
Clean = BeforeValidator(lambda v: v.replace("\0", "").strip() if isinstance(v, str) else v)
Str255 = Annotated[str, Clean, Field(max_length=255)]
Name = Annotated[str, Clean, Field(min_length=1, max_length=255)]
PNo = Annotated[int, Path(ge=1, le=MAX_INT)]


class SampleIn(BaseModel):
    inward_no: Optional[int] = Field(None, ge=0, le=MAX_INT)
    sample_date: Optional[date] = None
    product: Str255
    result: Literal[SAMPLE_RESULTS]
    remark: Optional[Annotated[str, Clean, Field(max_length=500)]] = None


class CustomerIn(BaseModel):
    """Omitted fields keep their stored value; null or empty clears it."""
    p_no: int = Field(..., ge=1, le=MAX_INT)
    name: Name
    contact: Optional[Str255] = None
    emails: List[Annotated[str, Clean, Field(min_length=3, max_length=320)]] = Field([], max_length=20)
    city: Optional[Str255] = None
    country: Optional[Str255] = None
    samples: List[SampleIn] = Field(..., max_length=20000)


class UploadIn(BaseModel):
    customers: List[CustomerIn] = Field(..., min_length=1, max_length=5000)

    @field_validator("customers")
    @classmethod
    def _unique(cls, v):
        if len({c.p_no for c in v}) != len(v):
            raise ValueError("The same P_NO appears more than once")
        return v


class UploadChange(BaseModel):
    p_no: int
    name: str
    previous_name: Optional[str] = None
    samples_before: int
    samples_after: int


class UploadOut(BaseModel):
    saved: bool
    changes: List[UploadChange]


class SampleOut(BaseModel):
    id: int
    inward_no: Optional[int] = None
    sample_date: Optional[date] = None
    product: str
    result: str
    remark: Optional[str] = None

    model_config = {"from_attributes": True}


class FollowupIn(BaseModel):
    stage: Stage
    note: Optional[Annotated[str, Clean, Field(max_length=20000)]] = None
    next_follow_up_on: Optional[date] = None


class FollowupOut(BaseModel):
    id: int
    stage: str
    note: Optional[str] = None
    next_follow_up_on: Optional[date] = None
    author: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CustomerOut(BaseModel):
    p_no: int
    name: str
    contact: Optional[str] = None
    emails: List[str]
    city: Optional[str] = None
    country: Optional[str] = None
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class CustomerRow(CustomerOut):
    sample_counts: dict[str, int]
    stage: str
    next_follow_up_on: Optional[date] = None


class CustomerList(BaseModel):
    items: List[CustomerRow]
    total: int
    page: int
    page_size: int
    follow_ups_due: int


class CustomerDetail(CustomerOut):
    samples: List[SampleOut]
    followups: List[FollowupOut]


def _get(db: Session, p_no: int) -> Customer:
    customer = db.get(Customer, p_no)
    if not customer:
        raise HTTPException(404, "Not found")
    return customer


@router.post("/upload", response_model=UploadOut)
def upload(body: UploadIn, confirm: bool = False, db: Session = Depends(get_db)):
    """Preview the upload, or save it in one transaction when confirm=true."""
    if confirm:
        db.execute(text("SELECT pg_advisory_xact_lock(727002)"))
    p_nos = [c.p_no for c in body.customers]
    existing = {c.p_no: c for c in db.scalars(select(Customer).where(Customer.p_no.in_(p_nos)))}
    before = dict(db.execute(select(CustomerSample.p_no, func.count()).where(CustomerSample.p_no.in_(p_nos))
                             .group_by(CustomerSample.p_no)).all())
    changes = [UploadChange(p_no=c.p_no, name=c.name,
                            previous_name=existing[c.p_no].name if c.p_no in existing else None,
                            samples_before=before.get(c.p_no, 0), samples_after=len(c.samples))
               for c in body.customers]
    if not confirm:
        return UploadOut(saved=False, changes=changes)

    for c in body.customers:
        customer = existing.get(c.p_no)
        if not customer:
            customer = Customer(p_no=c.p_no)
            db.add(customer)
        for k, v in c.model_dump(exclude_unset=True, exclude={"p_no", "samples"}).items():
            setattr(customer, k, None if v == "" else v)
        customer.uploaded_at = func.now()
    db.flush()
    db.execute(delete(CustomerSample).where(CustomerSample.p_no.in_(p_nos)))
    rows = [{"p_no": c.p_no, **s.model_dump()} for c in body.customers for s in c.samples]
    if rows:
        db.execute(insert(CustomerSample), rows)
    db.commit()
    return UploadOut(saved=True, changes=changes)


@router.get("/", response_model=CustomerList)
def list_customers(q: Optional[str] = None, due: bool = False, page: int = Query(1, ge=1),
                   page_size: int = Query(25, ge=1, le=200), db: Session = Depends(get_db)):
    latest = (select(CustomerFollowup.p_no, CustomerFollowup.stage, CustomerFollowup.next_follow_up_on)
              .distinct(CustomerFollowup.p_no)
              .order_by(CustomerFollowup.p_no, CustomerFollowup.id.desc()).subquery())
    is_due = latest.c.next_follow_up_on <= date.today()
    qs = (db.query(Customer, latest.c.stage, latest.c.next_follow_up_on)
          .outerjoin(latest, latest.c.p_no == Customer.p_no))
    follow_ups_due = qs.filter(is_due).count()
    term = (q or "").replace("\0", "").strip()
    if term:
        fields = (Customer.name, Customer.contact, Customer.city, Customer.country,
                  func.array_to_string(Customer.emails, " "))
        qs = qs.filter(or_(cast(Customer.p_no, String) == term, *[f.icontains(term, autoescape=True) for f in fields]))
    if due:
        qs = qs.filter(is_due)
    total = qs.count()
    order = (latest.c.next_follow_up_on, Customer.name, Customer.p_no) if due else (Customer.name, Customer.p_no)
    rows = qs.order_by(*order).offset((page - 1) * page_size).limit(page_size).all()

    counts = {c.p_no: dict.fromkeys(SAMPLE_RESULTS, 0) for c, _, _ in rows}
    for p_no, result, n in db.execute(
            select(CustomerSample.p_no, CustomerSample.result, func.count())
            .where(CustomerSample.p_no.in_(counts)).group_by(CustomerSample.p_no, CustomerSample.result)):
        counts[p_no][result] = n
    items = [CustomerRow(**CustomerOut.model_validate(c).model_dump(), sample_counts=counts[c.p_no],
                         stage=stage or "not_contacted", next_follow_up_on=next_on)
             for c, stage, next_on in rows]
    return CustomerList(items=items, total=total, page=page, page_size=page_size, follow_ups_due=follow_ups_due)


@router.get("/{p_no}", response_model=CustomerDetail)
def get_customer(p_no: PNo, db: Session = Depends(get_db)):
    customer = _get(db, p_no)
    samples = db.scalars(select(CustomerSample).where(CustomerSample.p_no == p_no)
                         .order_by(CustomerSample.sample_date.desc().nulls_last(), CustomerSample.id)).all()
    followups = db.scalars(select(CustomerFollowup).where(CustomerFollowup.p_no == p_no)
                           .order_by(CustomerFollowup.id.desc())).all()
    return CustomerDetail(**CustomerOut.model_validate(customer).model_dump(),
                          samples=[SampleOut.model_validate(s) for s in samples],
                          followups=[FollowupOut.model_validate(f) for f in followups])


@router.post("/{p_no}/followups", response_model=FollowupOut, status_code=201)
def add_followup(p_no: PNo, body: FollowupIn, admin: dict = Depends(get_current_admin),
                 db: Session = Depends(get_db)):
    _get(db, p_no)
    followup = CustomerFollowup(p_no=p_no, author=admin["sub"], **body.model_dump())
    db.add(followup)
    db.commit()
    db.refresh(followup)
    return followup
