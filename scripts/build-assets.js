const fs = require("node:fs/promises");
const path = require("node:path");
const { minify } = require("terser");
const CleanCSS = require("clean-css");

const root = path.resolve(__dirname, "..");
const jsFiles = [
  "app.js",
  "admin-bulk-upload.js",
  "admin-subject-stability.js",
  "admin-interactive-questions.js"
];
const cssFiles = [
  "styles.css",
  "customer-care.css",
  "admin-interactive-questions.css",
  "mobile-responsive.css"
];

async function buildJavaScript(file) {
  const source = await fs.readFile(path.join(root, file), "utf8");
  const result = await minify(source, {
    compress: { passes: 1 },
    mangle: true,
    format: { comments: false }
  });
  if (!result.code) throw new Error("JavaScript minification produced no output for " + file);
  await fs.writeFile(path.join(root, file.replace(/\.js$/, ".min.js")), result.code);
  console.log("Minified " + file + ": " + Buffer.byteLength(source) + " -> " + Buffer.byteLength(result.code) + " bytes");
}

async function buildCss(file) {
  const source = await fs.readFile(path.join(root, file), "utf8");
  const result = new CleanCSS({ level: 1 }).minify(source);
  if (result.errors.length) throw new Error("CSS minification failed for " + file + ": " + result.errors.join("; "));
  await fs.writeFile(path.join(root, file.replace(/\.css$/, ".min.css")), result.styles);
  console.log("Minified " + file + ": " + Buffer.byteLength(source) + " -> " + Buffer.byteLength(result.styles) + " bytes");
}

async function applyMobileStylesheetToAllPages(directory = root) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "backups") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await applyMobileStylesheetToAllPages(fullPath);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;
    let html = await fs.readFile(fullPath, "utf8");
    if (!/<\/head>/i.test(html)) continue;
    if (/mobile-responsive\.css/i.test(html)) {
      html = html.replace(/(href=["'][^"']*mobile-responsive\.css)(?:\?[^"']*)?(["'])/gi, "$1?v=20261206-mobile2$2");
    } else {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/mobile-responsive.css?v=20261206-mobile2">' + String.fromCharCode(10) + '</head>');
    }
    await fs.writeFile(fullPath, html, "utf8");
  }
}

(async () => {
  for (const file of jsFiles) await buildJavaScript(file);
  for (const file of cssFiles) await buildCss(file);
  await applyMobileStylesheetToAllPages();
  console.log("Applied mobile-responsive.css to all HTML pages.");
})().catch(error => {
  console.error("Asset minification failed:", error);
  process.exitCode = 1;
});
