/* =====================================================================
   INSECONDZ product catalog
   Everything in this file is SAMPLE DATA until you replace it with your real stock.
   - Prices are placeholders. Add  salePrice: 999  to a product only when you really run a sale.
   - inStock: true is a default. Set  inStock: false  for anything you cannot supply.
   - Images: add  image: 'images/your-file.jpg'  to a colour (sneakers/devices). Until then a drawn placeholder shows.
   - tags (bestseller / new / trending / featured / essential) only decide which homepage rows an item appears in.
   ===================================================================== */

const storageLabel = (gb) => (gb >= 1024 ? gb / 1024 + 'TB' : gb + 'GB');

/* ---------- Sneakers ----------
   Colour = [name, bodyHex, accentHex, imagePath (optional), [extra gallery images] (optional)]
   shape: 'low' | 'high' | 'run' (only used for the placeholder drawing)
   style: Lifestyle | Running | Basketball | Skate | Boots
   audience: any of 'men', 'women', 'kids'
   soldOut: list of sizes you do not have (they show crossed out) */
const K = (list) => list.map(([name, hex, accent, image, gallery]) => ({ name, hex, accent, image, gallery }));
const SZ = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const KIDS_SIZES = [10, 11, 12, 13, 1, 2, 3, 4, 5];

const WHT = ['White', '#f4f4f2', '#cfcfcf'], BLK = ['Black', '#1c1c1e', '#f2f2f2'], RED = ['Red', '#c8102e', '#f4f4f2'];
const NVY = ['Navy', '#1f3a6b', '#f4f4f2'], GRN = ['Green', '#1fa855', '#f4f4f2'], GRY = ['Grey', '#8b8f96', '#f4f4f2'];
const SND = ['Sand', '#d8c7a3', '#7a5c2e'], BLUE = ['Blue', '#2f6fd0', '#f4f4f2'], WHEAT = ['Wheat', '#c8a15a', '#5a3e17'];
const WBK = ['White & Black', '#f4f4f2', '#1c1c1e'], WGR = ['White & Green', '#f4f4f2', '#1fa855'], WNV = ['White & Navy', '#f4f4f2', '#1f3a6b'], WRD = ['White & Red', '#f4f4f2', '#c8102e'];
const VOLT = ['Volt', '#c6f135', '#14101f'], PUR = ['Purple', '#6a3de8', '#14101f'], PNK = ['Pink', '#e7a6b5', '#ffffff'], OLV = ['Olive', '#6b7a4f', '#e5dcc0'];
const BRN = ['Brown', '#6b4a2b', '#d9c3a0'], AWH = ['All White', '#f4f4f2', '#e0e0e0'];

const MW = ['men', 'women'];
const sneaker = (id, brand, name, shape, style, audience, price, desc, colors, sizes = SZ(4, 12), extra = {}) =>
  ({ id, name, brand, word: brand.toUpperCase(), path: ['Sneakers', brand], shape, style, audience, price, desc, colors: K(colors), sizes, soldOut: [], inStock: true, ...extra });

const SNEAKERS = [
  sneaker(1, 'Nike', 'Air Force 1 Low', 'low', 'Lifestyle', MW, 2199, 'Classic court low-top with a cushioned sole and a clean leather-look upper.', [WHT, BLK, WGR]),
  sneaker(2, 'Nike', 'Air Max 90', 'run', 'Lifestyle', MW, 2799, 'Iconic sneaker with a visible cushioned heel unit.', [WBK, RED, GRY, VOLT]),
  sneaker(3, 'Nike', 'Dunk Low', 'low', 'Basketball', MW, 2299, 'Basketball heritage with an everyday streetwear fit.', [WNV, WGR, PUR]),
  sneaker(36, 'Nike', 'Pegasus 41', 'run', 'Running', MW, 2599, 'Responsive daily running shoe.', [BLK, WBK, VOLT]),
  sneaker(39, 'Nike', 'Air Jordan 1 Low', 'low', 'Basketball', MW, 2499, 'Low-cut take on a basketball icon.', [WRD, BLK, WNV]),

  sneaker(4, 'Adidas', 'Samba', 'low', 'Lifestyle', MW, 1999, 'Terrace classic with a slim profile and a gum-style sole.', [WBK, GRN, SND]),
  sneaker(5, 'Adidas', 'Superstar', 'low', 'Lifestyle', MW, 1899, 'Shell-toe legend, comfortable and easy to style.', [WBK, WGR, WRD]),
  sneaker(6, 'Adidas', 'Stan Smith', 'low', 'Lifestyle', MW, 1799, 'Minimal tennis sneaker in clean colours.', [WGR, WNV, AWH]),
  sneaker(7, 'Adidas', 'Gazelle', 'low', 'Lifestyle', MW, 1999, 'Soft suede upper with a retro look.', [BLUE, RED, OLV]),

  sneaker(8, 'Puma', 'Suede Classic', 'low', 'Lifestyle', MW, 1499, 'Soft suede low-top with a timeless shape.', [BLK, RED, NVY]),
  sneaker(9, 'Puma', 'RS-X', 'run', 'Lifestyle', MW, 1999, 'Chunky retro-running sneaker with bold panels.', [WBK, BLUE, PNK]),
  sneaker(10, 'Puma', 'Palermo', 'low', 'Lifestyle', MW, 1699, 'Terrace-style trainer with a slim, sleek profile.', [WGR, SND, GRY]),
  sneaker(37, 'Puma', 'Velocity Nitro 3', 'run', 'Running', MW, 2399, 'Cushioned road-running trainer.', [BLK, BLUE, VOLT]),

  sneaker(11, 'New Balance', '574', 'run', 'Lifestyle', MW, 1799, 'Everyday classic with a comfortable suede and mesh upper.', [GRY, NVY, GRN]),
  sneaker(12, 'New Balance', '530', 'run', 'Running', MW, 1899, 'Retro running look with a breathable mesh upper.', [WHT, WBK, SND]),
  sneaker(13, 'New Balance', '550', 'low', 'Basketball', MW, 2299, 'Basketball-inspired low-top in clean colourways.', [WGR, WNV, WRD]),
  sneaker(14, 'New Balance', '9060', 'run', 'Lifestyle', MW, 2999, 'Bold, chunky sneaker with a futuristic sole.', [GRY, SND, BLK]),
  sneaker(38, 'New Balance', 'Fresh Foam X 1080', 'run', 'Running', MW, 3199, 'Plush cushioned running shoe.', [GRY, BLK, BLUE]),

  sneaker(26, 'ASICS', 'Novablast 4', 'run', 'Running', MW, 2799, 'Bouncy, cushioned daily trainer.', [BLK, BLUE, VOLT]),
  sneaker(27, 'ASICS', 'GEL-Kayano 14', 'run', 'Lifestyle', MW, 2899, 'Retro running silhouette with gel cushioning.', [GRY, WBK, NVY]),

  sneaker(15, 'Vans', 'Old Skool', 'low', 'Skate', MW, 1299, 'Skate classic with a durable canvas and suede upper.', [BLK, WBK, NVY]),
  sneaker(16, 'Vans', 'Sk8-Hi', 'high', 'Skate', MW, 1499, 'High-top skate shoe with ankle support.', [BLK, WBK, RED]),
  sneaker(17, 'Vans', 'Authentic', 'low', 'Skate', MW, 1099, 'Simple canvas lace-up, light and easy to wear.', [NVY, WHT, GRN]),

  sneaker(18, 'Timberland', '6-Inch Premium Boot', 'high', 'Boots', MW, 3499, 'Waterproof boot built for tough weather.', [WHEAT, BLK, BRN], SZ(6, 12)),
  sneaker(19, 'Timberland', 'Chukka Boot', 'high', 'Boots', MW, 2899, 'Lightweight ankle boot, smart and comfortable.', [WHEAT, BRN, BLK], SZ(6, 12)),

  sneaker(20, 'Converse', 'Chuck Taylor All Star High', 'high', 'Basketball', MW, 1199, 'The original canvas high-top.', [BLK, WHT, RED]),
  sneaker(21, 'Converse', 'Chuck 70 Low', 'low', 'Lifestyle', MW, 1599, 'Premium canvas with extra cushioning.', [BLK, WHT, PUR]),
  sneaker(22, 'Converse', 'One Star', 'low', 'Lifestyle', MW, 1499, 'Suede low-top with a vintage feel.', [NVY, GRN, SND]),

  sneaker(23, 'Lacoste', 'Carnaby Evo', 'low', 'Lifestyle', MW, 1799, 'Smart casual court sneaker.', [WGR, WNV, BLK]),
  sneaker(24, 'Lacoste', 'Court Slam', 'low', 'Lifestyle', MW, 1699, 'Tennis-inspired low-top with a clean finish.', [WGR, WBK, WRD]),
  sneaker(25, 'Lacoste', 'Powercourt', 'low', 'Lifestyle', MW, 1899, 'Modern court shoe with a textured upper.', [WHT, NVY, BLK]),

  /* Kids (sizes are UK child/junior sizes) */
  sneaker(28, 'Nike', 'Air Force 1 Low (Kids)', 'low', 'Lifestyle', ['kids'], 1399, 'Kids version of the court classic.', [WHT, BLK, WGR], KIDS_SIZES),
  sneaker(29, 'Nike', 'Dunk Low (Kids)', 'low', 'Basketball', ['kids'], 1499, 'Retro basketball style in kids sizes.', [WNV, WGR, PUR], KIDS_SIZES),
  sneaker(30, 'Adidas', 'Superstar (Kids)', 'low', 'Lifestyle', ['kids'], 1199, 'Shell-toe style for little feet.', [WBK, WGR, WRD], KIDS_SIZES),
  sneaker(31, 'New Balance', '574 (Kids)', 'run', 'Lifestyle', ['kids'], 1199, 'Comfortable everyday classic in kids sizes.', [GRY, NVY, PNK], KIDS_SIZES),
  sneaker(32, 'Puma', 'Suede Classic (Kids)', 'low', 'Lifestyle', ['kids'], 999, 'Soft suede low-top for kids.', [BLK, RED, NVY], KIDS_SIZES),
  sneaker(33, 'Converse', 'Chuck Taylor All Star Low (Kids)', 'low', 'Lifestyle', ['kids'], 799, 'Canvas low-top in kids sizes.', [BLK, WHT, RED], KIDS_SIZES),
  sneaker(34, 'Vans', 'Old Skool (Kids)', 'low', 'Skate', ['kids'], 899, 'Skate classic for kids.', [BLK, WBK, NVY], KIDS_SIZES)
];

/* ---------- Phones, tablets and wearables ----------
   v(label, [storages in GB], startingPrice, extraPerStep, 'Colour:#hex,Colour:#hex', join, specs)
   Colour text format:  'Name:#hex'  or with a real photo  'Name:#hex:images/file.png'
   Label 'Base' = the standard model. Prices are brand-new placeholders.
   specs = [['Label','Value'], ...] shown on the product page. Only add specifications you have checked. */
const pal = (s) => s.split(',').map((x) => { const [name, hex, ...r] = x.split(':'); return { name, hex, image: r.join(':') || undefined }; });
const v = (label, storages, base, step, colors, join = ' ', specs = []) => ({
  label, join, specs, colors: pal(colors),
  options: storages.map((gb, i) => ({ gb, label: storageLabel(gb), price: base + i * step }))
});
const vp = (storages, base, step, colors, specs = []) => v('+', storages, base, step, colors, '', specs);
/* variant whose options are not storage sizes, e.g. watch connectivity: w('40mm', ['Bluetooth','LTE'], 6000, 1000, colours) */
const w = (label, labels, base, step, colors, join = ' ', specs = []) => ({
  label, join, specs, colors: pal(colors),
  options: labels.map((l, i) => ({ label: l, price: base + i * step }))
});
const device = (id, name, path, variants, newOnly = false, extra = {}) => ({ id, name, path, variants, newOnly, inStock: true, ...extra });
const APPLE_PH = ['Phones & Tablets', 'Apple', 'iPhones'], APPLE_PAD = ['Phones & Tablets', 'Apple', 'iPads'], SAMSUNG = ['Phones & Tablets', 'Samsung'];

/* Condition options. Pre-owned price = brand-new price x factor (rounded to R10). Edit the factors. */
const CONDITIONS = [
  { label: 'Brand new', factor: 1 },
  { label: 'Pre-owned: Like new', factor: 0.85 },
  { label: 'Pre-owned: Good', factor: 0.75 },
  { label: 'Pre-owned: Fair', factor: 0.65 }
];

/* Shared colour lists */
const IP_STD = 'Black:#1d1d1f,White:#f5f5f0,Red:#c8102e,Green:#aee1cd,Blue:#215e7c,Purple:#b7a5d6';
const IP_13 = 'Pink:#faddd7,Blue:#276787,Midnight:#232a31,Starlight:#faf6f2,Red:#c8102e,Green:#394c38';
const IP_14 = 'Blue:#a0b4c7,Purple:#e5ddea,Midnight:#232a31,Starlight:#faf6f2,Red:#c8102e,Yellow:#f9e479';
const IP_15 = 'Black:#3a3a3c,Blue:#d5dde0,Green:#cad4c5,Yellow:#f3e9b6,Pink:#f1d8d9';
const IP_16 = 'Black:#3a3a3c,White:#f2f2f2,Pink:#f2adda,Teal:#9bb8b4,Ultramarine:#9aadf6';
const TI_15 = 'Black Titanium:#3a3a3c,White Titanium:#f2f1ed,Blue Titanium:#3d4a5a,Natural Titanium:#bfb8ad';
const TI_16 = 'Black Titanium:#3a3a3c,White Titanium:#f2f1ed,Natural Titanium:#bfb8ad,Desert Titanium:#b89d82';
const IP_PRO17 = 'Silver:#e3e4e6,Cosmic Orange:#d8672c,Deep Blue:#2b3a55';
const IP_18 = 'Black:#1f1f21,Silver:#e3e4e6,Glacier:#aecbd9,Burgundy:#6b1f2b';
const IPAD_AIR = 'Space Gray:#5c5c61,Blue:#9bb4d1,Purple:#c9bde0,Starlight:#f0ebe3';
const SGS_Z = 'Phantom Black:#1c1c1e,Phantom White:#f2f2f2,Green:#7f9a85,Burgundy:#6b1f2b';

const DEVICES = [
  /* ----- iPhones: XR to 18 ----- */
  device(101, 'iPhone XR', APPLE_PH, [v('Base', [64,128,256], 3200, 500, 'Black:#1d1d1f,White:#f5f5f0,Blue:#3b7fc4,Yellow:#f7d44c,Coral:#f26b5b,Red:#c8102e')]),
  device(102, 'iPhone XS', APPLE_PH, [v('Base', [64,256,512], 3800, 700, 'Space Gray:#5c5c61,Silver:#e3e4e6,Gold:#e8cfae'), v('Max', [64,256,512], 4500, 700, 'Space Gray:#5c5c61,Silver:#e3e4e6,Gold:#e8cfae')]),
  device(103, 'iPhone 11', APPLE_PH, [
    v('Base', [64,128,256], 4500, 600, 'Black:#1d1d1f,White:#f5f5f0,Green:#aee1cd,Yellow:#f7e27a,Purple:#d1cdda,Red:#c8102e'),
    v('Pro', [64,256,512], 6000, 800, 'Space Gray:#5c5c61,Silver:#e3e4e6,Gold:#e8cfae,Midnight Green:#4e5851'),
    v('Pro Max', [64,256,512], 7000, 800, 'Space Gray:#5c5c61,Silver:#e3e4e6,Gold:#e8cfae,Midnight Green:#4e5851')]),
  device(104, 'iPhone 12', APPLE_PH, [
    v('mini', [64,128,256], 5000, 600, IP_STD), v('Base', [64,128,256], 5800, 600, IP_STD),
    v('Pro', [128,256,512], 8000, 900, 'Graphite:#54524f,Silver:#e3e4e6,Gold:#fae7cf,Pacific Blue:#2d4e5c'),
    v('Pro Max', [128,256,512], 9000, 900, 'Graphite:#54524f,Silver:#e3e4e6,Gold:#fae7cf,Pacific Blue:#2d4e5c')]),
  device(105, 'iPhone 13', APPLE_PH, [
    v('mini', [128,256,512], 6500, 800, IP_13), v('Base', [128,256,512], 7500, 800, IP_13),
    v('Pro', [128,256,512,1024], 10000, 1000, 'Graphite:#54524f,Gold:#fae7cf,Silver:#e3e4e6,Sierra Blue:#a7c1d9,Alpine Green:#576856'),
    v('Pro Max', [128,256,512,1024], 11500, 1000, 'Graphite:#54524f,Gold:#fae7cf,Silver:#e3e4e6,Sierra Blue:#a7c1d9,Alpine Green:#576856')]),
  device(106, 'iPhone 14', APPLE_PH, [
    v('Base', [128,256,512], 8500, 900, IP_14), v('Plus', [128,256,512], 9800, 900, IP_14),
    v('Pro', [128,256,512,1024], 12500, 1100, 'Space Black:#2d2c2e,Silver:#e3e4e6,Gold:#f4e8ce,Deep Purple:#594f63'),
    v('Pro Max', [128,256,512,1024], 14000, 1100, 'Space Black:#2d2c2e,Silver:#e3e4e6,Gold:#f4e8ce,Deep Purple:#594f63')]),
  device(107, 'iPhone 15', APPLE_PH, [
    v('Base', [128,256,512], 10500, 1000, IP_15), v('Plus', [128,256,512], 12000, 1000, IP_15),
    v('Pro', [128,256,512,1024], 14500, 1300, TI_15), v('Pro Max', [256,512,1024], 17000, 1500, TI_15)]),
  device(108, 'iPhone 16', APPLE_PH, [
    v('Base', [128,256,512], 12500, 1100, IP_16), v('Plus', [128,256,512], 14500, 1100, IP_16),
    v('Pro', [128,256,512,1024], 17000, 1500, TI_16), v('Pro Max', [256,512,1024], 20000, 1700, TI_16)]),
  device(109, 'iPhone 17', APPLE_PH, [
    v('Base', [256,512], 15500, 1500, 'Black:#1d1d1f,White:#f5f5f7,Mist Blue:#b8c7d6,Sage:#aab59e,Lavender:#c6bcd9'),
    v('Air', [256,512,1024], 18000, 1700, 'Space Black:#2b2b2d,Cloud White:#f5f5f7,Light Gold:#e3d1b0,Sky Blue:#b9d3e6'),
    v('Pro', [256,512,1024], 22000, 2000, IP_PRO17), v('Pro Max', [256,512,1024,2048], 25000, 2200, IP_PRO17)]),
  /* Standard iPhone 18 is not out yet. Add v('Base', ...) when it launches. newOnly = no pre-owned option yet. */
  device(110, 'iPhone 18', APPLE_PH, [v('Pro', [256,512,1024,2048], 26000, 2200, IP_18), v('Pro Max', [256,512,1024,2048], 29000, 2400, IP_18)], true),

  /* ----- iPads ----- */
  device(201, 'iPad', APPLE_PAD, [
    v('9th gen', [64,256], 3000, 1200, 'Space Gray:#5c5c61,Silver:#e3e4e6'),
    v('10th gen', [64,256], 5500, 1500, 'Blue:#9bb4d1,Pink:#f0c9d0,Yellow:#f3e3a0,Silver:#e3e4e6'),
    v('A16', [128,256,512], 6500, 1500, 'Blue:#9bb4d1,Pink:#f0c9d0,Yellow:#f3e3a0,Silver:#e3e4e6')]),
  device(202, 'iPad mini', APPLE_PAD, [
    v('5', [64,256], 3500, 1200, 'Space Gray:#5c5c61,Silver:#e3e4e6,Gold:#e8cfae'),
    v('6', [64,256], 6000, 1500, 'Space Gray:#5c5c61,Pink:#f0c9d0,Purple:#c9bde0,Starlight:#f0ebe3'),
    v('7', [128,256,512], 8500, 1800, 'Space Gray:#5c5c61,Blue:#9bb4d1,Purple:#c9bde0,Starlight:#f0ebe3')]),
  device(203, 'iPad Air', APPLE_PAD, [
    v('4', [64,256], 5500, 1500, 'Space Gray:#5c5c61,Silver:#e3e4e6,Rose Gold:#e8c4b8,Green:#b9d3c0,Sky Blue:#a9c9e8'),
    v('5', [64,256], 7500, 1500, 'Space Gray:#5c5c61,Starlight:#f0ebe3,Pink:#f0c9d0,Purple:#c9bde0,Blue:#9bb4d1'),
    v('M2 11"', [128,256,512,1024], 9500, 1800, IPAD_AIR), v('M2 13"', [128,256,512,1024], 12500, 1800, IPAD_AIR),
    v('M3 11"', [128,256,512,1024], 11500, 1800, IPAD_AIR), v('M3 13"', [128,256,512,1024], 14500, 1800, IPAD_AIR)]),
  device(204, 'iPad Pro', APPLE_PAD, [
    v('M4 11"', [256,512,1024,2048], 17000, 3500, 'Silver:#e3e4e6,Space Black:#2b2b2d'),
    v('M4 13"', [256,512,1024,2048], 22000, 3500, 'Silver:#e3e4e6,Space Black:#2b2b2d'),
    v('M5 11"', [256,512,1024,2048], 20000, 3500, 'Silver:#e3e4e6,Space Black:#2b2b2d'),
    v('M5 13"', [256,512,1024,2048], 25000, 3500, 'Silver:#e3e4e6,Space Black:#2b2b2d')], true),

  device(301, 'Galaxy S26', SAMSUNG, [
    v('Base', [256,512], 15000, 1800, 'Black:#1c1c1e,Cobalt Violet:#6f5fb5,Sky Blue:#a9c9e8,White:#f2f2f2', ' ', [['Memory', '12GB RAM'], ['Battery', '4,300 mAh']]),
    vp([256,512], 18000, 1800, 'Black:#1c1c1e,Cobalt Violet:#6f5fb5,Sky Blue:#a9c9e8,White:#f2f2f2', [['Memory', '12GB RAM'], ['Battery', '4,900 mAh']]),
    v('Ultra', [256,512,1024], 24000, 2500, 'Black:#1c1c1e,Cobalt Violet:#6f5fb5,Sky Blue:#a9c9e8,White:#f2f2f2', ' ', [['Memory', '12GB RAM (16GB RAM on the 1TB model)'], ['Battery', '5,000 mAh']])], false, { family: 'S', type: 'smartphone' }),
  device(302, 'Galaxy S25', SAMSUNG, [
    v('Base', [128,256,512], 11000, 1500, 'Navy:#2c3548,Icy Blue:#b7d0e0,Mint:#b9dcc9,Silver Shadow:#cfd2d6'),
    vp([256,512], 14000, 1500, 'Navy:#2c3548,Icy Blue:#b7d0e0,Mint:#b9dcc9,Silver Shadow:#cfd2d6'),
    v('Ultra', [256,512,1024], 19000, 2200, 'Titanium Black:#2b2b2d,Titanium Gray:#7c7f84,Titanium Whitesilver:#e6e6e3,Titanium Silverblue:#9fb1c4')]),
  device(303, 'Galaxy S24', SAMSUNG, [
    v('Base', [128,256,512], 8500, 1200, 'Onyx Black:#1c1c1e,Marble Gray:#a5a8ad,Cobalt Violet:#6f5fb5,Amber Yellow:#e7c35a'),
    vp([256,512], 11000, 1200, 'Onyx Black:#1c1c1e,Marble Gray:#a5a8ad,Cobalt Violet:#6f5fb5,Amber Yellow:#e7c35a'),
    v('Ultra', [256,512,1024], 15500, 2000, 'Titanium Black:#2b2b2d,Titanium Gray:#7c7f84,Titanium Violet:#a79bbd,Titanium Yellow:#e6d28f')]),
  device(304, 'Galaxy S23', SAMSUNG, [
    v('Base', [128,256,512], 6500, 1000, 'Phantom Black:#1c1c1e,Cream:#efe6d2,Green:#7f9a85,Lavender:#cbb9e0'),
    vp([256,512], 8500, 1000, 'Phantom Black:#1c1c1e,Cream:#efe6d2,Green:#7f9a85,Lavender:#cbb9e0'),
    v('Ultra', [256,512,1024], 11500, 1500, 'Phantom Black:#1c1c1e,Cream:#efe6d2,Green:#7f9a85,Lavender:#cbb9e0')]),
  device(305, 'Galaxy S22', SAMSUNG, [
    v('Base', [128,256], 4500, 800, 'Phantom Black:#1c1c1e,Phantom White:#f2f2f2,Green:#7f9a85,Pink Gold:#e3b9a6'),
    vp([128,256], 5500, 800, 'Phantom Black:#1c1c1e,Phantom White:#f2f2f2,Green:#7f9a85,Pink Gold:#e3b9a6'),
    v('Ultra', [128,256,512,1024], 8000, 1200, SGS_Z)]),
  device(306, 'Galaxy S21', SAMSUNG, [
    v('Base', [128,256], 3500, 700, 'Phantom Gray:#6e6e73,Phantom White:#f2f2f2,Phantom Violet:#a79bbd,Phantom Pink:#e6b5c0'),
    vp([128,256], 4500, 700, 'Phantom Silver:#d8d8dc,Phantom Black:#1c1c1e,Phantom Violet:#a79bbd'),
    v('Ultra', [128,256,512], 6000, 1000, 'Phantom Black:#1c1c1e,Phantom Silver:#d8d8dc')]),
  /* ----- Samsung ----- (specs below come from Samsung's published pages; confirm before listing) */
  device(310, 'Galaxy Z Fold', SAMSUNG, [
    v('5', [256,512,1024], 15000, 2000, 'Phantom Black:#1c1c1e,Icy Blue:#b7d0e0,Cream:#efe6d2', ''),
    v('6', [256,512,1024], 20000, 2200, 'Silver Shadow:#cfd2d6,Pink:#e9b8c4,Navy:#2c3548', ''),
    v('7', [256,512,1024], 26000, 2500, 'Blue Shadow:#3d4f78,Silver Shadow:#cfd2d6,Jet Black:#1c1c1e,Mint:#b9dcc9', ''),
    v('8', [256,512,1024], 28000, 2600, 'Graphite:#4a4a4c,Cream:#efe6d2,Lavender:#cbb9e0,Pistachio:#b8d8b0', '', [['Battery', '4,800 mAh'], ['Main camera', '50MP wide']]),
    v('8 Ultra', [256,512,1024], 34000, 3000, 'Graphite:#4a4a4c,Cream:#efe6d2,Violet Shadow:#6f5fb5,Green Shadow:#4f7a62', '', [['Battery', '5,000 mAh'], ['Main camera', '200MP wide + 10MP telephoto (3x optical)']])], false, { family: 'Z', type: 'smartphone' }),
  device(307, 'Galaxy Z Flip', SAMSUNG, [
    v('5', [256,512], 8500, 1300, 'Mint:#b9dcc9,Graphite:#4a4a4c,Cream:#efe6d2,Lavender:#cbb9e0', ''),
    v('6', [256,512], 11000, 1400, 'Silver Shadow:#cfd2d6,Blue:#8fb2e0,Mint:#b9dcc9,Yellow:#f0dc7a', ''),
    v('7', [256,512], 14000, 1500, 'Blue Shadow:#3d4f78,Jet Black:#1c1c1e,Coral Red:#e2574c,Mint:#b9dcc9', ''),
    v('8', [256,512], 17000, 1700, 'Graphite:#4a4a4c,Cream:#efe6d2,Pink:#f0c9d0,Mint:#b9dcc9', '', [['Battery', '4,300 mAh'], ['Cameras', '50MP wide, 12MP ultra wide, 10MP selfie']])], false, { family: 'Z', type: 'smartphone' }),
  device(309, 'Galaxy A', SAMSUNG, [
    v('15', [128,256], 2500, 500, 'Blue Black:#2a2f3a,Blue:#5a79b5,Light Blue:#a9c9e8,Yellow:#f0dc7a', ''),
    v('35', [128,256], 4500, 700, 'Awesome Iceblue:#cfe3f3,Awesome Lilac:#cbb9e0,Awesome Navy:#2c3548,Awesome Lemon:#f0e68c', ''),
    v('55', [128,256], 6000, 800, 'Awesome Iceblue:#cfe3f3,Awesome Lilac:#cbb9e0,Awesome Navy:#2c3548,Awesome Lemon:#f0e68c', '')]),
  /* ----- Samsung tablets and wearables (sample models: confirm models, sizes and colours against your stock) ----- */
  device(311, 'Galaxy Tab S10', SAMSUNG, [
    vp([256,512], 12000, 2000, 'Moonstone Gray:#6d7076,Platinum Silver:#d9dbde'),
    v('Ultra', [256,512,1024], 17000, 2500, 'Moonstone Gray:#6d7076,Platinum Silver:#d9dbde')], false, { family: 'Tab', type: 'tablet' }),
  device(312, 'Galaxy Tab S9', SAMSUNG, [
    v('Base', [128,256], 9000, 1500, 'Graphite:#4a4c50,Beige:#d8cdb9'),
    vp([256,512], 12000, 1800, 'Graphite:#4a4c50,Beige:#d8cdb9'),
    v('Ultra', [256,512,1024], 15000, 2200, 'Graphite:#4a4c50,Beige:#d8cdb9')], false, { family: 'Tab', type: 'tablet' }),
  device(313, 'Galaxy Watch7', SAMSUNG, [
    w('40mm', ['Bluetooth', 'LTE'], 4500, 800, 'Green:#7a9a86,Cream:#e9e0cf,Silver:#cfd2d6'),
    w('44mm', ['Bluetooth', 'LTE'], 5000, 800, 'Green:#7a9a86,Silver:#cfd2d6')], true, { family: 'Watch', type: 'wearable', optionLabel: 'Connectivity' }),
  device(314, 'Galaxy Watch Ultra', SAMSUNG, [
    w('Base', ['LTE'], 11000, 0, 'Titanium Silver:#cfd2d6,Titanium Gray:#7c7f84,Titanium White:#ecebe6')], true, { family: 'Watch', type: 'wearable', optionLabel: 'Connectivity' }),
  device(315, 'Galaxy Buds3', SAMSUNG, [
    w('Base', ['Standard'], 2800, 0, 'Silver:#cfd2d6,White:#f2f2f2'),
    w('Pro', ['Standard'], 3900, 0, 'Silver:#cfd2d6,White:#f2f2f2')], true, { family: 'Buds', type: 'wearable', optionLabel: '' })
];

/* Family / type for the Samsung filters. Apple devices get their type automatically. */
const SAMSUNG_FAMILY = { 301: 'S', 302: 'S', 303: 'S', 304: 'S', 305: 'S', 306: 'S', 309: 'A' };
DEVICES.forEach((d) => {
  if (!d.type) d.type = d.path[2] === 'iPads' ? 'tablet' : 'smartphone';
  if (d.path[1] === 'Samsung' && !d.family) d.family = SAMSUNG_FAMILY[d.id] || 'S';
  if (d.path[1] === 'Apple') d.family = d.type === 'smartphone' ? 'iPhone' : d.name;   // iPhone, iPad, iPad mini, iPad Air, iPad Pro
  d.brand = d.path[1];
  if (d.type === 'wearable') d.newOnly = true;
});

/* fits: which brands an accessory suits (used by the Samsung page) */
const ACCESSORIES = [
  { id: 401, name: '20W Fast Charger',         path: ['Accessories'], price: 249, inStock: true, fits: ['Samsung', 'Apple'], type: 'accessory' },
  { id: 402, name: 'USB-C Charging Cable 1m',  path: ['Accessories'], price: 129, inStock: true, fits: ['Samsung', 'Apple'], type: 'accessory' },
  { id: 403, name: 'Tempered Glass Protector', path: ['Accessories'], price: 99,  inStock: true, fits: ['Samsung', 'Apple'], type: 'accessory' },
  { id: 404, name: 'Wireless (Qi) Charger',    path: ['Accessories'], price: 299, inStock: true, fits: ['Samsung', 'Apple'], type: 'accessory' }
];

const PRODUCTS = [...SNEAKERS, ...DEVICES, ...ACCESSORIES];

/* Which homepage rows an item appears in. SAMPLE curation: set these to your real best sellers, new stock, etc. */
const TAGS = {
  1: ['bestseller', 'featured'], 2: ['trending'], 3: ['new', 'featured'], 4: ['bestseller', 'trending'], 5: ['bestseller'],
  8: ['essential'], 10: ['essential'], 12: ['new'], 13: ['featured', 'new'], 14: ['trending', 'featured'], 15: ['bestseller', 'essential'],
  17: ['essential'], 20: ['bestseller', 'essential'], 22: ['essential'], 23: ['essential'], 24: ['essential'], 26: ['new'], 27: ['new', 'trending'],
  28: ['bestseller'], 29: ['trending', 'new'], 30: ['featured'], 33: ['essential'], 34: ['essential'],
  109: ['featured', 'trending'], 108: ['bestseller'], 110: ['new'], 301: ['featured', 'new', 'trending'], 302: ['bestseller'], 310: ['featured', 'new'],
  307: ['new'], 311: ['new'], 401: ['bestseller'], 402: ['bestseller'],
  107: ['bestseller'], 203: ['featured'], 204: ['new'], 202: ['trending']
};
PRODUCTS.forEach((p) => { p.tags = TAGS[p.id] || []; });