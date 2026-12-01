// Regenerates the "Recent activity" SVG card and the README block that embeds it.
// Runs in GitHub Actions on a schedule; no dependencies beyond Node 20's fetch.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const USER = "ProElectricCoder";
const README = "README.md";
const SVG_PATH = "assets/recent-activity.svg";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "profile-updater",
};
if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

const res = await fetch(
  `https://api.github.com/users/${USER}/repos?sort=pushed&per_page=10`,
  { headers }
);
if (!res.ok) {
  throw new Error(`GitHub API returned ${res.status}`);
}
const repos = (await res.json()).filter((r) => !r.fork).slice(0, 5);

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const width = 600;
const top = 70;
const rowHeight = 56;
const height = top + repos.length * rowHeight + 16;

const rows = repos
  .map((r, i) => {
    const y = top + i * rowHeight;
    const description = (r.description || "No description").slice(0, 80);
    return [
      `<text x="24" y="${y}" class="name">${esc(r.name)}</text>`,
      `<text x="24" y="${y + 18}" class="desc">${esc(description)}</text>`,
      `<text x="${width - 24}" y="${y}" class="date" text-anchor="end">${esc(r.pushed_at.slice(0, 10))}</text>`,
    ].join("\n");
  })
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Recently updated repositories">
<style>
.title { font: 600 16px sans-serif; fill: #e6edf3; }
.name { font: 600 14px sans-serif; fill: #58a6ff; }
.desc { font: 12px sans-serif; fill: #8b949e; }
.date { font: 12px sans-serif; fill: #8b949e; }
</style>
<rect width="100%" height="100%" rx="8" fill="#0d1117"/>
<text x="24" y="36" class="title">Recently updated</text>
${rows}
</svg>
`;

await mkdir("assets", { recursive: true });
await writeFile(SVG_PATH, svg);

const readme = await readFile(README, "utf8");
const pattern = /<!-- RECENT:START -->[\s\S]*?<!-- RECENT:END -->/;
if (!pattern.test(readme)) {
  throw new Error("README is missing the RECENT:START / RECENT:END markers");
}
const block = `<!-- RECENT:START -->\n<img src="${SVG_PATH}" alt="Recently updated repositories" />\n<!-- RECENT:END -->`;
await writeFile(README, readme.replace(pattern, block));

console.log(`Wrote ${SVG_PATH} with ${repos.length} repositories`);
