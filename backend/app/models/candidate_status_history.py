from datetime import datetime

from sqlalchemy import (
    Integer,
    String,
    ForeignKey,
    DateTime,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class CandidateStatusHistory(Base):

    __tablename__ = "candidate_status_history"

    history_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    tce_id: Mapped[int] = mapped_column(
        ForeignKey("tce_candidates.tce_id"),
        nullable=False
    )

    changed_by: Mapped[int | None] = mapped_column(
        ForeignKey("system_users.user_id"),
        nullable=True
    )

    old_status: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    new_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    changed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )
