#!/usr/bin/env python3
"""Extra state captures: EN locale, task-template report, upload panel, print preview."""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

os.environ.setdefault(
    "LD_LIBRARY_PATH",
    "/workspace/.work/chromelibs/sysroot/usr/lib/x86_64-linux-gnu:" + os.environ.get("LD_LIBRARY_PATH", ""),
)

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "screenshots"
SAMPLE = ROOT / "public" / "samples" / "trench.jpg"


def run(p, name, width, height, mobile, fn):
    ctx = p.new_context(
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
    page.wait_for_timeout(700)
    out = fn(page)
    out["consoleErrors"] = errors
    out["overflowX"] = page.evaluate(
        "() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})"
    )
    ctx.close()
    return out


def shot(page, file, full=False):
    path = OUT / file
    page.screenshot(path=str(path), full_page=full)
    return str(path.relative_to(ROOT))


def main():
    res = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROME_PATH", "/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"),
            args=["--no-sandbox"],
        )

        # 1) EN locale, home + sample report
        def en_flow(page):
            page.get_by_role("button", name="EN", exact=True).click()
            page.wait_for_timeout(400)
            shots = [shot(page, "d05_home_en.png")]
            page.locator(".sample-row").nth(0).click()
            page.wait_for_timeout(1900)
            shots.append(shot(page, "d06_report_en.png"))
            return {"name": "en", "shots": shots}

        res.append(run(browser, "en", 1440, 900, False, en_flow))

        # 2) task template (no photo) + upload panel + template with photo
        def template_flow(page):
            shots = []
            page.locator(".task-chip, .task-card, .task-item").first.click()
            page.wait_for_timeout(1900)
            shots.append(shot(page, "d07_template_report.png"))
            page.locator(".back-btn").click()
            page.wait_for_timeout(500)
            page.set_input_files("#photo-file-input", str(SAMPLE))
            page.wait_for_timeout(900)
            shots.append(shot(page, "d08_upload_panel.png", full=False))
            page.locator(".task-inline-btn", has_text="전기작업").click()
            page.wait_for_timeout(1900)
            shots.append(shot(page, "d09_template_with_photo.png"))
            return {"name": "template", "shots": shots}

        res.append(run(browser, "template", 1440, 900, False, template_flow))

        # 3) print preview (PDF) of the scaffold report
        def print_flow(page):
            page.locator(".sample-row").nth(0).click()
            page.wait_for_timeout(1900)
            page.emulate_media(media="print")
            page.wait_for_timeout(300)
            pdf_path = OUT / "print_scaffold.pdf"
            page.pdf(path=str(pdf_path), format="A4", print_background=True)
            page.emulate_media(media="screen")
            return {"name": "print", "pdf": str(pdf_path.relative_to(ROOT))}

        res.append(run(browser, "print", 1440, 900, False, print_flow))

        # 4) mobile EN + mobile template
        def mobile_extra(page):
            page.get_by_role("button", name="EN", exact=True).click()
            page.wait_for_timeout(300)
            page.locator(".sample-row").nth(2).click()
            page.wait_for_timeout(1900)
            return {"name": "mobile_en", "shots": [shot(page, "m05_report_en.png")]}

        res.append(run(browser, "mobile_en", 390, 844, True, mobile_extra))

        browser.close()
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
