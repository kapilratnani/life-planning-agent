from calendar_manager import CalendarManager
import os
import sys

# Ensure we can find the module if run from root
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

def setup_auth():
    print("Initializing Google Calendar Authentication...")
    print("A browser window should open (or you will be given a URL) to authorize the app.")
    
    try:
        # This will trigger the auth flow and save token.pickle
        cm = CalendarManager(credentials_path='credentials.json')
        if cm.service:
            print("\nSUCCESS: Authentication complete! 'token.pickle' has been saved.")
            print("You can now restart the backend/app.")
        else:
            print("\nFAILED: Could not obtain service.")
    except Exception as e:
        print(f"\nERROR during auth: {e}")

if __name__ == "__main__":
    setup_auth()
