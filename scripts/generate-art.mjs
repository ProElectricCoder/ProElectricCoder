// Generates assets/art.svg: a Voronoi "stained glass" pattern.
// Seeded by the UTC date so it changes daily, or by ART_SEED if set.
// Uses no dependencies. Cells are computed by clipping a rectangle against
// the perpendicular bisector of every other site (Sutherland-Hodgman).
import { writeFile, mkdir } from "node:fs/promises";

const W = 1200;
const H = 400;
const SPACING = 72; // distance between jittered grid sites, in px

const seedText = process.env.ART_SEED || new Date().toISOString().slice(0, 10);

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

// mulberry32: small seeded PRNG returning floats in [0, 1)
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(hashString(seedText));

// Jittered grid of sites, including a ring outside the canvas so that
// cells touching the edges are computed correctly.
const sites = [];
for (let i = -2; i * SPACING < W + SPACING * 2; i++) {
  for (let j = -2; j * SPACING < H + SPACING * 2; j++) {
    const x = (i + 0.5) * SPACING + (rnd() - 0.5) * SPACING * 0.9;
    const y = (j + 0.5) * SPACING + (rnd() - 0.5) * SPACING * 0.9;
    sites.push([x, y]);
  }
}

// Keep the points of `poly` on the side where a*x + b*y <= c.
function clipPolygon(poly, a, b, c) {
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const cur = poly[i];
    const nxt = poly[(i + 1) % n];
    const fc = a * cur[0] + b * cur[1] - c;
    const fn = a * nxt[0] + b * nxt[1] - c;
    if (fc <= 0) out.push(cur);
    if ((fc < 0 && fn > 0) || (fc > 0 && fn < 0)) {
      const t = fc / (fc - fn);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
    }
  }
  return out;
}

// Voronoi cell of site `index`: the canvas rectangle clipped by the
// bisector between this site and every other site.
function cellFor(index) {
  const [px, py] = sites[index];
  let poly = [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ];
  for (let k = 0; k < sites.length; k++) {
    if (k === index) continue;
    const [qx, qy] = sites[k];
    // Points closer to p than q: 2(q - p) . x <= |q|^2 - |p|^2
    const a = 2 * (qx - px);
    const b = 2 * (qy - py);
    const c = qx * qx + qy * qy - px * px - py * py;
    poly = clipPolygon(poly, a, b, c);
    if (poly.length === 0) break;
  }
  return poly;
}

const baseHue = rnd() * 360;
const cx = W / 2;
const cy = H / 2;
const maxDist = Math.hypot(cx, cy);

const paths = [];
for (let i = 0; i < sites.length; i++) {
  const [sx, sy] = sites[i];
  // Skip cells whose site is far outside the canvas; they cannot be visible.
  if (sx < -SPACING || sx > W + SPACING || sy < -SPACING || sy > H + SPACING) continue;

  const poly = cellFor(i);
  if (poly.length < 3) continue;

  const d = Math.hypot(sx - cx, sy - cy) / maxDist; // 0 at centre, ~1 at corners
  const hue = (baseHue + (rnd() - 0.5) * 70 + d * 40).toFixed(1);
  const sat = (55 + rnd() * 25).toFixed(1);
  const light = (24 + (1 - d) * 30 + rnd() * 14).toFixed(1);
  const d_attr = poly.map(([x, y], idx) => `${idx ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z";
  paths.push(`<path d="${d_attr}" fill="hsl(${hue} ${sat}% ${light}%)"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Generative Voronoi pattern">
<rect width="${W}" height="${H}" fill="#0d1117"/>
<g stroke="#0d1117" stroke-width="2" stroke-linejoin="round">
${paths.join("\n")}
</g>
</svg>
`;

await mkdir("assets", { recursive: true });
await writeFile("assets/art.svg", svg);
console.log(`Wrote assets/art.svg (${paths.length} cells, seed "${seedText}")`);
