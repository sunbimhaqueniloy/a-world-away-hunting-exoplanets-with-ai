from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.tce_candidate import TCECandidate
from app.models.star import Star
from app.models.import_batch import ImportBatch
from app.models.mission import Mission

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/api/candidates")
def get_candidates(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    total = db.scalar(
        select(func.count()).select_from(TCECandidate)
    )

    stmt = (
        select(
            TCECandidate.tce_id,
            TCECandidate.sector,
            TCECandidate.period,
            TCECandidate.depth,
            TCECandidate.nasa_label,
            TCECandidate.status,

            Star.star_id,
            Star.catalog_name,
            Star.catalog_star_id,
            Star.star_name,
            Star.stellar_temp,

            ImportBatch.batch_id,
            Mission.mission_name,
        )
        .join(Star, TCECandidate.star_id == Star.star_id)
        .join(
            ImportBatch,
            TCECandidate.batch_id == ImportBatch.batch_id,
        )
        .join(
            Mission,
            ImportBatch.mission_id == Mission.mission_id,
        )
        .order_by(TCECandidate.tce_id)
        .limit(limit)
        .offset(offset)
    )

    rows = db.execute(stmt).mappings().all()

    items = []

    for row in rows:
        items.append({
            "tce_id": row["tce_id"],
            "sector": row["sector"],
            "period": row["period"],
            "depth": row["depth"],
            "nasa_label": row["nasa_label"],
            "status": row["status"],
            "mission_name": row["mission_name"],
            "batch_id": row["batch_id"],
            "star": {
                "star_id": row["star_id"],
                "catalog_name": row["catalog_name"],
                "catalog_star_id": row["catalog_star_id"],
                "star_name": row["star_name"],
                "stellar_temp": row["stellar_temp"],
            },
        })

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": items,
    }
