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
        Backend.seen = {"auth": self.headers.get("Authorization"), "body": self.rfile.read(int(self.headers["Content-Length"])).decode()}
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
    assert Backend.seen == {"auth": "Bearer t", "body": '{"name":"x"}'}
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
