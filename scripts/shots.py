#!/usr/bin/env python3
"""Capture SnapTBM UI screenshots (desktop 1440x900, mobile 390x844) with Playwright.

Usage:
    python3 scripts/shots.py [base_url]
Expects a running server (default http://127.0.0.1:4173). Screenshots go to ./screenshots.
"""
import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

# Chromium shared libraries (libnspr4 etc.) used by the sandboxed Linux runtime.
os.environ.setdefault(
    "LD_LIBRARY_PATH",
    "/workspace/.work/chromelibs/sysroot/usr/lib/x86_64-linux-gnu:" + os.environ.get("LD_LIBRARY_PATH", ""),
)

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173"
OUT = Path(__file__).resolve().parent.parent / "screenshots"
OUT.mkdir(exist_ok=True)


def settle(page, ms=350):
    page.wait_for_timeout(ms)


def capture_viewport(browser, name, width, height, steps, mobile=False):
    ctx = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        is_mobile=mobile,
        has_touch=mobile,
        locale="ko-KR",
        timezone_id="Asia/Seoul",
    )
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(f"console:{m.type}:{m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror:{e}"))
    page.goto(BASE, wait_until="networkidle")
    settle(page, 700)
    report = {"name": name, "consoleErrors": errors}
    for step in steps:
        action = step["action"]
        if action == "shot":
            path = OUT / step["file"]
            page.screenshot(path=str(path), full_page=step.get("full", False))
            report.setdefault("shots", []).append(str(path.relative_to(OUT.parent)))
        elif action == "click":
            page.locator(step["selector"]).first.click()
            settle(page, step.get("wait", 500))
        elif action == "click_text":
            page.get_by_text(step["text"], exact=step.get("exact", False)).first.click()
            settle(page, step.get("wait", 500))
        elif action == "scroll":
            page.locator(step["selector"]).first.scroll_into_view_if_needed()
            settle(page, 250)
        elif action == "wait":
            settle(page, step.get("ms", 500))
        elif action == "eval":
            report[step["key"]] = page.evaluate(step["js"])
    report["overflowX"] = page.evaluate(
        "() => ({scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth})"
    )
    ctx.close()
    return report


def main():
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'), args=['--no-sandbox'])
        # ---------- desktop ----------
        results.append(
            capture_viewport(
                browser,
                "desktop",
                1440,
                900,
                [
                    {"action": "shot", "file": "d01_home.png"},
                    {"action": "click", "selector": ".sample-row >> nth=0", "wait": 1900},
                    {"action": "shot", "file": "d02_report_top.png"},
                    {"action": "scroll", "selector": ".tbm-board"},
                    {"action": "shot", "file": "d03_tbm_board.png"},
                    {"action": "scroll", "selector": ".checklist-section"},
                    {"action": "shot", "file": "d04_checklist.png"},
                ],
            )
        )
        # ---------- mobile ----------
        results.append(
            capture_viewport(
                browser,
                "mobile",
                390,
                844,
                [
                    {"action": "shot", "file": "m01_home.png"},
                    {"action": "click", "selector": ".sample-row >> nth=1", "wait": 1900},
                    {"action": "shot", "file": "m02_report_top.png"},
                    {"action": "scroll", "selector": ".tbm-board"},
                    {"action": "shot", "file": "m03_tbm_board.png"},
                    {"action": "scroll", "selector": ".checklist-section"},
                    {"action": "shot", "file": "m04_checklist.png"},
                ],
                mobile=True,
            )
        )
        browser.close()
    print(json.dumps(results, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
