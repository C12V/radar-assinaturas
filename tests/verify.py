import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "index.html",
    "vercel.json",
    "css/radar.css",
    "js/calc.js",
    "js/ics-alert.js",
    "js/chart-svg.js",
    "js/app.js",
    "README.md",
    "LICENSE",
    ".gitignore",
]

FORBIDDEN_PATTERNS = [
    r"<script(?![^>]*\bsrc=)[^>]*>",
    r"\bon[a-z]+\s*=",
    r"http://",
    r"\beval\s*\(",
    r"new\s+Function\s*\(",
    r"document\.write\s*\(",
    r"javascript:",
    r"\.innerHTML\b",
    r"\.outerHTML\b",
    r"\.insertAdjacentHTML\b",
]


def main() -> int:
    checks = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        checks.append((name, ok, detail))
        status = "OK" if ok else "FALHA"
        print(f"[{status}] {name}" + (f" - {detail}" if detail else ""))

    for rel in REQUIRED_FILES:
        check(f"arquivo:{rel}", (ROOT / rel).is_file())

    vercel_data = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    headers = vercel_data["headers"][0]["headers"]
    header_keys = {h["key"] for h in headers}
    check("vercel:csp", "Content-Security-Policy" in header_keys)
    check("vercel:hsts", "Strict-Transport-Security" in header_keys)
    check("vercel:nosniff", "X-Content-Type-Options" in header_keys)
    check("vercel:frame", "X-Frame-Options" in header_keys)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css/radar.css").read_text(encoding="utf-8")
    calc_js = (ROOT / "js/calc.js").read_text(encoding="utf-8")
    ics_js = (ROOT / "js/ics-alert.js").read_text(encoding="utf-8")
    chart_js = (ROOT / "js/chart-svg.js").read_text(encoding="utf-8")
    app_js = (ROOT / "js/app.js").read_text(encoding="utf-8")
    code_bundle = "\n".join([html, css, calc_js, ics_js, chart_js, app_js])

    for pat in FORBIDDEN_PATTERNS:
        target = html if pat in (FORBIDDEN_PATTERNS[0], FORBIDDEN_PATTERNS[1]) else code_bundle
        found = re.search(pat, target, re.IGNORECASE)
        check(f"seguranca:{pat}", found is None)

    check("ics:vcalendar", "BEGIN:VCALENDAR" in ics_js and "BEGIN:VEVENT" in ics_js and "END:VCALENDAR" in ics_js)
    check("simulador:cortes", "Simular Cortes" in html and "cutIds" in app_js)
    check("svg:chart", "createElementNS" in chart_js)

    failed = [c for c in checks if not c[1]]
    print(f"\nResumo: {len(checks) - len(failed)}/{len(checks)} verificacoes aprovadas.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
