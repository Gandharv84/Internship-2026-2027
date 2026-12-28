# Internship Workspace

A local, read-only learning workspace for browsing the internship repository. It keeps the existing Python standard-library server and scans the repository recursively when opened or refreshed.

## Run

From the repository root:

```powershell
python dashboard/app.py
```

Then open `http://127.0.0.1:8765`. The server binds to localhost and does not edit repository files.

To browse a different repository or use another port:

```powershell
python dashboard/app.py --repo "C:\path\to\repository" --port 8765
```

## Workspace features

- Overview statistics, recent course notes, day-numbered records, quick access and actual filesystem activity.
- Study Library grouped by repository folder, with search, extension filtering, sorting and a Markdown reader.
- Daily Learning and Weekly Reports built from matching Markdown files found in the repository.
- Roadmap phase cards parsed from `ROADMAP.md` plus the complete rendered source.
- Evidence Vault and Code & Resources with on-demand previews for supported formats and download access for other files.
- Global file search, refresh/rescan, collapsible navigation, mobile navigation and a saved light/dark theme.
- Markdown reading controls for table of contents, reading progress, focus mode, font size, in-document search and copying code blocks.

Markdown rendering uses Marked and sanitization uses DOMPurify when their CDNs are reachable. A built-in Markdown reader and sanitizer fallback remain available offline. Highlight.js adds syntax colors when reachable; code remains readable without it. PDF and image preview support depends on the browser.

The scanner skips `.git`, virtual environments, `node_modules`, common build folders and caches. It indexes file metadata first and reads file contents only when a file is opened. Files above 1.5 MB remain listed and can be downloaded, but are not previewed in the dashboard.
