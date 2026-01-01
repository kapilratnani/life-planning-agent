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
