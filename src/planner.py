import datetime
import json
from .calendar_manager import CalendarManager
from .llm_engine import LLMEngine
from .storage import Storage

class Planner:
    def __init__(self, config_path='config/config.yaml'):
        self.calendar = CalendarManager()
        self.llm = LLMEngine(config_path)
        self.storage = Storage()
        self.config = self.llm.config

    def plan_new_goal(self, goal_text):
        print(f"Analyzing goal: {goal_text}...")
        
        # 1. Get user profile context
        user_profile = self.config.get('user_profile', {})
        
        # 2. Decompose goal via LLM
        plan_json_str = self.llm.decompose_goal(goal_text, user_profile)
        try:
            plan = json.loads(plan_json_str)
        except json.JSONDecodeError:
            clean_json = plan_json_str.replace('```json', '').replace('```', '')
            plan = json.loads(clean_json)
            
        print(f"Proposed Plan: {plan}")
        
        # 3. Check existing goals/conflicts (Simple check)
        active_goals = self.storage.list_goals(status='active')
        if active_goals:
            print(f"Note: You have {len(active_goals)} active goals. Scheduling might be tight.")

        # 4. Find slots
        suggested_slots = self._find_simulation_slots(plan)
        
        return plan, suggested_slots

    def _find_simulation_slots(self, plan):
        duration = plan.get('session_duration_minutes', 60)
        freq = plan.get('sessions_per_week', 3)
        time_pref = plan.get('preferred_time_of_day', 'any')
        
        slots = []
        base_hour = 9 
        if 'afternoon' in time_pref: base_hour = 14
        if 'evening' in time_pref: base_hour = 19
        
        today = datetime.datetime.now()
        cur = today + datetime.timedelta(days=1)
        
        count = 0
        while count < freq:
            # TODO: robust conflict check with CalendarManager.list_events
            start = cur.replace(hour=base_hour, minute=0, second=0, microsecond=0)
            end = start + datetime.timedelta(minutes=duration)
            
            slots.append((start, end))
            count += 1
            cur += datetime.timedelta(days=2)
            
        return slots

    def commit_plan(self, goal_text, slots, plan_details):
        # 1. Save Goal to DB
        goal_id = self.storage.add_goal(goal_text, plan_details)
        
        # 2. Add events to Calendar and DB
        count = 0
        for start, end in slots:
            count += 1
            summary = f"Goal: {goal_text} (#{count})"
            link = self.calendar.add_event(summary, start, end)
            
            # Save event to DB
            # We assume link or event ID is returned. 
            # If add_event returns link, we might need event ID. 
            # For now, storing link as ID placeholder or updating calendar_manager to return ID.
            # Let's just store the link/ID available.
            self.storage.add_event(goal_id, link['id'], start, end)
            
            print(f"Scheduled: {summary} at {start} -> {link}")
            
        return goal_id

    def list_active_goals(self):
        return self.storage.list_goals(status='active')

    def mark_goal_done(self, goal_id):
        self.storage.update_goal_status(goal_id, 'completed')
        # Logic to remove future events if any?
        # For 'completed', maybe we keep history.

    def drop_goal(self, goal_id):
        self.storage.update_goal_status(goal_id, 'dropped')
        # Logic to delete future events from calendar
        events = self.storage.get_goal_events(goal_id)
        for event in events:
            # We would need the actual event ID to delete from Google Calendar
            # self.calendar.delete_event(event['calendar_event_id'])
            pass
        print(f"Goal {goal_id} dropped.")

    def postpone_goal(self, goal_id):
        self.storage.update_goal_status(goal_id, 'paused')
        
        # Delete future events, similar to drop
        events = self.storage.get_goal_events(goal_id)
        now = datetime.datetime.now()
        
        for event in events:
            try:
                start_str = event['start_time']
                if isinstance(start_str, str):
                    start_dt = datetime.datetime.fromisoformat(start_str)
                else:
                    start_dt = start_str
                
                if start_dt > now:
                    print(f"Deleting event {event['calendar_event_id']} for paused goal...")
                    self.calendar.delete_event(event['calendar_event_id'])
            except Exception as e:
                print(f"Error processing event for deletion: {e}")

        print(f"Goal {goal_id} paused.")
