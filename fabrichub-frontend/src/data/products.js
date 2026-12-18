export const STATUSES = ['Confirmed', 'Stitching', 'Dispatched', 'Delivered']
export const SIZES = ['S', 'M', 'L', 'XL']
// Custom measurements (inches), backend ki list se match honi chahiye
export const MEASURE_FIELDS = {
  women: ['Shirt length', 'Chest', 'Waist', 'Hip', 'Shoulder', 'Sleeve length', 'Trouser length'],
  men: ['Kameez length', 'Chest', 'Waist', 'Shoulder', 'Sleeve length', 'Shalwar length'],
}
// Standard size chart (inches), MEASURE_FIELDS ke order mein. Sample values: apne tailor ke chart se badal lein.
// Backend ki Measurements.java mein bhi yehi values hain (dono jagah same rakhein).
export const SIZE_CHART = {
  women: { S: [38, 36, 30, 38, 14.5, 21, 37], M: [39, 38, 32, 40, 15, 22, 38], L: [40, 40, 34, 42, 15.5, 22.5, 39], XL: [41, 42, 36, 44, 16, 23, 40] },
  men: { S: [40, 38, 32, 17, 24, 39], M: [41, 40, 34, 17.5, 25, 40], L: [42, 42, 36, 18, 25.5, 41], XL: [43, 44, 38, 18.5, 26, 42] },
}
export const PALETTES = [['#d9c7a6', '#a8946c'], ['#e6dccb', '#bfae91'], ['#cbb89a', '#8c7656'], ['#c4c7c9', '#8a8f93'], ['#9aa0a4', '#5f666b'], ['#b7ad98', '#847a65']]
export const pkr = n => 'PKR ' + Number(n).toLocaleString('en-PK')

// Order ke steps: bina stitching wale order mein "Stitching" step nahi hota
export const stepsFor = hasStitching => STATUSES.map((label, i) => ({ label, i })).filter(s => hasStitching || s.i !== 1)
export const soldOut = p => p.stock <= 0
export const unitPrice = (p, stitched) => p.price + (stitched ? p.stitchingCharge : 0)

// Demo data: sirf tab dikhta hai jab backend band ho (asli products backend se aate hain)
const demo = (id, gender, name, fabric, color, brand, price, tag, c, stock, stitchable) => ({
  id, gender, name, fabric, color, brand, price, tag, c, stock, stitchable,
  description: fabric + ' suit length (demo data, backend band hai).',
  stitchingCharge: stitchable ? (gender === 'men' ? 3000 : 3500) : 0,
  image: null,
})
export const baseProducts = [
  demo(1, 'women', 'Aalia Embroidered Festive Chiffon', 'Chiffon', 'Champagne', 'Zari House', 32500, 'New arrival', ['#d9c7a6', '#a8946c'], 8, true),
  demo(2, 'women', 'Gul-e-Noor Pastel Chanderi Lawn', 'Lawn', 'Mint', 'Noor Textiles', 18900, 'Bestseller', ['#e6dccb', '#bfae91'], 24, true),
  demo(3, 'women', 'Zehra Heavily Embroidered Organza', 'Organza', 'Ivory', 'Zari House', 42000, 'Limited', ['#cbb89a', '#8c7656'], 5, false),
  demo(4, 'women', 'Rayyan Luxury Pima Cotton', 'Cotton', 'Sky blue', 'Mehr Mills', 12800, 'New arrival', ['#c9b48f', '#9a8560'], 30, true),
  demo(5, 'women', 'Dariya Hand-Spun Raw Silk Suit', 'Raw silk', 'Gold', 'Loom & Co.', 28000, 'Limited', ['#b99f78', '#7d6a4a'], 12, true),
  demo(6, 'women', 'Safi Shadow-Work Khaddar', 'Khaddar', 'Charcoal', 'Noor Textiles', 14500, 'New arrival', ['#8a8378', '#5a554c'], 18, true),
  demo(7, 'men', 'Sultan Premium Wash & Wear', 'Wash & wear', 'Grey', 'Mehr Mills', 9800, 'Bestseller', ['#c4c7c9', '#8a8f93'], 40, true),
  demo(8, 'men', 'Hamza Egyptian Cotton Suit Length', 'Cotton', 'White', 'Noor Textiles', 11500, 'New arrival', ['#e3ded3', '#b5ad9c'], 22, true),
  demo(9, 'men', 'Nawab Pure Boski Blend', 'Boski', 'Cream', 'Loom & Co.', 24500, 'Limited', ['#d8cfbd', '#a89c82'], 3, false),
  demo(10, 'men', 'Armaan Winter Karandi', 'Karandi', 'Navy', 'Mehr Mills', 16800, 'New arrival', ['#9aa0a4', '#5f666b'], 15, true),
  demo(11, 'men', 'Faris Charcoal Wool Blend', 'Wool', 'Charcoal', 'Loom & Co.', 21000, 'New arrival', ['#6e7377', '#3f4448'], 9, true),
  demo(12, 'men', 'Daniyal Handloom Khaddar', 'Khaddar', 'Brown', 'Noor Textiles', 13500, 'Bestseller', ['#b7ad98', '#847a65'], 26, true),
]

// Fabric length per garment, depends on gender + fabric
export function yardage(p) {
  if (p.gender === 'men') {
    const heavy = ['Wool', 'Karandi'].includes(p.fabric)
    return [['Kameez fabric', heavy ? '2.75 m' : '2.5 m'], ['Shalwar fabric', '2.0 m'], ['Total length', heavy ? '4.75 m' : '4.5 m']]
  }
  const shirt = ['Cotton', 'Lawn', 'Khaddar'].includes(p.fabric) ? '2.75 m' : '3.0 m'
  const dupatta = p.fabric === 'Raw silk' ? '2.75 m' : '2.5 m'
  return [['Shirt fabric', shirt], ['Dupatta', dupatta], ['Trouser fabric', '2.5 m']]
}

// Product photos: src/assets/products/<id>.jpg (ya .jpeg/.png/.webp) rakhein, e.g. 1.jpg, 2.jpg ...
// Jis product ki apni photo na ho, uske liye women.jpg (women) ya men.jpg (men) wali default photo use hoti hai.
// Dono bhi na hon to color gradient dikhta hai.
const photos = import.meta.glob('../assets/products/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' })
const findPhoto = name => {
  const hit = Object.keys(photos).find(k => new RegExp('/' + name + '\\.\\w+$').test(k))
  return hit ? photos[hit] : null
}
export const imageFor = p => findPhoto(String(p.id)) || findPhoto(p.gender === 'men' ? 'men' : 'women')
