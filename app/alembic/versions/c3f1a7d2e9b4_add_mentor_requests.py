"""add mentor_requests

Заменяет две миграции из ветки Moiseev_branch (b486b9c73630, 936720d14776): они
ответвлялись от 5918cbc40feb параллельно основной цепочке и создавали таблицу
requests, а вторая убирала внешний ключ на автора. Здесь таблица сразу с ключами.

Revision ID: c3f1a7d2e9b4
Revises: 15e27a144bee
Create Date: 2026-12-15 23:40:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c3f1a7d2e9b4"
down_revision: Union[str, Sequence[str], None] = "15e27a144bee"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "mentor_requests",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("topic", sa.String(length=50), nullable=False),
        sa.Column("description", sa.String(length=2000), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("slot", sa.String(length=20), nullable=False),
        sa.Column("place", sa.String(length=100), nullable=False),
        sa.Column(
            "status",
            sa.Enum("pending", "accepted", "confirmed", "rejected", name="mentorrequeststatus", native_enum=False, length=20),
            server_default="pending",
            nullable=False,
        ),
        sa.Column("who_accepted", sa.Uuid(), nullable=True),
        sa.Column("reject_reason", sa.String(length=500), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["who_accepted"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_mentor_requests_user_id"), "mentor_requests", ["user_id"])
    op.create_index(op.f("ix_mentor_requests_who_accepted"), "mentor_requests", ["who_accepted"])


def downgrade() -> None:
    op.drop_index(op.f("ix_mentor_requests_who_accepted"), table_name="mentor_requests")
    op.drop_index(op.f("ix_mentor_requests_user_id"), table_name="mentor_requests")
    op.drop_table("mentor_requests")
