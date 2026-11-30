// Renders guide.html to static/books/shipping-with-claude-practical-guide.pdf with headless Chromium.
// Usage: node books/shipping-with-claude/build-pdf.mjs
import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
const { chromium } = require("playwright")
import path from "node:path"
import os from "node:os"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const out = path.resolve(here, "../../static/books/shipping-with-claude-practical-guide.pdf")

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto("file://" + path.join(here, "guide.html"), { waitUntil: "networkidle" })
await page.evaluate(() => document.fonts.ready)
// Cover without footer, body with page-number footer, then merge.
const tmp = path.join(os.tmpdir(), "swc-")
await page.pdf({ path: tmp + "cover.pdf", format: "Letter", printBackground: true, preferCSSPageSize: true, pageRanges: "1" })
await page.pdf({
  path: tmp + "body.pdf",
  pageRanges: "2-",
  format: "Letter",
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate: `<div style="width:100%;font-family:'JetBrains Mono',monospace;font-size:7.5pt;color:#8A877F;padding:0 0.9in;display:flex;justify-content:space-between;"><span>Shipping with Claude · A Practical Guide</span><span class="pageNumber"></span></div>`,
})
await browser.close()
execFileSync("pdfunite", [tmp + "cover.pdf", tmp + "body.pdf", out])
console.log("wrote", out)

// Page images for the on-site viewer (src/components/PdfPagePreview.tsx).
const pagesDir = path.resolve(here, "../../static/books/shipping-with-claude-pages")
execFileSync("python3", ["-I", "-c", `
import sys, glob, os, subprocess, tempfile
from PIL import Image
pdf, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
with tempfile.TemporaryDirectory() as t:
    subprocess.run(["pdftoppm", "-r", "120", "-png", pdf, os.path.join(t, "p")], check=True, stderr=subprocess.DEVNULL)
    for i, f in enumerate(sorted(glob.glob(os.path.join(t, "p-*.png"))), 1):
        im = Image.open(f).convert("RGB"); im.thumbnail((900, 2000))
        im.save(os.path.join(out, f"page-{i:02d}.webp"), "WEBP", quality=78, method=6)
`, out, pagesDir])
console.log("wrote page images to", pagesDir)
