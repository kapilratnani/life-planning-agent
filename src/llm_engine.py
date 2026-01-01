from openai import OpenAI
import os
import yaml

class LLMEngine:
    def __init__(self, config_path='config/config.yaml'):
        self.config = self._load_config(config_path)
        # Assuming API key is set in environment or we can pass it here
        # For now, default to looking for env var OPENAI_API_KEY
        self.client = OpenAI(
            api_key=os.environ.get("OPENAI_API_KEY"),
            base_url=self.config.get('llm', {}).get('base_url', 'https://api.openai.com/v1')
        )
        self.model = self.config.get('llm', {}).get('model', 'gpt-4-turbo-preview')

    def _load_config(self, path):
        try:
            with open(path, 'r') as f:
                return yaml.safe_load(f)
        except Exception as e:
            print(f"Warning: Could not load config from {path}: {e}")
            return {}

    def decompose_goal(self, goal, user_profile):
        """
        Asks LLM to break down a goal into actionable sessions (duration, frequency, type).
        """
        prompt = f"""
        User Goal: {goal}
        User Context: {user_profile}
        
        Break this goal down into a structured study/activity plan. 
        Determine:
        1. Recommended session duration (in minutes).
        2. Frequency (times per week).
        3. Total estimated weeks to complete (if applicable).
        4. Best time of day helper (e.g., "morning for focus").
        
        Return JSON format:
        {{
            "session_duration_minutes": int,
            "sessions_per_week": int,
            "total_weeks_estimate": int,
            "preferred_time_of_day": "morning|afternoon|evening|any",
            "reasoning": "string"
        }}
        """
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are an expert life planning assistant."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return response.choices[0].message.content

    def check_feasibility(self, goal_plan, available_slots):
        """
        Asks LLM if the proposed plan fits into the available slots reasonably.
        """
        # Placeholder for more advanced logic
        pass
