from datetime import datetime

from sqlalchemy import (
    Integer,
    String,
    Text,
    ForeignKey,
    UniqueConstraint,
    DateTime,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Review(Base):

    __tablename__ = "reviews"

    __table_args__ = (
        UniqueConstraint(
            "tce_id",
            "user_id",
            name="uq_reviews_tce_user"
        ),
    )

    review_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    tce_id: Mapped[int] = mapped_column(
        ForeignKey("tce_candidates.tce_id"),
        nullable=False
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("system_users.user_id"),
        nullable=False
    )

    verdict: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    reviewed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )
