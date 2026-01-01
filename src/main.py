import argparse
import sys
import os

# Allow importing from current directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from bootstrap import Bootstrap
from planner import Planner

def main():
    parser = argparse.ArgumentParser(description="Life Planning Agent")
    parser.add_argument('--setup', action='store_true', help="Run initial user setup")
    parser.add_argument('--goal', type=str, help="Add a new goal (e.g., 'Learn Python')")
    parser.add_argument('--commit', action='store_true', help="Commit the proposed plan to calendar (use with --goal)")

    args = parser.parse_args()

    if args.setup:
        Bootstrap().run_setup()
        return

    if args.goal:
        planner = Planner()
        plan, slots = planner.plan_new_goal(args.goal)
        
        print("\n--- Proposed Schedule ---")
        for i, (start, end) in enumerate(slots):
            print(f"{i+1}. {start.strftime('%Y-%m-%d %H:%M')} - {end.strftime('%H:%M')}")
            
        if args.commit:
            confirm = input("\nDo you want to add these to your calendar? (y/n): ")
            if confirm.lower() == 'y':
                planner.commit_plan(args.goal, slots)
                print("Goals scheduled!")
            else:
                print("Operation cancelled.")
        else:
            print("\nUse --commit to save this schedule to your calendar.")
            
    if not len(sys.argv) > 1:
        parser.print_help()

if __name__ == "__main__":
    main()
