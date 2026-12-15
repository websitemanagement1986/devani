// Server-side price list — keep in sync with js/products.js
const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_CHARGE = 79;

const PRODUCTS = [
  { id: 'gold-plated-pearl-necklace', name: 'Gold-Plated Pearl Necklace', price: 899 },
  { id: 'rose-gold-pendant-necklace', name: 'Rose Gold Pendant Necklace', price: 749 },
  { id: 'layered-gold-chain-necklace', name: 'Layered Gold Chain Necklace', price: 599 },
  { id: 'temple-gold-long-necklace', name: 'Temple Gold Long Necklace', price: 1299 },
  { id: 'gold-jhumka-earrings', name: 'Gold Jhumka Earrings', price: 549 },
  { id: 'pearl-drop-earrings', name: 'Pearl Drop Earrings', price: 449 },
  { id: 'american-diamond-studs', name: 'American Diamond Studs', price: 699 },
  { id: 'oxidized-silver-jhumka', name: 'Oxidized Silver Jhumka', price: 399 },
  { id: 'gold-bangle-set-4', name: 'Gold-Plated Bangle Set of 4', price: 799 },
  { id: 'rose-gold-bracelet', name: 'Rose Gold Bracelet', price: 599 },
  { id: 'american-diamond-bracelet', name: 'American Diamond Tennis Bracelet', price: 999 },
  { id: 'unisex-gold-kada', name: 'Gold-Plated Kada', price: 649 },
  { id: 'solitaire-ring', name: 'Gold-Plated Solitaire Ring', price: 499 },
  { id: 'rose-gold-band-ring', name: 'Rose Gold Band Ring', price: 549 },
  { id: 'anti-tarnish-ring-set', name: 'Anti-Tarnish Ring Set of 3', price: 399 },
  { id: 'temple-design-ring', name: 'Temple Design Ring', price: 699 },
  { id: 'bridal-jewellery-set', name: 'Gold-Plated Bridal Jewellery Set', price: 2499 },
  { id: 'pearl-jewellery-set', name: 'Pearl Jewellery Set', price: 1499 },
  { id: 'american-diamond-set', name: 'American Diamond Jewellery Set', price: 1999 },
  { id: 'temple-jewellery-set', name: 'Traditional Temple Jewellery Set', price: 1799 },
  { id: 'gold-mangalsutra-18in', name: 'Gold-Plated Mangalsutra — 18 inch', price: 699 },
  { id: 'diamond-mangalsutra', name: 'Diamond Pendant Mangalsutra', price: 899 },
  { id: 'traditional-black-bead-mangalsutra', name: 'Traditional Black Bead Mangalsutra', price: 549 },
  { id: 'daily-wear-mangalsutra', name: 'Daily-Wear Mangalsutra', price: 1199 },
];

function validateCart(cart) {
  if (!Array.isArray(cart) || cart.length === 0) throw new Error('Cart is empty');
  const items = [];
  let subtotal = 0;
  for (const entry of cart) {
    const product = PRODUCTS.find((p) => p.id === entry.id);
    if (!product) throw new Error(`Unknown product: ${entry.id}`);
    const qty = Number(entry.qty);
    if (!qty || qty < 1 || qty > 99) throw new Error(`Invalid quantity for ${product.name}`);
    const lineTotal = product.price * qty;
    items.push({ id: product.id, name: product.name, price: product.price, qty, lineTotal });
    subtotal += lineTotal;
  }
  if (subtotal <= 0) throw new Error('Invalid order total');
  const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const total = subtotal + deliveryCharge;
  return { items, subtotal, deliveryCharge, total, amountPaise: Math.round(total * 100) };
}

module.exports = { PRODUCTS, validateCart };
