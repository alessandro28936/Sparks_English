"""Exercise Data Issues in the portable dashboard using an isolated Chrome profile."""
import html
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
dashboard = (root / "Dashboard_ads.html").read_text(encoding="utf-8")
test = (root / "tests/sales-reconciliation.js").read_text(encoding="utf-8")
startup = "void startDashboard();setInterval(()=>sync(),600000);"
assert dashboard.count(startup) == 1
run = """(async()=>{%s})().then(checks=>{document.body.textContent='PASS '+JSON.stringify(checks)})
 .catch(err=>{document.body.textContent='FAIL '+err.stack});""" % test
chrome = os.environ.get("CHROME_BIN") or str(Path(os.environ["PROGRAMFILES"]) /
    "Google/Chrome/Application/chrome.exe")
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    page = Path(tmp) / "check.html"
    page.write_text(dashboard.replace(startup, run), encoding="utf-8")
    result = subprocess.run([chrome, "--headless=new", "--no-first-run", "--disable-gpu",
        "--user-data-dir=" + str(Path(tmp) / "profile"), "--virtual-time-budget=5000",
        "--dump-dom", page.as_uri()], capture_output=True, encoding="utf-8", timeout=45)
    match = re.search(r"<body[^>]*>(PASS |FAIL )(.*?)</body>", result.stdout, re.S)
    if not match or match[1] != "PASS ":
        raise AssertionError(html.unescape(match[2]) if match else result.stderr[-1500:])
    print(f"{len(json.loads(html.unescape(match[2])))} dashboard checks passed")
