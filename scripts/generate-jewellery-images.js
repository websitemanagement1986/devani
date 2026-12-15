/**
 * Generate elegant placeholder SVG images for products & categories.
 * Replace these files with real product photos (same filenames) before launch.
 * Run: node scripts/generate-jewellery-images.js
 */
const fs = require('fs');
const path = require('path');
const { PRODUCTS, CATEGORIES } = require('../js/products.js');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function svg({ title, icon, from, to, w = 800, h = 600 }) {
  const lines = [];
  const words = title.split(' ');
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 26 && line) { lines.push(line); line = word; }
    else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  const text = lines.map((l, i) => `<text x="400" y="${430 + i * 44}" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#5b2333">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)" opacity="0.16"/>
  <rect width="${w}" height="${h}" fill="#fdf6f7"/>
  <text x="400" y="300" text-anchor="middle" font-size="170">${icon}</text>
  ${text}
  <text x="400" y="${500 + lines.length * 20}" text-anchor="middle" font-family="Georgia, serif" font-size="20" letter-spacing="6" fill="#b76e79">DEVANI</text>
</svg>`;
}

const root = path.join(__dirname, '..');
const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

for (const p of PRODUCTS) {
  const cat = catMap[p.category];
  const file = path.join(root, 'assets', 'products', `${p.id}.svg`);
  fs.writeFileSync(file, svg({ title: p.name, icon: cat ? cat.icon : '✨', from: cat ? cat.color : '#b76e79', to: '#d4af37' }));
  console.log('product', path.relative(root, file));
}

for (const c of CATEGORIES) {
  const file = path.join(root, 'assets', 'categories', `${c.slug}.svg`);
  fs.writeFileSync(file, svg({ title: c.name, icon: c.icon, from: c.color, to: '#d4af37' }));
  console.log('category', path.relative(root, file));
}
console.log('Done. Replace SVGs with JPG photos using the same basenames if desired (update js/products.js extensions).');
