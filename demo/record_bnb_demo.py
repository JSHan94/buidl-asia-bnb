from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import textwrap
from pathlib import Path

from playwright.sync_api import sync_playwright

MOCK_WALLET_INIT_SCRIPT = textwrap.dedent(
    """
    (() => {
      const listeners = new Map();
      const account = '0x1111111111111111111111111111111111111111';
      const chainId = '0x61';
      const reject = () => {
        const err = new Error('User rejected');
        err.code = 4001;
        throw err;
      };
      const provider = {
        isMetaMask: true,
        request: async ({ method }) => {
          if (method === 'eth_accounts' || method === 'eth_requestAccounts') return [account];
          if (method === 'eth_chainId') return chainId;
          if (method === 'wallet_switchEthereumChain' || method === 'wallet_addEthereumChain') return null;
          if (method === 'eth_estimateGas') return '0x5208';
          if (method === 'eth_getTransactionCount') return '0x1';
          if (method === 'eth_sendTransaction' || method === 'personal_sign' || method === 'eth_signTypedData_v4') return reject();
          throw new Error(`Unsupported mock wallet method: ${method}`);
        },
        on: (event, callback) => {
          const existing = listeners.get(event) || [];
          existing.push(callback);
          listeners.set(event, existing);
        },
        removeListener: (event, callback) => {
          const existing = listeners.get(event) || [];
          listeners.set(event, existing.filter((item) => item !== callback));
        },
      };
      Object.defineProperty(window, 'ethereum', {
        configurable: true,
        enumerable: true,
        value: provider,
      });
    })();
    """
)


class DemoRecorder:
    def __init__(self, base_url: str, output_dir: Path, pace: float = 1.0, headless: bool = True) -> None:
        self.base_url = base_url.rstrip("/")
        self.output_dir = output_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.pace = pace
        self.headless = headless

    def run(self) -> Path:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=self.headless)
            context = browser.new_context(
                viewport={"width": 1600, "height": 900},
                record_video_dir=str(self.output_dir),
                record_video_size={"width": 1600, "height": 900},
            )
            context.add_init_script(MOCK_WALLET_INIT_SCRIPT)
            page = context.new_page()
            page.set_default_timeout(10_000)

            self.home(page)
            self.swap_flow(page)
            self.supply_flow(page)
            self.bridge_flow(page)
            self.history_and_close(page)

            video = page.video
            page.close()
            if video is None:
                context.close()
                browser.close()
                raise RuntimeError("Playwright did not expose a video handle.")

            webm_path = self.output_dir / "bnb-intent-grid-demo.webm"
            video.save_as(str(webm_path))
            context.close()
            browser.close()

        self._maybe_convert_to_mp4(webm_path)
        return webm_path

    def wait(self, seconds: float) -> None:
        if seconds <= 0:
            return
        self.page.wait_for_timeout(int(seconds * 1000 * self.pace))

    def click_button_text(self, text: str, *, timeout: int = 20_000) -> None:
        self.page.locator("button", has_text=text).first.click(timeout=timeout)

    def click_link_text(self, text: str, *, timeout: int = 20_000) -> None:
        self.page.locator("a", has_text=text).first.click(timeout=timeout)

    def home(self, page) -> None:
        print("SCENE: home overview", flush=True)
        self.page = page
        page.goto(self.base_url, wait_until="networkidle")
        page.locator("button", has_text="SWAP →").first.wait_for(state="visible", timeout=20_000)
        self.wait(5)
        self.click_button_text("SWAP →")
        self.wait(4)
        self.click_button_text("SUPPLY →")
        self.wait(4)
        self.click_button_text("BRIDGE →")
        self.wait(4)
        self.click_button_text("LOW SLIPPAGE →")
        self.wait(4)

    def reset_home(self) -> None:
        self.page.goto(self.base_url, wait_until="networkidle")
        self.wait(3)

    def fill_and_parse(self, text: str) -> None:
        box = self.page.get_by_role("textbox")
        box.click()
        box.fill("")
        box.press_sequentially(text, delay=max(20, int(70 * self.pace)))
        self.wait(2)
        self.click_button_text("PARSE →")
        self.wait(4)
        self.click_button_text("CONFIRM + PLAN →")
        self.wait(5)

    def choose_balanced_plan(self) -> None:
        self.page.get_by_role("button", name=lambda s: s and "BALANCED SWAP ROUTE" in s).click()

    def choose_supply_plan(self) -> None:
        self.page.get_by_role("button", name=lambda s: s and "BALANCED SUPPLY ROUTE" in s).click()

    def choose_bridge_plan(self) -> None:
        self.page.get_by_role("button", name=lambda s: s and "BALANCED BRIDGE ROUTE" in s).click()

    def swap_flow(self, page) -> None:
        print("SCENE: swap flow", flush=True)
        self.reset_home()
        self.click_button_text("★ TESTNET")
        self.wait(3)
        self.click_button_text("★ MAINNET")
        self.wait(3)
        self.fill_and_parse("Swap 0.25 BNB to USDT on PancakeSwap")
        self.wait(8)
        self.click_button_text("BALANCED SWAP ROUTE")
        self.wait(14)

    def supply_flow(self, page) -> None:
        print("SCENE: supply flow", flush=True)
        self.reset_home()
        self.fill_and_parse("Supply 0.50 BNB to Venus")
        self.wait(8)
        self.click_button_text("BALANCED SUPPLY ROUTE")
        self.wait(14)

    def bridge_flow(self, page) -> None:
        print("SCENE: bridge flow", flush=True)
        self.reset_home()
        self.fill_and_parse("Bridge 0.10 BNB to opBNB")
        self.wait(8)
        self.click_button_text("BALANCED BRIDGE ROUTE")
        self.wait(16)

    def history_and_close(self, page) -> None:
        print("SCENE: history and close", flush=True)
        self.reset_home()
        self.click_button_text("HISTORY")
        self.wait(8)
        self.click_link_text("← Back home")
        self.wait(6)
        self.click_button_text("BRIDGE →")
        self.wait(5)
        self.click_button_text("SUPPLY →")
        self.wait(5)
        self.click_button_text("SWAP →")
        self.wait(8)

    def _maybe_convert_to_mp4(self, webm_path: Path) -> None:
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            return
        mp4_path = webm_path.with_suffix(".mp4")
        result = subprocess.run(
            [
                ffmpeg,
                "-y",
                "-i",
                str(webm_path),
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                str(mp4_path),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if result.returncode == 0:
            print(f"Converted MP4: {mp4_path}")
        else:
            print("FFmpeg conversion skipped:", result.stderr[-300:], file=sys.stderr)


def main() -> int:
    parser = argparse.ArgumentParser(description="Record a BNB Intent Grid demo with a mock wallet.")
    parser.add_argument("--url", default="http://127.0.0.1:3000", help="App URL")
    parser.add_argument("--output-dir", default="demo/output", help="Directory for recorded video")
    parser.add_argument("--pace", type=float, default=1.0, help="Multiply all waits by this factor")
    parser.add_argument("--headful", action="store_true", help="Run Chromium headful instead of headless")
    args = parser.parse_args()

    recorder = DemoRecorder(
        base_url=args.url,
        output_dir=Path(args.output_dir),
        pace=args.pace,
        headless=not args.headful,
    )
    path = recorder.run()
    print(f"Recorded video: {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
