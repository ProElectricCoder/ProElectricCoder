// Generates assets/art.svg: a particle network (points joined by lines when close).
// Seeded by the UTC date so it changes daily, or by ART_SEED if set.
// Transparent background, mid-tone colors, so it reads on light and dark GitHub themes.
// No dependencies.
import { writeFile, mkdir } from "node:fs/promises";

const W = 1200;
const H = 400;
const COUNT = 110; // number of particles
const LINK_DIST = 110; // max distance for a connecting line, in px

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

const baseHue = rnd() * 360;
const particles = [];
for (let i = 0; i < COUNT; i++) {
  particles.push({
    x: rnd() * W,
    y: rnd() * H,
    r: 1.5 + rnd() * 2.5,
    hue: (baseHue + (rnd() - 0.5) * 60 + 360) % 360,
  });
}

const lines = [];
for (let i = 0; i < particles.length; i++) {
  for (let j = i + 1; j < particles.length; j++) {
    const a = particles[i];
    const b = particles[j];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > LINK_DIST) continue;
    const opacity = (1 - d / LINK_DIST) * 0.55;
    lines.push(
      `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="hsl(${baseHue.toFixed(1)} 45% 60%)" stroke-opacity="${opacity.toFixed(3)}"/>`
    );
  }
}

const dots = particles.map(
  (p) =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="hsl(${p.hue.toFixed(1)} 55% 60%)"/>`
);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Generative particle network">
<g stroke-width="1">
${lines.join("\n")}
</g>
${dots.join("\n")}
</svg>
`;

await mkdir("assets", { recursive: true });
await writeFile("assets/art.svg", svg);
console.log(`Wrote assets/art.svg (${particles.length} particles, ${lines.length} links, seed "${seedText}")`);
