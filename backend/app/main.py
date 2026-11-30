
from fastapi import FastAPI

app = FastAPI(
    title="A World Away API",
    description="Backend API for the Exoplanet Hunting Project",
    version="1.0.0"
)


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
