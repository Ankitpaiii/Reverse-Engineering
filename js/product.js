/* NEXORA — Product page (product.html?id=…): breadcrumb, large gallery + buy box,
   Technical specifications / Customer reviews tabs, and "Complete the set" suggestions. */
(() => {
  const { PRODUCTS, CATEGORIES, art } = window.NEXORA;
  const { $, $$, esc, rupees, byId, catById, cardHTML, store, toast, syncCounts, openCart, STAR } = window.NEXORA.ui;

  /* ---------- Detailed specifications (table rows per product) ---------- */
  const DETAILS = {
    "galaxy-z-fold-6": { Processor: "Snapdragon 8 Gen 3 for Galaxy", Display: "7.6-inch foldable Dynamic AMOLED 2X, 120 Hz", Battery: "4,400 mAh, 25 W wired", Camera: "50 MP wide + 12 MP ultra-wide + 10 MP telephoto" },
    "iphone-16": { Processor: "A18 chip, 6-core CPU", Display: "6.1-inch Super Retina XDR OLED", Battery: "Up to 22 hours video playback", Camera: "48 MP Fusion + 12 MP ultra-wide" },
    "iphone-16-pro-max": { Processor: "A18 Pro chip, 6-core CPU, 6-core GPU", Display: "6.9-inch Super Retina XDR OLED, 120 Hz ProMotion", Battery: "Up to 33 hours video playback", Camera: "48 MP Fusion + 48 MP ultra-wide + 12 MP 5× telephoto" },
    "galaxy-s25-plus": { Processor: "Snapdragon 8 Elite for Galaxy", Display: "6.7-inch Dynamic AMOLED 2X, 120 Hz", Battery: "4,900 mAh, 45 W wired", Camera: "50 MP wide + 12 MP ultra-wide + 10 MP telephoto" },
    "galaxy-s25-ultra": { Processor: "Snapdragon 8 Elite for Galaxy", Display: "6.9-inch Dynamic AMOLED 2X, 120 Hz", Battery: "5,000 mAh, 45 W wired", Camera: "200 MP wide + 50 MP ultra-wide + 50 MP 5× + 10 MP 3×" },
    "oneplus-13": { Processor: "Snapdragon 8 Elite", Display: "6.82-inch LTPO AMOLED, 120 Hz", Battery: "6,000 mAh, 100 W wired", Camera: "50 MP Hasselblad triple camera" },
    "macbook-pro-16-m4-max": { Processor: "Apple M4 Max, 16-core CPU, 40-core GPU", Display: "16.2-inch Liquid Retina XDR", Battery: "Up to 21 hours", Memory: "36 GB unified memory, 1 TB SSD" },
    "macbook-air-m3": { Processor: "Apple M3, 8-core CPU", Display: "13.6-inch Liquid Retina", Battery: "Up to 18 hours", Memory: "16 GB unified memory, 512 GB SSD" },
    "galaxy-book4-pro": { Processor: "Intel Core Ultra 7 155H", Display: "14-inch Dynamic AMOLED 2X, 120 Hz", Battery: "Up to 21 hours", Memory: "16 GB LPDDR5X, 512 GB SSD" },
    "dell-xps-14": { Processor: "Intel Core Ultra 7 155H", Display: "14.5-inch 3.2K OLED touch", Battery: "Up to 12 hours", Memory: "32 GB LPDDR5X, 1 TB SSD" },
    "ipad-pro-m4": { Processor: "Apple M4 chip", Display: "12.9-inch Ultra Retina XDR OLED", Battery: "Up to 10 hours web browsing", Camera: "12 MP wide + LiDAR scanner" },
    "galaxy-tab-s10": { Processor: "MediaTek Dimensity 9300+", Display: "12.4-inch Dynamic AMOLED 2X, 120 Hz", Battery: "10,090 mAh, 45 W", Camera: "13 MP + 8 MP ultra-wide" },
  };
  const DEFAULT_ROWS = {
    headphones: (p) => ({ Driver: p.specs[0], "Noise cancelling": p.specs[1], Battery: p.specs[2], Connectivity: "Bluetooth 5.3, USB-C" }),
    smartwatches: (p) => ({ Chip: p.specs[2] || "Dual-core SiP", Display: p.specs[0], Battery: p.specs[1], Sensors: "Heart rate, SpO₂, temperature" }),
    accessories: (p) => ({ Output: p.specs[1], Ports: p.specs[0], Compatibility: "USB-C phones, tablets and laptops", "In the box": p.specs[2] }),
    tv: (p) => ({ Processor: p.specs[1], Display: p.specs[0], Audio: "Acoustic Multi-Audio", "Smart TV": p.specs[2] }),
  };
  const specRows = (p) => DETAILS[p.id] || (DEFAULT_ROWS[p.cat] || ((x) => Object.fromEntries(x.specs.map((s, i) => [`Feature ${i + 1}`, s]))))(p);

  // Sample reviews (demo content; a real store would load these from its backend)
  const REVIEWS = [
    { name: "Karthik R.", stars: 5, text: "Arrived sealed, serial matched on the brand site. Exactly as described." },
    { name: "Meera S.", stars: 4, text: "Great device and fast delivery. Packaging could be a little greener." },
    { name: "Vikram P.", stars: 5, text: "Support helped me pick the right variant. Would buy here again." },
  ];

  /* ---------- Load product ---------- */
  const params = new URLSearchParams(location.search);
  const p = byId[params.get("id")] || PRODUCTS[0];
  const price = Number(params.get("price")) || p.price;
  const cat = catById[p.cat];
  const off = p.mrp > price ? Math.round(((p.mrp - price) / p.mrp) * 100) : 0;
  document.title = `${p.name} — NEXORA`;

  // Breadcrumb: Home › Products › Category › Product
  $("#crumbs").innerHTML = `
    <a href="index.html">Home</a><span aria-hidden="true">›</span>
    <a href="catalog.html">Products</a><span aria-hidden="true">›</span>
    ${cat ? `<a href="catalog.html?cat=${cat.id}">${cat.name}</a><span aria-hidden="true">›</span>` : ""}
    <span aria-current="page">${esc(p.name)}</span>`;

  /* ---------- Gallery + buy box ---------- */
  $("#pdGallery").innerHTML = p.photo ? `<img src="${p.photo}" alt="${esc(p.name)}" />` : art(p.img);
  $("#pdBrand").textContent = p.brand;
  $("#pdName").textContent = p.name;
  $("#pdRating").innerHTML = `${STAR}<b>${p.rating}</b><span>(${p.reviews} reviews)</span>`;
  $("#pdPrice").textContent = rupees(price);
  $("#pdMrp").textContent = p.mrp > price ? rupees(p.mrp) : "";
  $("#pdOff").textContent = off ? `${off}% off` : "";
  $("#pdOff").hidden = !off;
  $("#pdStock").textContent = p.stock > 0 ? `In stock · ${p.stock} units` : "Out of stock";
  $("#pdStock").classList.toggle("is-low", p.stock < 6);
  $("#pdHighlights").innerHTML = p.specs.map((s) => `<li>${esc(s)}</li>`).join("");
  $("#pdWish").dataset.wish = p.id;
  $("#pdAdd").addEventListener("click", () => { store.add(p.id); toast(`${p.name} added to cart`); });
  $("#pdBuy").addEventListener("click", () => { if (!store.qty(p.id)) store.add(p.id); openCart(); });

  /* ---------- Tabs ---------- */
  $("#specTable").innerHTML = Object.entries(specRows(p))
    .map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  $("#reviewList").innerHTML = REVIEWS.map((r) => `
    <li class="review">
      <div class="review__head"><b>${esc(r.name)}</b><span class="review__stars" aria-label="${r.stars} out of 5">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span></div>
      <p>${esc(r.text)}</p>
    </li>`).join("");
  $("#reviewSummary").innerHTML = `${STAR}<b>${p.rating}</b> average from ${p.reviews} reviews`;

  const tabs = $$(".pd-tabs [role=tab]");
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute("aria-selected", String(on));
      $(`#${x.getAttribute("aria-controls")}`).hidden = !on;
    });
  }));

  /* ---------- Complete the set: three other products, same category first ---------- */
  const others = PRODUCTS.filter((x) => x.id !== p.id && x.cat !== "custom");
  const related = [...others.filter((x) => x.cat === p.cat), ...others.filter((x) => x.cat !== p.cat && x.photo)].slice(0, 3);
  $("#relatedGrid").innerHTML = related.map((x) => cardHTML(x)).join("");
  syncCounts();
})();
