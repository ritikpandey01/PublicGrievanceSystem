"""
CivicAI Platform - Authentication Module
Handles login, signup, JWT token management, and user verification
"""
from fastapi import APIRouter, HTTPException, Depends, Header
from typing import Optional
from jose import jwt, JWTError
from datetime import datetime, timedelta, timezone
from database import get_supabase, get_supabase_admin
from models import LoginRequest, SignupRequest, AuthResponse, UserProfile
from config import get_settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def create_jwt_token(user_id: str, email: str, role: str, full_name: str,
                     department: Optional[str] = None, is_verified: bool = True) -> dict:
    """Create JWT access token"""
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(hours=settings.JWT_EXPIRY_HOURS)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "full_name": full_name,
        "department": department,
        "is_verified": is_verified,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    token = jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return {"access_token": token, "token_type": "bearer"}


def get_current_user(authorization: str = Header(None)) -> dict:
    """Decode JWT token and return user info"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.replace("Bearer ", "")
    settings = get_settings()
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return {
            "user_id": payload["sub"],
            "email": payload["email"],
            "role": payload["role"],
            "full_name": payload["full_name"],
            "department": payload.get("department"),
            "is_verified": payload.get("is_verified", True),
        }
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def require_role(*roles: str):
    """Dependency that checks if user has required role"""
    def checker(user: dict = Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return checker


@router.post("/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    """Authenticate user with email/password via Supabase Auth"""
    sb = get_supabase()
    try:
        auth_response = sb.auth.sign_in_with_password({
            "email": req.email,
            "password": req.password,
        })
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user = auth_response.user
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Fetch profile
    profile_res = sb.table("profiles").select("*").eq("user_id", user.id).single().execute()
    profile = profile_res.data

    # Fetch role
    role_res = sb.table("user_roles").select("role").eq("user_id", user.id).single().execute()
    role = role_res.data.get("role", "citizen") if role_res.data else "citizen"

    if not profile:
        raise HTTPException(status_code=404, detail="User profile not found")

    # Check dept_admin verification
    if role == "dept_admin" and not profile.get("is_verified", False):
        raise HTTPException(status_code=403, detail="Account pending verification by Super Admin")

    token_data = create_jwt_token(
        user_id=user.id,
        email=profile["email"],
        role=role,
        full_name=profile["full_name"],
        department=profile.get("department"),
        is_verified=profile.get("is_verified", True),
    )

    return AuthResponse(
        access_token=token_data["access_token"],
        refresh_token=auth_response.session.refresh_token if auth_response.session else "",
        user_id=user.id,
        email=profile["email"],
        role=role,
        full_name=profile["full_name"],
        department=profile.get("department"),
        is_verified=profile.get("is_verified", True),
    )


@router.post("/signup", response_model=AuthResponse)
async def signup(req: SignupRequest):
    """Register new user (citizen gets instant access, dept_admin needs approval)"""
    sb = get_supabase()

    # Validate dept_admin must have department
    if req.role == "dept_admin" and not req.department:
        raise HTTPException(status_code=400, detail="Department is required for admin signup")

    try:
        auth_response = sb.auth.sign_up({
            "email": req.email,
            "password": req.password,
        })
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    user = auth_response.user
    if not user:
        raise HTTPException(status_code=400, detail="Signup failed")

    is_verified = req.role == "citizen"

    # Create profile
    sb.table("profiles").insert({
        "user_id": user.id,
        "full_name": req.full_name,
        "email": req.email,
        "department": req.department.value if req.department else None,
        "is_verified": is_verified,
    }).execute()

    # Assign role
    sb.table("user_roles").insert({
        "user_id": user.id,
        "role": req.role,
    }).execute()

    token_data = create_jwt_token(
        user_id=user.id,
        email=req.email,
        role=req.role,
        full_name=req.full_name,
        department=req.department.value if req.department else None,
        is_verified=is_verified,
    )

    return AuthResponse(
        access_token=token_data["access_token"],
        refresh_token=auth_response.session.refresh_token if auth_response.session else "",
        user_id=user.id,
        email=req.email,
        role=req.role,
        full_name=req.full_name,
        department=req.department.value if req.department else None,
        is_verified=is_verified,
    )


@router.get("/me", response_model=UserProfile)
async def get_me(user: dict = Depends(get_current_user)):
    """Get current user's profile"""
    sb = get_supabase()
    result = sb.table("profiles").select("*").eq("user_id", user["user_id"]).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result.data


@router.post("/signout")
async def signout(user: dict = Depends(get_current_user)):
    """Sign out user (client should discard token)"""
    return {"message": "Signed out successfully"}


@router.post("/refresh")
async def refresh_token(user: dict = Depends(get_current_user)):
    """Refresh JWT token"""
    token_data = create_jwt_token(
        user_id=user["user_id"],
        email=user["email"],
        role=user["role"],
        full_name=user["full_name"],
        department=user.get("department"),
        is_verified=user.get("is_verified", True),
    )
    return token_data
