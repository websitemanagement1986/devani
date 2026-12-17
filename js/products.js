const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_CHARGE = 79;

const DEVANI = {
  name: 'Devani',
  phone: '+918447676125',
  phoneDisplay: '+91 84476 76125',
  email: 'support@devanimultitrading.com',
  address:
    'Devani Multitrading Pvt Ltd, Office No-616, 6th Floor, Slower, Commercial Belt, Alpha Greater Noida, Noida, Gautam Buddha Nagar, 201310, Uttar Pradesh',
  addressHtml:
    'Devani Multitrading Pvt Ltd<br>Office No-616, 6th Floor, Slower, Commercial Belt<br>Alpha Greater Noida, Noida, Gautam Buddha Nagar, 201310<br>Uttar Pradesh',
};

const CATEGORIES = [
  { slug: 'necklaces', name: 'Necklaces', shortName: 'Necklaces', icon: '📿', color: '#b76e79', image: 'assets/categories/necklaces.jpg', tagline: 'Layered, pendant & temple necklaces', description: 'Gold-plated, rose-gold and pearl necklaces for festive and everyday wear.', gradient: 'linear-gradient(135deg, #b76e79 0%, #d4af37 100%)', accent: '#b76e79' },
  { slug: 'earrings', name: 'Earrings', shortName: 'Earrings', icon: '✨', color: '#c9a24b', image: 'assets/categories/earrings.jpg', tagline: 'Jhumkas, drops & studs', description: 'Traditional jhumkas, pearl drops and sparkling studs to complete every outfit.', gradient: 'linear-gradient(135deg, #c9a24b 0%, #f0d48a 100%)', accent: '#c9a24b' },
  { slug: 'bracelets', name: 'Bracelets & Bangles', shortName: 'Bracelets', icon: '🔗', color: '#8e5a6b', image: 'assets/categories/bracelets.jpg', tagline: 'Bangle sets, kadas & bracelets', description: 'Elegant bangle sets, kadas and bracelets in gold and rose-gold finishes.', gradient: 'linear-gradient(135deg, #8e5a6b 0%, #b76e79 100%)', accent: '#8e5a6b' },
  { slug: 'rings', name: 'Rings', shortName: 'Rings', icon: '💍', color: '#a4133c', image: 'assets/categories/rings.jpg', tagline: 'Solitaires, bands & temple rings', description: 'Anti-tarnish rings and solitaire-style pieces for daily and festive styling.', gradient: 'linear-gradient(135deg, #a4133c 0%, #d6336c 100%)', accent: '#a4133c' },
  { slug: 'sets', name: 'Jewellery Sets', shortName: 'Sets', icon: '👑', color: '#7c3aed', image: 'assets/categories/sets.jpg', tagline: 'Complete bridal & festive sets', description: 'Matching necklace-and-earring sets for weddings, festivals and celebrations.', gradient: 'linear-gradient(135deg, #7c3aed 0%, #b76e79 100%)', accent: '#7c3aed' },
  { slug: 'mangalsutra', name: 'Mangalsutra', shortName: 'Mangalsutra', icon: '🌸', color: '#9d4e00', image: 'assets/categories/mangalsutra.jpg', tagline: 'Traditional & daily-wear designs', description: 'Gold-plated traditional and modern mangalsutras for everyday wear.', gradient: 'linear-gradient(135deg, #9d4e00 0%, #d4af37 100%)', accent: '#9d4e00' },
];

const PRODUCTS = [
  { id: 'gold-plated-pearl-necklace', category: 'necklaces', name: 'Gold-Plated Pearl Necklace', vendor: 'Devani', rating: 4.8, price: 899, originalPrice: 1799, period: '', description: 'Elegant gold-plated necklace with faux pearls — perfect for festive and wedding looks.', features: ['Gold-plated finish', 'Faux pearl detailing', 'Skin-friendly, nickel-free', 'Festive & wedding wear'] },
  { id: 'rose-gold-pendant-necklace', category: 'necklaces', name: 'Rose Gold Pendant Necklace', vendor: 'Devani', rating: 4.7, price: 749, originalPrice: 1499, period: '', description: 'Delicate rose-gold pendant on a fine chain for everyday elegance.', features: ['Rose-gold plating', 'Adjustable 18-inch chain', 'Anti-tarnish coating', 'Daily wear'] },
  { id: 'layered-gold-chain-necklace', category: 'necklaces', name: 'Layered Gold Chain Necklace', vendor: 'Devani', rating: 4.6, price: 599, originalPrice: 1199, period: '', description: 'Trendy layered chains that pair beautifully with ethnic and western outfits.', features: ['Layered chain design', 'Gold-plated finish', 'Lightweight', 'Party wear'] },
  { id: 'temple-gold-long-necklace', category: 'necklaces', name: 'Temple Gold Long Necklace', vendor: 'Devani', rating: 4.9, price: 1299, originalPrice: 2499, period: '', description: 'Traditional temple-jewellery inspired long necklace with intricate detailing.', features: ['Temple design', 'Gold-plated finish', 'Intricate detailing', 'Saree & festive look'] },

  { id: 'gold-jhumka-earrings', category: 'earrings', name: 'Gold Jhumka Earrings', vendor: 'Devani', rating: 4.8, price: 549, originalPrice: 1099, period: '', description: 'Classic gold-plated jhumkas that add traditional charm to any outfit.', features: ['Traditional jhumka design', 'Gold-plated finish', 'Secure push-back', 'Festive wear'] },
  { id: 'pearl-drop-earrings', category: 'earrings', name: 'Pearl Drop Earrings', vendor: 'Devani', rating: 4.7, price: 449, originalPrice: 899, period: '', description: 'Graceful pearl drops for weddings, parties and elegant evenings.', features: ['Faux pearl drops', 'Gold-plated hooks', 'Lightweight', 'Wedding & party wear'] },
  { id: 'american-diamond-studs', category: 'earrings', name: 'American Diamond Studs', vendor: 'Devani', rating: 4.6, price: 699, originalPrice: 1399, period: '', description: 'Sparkling American-diamond studs that shine at every occasion.', features: ['American diamond stones', 'Rhodium plating', 'Skin-friendly', 'Daily & festive wear'] },
  { id: 'oxidized-silver-jhumka', category: 'earrings', name: 'Oxidized Silver Jhumka', vendor: 'Devani', rating: 4.5, price: 399, originalPrice: 799, period: '', description: 'Oxidized silver jhumkas with a boho touch for kurtis and ethnic wear.', features: ['Oxidized silver finish', 'Handcrafted look', 'Lightweight', 'Ethnic styling'] },

  { id: 'gold-bangle-set-4', category: 'bracelets', name: 'Gold-Plated Bangle Set of 4', vendor: 'Devani', rating: 4.7, price: 799, originalPrice: 1599, period: '', description: 'Set of four gold-plated bangles with carved detailing.', features: ['Set of 4 bangles', 'Gold-plated finish', 'Carved detailing', 'Festive wear'] },
  { id: 'rose-gold-bracelet', category: 'bracelets', name: 'Rose Gold Bracelet', vendor: 'Devani', rating: 4.6, price: 599, originalPrice: 1199, period: '', description: 'Minimal rose-gold bracelet that elevates everyday and party looks.', features: ['Rose-gold plating', 'Adjustable fit', 'Anti-tarnish coating', 'Daily wear'] },
  { id: 'american-diamond-bracelet', category: 'bracelets', name: 'American Diamond Tennis Bracelet', vendor: 'Devani', rating: 4.8, price: 999, originalPrice: 1999, period: '', description: 'Sparkling tennis bracelet set with American diamonds.', features: ['American diamond stones', 'Secure clasp', 'Premium plating', 'Wedding & party wear'] },
  { id: 'unisex-gold-kada', category: 'bracelets', name: 'Gold-Plated Kada', vendor: 'Devani', rating: 4.5, price: 649, originalPrice: 1299, period: '', description: 'Classic kada bracelet with a polished gold finish.', features: ['Gold-plated finish', 'Unisex design', 'Sturdy build', 'Daily wear'] },

  { id: 'solitaire-ring', category: 'rings', name: 'Gold-Plated Solitaire Ring', vendor: 'Devani', rating: 4.7, price: 499, originalPrice: 999, period: '', description: 'Solitaire-style ring that catches the light beautifully.', features: ['Solitaire-style stone', 'Gold-plated band', 'Anti-tarnish coating', 'Party wear'] },
  { id: 'rose-gold-band-ring', category: 'rings', name: 'Rose Gold Band Ring', vendor: 'Devani', rating: 4.6, price: 549, originalPrice: 1099, period: '', description: 'Elegant rose-gold band, perfect for stacking or solo wear.', features: ['Rose-gold plating', 'Comfort fit', 'Skin-friendly', 'Daily wear'] },
  { id: 'anti-tarnish-ring-set', category: 'rings', name: 'Anti-Tarnish Ring Set of 3', vendor: 'Devani', rating: 4.5, price: 399, originalPrice: 799, period: '', description: 'Set of three anti-tarnish rings in mixed gold finishes.', features: ['Set of 3 rings', 'Anti-tarnish finish', 'Mixed gold tones', 'Everyday styling'] },
  { id: 'temple-design-ring', category: 'rings', name: 'Temple Design Ring', vendor: 'Devani', rating: 4.8, price: 699, originalPrice: 1399, period: '', description: 'Temple-jewellery inspired ring with traditional motifs.', features: ['Temple motifs', 'Gold-plated finish', 'Intricate detailing', 'Festive wear'] },

  { id: 'bridal-jewellery-set', category: 'sets', name: 'Gold-Plated Bridal Jewellery Set', vendor: 'Devani', rating: 4.9, price: 2499, originalPrice: 4999, period: '', description: 'Complete bridal set with necklace and matching earrings.', features: ['Necklace + earrings set', 'Gold-plated finish', 'Bridal styling', 'Festive & wedding wear'] },
  { id: 'pearl-jewellery-set', category: 'sets', name: 'Pearl Jewellery Set', vendor: 'Devani', rating: 4.8, price: 1499, originalPrice: 2999, period: '', description: 'Pearl necklace and earring set for elegant festive looks.', features: ['Necklace + earrings set', 'Faux pearl detailing', 'Gold-plated accents', 'Wedding guest wear'] },
  { id: 'american-diamond-set', category: 'sets', name: 'American Diamond Jewellery Set', vendor: 'Devani', rating: 4.7, price: 1999, originalPrice: 3999, period: '', description: 'Sparkling American-diamond set for receptions and parties.', features: ['Necklace + earrings set', 'American diamond stones', 'Rhodium plating', 'Reception wear'] },
  { id: 'temple-jewellery-set', category: 'sets', name: 'Traditional Temple Jewellery Set', vendor: 'Devani', rating: 4.8, price: 1799, originalPrice: 3599, period: '', description: 'Temple-style necklace set inspired by South Indian bridal jewellery.', features: ['Necklace + earrings set', 'Temple design', 'Gold-plated finish', 'Traditional styling'] },

  { id: 'gold-mangalsutra-18in', category: 'mangalsutra', name: 'Gold-Plated Mangalsutra — 18 inch', vendor: 'Devani', rating: 4.8, price: 699, originalPrice: 1399, period: '', description: 'Traditional gold-plated mangalsutra with black beads, 18-inch length.', features: ['18-inch chain', 'Traditional black beads', 'Gold-plated pendant', 'Daily wear'] },
  { id: 'diamond-mangalsutra', category: 'mangalsutra', name: 'Diamond Pendant Mangalsutra', vendor: 'Devani', rating: 4.7, price: 899, originalPrice: 1799, period: '', description: 'Modern mangalsutra with a sparkling diamond-style pendant.', features: ['Diamond-style pendant', 'Gold-plated chain', 'Anti-tarnish coating', 'Daily & festive wear'] },
  { id: 'traditional-black-bead-mangalsutra', category: 'mangalsutra', name: 'Traditional Black Bead Mangalsutra', vendor: 'Devani', rating: 4.6, price: 549, originalPrice: 1099, period: '', description: 'Classic double-row black bead mangalsutra with gold pendant.', features: ['Double-row black beads', 'Gold-plated pendant', 'Traditional design', '22-inch length'] },
  { id: 'daily-wear-mangalsutra', category: 'mangalsutra', name: 'Daily-Wear Mangalsutra', vendor: 'Devani', rating: 4.5, price: 1199, originalPrice: 2399, period: '', description: 'Lightweight daily-wear mangalsutra designed for all-day comfort.', features: ['Lightweight design', 'Premium plating', 'Comfortable clasp', 'Everyday wear'] },
];

const PRODUCT_IMAGE_BASE = 'assets/products';

const PRODUCT_IMAGES = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, `${PRODUCT_IMAGE_BASE}/${p.id}.jpg`])
);

PRODUCTS.forEach((p) => {
  p.image = PRODUCT_IMAGES[p.id];
});

function getProductImage(product) {
  if (!product) return '';
  return product.image || PRODUCT_IMAGES[product.id] || `${PRODUCT_IMAGE_BASE}/${product.id}.jpg`;
}

function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug);
}

function getProductsByCategory(slug) {
  return PRODUCTS.filter((p) => p.category === slug);
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function formatPrice(product) {
  if (product.priceOnRequest || product.price === null) return 'Price on Request';
  return `₹${product.price.toLocaleString('en-IN')}${product.period || ''}`;
}

function getDiscount(product) {
  if (!product.originalPrice || !product.price) return null;
  const pct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  return pct > 0 ? `Save upto ${pct}%` : null;
}

function getBudgetProducts() {
  return PRODUCTS.filter((p) => p.price >= 399 && p.price <= 799 && !p.priceOnRequest);
}

function getProductCount(categorySlug) {
  return PRODUCTS.filter((p) => p.category === categorySlug).length;
}

if (typeof module !== 'undefined') module.exports = { DEVANI, CATEGORIES, PRODUCTS, PRODUCT_IMAGES, getCategory, getProductsByCategory, getProduct, getProductImage, formatPrice, getDiscount, getProductCount, getBudgetProducts };
