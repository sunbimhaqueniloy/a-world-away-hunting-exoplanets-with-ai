
from fastapi import FastAPI, HTTPException
from sqlalchemy import text

from app.database import engine
from app.routes.candidates import router as candidates_router

app = FastAPI(
    title="A World Away API",
    description="Backend API for the Exoplanet Hunting Project",
    version="1.0.0"
)

app.include_router(candidates_router)


@app.get("/")
def root():
    return {
        "message": "A World Away API is running!"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "Backend is healthy"
    }


@app.get("/api/health/database")
def database_health():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT version()"))
            version = result.scalar()

        return {
            "status": "ok",
            "database": "connected",
            "version": version
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Database connection failed: {str(error)}"
        )
