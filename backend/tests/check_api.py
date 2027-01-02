"""Self-check for the API against a throwaway Postgres DB (needs ARRAY/JSONB, so not SQLite).

Builds the schema with `alembic upgrade head` (also exercises the baseline on an empty DB),
loads a tiny fixture, and checks forms + catalog behaviour. Never point it at Neon: it drops tables.

  TEST_DATABASE_URL=postgresql+psycopg2://postgres@/kchem_test?host=/tmp&port=54329 python tests/check_api.py
"""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
url = os.environ.get("TEST_DATABASE_URL") or sys.exit("TEST_DATABASE_URL is not set")
assert "neon.tech" not in url, "refusing to run destructive checks against Neon"
os.environ["DATABASE_URL"] = url
# Empty, not unset: load_dotenv() never overrides an existing variable, so a local .env can't leak in.
os.environ["RESEND_API_KEY"] = ""  # email "fails": leads must still be saved
os.environ["JWT_SECRET"] = ""
os.environ["ADMIN_USERNAME"], os.environ["ADMIN_PASSWORD"] = "admin", "pw"
sys.path.insert(0, str(ROOT))

from sqlalchemy import create_engine, text  # noqa: E402

from app.db.session import database_url  # noqa: E402

eng = create_engine(database_url())
with eng.begin() as c:
    c.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public"))
subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=ROOT, check=True, capture_output=True)

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

with eng.begin() as c:
    c.execute(text("INSERT INTO categories (id, name, slug) VALUES (1, 'Dyes & Intermediates', 'dyes-intermediates')"))
    c.execute(text("INSERT INTO subcategories (id, category_id, name, slug) VALUES "
                   "(10, 1, 'Acid Dyes', 'acid-dyes'), (11, 1, 'Levelling Dyes', 'levelling-dyes'), (12, 1, 'Empty', 'empty')"))
    c.execute(text("INSERT INTO products (id, name, slug, subcategory_id, category_id) "
                   "SELECT g, 'Acid Test ' || g, 'acid-test-' || g, 10, 1 FROM generate_series(1, 150) g"))
    c.execute(text("UPDATE products SET name = 'Acid Red 18', cas_number = '2611-82-7', "
                   "ci_name = 'Acid Red 18', synonyms = '{Ponceau 4R}', specs = '{\"strength\": [\"100%\", \"150%\"], \"_sources\": {\"strength\": \"x\"}}' "
                   "WHERE id = 1"))
    c.execute(text("INSERT INTO cas_aliases (product_id, cas_number) VALUES (1, '12345-67-8')"))
    c.execute(text("INSERT INTO applications (id, name, slug) VALUES (1, 'Wool Dyeing', 'wool-dyeing')"))
    c.execute(text("INSERT INTO product_applications (product_id, application_id) VALUES (1, 1)"))
    c.execute(text("UPDATE products SET is_active = false WHERE id = 2"))
    c.execute(text("UPDATE products SET cas_number = '53026-69-9' WHERE id = 3"))  # fails the check digit
    c.execute(text("UPDATE products SET name = 'Product Name' WHERE id = 4"))      # spreadsheet header row
    c.execute(text("INSERT INTO product_subcategories (product_id, subcategory_id) SELECT id, 10 FROM products"))
    c.execute(text("INSERT INTO product_subcategories (product_id, subcategory_id) VALUES (1, 11)"))

cl = TestClient(app)
api = "/api/v1"

# Catalog
assert cl.get("/health").json() == {"status": "ok"}
subs = cl.get(f"{api}/categories/dyes-intermediates/subcategories").json()
assert [(x["slug"], x["product_count"]) for x in subs] == [("acid-dyes", 149), ("levelling-dyes", 1)], subs  # empty hidden
ov = cl.get(f"{api}/categories/overview").json()
assert [(c["slug"], c["product_count"], len(c["subcategories"])) for c in ov] == [("dyes-intermediates", 149, 2)], ov
acid = cl.get(f"{api}/products/?category_slug=dyes-intermediates&subcategory_slug=acid-dyes").json()
assert len(acid) == 149, len(acid)  # no 100 cap; inactive product hidden
lev = cl.get(f"{api}/products/?category_slug=dyes-intermediates&subcategory_slug=levelling-dyes").json()
assert [p["name"] for p in lev] == ["Acid Red 18"]  # same product listed under a second grade
assert lev[0]["attributes"] == {"cas": "2611-82-7 / 12345-67-8", "also_known_as": "Ponceau 4R",
                                "applications": "Wool Dyeing", "strength": "100%, 150%"}, lev[0]
for q in ["ponceau", "2611-82-7", "12345-67-8", "acid red 18", "red 18"]:
    assert [p["id"] for p in cl.get(f"{api}/products/search", params={"q": q}).json()] == [1], q
assert cl.get(f"{api}/products/search", params={"q": "%_"}).json() == []  # LIKE wildcards are escaped

# Product pages
d = cl.get(f"{api}/products/by-slug/acid-test-1").json()
assert d["name"] == "Acid Red 18" and d["indexable"] is True, d
assert [r["slug"] for r in d["ranges"]] == ["acid-dyes", "levelling-dyes"], d["ranges"]  # primary range first
assert len(d["related"]) == 12 and d["related"][0]["slug"] == "acid-test-3", d["related"][:2]  # nearest neighbours
assert "acid-test-2" not in [r["slug"] for r in d["related"]]  # inactive excluded
assert cl.get(f"{api}/products/by-slug/acid-test-2").status_code == 404  # inactive
assert cl.get(f"{api}/products/by-slug/nope").status_code == 404
assert cl.get(f"{api}/products/by-slug/acid-test-3").json()["indexable"] is False  # bad CAS -> noindex
assert cl.get(f"{api}/products/by-slug/acid-test-4").json()["indexable"] is False  # header row -> noindex
exp = cl.get(f"{api}/products/static-export").json()
assert len(exp) == 149 and sum(not x["indexable"] for x in exp) == 2, (len(exp), sum(not x["indexable"] for x in exp))

# Industry pages
apps = cl.get(f"{api}/products/applications").json()
assert apps == [{"name": "Wool Dyeing", "slug": "wool-dyeing", "product_count": 1}], apps
assert [p["name"] for p in cl.get(f"{api}/products/by-application", params={"slugs": "wool-dyeing,nope"}).json()] == ["Acid Red 18"]
assert cl.get(f"{api}/products/by-application", params={"slugs": "nope"}).json() == []

# Forms
H = {"x-forwarded-for": "1.1.1.1"}
inq = {"name": "Ana", "email": "ana@example.com", "subject": "Price", "message": "Need 500 kg Acid Red 18", "country": "Brazil"}
r = cl.post(f"{api}/inquiries/", json=inq, headers=H)
assert r.status_code == 200 and r.json()["id"], r.text
with eng.connect() as c:
    assert tuple(c.execute(text("SELECT type, country, email_sent FROM leads")).one()) == ("inquiry", "Brazil", False)  # saved though email failed
assert cl.post(f"{api}/inquiries/", json={**inq, "website": "spam"}, headers=H).json()["status"] == "ok"
with eng.connect() as c:
    assert c.execute(text("SELECT count(*) FROM leads")).scalar() == 1  # honeypot not saved
for _ in range(4):
    cl.post(f"{api}/inquiries/", json=inq, headers=H)
assert cl.post(f"{api}/inquiries/", json=inq, headers=H).status_code == 429  # 6th in 10 min
assert cl.post(f"{api}/inquiries/", json=inq, headers={"x-forwarded-for": "2.2.2.2"}).status_code == 200
assert cl.post(f"{api}/inquiries/", json={**inq, "message": "x" * 6000}, headers={"x-forwarded-for": "3.3.3.3"}).status_code == 422

sr = {"product_name": "Acid Red 18", "name": "Bo", "company": "Dhaka Dye Co", "email": "bo@example.com", "country": "Bangladesh"}
assert cl.post(f"{api}/sample-requests/", json=sr, headers=H).status_code == 200  # search page: no category
assert cl.post(f"{api}/sample-requests/", json={**sr, "product_id": 99999}, headers={"x-forwarded-for": "4.4.4.4"}).status_code == 200
with eng.connect() as c:
    rows = c.execute(text("SELECT category_slug, product_id FROM leads WHERE type = 'sample' ORDER BY id")).all()
    assert [tuple(r) for r in rows] == [("search", None), ("search", None)], rows  # unknown product id dropped, lead kept

assert cl.post(f"{api}/admin/auth/login", json={"username": "admin", "password": "pw"}).status_code == 500  # right creds, no JWT_SECRET
assert cl.post(f"{api}/admin/auth/login", json={"username": "admin", "password": "nope"}).status_code == 401
assert cl.get(f"{api}/admin/leads/").status_code in (401, 403)

# Admin leads (with a configured secret)
import app.core.auth as auth  # noqa: E402
auth.JWT_SECRET = "t" * 40
tok = cl.post(f"{api}/admin/auth/login", json={"username": "admin", "password": "pw"}, headers={"x-forwarded-for": "9.9.9.9"}).json()["access_token"]
A = {"Authorization": f"Bearer {tok}"}
L = f"{api}/admin/leads/"
r = cl.get(L, headers=A).json()
assert r["total"] == 8 and r["status_counts"]["new"] == 8 and r["follow_ups_due"] == 0, r  # 6 inquiries + 2 samples

r = cl.post(L, headers=A, json={"type": "whatsapp", "source": "whatsapp", "name": "Nguyen", "phone": "+84 90 000 0000",
                                "country": "Vietnam", "product_name": "Reactive Red 195", "follow_up_on": "2000-01-01"})
assert r.status_code == 201, r.text
wa = r.json()["id"]
assert cl.post(L, headers=A, json={"type": "whatsapp", "source": "whatsapp", "name": "No contact"}).status_code == 422
assert cl.post(L, headers=A, json={"type": "fax", "source": "whatsapp", "name": "x", "phone": "1"}).status_code == 422

r = cl.get(L, headers=A, params={"due": True}).json()
assert [i["id"] for i in r["items"]] == [wa] and r["follow_ups_due"] == 1
assert cl.patch(f"{L}{wa}", headers=A, json={"status": "quoted", "notes": "=HYPERLINK(evil)"}).json()["status"] == "quoted"
assert cl.patch(f"{L}{wa}", headers=A, json={"status": "maybe"}).status_code == 422
assert cl.patch(f"{L}{wa}", headers=A, json={"phone": ""}).status_code == 422  # would leave no contact
r = cl.get(L, headers=A, params={"status": "quoted"}).json()
assert r["total"] == 1 and r["status_counts"]["new"] == 8  # counts ignore the status filter
assert cl.get(L, headers=A, params={"q": "vietnam"}).json()["total"] == 1
assert cl.get(L, headers=A, params={"sort": "password"}).status_code == 400
csv_text = cl.get(f"{L}export/csv", headers=A, params={"type": "whatsapp"}).text
assert csv_text.splitlines()[0].startswith("id,created_at,type") and "'=HYPERLINK(evil)" in csv_text  # formula neutralised

# Admin customers
C = f"{api}/admin/customers/"
for method, path in [("get", C), ("get", f"{C}235"), ("post", f"{C}upload"), ("post", f"{C}235/followups")]:
    assert getattr(cl, method)(path).status_code in (401, 403), (method, path)

dup = {"inward_no": 20279, "sample_date": "2011-04-26", "product": "ACID RED 52", "result": "approved", "remark": "SHIPPED"}
cust = {"p_no": 235, "name": "Dye House\x00 ", "contact": "Mr A", "emails": ["a@example.com", "b@example.com"],
        "city": "Dhaka", "country": "Bangladesh",
        "samples": [dup, dup, {"product": "ACID BLUE 9", "result": "pending"}]}
other = {"p_no": 300, "name": "100% Silk", "samples": [{"product": "ACID RED 18", "result": "not_approved"}]}


def up(*customers, confirm=True):
    return cl.post(f"{C}upload", headers=A, params={"confirm": confirm}, json={"customers": list(customers)})


r = cl.post(f"{C}upload", headers=A, json={"customers": [cust]}).json()
assert r == {"saved": False, "changes": [{"p_no": 235, "name": "Dye House", "previous_name": None,
                                          "samples_before": 0, "samples_after": 3}]}, r
assert cl.get(C, headers=A).json()["total"] == 0
assert up(cust, other).json()["saved"] is True
assert up(cust, other).status_code == 200
d = cl.get(f"{C}235", headers=A).json()
assert d["name"] == "Dye House" and len(d["samples"]) == 3 and d["samples"][-1]["sample_date"] is None, d

F = f"{C}235/followups"
assert cl.post(F, headers=A, json={"stage": "email_sent", "note": "first", "next_follow_up_on": "2000-01-01"}).status_code == 201
assert cl.post(F, headers=A, json={"stage": "maybe"}).status_code == 422
assert cl.post(f"{C}999/followups", headers=A, json={"stage": "replied"}).status_code == 404
r = cl.get(C, headers=A, params={"due": True}).json()
assert [i["p_no"] for i in r["items"]] == [235] and r["follow_ups_due"] == 1, r
assert r["items"][0]["sample_counts"] == {"approved": 2, "pending": 1, "not_approved": 0}, r
assert r["items"][0]["stage"] == "email_sent", r

r = up({"p_no": 235, "name": "Renamed", "country": None, "samples": [dup]}).json()["changes"][0]
assert (r["previous_name"], r["samples_before"], r["samples_after"]) == ("Dye House", 3, 1), r
d = cl.get(f"{C}235", headers=A).json()
assert d["emails"] == cust["emails"] and d["country"] is None and len(d["samples"]) == 1, d
assert [(f["note"], f["author"]) for f in d["followups"]] == [("first", "admin")], d
assert len(cl.get(f"{C}300", headers=A).json()["samples"]) == 1

assert cl.post(F, headers=A, json={"stage": "replied", "note": "second"}).status_code == 201
assert [f["note"] for f in cl.get(f"{C}235", headers=A).json()["followups"]] == ["second", "first"]
assert cl.get(C, headers=A).json()["follow_ups_due"] == 0

for q, found in [("b@example", [235]), ("300", [300]), ("100%", [300]), ("%", [300]), ("zzz", [])]:
    assert [i["p_no"] for i in cl.get(C, headers=A, params={"q": q}).json()["items"]] == found, q
assert up(cust, cust).status_code == 422
assert up({**cust, "samples": [{**dup, "result": "maybe"}]}).status_code == 422
assert cl.get(f"{C}999", headers=A).status_code == 404

from sqlalchemy.exc import DBAPIError  # noqa: E402

with eng.begin() as c:
    c.execute(text("ALTER TABLE customer_samples ADD CONSTRAINT boom CHECK (product <> 'BOOM')"))
try:
    up({"p_no": 235, "name": "Half saved", "samples": [{**dup, "product": "BOOM"}]})
    raise SystemExit("upload should have failed")
except DBAPIError:
    pass
d = cl.get(f"{C}235", headers=A).json()
assert d["name"] == "Renamed" and len(d["samples"]) == 1, d
print("ok")
