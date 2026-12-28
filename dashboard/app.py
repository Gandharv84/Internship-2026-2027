#!/usr/bin/env python3
"""Local, read-only Internship Workspace dashboard.

Run from the repository root with ``python dashboard/app.py``. The app binds to
localhost and serves the dashboard assets from this directory.
"""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs, quote
import argparse
import json
import mimetypes

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description="Browse your internship repository visually.")
parser.add_argument("--repo", default=str(HERE.parent), help="Path to the repository root")
parser.add_argument("--port", type=int, default=8765)
args = parser.parse_args()
ROOT = Path(args.repo).expanduser().resolve()
if not ROOT.is_dir():
    raise SystemExit(f"Repository folder not found: {ROOT}")

SKIP_DIRS = {
    ".git", ".venv", "venv", "env", "node_modules", "__pycache__",
    ".idea", ".pytest_cache", ".mypy_cache", ".ruff_cache", ".tox",
    "site-packages", "dist", "build", "coverage",
}
MAX_PREVIEW = 1_500_000
ASSETS = {
    "/assets/styles.css": (HERE / "styles.css", "text/css; charset=utf-8"),
    "/assets/app.js": (HERE / "app.js", "text/javascript; charset=utf-8"),
}


def safe_path(rel):
    """Resolve a repository-relative path and reject traversal outside ROOT."""
    p = (ROOT / rel).resolve()
    if p != ROOT and ROOT not in p.parents:
        raise ValueError("Invalid path")
    return p


def scan():
    """Return file metadata only; file contents are fetched on demand."""
    items = []
    for p in ROOT.rglob("*"):
        try:
            relative = p.relative_to(ROOT)
            if any(part.lower() in SKIP_DIRS for part in relative.parts):
                continue
            if p.is_file():
                st = p.stat()
                rel = relative.as_posix()
                items.append({
                    "path": rel,
                    "name": p.name,
                    "ext": p.suffix.lower() or "[no extension]",
                    "folder": relative.parent.as_posix() if str(relative.parent) != "." else "",
                    "size": st.st_size,
                    "modified": st.st_mtime,
                    "kind": "folder-file",
                })
        except (OSError, PermissionError):
            # An unreadable file or folder should not prevent the rest of the
            # repository from appearing in the dashboard.
            continue
    items.sort(key=lambda item: item["path"].casefold())
    return items


class Handler(BaseHTTPRequestHandler):
    def send_bytes(self, data, ctype="text/html; charset=utf-8", status=200):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/":
            try:
                self.send_bytes((HERE / "index.html").read_bytes())
            except OSError:
                self.send_bytes(b"Dashboard interface is missing.", "text/plain; charset=utf-8", 500)
        elif url.path in ASSETS:
            asset, content_type = ASSETS[url.path]
            try:
                self.send_bytes(asset.read_bytes(), content_type)
            except OSError:
                self.send_bytes(b"Dashboard asset is missing.", "text/plain; charset=utf-8", 404)
        elif url.path == "/api/files":
            payload = json.dumps({"root": ROOT.name, "files": scan()}).encode("utf-8")
            self.send_bytes(payload, "application/json; charset=utf-8")
        elif url.path == "/api/read":
            rel = parse_qs(url.query).get("path", [""])[0]
            try:
                path = safe_path(rel)
                if not path.is_file():
                    raise FileNotFoundError()
                if path.stat().st_size > MAX_PREVIEW:
                    self.send_bytes(
                        b"This file is too large to preview here. Use Open / Download to access it.",
                        "text/plain; charset=utf-8", 413,
                    )
                    return
                ext = path.suffix.lower()
                if ext in {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".bmp"}:
                    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
                    self.send_bytes(path.read_bytes(), content_type)
                    return
                if ext == ".pdf":
                    self.send_bytes(path.read_bytes(), "application/pdf")
                    return
                data = path.read_bytes()
                try:
                    text = data.decode("utf-8-sig")
                except UnicodeDecodeError:
                    self.send_bytes(
                        b"This file is binary and cannot be previewed as text. Use Open / Download to access it.",
                        "text/plain; charset=utf-8",
                    )
                    return
                self.send_bytes(text.encode("utf-8"), "text/plain; charset=utf-8")
            except FileNotFoundError:
                self.send_bytes(b"File not found.", "text/plain; charset=utf-8", 404)
            except ValueError:
                self.send_bytes(b"Invalid path.", "text/plain; charset=utf-8", 400)
            except OSError:
                self.send_bytes(b"Unable to read this file.", "text/plain; charset=utf-8", 500)
        elif url.path == "/api/download":
            rel = parse_qs(url.query).get("path", [""])[0]
            try:
                path = safe_path(rel)
                if not path.is_file():
                    raise FileNotFoundError()
                data = path.read_bytes()
                name = "".join(
                    char if 32 <= ord(char) < 127 and char not in {'"', "\\", ";"} else "_"
                    for char in path.name
                )
                encoded_name = quote(path.name.encode("utf-8"))
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Disposition", f'attachment; filename="{name}"; filename*=UTF-8\'\'{encoded_name}')
                self.send_header("Content-Length", str(len(data)))
                self.send_header("X-Content-Type-Options", "nosniff")
                self.end_headers()
                self.wfile.write(data)
            except (FileNotFoundError, ValueError, OSError):
                self.send_bytes(b"Unable to open file.", "text/plain; charset=utf-8", 404)
        else:
            self.send_bytes(b"Not found", "text/plain; charset=utf-8", 404)

    def log_message(self, fmt, *args):
        print("[dashboard]", fmt % args)


if __name__ == "__main__":
    host = "127.0.0.1"
    server = ThreadingHTTPServer((host, args.port), Handler)
    print("\nInternship Workspace")
    print(f"Repository: {ROOT}")
    print(f"Open: http://{host}:{args.port}")
    print("Press Ctrl+C to stop. The dashboard does not edit your files.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nDashboard stopped.")
        server.server_close()
