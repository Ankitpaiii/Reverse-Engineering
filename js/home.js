/* NEXORA — homepage: hero carousel + snow, brand statement, departments, The Edit,
   Spotlight, first-order offer, customers and The Drop. Uses shared helpers from main.js. */
(() => {
  const { CONFIG, CATEGORIES, SLIDES, PRODUCTS, COLLECTIONS, SPOTLIGHT, TESTIMONIALS, art } = window.NEXORA;
  const { $, $$, pad, clamp, rupees, esc, byId, catById, toast, syncCounts, cardHTML, onScroll } = window.NEXORA.ui;

  /* ===================== Hero: circular product carousel ===================== */
  const hero = $("#hero");
  const stage = $("#stage");
  const stageTilt = $("#stageTilt");
  const ring = $("#ring");
  const heroText = $("#heroText");
  const heroNav = $("#heroNav");
  const N = SLIDES.length;
  const STEP = 360 / N;
  const mod = (n) => ((n % N) + N) % N;
  hero.style.setProperty("--dur", CONFIG.autoplayMs + "ms");

  const panels = SLIDES.map((s, i) => {
    const el = document.createElement("div");
    el.className = "panel";
    el.style.setProperty("--a", i * STEP + "deg");
    // Slides with a photo fill the whole panel; the rest use the drawn illustrations
    if (s.photo) {
      el.classList.add("panel--photo");
      if (s.photoCrop) el.classList.add(`panel--crop-${s.photoCrop}`);
      el.innerHTML = `<img src="${s.photo}" alt="" draggable="false" /><span class="panel__sheen" aria-hidden="true"></span>`;
    } else {
      el.innerHTML = art(catById[s.cat].img);
    }
    ring.appendChild(el);
    return el;
  });
  const navItems = SLIDES.map((s, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" aria-label="Show ${catById[s.cat].name}"><span class="hero__nav-line"></span><span class="hero__nav-num">${pad(i + 1)}</span><span class="hero__nav-name">${catById[s.cat].name}</span></button>`;
    li.firstChild.addEventListener("click", () => goTo(i));
    heroNav.appendChild(li);
    return li;
  });

  let step = 0;          // unbounded so the ring always keeps turning the same way
  let shown = -1;
  let cur = 0, tgt = 0;  // ring rotation in degrees, eased in the render loop
  let autoTimer;
  let dragging = false, moved = false, startX = 0, baseRot = 0;

  function setSlide() {
    const i = mod(step);
    tgt = -step * STEP;
    kick();
    navItems.forEach((el, k) => {
      el.classList.toggle("is-active", k === i);
      const line = el.querySelector(".hero__nav-line");
      line.style.animation = "none"; void line.offsetWidth; line.style.animation = "";
    });
    if (i === shown) return;
    const first = shown === -1;
    shown = i;
    const s = SLIDES[i], c = catById[s.cat];
    hero.style.setProperty("--timer-c", s.timer);
    hero.style.setProperty("--btn-c", s.btn);
    hero.style.setProperty("--ring-c", s.ring);
    panels.forEach((p, k) => p.classList.toggle("is-active", k === i));
    const p = panels[i];
    p.classList.remove("is-sweeping"); void p.offsetWidth; p.classList.add("is-sweeping");
    heroText.classList.toggle("is-switching", !first);
    setTimeout(() => {
      $("#heroLabel").textContent = `${pad(i + 1)} / ${pad(N)} — ${c.name.toUpperCase()}`;
      // Each headline line rises out of the shadow below; the description simply fades in
      $("#heroTitle").innerHTML = [s.l1, s.l2].map((l, k) => `<span class="rise" style="--d:${k * 0.12}s"><span>${l}</span></span>`).join("");
      restartAnim($("#heroDesc"));
      $("#heroDesc").textContent = s.desc;
      $("#heroBtnLabel").textContent = `Shop ${c.name}`;
      $("#heroBtn").dataset.cat = c.id;
      heroText.classList.remove("is-switching");
    }, first ? 0 : 300);
  }
  function restartAnim(el) { el.classList.remove("appear"); void el.offsetWidth; el.classList.add("appear"); }
  function schedule() { clearTimeout(autoTimer); autoTimer = setTimeout(() => { step += 1; setSlide(); schedule(); }, CONFIG.autoplayMs); }
  function goTo(i) {
    let diff = mod(i - step);
    if (diff > N / 2) diff -= N;
    step += diff;
    setSlide();
    schedule();
  }

  // Render loop: eases the rotation and shades panels by their distance from the front.
  // Performance: it only runs while the ring is actually moving, and shading uses a cheap
  // dark overlay (opacity) instead of re-blurring large images every frame.
  const last = panels.map(() => -1);
  let running = false;
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  function frame() {
    if (!dragging) cur += (tgt - cur) * 0.07;
    const settled = !dragging && Math.abs(tgt - cur) < 0.01;
    if (settled) cur = tgt;
    ring.style.setProperty("--rot", cur.toFixed(2) + "deg");
    panels.forEach((el, i) => {
      const ang = ((i * STEP + cur) % 360 + 540) % 360 - 180; // -180..180, 0 = front
      const key = Math.round(ang);
      if (key === last[i]) return;
      last[i] = key;
      const d = Math.abs(ang) / 180;
      // Panels swinging to the left get darker (still visible); the right side stays brighter
      const leftShade = Math.max(0, -Math.sin((ang * Math.PI) / 180)) * 0.3;
      el.style.setProperty("--shade", Math.min(0.65, d * 0.4 + leftShade).toFixed(2));
      el.style.zIndex = String(200 - Math.round(d * 200)); // front panel on top
    });
    if (settled) { running = false; return; }
    requestAnimationFrame(frame);
  }

  // Drag the ring; pointer position also tilts the assembly slightly
  stage.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false; startX = e.clientX; baseRot = cur;
    clearTimeout(autoTimer);
    heroNav.classList.add("is-paused");
  });
  // Pointer tilt is applied at most once per frame (pointermove can fire far more often)
  let tiltPending = null;
  window.addEventListener("pointermove", (e) => {
    if (!tiltPending) {
      requestAnimationFrame(() => {
        const ev = tiltPending; tiltPending = null;
        const r = hero.getBoundingClientRect();
        if (ev.clientY < r.top || ev.clientY > r.bottom) return;
        const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        stageTilt.style.setProperty("--ty", (x * 8).toFixed(1) + "deg");
        stageTilt.style.setProperty("--tx", (-y * 6).toFixed(1) + "deg");
      });
    }
    tiltPending = e;
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 5) return;
    if (!moved) { moved = true; stage.classList.add("is-dragging"); }
    cur = baseRot + dx * 0.3;
    kick();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    heroNav.classList.remove("is-paused");
    if (moved) step = Math.round(-cur / STEP);
    setSlide();
    schedule();
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  hero.addEventListener("pointerleave", () => { stageTilt.style.setProperty("--ty", "0deg"); stageTilt.style.setProperty("--tx", "0deg"); });

  setSlide();
  schedule();
  kick();

  /* ===================== Hero: snow drifting in the top-right corner ===================== */
  const snow = $("#snow");
  const ctx = snow.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flakes = [], sw = 0, sh = 0, heroVisible = true;
  function sizeSnow() {
    const dpr = 1; // snow is tiny dots; full-resolution canvases only cost performance
    sw = snow.clientWidth; sh = snow.clientHeight;
    snow.width = sw * dpr; snow.height = sh * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clamp(sw / 30, 20, 50));
    flakes = Array.from({ length: count }, () => newFlake(true));
  }
  function newFlake(anywhere) {
    return {
      x: sw * (0.45 + Math.random() * 0.6),
      y: anywhere ? Math.random() * sh * 0.65 : -10,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.15 + Math.random() * 0.45,
      vx: -0.1 - Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2,
    };
  }
  function drawSnow(t) {
    if (heroVisible) {
      ctx.clearRect(0, 0, sw, sh);
      const diag = Math.hypot(sw, sh);
      for (const f of flakes) {
        f.y += f.vy; f.x += f.vx + Math.sin(t / 1400 + f.phase) * 0.25;
        // Fade out with distance from the top-right corner
        const a = clamp(1 - Math.hypot(sw - f.x, f.y) / (diag * 0.55)) * 0.9;
        if (a <= 0.02 || f.y > sh * 0.75 || f.x < 0) { Object.assign(f, newFlake(false)); continue; }
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(drawSnow);
  }
  if (!reduceMotion) {
    sizeSnow();
    window.addEventListener("resize", sizeSnow);
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }).observe(hero);
    requestAnimationFrame(drawSnow);
  }

  /* ===================== Brand statement: words darken while reading ===================== */
  // The section is pinned (sticky) while the visitor scrolls through it; scroll progress
  // across the section darkens the words one by one. Line breaks follow the reference.
  const STATEMENT_LINES = [
    "We carry fewer devices than",
    "a marketplace — on",
    "purpose. Everyone is",
    "sourced from the brand,",
    "checked against its serial,",
    "and shipped sealed with the",
    "full warranty. Less scrolling.",
    "More certainty.",
  ];
  const statement = $("#statement");
  const statementSection = $("#statementSection");
  statement.innerHTML = STATEMENT_LINES
    .map((line) => `<span class="statement__line">${line.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ")}</span>`)
    .join("");
  statement.setAttribute("aria-hidden", "false");
  const words = $$(".w", statement);
  // Words darken while the paragraph moves through the viewport (normal scrolling, no pin)
  onScroll(() => {
    const vh = window.innerHeight;
    const r = statement.getBoundingClientRect();
    const p = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.3));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < lit));
  });

  /* ===================== Reveal: content rises from below as it enters ===================== */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); } });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ===================== Departments ===================== */
  // Tiles reuse the hero slideshow photos (falling back to the drawings if a slide has none)
  const slidePhoto = Object.fromEntries(SLIDES.filter((s) => s.photo).map((s) => [s.cat, s]));
  $("#deptGrid").innerHTML = CATEGORIES.map((c) => {
    const count = PRODUCTS.filter((p) => p.cat === c.id).length;
    const s = slidePhoto[c.id];
    const media = s
      ? `<img class="dept__photo dept__photo--${s.photoCrop || "cover"}" src="${s.photo}" alt="" loading="lazy" />`
      : `<span class="dept__img">${art(c.img)}</span>`;
    return `<button class="dept ${s ? "dept--photo" : ""}" data-cat="${c.id}">
      ${media}
      <span class="dept__name">${c.name}</span>
      <span class="dept__meta">${count} devices in stock</span>
      <span class="dept__arrow" aria-hidden="true">→</span>
    </button>`;
  }).join("");
  $$("#deptGrid .dept").forEach((d, i) => {
    d.classList.add("reveal");
    d.style.setProperty("--rd", `${i * 0.08}s`);
    revealIO.observe(d);
  });

  /* ===================== The Edit ===================== */
  const tabs = $$("#editTabs button");
  const indicator = $("#tabsIndicator");
  const cardsEl = $("#editCards");

  function moveIndicator() {
    const active = tabs.find((t) => t.classList.contains("is-active"));
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  }
  function showCollection(key, animate = true) {
    tabs.forEach((t) => {
      const on = t.dataset.collection === key;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
    });
    moveIndicator();
    const render = () => {
      cardsEl.innerHTML = COLLECTIONS[key].items.map((id) => cardHTML(byId[id])).join("");
      $("#seeAllLabel").textContent = key === "editors" ? "See All Editors Picks" : `See All ${COLLECTIONS[key].name}`;
      syncCounts();
      cardsEl.classList.remove("is-swapping");
    };
    if (!animate) return render();
    cardsEl.classList.add("is-swapping");
    setTimeout(render, 250);
  }
  tabs.forEach((t) => t.addEventListener("click", () => showCollection(t.dataset.collection)));
  showCollection("editors", false);
  window.addEventListener("resize", moveIndicator);
  document.fonts?.ready.then(moveIndicator);

  /* ===================== Spotlight: pinned horizontal gallery ===================== */
  const SPOT_VIEW = {
    "iphone-16-pro-max": { chip: true, specs: true },
    "macbook-pro-16-m4-max": { chip: true, badge: true },
    "ipad-pro-m4": { specs: true, badge: true },
    "sony-bravia-x-65": { wide: true },
    "sony-wh1000xm6": { specs: true, price: true, badge: true },
    "apple-watch-series-10": { specs: true, price: true },
  };
  const spotTrack = $("#spotTrack");
  spotTrack.insertAdjacentHTML("beforeend", SPOTLIGHT.map((id) => {
    const p = byId[id], v = SPOT_VIEW[id] || {};
    const price = p.spotlightPrice || p.price;
    return `<button class="spot ${v.wide ? "spot--wide" : ""}" data-product="${id}" data-price="${price}">
      ${v.badge && p.badge ? `<span class="spot__badge">${esc(p.badge)}</span>` : ""}
      ${p.photo
        ? `<img class="spot__photo" src="${p.photo}" alt="" loading="lazy" />`
        : `<span class="spot__img">${art(p.img)}</span>`}
      <span class="spot__info">
        <span class="spot__name">${esc(p.name)}</span>
        ${v.chip && p.chip ? `<span class="spot__chip">${esc(p.chip)}</span>` : ""}
        ${v.specs ? `<span class="spot__specs">${p.specs.map((s) => `<span>${esc(s)}</span>`).join("")}</span>` : ""}
        ${v.price ? `<span class="spot__price">${rupees(price)}</span>` : ""}
      </span>
    </button>`;
  }).join(""));

  const spotSection = $("#spotlight");
  const spotBar = $("#spotProgress");
  let spotShift = 0;
  function sizeSpotlight() {
    spotShift = Math.max(0, spotTrack.scrollWidth - window.innerWidth);
    spotSection.style.height = window.innerHeight + spotShift + "px";
  }
  sizeSpotlight();
  window.addEventListener("resize", sizeSpotlight);
  window.addEventListener("load", sizeSpotlight);
  onScroll(() => {
    const vh = window.innerHeight;
    const r = spotSection.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, spotSection.offsetHeight - vh));
    spotTrack.style.transform = `translate3d(${-p * spotShift}px,0,0)`;
    spotBar.style.transform = `scaleX(${p})`;
  });

  /* ===================== Offer: coupon + countdown ===================== */
  $("#couponCode").textContent = CONFIG.couponCode;
  $("#couponCopy").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const code = $("#couponCode").textContent;
    try {
      await navigator.clipboard.writeText(code);
    } catch (_) {
      const ta = Object.assign(document.createElement("textarea"), { value: code });
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    btn.classList.add("is-done");
    toast(`Copied “${code}”`);
    setTimeout(() => btn.classList.remove("is-done"), 1500);
  });

  const expiry = Date.parse(CONFIG.offerExpiry);
  const units = Object.fromEntries($$("#countdown [data-unit]").map((el) => [el.dataset.unit, el]));
  function tick() {
    const s = Math.floor(Math.max(0, expiry - Date.now()) / 1000);
    units.days.textContent = pad(Math.floor(s / 86400));
    units.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    units.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    units.seconds.textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ===================== Customers ===================== */
  const namesEl = $("#customerNames");
  const quoteFig = $(".customers__quote");
  namesEl.innerHTML = TESTIMONIALS.map((t, i) => `
    <li><button type="button" data-i="${i}"><span class="customers__initial">${t.name[0]}</span>${esc(t.name)}</button></li>`).join("");
  const nameBtns = $$("button", namesEl);
  function showCustomer(i, animate = true) {
    nameBtns.forEach((b, k) => { b.classList.toggle("is-active", k === i); b.setAttribute("aria-pressed", String(k === i)); });
    const apply = () => {
      $("#customerQuote").textContent = `“${TESTIMONIALS[i].quote}”`;
      $("#customerBy").textContent = `— ${TESTIMONIALS[i].by}`;
      quoteFig.classList.remove("is-swapping");
    };
    if (!animate) return apply();
    quoteFig.classList.add("is-swapping");
    setTimeout(apply, 250);
  }
  nameBtns.forEach((b, i) => b.addEventListener("click", () => showCustomer(i)));
  showCustomer(0, false);
})();
