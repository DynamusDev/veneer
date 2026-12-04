"""FastAPI adapter: ``mount(app)`` serves the UI at ``/app`` (default)."""
from __future__ import annotations

from pathlib import Path

from .loader import load_spec
from .resources import detect_resources

STATIC = Path(__file__).parent / "static"


def mount(app, path: str = "/app") -> None:
    """Serve the generated UI and its resource model from an existing FastAPI app.

    The model is computed from ``app.openapi()`` on each request, so it always
    matches the running API. Veneer's own routes are excluded from the schema.
    """
    from fastapi.responses import JSONResponse
    from fastapi.staticfiles import StaticFiles

    if not (STATIC / "index.html").exists():
        raise RuntimeError("Veneer UI bundle is missing from this install (static/index.html).")
    path = "/" + path.strip("/")

    def model():
        spec = load_spec(app.openapi())
        return JSONResponse(detect_resources(spec).to_dict(title=spec.get("info", {}).get("title", "")))

    app.add_api_route(f"{path}/_veneer.json", model, include_in_schema=False)
    app.mount(path, StaticFiles(directory=STATIC, html=True), name="veneer-ui")
