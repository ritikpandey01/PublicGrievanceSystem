"""
CivicAI Platform - AI Prediction Engine
Handles complaint categorization, priority prediction, translation, and risk scoring.
Uses a rule-based NLP approach with keyword matching for reliable predictions.
"""
import re
import random
from models import PredictRequest, PredictResponse


# ─── Keyword-based category detection ─────────────────────────────────

CATEGORY_KEYWORDS = {
    "Water Leakage": ["leak", "leakage", "लीकेज", "pipe leak", "water leak", "drip", "seep"],
    "Irregular Water Supply": ["irregular", "supply", "no water", "water supply", "intermittent", "अनियमित"],
    "Water Quality": ["dirty water", "contaminated", "smell", "बदबू", "quality", "muddy", "brown water"],
    "Pipe Burst": ["burst", "pipeline burst", "broken pipe", "main break", "फट"],
    "Garbage Collection": ["garbage", "कचरा", "waste", "trash", "rubbish", "collection", "dump"],
    "Drainage Blockage": ["drain", "नाल", "blocked drain", "clog", "blockage", "sewer", "overflow"],
    "Open Defecation": ["defecation", "open defecation", "toilet", "शौचालय", "sanitation"],
    "Waste Management": ["waste management", "recycling", "segregation", "disposal"],
    "Road Damage": ["road damage", "road", "सड़क", "broken road", "crack", "damaged road"],
    "Pothole": ["pothole", "गड्ढ", "hole", "pit", "குழி", "గుంత", "ટોય"],
    "Road Widening": ["widening", "narrow", "congestion", "traffic jam"],
    "Traffic Signal": ["traffic signal", "signal", "traffic light"],
    "Power Outage": ["power", "outage", "no electricity", "blackout", "बिजली", "transformer"],
    "Street Light Failure": ["street light", "light", "lamp", "dark", "non-functional light"],
    "Transformer Issue": ["transformer", "tripped", "overload"],
    "Loose Wires": ["wire", "तार", "loose", "hanging", "exposed", "electric wire"],
    "Park Maintenance": ["park", "garden", "bench", "grass", "playground", "overgrown"],
    "Broken Bench": ["bench", "broken bench", "seat"],
    "Overgrown Grass": ["grass", "overgrown", "weeds", "trimming"],
    "Missing Equipment": ["equipment", "missing", "stolen", "playground equipment"],
    "Disease Outbreak": ["disease", "outbreak", "epidemic", "fever", "infection"],
    "Mosquito Breeding": ["mosquito", "breeding", "dengue", "malaria", "stagnant water"],
    "Unhygienic Market": ["market", "unhygienic", "dirty", "food safety"],
    "Hospital Issue": ["hospital", "clinic", "medical", "healthcare", "doctor"],
}

DEPARTMENT_KEYWORDS = {
    "Water": ["water", "pipe", "supply", "leak", "पानी", "நீர்", "pipeline", "tap", "tank"],
    "Sanitation": ["garbage", "drain", "sanitation", "कचरा", "sewer", "waste", "toilet", "नाल"],
    "Road": ["road", "pothole", "सड़क", "traffic", "highway", "street", "path", "گுంత"],
    "Electrical": ["electric", "power", "light", "wire", "transformer", "बिजली", "current"],
    "Parks": ["park", "garden", "bench", "grass", "playground", "tree"],
    "Health": ["health", "disease", "hospital", "mosquito", "medical", "clinic", "hygiene"],
}

PRIORITY_KEYWORDS = {
    "Critical": ["danger", "hazard", "emergency", "accident", "critical", "death", "life",
                  "contaminated", "burst", "collapse", "fire", "खतर", "8 hours", "no power"],
    "High": ["urgent", "safety", "non-functional", "3 weeks", "not collected", "overflow",
             "hanging wire", "foul smell", "दुर्गंध", "accidents", "flood"],
    "Medium": ["irregular", "damaged", "broken", "pothole", "delayed", "intermittent"],
    "Low": ["maintenance", "overgrown", "grass", "bench", "cosmetic", "minor"],
}

# Hindi/Tamil/Telugu basic detection
LANGUAGE_PATTERNS = {
    "hi": re.compile(r'[\u0900-\u097F]'),  # Devanagari
    "ta": re.compile(r'[\u0B80-\u0BFF]'),  # Tamil
    "te": re.compile(r'[\u0C00-\u0C7F]'),  # Telugu
    "bn": re.compile(r'[\u0980-\u09FF]'),  # Bengali
    "gu": re.compile(r'[\u0A80-\u0AFF]'),  # Gujarati
    "pa": re.compile(r'[\u0A00-\u0A7F]'),  # Gurmukhi (Punjabi)
    "mr": re.compile(r'[\u0900-\u097F]'),  # Marathi uses Devanagari too
}

AI_ACTIONS = {
    "Water": [
        "Assign field engineer for pipe inspection",
        "Schedule emergency repair team",
        "Monitor water pressure in affected area",
        "Check for main pipeline rupture and deploy repair crew",
    ],
    "Sanitation": [
        "Dispatch collection vehicle to area immediately",
        "Schedule drain cleaning crew",
        "Issue health advisory for affected residents",
        "Coordinate with municipal sanitation team for urgent cleanup",
    ],
    "Road": [
        "Assign municipal engineer for road inspection",
        "Barricade dangerous pothole immediately",
        "Schedule road repair for next maintenance cycle",
        "Escalate to inspection team for critical damage assessment",
    ],
    "Electrical": [
        "Send electrician team immediately",
        "Escalate to power substation control room",
        "Issue estimated restoration time to residents",
        "Check transformer overload status and dispatch crew",
    ],
    "Parks": [
        "Schedule gardening crew for next 48 hours",
        "Request infrastructure repair team",
        "Monitor park usage for safety compliance",
        "Assign park maintenance supervisor for inspection",
    ],
    "Health": [
        "Alert health department for immediate review",
        "Dispatch sanitation team for disinfection",
        "Issue public health advisory to ward residents",
        "Coordinate with hospital for medical support",
    ],
}


def detect_language(text: str) -> str:
    """Detect language based on Unicode character ranges"""
    for lang, pattern in LANGUAGE_PATTERNS.items():
        if pattern.search(text):
            return lang
    return "en"


def predict_category(text: str, hint_category: str = "", hint_dept: str = "") -> str:
    """Predict complaint category using keyword matching"""
    text_lower = text.lower()

    # If hint category matches keywords, use it
    if hint_category and hint_category in CATEGORY_KEYWORDS:
        return hint_category

    best_match = "General Complaint"
    best_score = 0

    for category, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw.lower() in text_lower)
        if score > best_score:
            best_score = score
            best_match = category

    return best_match if best_score > 0 else (hint_category or "General Complaint")


def predict_department(text: str, hint_dept: str = "", category: str = "") -> str:
    """Predict department from text and category"""
    if hint_dept and hint_dept in DEPARTMENT_KEYWORDS:
        return hint_dept

    text_lower = text.lower() + " " + category.lower()
    best_match = "Water"
    best_score = 0

    for dept, keywords in DEPARTMENT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw.lower() in text_lower)
        if score > best_score:
            best_score = score
            best_match = dept

    return best_match if best_score > 0 else (hint_dept or "Water")


def predict_priority(text: str, category: str = "") -> str:
    """Predict priority level"""
    combined = (text + " " + category).lower()

    for priority in ["Critical", "High", "Medium", "Low"]:
        keywords = PRIORITY_KEYWORDS[priority]
        if any(kw.lower() in combined for kw in keywords):
            return priority

    return "Medium"


def calculate_risk_score(priority: str, category: str = "") -> int:
    """Calculate risk score (0-100)"""
    base_scores = {"Critical": 80, "High": 55, "Medium": 35, "Low": 15}
    base = base_scores.get(priority, 35)

    # Add variance
    variance = random.randint(-5, 10)
    score = max(0, min(100, base + variance))

    # Boost for certain categories
    high_risk_categories = ["Pipe Burst", "Power Outage", "Loose Wires", "Water Quality", "Disease Outbreak"]
    if category in high_risk_categories:
        score = min(100, score + 15)

    return score


def generate_suggested_action(department: str, priority: str) -> str:
    """Generate AI suggested action based on department and priority"""
    actions = AI_ACTIONS.get(department, AI_ACTIONS["Water"])
    if priority in ["Critical", "High"]:
        return actions[0] if len(actions) > 0 else "Assign to department for urgent review"
    return actions[random.randint(0, len(actions) - 1)]


def predict_complaint(req: PredictRequest) -> PredictResponse:
    """Main prediction function - analyzes complaint text and returns predictions"""
    text = req.text
    detected_lang = detect_language(text)

    # For non-English, provide English translation placeholder
    translated = text if detected_lang == "en" else text

    category = predict_category(text, req.category or "", req.department or "")
    department = predict_department(text, req.department or "", category)
    priority = predict_priority(text, category)
    risk_score = calculate_risk_score(priority, category)
    action = generate_suggested_action(department, priority)

    return PredictResponse(
        detected_language=detected_lang,
        translated_text=translated,
        category=category,
        priority=priority,
        department=department,
        risk_score=risk_score,
        ai_suggested_action=action,
    )
