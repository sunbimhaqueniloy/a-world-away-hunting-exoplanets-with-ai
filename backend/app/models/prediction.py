from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Numeric,
    ForeignKey,
    CheckConstraint,
    DateTime,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Prediction(Base):

    __tablename__ = "predictions"

    __table_args__ = (
        CheckConstraint(
            "confidence >= 0 AND confidence <= 1",
            name="ck_predictions_confidence"
        ),
    )

    prediction_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    tce_id: Mapped[int] = mapped_column(
        ForeignKey("tce_candidates.tce_id"),
        nullable=False
    )

    model_id: Mapped[int] = mapped_column(
        ForeignKey("model_versions.model_id"),
        nullable=False
    )

    predicted_class: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    confidence: Mapped[Decimal] = mapped_column(
        Numeric(5, 4),
        nullable=False
    )

    predicted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )
