from __future__ import annotations

import argparse
import re
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "demo" / "output"


class DemoRecorder:
    def __init__(self, base_url: str, *, quick: bool = False) -> None:
        self.base_url = base_url.rstrip("/")
        self.quick = quick
        self.scale = 0.15 if quick else 1.0
        self.output_path = OUTPUT_DIR / ("bnb_intent_grid_demo_quick.webm" if quick else "bnb_intent_grid_demo_5min.webm")

    def run(self) -> Path:
        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        if self.output_path.exists():
            self.output_path.unlink()

        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            context = browser.new_context(
                viewport={"width": 1600, "height": 1000},
                record_video_dir=str(OUTPUT_DIR),
                record_video_size={"width": 1600, "height": 1000},
            )
            page = context.new_page()
            video = page.video
            try:
                self.record(page)
            finally:
                page.close()
                if video is not None:
                    video.save_as(str(self.output_path))
                context.close()
                browser.close()
        return self.output_path

    def record(self, page) -> None:
        self.goto(page, self.base_url)
        self.wait(page, 6)
        self.scroll(page, 500, 6)
        self.wait(page, 8)
        self.scroll(page, 450, 6)
        self.wait(page, 10)
        self.scroll(page, -950, 6)
        self.wait(page, 4)

        self.click_text(page, "SWAP →")
        self.wait(page, 10)
        self.click_text(page, "PARSE →")
        self.wait(page, 4)
        self.try_click_text(page, "Confirm + Plan →", timeout=5000)
        self.wait(page, 18)
        self.scroll(page, 350, 8)
        self.wait(page, 18)
        self.scroll(page, -350, 5)
        self.wait(page, 6)

        self.goto(page, self.base_url)
        self.wait(page, 4)
        self.click_text(page, "SUPPLY →")
        self.wait(page, 10)
        self.click_text(page, "PARSE →")
        self.wait(page, 4)
        self.try_click_text(page, "Confirm + Plan →", timeout=5000)
        self.wait(page, 16)
        self.scroll(page, 250, 6)
        self.wait(page, 14)

        self.goto(page, f"{self.base_url}/history")
        self.wait(page, 14)
        self.scroll(page, 300, 6)
        self.wait(page, 10)
        self.scroll(page, -300, 4)
        self.wait(page, 8)

        self.goto(page, self.base_url)
        self.wait(page, 4)
        self.try_click_text(page, "★ TESTNET", timeout=3000)
        self.wait(page, 8)
        self.try_click_text(page, "MAINNET", timeout=3000)
        self.wait(page, 8)
        self.try_click_text(page, "SHOWCASE", timeout=3000)
        self.wait(page, 8)
        self.try_click_text(page, "CORE DEFI", timeout=3000)
        self.wait(page, 8)
        self.try_click_text(page, "GROWTH + UTILITY", timeout=3000)
        self.wait(page, 8)
        self.scroll(page, 600, 10)
        self.wait(page, 16)
        self.scroll(page, -600, 6)
        self.wait(page, 12)


    def goto(self, page, url: str) -> None:
        page.goto(url, wait_until="domcontentloaded", timeout=15000)
        page.wait_for_timeout(max(int(1000 * self.scale), 150))

    def wait(self, page, seconds: float) -> None:
        page.wait_for_timeout(int(seconds * self.scale * 1000))

    def scroll(self, page, pixels: int, seconds: float) -> None:
        page.evaluate(
            """
            async ({ pixels, durationMs }) => {
              const startY = window.scrollY;
              const start = performance.now();
              await new Promise((resolve) => {
                const tick = (now) => {
                  const progress = Math.min((now - start) / durationMs, 1);
                  window.scrollTo(0, startY + pixels * progress);
                  if (progress < 1) requestAnimationFrame(tick);
                  else resolve();
                };
                requestAnimationFrame(tick);
              });
            }
            """,
            {"pixels": pixels, "durationMs": max(int(seconds * self.scale * 1000), 1)},
        )

    def click_text(self, page, text: str, timeout: int = 5000) -> None:
        page.get_by_text(text, exact=False).first.click(timeout=timeout)

    def try_click_text(self, page, text: str, timeout: int = 3000) -> bool:
        try:
            self.click_text(page, text, timeout=timeout)
            return True
        except PlaywrightTimeoutError:
            return False
        except Exception:
            return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Record a BNB Intent Grid demo video")
    parser.add_argument("--url", default="http://localhost:3000")
    parser.add_argument("--quick", action="store_true", help="Record a short smoke clip")
    args = parser.parse_args()

    if not shutil.which("python"):
        pass

    recorder = DemoRecorder(args.url, quick=args.quick)
    output = recorder.run()
    print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
