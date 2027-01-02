"""Customers, their samples and follow-up history.

Revision ID: 0007
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "customers",
        sa.Column("p_no", sa.Integer, primary_key=True, autoincrement=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("contact", sa.String(255)),
        sa.Column("emails", postgresql.ARRAY(sa.String(320)), nullable=False, server_default="{}"),
        sa.Column("city", sa.String(255)),
        sa.Column("country", sa.String(255)),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_table(
        "customer_samples",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("p_no", sa.Integer, sa.ForeignKey("customers.p_no", ondelete="CASCADE"), nullable=False),
        sa.Column("inward_no", sa.Integer),
        sa.Column("sample_date", sa.Date),
        sa.Column("product", sa.String(255), nullable=False),
        sa.Column("result", sa.String(16), nullable=False),
        sa.Column("remark", sa.String(500)),
        sa.CheckConstraint("result IN ('approved', 'pending', 'not_approved')", name="ck_customer_samples_result"),
    )
    op.create_index("ix_customer_samples_p_no", "customer_samples", ["p_no"])
    op.create_table(
        "customer_followups",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("p_no", sa.Integer, sa.ForeignKey("customers.p_no", ondelete="RESTRICT"), nullable=False),
        sa.Column("stage", sa.String(16), nullable=False),
        sa.Column("note", sa.Text),
        sa.Column("next_follow_up_on", sa.Date),
        sa.Column("author", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("stage IN ('not_contacted', 'email_prepared', 'email_sent', 'replied', "
                           "'order_received', 'closed_no_order')", name="ck_customer_followups_stage"),
    )
    op.create_index("ix_customer_followups_p_no_id", "customer_followups", ["p_no", "id"])


def downgrade():
    op.drop_table("customer_followups")
    op.drop_table("customer_samples")
    op.drop_table("customers")
