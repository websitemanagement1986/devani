/**
 * Download real jewellery photos (Pexels, free to use) into assets/.
 * Re-run after cloning: node scripts/download-jewellery-photos.js
 * Photos are placeholders until Devani has its own product photography —
 * replace files in assets/products + assets/categories with your own JPGs.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function px(id, w) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

// target relative path -> Pexels photo id (aspect handled by CSS object-fit: cover)
const IMAGES = {
  // Site-wide
  'assets/hero.jpg': [30780337, 2400], // Indian bride, traditional jewellery (portrait)
  'assets/editorial.jpg': [12634086, 1600], // Indian bride, intricate jewellery

  // Categories
  'assets/categories/necklaces.jpg': [30985153, 1200], // woman layered gold necklaces
  'assets/categories/earrings.jpg': [2733490, 1200], // traditional bridal earring close-up
  'assets/categories/bracelets.jpg': [37485309, 1200], // ornate gold bangles, dark bg
  'assets/categories/rings.jpg': [13340660, 1200], // gold wedding rings, bokeh
  'assets/categories/sets.jpg': [18557359, 1200], // woman in saree + gold jewellery
  'assets/categories/mangalsutra.jpg': [38780795, 1200], // gold jewellery ceremony close-up

  // Products — necklaces
  'assets/products/gold-plated-pearl-necklace.jpg': [7514818, 900], // layered pearl necklaces on neck
  'assets/products/rose-gold-pendant-necklace.jpg': [4889719, 900], // gold necklace on open book
  'assets/products/layered-gold-chain-necklace.jpg': [14355033, 900], // layered gold necklaces on woman
  'assets/products/temple-gold-long-necklace.jpg': [34511063, 900], // traditional Indian necklace close-up

  // Products — earrings
  'assets/products/gold-jhumka-earrings.jpg': [37601639, 900], // gold jhumka on ear (close-up)
  'assets/products/pearl-drop-earrings.jpg': [8841386, 900], // pearl earrings, side profile
  'assets/products/american-diamond-studs.jpg': [33737455, 900], // earrings on black velvet
  'assets/products/oxidized-silver-jhumka.jpg': [10283308, 900], // traditional earrings, braided hair

  // Products — bracelets
  'assets/products/gold-bangle-set-4.jpg': [37485307, 900], // intricate golden bangles
  'assets/products/rose-gold-bracelet.jpg': [14509642, 900], // hand with bracelet + gold chain
  'assets/products/american-diamond-bracelet.jpg': [32988531, 900], // diamond/emerald bangles display
  'assets/products/unisex-gold-kada.jpg': [37401772, 900], // fashion bracelets on stand

  // Products — rings
  'assets/products/solitaire-ring.jpg': [2849742, 900], // diamond ring
  'assets/products/rose-gold-band-ring.jpg': [30206324, 900], // gold rings on marble
  'assets/products/anti-tarnish-ring-set.jpg': [35933227, 900], // gold rings + pendant, minimal
  'assets/products/temple-design-ring.jpg': [38909368, 900], // gold rings, reflective surface

  // Products — sets
  'assets/products/bridal-jewellery-set.jpg': [35059564, 900], // bridal set on red saree
  'assets/products/pearl-jewellery-set.jpg': [8776984, 900], // pearl necklace + gold earrings portrait
  'assets/products/american-diamond-set.jpg': [7700270, 900], // diamond ring + pendant, black bg
  'assets/products/temple-jewellery-set.jpg': [29038003, 900], // traditional Indian set display

  // Products — mangalsutra
  'assets/products/gold-mangalsutra-18in.jpg': [12717894, 900], // mangalsutra pendant on palm
  'assets/products/diamond-mangalsutra.jpg': [20838859, 900], // diamond necklace
  'assets/products/traditional-black-bead-mangalsutra.jpg': [38773208, 900], // bride in saree with jewellery
  'assets/products/daily-wear-mangalsutra.jpg': [39625022, 900], // woman in saree with jewellery
};

const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);

async function download(url, out) {
  // Prefer curl: on some corporate networks Node fetch fails TLS verification
  // (MITM CA not in Node store) while curl uses the OS trust store.
  try {
    await execFileAsync('curl.exe', ['-L', '-s', '-f', '--max-time', '60', '-A', 'Mozilla/5.0', '-o', out, url]);
    return;
  } catch (curlErr) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} (curl also failed: ${curlErr.message})`);
    fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  }
}

async function main() {
  let ok = 0;
  let fail = 0;
  for (const [rel, [id, w]] of Object.entries(IMAGES)) {
    const out = path.join(root, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const url = px(id, w);
    try {
      await download(url, out);
      const size = fs.statSync(out).size;
      if (size < 15000) throw new Error(`too small (${size} bytes)`);
      console.log(`OK  ${rel}  (${Math.round(size / 1024)} KB, pexels/${id})`);
      ok++;
    } catch (err) {
      console.error(`FAIL ${rel} pexels/${id}: ${err.message}`);
      fail++;
    }
  }
  console.log(`Done: ${ok} downloaded, ${fail} failed`);
  if (fail) process.exitCode = 1;
}

main();
