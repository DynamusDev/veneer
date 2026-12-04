import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from veneer.cli import STATIC
from veneer.fastapi import mount
from veneer.theme import ThemeError

pytestmark = pytest.mark.skipif(not (STATIC / "index.html").exists(), reason="UI bundle not built")


def app_with(theme=None):
    app = FastAPI(title="Demo API")

    @app.get("/items")
    def items():
        return []

    mount(app, theme=theme)
    return TestClient(app)


def test_mount_without_theme_keeps_the_generic_manifest_and_a_null_theme():
    c = app_with()
    assert c.get("/app/_veneer.json").json()["theme"] is None
    assert c.get("/app/manifest.webmanifest").json()["short_name"] == "Veneer"


def test_mount_with_theme_serves_it_in_the_model_and_the_manifest():
    c = app_with({"name": "Acme Orders", "accent": "#0AF"})
    assert c.get("/app/_veneer.json").json()["theme"] == {"name": "Acme Orders", "accent": "#00aaff"}
    r = c.get("/app/manifest.webmanifest")
    assert r.headers["content-type"].startswith("application/manifest+json") and r.json()["name"] == "Acme Orders"


def test_mount_with_a_bad_theme_fails_at_mount_time():
    with pytest.raises(ThemeError):
        app_with({"logo": "//evil.example/x.png"})
