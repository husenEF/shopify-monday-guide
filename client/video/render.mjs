// Merekam scene.html menjadi mp4. Pakai: node render.mjs id   (atau en). Perlu Google Chrome dan ffmpeg.
// node render.mjs id 6,12.5,30 folder   hanya mengambil gambar pada detik itu, untuk diperiksa.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

const here = dirname(fileURLToPath(import.meta.url));
const lang = process.argv[2] === "en" ? "en" : "id";
const stills = process.argv[3]?.split(",").map(Number);
const out = process.argv[4] || here;
const FPS = 25;
const prof = mkdtempSync(join(tmpdir(), "render-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + prof, "--no-first-run", "--allow-file-access-from-files",
  "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1920,1080", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });

let err = "";
const url = await new Promise((ok) => chrome.stderr.on("data", (d) => { err += d; const m = err.match(/ws:\/\/\S+/); if (m) ok(m[0]); }));
const pages = await (await fetch("http://" + new URL(url).host + "/json")).json();
const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0; const wait = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") console.error("ERROR", m.params.exceptionDetails.exception?.description);
  if (m.id) { wait.get(m.id)(m.result); wait.delete(m.id); }
};
const cmd = (method, params = {}) => new Promise((ok) => { wait.set(++id, ok); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => (await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

await cmd("Runtime.enable"); await cmd("Page.enable");
await cmd("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await cmd("Page.navigate", { url: "file://" + here + "/scene.html?render&lang=" + lang });
await new Promise((ok) => setTimeout(ok, 1200));
await run("document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode()))).then(()=>1)");
const shot = async () => Buffer.from((await cmd("Page.captureScreenshot", { format: "jpeg", quality: 93 })).data, "base64");

if (stills) {
  for (const t of stills) { await run(`seek(${t})`); writeFileSync(join(out, `${lang}-${String(t).padStart(5, "0")}.jpg`), await shot()); }
} else {
  const total = Math.round((await run("END")) * FPS);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-tune", "animation", "-threads", "3", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-g", "50", "-map_metadata", "-1", "-movflags", "+faststart", join(out, `alur.${lang}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] });
  // Kalau layar tidak berubah selain garis waktu, gambar sebelumnya dipakai lagi.
  let last = "", buf, fresh = 0;
  for (let i = 0; i < total; i++) {
    const sig = await run(`seek(${i / FPS}),document.querySelector("#prog i").style.transform="scaleX("+Math.round(${i / total}*480)/480+")",document.getElementById("stage").outerHTML`);
    if (sig !== last) { buf = await shot(); last = sig; fresh++; }
    if (!ff.stdin.write(buf)) await once(ff.stdin, "drain");
  }
  ff.stdin.end(); await once(ff, "close");
  console.log(lang, total, "frame,", fresh, "digambar");
}
// Tutup Chrome dengan batas waktu, supaya skrip tidak menunggu selamanya.
ws.close(); chrome.kill();
await Promise.race([once(chrome, "exit"), new Promise((ok) => setTimeout(ok, 5000))]);
rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
process.exit(0);
