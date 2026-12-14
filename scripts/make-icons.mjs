import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public');
mkdirSync(join(out, 'icons'), { recursive: true });

const defs = `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A32535"/><stop offset="0.55" stop-color="#5A0F18"/><stop offset="1" stop-color="#220509"/></linearGradient>
<linearGradient id="gold" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#FCE9A8"/><stop offset="0.45" stop-color="#E3AC3E"/><stop offset="1" stop-color="#9B6512"/></linearGradient>
<linearGradient id="disc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1A1E"/><stop offset="1" stop-color="#14090B"/></linearGradient>
<pattern id="chk" width="128" height="128" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#F3CB74" fill-opacity="0.07"/><rect x="64" y="64" width="64" height="64" fill="#F3CB74" fill-opacity="0.07"/></pattern>
<filter id="soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
<clipPath id="clip"><rect width="512" height="512" rx="112"/></clipPath>
</defs>`;

function svg({ rounded, scale }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs}
<g ${rounded ? 'clip-path="url(#clip)"' : ''}>
<rect width="512" height="512" fill="url(#bg)"/>
<rect width="512" height="512" fill="url(#chk)"/>
<rect y="336" width="512" height="176" fill="#000" fill-opacity="0.18"/>
<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
<ellipse cx="256" cy="378" rx="132" ry="22" fill="#000" fill-opacity="0.5" filter="url(#soft)"/>
<circle cx="256" cy="248" r="140" fill="url(#gold)"/>
<circle cx="256" cy="248" r="120" fill="url(#disc)"/>
<circle cx="256" cy="248" r="104" fill="none" stroke="url(#gold)" stroke-width="4" stroke-opacity="0.85"/>
<path d="M196 286 L190 226 L226 252 L256 210 L286 252 L322 226 L316 286 Z" fill="url(#gold)" stroke="url(#gold)" stroke-width="6" stroke-linejoin="round"/>
<rect x="196" y="294" width="120" height="14" rx="6" fill="url(#gold)"/>
<circle cx="190" cy="220" r="9" fill="url(#gold)"/><circle cx="256" cy="200" r="10" fill="url(#gold)"/><circle cx="322" cy="220" r="9" fill="url(#gold)"/>
</g></g></svg>`;
}

const anySvg = svg({ rounded: true, scale: 1 });
const fullSvg = svg({ rounded: false, scale: 1 });
const maskSvg = svg({ rounded: false, scale: 0.88 });

writeFileSync(join(out, 'favicon.svg'), anySvg);
console.log('wrote public/favicon.svg');

let sharp = null;
try { sharp = (await import('sharp')).default; } catch { sharp = null; }

if (!sharp) {
  console.log('sharp is not installed. Run: npm i sharp --no-save   then: npm run icons');
} else {
  const jobs = [
    ['icons/icon-192.png', anySvg, 192],
    ['icons/icon-512.png', anySvg, 512],
    ['icons/maskable-512.png', maskSvg, 512],
    ['icons/apple-touch-icon.png', fullSvg, 180],
    ['icons/favicon-32.png', anySvg, 32],
  ];
  for (const [file, markup, size] of jobs) {
    await sharp(Buffer.from(markup), { density: 300 }).resize(size, size).png().toFile(join(out, file));
    console.log('wrote public/' + file);
  }
}
