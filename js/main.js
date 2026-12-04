/* NEXORA — shared code for every page:
   helpers, wishlist/cart state, drawer, sign-in modal, header (announcement, Shop menu,
   search, scroll states), page progress and footer. Page scripts use window.NEXORA.ui. */
(() => {
  const { CONFIG, CATEGORIES, PRODUCTS, COLLECTIONS, SLIDES, art } = window.NEXORA;
  // Category photos (the same ones used in the homepage slideshow)
  const CATEGORY_PHOTO = Object.fromEntries(SLIDES.filter((s) => s.photo).map((s) => [s.cat, s]));

  /* ===================== Helpers ===================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    smartphones: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
    laptops: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>',
    headphones: '<svg viewBox="0 0 24 24"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>',
    smartwatches: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/></svg>',
    tablets: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 17.5h2"/></svg>',
    accessories: '<svg viewBox="0 0 24 24"><path d="M9 2v4M15 2v4"/><rect x="7" y="6" width="10" height="7" rx="2"/><path d="M12 13v3a3 3 0 0 1-3 3H7"/></svg>',
  };
  const HEART = '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" stroke-linejoin="round"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2200);
  }

  // One rAF-throttled scroll loop that every page can hook into
  const scrollFns = [];
  let ticking = false;
  const runScroll = () => { scrollFns.forEach((fn) => fn()); ticking = false; };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }, { passive: true });
  window.addEventListener("resize", runScroll);
  const onScroll = (fn) => { scrollFns.push(fn); fn(); };

  /* ===================== Shared state: wishlist + cart ===================== */
  const store = (() => {
    const data = { wishlist: [], cart: {}, custom: {} };
    try { Object.assign(data, JSON.parse(localStorage.getItem(CONFIG.storageKey)) || {}); } catch (_) { /* storage unavailable */ }
    Object.assign(byId, data.custom); // custom PCs from the builder behave like normal products
    const listeners = new Set();
    const save = () => {
      try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(data)); } catch (_) { /* ignore */ }
      listeners.forEach((fn) => fn());
    };
    return {
      subscribe: (fn) => listeners.add(fn),
      isWished: (id) => data.wishlist.includes(id),
      toggleWish(id) {
        const on = !this.isWished(id);
        data.wishlist = on ? [...data.wishlist, id] : data.wishlist.filter((x) => x !== id);
        save();
        return on;
      },
      wishlist: () => data.wishlist.filter((id) => byId[id]),
      add(id, qty = 1) { data.cart[id] = (data.cart[id] || 0) + qty; save(); },
      registerProduct(p) { byId[p.id] = p; data.custom[p.id] = p; },
      setQty(id, qty) { if (qty <= 0) delete data.cart[id]; else data.cart[id] = qty; save(); },
      qty: (id) => data.cart[id] || 0,
      cart: () => Object.entries(data.cart).filter(([id]) => byId[id]),
      cartCount: () => Object.values(data.cart).reduce((a, b) => a + b, 0),
    };
  })();

  function syncCounts() {
    const w = store.wishlist().length, c = store.cartCount();
    const wb = $("#wishlistCount"), cb = $("#cartCount");
    wb.textContent = w; wb.hidden = !w;
    cb.textContent = c; cb.hidden = !c;
    $$("[data-wish]").forEach((b) => {
      const on = store.isWished(b.dataset.wish);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  store.subscribe(syncCounts);

  // Product card used by The Edit (home) and the Explore Catalog page
  // Product card: photo (or drawing), rating first, then name and prices.
  // The "+ Add" pill expands whenever the card is hovered.
  const productImage = (p, alt = false) => (p.photo
    ? `<img class="card__photo${alt ? " card__photo--alt" : ""}" src="${p.photo}" alt="${alt ? "" : esc(p.name)}" loading="lazy" />`
    : art(p.img));
  const cardHTML = (p) => `
    <article class="card ${p.photo ? "card--photo" : ""}">
      <div class="card__media" data-product="${p.id}">
        <button class="heart" data-wish="${p.id}" aria-label="Add ${esc(p.name)} to wishlist">${HEART}</button>
        <span class="card__img card__img--main">${productImage(p)}</span>
        <span class="card__img card__img--alt">${productImage(p, true)}</span>
      </div>
      <div class="card__body">
        <p class="card__rating">${STAR}<b>${p.rating}</b> (${p.reviews})</p>
        <h3 class="card__name" data-product="${p.id}">${esc(p.name)}</h3>
        <div class="card__prices"><span class="price">${rupees(p.price)}</span><span class="mrp">${rupees(p.mrp)}</span></div>
        <button class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart"><span class="add__plus">+</span><span class="add__label">Add</span></button>
      </div>
    </article>`;

  /* ===================== Drawer: catalog / product / wishlist / cart / account ===================== */
  const drawer = { el: $("#drawer"), body: $("#drawerBody"), title: $("#drawerTitle"), view: null, lastFocus: null };
  let catalogHook = null; // the catalog page can take over category/brand/search requests

  function lockScroll(lock) { document.body.style.overflow = lock ? "hidden" : ""; }

  function openDrawer(title, html, view) {
    drawer.title.textContent = title;
    drawer.body.innerHTML = html;
    drawer.view = view;
    if (!drawer.el.classList.contains("is-open")) {
      drawer.lastFocus = document.activeElement;
      drawer.el.classList.add("is-open");
      drawer.el.setAttribute("aria-hidden", "false");
      lockScroll(true);
      setTimeout(() => $(".drawer__close", drawer.el).focus({ preventScroll: true }), 50);
    }
    drawer.body.scrollTop = 0;
    syncCounts();
  }
  function closeDrawer() {
    drawer.el.classList.remove("is-open");
    drawer.el.setAttribute("aria-hidden", "true");
    lockScroll(false);
    drawer.view = null;
    drawer.lastFocus?.focus?.({ preventScroll: true });
  }
  $$("[data-close]", drawer.el).forEach((b) => b.addEventListener("click", closeDrawer));
  store.subscribe(() => { if (drawer.view === "cart") openCart(); else if (drawer.view === "wishlist") openWishlist(); });

  const rowHTML = (p, actions) => `
    <div class="row">
      <div class="row__img" data-product="${p.id}">${productImage(p)}</div>
      <div>
        <p class="row__name" data-product="${p.id}">${esc(p.name)}</p>
        <p class="row__meta">${rupees(p.price)} · ${p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</p>
      </div>
      <div class="row__actions">${actions}</div>
    </div>`;

  // filter = { cat, brand, query, collection }
  function openCatalog(filter = {}) {
    if (catalogHook && !filter.collection) return catalogHook(filter);
    // Category, brand and search links open the Explore Catalog page with that filter applied
    if (!filter.collection && (filter.cat || filter.brand || filter.query)) {
      const qs = new URLSearchParams();
      if (filter.cat) qs.set("cat", filter.cat);
      if (filter.brand) qs.set("brand", filter.brand);
      if (filter.query) qs.set("q", filter.query);
      location.href = `catalog.html?${qs}`;
      return;
    }
    let items = PRODUCTS;
    let title = "All devices";
    if (filter.collection) { items = COLLECTIONS[filter.collection].items.map((id) => byId[id]); title = COLLECTIONS[filter.collection].name; }
    if (filter.cat) { items = items.filter((p) => p.cat === filter.cat); title = catById[filter.cat]?.name || title; }
    if (filter.brand) { items = items.filter((p) => p.brand === filter.brand); title = filter.cat ? `${filter.brand} ${title}` : filter.brand; }
    if (filter.query) {
      const q = filter.query.toLowerCase();
      items = items.filter((p) => `${p.name} ${p.brand} ${p.cat}`.toLowerCase().includes(q));
      title = `Results for “${filter.query}”`;
    }
    const chip = (label, key, val) => {
      const active = filter[key] === val || (!val && !filter[key]);
      return `<button class="chip ${active ? "is-active" : ""}" data-filter='${esc(JSON.stringify({ ...filter, query: undefined, collection: undefined, [key]: val || undefined }))}'>${label}</button>`;
    };
    const html = `
      <div class="drawer__filters">${chip("All", "cat", "")}${CATEGORIES.map((c) => chip(c.name, "cat", c.id)).join("")}</div>
      <div class="drawer__filters">${chip("All brands", "brand", "")}${["Apple", "Samsung", "Sony"].map((b) => chip(b, "brand", b)).join("")}</div>
      ${items.length ? items.map((p) => rowHTML(p, `
        <button class="heart heart--inline" data-wish="${p.id}" aria-label="Toggle wishlist">${HEART}</button>
        <button class="mini" data-add="${p.id}">Add</button>`)).join("") : `<p class="empty">No devices match this filter yet.</p>`}`;
    openDrawer(title, html, "catalog");
  }

  function openProduct(id, priceOverride) {
    const p = byId[id];
    if (!p) return;
    const price = priceOverride || p.price;
    const html = `
      <div class="detail__img">${productImage(p)}</div>
      <p class="detail__brand">${esc(p.brand)} · ${esc(catById[p.cat]?.single || "Display")}</p>
      <h4 class="detail__name">${esc(p.name)}</h4>
      ${p.chip ? `<p class="row__meta" style="margin-top:4px">${esc(p.chip)}</p>` : ""}
      <div class="detail__prices"><span class="price">${rupees(price)}</span><span class="mrp">${rupees(p.mrp)}</span></div>
      <p class="card__rating" style="margin-top:6px">${STAR}<b>${p.rating}</b> (${p.reviews} reviews)</p>
      <p class="detail__stock ${p.stock < 6 ? "is-low" : ""}">${p.stock > 0 ? `In stock · ${p.stock} units` : "Out of stock"}</p>
      <ul class="detail__specs">${p.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <div class="detail__actions">
        <button class="mini" data-add="${p.id}">Add to cart</button>
        <button class="mini mini--ghost" data-wish="${p.id}">♡ Wishlist</button>
      </div>`;
    openDrawer(p.name, html, "product");
  }

  function openWishlist() {
    const ids = store.wishlist();
    const html = ids.length
      ? ids.map((id) => rowHTML(byId[id], `<button class="mini" data-add="${id}">Add</button><button class="mini mini--ghost" data-wish="${id}">Remove</button>`)).join("")
      : `<p class="empty">Your wishlist is empty. Tap a heart on any product to save it here.</p>`;
    openDrawer("Wishlist", html, "wishlist");
  }

  function openCart() {
    const lines = store.cart();
    const total = lines.reduce((s, [id, q]) => s + byId[id].price * q, 0);
    const html = lines.length
      ? lines.map(([id, q]) => rowHTML(byId[id], `<span class="qty"><button data-qty="${id}" data-d="-1" aria-label="Decrease">−</button><span>${q}</span><button data-qty="${id}" data-d="1" aria-label="Increase">+</button></span>`)).join("") +
        `<div class="total"><span>Subtotal</span><span>${rupees(total)}</span></div>
         <p class="row__meta" style="margin-top:6px">Use code ${esc(CONFIG.couponCode)} at checkout for 10% off your first device.</p>`
      : `<p class="empty">Your cart is empty.</p>`;
    openDrawer("Cart", html, "cart");
  }

  /* ===================== Sign in / create account ===================== */
  // Front-end demo auth: the demo user plus accounts created in this browser.
  // Passwords of created accounts are stored as SHA-256 hashes, never in plain text.
  const auth = (() => {
    const read = () => { try { return JSON.parse(localStorage.getItem(CONFIG.authKey)) || {}; } catch (_) { return {}; } };
    const write = (d) => { try { localStorage.setItem(CONFIG.authKey, JSON.stringify(d)); } catch (_) { /* ignore */ } };
    const hash = async (s) => {
      if (!crypto?.subtle) return s;
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    };
    return {
      user: () => read().session || null,
      async signIn(email, password) {
        const d = read();
        const demo = CONFIG.demoUser;
        let user = null;
        if (email.toLowerCase() === demo.email && password === demo.password) user = { name: demo.name, email: demo.email };
        else {
          const acc = (d.accounts || {})[email.toLowerCase()];
          if (acc && acc.hash === (await hash(password))) user = { name: acc.name, email: acc.email };
        }
        if (user) { d.session = user; write(d); }
        return user;
      },
      async signUp(name, email, password) {
        const d = read();
        const key = email.toLowerCase();
        d.accounts = d.accounts || {};
        if (key === CONFIG.demoUser.email || d.accounts[key]) return null;
        d.accounts[key] = { name, email, hash: await hash(password) };
        d.session = { name, email };
        write(d);
        return d.session;
      },
      signOut() { const d = read(); delete d.session; write(d); },
    };
  })();

  // The sign-in form lives on signin.html; other pages link there.
  const authForm = $("#authForm");
  const authEmail = $("#authEmail"), authPass = $("#authPass"), authName = $("#authName");
  const authMsg = $("#authMsg");
  let authMode = "signin";

  function showAuthMsg(text, ok = false) {
    authMsg.textContent = text;
    authMsg.classList.toggle("is-ok", ok);
  }
  function setAuthMode(mode) {
    authMode = mode;
    const up = mode === "signup";
    $("#authCard").classList.toggle("is-signup", up);
    $("#authTitle").textContent = up ? "Create account" : "Welcome back";
    $("#authSub").textContent = up ? "Join Nexora to save your wishlist and cart." : "Sign in to your Nexora account";
    $("#nameField").hidden = !up;
    $("#forgotBtn").hidden = up;
    $("#authSubmitLabel").textContent = up ? "Create account" : "Sign in";
    $("#switchText").textContent = up ? "Already have an account?" : "Don't have an account?";
    $("#switchBtn").textContent = up ? "Sign in" : "Create an account";
    authPass.autocomplete = up ? "new-password" : "current-password";
    showAuthMsg("");
  }
  // Go to the sign-in page, or (when already on it) show the requested mode and focus the form
  function openAuth(mode = "signin") {
    if (!authForm) { location.href = mode === "signup" ? "signin.html?mode=signup" : "signin.html"; return; }
    setAuthMode(mode);
    $("#authSection").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => (mode === "signup" ? authName : authEmail).focus({ preventScroll: true }), 300);
  }

  if (authForm) {
    setAuthMode(new URLSearchParams(location.search).get("mode") === "signup" ? "signup" : "signin");
    $("#switchBtn").addEventListener("click", () => {
      setAuthMode(authMode === "signin" ? "signup" : "signin");
      (authMode === "signup" ? authName : authEmail).focus();
    });
    $("#forgotBtn").addEventListener("click", () => {
      const email = authEmail.value.trim();
      showAuthMsg(email ? `If ${email} has an account, a reset link is on its way.` : "Enter your email address first, then tap Forgot password.", !!email);
    });
    authForm.addEventListener("submit", onAuthSubmit);
  }

  async function onAuthSubmit(e) {
    e.preventDefault();
    const email = authEmail.value.trim(), pass = authPass.value, name = authName.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    authEmail.classList.toggle("is-invalid", !emailOk);
    authPass.classList.toggle("is-invalid", !pass);
    authName.classList.toggle("is-invalid", authMode === "signup" && !name);
    if (!emailOk) return showAuthMsg("Enter a valid email address.");
    if (!pass) return showAuthMsg("Enter your password.");
    let user;
    if (authMode === "signup") {
      if (!name) return showAuthMsg("Enter your full name.");
      if (pass.length < 8) return showAuthMsg("Use at least 8 characters for your password.");
      user = await auth.signUp(name, email, pass);
      if (!user) return showAuthMsg("An account with this email already exists. Sign in instead.");
    } else {
      user = await auth.signIn(email, pass);
      if (!user) { authPass.classList.add("is-invalid"); return showAuthMsg("Incorrect email or password."); }
    }
    renderUser();
    authForm.reset();
    showAuthMsg(`Welcome${authMode === "signup" ? "" : " back"}, ${user.name.split(" ")[0]}! Taking you to the store…`, true);
    toast(`Signed in as ${user.name}`);
    setTimeout(() => { location.href = "index.html"; }, 1400);
  }

  function renderUser() {
    const u = auth.user();
    const btn = $("#signinBtn");
    btn.classList.toggle("is-user", !!u);
    btn.innerHTML = u ? `<span class="btn-signin__avatar">${esc(u.name[0])}</span>${esc(u.name.split(" ")[0])}` : "Sign in";
    btn.setAttribute("aria-label", u ? `Account: ${u.name}` : "Sign in");
  }
  function openAccount() {
    const u = auth.user();
    openDrawer("Your account", `
      <p class="detail__brand" style="margin-top:0">Signed in</p>
      <h4 class="detail__name">${esc(u.name)}</h4>
      <p class="row__meta">${esc(u.email)}</p>
      <div class="detail__actions">
        <button class="mini" data-action="wishlist">Wishlist (${store.wishlist().length})</button>
        <button class="mini" data-action="cart">Cart (${store.cartCount()})</button>
        <button class="mini mini--ghost" id="signOutBtn">Sign out</button>
      </div>`, "account");
    $("#signOutBtn").addEventListener("click", () => { auth.signOut(); renderUser(); closeDrawer(); toast("Signed out"); });
  }
  renderUser();

  /* ===================== Delegated actions (shared by every entry point) ===================== */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-wish],[data-add],[data-product],[data-filter],[data-qty],[data-action],[data-cat],[data-brand]");
    if (!t) return;
    const d = t.dataset;
    if (d.wish) {
      e.preventDefault(); e.stopPropagation();
      toast(store.toggleWish(d.wish) ? "Saved to wishlist" : "Removed from wishlist");
    } else if (d.add) {
      e.preventDefault(); e.stopPropagation();
      store.add(d.add);
      toast(`${byId[d.add].name} added to cart`);
      t.classList.add("is-added");
      setTimeout(() => t.classList.remove("is-added"), 900);
    } else if (d.qty) {
      store.setQty(d.qty, store.qty(d.qty) + Number(d.d));
    } else if (d.product) {
      e.preventDefault();
      // Products open their own full page (custom PCs have no page, so they keep the drawer)
      if (byId[d.product]?.cat === "custom") openProduct(d.product);
      else location.href = `product.html?id=${encodeURIComponent(d.product)}${d.price ? `&price=${d.price}` : ""}`;
    } else if (d.filter) {
      openCatalog(JSON.parse(d.filter));
    } else if (d.cat) {
      e.preventDefault();
      setMenu(false);
      openCatalog({ cat: d.cat });
    } else if (d.brand) {
      openCatalog({ brand: d.brand });
    } else if (d.action) {
      e.preventDefault();
      const a = d.action;
      if (a === "cart") openCart();
      else if (a === "wishlist") location.href = "wishlist.html";
      else if (a === "signin" || a === "profile") auth.user() ? openAccount() : openAuth("signin");
      else if (a === "signup") auth.user() ? openAccount() : openAuth("signup");
    }
  });
  // The header heart opens the Wishlist page
  $("#wishlistBtn").addEventListener("click", () => { location.href = "wishlist.html"; });
  $("#cartBtn").addEventListener("click", openCart);

  /* ===================== Header ===================== */
  const header = $(".site-header");
  const setHeaderHeight = () => document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  setHeaderHeight();
  window.addEventListener("resize", setHeaderHeight);
  window.addEventListener("load", setHeaderHeight);

  // Announcement: shown on every visit, can be closed
  $("#announcementClose").addEventListener("click", () => {
    $("#announcement").hidden = true;
    setHeaderHeight();
    window.dispatchEvent(new Event("resize"));
  });

  // Shop menu
  const shopItem = $(".nav__item--shop");
  const shopBtn = $("#shopBtn");
  const menu = $("#shopMenu");
  const desktop = window.matchMedia("(min-width: 861px)");
  const catList = $("#catList");
  catList.innerHTML = CATEGORIES.map((c, i) => `
    <li class="cat" data-index="${i}" tabindex="0" role="menuitem">
      <span class="cat__icon">${ICONS[c.id]}</span>
      <span class="cat__text"><strong>${c.name}</strong><small>${c.desc}</small></span>
    </li>`).join("");
  const cats = $$(".cat", catList);
  let previewIndex = -1;

  function showPreview(i) {
    if (i === previewIndex) return;
    previewIndex = i;
    const c = CATEGORIES[i];
    const photo = CATEGORY_PHOTO[c.id];
    $("#previewImg").innerHTML = photo
      ? `<img class="preview__photo preview__photo--${photo.photoCrop || "cover"}" src="${photo.photo}" alt="${esc(c.name)}" />`
      : art(c.img);
    $("#previewNum").textContent = `${pad(i + 1)}/${pad(CATEGORIES.length)}`;
    $("#previewLabel").textContent = c.single;
    $("#previewLink span").textContent = c.link;
    $("#previewLink").dataset.cat = c.id;
    cats.forEach((el, k) => el.classList.toggle("is-active", k === i));
  }
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    shopBtn.setAttribute("aria-expanded", String(open));
  }
  let closeTimer;
  shopItem.addEventListener("mouseenter", () => { if (desktop.matches) { clearTimeout(closeTimer); setMenu(true); } });
  shopItem.addEventListener("mouseleave", () => { if (desktop.matches) closeTimer = setTimeout(() => setMenu(false), 150); });
  shopBtn.addEventListener("click", (e) => { e.stopPropagation(); setMenu(!menu.classList.contains("is-open")); });
  document.addEventListener("click", (e) => { if (!shopItem.contains(e.target)) setMenu(false); });
  cats.forEach((el, i) => {
    el.addEventListener("mouseenter", () => showPreview(i));
    el.addEventListener("focus", () => showPreview(i));
    // Hover/focus previews; clicking a category opens Explore Catalog with it selected
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      showPreview(i);
      setMenu(false);
      openCatalog({ cat: CATEGORIES[i].id });
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { setMenu(false); openCatalog({ cat: CATEGORIES[i].id }); }
      if (e.key === "ArrowDown") { e.preventDefault(); cats[(i + 1) % cats.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); cats[(i - 1 + cats.length) % cats.length].focus(); }
    });
  });
  showPreview(0);

  // Search: "/" focuses, Enter searches
  const searchInput = $("#searchInput");
  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    openCatalog(q ? { query: q } : {});
    searchInput.blur();
  });
  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); searchInput.focus(); }
    if (e.key === "Escape") {
      setMenu(false);
      if (drawer.view) closeDrawer();
      searchInput.blur();
    }
  });

  // Mobile menu
  const nav = $(".nav");
  $("#burger").addEventListener("click", (e) => {
    const open = nav.classList.toggle("is-mobile-open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("is-mobile-open")));

  // Scroll states: black at the very top → white after a slight scroll → hidden while
  // scrolling down → shown again (white) as soon as the visitor scrolls up.
  // Pages with data-theme="light" on the header (sign-in) keep it white from the start.
  let lastY = window.scrollY;
  const alwaysLight = header.dataset.theme === "light";
  const pinned = "pinned" in header.dataset; // sign-in page: header never hides
  onScroll(() => {
    const y = window.scrollY;
    const h = header.offsetHeight;
    header.classList.toggle("is-light", alwaysLight || y > 8);
    const menuOpen = menu.classList.contains("is-open") || nav.classList.contains("is-mobile-open");
    // Sections marked data-keep-header (the pinned brand statement) keep the header on screen
    const keep = $$("[data-keep-header]").some((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= h && r.bottom > window.innerHeight * 0.6;
    });
    if (y <= h || menuOpen || pinned || keep) header.classList.remove("is-hidden");
    else if (y > lastY) header.classList.add("is-hidden");
    else if (y < lastY) header.classList.remove("is-hidden");
    lastY = y;
  });

  // Page-wide reading progress
  const pageBar = $("#pageProgress");
  onScroll(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    pageBar.style.transform = `scaleX(${clamp(max > 0 ? window.scrollY / max : 0)})`;
  });

  /* ===================== Footer ===================== */
  const footerShop = $("#footerShop");
  if (footerShop) footerShop.innerHTML = CATEGORIES.map((c) => `<li><a href="#" data-cat="${c.id}">${c.name}</a></li>`).join("");
  // Back to top: scrolls to the page's data-top target (sign-in section) or the very top
  $("#toTop")?.addEventListener("click", (e) => {
    const target = e.currentTarget.dataset.top && $(e.currentTarget.dataset.top);
    if (target) target.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ===================== Newsletter forms (home + sign-in page) ===================== */
  $$("form[data-newsletter]").forEach((form) => {
    const note = $("[data-note]", form);
    const input = $('input[type="email"]', form);
    const original = note.innerHTML;
    let resetTimer;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearTimeout(resetTimer);
      const email = input.value.trim();
      note.classList.remove("is-ok", "is-err");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = "Please enter a valid email address.";
        note.classList.add("is-err");
        input.focus();
      } else {
        try {
          if (CONFIG.newsletterEndpoint) {
            await fetch(CONFIG.newsletterEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
          }
          note.textContent = "You're on the list. See you in The Drop.";
          note.classList.add("is-ok");
          form.reset();
        } catch (_) {
          note.textContent = "Something went wrong. Please try again.";
          note.classList.add("is-err");
        }
      }
      resetTimer = setTimeout(() => { note.innerHTML = original; note.classList.remove("is-ok", "is-err"); }, 4000);
    });
  });
  // Placeholder links that have no destination yet
  $$('a[href="#"]:not([data-cat]):not([data-action])').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

  syncCounts();

  window.NEXORA.ui = {
    $, $$, pad, clamp, rupees, esc, byId, catById, ICONS, HEART, STAR,
    toast, store, syncCounts, cardHTML, onScroll,
    registerProduct: (p) => store.registerProduct(p),
    openCatalog, openProduct, openCart, openWishlist,
    setCatalogHook: (fn) => { catalogHook = fn; },
    user: () => auth.user(),
  };
})();
