const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

const FPS = 15;
const DURATION = 10;
const TOTAL_FRAMES = FPS * DURATION;
const framesDir = path.resolve("frames");
fs.mkdirSync(framesDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto("file://" + path.resolve("index.html"), { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.__timelines && window.__timelines.hai_ba_trung), { timeout: 60000 });

  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    const t = frame / FPS;
    await page.evaluate((timeSec) => {
      window.__timelines.hai_ba_trung.seek(timeSec, false);
    }, t);
    await page.screenshot({ path: path.join(framesDir, `frame_${String(frame).padStart(5, "0")}.png`) });
  }

  await browser.close();

  execFileSync("ffmpeg", [
    "-y",
    "-framerate", String(FPS),
    "-i", path.join(framesDir, "frame_%05d.png"),
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "output.mp4"
  ], { stdio: "inherit" });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
