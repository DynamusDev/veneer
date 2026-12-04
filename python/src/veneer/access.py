"""Who may see which screens: a login hand-off URL and a static allow-list of operations.

Important: ``allow`` only decides which buttons and screens the UI shows. It is not authorization.
Your API must enforce permissions itself, because anyone can call it without this UI.
Mirrored in node/src/access.ts; both are tested against fixtures/access/cases.json.
"""
from __future__ import annotations

OPS = ("list", "detail", "create", "update", "delete")
_BAD_URL_CHARS = set("\"'<>`\\")


class AccessError(ValueError):
    pass


def _login_url_ok(s: str) -> bool:
    if len(s) > 2048 or any(c.isspace() or c in _BAD_URL_CHARS or ord(c) < 32 for c in s):
        return False
    if s.startswith("/"):
        return not s.startswith("//")
    return s.startswith("https://") and len(s) > len("https://")


def validate_auth(auth: object) -> dict | None:
    """``{"login_url": "/auth/login"}`` -> ``{"loginUrl": ...}`` (the shape the UI reads), or None."""
    if auth is None:
        return None
    if not isinstance(auth, dict):
        raise AccessError("auth must be an object, for example {'login_url': '/auth/login'}")
    unknown = sorted(set(auth) - {"login_url"})
    if unknown:
        raise AccessError(f"unknown auth key(s): {', '.join(unknown)} (allowed: login_url)")
    if "login_url" not in auth:
        return None
    url = auth["login_url"]
    if not isinstance(url, str) or not _login_url_ok(url):
        raise AccessError("auth login_url must be an https:// URL or a path starting with /")
    return {"loginUrl": url}


def validate_allow(allow: object) -> dict | None:
    """``{"*": [...], "items": [...]}`` with operations from OPS; the resource key overrides ``"*"``."""
    if allow is None:
        return None
    if not isinstance(allow, dict):
        raise AccessError("allow must be an object such as {'*': ['list', 'detail']}")
    out: dict = {}
    for key, ops in allow.items():
        if not isinstance(key, str) or not isinstance(ops, (list, tuple)):
            raise AccessError("allow maps a resource name (or '*') to a list of operations")
        bad = [o for o in ops if o not in OPS]
        if bad:
            raise AccessError(f"unknown operation(s) {bad!r} for '{key}' (allowed: {', '.join(OPS)})")
        out[key] = [o for o in OPS if o in ops]
    return out


def apply_allow(model: dict, allow: dict | None) -> None:
    """Remove operations that are not allowed from a model dict, in place."""
    if not allow:
        return
    default = allow.get("*")
    for r in model.get("resources", []):
        ops = allow.get(r["name"], default)
        if ops is None:
            continue
        r["operations"] = {k: v for k, v in r["operations"].items() if k in ops}
