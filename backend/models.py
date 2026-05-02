"""
CivicAI Platform - Pydantic Models
All request/response schemas for the API
"""
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from enum import Enum


# ─── Enums ────────────────────────────────────────────────────────────

class AppRole(str, Enum):
    super_admin = "super_admin"
    dept_admin = "dept_admin"
    citizen = "citizen"


class DepartmentType(str, Enum):
    Water = "Water"
    Sanitation = "Sanitation"
    Road = "Road"
    Electrical = "Electrical"
    Parks = "Parks"
    Health = "Health"


class PriorityType(str, Enum):
    Low = "Low"
    Medium = "Medium"
    High = "High"
    Critical = "Critical"


class ComplaintStatus(str, Enum):
    Open = "Open"
    InProgress = "In Progress"
    Resolved = "Resolved"
    Closed = "Closed"
    Escalated = "Escalated"


class ComplaintSource(str, Enum):
    web = "web"
    whatsapp = "whatsapp"
    kiosk = "kiosk"


# ─── Auth Models ──────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: str
    role: Literal["dept_admin", "citizen"]
    department: Optional[DepartmentType] = None


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    user_id: str
    email: str
    role: str
    full_name: str
    department: Optional[str] = None
    is_verified: bool = True


class UserProfile(BaseModel):
    id: str
    user_id: str
    full_name: str
    email: str
    department: Optional[str] = None
    is_verified: bool = False
    created_at: Optional[str] = None


# ─── Complaint Models ────────────────────────────────────────────────

class ComplaintCreate(BaseModel):
    original_text: str
    department: DepartmentType
    category: str
    source: ComplaintSource = ComplaintSource.web
    area: str


class ComplaintUpdate(BaseModel):
    priority: Optional[PriorityType] = None
    department: Optional[DepartmentType] = None
    status: Optional[ComplaintStatus] = None
    actual_category: Optional[str] = None
    actual_priority: Optional[PriorityType] = None
    actual_department: Optional[DepartmentType] = None


class ComplaintResponse(BaseModel):
    id: str
    citizen_id: str
    original_text: str
    translated_text: Optional[str] = None
    detected_language: Optional[str] = None
    category: str
    predicted_category: Optional[str] = None
    predicted_priority: Optional[str] = None
    predicted_department: Optional[str] = None
    actual_category: Optional[str] = None
    actual_priority: Optional[str] = None
    actual_department: Optional[str] = None
    priority: str
    department: str
    status: str
    source: str
    location: Optional[str] = None
    area: Optional[str] = None
    risk_score: Optional[int] = 0
    sla_deadline: Optional[str] = None
    ai_suggested_action: Optional[str] = None
    prediction_validated: Optional[bool] = False
    prediction_correct: Optional[bool] = None
    validated_by: Optional[str] = None
    is_user_flagged: Optional[bool] = False
    flagged_by: Optional[str] = None
    flag_notes: Optional[str] = None
    created_at: str
    updated_at: str
    citizen_name: Optional[str] = None
    citizen_email: Optional[str] = None


class PredictionValidation(BaseModel):
    is_correct: bool


class PredictionCorrection(BaseModel):
    priority: PriorityType
    department: DepartmentType
    category: str
    status: ComplaintStatus


# ─── Flagged Users ────────────────────────────────────────────────────

class FlagUserRequest(BaseModel):
    citizen_id: str
    reason: Optional[str] = "Flagged by admin"
    notes: Optional[str] = None


class FlaggedUserResponse(BaseModel):
    id: str
    citizen_id: str
    flagged_by: str
    reason: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool = True
    created_at: str
    citizen_name: Optional[str] = None
    citizen_email: Optional[str] = None


# ─── Admin Verification ──────────────────────────────────────────────

class AdminVerifyAction(BaseModel):
    action: Literal["verify", "reject"]


# ─── Analytics / Command Center ──────────────────────────────────────

class CommandCenterData(BaseModel):
    total: int
    resolved: int
    unresolved: int
    resolved_pct: int
    citizens: int
    avg_per_user: str
    by_priority: list
    by_dept: list
    by_category: list
    hotspots: list
    by_date: list
    top_users: list
    high_risk: list
    insights: list
    peak_day: Optional[dict] = None


class ModelAccuracyData(BaseModel):
    total: int
    correct: int
    accuracy: int
    corrections: int
    trend: list
    category_accuracy: list


# ─── Prediction ──────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    text: str
    department: Optional[str] = None
    category: Optional[str] = None


class PredictResponse(BaseModel):
    detected_language: str = "en"
    translated_text: str = ""
    category: str = ""
    priority: str = "Medium"
    department: str = "Water"
    risk_score: int = 35
    ai_suggested_action: str = "Assign to department for review"
