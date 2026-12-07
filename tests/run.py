"""Run the browser regression checks in a disposable Chrome profile."""
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
browser = os.environ.get("CHROME_BIN") or shutil.which("chromium") or "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
with tempfile.TemporaryDirectory() as directory:
    work = Path(directory)
    for name in ("index.html", "style.css", "script.js", "model.js", "dashboard.js"):
        shutil.copyfile(root / name, work / name)
    shutil.copyfile(root / "tests/browser.js", work / "browser.js")
    html = work / "index.html"
    html.write_text(html.read_text().replace("</body>", '<script src="browser.js" defer></script></body>'))
    viewport = work / "viewport.html"
    for width in (390, 1366):
        viewport.write_text("""<!doctype html><body style="margin:0;overflow:hidden">
          <script>addEventListener('message', ({source,data}) => {
            if (source !== document.querySelector('iframe').contentWindow) return;
            document.body.dataset.testResult = data.result;
            document.body.dataset.testWidth = data.width;
          })</script>""" +
          f'<iframe title="Test viewport" src="index.html" width="{width}" height="800" style="display:block;border:0"></iframe>')
        run = subprocess.run(
            [browser, "--headless", "--no-first-run", f"--user-data-dir={work / 'profile'}",
             f"--window-size={max(500, width)},900", "--virtual-time-budget=5000", "--dump-dom", viewport.as_uri()],
            capture_output=True, text=True, timeout=45, check=True,
        )
        match = re.search(r'data-test-result="([^"]+)"', run.stdout)
        result = match.group(1) if match else "Browser tests did not start"
        measured = re.search(r'data-test-width="([^"]+)"', run.stdout)
        print(f"{width}px angefordert ({measured.group(1) if measured else '?'}px gemessen): {result}")
        if result != "PASS" or not measured or int(measured.group(1)) != width:
            raise SystemExit(1)
