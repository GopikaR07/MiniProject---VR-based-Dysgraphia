import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine, SessionLocal
from .routers import children, session, progress
from .services.exercise_service import seed_exercises_if_empty

# Create tables in PostgreSQL
Base.metadata.create_all(bind=engine)

# Seed exercise templates if database is fresh
db = SessionLocal()
try:
    seed_exercises_if_empty(db)
finally:
    db.close()

app = FastAPI(
    title="AI-Based Adaptive Handwriting Rehabilitation API",
    description="2D Prototype for analyzing handwriting characteristics and recommending adaptive exercises.",
    version="1.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(children.router)
app.include_router(session.router)
app.include_router(progress.router)

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "system": "AI-based Adaptive Handwriting Rehabilitation System (2D Prototype)",
        "docs": "/docs"
    }
