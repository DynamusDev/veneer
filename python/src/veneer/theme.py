"""White-label theme: validated once, at mount time, then shared by the model and the web manifest.

The accent ends up in CSS and the logo in an ``<img>`` on the page your users see, so everything is
checked against a short allow-list instead of being passed through. Mirrored in node/src/theme.ts;
both are tested against fixtures/theme/cases.json.
"""
from __future__ import annotations

import re

KEYS = ("name", "accent", "logo", "icon")
MAX_NAME = 60
MAX_DATA_URI = 200_000
DEFAULT_BG = "#07110c"

_HEX = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")
_DATA = re.compile(r"^data:image/(?:png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$")
_BAD_URL_CHARS = set("\"'<>`\\")


class ThemeError(ValueError):
    pass


def _image_ref_ok(s: str) -> bool:
    if s.startswith("data:"):
        return len(s) <= MAX_DATA_URI and bool(_DATA.match(s))
    if len(s) > 2048 or any(c.isspace() or c in _BAD_URL_CHARS or ord(c) < 32 for c in s):
        return False
    if s.startswith("/"):
        return not s.startswith("//")
    if s.startswith("./") or s.startswith("../"):
        return True
    return s.startswith("https://") and len(s) > len("https://")


def validate_theme(theme: object) -> dict | None:
    """Return the normalised theme (only the keys given), or None for "no theme". Raise ThemeError."""
    if theme is None:
        return None
    if not isinstance(theme, dict):
        raise ThemeError("theme must be an object with any of: " + ", ".join(KEYS))
    unknown = sorted(set(theme) - set(KEYS))
    if unknown:
        raise ThemeError(f"unknown theme key(s): {', '.join(unknown)} (allowed: {', '.join(KEYS)})")
    out: dict = {}
    if "name" in theme:
        n = theme["name"]
        if not isinstance(n, str) or not n.strip():
            raise ThemeError("theme name must be a non-empty string")
        n = n.strip()
        if len(n) > MAX_NAME or any(ord(c) < 32 or ord(c) == 127 for c in n):
            raise ThemeError(f"theme name must be at most {MAX_NAME} characters, without control characters")
        out["name"] = n
    if "accent" in theme:
        a = theme["accent"]
        if not isinstance(a, str) or not _HEX.match(a):
            raise ThemeError("theme accent must be a hex colour like #0ea5e9")
        a = a.lower()
        if len(a) == 4:
            a = "#" + "".join(c * 2 for c in a[1:])
        out["accent"] = a
    for key in ("logo", "icon"):
        if key in theme:
            v = theme[key]
            if not isinstance(v, str) or not _image_ref_ok(v):
                raise ThemeError(
                    f"theme {key} must be an https:// URL, a path starting with / or ./, or a base64 image data: URI"
                )
            out[key] = v
    return out or None


def manifest_for(theme: dict | None, title: str = "") -> dict:
    """The web app manifest. With no ``icon`` in the theme the generic Veneer icons are used."""
    theme = theme or {}
    name = theme.get("name") or title or "App"
    if theme.get("icon"):
        icons = [{"src": theme["icon"], "sizes": "512x512", "purpose": "any"}]
    else:
        icons = [
            {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any"},
        ]
    return {
        "name": name,
        "short_name": name[:12],
        "start_url": "./",
        "scope": "./",
        "display": "standalone",
        "background_color": DEFAULT_BG,
        "theme_color": DEFAULT_BG,
        "icons": icons,
    }
