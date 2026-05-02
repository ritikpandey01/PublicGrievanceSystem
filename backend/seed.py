"""
CivicAI Platform - Data Seed Module
Seeds the database with realistic government complaint data for all departments.
Uses Supabase Admin client (service role key) to create auth users and populate tables.
"""
from fastapi import APIRouter, HTTPException, Depends
from database import get_supabase_admin, get_supabase
from auth import require_role
import random
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/api/seed", tags=["Seed Data"])

# ─── Realistic Government Citizen Data ────────────────────────────────

CITIZENS = [
    {"email": "arjun.sharma@gov.in", "password": "Citizen@2026", "full_name": "Arjun Sharma"},
    {"email": "priya.patel@gov.in", "password": "Citizen@2026", "full_name": "Priya Patel"},
    {"email": "rahul.verma@gov.in", "password": "Citizen@2026", "full_name": "Rahul Verma"},
    {"email": "neha.gupta@gov.in", "password": "Citizen@2026", "full_name": "Neha Gupta"},
    {"email": "amit.kumar@gov.in", "password": "Citizen@2026", "full_name": "Amit Kumar"},
    {"email": "sunita.joshi@gov.in", "password": "Citizen@2026", "full_name": "Sunita Joshi"},
    {"email": "deepak.singh@gov.in", "password": "Citizen@2026", "full_name": "Deepak Singh"},
    {"email": "meera.rao@gov.in", "password": "Citizen@2026", "full_name": "Meera Rao"},
    {"email": "vikram.nair@gov.in", "password": "Citizen@2026", "full_name": "Vikram Nair"},
    {"email": "ananya.das@gov.in", "password": "Citizen@2026", "full_name": "Ananya Das"},
    {"email": "rajesh.tiwari@gov.in", "password": "Citizen@2026", "full_name": "Rajesh Tiwari"},
    {"email": "kavita.mishra@gov.in", "password": "Citizen@2026", "full_name": "Kavita Mishra"},
]

DEPT_ADMINS = [
    {"email": "water.dept@nmc.gov.in", "password": "WaterDept@2026", "full_name": "Rajendra Kulkarni", "department": "Water"},
    {"email": "sanitation.dept@nmc.gov.in", "password": "SanitDept@2026", "full_name": "Sanjay Pawar", "department": "Sanitation"},
    {"email": "road.dept@nmc.gov.in", "password": "RoadDept@2026", "full_name": "Manoj Deshmukh", "department": "Road"},
    {"email": "electrical.dept@nmc.gov.in", "password": "ElecDept@2026", "full_name": "Vinod Patil", "department": "Electrical"},
    {"email": "parks.dept@nmc.gov.in", "password": "ParkDept@2026", "full_name": "Anita Bhosale", "department": "Parks"},
    {"email": "health.dept@nmc.gov.in", "password": "HealthDpt@2026", "full_name": "Dr. Suresh Reddy", "department": "Health"},
]

SUPER_ADMIN = {
    "email": "ritik@gmail.com",
    "password": "Ritik@32740",
    "full_name": "Ritik Pandey (Commissioner)",
}

# ─── Realistic Complaint Templates ───────────────────────────────────

COMPLAINTS_TEMPLATES = [
    {
        "original_text": "पानी की पाइप में लीकेज हो रही है, सड़क पर पानी जमा हो गया है। वार्ड 14 सेक्टर 12 में यह समस्या पिछले 5 दिनों से है।",
        "translated_text": "There is a water pipe leakage, water has accumulated on the road. This problem has been persisting for 5 days in Ward 14 Sector 12.",
        "detected_language": "hi", "category": "Water Leakage", "department": "Water",
        "priority": "High", "area": "Sector 12", "risk_score": 72,
    },
    {
        "original_text": "சாலையில் குழிகள் உள்ளன, வாகனங்கள் சேதமடைகின்றன. சிவில் லைன்ஸ் பகுதியில் இரண்டு வாகன விபத்துகள் நடந்துள்ளன.",
        "translated_text": "There are potholes on the road, vehicles are getting damaged. Two vehicle accidents have occurred in the Civil Lines area.",
        "detected_language": "ta", "category": "Road Damage", "department": "Road",
        "priority": "High", "area": "Civil Lines", "risk_score": 68,
    },
    {
        "original_text": "Street light has been non-functional for 3 weeks causing safety hazard at night. Women and elderly face difficulty commuting after dark in Green Park.",
        "translated_text": "Street light has been non-functional for 3 weeks causing safety hazard at night. Women and elderly face difficulty commuting after dark in Green Park.",
        "detected_language": "en", "category": "Street Light Failure", "department": "Electrical",
        "priority": "High", "area": "Green Park", "risk_score": 68,
    },
    {
        "original_text": "कचरा तीन दिनों से नहीं उठाया गया, दुर्गंध फैल रही है। पुरानी बस्ती में बच्चों को संक्रमण का खतरा है।",
        "translated_text": "Garbage has not been collected for three days, foul smell is spreading. Children in Old Town are at risk of infection.",
        "detected_language": "hi", "category": "Garbage Collection", "department": "Sanitation",
        "priority": "Medium", "area": "Old Town", "risk_score": 44,
    },
    {
        "original_text": "The public park in Sector 21 has overgrown grass and broken benches. Children cannot play safely and the walking track is damaged.",
        "translated_text": "The public park in Sector 21 has overgrown grass and broken benches. Children cannot play safely and the walking track is damaged.",
        "detected_language": "en", "category": "Park Maintenance", "department": "Parks",
        "priority": "Low", "area": "Sector 21", "risk_score": 22,
    },
    {
        "original_text": "రోడ్డు మీద పెద్ద గుంత ఉంది, ప్రమాదాలు జరుగుతున్నాయి. మార్కెట్ స్క్వేర్ దగ్గర ఆటో పల్టీ అయింది.",
        "translated_text": "There is a large pothole on the road, accidents are happening. An auto rickshaw overturned near Market Square.",
        "detected_language": "te", "category": "Road Damage", "department": "Road",
        "priority": "Critical", "area": "Market Square", "risk_score": 89,
    },
    {
        "original_text": "Transformer tripped and entire New Colony has no power for 8 hours. Hospital emergency backup also failed. Urgent restoration needed.",
        "translated_text": "Transformer tripped and entire New Colony has no power for 8 hours. Hospital emergency backup also failed. Urgent restoration needed.",
        "detected_language": "en", "category": "Power Outage", "department": "Electrical",
        "priority": "Critical", "area": "New Colony", "risk_score": 94,
    },
    {
        "original_text": "नाले में कूड़ा भरा हुआ है, बारिश में पानी घरों में घुस जाएगा। सेक्टर 45 में नगर निगम का ध्यान नहीं है।",
        "translated_text": "The drain is filled with garbage, water will enter houses during rain. Municipal corporation is not paying attention to Sector 45.",
        "detected_language": "hi", "category": "Drainage Blockage", "department": "Sanitation",
        "priority": "High", "area": "Sector 45", "risk_score": 76,
    },
    {
        "original_text": "Water supply has been irregular for past 2 weeks in Hospital Zone colony. Senior citizens and patients face severe difficulty.",
        "translated_text": "Water supply has been irregular for past 2 weeks in Hospital Zone colony. Senior citizens and patients face severe difficulty.",
        "detected_language": "en", "category": "Irregular Water Supply", "department": "Water",
        "priority": "Medium", "area": "Hospital Zone", "risk_score": 51,
    },
    {
        "original_text": "ਸੜਕ ਤੇ ਟੋਏ ਹਨ ਜਿਸ ਕਾਰਨ ਦੁਰਘਟਨਾਵਾਂ ਹੋ ਰਹੀਆਂ ਹਨ। ਸੈਕਟਰ 7 ਵਿੱਚ ਸਕੂਲ ਦੇ ਨੇੜੇ ਬੱਚਿਆਂ ਲਈ ਖ਼ਤਰਾ ਹੈ।",
        "translated_text": "There are potholes on the road causing accidents. Near the school in Sector 7, there is danger for children.",
        "detected_language": "pa", "category": "Road Damage", "department": "Road",
        "priority": "High", "area": "Sector 7", "risk_score": 67,
    },
    {
        "original_text": "बिजली के तार लटक रहे हैं, बच्चों के लिए खतरा है। सेक्टर 12 के पार्क के पास ट्रांसफार्मर से तार गिर गया।",
        "translated_text": "Electric wires are hanging loose, danger for children. Wire fell from transformer near Sector 12 park.",
        "detected_language": "hi", "category": "Loose Wires", "department": "Electrical",
        "priority": "Critical", "area": "Sector 12", "risk_score": 91,
    },
    {
        "original_text": "Open drain near Government Senior Secondary School is causing health hazard for 800+ students and staff daily.",
        "translated_text": "Open drain near Government Senior Secondary School is causing health hazard for 800+ students and staff daily.",
        "detected_language": "en", "category": "Drainage Blockage", "department": "Sanitation",
        "priority": "High", "area": "University Road", "risk_score": 73,
    },
    {
        "original_text": "पानी में बदबू आ रही है, पीने योग्य नहीं है। बस डिपो एरिया में कई परिवार बीमार पड़ गए हैं।",
        "translated_text": "Water has a foul smell, not fit for drinking. Several families in Bus Depot Area have fallen ill.",
        "detected_language": "hi", "category": "Water Quality", "department": "Water",
        "priority": "Critical", "area": "Bus Depot Area", "risk_score": 88,
    },
    {
        "original_text": "Road construction waste blocking pedestrian path near Railway Colony for over a month. Senior citizens unable to cross safely.",
        "translated_text": "Road construction waste blocking pedestrian path near Railway Colony for over a month. Senior citizens unable to cross safely.",
        "detected_language": "en", "category": "Road Damage", "department": "Road",
        "priority": "Medium", "area": "Railway Colony", "risk_score": 39,
    },
    {
        "original_text": "Garbage dump near residential area in Green Park attracting mosquitoes. Dengue cases reported in surrounding houses.",
        "translated_text": "Garbage dump near residential area in Green Park attracting mosquitoes. Dengue cases reported in surrounding houses.",
        "detected_language": "en", "category": "Garbage Collection", "department": "Sanitation",
        "priority": "High", "area": "Green Park", "risk_score": 65,
    },
    {
        "original_text": "मेरे घर के पास सड़क में बड़ा गड्ढा है जिससे दुर्घटनाएं हो रही हैं। सेक्टर 14 में MLA रोड पर स्थिति गंभीर है।",
        "translated_text": "There is a large pothole near my house causing accidents. The situation on MLA Road in Sector 14 is critical.",
        "detected_language": "hi", "category": "Pothole", "department": "Road",
        "priority": "High", "area": "Sector 14", "risk_score": 69,
    },
    {
        "original_text": "நீர் தொட்டி அழுக்காக உள்ளது, சுத்தம் செய்ய வேண்டும். சிவில் லைன்ஸ் பகுதியில் குழந்தைகளுக்கு வயிற்றுப்போக்கு ஏற்படுகிறது.",
        "translated_text": "Water tank is dirty, needs to be cleaned. Children in Civil Lines area are getting diarrhea.",
        "detected_language": "ta", "category": "Water Quality", "department": "Water",
        "priority": "Medium", "area": "Civil Lines", "risk_score": 45,
    },
    {
        "original_text": "Park lights not working in Sector 21, safety concern during evening walks. Multiple incidents of chain snatching reported.",
        "translated_text": "Park lights not working in Sector 21, safety concern during evening walks. Multiple incidents of chain snatching reported.",
        "detected_language": "en", "category": "Street Light Failure", "department": "Electrical",
        "priority": "Medium", "area": "Sector 21", "risk_score": 42,
    },
    {
        "original_text": "सार्वजनिक शौचालय बंद है, लोग खुले में जाने को मजबूर हैं। मार्केट स्क्वायर में महिलाओं के लिए विशेष कठिनाई है।",
        "translated_text": "Public toilet is closed, people are forced to defecate in open. Women face special difficulty in Market Square area.",
        "detected_language": "hi", "category": "Open Defecation", "department": "Sanitation",
        "priority": "High", "area": "Market Square", "risk_score": 71,
    },
    {
        "original_text": "Water pipeline burst on NH-44 service road, huge water wastage for 12+ hours. Traffic also affected severely.",
        "translated_text": "Water pipeline burst on NH-44 service road, huge water wastage for 12+ hours. Traffic also affected severely.",
        "detected_language": "en", "category": "Pipe Burst", "department": "Water",
        "priority": "Critical", "area": "New Colony", "risk_score": 92,
    },
]

STATUSES = ["Open", "In Progress", "Resolved", "Closed", "Open", "Open", "In Progress"]
SOURCES = ["web", "web", "web", "whatsapp", "kiosk"]
AI_ACTIONS = [
    "Assign field engineer for pipe inspection",
    "Escalate to inspection team immediately",
    "Schedule emergency repair team within 4 hours",
    "Dispatch collection vehicle to area",
    "Monitor water pressure in affected area",
    "Send electrician team immediately",
    "Barricade dangerous area and schedule repair",
    "Issue health advisory for affected residents",
    "Deploy mobile testing unit for water quality",
    "Coordinate with traffic police for road safety measures",
]


@router.post("/run")
async def seed_database():
    """
    Seed the database with realistic government complaint data.
    Requires SUPABASE_SERVICE_ROLE_KEY to create auth users.
    """
    sb = get_supabase_admin()
    results = {"super_admin": None, "citizens": [], "dept_admins": [], "complaints": 0, "errors": []}

    try:
        # ── Create Super Admin ─────────────────────────────────────
        try:
            sa_res = sb.auth.admin.create_user({
                "email": SUPER_ADMIN["email"],
                "password": SUPER_ADMIN["password"],
                "email_confirm": True,
            })
            if sa_res.user:
                sb.table("profiles").upsert({
                    "user_id": sa_res.user.id,
                    "full_name": SUPER_ADMIN["full_name"],
                    "email": SUPER_ADMIN["email"],
                    "is_verified": True,
                }, on_conflict="user_id").execute()
                sb.table("user_roles").upsert({
                    "user_id": sa_res.user.id,
                    "role": "super_admin",
                }, on_conflict="user_id,role").execute()
                results["super_admin"] = SUPER_ADMIN["email"]
        except Exception as e:
            results["errors"].append(f"Super admin: {str(e)}")

        # ── Create Citizens ────────────────────────────────────────
        citizen_ids = []
        for c in CITIZENS:
            try:
                res = sb.auth.admin.create_user({
                    "email": c["email"],
                    "password": c["password"],
                    "email_confirm": True,
                })
                if res.user:
                    sb.table("profiles").upsert({
                        "user_id": res.user.id,
                        "full_name": c["full_name"],
                        "email": c["email"],
                        "is_verified": True,
                    }, on_conflict="user_id").execute()
                    sb.table("user_roles").upsert({
                        "user_id": res.user.id,
                        "role": "citizen",
                    }, on_conflict="user_id,role").execute()
                    citizen_ids.append(res.user.id)
                    results["citizens"].append(c["email"])
            except Exception as e:
                results["errors"].append(f"Citizen {c['email']}: {str(e)}")

        # ── Create Department Admins ───────────────────────────────
        for a in DEPT_ADMINS:
            try:
                res = sb.auth.admin.create_user({
                    "email": a["email"],
                    "password": a["password"],
                    "email_confirm": True,
                })
                if res.user:
                    sb.table("profiles").upsert({
                        "user_id": res.user.id,
                        "full_name": a["full_name"],
                        "email": a["email"],
                        "department": a["department"],
                        "is_verified": True,
                    }, on_conflict="user_id").execute()
                    sb.table("user_roles").upsert({
                        "user_id": res.user.id,
                        "role": "dept_admin",
                    }, on_conflict="user_id,role").execute()
                    results["dept_admins"].append(a["email"])
            except Exception as e:
                results["errors"].append(f"Dept admin {a['email']}: {str(e)}")

        # ── Seed Complaints ────────────────────────────────────────
        if citizen_ids:
            complaints_to_insert = []
            for i in range(150):
                tpl = COMPLAINTS_TEMPLATES[i % len(COMPLAINTS_TEMPLATES)]
                citizen_id = citizen_ids[i % len(citizen_ids)]
                days_ago = random.randint(0, 90)
                created_at = (datetime.now(timezone.utc) - timedelta(days=days_ago)).isoformat()

                sla_hours = {"Critical": 4, "High": 24, "Medium": 72, "Low": 168}.get(tpl["priority"], 72)
                sla_deadline = (datetime.fromisoformat(created_at) + timedelta(hours=sla_hours)).isoformat()

                is_wrong_pred = random.random() < 0.09  # 9% wrong predictions

                complaints_to_insert.append({
                    "citizen_id": citizen_id,
                    "original_text": tpl["original_text"],
                    "translated_text": tpl["translated_text"],
                    "detected_language": tpl["detected_language"],
                    "category": tpl["category"],
                    "predicted_category": tpl["category"],
                    "predicted_priority": ("Medium" if tpl["priority"] == "High" else "High") if is_wrong_pred else tpl["priority"],
                    "predicted_department": tpl["department"],
                    "priority": tpl["priority"],
                    "department": tpl["department"],
                    "status": random.choice(STATUSES),
                    "source": random.choice(SOURCES),
                    "area": tpl["area"],
                    "risk_score": max(0, min(100, tpl["risk_score"] + random.randint(-5, 10))),
                    "sla_deadline": sla_deadline,
                    "ai_suggested_action": AI_ACTIONS[i % len(AI_ACTIONS)],
                    "prediction_validated": random.random() > 0.4,
                    "prediction_correct": not is_wrong_pred,
                    "is_user_flagged": random.random() < 0.08,
                    "created_at": created_at,
                    "updated_at": created_at,
                })

            # Insert in batches of 50
            for batch_start in range(0, len(complaints_to_insert), 50):
                batch = complaints_to_insert[batch_start:batch_start + 50]
                try:
                    sb.table("complaints").insert(batch).execute()
                    results["complaints"] += len(batch)
                except Exception as e:
                    results["errors"].append(f"Complaints batch {batch_start}: {str(e)}")

    except Exception as e:
        results["errors"].append(f"General: {str(e)}")

    return {"success": len(results["errors"]) == 0, "results": results}


@router.get("/credentials")
async def get_credentials():
    """Get all system credentials for reference"""
    return {
        "super_admin": {
            "email": SUPER_ADMIN["email"],
            "password": SUPER_ADMIN["password"],
            "role": "Super Admin / Commissioner",
        },
        "dept_admins": [
            {
                "email": a["email"],
                "password": a["password"],
                "department": a["department"],
                "name": a["full_name"],
            }
            for a in DEPT_ADMINS
        ],
        "citizens": [
            {
                "email": c["email"],
                "password": c["password"],
                "name": c["full_name"],
            }
            for c in CITIZENS
        ],
    }
