"""
CivicAI Platform - Complaints Routes
CRUD operations for complaints, validation, flagging, corrections
"""
from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional
from datetime import datetime, timezone, timedelta
from database import get_supabase
from models import (
    ComplaintCreate, ComplaintUpdate, ComplaintResponse,
    PredictionValidation, PredictionCorrection,
    FlagUserRequest, FlaggedUserResponse,
)
from auth import get_current_user, require_role
from predict import predict_complaint
from models import PredictRequest

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])


def _calculate_sla_deadline(priority: str) -> str:
    """Calculate SLA deadline based on priority"""
    hours_map = {"Critical": 4, "High": 24, "Medium": 72, "Low": 168}
    hours = hours_map.get(priority, 72)
    deadline = datetime.now(timezone.utc) + timedelta(hours=hours)
    return deadline.isoformat()


@router.get("/", response_model=list[ComplaintResponse])
async def list_complaints(
    priority: Optional[str] = None,
    status: Optional[str] = None,
    department: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(default=500, le=1000),
    user: dict = Depends(get_current_user),
):
    """List complaints based on user role with optional filters"""
    sb = get_supabase()

    query = sb.table("complaints").select("*").order("created_at", desc=True).limit(limit)

    # Role-based filtering
    if user["role"] == "citizen":
        query = query.eq("citizen_id", user["user_id"])
    elif user["role"] == "dept_admin" and user.get("department"):
        query = query.eq("department", user["department"])

    # Apply filters
    if priority:
        query = query.eq("priority", priority)
    if status:
        query = query.eq("status", status)
    if department and user["role"] != "dept_admin":
        query = query.eq("department", department)

    result = query.execute()
    complaints = result.data or []

    # Fetch citizen profiles for admin views
    if user["role"] in ["super_admin", "dept_admin"] and complaints:
        citizen_ids = list(set(c["citizen_id"] for c in complaints))
        profiles_res = sb.table("profiles").select("user_id, full_name, email").in_("user_id", citizen_ids).execute()
        profile_map = {p["user_id"]: p for p in (profiles_res.data or [])}

        for c in complaints:
            prof = profile_map.get(c["citizen_id"], {})
            c["citizen_name"] = prof.get("full_name", "Unknown")
            c["citizen_email"] = prof.get("email", "")

    # Apply text search (client-side since Supabase free tier has limited FTS)
    if search:
        search_lower = search.lower()
        complaints = [
            c for c in complaints
            if search_lower in (c.get("translated_text", "") or "").lower()
            or search_lower in (c.get("category", "") or "").lower()
            or search_lower in (c.get("citizen_name", "") or "").lower()
        ]

    return complaints


@router.get("/{complaint_id}", response_model=ComplaintResponse)
async def get_complaint(complaint_id: str, user: dict = Depends(get_current_user)):
    """Get single complaint details"""
    sb = get_supabase()
    result = sb.table("complaints").select("*").eq("id", complaint_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint = result.data

    # Check access
    if user["role"] == "citizen" and complaint["citizen_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    if user["role"] == "dept_admin" and complaint["department"] != user.get("department"):
        raise HTTPException(status_code=403, detail="Access denied")

    return complaint


@router.post("/", response_model=ComplaintResponse)
async def create_complaint(req: ComplaintCreate, user: dict = Depends(require_role("citizen"))):
    """Submit a new complaint with AI predictions"""
    sb = get_supabase()

    # Run AI prediction
    prediction = predict_complaint(PredictRequest(
        text=req.original_text,
        department=req.department.value,
        category=req.category,
    ))

    sla_deadline = _calculate_sla_deadline(prediction.priority)

    complaint_data = {
        "citizen_id": user["user_id"],
        "original_text": req.original_text,
        "translated_text": prediction.translated_text or req.original_text,
        "detected_language": prediction.detected_language or "en",
        "category": prediction.category or req.category,
        "predicted_category": prediction.category or req.category,
        "predicted_priority": prediction.priority,
        "predicted_department": req.department.value,
        "priority": prediction.priority,
        "department": req.department.value,
        "source": req.source.value,
        "area": req.area,
        "risk_score": prediction.risk_score,
        "sla_deadline": sla_deadline,
        "ai_suggested_action": prediction.ai_suggested_action,
        "status": "Open",
    }

    result = sb.table("complaints").insert(complaint_data).execute()
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create complaint")

    return result.data[0]


@router.patch("/{complaint_id}", response_model=ComplaintResponse)
async def update_complaint(
    complaint_id: str,
    req: ComplaintUpdate,
    user: dict = Depends(require_role("super_admin", "dept_admin")),
):
    """Update complaint fields (admin only)"""
    sb = get_supabase()
    update_data = req.dict(exclude_none=True)

    # Convert enums to strings
    for key, val in update_data.items():
        if hasattr(val, "value"):
            update_data[key] = val.value

    result = sb.table("complaints").update(update_data).eq("id", complaint_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Complaint not found")

    return result.data[0]


@router.post("/{complaint_id}/validate")
async def validate_prediction(
    complaint_id: str,
    req: PredictionValidation,
    user: dict = Depends(require_role("super_admin", "dept_admin")),
):
    """Validate AI prediction as correct or incorrect"""
    sb = get_supabase()
    sb.table("complaints").update({
        "prediction_validated": True,
        "prediction_correct": req.is_correct,
        "validated_by": user["user_id"],
    }).eq("id", complaint_id).execute()

    return {"message": "Prediction validated", "is_correct": req.is_correct}


@router.post("/{complaint_id}/correct")
async def correct_prediction(
    complaint_id: str,
    req: PredictionCorrection,
    user: dict = Depends(require_role("super_admin", "dept_admin")),
):
    """Correct AI prediction with admin's values"""
    sb = get_supabase()

    # Get original complaint
    orig = sb.table("complaints").select("*").eq("id", complaint_id).single().execute()
    if not orig.data:
        raise HTTPException(status_code=404, detail="Complaint not found")

    original = orig.data

    # Update complaint
    sb.table("complaints").update({
        "priority": req.priority.value,
        "department": req.department.value,
        "actual_category": req.category,
        "actual_priority": req.priority.value,
        "actual_department": req.department.value,
        "status": req.status.value,
        "prediction_correct": False,
        "prediction_validated": True,
        "validated_by": user["user_id"],
    }).eq("id", complaint_id).execute()

    # Log correction
    sb.table("prediction_corrections").insert({
        "complaint_id": complaint_id,
        "admin_id": user["user_id"],
        "original_category": original.get("predicted_category"),
        "corrected_category": req.category,
        "original_priority": original.get("predicted_priority"),
        "corrected_priority": req.priority.value,
        "original_department": original.get("predicted_department"),
        "corrected_department": req.department.value,
    }).execute()

    return {"message": "Prediction corrected"}


@router.post("/{complaint_id}/status")
async def update_status(
    complaint_id: str,
    status: str = Query(...),
    user: dict = Depends(require_role("super_admin", "dept_admin")),
):
    """Update complaint status"""
    valid_statuses = ["Open", "In Progress", "Resolved", "Closed", "Escalated"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    sb = get_supabase()
    result = sb.table("complaints").update({"status": status}).eq("id", complaint_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Complaint not found")

    return {"message": f"Status updated to {status}"}


@router.post("/{complaint_id}/flag")
async def flag_complaint_user(
    complaint_id: str,
    user: dict = Depends(require_role("super_admin", "dept_admin")),
):
    """Flag the citizen who submitted this complaint"""
    sb = get_supabase()

    # Get complaint to find citizen
    complaint = sb.table("complaints").select("citizen_id").eq("id", complaint_id).single().execute()
    if not complaint.data:
        raise HTTPException(status_code=404, detail="Complaint not found")

    citizen_id = complaint.data["citizen_id"]

    # Update complaint
    sb.table("complaints").update({
        "is_user_flagged": True,
        "flagged_by": user["user_id"],
    }).eq("id", complaint_id).execute()

    # Upsert flagged user
    sb.table("flagged_users").upsert({
        "citizen_id": citizen_id,
        "flagged_by": user["user_id"],
        "reason": "Flagged by admin",
        "is_active": True,
    }).execute()

    return {"message": "User flagged"}
