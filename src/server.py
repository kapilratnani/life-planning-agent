from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# We are running as uvicorn src.server:app, so we are in a package.
# Use relative imports.
from .planner import Planner
from .bootstrap import Bootstrap
from .storage import Storage
from .user_profile import UserProfile
from .calendar_manager import CalendarManager

# Setup paths - use OS-specific app data directory
APP_DATA_DIR = UserProfile.get_app_data_dir()
CONFIG_PATH = UserProfile.get_config_path()
SECRETS_PATH = UserProfile.get_secrets_path()
CREDENTIALS_PATH = UserProfile.get_credentials_path()
TOKEN_PATH = UserProfile.get_token_path()
DB_PATH = UserProfile.get_db_path()

print(f"DEBUG: App data directory: {APP_DATA_DIR}")
print(f"DEBUG: Config Path: {CONFIG_PATH}")
print(f"DEBUG: DB Path: {DB_PATH}")

def load_secrets():
    if SECRETS_PATH.exists():
        load_dotenv(SECRETS_PATH)
        print(f"DEBUG: Loaded secrets from {SECRETS_PATH}")
        print(f"DEBUG: API key present: {'yes' if os.environ.get('AI_API_KEY') else 'no'}")
    else:
        print(f"DEBUG: No secrets file found at {SECRETS_PATH}")

load_secrets()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize storage and user profile
storage = Storage(db_path=str(DB_PATH))
user_profile = UserProfile(storage)

# Initialize calendar manager (always available)
calendar_manager = CalendarManager(
    credentials_path=str(CREDENTIALS_PATH),
    token_path=str(TOKEN_PATH)
)

# Initialize planner and bootstrap only if bootstrap is complete
planner = None
bootstrap = None
if user_profile.is_bootstrap_complete():
    planner = Planner(config_path=str(CONFIG_PATH))
    bootstrap = Bootstrap(config_path=str(CONFIG_PATH))

class GoalRequest(BaseModel):
    goal: str

class CommitRequest(BaseModel):
    goal: str
    plan_details: dict
    slots: List[List[str]] # List of [start, end] strings

class GoalAction(BaseModel):
    action: str # done, drop, postpone

class BasicDetailsRequest(BaseModel):
    name: str
    date_of_birth: str
    sex: str
    work_field: str = ''

class FamilyDetailsRequest(BaseModel):
    marital_status: str
    dependents: List[Dict]

class AvailabilityRequest(BaseModel):
    slots: List[Dict]
    sync_to_calendar: bool = False

class AIConfigRequest(BaseModel):
    provider: str
    model: str
    api_key: str
    base_url: Optional[str] = None

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/profile")
def get_profile():
    return planner.config.get('user_profile', {})

@app.post("/goals/plan")
def plan_goal(req: GoalRequest):
    try:
        plan, slots = planner.plan_new_goal(req.goal)
        # Convert datetime objects to string for JSON serialization
        slots_str = [[s.isoformat(), e.isoformat()] for s, e in slots]
        return {"plan": plan, "slots": slots_str}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/goals")
def create_goal(req: CommitRequest):
    import datetime
    slots_dt = []
    for s, e in req.slots:
        slots_dt.append((datetime.datetime.fromisoformat(s), datetime.datetime.fromisoformat(e)))
        
    goal_id = planner.commit_plan(req.goal, slots_dt, req.plan_details)
    return {"goal_id": goal_id, "status": "scheduled"}

@app.get("/goals")
def list_goals():
    return storage.list_goals()

@app.post("/goals/{goal_id}/action")
def goal_action(goal_id: int, req: GoalAction):
    if req.action == 'done':
        planner.mark_goal_done(goal_id)
    elif req.action == 'drop':
        planner.drop_goal(goal_id)
    elif req.action == 'postpone':
        planner.postpone_goal(goal_id)
    else:
        raise HTTPException(status_code=400, detail="Invalid action")
    return {"status": "updated"}

@app.get("/auth/status")
def auth_status():
    """Check calendar connection status."""
    return {"connected": calendar_manager.is_connected()}

@app.post("/auth/connect")
def auth_connect():
    """Initiate calendar authentication flow."""
    try:
        calendar_manager.authenticate()
        return {"status": "connected"}
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail="Credentials file not found. Please upload credentials.json first.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/auth/upload-credentials")
async def upload_credentials(file: UploadFile = File(...)):
    """Upload Google Calendar credentials.json file."""
    try:
        # Validate file is JSON
        if not file.filename.endswith('.json'):
            raise HTTPException(status_code=400, detail="File must be a JSON file")
        
        # Read and save the file
        contents = await file.read()
        
        # Save to credentials path
        with open(CREDENTIALS_PATH, 'wb') as f:
            f.write(contents)
        
        return {"status": "uploaded", "message": "Credentials file uploaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload credentials: {str(e)}")

# Bootstrap endpoints
@app.get("/bootstrap/status")
def bootstrap_status():
    """Check if bootstrap has been completed."""
    is_complete = user_profile.is_bootstrap_complete()
    profile = user_profile.get_profile() if is_complete else None
    return {
        "complete": is_complete,
        "profile": profile
    }

@app.post("/bootstrap/user-details")
def save_user_details(req: BasicDetailsRequest):
    """Save basic user details."""
    try:
        success = user_profile.save_basic_details(
            name=req.name,
            date_of_birth=req.date_of_birth,
            sex=req.sex,
            work_field=req.work_field
        )
        if success:
            return {"status": "saved"}
        else:
            raise HTTPException(status_code=500, detail="Failed to save user details")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/bootstrap/family-details")
def save_family_details(req: FamilyDetailsRequest):
    """Save family details."""
    try:
        success = user_profile.save_family_details(
            marital_status=req.marital_status,
            dependents=req.dependents
        )
        if success:
            return {"status": "saved"}
        else:
            raise HTTPException(status_code=500, detail="Failed to save family details")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/bootstrap/availability")
def save_availability(req: AvailabilityRequest):
    """Save availability slots."""
    try:
        success = user_profile.save_availability(
            availability_slots=req.slots,
            sync_to_calendar=req.sync_to_calendar
        )
        if success:
            return {"status": "saved"}
        else:
            raise HTTPException(status_code=500, detail="Failed to save availability")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/bootstrap/ai-config")
def save_ai_config(req: AIConfigRequest):
    """Save AI configuration."""
    try:
        success = user_profile.save_ai_config(
            provider=req.provider,
            model=req.model,
            api_key=req.api_key,
            base_url=req.base_url
        )
        if success:
            # Reload environment variables
            load_dotenv(SECRETS_PATH)
            return {"status": "saved"}
        else:
            raise HTTPException(status_code=500, detail="Failed to save AI config")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/bootstrap/complete")
def complete_bootstrap():
    """Mark bootstrap as complete and initialize planner."""
    global planner, bootstrap
    try:
        success = user_profile.mark_bootstrap_complete()
        if success:
            load_secrets()
            # Initialize planner and bootstrap now that setup is complete
            planner = Planner(config_path=str(CONFIG_PATH))
            bootstrap = Bootstrap(config_path=str(CONFIG_PATH))
            return {"status": "complete"}
        else:
            raise HTTPException(status_code=500, detail="Failed to complete bootstrap")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
