import json
import threading
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

from veneer import detect_resources, load_spec
from veneer.cli import STATIC, make_handler, main

FIX = Path(__file__).resolve().parents[2] / "fixtures"
pytestmark = pytest.mark.skipif(not (STATIC / "index.html").exists(), reason="UI bundle not built")


class Backend(BaseHTTPRequestHandler):
    seen: dict = {}

    def log_message(self, *a):
        pass

    def do_POST(self):
        Backend.seen = {"auth": self.headers.get("Authorization"), "action": self.headers.get("X-Veneer-Action"), "body": self.rfile.read(int(self.headers["Content-Length"])).decode()}
        out = b'{"id": 7}'
        self.send_response(201)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    def do_GET(self):
        self.send_response(404)
        self.send_header("Content-Length", "0")
        self.end_headers()


def start(handler_cls):
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler_cls)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}"


@pytest.fixture
def servers():
    backend, api_url = start(Backend)
    model = detect_resources(load_spec(FIX / "fastapi_real.json")).to_dict(title="T")
    ui, ui_url = start(make_handler(model, api_url))
    yield ui_url, api_url
    ui.shutdown(); backend.shutdown()


def get(url):
    try:
        with urllib.request.urlopen(url) as r:
            return r.status, r.read(), r.headers
    except urllib.error.HTTPError as e:
        return e.code, e.read(), e.headers


def test_serves_model_and_static(servers):
    ui, _ = servers
    status, body, _ = get(ui + "/app/_veneer.json")
    assert status == 200 and json.loads(body)["resources"][0]["name"] == "items"
    status, body, h = get(ui + "/app/")
    assert status == 200 and b"<div id=\"root\">" in body and "text/html" in h["Content-Type"]
    assert get(ui + "/app/../../etc/passwd")[0] in (404, 400)
    assert get(ui + "/app/nope.js")[0] == 404


def test_proxies_with_auth_header_and_status(servers):
    ui, _ = servers
    req = urllib.request.Request(ui + "/items", data=b'{"name":"x"}', method="POST",
                                 headers={"Authorization": "Bearer t", "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        assert r.status == 201 and json.loads(r.read()) == {"id": 7}
    assert Backend.seen == {"auth": "Bearer t", "action": None, "body": '{"name":"x"}'}
    assert get(ui + "/missing")[0] == 404  # backend 404 passes through


def test_502_when_backend_down():
    model = {"title": "", "resources": [], "unsupported": []}
    ui, ui_url = start(make_handler(model, "http://127.0.0.1:1"))
    try:
        status, body, _ = get(ui_url + "/items")
        assert status == 502 and "unreachable" in json.loads(body)["detail"]
    finally:
        ui.shutdown()


def test_cli_errors(capsys):
    assert main(["serve", str(FIX / "nope.json"), "--api-url", "http://x"]) == 1
    assert main(["serve", str(FIX / "fastapi_real.json")]) == 1  # file spec needs --api-url
    assert main(["serve", str(FIX / "fastapi_real.json"), "--api-url", "ftp://x"]) == 1
    err = capsys.readouterr().err
    assert "not found" in err and "--api-url is required" in err and "http://" in err


def themed_ui():
    model = detect_resources(load_spec(FIX / "fastapi_real.json")).to_dict(title="Demo API")
    model["theme"] = {"name": "Acme Orders", "accent": "#e11d48", "icon": "https://cdn.example.com/i.png"}
    ui, url = start(make_handler(model, "http://127.0.0.1:9"))
    return ui, url


def test_themed_app_serves_the_theme_in_the_model_and_a_matching_manifest():
    ui, url = themed_ui()
    try:
        model = json.loads(get(f"{url}/app/_veneer.json")[1])
        assert model["theme"]["accent"] == "#e11d48"
        status, body, headers = get(f"{url}/app/manifest.webmanifest")
        manifest = json.loads(body)
        assert status == 200 and headers["Content-Type"] == "application/manifest+json"
        assert manifest["name"] == "Acme Orders"
        assert manifest["icons"][0]["src"] == "https://cdn.example.com/i.png"
    finally:
        ui.shutdown()


def test_unthemed_app_still_serves_the_generic_static_manifest(servers):
    ui_url, _ = servers
    status, body, _ = get(f"{ui_url}/app/manifest.webmanifest")
    assert status == 200 and json.loads(body)["short_name"] == "Veneer"


@pytest.mark.parametrize("flag,value", [("--accent", "red"), ("--logo", "javascript:alert(1)"), ("--name", "   ")])
def test_cli_rejects_a_bad_theme_before_serving(flag, value, capsys):
    assert main(["serve", str(FIX / "fastapi_real.json"), "--api-url", "http://127.0.0.1:9", flag, value]) == 1
    assert "theme" in capsys.readouterr().err


def test_proxy_forwards_the_audit_header_so_the_backend_can_tell_ui_edits_apart(servers):
    ui_url, _ = servers
    req = urllib.request.Request(f"{ui_url}/items", data=b"{}", method="POST", headers={"Content-Type": "application/json", "X-Veneer-Action": "items.create"})
    urllib.request.urlopen(req).read()
    assert Backend.seen["action"] == "items.create"


class _StopServer:
    """Stands in for ThreadingHTTPServer so main() returns instead of serving forever."""

    def __init__(self, *a, **k):
        pass

    def serve_forever(self):
        raise KeyboardInterrupt

    def server_close(self):
        pass


def _model_main_would_serve(monkeypatch, *flags):
    from veneer import cli

    seen = []
    monkeypatch.setattr(cli, "make_handler", lambda model, api: seen.append(model) or object())
    monkeypatch.setattr(cli, "ThreadingHTTPServer", _StopServer)
    code = main(["serve", str(FIX / "fastapi_real.json"), "--api-url", "http://127.0.0.1:9", *flags])
    return code, (seen[0] if seen else None)


def test_cli_login_url_and_read_only_reach_the_served_model(monkeypatch):
    code, model = _model_main_would_serve(monkeypatch, "--login-url", "/auth/login", "--read-only")
    assert code == 0
    assert model["auth"] == {"loginUrl": "/auth/login"}
    assert all(set(r["operations"]) <= {"list", "detail"} for r in model["resources"])
    assert any("list" in r["operations"] for r in model["resources"])


def test_cli_without_access_flags_serves_the_full_model_and_no_auth(monkeypatch):
    code, model = _model_main_would_serve(monkeypatch)
    assert code == 0 and model["auth"] is None
    assert any("create" in r["operations"] for r in model["resources"])


@pytest.mark.parametrize("value", ["http://sso.example.com/", "//evil.example/x", "javascript:alert(1)"])
def test_cli_rejects_an_unsafe_login_url_before_serving(value, capsys):
    assert main(["serve", str(FIX / "fastapi_real.json"), "--api-url", "http://127.0.0.1:9", "--login-url", value]) == 1
    assert "login_url" in capsys.readouterr().err
