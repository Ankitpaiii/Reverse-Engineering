/* NEXORA — Explore Catalog page: sidebar filters (applied together with Apply Filter),
   live search, sort dropdown and the 3-column product grid. */
(() => {
  const { CATEGORIES, CATALOG, CATALOG_BRANDS } = window.NEXORA;
  const { $, $$, byId, esc, cardHTML, syncCounts, setCatalogHook } = window.NEXORA.ui;

  const products = CATALOG.map(({ id, added }) => ({ ...byId[id], added: Date.parse(added) }));
  const TOTAL = products.length;
  const DEFAULTS = { cat: "all", brand: "all", min: null, max: null, rating: 0 };
  const SORTS = {
    newest: (a, b) => b.added - a.added,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    popular: (a, b) => b.reviews - a.reviews,
  };

  let applied = { ...DEFAULTS };
  let query = "";
  let sortKey = "newest";

  const grid = $("#catalogGrid");
  const count = $("#catalogCount");
  const empty = $("#catalogEmpty");
  const form = $("#filterForm");
  const searchEl = $("#catalogSearch");

  /* ---------- Build the radio groups ---------- */
  const radio = (name, value, label, checked) =>
    `<label class="radio"><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""} /><span>${esc(label)}</span></label>`;
  const sortedCats = [...CATEGORIES].sort((a, b) => a.name.localeCompare(b.name));
  $("#filterCats").innerHTML = radio("cat", "all", "All Categories", true) + sortedCats.map((c) => radio("cat", c.id, c.name)).join("");
  $("#filterBrands").innerHTML = radio("brand", "all", "All Brands", true) + CATALOG_BRANDS.map((b) => radio("brand", b, b)).join("");

  /* ---------- Render ---------- */
  function render() {
    const q = query.toLowerCase();
    const list = products
      .filter((p) => applied.cat === "all" || p.cat === applied.cat)
      .filter((p) => applied.brand === "all" || p.brand === applied.brand)
      .filter((p) => applied.min == null || p.price >= applied.min)
      .filter((p) => applied.max == null || p.price <= applied.max)
      .filter((p) => p.rating >= applied.rating)
      .filter((p) => !q || `${p.name} ${p.brand} ${p.cat}`.toLowerCase().includes(q))
      .sort(SORTS[sortKey]);
    grid.innerHTML = list.map((p) => cardHTML(p, { brand: true })).join("");
    empty.hidden = list.length > 0;
    // "of" counts the selected category's products (the whole catalog for All Categories)
    const inCategory = applied.cat === "all" ? TOTAL : products.filter((p) => p.cat === applied.cat).length;
    count.textContent = `Showing ${list.length} of ${inCategory} premium electronics.`;
    syncCounts();
  }

  /* ---------- Filter panel ---------- */
  const num = (el) => (el.value.trim() === "" ? null : Math.max(0, Number(el.value)));
  function readForm() {
    const f = new FormData(form);
    let min = num($("#priceMin")), max = num($("#priceMax"));
    if (min != null && max != null && min > max) { [min, max] = [max, min]; $("#priceMin").value = min; $("#priceMax").value = max; }
    return { cat: f.get("cat") || "all", brand: f.get("brand") || "all", min, max, rating: Number(f.get("rating") || 0) };
  }
  function writeForm(s) {
    form.querySelector(`input[name="cat"][value="${s.cat}"]`).checked = true;
    form.querySelector(`input[name="brand"][value="${s.brand}"]`).checked = true;
    $("#priceMin").value = s.min ?? "";
    $("#priceMax").value = s.max ?? "";
    $$('input[name="rating"]', form).forEach((r) => { r.checked = Number(r.value) === s.rating; r.dataset.was = r.checked ? "1" : ""; });
  }
  // Rating options act like toggles: clicking the selected one again clears it
  const ratings = $$('input[name="rating"]', form);
  ratings.forEach((r) => r.addEventListener("click", () => {
    if (r.dataset.was === "1") r.checked = false;
    ratings.forEach((x) => { x.dataset.was = x.checked ? "1" : ""; });
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    applied = readForm();
    render();
  });
  $("#filterReset").addEventListener("click", () => {
    applied = { ...DEFAULTS };
    writeForm(applied);
    render();
  });

  /* ---------- Search (narrows results as you type) ---------- */
  searchEl.addEventListener("input", () => { query = searchEl.value.trim(); render(); });

  /* ---------- Sort dropdown ---------- */
  const sort = $("#sort"), sortBtn = $("#sortBtn"), sortList = $("#sortList");
  const options = $$("li", sortList);
  const setSortOpen = (open) => { sort.classList.toggle("is-open", open); sortBtn.setAttribute("aria-expanded", String(open)); };
  sortBtn.addEventListener("click", (e) => { e.stopPropagation(); setSortOpen(!sort.classList.contains("is-open")); });
  options.forEach((li) => {
    li.tabIndex = -1;
    li.addEventListener("click", () => {
      sortKey = li.dataset.sort;
      options.forEach((o) => o.setAttribute("aria-selected", String(o === li)));
      $("#sortLabel").textContent = li.textContent;
      setSortOpen(false);
      sortBtn.focus();
      render();
    });
    li.addEventListener("keydown", (e) => {
      const i = options.indexOf(li);
      if (e.key === "ArrowDown") { e.preventDefault(); options[(i + 1) % options.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); options[(i - 1 + options.length) % options.length].focus(); }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); }
    });
  });
  sortBtn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSortOpen(true); options[0].focus(); }
  });
  document.addEventListener("click", (e) => { if (!sort.contains(e.target)) setSortOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setSortOpen(false); });

  /* ---------- Header / footer category, brand and search links filter this page ---------- */
  setCatalogHook((filter) => {
    if (filter.query != null) { query = filter.query; searchEl.value = query; }
    if (filter.cat || filter.brand) {
      applied = { ...DEFAULTS, cat: filter.cat || "all", brand: CATALOG_BRANDS.includes(filter.brand) ? filter.brand : "all" };
      writeForm(applied);
    }
    render();
    window.scrollTo({ top: $(".catalog").offsetTop - 20, behavior: "smooth" });
  });

  // Deep links: catalog.html?cat=laptops&brand=Apple&q=pro
  const params = new URLSearchParams(location.search);
  if (params.get("cat") && CATEGORIES.some((c) => c.id === params.get("cat"))) applied.cat = params.get("cat");
  if (CATALOG_BRANDS.includes(params.get("brand"))) applied.brand = params.get("brand");
  if (params.get("q")) { query = params.get("q"); searchEl.value = query; }
  writeForm(applied);
  render();
})();
