"""User service for prototype profiles, preferences, and devices."""
from __future__ import annotations

from app.data import postgres

_demo_users = [
    {"id": "u_001", "phone": "+27821233411", "name": "Naledi Mokoena", "tier": "gold", "devices": 2},
    {"id": "u_002", "phone": "+27841128821", "name": "Thabo Dlamini", "tier": "silver", "devices": 1},
    {"id": "u_003", "phone": "+27763330027", "name": "Amina Patel", "tier": "platinum", "devices": 3},
    {"id": "u_004", "phone": "+27831229912", "name": "Michael Naidoo", "tier": "silver", "devices": 1},
]


async def list_users() -> list[dict]:
    extra = await postgres.select("users")
    return _demo_users + extra
