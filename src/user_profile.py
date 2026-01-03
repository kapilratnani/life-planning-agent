import os
import platform
from pathlib import Path
from typing import Optional, Dict, List
import json


class UserProfile:
    """Manages user profile data and OS-specific app data directory."""
    
    @staticmethod
    def get_app_data_dir() -> Path:
        """Get OS-specific application data directory."""
        system = platform.system()
        
        if system == "Darwin":  # macOS
            base = Path.home() / "Library" / "Application Support"
        elif system == "Windows":
            base = Path(os.environ.get("APPDATA", Path.home() / "AppData" / "Roaming"))
        else:  # Linux and others
            base = Path.home() / ".local" / "share"
        
        app_dir = base / "LifePlanningAgent"
        app_dir.mkdir(parents=True, exist_ok=True)
        return app_dir
    
    @staticmethod
    def get_config_path() -> Path:
        """Get path to config.yaml in app data directory."""
        return UserProfile.get_app_data_dir() / "config.yaml"
    
    @staticmethod
    def get_secrets_path() -> Path:
        """Get path to secrets.env in app data directory."""
        return UserProfile.get_app_data_dir() / "secrets.env"
    
    @staticmethod
    def get_db_path() -> Path:
        """Get path to database in app data directory."""
        return UserProfile.get_app_data_dir() / "life_planner.db"
    
    @staticmethod
    def get_credentials_path() -> Path:
        """Get path to Google credentials in app data directory."""
        return UserProfile.get_app_data_dir() / "credentials.json"
    
    @staticmethod
    def get_token_path() -> Path:
        """Get path to Google token in app data directory."""
        return UserProfile.get_app_data_dir() / "token.pickle"
    
    def __init__(self, storage):
        """Initialize with a Storage instance."""
        self.storage = storage
    
    def save_basic_details(self, name: str, date_of_birth: str, sex: str, work_field: str = '') -> bool:
        """Save basic user details."""
        try:
            self.storage.save_user_profile({
                'name': name,
                'date_of_birth': date_of_birth,
                'sex': sex,
                'work_field': work_field
            })
            return True
        except Exception as e:
            print(f"Error saving basic details: {e}")
            return False
    
    def save_family_details(self, marital_status: str, dependents: List[Dict]) -> bool:
        """
        Save family details.
        
        Args:
            marital_status: 'single', 'married', 'divorced', etc.
            dependents: List of dicts with 'type' ('child'/'parent') and 'age'
        """
        try:
            self.storage.update_user_profile({
                'marital_status': marital_status,
                'dependents': json.dumps(dependents)
            })
            return True
        except Exception as e:
            print(f"Error saving family details: {e}")
            return False
    
    def save_availability(self, availability_slots: List[Dict], sync_to_calendar: bool = False) -> bool:
        """
        Save availability slots.
        
        Args:
            availability_slots: List of dicts with 'day', 'start_time', 'end_time', 'type' (busy/free)
            sync_to_calendar: Whether to sync busy slots to Google Calendar
        """
        try:
            self.storage.save_availability_slots(availability_slots)
            
            # Store sync preference
            self.storage.update_app_config('sync_busy_to_calendar', str(sync_to_calendar))
            
            return True
        except Exception as e:
            print(f"Error saving availability: {e}")
            return False
    
    def save_ai_config(self, provider: str, model: str, api_key: str, base_url: Optional[str] = None) -> bool:
        """Save AI configuration to secrets.env and config."""
        try:
            # Save to secrets.env
            secrets_path = self.get_secrets_path()
            with open(secrets_path, 'w') as f:
                f.write(f"AI_PROVIDER={provider}\n")
                f.write(f"AI_MODEL={model}\n")
                f.write(f"AI_API_KEY={api_key}\n")
                if base_url:
                    f.write(f"AI_BASE_URL={base_url}\n")
            
            # Also save to app_config for easy retrieval
            self.storage.update_app_config('ai_provider', provider)
            self.storage.update_app_config('ai_model', model)
            if base_url:
                self.storage.update_app_config('ai_base_url', base_url)
            
            return True
        except Exception as e:
            print(f"Error saving AI config: {e}")
            return False
    
    def mark_bootstrap_complete(self) -> bool:
        """Mark bootstrap as complete."""
        try:
            self.storage.update_app_config('bootstrap_complete', 'true')
            return True
        except Exception as e:
            print(f"Error marking bootstrap complete: {e}")
            return False
    
    def is_bootstrap_complete(self) -> bool:
        """Check if bootstrap has been completed."""
        try:
            status = self.storage.get_app_config('bootstrap_complete')
            return status == 'true'
        except Exception:
            return False
    
    def get_profile(self) -> Optional[Dict]:
        """Get user profile data."""
        try:
            return self.storage.get_user_profile()
        except Exception as e:
            print(f"Error getting profile: {e}")
            return None
    
    def get_availability_slots(self) -> List[Dict]:
        """Get availability slots."""
        try:
            return self.storage.get_availability_slots()
        except Exception as e:
            print(f"Error getting availability: {e}")
            return []
