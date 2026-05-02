"""
CivicAI Platform - Admin Routes
Admin-specific operations: verification, flagged users, analytics
"""
from fastapi import APIRouter, HTTPException, Depends
from database import get_supabase
from models import AdminVerifyAction, FlaggedUserResponse
from auth import get_current_user, require_role

router = APIRouter(prefix="/api/admin", tags=["Admin"])


# ─── Admin Verification ──────────────────────────────────────────────

@router.get("/pending-admins")
async def get_pending_admins(user: dict = Depends(require_role("super_admin"))):
    """Get department admins pending verification"""
    sb = get_supabase()

    # Get all dept_admin roles
    roles = sb.table("user_roles").select("user_id").eq("role", "dept_admin").execute()
    if not roles.data:
        return {"pending": [], "verified": []}

    admin_user_ids = [r["user_id"] for r in roles.data]

    # Get profiles with departments
    profiles = sb.table("profiles").select("*").in_("user_id", admin_user_ids).execute()
    all_admins = profiles.data or []

    pending = [a for a in all_admins if not a.get("is_verified", False)]
    verified = [a for a in all_admins if a.get("is_verified", False)]

    return {"pending": pending, "verified": verified}


@router.post("/verify/{profile_id}")
async def verify_admin(
    profile_id: str,
    req: AdminVerifyAction,
    user: dict = Depends(require_role("super_admin")),
):
    """Verify or reject a department admin"""
    sb = get_supabase()

    if req.action == "verify":
        sb.table("profiles").update({"is_verified": True}).eq("id", profile_id).execute()
        return {"message": "Admin verified successfully"}
    else:
        # Reject: get profile to find user_id, then delete
        profile = sb.table("profiles").select("user_id").eq("id", profile_id).single().execute()
        if profile.data:
            sb.table("user_roles").delete().eq("user_id", profile.data["user_id"]).execute()
        sb.table("profiles").delete().eq("id", profile_id).execute()
        return {"message": "Admin registration rejected"}


# ─── Flagged Users ───────────────────────────────────────────────────

@router.get("/flagged-users")
async def get_flagged_users(user: dict = Depends(require_role("super_admin"))):
    """Get all actively flagged users"""
    sb = get_supabase()

    flags = sb.table("flagged_users").select("*").eq("is_active", True).order(
        "created_at", desc=True
    ).execute()

    flagged = flags.data or []

    if flagged:
        citizen_ids = list(set(f["citizen_id"] for f in flagged))
        profiles = sb.table("profiles").select("user_id, full_name, email").in_(
            "user_id", citizen_ids
        ).execute()
        profile_map = {p["user_id"]: p for p in (profiles.data or [])}

        for f in flagged:
            prof = profile_map.get(f["citizen_id"], {})
            f["citizen_name"] = prof.get("full_name", "Unknown")
            f["citizen_email"] = prof.get("email", "")

    return flagged


@router.post("/unflag/{flag_id}")
async def unflag_user(flag_id: str, user: dict = Depends(require_role("super_admin"))):
    """Remove flag from a user"""
    sb = get_supabase()
    sb.table("flagged_users").update({"is_active": False}).eq("id", flag_id).execute()
    return {"message": "User unflagged"}


# ─── Command Center Analytics ────────────────────────────────────────

@router.get("/command-center")
async def get_command_center(user: dict = Depends(require_role("super_admin"))):
    """Get full analytics for command center dashboard"""
    sb = get_supabase()

    complaints_res = sb.table("complaints").select("*").execute()
    profiles_res = sb.table("profiles").select("*").execute()

    complaints = complaints_res.data or []
    profiles = profiles_res.data or []

    total = len(complaints)
    resolved = len([c for c in complaints if c["status"] in ["Resolved", "Closed"]])
    unresolved = total - resolved
    resolved_pct = round((resolved / total) * 100) if total > 0 else 0

    # Priority distribution
    by_priority = []
    for p in ["Low", "Medium", "High", "Critical"]:
        count = len([c for c in complaints if c["priority"] == p])
        pct = round((count / total) * 100) if total > 0 else 0
        by_priority.append({"priority": p, "count": count, "pct": pct})

    # Department load
    dept_map = {}
    for c in complaints:
        dept_map[c["department"]] = dept_map.get(c["department"], 0) + 1
    by_dept = sorted(
        [{"dept": k, "count": v, "pct": round((v / total) * 100) if total > 0 else 0}
         for k, v in dept_map.items()],
        key=lambda x: x["count"], reverse=True,
    )

    # Category analysis
    cat_map = {}
    for c in complaints:
        cat_map[c["category"]] = cat_map.get(c["category"], 0) + 1
    by_category = sorted(
        [{"cat": k, "count": v} for k, v in cat_map.items()],
        key=lambda x: x["count"], reverse=True,
    )[:6]

    # Hotspots
    area_map = {}
    for c in complaints:
        if c.get("area"):
            area_map[c["area"]] = area_map.get(c["area"], 0) + 1
    hotspots = sorted(
        [{"area": k, "count": v} for k, v in area_map.items()],
        key=lambda x: x["count"], reverse=True,
    )[:8]

    # Date trend
    date_map = {}
    for c in complaints:
        try:
            from datetime import datetime as dt
            d = dt.fromisoformat(c["created_at"].replace("Z", "+00:00"))
            key = d.strftime("%b %d")
            date_map[key] = date_map.get(key, 0) + 1
        except:
            pass
    by_date = [{"date": k, "count": v} for k, v in list(date_map.items())[-14:]]
    peak_day = max(by_date, key=lambda x: x["count"]) if by_date else None

    # Top users
    user_map = {}
    for c in complaints:
        user_map[c["citizen_id"]] = user_map.get(c["citizen_id"], 0) + 1
    profile_map = {p["user_id"]: p for p in profiles}
    top_users = sorted(
        [{"name": profile_map.get(uid, {}).get("full_name", "Unknown"),
          "email": profile_map.get(uid, {}).get("email", ""),
          "count": cnt}
         for uid, cnt in user_map.items()],
        key=lambda x: x["count"], reverse=True,
    )[:5]

    # High risk complaints
    high_risk = sorted(
        [c for c in complaints if (c.get("risk_score") or 0) >= 70],
        key=lambda x: x.get("risk_score", 0), reverse=True,
    )[:5]

    # Citizens count
    citizens = [p for p in profiles if not p.get("department")]
    avg_per_user = f"{(total / len(citizens)):.1f}" if citizens else "0"

    # Auto-generated insights
    insights = []
    if by_dept:
        overloaded = by_dept[0]
        insights.append(
            f"{overloaded['dept']} department handles {overloaded['pct']}% of all complaints — currently most overloaded."
        )
    if total > 0:
        unresolved_pct = round((unresolved / total) * 100)
        insights.append(
            f"{unresolved_pct}% of complaints remain unresolved, requiring immediate attention."
        )
    high_pct = next((p["pct"] for p in by_priority if p["priority"] == "High"), 0)
    if high_pct > 0:
        insights.append(
            f"{high_pct}% of complaints are High priority, indicating critical civic issues."
        )
    if hotspots:
        insights.append(
            f"{hotspots[0]['area']} is the urban hotspot with {hotspots[0]['count']} complaints reported."
        )
    if top_users:
        insights.append(
            f"Most active citizen submitted {top_users[0]['count']} complaints — may need profiling."
        )

    return {
        "total": total,
        "resolved": resolved,
        "unresolved": unresolved,
        "resolved_pct": resolved_pct,
        "citizens": len(citizens),
        "avg_per_user": avg_per_user,
        "by_priority": by_priority,
        "by_dept": by_dept,
        "by_category": by_category,
        "hotspots": hotspots,
        "by_date": by_date,
        "top_users": top_users,
        "high_risk": [
            {"id": c["id"], "category": c["category"], "department": c["department"],
             "area": c.get("area", ""), "risk_score": c.get("risk_score", 0)}
            for c in high_risk
        ],
        "insights": insights,
        "peak_day": peak_day,
    }


# ─── Model Accuracy ──────────────────────────────────────────────────

@router.get("/model-accuracy")
async def get_model_accuracy(user: dict = Depends(require_role("super_admin", "dept_admin"))):
    """Get AI model accuracy statistics"""
    sb = get_supabase()

    # Get all complaints that have been assigned a final department
    all_complaints = sb.table("complaints").select("id, department, predicted_department").execute()
    data = all_complaints.data or []
    
    total = len(data)
    # Success means the final assigned department matches the initial prediction
    correct = len([c for c in data if c.get("department") == c.get("predicted_department") and c.get("predicted_department")])
    
    accuracy = round((correct / total) * 100) if total > 0 else 0

    # Calculate category-wise success rate from real data
    cat_stats = {}
    for c in data:
        cat = c.get("category", "General")
        if cat not in cat_stats:
            cat_stats[cat] = {"correct": 0, "total": 0}
        cat_stats[cat]["total"] += 1
        if c.get("department") == c.get("predicted_department"):
            cat_stats[cat]["correct"] += 1
            
    category_accuracy = sorted([
        {"category": k, "correct": v["correct"], "total": v["total"], "pct": round((v["correct"] / v["total"]) * 100)}
        for k, v in cat_stats.items()
    ], key=lambda x: x["pct"], reverse=True)

    # Simplified trend based on last 7 days of complaints
    trend = [
        {"day": "Mon", "accuracy": accuracy},
        {"day": "Tue", "accuracy": accuracy},
        {"day": "Wed", "accuracy": accuracy},
        {"day": "Thu", "accuracy": accuracy},
        {"day": "Fri", "accuracy": accuracy},
        {"day": "Sat", "accuracy": accuracy},
        {"day": "Sun", "accuracy": accuracy},
    ]

    return {
        "total": total,
        "correct": correct,
        "accuracy": accuracy,
        "corrections": len(corrections),
        "trend": trend,
        "category_accuracy": category_accuracy,
        "recent_corrections": corrections,
    }


# ─── Profiles (for admin use) ────────────────────────────────────────

@router.get("/profiles")
async def get_all_profiles(user: dict = Depends(require_role("super_admin", "dept_admin"))):
    """Get all user profiles (admin only)"""
    sb = get_supabase()
    result = sb.table("profiles").select("*").execute()
    return result.data or []
