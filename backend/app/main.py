from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.config import settings
from app.database.connection import db_manager
from app.routers import (
    auth,
    profile,
    scholarships,
    readiness,
    dashboard,
    notifications,
    documents,
    agents
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("uvicorn")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing AI Scholarship Advisor Agent Backend...")
    await db_manager.connect_db()
    yield
    logger.info("Shutting down backend services...")

app = FastAPI(
    title="AI Scholarship Advisor Agent API",
    description="Production FastAPI backend powered by Gemini 2.5 Flash & Motor MongoDB.",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(scholarships.router)
app.include_router(readiness.router)
app.include_router(dashboard.router)
app.include_router(notifications.router)
app.include_router(documents.router)
app.include_router(agents.router)

@app.get("/")
async def root():
    return {
        "status": "online",
        "app_name": "AI Scholarship Advisor Agent",
        "version": "1.0.0",
        "ai_model": settings.GEMINI_MODEL,
        "database_type": "MongoDB Motor Driver" if not db_manager.is_mock else "Resilient In-Memory DB",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
