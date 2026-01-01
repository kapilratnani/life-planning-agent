from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# We are running as uvicorn src.server:app, so we are in a package.
# Use relative imports.
from .planner import Planner
from .bootstrap import Bootstrap
from .storage import Storage

# Setup paths relative to this file (src/server.py)
# Project root is parent of src
SRC_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SRC_DIR.parent
CONFIG_PATH = PROJECT_ROOT / 'config' / 'config.yaml'
SECRETS_PATH = PROJECT_ROOT / 'config' / 'secrets.env'
CREDENTIALS_PATH = PROJECT_ROOT / 'credentials.json'
TOKEN_PATH = PROJECT_ROOT / 'token.pickle'
DB_PATH = PROJECT_ROOT / 'life_planner.db'

# Load secrets
load_dotenv(SECRETS_PATH)

print(f"DEBUG: Loaded secrets from {SECRETS_PATH}")
print(f"DEBUG: OPENAI_API_KEY present: {'yes' if os.environ.get('OPENAI_API_KEY') else 'no'}")
print(f"DEBUG: Config Path: {CONFIG_PATH}")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize with absolute paths
os.chdir(PROJECT_ROOT)

planner = Planner(config_path=str(CONFIG_PATH))
bootstrap = Bootstrap(config_path=str(CONFIG_PATH))
storage = Storage(db_path=str(DB_PATH))

class GoalRequest(BaseModel):
    goal: str

class CommitRequest(BaseModel):
    goal: str
    plan_details: dict
    slots: List[List[str]] # List of [start, end] strings

class GoalAction(BaseModel):
    action: str # done, drop, postpone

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
    return {"connected": planner.calendar.is_connected()}

@app.post("/auth/connect")
def auth_connect():
    try:
        planner.calendar.authenticate()
        return {"status": "connected"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
