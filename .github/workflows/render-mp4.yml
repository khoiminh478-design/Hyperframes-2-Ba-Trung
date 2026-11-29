const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

(async () => {
  const FPS = 15;
  const DURATION = 10;
  const TOTAL = FPS * DURATION;
  fs.mkdirSync("frames", { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto("file://" + path.resolve("index.html"), { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__timelines && window.__timelines.hai_ba_trung), { timeout: 60000 });

  for (let i = 0; i < TOTAL; i++) {
    await page.evaluate((t) => window.__timelines.hai_ba_trung.seek(t, false), i / FPS);
    await page.screenshot({ path: `frames/f_${String(i).padStart(5, "0")}.png` });
  }
  await browser.close();

  execFileSync("ffmpeg", [
    "-y", "-framerate", String(FPS),
    "-i", "frames/f_%05d.png",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "output.mp4"
  ], { stdio: "inherit" });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
