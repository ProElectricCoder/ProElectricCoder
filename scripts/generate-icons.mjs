// Generates one 128x128 SVG icon per project into assets/icons/.
// Shared style: rounded square, two-stop gradient, simple white glyph. No dependencies.
import { writeFile, mkdir } from "node:fs/promises";

const wrap = (id, from, to, glyph, title) => `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="${title}">
<defs>
<linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${from}"/>
<stop offset="1" stop-color="${to}"/>
</linearGradient>
</defs>
<rect width="128" height="128" rx="28" fill="url(#${id}-bg)"/>
${glyph}
</svg>
`;

const stroke = 'fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"';

// Pixel-art arrow cursor for the idle clicker (X = outline, O = fill).
const sprite = [
  "X",
  "XX",
  "XOX",
  "XOOX",
  "XOOOX",
  "XOOOOX",
  "XOOOOOX",
  "XOOOOOOX",
  "XOOOOOOOX",
  "XOOOOXXXXX",
  "XOOXOX",
  "XOX XOX",
  "XX  XOX",
  "X    XOX",
  "      XX",
];
const px = 5;
const ox = 39;
const oy = 26;
const pixels = sprite
  .flatMap((row, y) =>
    [...row].map((c, x) =>
      c === " " ? "" : `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px}" height="${px}" fill="${c === "X" ? "#0f172a" : "#fff"}"/>`
    )
  )
  .filter(Boolean)
  .join("\n");

const icons = {
  "deepblue-ide": wrap(
    "ide", "#0a2463", "#2563eb",
    `<path d="M50 44 L30 64 L50 84" ${stroke}/>
<path d="M78 44 L98 64 L78 84" ${stroke}/>
<path d="M70 36 L58 92" ${stroke}/>`,
    "DeepBlue IDE"
  ),
  "p2p-chat": wrap(
    "chat", "#0f766e", "#34d399",
    `<path d="M40 30 H88 A14 14 0 0 1 102 44 V70 A14 14 0 0 1 88 84 H70 L50 102 V84 H40 A14 14 0 0 1 26 70 V44 A14 14 0 0 1 40 30 Z" fill="#fff"/>
<line x1="50" y1="57" x2="78" y2="57" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>
<circle cx="50" cy="57" r="8" fill="#0f766e"/>
<circle cx="78" cy="57" r="8" fill="#0f766e"/>`,
    "P2P Chat"
  ),
  "sep-encryptor": wrap(
    "sep", "#3b1a7a", "#8b5cf6",
    `<path d="M46 62 V48 A18 18 0 0 1 82 48 V62" ${stroke}/>
<rect x="34" y="60" width="60" height="44" rx="10" fill="#fff"/>
<circle cx="64" cy="79" r="6" fill="#5b21b6"/>
<rect x="61" y="82" width="6" height="12" rx="3" fill="#5b21b6"/>`,
    "SEP Encryptor"
  ),
  "ampere-new-tab": wrap(
    "amp", "#b45309", "#fbbf24",
    `<path d="M74 22 L38 70 H62 L52 106 L92 54 H68 Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`,
    "Ampere - The New Tab Extension"
  ),
  "idle-clicker": wrap("idle", "#9d174d", "#f472b6", pixels, "Idle Clicker Game"),
  "stickman-launcher": wrap(
    "stick", "#7c2d12", "#f97316",
    `<path d="M22 100 Q36 36 76 40" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>
<circle cx="88" cy="40" r="9" fill="#fff"/>
<path d="M88 50 L76 76 M88 58 L102 50 M88 58 L74 52 M76 76 L64 92 M76 76 L90 90" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="84" y="100" width="14" height="14" fill="#fff" fill-opacity="0.9"/>
<rect x="100" y="100" width="14" height="14" fill="#fff" fill-opacity="0.9"/>
<rect x="92" y="86" width="14" height="14" fill="#fff" fill-opacity="0.9"/>`,
    "Stickman Launcher: Fort Destruction"
  ),
};

await mkdir("assets/icons", { recursive: true });
for (const [name, svg] of Object.entries(icons)) {
  await writeFile(`assets/icons/${name}.svg`, svg);
}
console.log(`Wrote ${Object.keys(icons).length} icons to assets/icons/`);
