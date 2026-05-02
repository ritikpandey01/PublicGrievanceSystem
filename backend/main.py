"""
CivicAI Platform - FastAPI Backend
Smart City Governance Intelligence Platform
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

API server that powers the CivicAI complaint management system.
All business logic is separated into modules:
  - auth.py      → Authentication & JWT management
  - complaints.py → Complaint CRUD & AI predictions
  - admin.py     → Admin analytics, verification, flagging
  - predict.py   → AI prediction engine
  - seed.py      → Database seeding with production data
"""
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import get_settings

# Import routers
from auth import router as auth_router
from complaints import router as complaints_router
from admin import router as admin_router
from seed import router as seed_router
from predict import predict_complaint
from models import PredictRequest, PredictResponse

# ─── App Initialization ──────────────────────────────────────────────

settings = get_settings()

app = FastAPI(
    title="CivicAI - Smart City Command Center API",
    description="AI-powered Civic Intelligence Platform for Government Complaint Management",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS Middleware ──────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Register Routers ────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(admin_router)
app.include_router(seed_router)


# ─── Root & Health ────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "platform": "CivicAI - Smart City Command Center",
        "version": "2.0.0",
        "status": "operational",
        "docs": "/docs",
        "endpoints": {
            "auth": "/api/auth",
            "complaints": "/api/complaints",
            "admin": "/api/admin",
            "seed": "/api/seed",
            "predict": "/api/predict",
        },
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "civicai-backend"}


# ─── Prediction Endpoint (standalone) ─────────────────────────────────

@app.post("/api/predict", response_model=PredictResponse)
async def predict_endpoint(req: PredictRequest):
    """Run AI prediction on complaint text"""
    return predict_complaint(req)


# ─── Server Entry Point ──────────────────────────────────────────────

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=True,
    )
