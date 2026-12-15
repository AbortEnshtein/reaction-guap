"""mentor_requests: произвольное время вместо фиксированной пары

slot («12:10–13:40») → time_from + time_to. Существующие заявки переводятся
разбором строки по тире.

Revision ID: d4e2b8a1c7f5
Revises: c3f1a7d2e9b4
Create Date: 2026-12-16 01:20:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "d4e2b8a1c7f5"
down_revision: Union[str, Sequence[str], None] = "c3f1a7d2e9b4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("mentor_requests", sa.Column("time_from", sa.Time(), nullable=True))
    op.add_column("mentor_requests", sa.Column("time_to", sa.Time(), nullable=True))
    op.execute(
        "UPDATE mentor_requests SET "
        "time_from = split_part(slot, '–', 1)::time, time_to = split_part(slot, '–', 2)::time"
    )
    op.alter_column("mentor_requests", "time_from", nullable=False)
    op.alter_column("mentor_requests", "time_to", nullable=False)
    op.drop_column("mentor_requests", "slot")


def downgrade() -> None:
    op.add_column("mentor_requests", sa.Column("slot", sa.String(length=20), nullable=True))
    op.execute("UPDATE mentor_requests SET slot = to_char(time_from, 'HH24:MI') || '–' || to_char(time_to, 'HH24:MI')")
    op.alter_column("mentor_requests", "slot", nullable=False)
    op.drop_column("mentor_requests", "time_to")
    op.drop_column("mentor_requests", "time_from")
