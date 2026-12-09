from fastapi import APIRouter, Request, HTTPException
from datetime import datetime
import platform
import uuid
import socket

app24004_teachbot_be_mod00_diagnostic_api = APIRouter()
'''
# Digi PIN endpoint: returns full object
@app24004_teachbot_be_mod00_diagnostic_api.get("/digipin", response_description="Get full Digi PIN object")
async def get_digi_pin(request: Request):
    """
    Returns a full Digi PIN object with 10 properties
    """
    try:
        user_agent = request.headers.get("user-agent", "unknown")
        ip_address = request.client.host if request.client else "0.0.0.0"

        # Generate a 6-character alphanumeric PIN
        seed = str(datetime.utcnow()) + user_agent + ip_address
        hash_val = abs(hash(seed))
        chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
        pin = "".join([chars[(hash_val // (36**i)) % 36] for i in range(6)])

        digi_pin_obj = {
            "pin": pin,
            "latitude": 0.0,              # fill from geolocation if available
            "longitude": 0.0,
            "user_agent": user_agent,
            "os": platform.system() + " " + platform.release(),
            "browser": user_agent,
            "network": ip_address,
            "last_updated": datetime.utcnow().isoformat(),
            "session_id": str(uuid.uuid4()),
            "checksum": hash_val
        }

        return digi_pin_obj

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Example endpoint to validate Digi PIN object
@app24004_teachbot_be_mod00_diagnostic_api.post("/validate", response_description="Validate Digi PIN")
async def validate_digi_pin(pin_obj: dict):
    """
    Expects the full Digi PIN object (10 properties) and validates it
    """
    required_keys = ["pin", "latitude", "longitude", "user_agent", "os",
                     "browser", "network", "last_updated", "session_id", "checksum"]
    if not all(k in pin_obj for k in required_keys):
        raise HTTPException(status_code=400, detail="Invalid Digi PIN object")

    # For demo, simple validation: check pin length & checksum type
    if len(pin_obj["pin"]) == 6 and isinstance(pin_obj["checksum"], int):
        return {"valid": True, "message": "Digi PIN is valid"}
    else:
        return {"valid": False, "message": "Invalid Digi PIN"}
'''