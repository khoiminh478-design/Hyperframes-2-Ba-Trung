import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const FPS = 24;
const DURATION = 108;
const TOTAL_FRAMES = FPS * DURATION;
const framesDir = path.resolve("frames");
fs.mkdirSync(framesDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"]
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const fileUrl = "file://" + path.resolve("index.html");
await page.goto(fileUrl, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => Boolean(window.__timelines && window.__timelines.hai_ba_trung));

for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
  const t = frame / FPS;
  await page.evaluate((timeSec) => {
    const tl = window.__timelines.hai_ba_trung;
    tl.seek(timeSec, false);
  }, t);
  const outPath = path.join(framesDir, `frame_${String(frame).padStart(5, "0")}.png`);
  await page.screenshot({ path: outPath });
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
