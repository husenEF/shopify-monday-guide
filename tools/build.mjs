// Mengunci presentasi di private/deck menjadi index.html dan folder data/.
// Pakai: node tools/build.mjs
import { createCipheriv, createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "private/deck");
const ITERATIONS = 600000;
const MIME = { ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

const password = readFileSync(join(homedir(), ".config/shopify-monday-guide/password"), "utf8").trim().normalize("NFC");
if (!password) throw new Error("File password kosong.");

const dataUri = (file) => {
  const type = MIME[extname(file)];
  if (!type) throw new Error("Jenis file belum dikenal: " + file);
  return `data:${type};base64,${readFileSync(file).toString("base64")}`;
};

// Satukan CSS, JS, gambar, dan font ke dalam satu HTML.
let html = readFileSync(join(src, "index.html"), "utf8");
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => {
  const file = join(src, f);
  const css = readFileSync(file, "utf8").replace(/url\("?([^")]+)"?\)/g, (m, u) => (u.startsWith("data:") ? m : `url("${dataUri(resolve(dirname(file), u))}")`));
  return `<style>${css}</style>`;
});
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${readFileSync(join(src, f), "utf8").replace(/<\/script/gi, "<\\/script")}</script>`);
html = html.replace(/(<img\b[^>]*?\ssrc=")([^"]+)"/g, (m, a, f) => (f.startsWith("data:") ? m : `${a}${dataUri(join(src, f))}"`));
html = html.replace("</body>", () => `<script>
document.addEventListener("click", function (e) {
  if (!e.target.closest("#pdf")) return;
  e.preventDefault();
  window.saveLocked("pdf", "presentasi.pdf").catch(function () { e.target.textContent = "PDF gagal, coba lagi"; });
});
</script>
</body>`);
const left = html.match(/(?:src|href)="(?:css|js|assets)\/[^"]*"/);
if (left) throw new Error("Masih ada file yang belum disatukan: " + left[0]);

const salt = randomBytes(16);
const key = pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");
rmSync(join(root, "data"), { recursive: true, force: true });
mkdirSync(join(root, "data"));
const files = {};
for (const [name, plain] of [["deck", Buffer.from(html)], ["pdf", readFileSync(join(src, "presentation.pdf"))]]) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv).setAAD(Buffer.from(name));
  const out = Buffer.concat([iv, c.update(plain), c.final(), c.getAuthTag()]);
  writeFileSync(join(root, `data/${name}.enc`), out);
  // Versi di alamat mencegah browser memakai file lama setelah build baru.
  files[name] = `data/${name}.enc?v=${createHash("sha256").update(out).digest("hex").slice(0, 8)}`;
  console.log(`data/${name}.enc`, (out.length / 1048576).toFixed(2) + " MB");
}

const config = JSON.stringify({ salt: salt.toString("base64"), iterations: ITERATIONS, files });
writeFileSync(join(root, "index.html"), readFileSync(join(root, "tools/lock.html"), "utf8")
  .replace("{{FONT}}", () => dataUri(join(root, "client/fonts/jost-latin.woff2")))
  .replace("{{CONFIG}}", () => config));
console.log("index.html selesai");
