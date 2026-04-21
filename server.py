import os
import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv

from pydantic import BaseModel
from typing import List, Optional

load_dotenv()

app = FastAPI()

class ApplePayCard(BaseModel):
    id: str
    type: str # visa, mastercard, amex
    last4: str
    color: str

# Database simulation
class SecurityConfig(BaseModel):
    passcodeEnabled: bool = False
    passcode: str = ""
    faceIdEnabled: bool = False
    touchIdEnabled: bool = False
    applePayEnabled: bool = False
    cards: List[ApplePayCard] = []

device_db = {
    "security": SecurityConfig(),
    "notifications": []
}

# API routes
@app.get("/api/health")
async def health():
    return {"status": "ok", "platform": "iPhone 17 Pro Max Simulator"}

@app.get("/api/security")
async def get_security():
    return device_db["security"]

@app.post("/api/security")
async def update_security(config: SecurityConfig):
    device_db["security"] = config
    return config

@app.get("/api/notifications")
async def get_notifications():
    return device_db["notifications"]

@app.post("/api/notifications")
async def add_notification(notif: dict):
    device_db["notifications"].append(notif)
    return notif

# Static files for production
dist_path = os.path.join(os.getcwd(), "dist")
if os.path.exists(dist_path):
    app.mount("/", StaticFiles(directory=dist_path, html=True), name="static")
else:
    @app.get("/")
    async def root():
        return {"message": "Vite dev server should be running for frontend. This is the Python Backend."}

if __name__ == "__main__":
    # If we are running in the AI Studio environment, we use the PORT env var for the public port.
    # For local development within the container (proxying), we can use a fixed port.
    port = int(os.environ.get("API_PORT", 8000))
    print(f"Starting Python API server on http://0.0.0.0:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
