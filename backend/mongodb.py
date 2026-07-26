import datetime
import pymongo
from typing import Optional, Dict, Any, List

MONGO_URI = "mongodb+srv://sayanbhowmik156:Sayan1234@cluster0.6frf0kx.mongodb.net/?retryWrites=true&w=majority"
DB_NAME = "learnverse"

mongo_client: Optional[pymongo.MongoClient] = None
mongo_db = None

def init_mongo():
    global mongo_client, mongo_db
    try:
        mongo_client = pymongo.MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        mongo_db = mongo_client[DB_NAME]
        # Quick ping check
        mongo_client.admin.command('ping')
        print("Connected to MongoDB Atlas: database 'learnverse'")
        
        # Ensure Indexes
        mongo_db.users.create_index("email", unique=True)
        mongo_db.syllabi.create_index("user_email")
        mongo_db.analyses.create_index("user_email")
        mongo_db.quiz_attempts.create_index("user_email")
        mongo_db.certificates.create_index("user_email")
        mongo_db.chat_history.create_index("user_email")
        return mongo_db
    except Exception as e:
        print(f"MongoDB Atlas Connection Notice: {e}")
        mongo_client = None
        mongo_db = None
        return None

def get_mongo_db():
    global mongo_db
    if mongo_db is None:
        return init_mongo()
    return mongo_db

# Initialize on module load
init_mongo()

# ==============================================================================
# MONGODB CRUD OPERATIONS
# ==============================================================================

def mongo_create_user(name: str, email: str, password_hash: str, role: str = "Student", tier: str = "Basic") -> Optional[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return None
    email_clean = email.strip().lower()
    doc = {
        "name": name.strip(),
        "email": email_clean,
        "password": password_hash,
        "role": role,
        "tier": tier,
        "xp": 150,
        "badges": ["Consistency", "Focused learner"],
        "streak": 1,
        "created_at": datetime.datetime.utcnow().isoformat(),
        "updated_at": datetime.datetime.utcnow().isoformat()
    }
    try:
        db.users.insert_one(doc)
        doc["_id"] = str(doc.get("_id", ""))
        return doc
    except pymongo.errors.DuplicateKeyError:
        return None
    except Exception as e:
        print(f"mongo_create_user error: {e}")
        return None

def mongo_get_user(email: str) -> Optional[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return None
    try:
        user = db.users.find_one({"email": email.strip().lower()})
        if user:
            user["_id"] = str(user["_id"])
        return user
    except Exception as e:
        print(f"mongo_get_user error: {e}")
        return None

def mongo_update_user_xp(email: str, amount: int, new_badge: Optional[str] = None):
    db = get_mongo_db()
    if db is None:
        return
    email_clean = email.strip().lower()
    try:
        update_op = {"$inc": {"xp": amount}, "$set": {"updated_at": datetime.datetime.utcnow().isoformat()}}
        if new_badge:
            update_op["$addToSet"] = {"badges": new_badge}
        db.users.update_one({"email": email_clean}, update_op)
    except Exception as e:
        print(f"mongo_update_user_xp error: {e}")

def mongo_save_syllabus(email: str, title: str, topics: List[str], raw_text: str = ""):
    db = get_mongo_db()
    if db is None:
        return
    try:
        doc = {
            "user_email": email.strip().lower(),
            "title": title,
            "topics": topics,
            "raw_text": raw_text[:5000],
            "created_at": datetime.datetime.utcnow().isoformat()
        }
        db.syllabi.insert_one(doc)
    except Exception as e:
        print(f"mongo_save_syllabus error: {e}")

def mongo_get_syllabi(email: str) -> List[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return []
    try:
        cursor = db.syllabi.find({"user_email": email.strip().lower()}).sort("created_at", -1)
        res = []
        for d in cursor:
            d["_id"] = str(d["_id"])
            res.append(d)
        return res
    except Exception as e:
        print(f"mongo_get_syllabi error: {e}")
        return []

def mongo_save_analysis(email: str, video_url: str, title: str, topics: List[str], matched: List[str], missing: List[str], coverage: int, summaries: List[Any], notes: List[Any], flashcards: List[Any], difficulty: str, recommendations: List[Any]):
    db = get_mongo_db()
    if db is None:
        return
    try:
        email_clean = email.strip().lower()
        # Upsert or Insert analysis
        doc = {
            "user_email": email_clean,
            "video_url": video_url,
            "title": title,
            "topics": topics,
            "matched": matched,
            "missing": missing,
            "coverage_percentage": coverage,
            "summaries": summaries,
            "notes": notes,
            "flashcards": flashcards,
            "difficulty": difficulty,
            "recommendations": recommendations,
            "updated_at": datetime.datetime.utcnow().isoformat()
        }
        db.analyses.update_one(
            {"user_email": email_clean, "video_url": video_url},
            {"$set": doc, "$setOnInsert": {"created_at": datetime.datetime.utcnow().isoformat()}},
            upsert=True
        )
    except Exception as e:
        print(f"mongo_save_analysis error: {e}")

def mongo_get_analyses(email: str) -> List[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return []
    try:
        cursor = db.analyses.find({"user_email": email.strip().lower()}).sort("updated_at", -1)
        res = []
        for d in cursor:
            d["_id"] = str(d["_id"])
            res.append(d)
        return res
    except Exception as e:
        print(f"mongo_get_analyses error: {e}")
        return []

def mongo_save_quiz_attempt(email: str, video_url: str, score: int, total_questions: int, percentage: int, mode: str, time_taken_seconds: int, weak_topics: List[str], strong_topics: List[str]):
    db = get_mongo_db()
    if db is None:
        return
    try:
        doc = {
            "user_email": email.strip().lower(),
            "video_url": video_url,
            "score": score,
            "total_questions": total_questions,
            "percentage": percentage,
            "mode": mode,
            "time_taken_seconds": time_taken_seconds,
            "weak_topics": weak_topics,
            "strong_topics": strong_topics,
            "created_at": datetime.datetime.utcnow().isoformat()
        }
        db.quiz_attempts.insert_one(doc)
    except Exception as e:
        print(f"mongo_save_quiz_attempt error: {e}")

def mongo_get_quiz_attempts(email: str) -> List[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return []
    try:
        cursor = db.quiz_attempts.find({"user_email": email.strip().lower()}).sort("created_at", -1)
        res = []
        for d in cursor:
            d["_id"] = str(d["_id"])
            res.append(d)
        return res
    except Exception as e:
        print(f"mongo_get_quiz_attempts error: {e}")
        return []

def mongo_save_certificate(email: str, course_title: str, cert_id: str):
    db = get_mongo_db()
    if db is None:
        return
    try:
        email_clean = email.strip().lower()
        doc = {
            "user_email": email_clean,
            "course_title": course_title,
            "certificate_id": cert_id,
            "issued_at": datetime.datetime.utcnow().strftime("%Y-%m-%d"),
            "created_at": datetime.datetime.utcnow().isoformat()
        }
        db.certificates.update_one(
            {"user_email": email_clean, "course_title": course_title},
            {"$set": doc},
            upsert=True
        )
    except Exception as e:
        print(f"mongo_save_certificate error: {e}")

def mongo_get_certificates(email: str) -> List[Dict[str, Any]]:
    db = get_mongo_db()
    if db is None:
        return []
    try:
        cursor = db.certificates.find({"user_email": email.strip().lower()}).sort("created_at", -1)
        res = []
        for d in cursor:
            d["_id"] = str(d["_id"])
            res.append(d)
        return res
    except Exception as e:
        print(f"mongo_get_certificates error: {e}")
        return []

def mongo_save_chat_message(email: str, video_url: str, user_message: str, bot_reply: str):
    db = get_mongo_db()
    if db is None:
        return
    try:
        doc = {
            "user_email": email.strip().lower(),
            "video_url": video_url,
            "user_message": user_message,
            "bot_reply": bot_reply,
            "timestamp": datetime.datetime.utcnow().isoformat()
        }
        db.chat_history.insert_one(doc)
    except Exception as e:
        print(f"mongo_save_chat_message error: {e}")
