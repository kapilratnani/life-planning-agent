import sqlite3
import json
import datetime
import os

class Storage:
    def __init__(self, db_path='life_planner.db'):
        self.db_path = db_path
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            # Goals table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS goals (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    status TEXT DEFAULT 'active', -- active, completed, dropped, paused
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    plan_details TEXT -- JSON string of the plan
                )
            ''')
            # Events table (mapping calendar events to goals)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    goal_id INTEGER,
                    calendar_event_id TEXT,
                    start_time TIMESTAMP,
                    end_time TIMESTAMP,
                    status TEXT DEFAULT 'scheduled', -- scheduled, done, missed
                    FOREIGN KEY(goal_id) REFERENCES goals(id)
                )
            ''')
            # User profiles table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_profiles (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    date_of_birth TEXT,
                    sex TEXT,
                    work_field TEXT,
                    marital_status TEXT,
                    dependents TEXT, -- JSON string
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            # Availability slots table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS availability_slots (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    day_of_week TEXT, -- Monday, Tuesday, etc.
                    start_time TEXT, -- HH:MM format
                    end_time TEXT, -- HH:MM format
                    slot_type TEXT, -- 'busy' or 'free'
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            # App config table (key-value store)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS app_config (
                    key TEXT PRIMARY KEY,
                    value TEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()

    def add_goal(self, title, plan_details):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('INSERT INTO goals (title, plan_details) VALUES (?, ?)', 
                           (title, json.dumps(plan_details)))
            return cursor.lastrowid

    def list_goals(self, status=None):
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            if status:
                cursor.execute('SELECT * FROM goals WHERE status = ?', (status,))
            else:
                cursor.execute('SELECT * FROM goals')
            return [dict(row) for row in cursor.fetchall()]

    def get_goal(self, goal_id):
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM goals WHERE id = ?', (goal_id,))
            row = cursor.fetchone()
            return dict(row) if row else None

    def update_goal_status(self, goal_id, status):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('UPDATE goals SET status = ? WHERE id = ?', (status, goal_id))
            
    def add_event(self, goal_id, calendar_event_id, start_time, end_time):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO events (goal_id, calendar_event_id, start_time, end_time) 
                VALUES (?, ?, ?, ?)
            ''', (goal_id, calendar_event_id, start_time, end_time))

    def get_goal_events(self, goal_id):
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM events WHERE goal_id = ?', (goal_id,))
            return [dict(row) for row in cursor.fetchall()]
    
    # User Profile Methods
    def save_user_profile(self, profile_data):
        """Create or update user profile."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            # Check if profile exists
            cursor.execute('SELECT id FROM user_profiles LIMIT 1')
            existing = cursor.fetchone()
            
            if existing:
                # Update existing profile
                self.update_user_profile(profile_data)
            else:
                # Insert new profile
                cursor.execute('''
                    INSERT INTO user_profiles (name, date_of_birth, sex, work_field)
                    VALUES (?, ?, ?, ?)
                ''', (
                    profile_data.get('name'),
                    profile_data.get('date_of_birth'),
                    profile_data.get('sex'),
                    profile_data.get('work_field')
                ))
                conn.commit()
    
    def update_user_profile(self, updates):
        """Update user profile fields."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Build dynamic update query
            set_clauses = []
            values = []
            
            for key, value in updates.items():
                set_clauses.append(f"{key} = ?")
                values.append(value)
            
            if set_clauses:
                set_clauses.append("updated_at = CURRENT_TIMESTAMP")
                query = f"UPDATE user_profiles SET {', '.join(set_clauses)} WHERE id = (SELECT id FROM user_profiles LIMIT 1)"
                cursor.execute(query, values)
                conn.commit()
    
    def get_user_profile(self):
        """Get user profile data."""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM user_profiles LIMIT 1')
            row = cursor.fetchone()
            return dict(row) if row else None
    
    # Availability Slots Methods
    def save_availability_slots(self, slots):
        """Save availability slots. Replaces existing slots."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            # Clear existing slots
            cursor.execute('DELETE FROM availability_slots')
            
            # Insert new slots
            for slot in slots:
                cursor.execute('''
                    INSERT INTO availability_slots (day_of_week, start_time, end_time, slot_type)
                    VALUES (?, ?, ?, ?)
                ''', (
                    slot.get('day_of_week'),
                    slot.get('start_time'),
                    slot.get('end_time'),
                    slot.get('slot_type')
                ))
            conn.commit()
    
    def get_availability_slots(self):
        """Get all availability slots."""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM availability_slots ORDER BY id')
            return [dict(row) for row in cursor.fetchall()]
    
    # App Config Methods
    def update_app_config(self, key, value):
        """Set or update a config value."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT OR REPLACE INTO app_config (key, value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
            ''', (key, value))
            conn.commit()
    
    def get_app_config(self, key, default=None):
        """Get a config value."""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT value FROM app_config WHERE key = ?', (key,))
            row = cursor.fetchone()
            return row[0] if row else default
    
    def get_all_app_config(self):
        """Get all config values as a dict."""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute('SELECT key, value FROM app_config')
            return {row['key']: row['value'] for row in cursor.fetchall()}
