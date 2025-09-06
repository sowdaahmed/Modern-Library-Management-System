# run.py (backend root)
import os
from dotenv import load_dotenv
from server import create_app

# Load environment variables from .env file
load_dotenv()

# Create Flask app using the factory pattern
app = create_app()

if __name__ == "__main__":
    # Run the app
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=True
    )
