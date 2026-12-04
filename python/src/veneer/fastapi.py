"""FastAPI adapter: ``mount(app)`` serves the UI at ``/app`` (default)."""
from __future__ import annotations

from pathlib import Path

from .loader import load_spec
from .resources import detect_resources
from .theme import manifest_for, validate_theme

STATIC = Path(__file__).parent / "static"


def mount(app, path: str = "/app", theme: dict | None = None) -> None:
    """Serve the generated UI and its resource model from an existing FastAPI app.

    The model is computed from ``app.openapi()`` on each request, so it always
    matches the running API. Veneer's own routes are excluded from the schema.

    ``theme`` white-labels the app for the people who use it (all keys optional)::

        mount(app, theme={"name": "Acme Orders", "accent": "#0ea5e9",
                          "logo": "/static/acme.svg", "icon": "https://cdn.example.com/acme-512.png"})

    ``icon`` (a 512x512 PNG) is what the installed app shows; without it the generic Veneer icon is used.
    Raises ``ThemeError`` at mount time if a value is not allowed.
    """
    from fastapi.responses import JSONResponse
    from fastapi.staticfiles import StaticFiles

    if not (STATIC / "index.html").exists():
        raise RuntimeError("Veneer UI bundle is missing from this install (static/index.html).")
    path = "/" + path.strip("/")
    theme = validate_theme(theme)

    def model():
        spec = load_spec(app.openapi())
        data = detect_resources(spec).to_dict(title=spec.get("info", {}).get("title", ""))
        data["theme"] = theme
        return JSONResponse(data)

    app.add_api_route(f"{path}/_veneer.json", model, include_in_schema=False)
    if theme:  # registered before the static mount, so it wins over the generic manifest file

        def manifest():
            title = load_spec(app.openapi()).get("info", {}).get("title", "")
            return JSONResponse(manifest_for(theme, title), media_type="application/manifest+json", headers={"Cache-Control": "no-store"})

        app.add_api_route(f"{path}/manifest.webmanifest", manifest, include_in_schema=False)
    app.mount(path, StaticFiles(directory=STATIC, html=True), name="veneer-ui")
