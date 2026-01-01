import datetime
import os.path
import pickle
from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

SCOPES = ['https://www.googleapis.com/auth/calendar']

class CalendarManager:
    def __init__(self, credentials_path='credentials.json', token_path='token.pickle'):
        self.creds = None
        self.service = None
        self.credentials_path = credentials_path
        self.token_path = token_path
        # Try to load existing token, but don't force auth on init
        self._load_token()

    def _load_token(self):
        """Loads token if exists and is valid."""
        if os.path.exists(self.token_path):
            with open(self.token_path, 'rb') as token:
                self.creds = pickle.load(token)
            
            if self.creds and self.creds.valid:
                self.service = build('calendar', 'v3', credentials=self.creds)
            elif self.creds and self.creds.expired and self.creds.refresh_token:
                try:
                    self.creds.refresh(Request())
                    self.service = build('calendar', 'v3', credentials=self.creds)
                     # Save the credentials for the next run
                    with open(self.token_path, 'wb') as token:
                        pickle.dump(self.creds, token)
                except Exception as e:
                    print(f"Token refresh failed: {e}")
                    self.creds = None
                    self.service = None

    def is_connected(self):
        return self.service is not None

    def authenticate(self):
        """Triggers the auth flow."""
        if not os.path.exists(self.credentials_path):
            raise FileNotFoundError(f"Credentials file not found at {self.credentials_path}")
        
        flow = InstalledAppFlow.from_client_secrets_file(
            self.credentials_path, SCOPES)
        # desktop app flow
        self.creds = flow.run_local_server(port=0, prompt='consent', authorization_prompt_message='Please authorize this app to access your Google Calendar.')
        
        # Save the credentials for the next run
        with open(self.token_path, 'wb') as token:
            pickle.dump(self.creds, token)

        self.service = build('calendar', 'v3', credentials=self.creds)
        return True

    def list_upcoming_events(self, max_results=10, calendar_id='primary'):
        """Lists upcoming events."""
        if not self.service:
            return []
        now = datetime.datetime.utcnow().isoformat() + 'Z'  # 'Z' indicates UTC time
        events_result = self.service.events().list(calendarId=calendar_id, timeMin=now,
                                              maxResults=max_results, singleEvents=True,
                                              orderBy='startTime').execute()
        return events_result.get('items', [])

    def add_event(self, summary, start_time, end_time, description=None, calendar_id='primary'):
        """
        Adds an event to the calendar.
        start_time and end_time should be datetime objects.
        """
        event = {
            'summary': summary,
            'description': description,
            'start': {
                'dateTime': start_time.isoformat(),
                'timeZone': 'UTC',
            },
            'end': {
                'dateTime': end_time.isoformat(),
                'timeZone': 'UTC',
            },
        }

        if not self.service:
            return {'id': 'mock-id', 'link': "http://mock-calendar-link/event-id"}

        event = self.service.events().insert(calendarId=calendar_id, body=event).execute()
        return {'id': event.get('id'), 'link': event.get('htmlLink')}

    def delete_event(self, event_id, calendar_id='primary'):
        """Deletes an event from the calendar."""
        if not self.service:
            print(f"Mock delete event: {event_id}")
            return True
            
        try:
            self.service.events().delete(calendarId=calendar_id, eventId=event_id).execute()
            return True
        except Exception as e:
            print(f"Error deleting event {event_id}: {e}")
            return False

    def find_free_slots(self, start_date, end_date, duration_minutes, calendar_id='primary'):
        """
        Simple heuristic to find free slots. (To be expanded)
        """
        pass
