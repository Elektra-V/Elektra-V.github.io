// Generates public/og.png (1200x630) and public/apple-touch-icon.png (180x180) with sharp.
// Usage: node scripts/make-assets.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.2" fill="#404348" opacity="0.10"/>
    </pattern>
    <radialGradient id="fade" cx="20%" cy="20%" r="80%">
      <stop offset="0%" stop-color="#faf8f6" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#efecec" stop-opacity="0.25"/>
    </radialGradient>
    <linearGradient id="glow" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffb81d" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#ffb81d" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="tanGlow" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c89c76" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#c89c76" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="#efecec"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <circle cx="1120" cy="600" r="260" fill="url(#glow)"/>
  <circle cx="40" cy="40" r="220" fill="url(#tanGlow)"/>

  <!-- accent bar -->
  <rect x="80" y="150" width="6" height="300" rx="3" fill="#ffb81d"/>

  <text x="116" y="178" font-family="${font}" font-size="19" font-weight="700" letter-spacing="3.2" fill="#8a5800">AI ENGINEER &amp; APPLIED RESEARCHER</text>

  <text x="112" y="282" font-family="${font}" font-size="86" font-weight="700" letter-spacing="-2.5" fill="#2e3035">Vedika Chauhan</text>

  <text x="116" y="346" font-family="${font}" font-size="29" font-weight="500" fill="#55565d">LLM agents and RAG systems,</text>
  <text x="116" y="386" font-family="${font}" font-size="29" font-weight="500" fill="#55565d">with a focus on reliable evaluation.</text>

  <line x1="116" y1="446" x2="720" y2="446" stroke="#dcd5d0" stroke-width="2"/>

  <text x="116" y="490" font-family="${font}" font-size="22" font-weight="600" fill="#2e3035">elektra-v.github.io</text>
  <text x="116" y="522" font-family="${font}" font-size="20" fill="#6d6b73">contact.vedikachauhan@gmail.com</text>

  <!-- photo frame -->
  <rect x="772" y="146" width="348" height="348" rx="40" fill="#fffdfb" stroke="#dcd5d0" stroke-width="3"/>

  <!-- small monogram -->
  <rect x="1014" y="44" width="100" height="100" rx="26" fill="#404348"/>
  <text x="1064" y="112" text-anchor="middle" font-family="${font}" font-size="40" font-weight="700" letter-spacing="-1" fill="#ffb81d">VC</text>
</svg>`;

const headshotSize = 332;
const headshotX = 780;
const headshotY = 154;

const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${headshotSize}" height="${headshotSize}"><rect width="${headshotSize}" height="${headshotSize}" rx="34" fill="#fff"/></svg>`
);

const headshot = await sharp('src/assets/headshot.jpg')
  .resize(headshotSize, headshotSize)
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();

await sharp(Buffer.from(ogSvg))
  .composite([{ input: headshot, left: headshotX, top: headshotY }])
  .png()
  .toFile('public/og.png');

// Apple touch icon from the favicon SVG
const favicon = await readFile('public/favicon.svg');
await sharp(favicon, { density: 600 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');

console.log('wrote public/og.png and public/apple-touch-icon.png');
