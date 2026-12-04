/* NEXORA — storefront data and configuration.
   Everything the brief did not supply (offer expiry, Trending / Just landed lineups,
   stock, newsletter endpoint) lives in CONFIG / COLLECTIONS so it can be changed in one place. */
(() => {
  const CONFIG = {
    offerExpiry: "2026-12-31T23:59:59+05:30", // first-order offer countdown target
    couponCode: "Nexora 10",
    newsletterEndpoint: null, // set to a URL to POST { email } to it
    autoplayMs: 5000,
    storageKey: "nexora-state-v1",
    authKey: "nexora-auth-v1",
    // Demo account shown in the sign-in modal (front-end only; no backend is connected)
    demoUser: { name: "Arjun Sharma", email: "arjun@example.com", password: "User@123" },
  };

  const CATEGORIES = [
    { id: "smartphones", name: "Smartphones", single: "Smartphone", img: "phone", desc: "Flagship Cameras, Titanium Frames, All-Day Silicone.", link: "Browse category" },
    { id: "laptops", name: "Laptops", single: "Laptop", img: "laptop", desc: "Workshop Power That Still Fits in a Backpack.", link: "Browse collection" },
    { id: "headphones", name: "Headphones", single: "Headphones", img: "headphones", desc: "Quiet when you want it. Detailed when you need it.", link: "Browse collection" },
    { id: "smartwatches", name: "Smartwatches", single: "Smartwatches", img: "watch", desc: "Health sensor and notification, on your wrist.", link: "Browse collection" },
    { id: "tablets", name: "Tablets", single: "Tablets", img: "tablet", desc: "A sketchbook, a studio, and a second screen.", link: "Browse collection" },
    { id: "accessories", name: "Accessories", single: "Accessories", img: "charger", desc: "Charger cables, and everything in between.", link: "Browse collection" },
  ];

  // Hero slides: btn = Shop button arrow circle, timer = timer / stage accent
  const SLIDES = [
    { cat: "smartphones", photo: "assets/smartphone.png", photoCrop: "phone", l1: "Pocket-sized", l2: "<em>Flagships</em>", desc: "Flagship cameras, Titanium frames, all-day Silicone", btn: "#8b5cf6", timer: "#8b5cf6", ring: "#a78bfa" },
    { cat: "laptops", photo: "assets/laptop.webp", l1: "Silicon that", l2: "<em>things</em> faster", desc: "Workstation power that still fits in a backpack", btn: "#7dd3fc", timer: "#7dd3fc", ring: "#7dd3fc" },
    { cat: "headphones", photo: "assets/headphones.png", photoCrop: "left", l1: "Silence", l2: "<em>engineer</em>", desc: "White when you want it. Detail when you need it.", btn: "#fb923c", timer: "#facc15", ring: "#fdba74" },
    { cat: "smartwatches", photo: "assets/smartwatch.png", l1: "Time,", l2: "<em>Reimagine</em>", desc: "Health sensors and notifications, on your wrist.", btn: "#86efac", timer: "#86efac", ring: "#86efac" },
    { cat: "tablets", photo: "assets/tablet.webp", photoCrop: "tablet", l1: "Canvas meets", l2: "<em>compute</em>", desc: "a sketchbook, a studio and a second screen.", btn: "#f9a8d4", timer: "#f9a8d4", ring: "#f9a8d4" },
    { cat: "accessories", photo: "assets/charger.webp", photoCrop: "rotate", l1: "The <em>details</em> that", l2: "matter", desc: "Charges, cables, and everything in between.", btn: "#86efac", timer: "#22d3ee", ring: "#7dd3fc" },
  ];

  // Catalogue. Products marked (supplied) come from the brief; the rest fill out categories and brands.
  const PRODUCTS = [
    { id: "galaxy-z-fold-6", name: "Samsung Galaxy Z Fold 6", brand: "Samsung", cat: "smartphones", img: "fold", price: 164999, mrp: 179999, rating: 4.7, reviews: 134, stock: 8,
      specs: ["Snapdragon 8 Gen 3 for Galaxy", "7.6-inch foldable Dynamic AMOLED 2X", "12 GB RAM"] },
    { id: "iphone-16", name: "Apple iPhone 16", brand: "Apple", cat: "smartphones", img: "phone", price: 79900, mrp: 89900, rating: 4.7, reviews: 456, stock: 21,
      specs: ["A18 chip", "6.1-inch Super Retina XDR OLED", "128 GB / 256 GB / 512 GB"] },
    { id: "iphone-16-pro-max", name: "iPhone 16 Pro Max", brand: "Apple", cat: "smartphones", img: "phone", price: 134900, mrp: 144900, rating: 4.8, reviews: 612, stock: 12,
      chip: "A18 Pro chip · 6-core CPU · 6-core GPU",
      specs: ["6.9-inch Super Retina XDR OLED", "120 Hz ProMotion", "8 GB RAM"] },
    { id: "macbook-pro-16-m4-max", name: "MacBook Pro 16-inch M4 Max", brand: "Apple", cat: "laptops", img: "laptop", price: 399900, mrp: 419900, rating: 4.9, reviews: 98, stock: 5,
      chip: "Apple M4 Max", badge: "Laptop",
      specs: ["Apple M4 Max", "16.2-inch Liquid Retina XDR", "36 GB unified memory"] },
    { id: "macbook-air-m3", name: "MacBook Air 13-inch M3", brand: "Apple", cat: "laptops", img: "laptop", price: 114900, mrp: 124900, rating: 4.8, reviews: 301, stock: 17,
      specs: ["Apple M3", "13.6-inch Liquid Retina", "16 GB unified memory"] },
    { id: "galaxy-book4-pro", name: "Samsung Galaxy Book4 Pro", brand: "Samsung", cat: "laptops", img: "laptop", price: 131990, mrp: 149990, rating: 4.5, reviews: 76, stock: 9,
      specs: ["Intel Core Ultra 7", "14-inch Dynamic AMOLED 2X", "16 GB RAM"] },
    { id: "ipad-pro-m4", name: "iPad Pro M4, 12.9 inches", brand: "Apple", cat: "tablets", img: "tablet", price: 109900, mrp: 119900, rating: 4.9, reviews: 213, stock: 14,
      chip: "Apple M4", badge: "Tablet",
      specs: ["Apple M4", "12.9-inch Ultra Retina XDR OLED", "256 GB / 512 GB / 1 TB / 2 TB"] },
    { id: "galaxy-tab-s10", name: "Samsung Galaxy Tab S10+", brand: "Samsung", cat: "tablets", img: "tablet", price: 90999, mrp: 99999, rating: 4.6, reviews: 88, stock: 11,
      specs: ["MediaTek Dimensity 9300+", "12.4-inch Dynamic AMOLED 2X", "S Pen included"] },
    { id: "sony-wh1000xm6", name: "Sony WH1000XM6", brand: "Sony", cat: "headphones", img: "headphones", price: 29990, mrp: 34990, rating: 4.8, reviews: 342, stock: 26, badge: "Headphones",
      specs: ["40 mm dynamic drivers HD", "4 Hz–40,000 Hz", "30 hours with ANC on"] },
    { id: "airpods-pro-2", name: "Apple AirPods Pro 2", brand: "Apple", cat: "headphones", img: "earbuds", price: 24900, mrp: 26900, rating: 4.7, reviews: 520, stock: 30,
      specs: ["H2 chip", "Active Noise Cancellation", "USB-C MagSafe case"] },
    { id: "galaxy-buds3-pro", name: "Samsung Galaxy Buds3 Pro", brand: "Samsung", cat: "headphones", img: "earbuds", price: 19999, mrp: 24999, rating: 4.4, reviews: 140, stock: 19,
      specs: ["2-way speakers", "Adaptive ANC", "IP57"] },
    { id: "apple-watch-series-10", name: "Apple Watch Series 10", brand: "Apple", cat: "smartwatches", img: "watch", price: 45900, mrp: 49900, spotlightPrice: 45000, rating: 4.8, reviews: 445, stock: 16,
      specs: ["46 mm LTPO OLED Retina display", "Up to 10 hours of battery", "S10 SiP"] },
    { id: "galaxy-watch-7", name: "Samsung Galaxy Watch7", brand: "Samsung", cat: "smartwatches", img: "watch", price: 29999, mrp: 32999, rating: 4.5, reviews: 97, stock: 13,
      specs: ["44 mm Super AMOLED", "BioActive sensor", "Wear OS"] },
    { id: "sony-bravia-x-65", name: "Sony 65-inch Bravia X", brand: "Sony", cat: "tv", img: "tv", price: 179990, mrp: 219900, rating: 4.7, reviews: 64, stock: 4,
      specs: ["65-inch 4K HDR", "Cognitive Processor XR", "Google TV"] },
    { id: "apple-35w-charger", name: "Apple 35W Dual USB-C Charger", brand: "Apple", cat: "accessories", img: "charger", price: 5800, mrp: 6500, rating: 4.6, reviews: 210, stock: 40,
      specs: ["Two USB-C ports", "35 W total output", "Compact foldable prongs"] },
    { id: "samsung-45w-charger", name: "Samsung 45W Power Adapter", brand: "Samsung", cat: "accessories", img: "charger", price: 3499, mrp: 4499, rating: 4.5, reviews: 180, stock: 35,
      specs: ["Super Fast Charging 2.0", "USB-C", "5 A cable included"] },
    { id: "sony-usb-c-cable", name: "Sony USB-C Braided Cable 2 m", brand: "Sony", cat: "accessories", img: "charger", price: 1490, mrp: 1990, rating: 4.3, reviews: 66, stock: 50,
      specs: ["USB-C to USB-C", "100 W PD", "Braided nylon"] },
    { id: "oneplus-13", name: "OnePlus 13", brand: "OnePlus", cat: "smartphones", img: "phone", price: 69999, mrp: 74999, rating: 4.6, reviews: 288, stock: 18,
      specs: ["Snapdragon 8 Elite", "6.82-inch LTPO AMOLED", "12 GB RAM"] },
    { id: "dell-xps-14", name: "Dell XPS 14", brand: "Dell", cat: "laptops", img: "laptop", price: 189990, mrp: 209990, rating: 4.4, reviews: 72, stock: 7,
      specs: ["Intel Core Ultra 7 155H", "14.5-inch 3.2K OLED", "32 GB RAM"] },
    { id: "bose-qc-ultra", name: "Bose QuietComfort Ultra", brand: "Bose", cat: "headphones", img: "headphones", price: 35900, mrp: 39900, rating: 4.7, reviews: 391, stock: 15,
      specs: ["CustomTune audio", "Immersive Audio", "24 hours of battery"] },
  ];

  PRODUCTS.push(
    { id: "galaxy-s25-plus", name: "Samsung Galaxy S25+", brand: "Samsung", cat: "smartphones", img: "phone", price: 99999, mrp: 109999, rating: 4.6, reviews: 198, stock: 15,
      specs: ["Snapdragon 8 Elite for Galaxy", "6.7-inch Dynamic AMOLED 2X", "12 GB RAM"] },
    { id: "galaxy-s25-ultra", name: "Samsung Galaxy S25 Ultra", brand: "Samsung", cat: "smartphones", img: "phone", price: 129999, mrp: 139999, rating: 4.8, reviews: 327, stock: 11,
      specs: ["Snapdragon 8 Elite for Galaxy", "6.9-inch Dynamic AMOLED 2X", "200 MP camera, S Pen"] },
    { id: "oneplus-buds-pro-2", name: "OnePlus Buds Pro 2", brand: "OnePlus", cat: "headphones", img: "earbuds", price: 11999, mrp: 13999, rating: 4.5, reviews: 154, stock: 34,
      specs: ["Dynaudio tuning", "Adaptive ANC", "Spatial audio"] },
    { id: "sony-wf-1000xm5", name: "Sony WF-1000XM5", brand: "Sony", cat: "headphones", img: "earbuds", price: 24990, mrp: 29990, rating: 4.7, reviews: 266, stock: 20,
      specs: ["Integrated Processor V2", "Industry-leading ANC", "24 hours with case"] },
  );

  // Product photographs supplied by the team (others use the drawn illustrations)
  const PRODUCT_PHOTOS = {
    "galaxy-s25-plus": "assets/products/galaxy-s25-plus.jpg",
    "galaxy-s25-ultra": "assets/products/galaxy-s25-ultra.jpg",
    "oneplus-13": "assets/products/oneplus-13.jpg",
    "iphone-16-pro-max": "assets/products/iphone-16-pro-max.jpg",
    "ipad-pro-m4": "assets/products/ipad-pro.jpg",
    "macbook-pro-16-m4-max": "assets/products/macbook-pro.jpg",
    "dell-xps-14": "assets/products/dell-xps-14.jpg",
    "bose-qc-ultra": "assets/products/bose-qc.jpg",
    "galaxy-tab-s10": "assets/products/galaxy-tab-s10.jpg",
    "oneplus-buds-pro-2": "assets/products/oneplus-buds-pro-2.jpg",
    "sony-wf-1000xm5": "assets/products/sony-wf-1000xm5.jpg",
    "apple-watch-series-10": "assets/smartwatch.png",
    "sony-wh1000xm6": "assets/headphones.png",
  };
  PRODUCTS.forEach((p) => { if (PRODUCT_PHOTOS[p.id]) p.photo = PRODUCT_PHOTOS[p.id]; });

  // Explore Catalog page: the 9 products it lists, with the date each was added (for "Newest first")
  // Explore Catalog lists these six phones for every category (as on the reference site), newest first
  const CATALOG = [
    { id: "galaxy-z-fold-6", added: "2026-12-01" },
    { id: "iphone-16", added: "2026-11-28" },
    { id: "galaxy-s25-plus", added: "2026-11-25" },
    { id: "oneplus-13", added: "2026-11-20" },
    { id: "galaxy-s25-ultra", added: "2026-11-15" },
    { id: "iphone-16-pro-max", added: "2026-11-10" },
  ];
  const CATALOG_BRANDS = ["Apple", "Bose", "Dell", "OnePlus", "Samsung", "Sony"];

  // The Edit tabs. Editor's picks is supplied; the other two are placeholders to configure.
  const COLLECTIONS = {
    editors: { name: "Editor's picks", items: ["galaxy-z-fold-6", "iphone-16", "ipad-pro-m4", "apple-watch-series-10"] },
    trending: { name: "Trending", items: ["sony-wh1000xm6", "iphone-16-pro-max", "airpods-pro-2", "galaxy-watch-7"] },
    landed: { name: "Just landed", items: ["macbook-pro-16-m4-max", "galaxy-tab-s10", "galaxy-buds3-pro", "sony-bravia-x-65"] },
  };

  const SPOTLIGHT = ["iphone-16-pro-max", "macbook-pro-16-m4-max", "ipad-pro-m4", "sony-bravia-x-65", "sony-wh1000xm6", "apple-watch-series-10"];

  const TESTIMONIALS = [
    { name: "Priya Mehta", quote: "Ordered the XM XM6 at 11 pm, it was on my desk before lunch the next day. Seal intact, serial match.", by: "Priya Mehta bought Sony WH-1000 XM6." },
    { name: "Arjun Sharma", quote: "I asked support whether the M4 Max was overkill for Lightroom. They talked me down to the Pro and saved me 40,000.", by: "Arjun Sharma bought MacBook Pro M4." },
    { name: "Rahul Verma", quote: "My watch strap arrived scratched, replacement shipped the same afternoon. I didn't even have to send a photo twice.", by: "Rahul Verma bought Apple Series Watch 10." },
  ];

  /* ---------- Product illustrations (inline SVG, no external assets) ---------- */
  const lg = (id, stops, x2 = 1, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;

  const IMAGES = {
    phone: `<svg viewBox="0 0 200 200"><defs>${lg("pf", [[0, "#55556a"], [0.5, "#24242e"], [1, "#0d0d12"]])}${lg("ps", [[0, "#a78bfa"], [0.55, "#5b21b6"], [1, "#1e1b4b"]])}</defs>
      <rect x="60" y="8" width="80" height="184" rx="18" fill="url(#pf)" stroke="#8a8aa0" stroke-width="1.5"/>
      <rect x="66" y="14" width="68" height="172" rx="13" fill="url(#ps)"/>
      <rect x="87" y="21" width="26" height="8" rx="4" fill="#050507"/>
      <circle cx="100" cy="108" r="26" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></svg>`,
    fold: `<svg viewBox="0 0 200 200"><defs>${lg("ff", [[0, "#4b4b5c"], [1, "#121218"]])}${lg("fs", [[0, "#c4b5fd"], [0.5, "#6d28d9"], [1, "#0f172a"]])}</defs>
      <rect x="34" y="14" width="132" height="172" rx="14" fill="url(#ff)" stroke="#8a8aa0" stroke-width="1.5"/>
      <rect x="40" y="20" width="120" height="160" rx="9" fill="url(#fs)"/>
      <line x1="100" y1="20" x2="100" y2="180" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
      <circle cx="142" cy="32" r="3.5" fill="#050507"/></svg>`,
    laptop: `<svg viewBox="0 0 200 200"><defs>${lg("lb", [[0, "#f1f2f5"], [1, "#9fa1ab"]], 0, 1)}${lg("ls", [[0, "#7c3aed"], [0.6, "#1e1b4b"], [1, "#0b1020"]])}</defs>
      <rect x="30" y="40" width="140" height="94" rx="8" fill="#26262e" stroke="#c9cad1" stroke-width="2"/>
      <rect x="37" y="47" width="126" height="80" rx="3" fill="url(#ls)"/>
      <rect x="93" y="47" width="14" height="5" rx="2.5" fill="#0a0a0d"/>
      <path d="M12 136h176l-9 14H21z" fill="url(#lb)"/>
      <rect x="85" y="136" width="30" height="4" rx="2" fill="#7d7f89"/></svg>`,
    headphones: `<svg viewBox="0 0 200 200"><defs>${lg("hb", [[0, "#5a5a6a"], [1, "#16161d"]])}</defs>
      <path d="M42 112V94a58 58 0 0 1 116 0v18" fill="none" stroke="#6b6b7d" stroke-width="11" stroke-linecap="round"/>
      <rect x="26" y="100" width="42" height="68" rx="18" fill="url(#hb)" stroke="#8a8aa0" stroke-width="1.5"/>
      <rect x="132" y="100" width="42" height="68" rx="18" fill="url(#hb)" stroke="#8a8aa0" stroke-width="1.5"/>
      <rect x="37" y="113" width="20" height="42" rx="9" fill="#facc15" opacity=".45"/>
      <rect x="143" y="113" width="20" height="42" rx="9" fill="#facc15" opacity=".45"/></svg>`,
    earbuds: `<svg viewBox="0 0 200 200"><defs>${lg("eb", [[0, "#ffffff"], [1, "#c9cad3"]])}</defs>
      <rect x="52" y="96" width="96" height="74" rx="30" fill="url(#eb)"/>
      <line x1="52" y1="120" x2="148" y2="120" stroke="#a5a6b0" stroke-width="1.5"/>
      <path d="M70 40c-14 0-20 12-20 22s8 18 18 18h6v40h12V58c0-10-6-18-16-18z" fill="url(#eb)"/>
      <path d="M130 40c14 0 20 12 20 22s-8 18-18 18h-6v40h-12V58c0-10 6-18 16-18z" fill="url(#eb)"/></svg>`,
    // Apple-style watch, straight-on, white background, black strap, grey case, orange analog honeycomb face
    watch: (() => {
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180, r1 = i % 3 ? 33 : 30, r2 = 37;
        const p = (r) => `${(100 + Math.sin(a) * r).toFixed(1)} ${(100 - Math.cos(a) * r).toFixed(1)}`;
        return `<path d="M${p(r1)}L${p(r2)}" stroke="#fff" stroke-width="${i % 3 ? 1.2 : 2.2}" stroke-linecap="round"/>`;
      }).join("");
      return `<svg viewBox="0 0 200 200"><defs>
        ${lg("wcase", [[0, "#d4d6dc"], [0.45, "#9a9ca5"], [1, "#5d5f68"]])}
        ${lg("wstrap", [[0, "#2a2a2e"], [0.5, "#0d0d0f"], [1, "#1c1c20"]], 1, 0)}
        <radialGradient id="wface" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#f97316"/><stop offset="1" stop-color="#9a3412"/></radialGradient>
        <radialGradient id="wvig" cx="50%" cy="50%" r="60%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
        <pattern id="whex" width="14" height="24" patternUnits="userSpaceOnUse">
          <path d="M7 1c4 1.5 6 3.5 6 7s-2 5.5-6 7c-4-1.5-6-3.5-6-7s2-5.5 6-7z" fill="#fdba74" fill-opacity=".35" stroke="#7c2d12" stroke-opacity=".55" stroke-width="1"/>
          <path d="M0 13c4 1.5 6 3.5 6 7s-2 5.5-6 7c-4-1.5-6-3.5-6-7s2-5.5 6-7zM14 13c4 1.5 6 3.5 6 7s-2 5.5-6 7c-4-1.5-6-3.5-6-7s2-5.5 6-7z" fill="#fed7aa" fill-opacity=".25" stroke="#7c2d12" stroke-opacity=".55" stroke-width="1"/>
        </pattern>
        <clipPath id="wclip"><rect x="61" y="52" width="78" height="96" rx="21"/></clipPath>
      </defs>
      <rect width="200" height="200" fill="#fff"/>
      <path d="M70 0h60l-4 46H74z" fill="url(#wstrap)"/>
      <path d="M74 154h52l4 46H70z" fill="url(#wstrap)"/>
      <rect x="49" y="38" width="102" height="124" rx="31" fill="url(#wcase)"/>
      <rect x="51" y="40" width="98" height="120" rx="29" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>
      <rect x="56" y="46" width="88" height="108" rx="25" fill="#050506"/>
      <g clip-path="url(#wclip)">
        <rect x="61" y="52" width="78" height="96" fill="url(#wface)"/>
        <rect x="61" y="52" width="78" height="96" fill="url(#whex)"/>
        <rect x="61" y="52" width="78" height="96" fill="url(#wvig)"/>
        ${ticks}
        <path d="M100 100L88 84" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M100 100L117 77" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M95 106L110 86" stroke="#fde68a" stroke-width="1" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="3.2" fill="#fff"/><circle cx="100" cy="100" r="1.3" fill="#ea580c"/>
        <path d="M66 58q20-8 40-4" stroke="#fff" stroke-opacity=".18" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>
      <rect x="151" y="76" width="6" height="20" rx="3" fill="url(#wcase)"/>
      <rect x="151" y="102" width="4" height="18" rx="2" fill="#8d8f98"/></svg>`;
    })(),
    tablet: `<svg viewBox="0 0 200 200"><defs>${lg("tb", [[0, "#4a4a5a"], [1, "#121218"]])}${lg("ts", [[0, "#f9a8d4"], [0.5, "#7e22ce"], [1, "#0f172a"]])}</defs>
      <rect x="36" y="12" width="128" height="176" rx="15" fill="url(#tb)" stroke="#8a8aa0" stroke-width="1.5"/>
      <rect x="44" y="20" width="112" height="160" rx="8" fill="url(#ts)"/>
      <path d="M58 146c22-34 42 10 64-22s22-10 24-20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>`,
    charger: `<svg viewBox="0 0 200 200"><defs>${lg("cb", [[0, "#ffffff"], [1, "#b9bac4"]])}</defs>
      <rect x="58" y="26" width="84" height="76" rx="16" fill="url(#cb)"/>
      <rect x="80" y="4" width="11" height="26" rx="3" fill="#c4c5cc"/>
      <rect x="109" y="4" width="11" height="26" rx="3" fill="#c4c5cc"/>
      <path d="M100 102v24c0 24-36 22-36 46v16" fill="none" stroke="#e4e4ea" stroke-width="8" stroke-linecap="round"/>
      <rect x="56" y="178" width="17" height="18" rx="4" fill="#22d3ee"/></svg>`,
    tv: `<svg viewBox="0 0 200 200"><defs>${lg("vs", [[0, "#38bdf8"], [0.5, "#4c1d95"], [1, "#0b0b12"]])}</defs>
      <rect x="8" y="40" width="184" height="108" rx="5" fill="#111116" stroke="#5b5b6b" stroke-width="1.5"/>
      <rect x="13" y="45" width="174" height="98" rx="2" fill="url(#vs)"/>
      <path d="M60 148l-14 22M140 148l14 22" stroke="#5b5b6b" stroke-width="4" stroke-linecap="round"/></svg>`,
  };

  // Each copy of an illustration gets unique gradient ids
  let uid = 0;
  const art = (name) => {
    const n = ++uid;
    return (IMAGES[name] || IMAGES.phone).replace(/id="(\w+)"/g, `id="$1-${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${n})`);
  };

  window.NEXORA = { CONFIG, CATEGORIES, SLIDES, PRODUCTS, COLLECTIONS, SPOTLIGHT, TESTIMONIALS, CATALOG, CATALOG_BRANDS, art };
})();
