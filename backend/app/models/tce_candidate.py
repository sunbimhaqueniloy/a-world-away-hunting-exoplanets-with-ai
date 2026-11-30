from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Numeric,
    ForeignKey,
    CheckConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class TCECandidate(Base):

    __tablename__ = "tce_candidates"

    __table_args__ = (
        CheckConstraint(
            "period > 0",
            name="ck_tce_candidates_positive_period"
        ),
        CheckConstraint(
            "depth > 0",
            name="ck_tce_candidates_positive_depth"
        ),
    )

    tce_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    star_id: Mapped[int] = mapped_column(
        ForeignKey("stars.star_id"),
        nullable=False
    )

    batch_id: Mapped[int] = mapped_column(
        ForeignKey("import_batches.batch_id"),
        nullable=False
    )

    sector: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    period: Mapped[Decimal] = mapped_column(
        Numeric(16, 8),
        nullable=False
    )

    depth: Mapped[Decimal] = mapped_column(
        Numeric(20, 8),
        nullable=False
    )

    nasa_label: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
