import yaml
import os

class Bootstrap:
    def __init__(self, config_path='config/config.yaml'):
        self.config_path = config_path
        self.config = self._load_config()

    def _load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, 'r') as f:
                return yaml.safe_load(f) or {}
        return {}

    def _save_config(self):
        with open(self.config_path, 'w') as f:
            yaml.dump(self.config, f)

    def run_setup(self):
        print("Welcome to Life Planning Agent Setup")
        
        # 1. User Working Hours
        print("\n--- Working Hours ---")
        start = input(f"Start time (HH:MM) [{self.config.get('user_profile', {}).get('working_hours', {}).get('start', '09:00')}]: ") or '09:00'
        end = input(f"End time (HH:MM) [{self.config.get('user_profile', {}).get('working_hours', {}).get('end', '17:00')}]: ") or '17:00'
        
        if 'user_profile' not in self.config:
            self.config['user_profile'] = {}
        if 'working_hours' not in self.config['user_profile']:
            self.config['user_profile']['working_hours'] = {}
            
        self.config['user_profile']['working_hours']['start'] = start
        self.config['user_profile']['working_hours']['end'] = end

        # 2. Family Situation
        print("\n--- Personal Context ---")
        status = input("Family Status (single/married/kids) [single]: ") or "single"
        self.config['user_profile']['family_status'] = status

        # 3. Rest Days
        print("\n--- Preferences ---")
        rest_days = input("Rest days (comma separated, e.g., Sat,Sun) [Sat,Sun]: ") or "Sat,Sun"
        self.config['user_profile']['rest_days'] = [d.strip() for d in rest_days.split(',')]
        
        # 4. Hobbies
        hobbies = input("Hobbies (comma separated): ")
        self.config['user_profile']['hobbies'] = [h.strip() for h in hobbies.split(',')] if hobbies else []

        self._save_config()
        print("\nConfiguration saved!")

if __name__ == "__main__":
    Bootstrap().run_setup()
