from app import app
from veneer.fastapi import mount

mount(app)  # UI at /app
