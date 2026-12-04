"""``veneer serve``: UI for any OpenAPI document, proxying API calls to the backend.

Standard library only. This is a development / preview server, not a production one.
"""
from __future__ import annotations

import argparse
import json
import mimetypes
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from .access import AccessError, apply_allow, validate_allow, validate_auth
from .loader import SpecError, load_spec
from .resources import detect_resources
from .theme import ThemeError, manifest_for, validate_theme

STATIC = Path(__file__).parent / "static"
FORWARD_REQ = {"authorization", "content-type", "accept", "x-veneer-action"}
HOP = {"transfer-encoding", "connection", "keep-alive", "content-length", "server", "date"}


def read_spec(source: str) -> dict:
    if source.startswith(("http://", "https://")):
        try:
            with urllib.request.urlopen(source, timeout=10) as r:  # noqa: S310 (scheme checked above)
                return load_spec(json.loads(r.read()))
        except (urllib.error.URLError, json.JSONDecodeError, OSError) as e:
            raise SpecError(f"could not fetch spec from {source}: {e}") from e
    path = Path(source)
    if not path.is_file():
        raise SpecError(f"spec file not found: {source}")
    return load_spec(path)


def make_handler(model: dict, api_url: str, mount: str = "/app"):
    mount = "/" + mount.strip("/")
    api = api_url.rstrip("/")
    model_bytes = json.dumps(model).encode()
    manifest_bytes = json.dumps(manifest_for(model.get("theme"), model.get("title", ""))).encode() if model.get("theme") else None

    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):  # quiet by default
            pass

        def _send(self, status: int, body: bytes, ctype: str, extra: dict | None = None):
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def _static(self, rel: str):
            rel = rel or "index.html"
            target = (STATIC / rel).resolve()
            if STATIC.resolve() not in target.parents and target != STATIC.resolve():
                return self._send(404, b"not found", "text/plain")
            if target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                return self._send(404, b"not found", "text/plain")
            ctype = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            self._send(200, target.read_bytes(), ctype)

        def _proxy(self):
            length = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(length) if length else None
            headers = {k: v for k, v in self.headers.items() if k.lower() in FORWARD_REQ}
            req = urllib.request.Request(api + self.path, data=body, method=self.command, headers=headers)
            try:
                resp = urllib.request.urlopen(req, timeout=30)  # noqa: S310 (api_url validated in main)
            except urllib.error.HTTPError as e:
                resp = e
            except (urllib.error.URLError, OSError) as e:
                msg = json.dumps({"detail": f"backend unreachable at {api}: {e}"}).encode()
                return self._send(502, msg, "application/json")
            data = resp.read()
            extra = {k: v for k, v in resp.headers.items() if k.lower() not in HOP and k.lower() != "content-type"}
            self._send(resp.status if hasattr(resp, "status") else resp.code, data,
                       resp.headers.get("Content-Type", "application/octet-stream"), extra)

        def _handle(self):
            path = urlsplit(self.path).path
            if path == mount:
                self.send_response(301)
                self.send_header("Location", mount + "/")
                self.send_header("Content-Length", "0")
                self.end_headers()
            elif manifest_bytes and path == f"{mount}/manifest.webmanifest":
                self._send(200, manifest_bytes, "application/manifest+json", {"Cache-Control": "no-store"})
            elif path == f"{mount}/_veneer.json":
                self._send(200, model_bytes, "application/json", {"Cache-Control": "no-store"})
            elif path.startswith(mount + "/"):
                if self.command not in ("GET", "HEAD"):
                    return self._send(405, b"method not allowed", "text/plain")
                self._static(path[len(mount) + 1:])
            else:
                self._proxy()

        do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = do_OPTIONS = _handle

    return Handler


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="veneer")
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("serve", help="serve the UI for an OpenAPI document")
    s.add_argument("spec", help="path or http(s) URL of openapi.json")
    s.add_argument("--api-url", help="backend base URL (default: origin of a URL spec)")
    s.add_argument("--host", default="127.0.0.1")
    s.add_argument("--port", type=int, default=8800)
    s.add_argument("--name", help="app name shown to users (white-label)")
    s.add_argument("--accent", help="accent colour as hex, e.g. #0ea5e9")
    s.add_argument("--logo", help="logo: https:// URL, /path, ./path or base64 image data: URI")
    s.add_argument("--icon", help="512x512 PNG for the installed app (same forms as --logo)")
    s.add_argument("--login-url", help="send people to this login (path or https URL) instead of asking for a token")
    s.add_argument("--read-only", action="store_true", help="hide create, edit and delete (UI only; your API must enforce it)")
    args = p.parse_args(argv)

    if not (STATIC / "index.html").exists():
        print("error: the UI bundle is missing from this install (static/index.html)", file=sys.stderr)
        return 1
    try:
        spec = read_spec(args.spec)
    except SpecError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    api_url = args.api_url
    if not api_url and args.spec.startswith(("http://", "https://")):
        u = urlsplit(args.spec)
        api_url = f"{u.scheme}://{u.netloc}"
    if not api_url:
        print("error: --api-url is required when the spec is a local file", file=sys.stderr)
        return 1
    if urlsplit(api_url).scheme not in ("http", "https"):
        print("error: --api-url must start with http:// or https://", file=sys.stderr)
        return 1

    try:
        theme = validate_theme({k: v for k in ("name", "accent", "logo", "icon") if (v := getattr(args, k))})
    except ThemeError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    try:
        auth = validate_auth({"login_url": args.login_url} if args.login_url else None)
        allow = validate_allow({"*": ["list", "detail"]} if args.read_only else None)
    except AccessError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    res = detect_resources(spec)
    model = res.to_dict(title=spec.get("info", {}).get("title", ""))
    model["theme"] = theme
    model["auth"] = auth
    apply_allow(model, allow)
    print(f"read {len(res.resources)} resource(s), {len(res.unsupported)} unsupported endpoint(s)")
    server = ThreadingHTTPServer((args.host, args.port), make_handler(model, api_url))
    print(f"UI: http://{args.host}:{args.port}/app/   backend: {api_url}   (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
