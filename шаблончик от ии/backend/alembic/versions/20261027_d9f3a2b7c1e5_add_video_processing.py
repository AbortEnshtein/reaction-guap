"""add video processing: videos fields + processing_jobs

Revision ID: d9f3a2b7c1e5
Revises: c4a7b2e9d1f3
Create Date: 2026-10-27 12:00:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# идентификаторы ревизий
revision: str = 'd9f3a2b7c1e5'
down_revision: Union[str, None] = 'c4a7b2e9d1f3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Применяет миграцию."""

    # --- Новые поля videos (асинхронная обработка) -------------------------
    op.add_column('videos', sa.Column('status', sa.String(length=20), server_default='pending', nullable=False))
    op.add_column('videos', sa.Column('step', sa.String(length=40), nullable=True))
    op.add_column('videos', sa.Column('error_message', sa.Text(), nullable=True))
    op.add_column('videos', sa.Column('duration_seconds', sa.Float(), nullable=True))
    op.add_column('videos', sa.Column('audio_stored_name', sa.String(length=255), nullable=True))
    op.add_column('videos', sa.Column('transcription', sa.Text(), nullable=True))
    op.add_column('videos', sa.Column('transcription_engine', sa.String(length=40), nullable=True))
    op.add_column('videos', sa.Column('transcription_confidence', sa.Float(), nullable=True))
    op.add_column('videos', sa.Column('stt_metrics', sa.JSON(), nullable=True))
    op.add_column('videos', sa.Column('stt_results', sa.JSON(), nullable=True))
    op.add_column('videos', sa.Column('subject_area', sa.String(length=255), nullable=True))
    op.add_column('videos', sa.Column('tags', sa.JSON(), nullable=True))
    op.add_column('videos', sa.Column('processed_at', sa.DateTime(timezone=True), nullable=True))
    op.create_index(op.f('ix_videos_status'), 'videos', ['status'], unique=False)

    # Старые видео уже были сжаты во время загрузки — считаем их обработанными.
    op.execute("UPDATE videos SET status = 'done'")

    # --- Таблица очереди обработки -----------------------------------------
    op.create_table(
        'processing_jobs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('video_id', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=20), server_default='pending', nullable=False),
        sa.Column('step', sa.String(length=40), nullable=True),
        sa.Column('attempts', sa.Integer(), server_default='0', nullable=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('finished_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['video_id'], ['videos.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('video_id', name='uq_processing_jobs_video_id'),
    )
    op.create_index(op.f('ix_processing_jobs_status'), 'processing_jobs', ['status'], unique=False)


def downgrade() -> None:
    """Откатывает миграцию."""
    op.drop_index(op.f('ix_processing_jobs_status'), table_name='processing_jobs')
    op.drop_table('processing_jobs')

    op.drop_index(op.f('ix_videos_status'), table_name='videos')
    op.drop_column('videos', 'processed_at')
    op.drop_column('videos', 'tags')
    op.drop_column('videos', 'subject_area')
    op.drop_column('videos', 'stt_results')
    op.drop_column('videos', 'stt_metrics')
    op.drop_column('videos', 'transcription_confidence')
    op.drop_column('videos', 'transcription_engine')
    op.drop_column('videos', 'transcription')
    op.drop_column('videos', 'audio_stored_name')
    op.drop_column('videos', 'duration_seconds')
    op.drop_column('videos', 'error_message')
    op.drop_column('videos', 'step')
    op.drop_column('videos', 'status')
