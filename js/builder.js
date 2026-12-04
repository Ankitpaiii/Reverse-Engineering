/* NEXORA — PC Builder page: pick one part per slot, check compatibility, watch the
   exploded 3D preview, see power use and the bundle price, then add the PC to the cart. */
(() => {
  const { $, $$, esc, rupees, toast, store, registerProduct } = window.NEXORA.ui;

  /* ---------- Parts catalogue (fictional brands; edit freely) ---------- */
  const SLOTS = [
    { id: "cpu", name: "Processor", noun: "processor" },
    { id: "board", name: "Motherboard", noun: "motherboard" },
    { id: "ram", name: "Memory", noun: "memory kit" },
    { id: "gpu", name: "Graphics card", noun: "graphics card" },
    { id: "cooler", name: "Cooler", noun: "cooler" },
    { id: "psu", name: "Power supply", noun: "power supply" },
    { id: "case", name: "Case", noun: "case" },
    { id: "storage", name: "Storage", noun: "drive" },
  ];
  // socket / mem / form are used for compatibility; watts feed the power estimate
  const PARTS = {
    cpu: [
      { id: "v5-8600", brand: "Vertex", name: "Vertex V5 8600", tags: ["6 cores", "Socket V7", "65W"], price: 18900, stock: 60, watts: 65, socket: "V7" },
      { id: "v9-9900x", brand: "Vertex", name: "Vertex V9 9900X", tags: ["12 cores", "Socket V7", "140W", "Unlocked"], price: 44900, stock: 60, watts: 140, socket: "V7" },
      { id: "c5-14500", brand: "Corex", name: "Corex C5 14500", tags: ["14 cores", "Socket C17", "80W"], price: 21900, stock: 60, watts: 80, socket: "C17" },
      { id: "c9-14900k", brand: "Corex", name: "Corex C9 14900K", tags: ["24 cores", "Socket C17", "180W", "Unlocked"], price: 52900, stock: 60, watts: 180, socket: "C17" },
    ],
    board: [
      { id: "v650-micro", brand: "Vertex", name: "Vertex V650\nMicro", tags: ["Socket V7", "DDR5", "Micro-ATX"], price: 13900, stock: 60, watts: 30, socket: "V7", mem: "DDR5", form: "micro" },
      { id: "v650-mini", brand: "Vertex", name: "Vertex V650 Mini", tags: ["Socket V7", "DDR5", "Mini-ITX"], price: 19900, stock: 60, watts: 25, socket: "V7", mem: "DDR5", form: "mini" },
      { id: "x870-pro", brand: "Auron", name: "Auron X870 Pro", tags: ["Socket V7", "DDR5", "ATX"], price: 31900, stock: 60, watts: 40, socket: "V7", mem: "DDR5", form: "atx" },
      { id: "b760", brand: "Corex", name: "Corex B760", tags: ["Socket C17", "DDR4", "Micro-ATX"], price: 12900, stock: 60, watts: 25, socket: "C17", mem: "DDR4", form: "micro" },
      { id: "z790-max", brand: "Auron", name: "Auron Z790 Max", tags: ["Socket C17", "DDR5", "ATX"], price: 29900, stock: 60, watts: 38, socket: "C17", mem: "DDR5", form: "atx" },
    ],
    ram: [
      { id: "ddr4-16", brand: "Pulse", name: "Pulse 16 GB (2×8)", tags: ["DDR4", "3200 MHz"], price: 3900, stock: 60, watts: 5, mem: "DDR4" },
      { id: "ddr4-32", brand: "Pulse", name: "Pulse 32 GB (4×8)", tags: ["DDR4", "3600 MHz"], price: 7400, stock: 60, watts: 7, mem: "DDR4" },
      { id: "ddr5-32", brand: "Pulse", name: "Pulse 32 GB\n(2×16)", tags: ["DDR5", "6000 MHz"], price: 9900, stock: 60, watts: 8, mem: "DDR5" },
      { id: "ddr5-64", brand: "Pulse", name: "Pulse 64 GB\n(4×16)", tags: ["DDR5", "6400 MHz"], price: 19900, stock: 60, watts: 12, mem: "DDR5" },
    ],
    gpu: [
      { id: "nova-4060", brand: "Nova", name: "Nova 4060", tags: ["8 GB", "115 W", "240"], price: 29900, stock: 60, watts: 115 },
      { id: "vertex-rx7800", brand: "Vertex", name: "Vertex RX 7800", tags: ["16 GB", "263 W", "276"], price: 47900, stock: 60, watts: 263 },
      { id: "nova-4070s", brand: "Nova", name: "Nova 4070 Super", tags: ["12 GB", "220 W", "305"], price: 58900, stock: 60, watts: 220 },
      { id: "nova-4080s", brand: "Nova", name: "Nova 4080 Super", tags: ["16 GB", "320 W", "336"], price: 99900, stock: 60, watts: 320 },
    ],
    cooler: [
      { id: "breeze-120", brand: "Breeze", name: "Breeze 120", tags: ["Air", "125 tall"], price: 2900, stock: 60, watts: 4 },
      { id: "breeze-tower-duo", brand: "Breeze", name: "Breeze Tower Duo", tags: ["Air", "165 tall"], price: 6900, stock: 60, watts: 6 },
      { id: "tide-240", brand: "Tide", name: "Tide 240", tags: ["Liquid", "240 radiator"], price: 9900, stock: 60, watts: 9 },
      { id: "tide-360", brand: "Tide", name: "Tide 360", tags: ["Liquid", "360 radiator"], price: 14900, stock: 60, watts: 12 },
    ],
    psu: [
      { id: "volt-450", brand: "Volt", name: "Volt 450", tags: ["450 W"], price: 3900, stock: 60, watts: 0, capacity: 450 },
      { id: "volt-650", brand: "Volt", name: "Volt 650", tags: ["650 W"], price: 6400, stock: 60, watts: 0, capacity: 650 },
      { id: "volt-850", brand: "Volt", name: "Volt 850", tags: ["850 W"], price: 10900, stock: 60, watts: 0, capacity: 850 },
      { id: "volt-1000", brand: "Volt", name: "Volt 1000", tags: ["1000 W"], price: 15900, stock: 60, watts: 0, capacity: 1000 },
    ],
    case: [
      { id: "frame-mini", brand: "Frame", name: "Frame Mini", tags: ["Mini-ITX", "Compact"], price: 8900, stock: 60, watts: 0, fits: ["mini"] },
      { id: "frame-mid", brand: "Frame", name: "Frame Mid", tags: ["Micro-ATX", "Glass Side"], price: 6900, stock: 60, watts: 0, fits: ["mini", "micro"] },
      { id: "frame-tower", brand: "Frame", name: "Frame Tower", tags: ["ATX", "High Airflow"], price: 12900, stock: 60, watts: 0, fits: ["mini", "micro", "atx"] },
    ],
    storage: [
      { id: "flash-1tb", brand: "Flash", name: "Flash 1 TB", tags: ["Gen 4", "1 TB"], price: 5900, stock: 60, watts: 5 },
      { id: "flash-2tb", brand: "Flash", name: "Flash 2 TB", tags: ["Gen 4", "2 TB"], price: 10900, stock: 60, watts: 6 },
      { id: "flash-pro-2tb", brand: "Flash", name: "Flash Pro 2 TB", tags: ["Gen 5", "2 TB"], price: 19900, stock: 60, watts: 7 },
    ],
  };
  const BUNDLE_DISCOUNT = 0.0425; // applied once two or more parts are chosen
  const STORAGE_KEY = "nexora-pc-build-v1";

  /* ---------- State ---------- */
  let picks = {};
  try { picks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (_) { picks = {}; }
  let active = "cpu";
  Object.keys(picks).forEach((k) => { if (!PARTS[k] || !PARTS[k].some((p) => p.id === picks[k])) delete picks[k]; });
  const part = (slot) => PARTS[slot].find((p) => p.id === picks[slot]);
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(picks)); } catch (_) { /* ignore */ } };

  // Returns a reason string when a part clashes with what is already chosen
  function incompatibility(slot, p) {
    const cpu = part("cpu"), board = part("board"), ram = part("ram"), pc = part("case");
    if (slot === "cpu" && board && board.socket !== p.socket) return `Needs a Socket ${p.socket} motherboard`;
    if (slot === "board") {
      if (cpu && cpu.socket !== p.socket) return `Doesn't fit the Socket ${cpu.socket} processor`;
      if (ram && ram.mem !== p.mem) return `Needs ${p.mem} memory`;
      if (pc && !pc.fits.includes(p.form)) return "Too big for the chosen case";
    }
    if (slot === "ram" && board && board.mem !== p.mem) return `Board takes ${board.mem}`;
    if (slot === "case" && board && !p.fits.includes(board.form)) return "Board won't fit this case";
    if (slot === "psu") { const need = powerUse(); if (need && p.capacity < need * 1.25) return `Too small for ${need} W`; }
    return "";
  }

  function powerUse() {
    return SLOTS.reduce((w, s) => w + (part(s.id)?.watts || 0), 0);
  }
  function totals() {
    const parts = SLOTS.reduce((sum, s) => sum + (part(s.id)?.price || 0), 0);
    const count = SLOTS.filter((s) => part(s.id)).length;
    const adjust = count >= 2 ? Math.round((parts * BUNDLE_DISCOUNT) / 10) * 10 : 0;
    return { parts, adjust, price: parts - adjust, count };
  }

  /* ---------- Render: slot list ---------- */
  const slotList = $("#slotList");
  function renderSlots() {
    slotList.innerHTML = SLOTS.map((s) => {
      const p = part(s.id);
      return `<li><button type="button" class="slot ${s.id === active ? "is-active" : ""} ${p ? "is-chosen" : ""}" data-slot="${s.id}" aria-pressed="${s.id === active}">
        <span class="slot__name">${s.name}</span>
        <span class="slot__value">${p ? esc(p.name) : "Not chosen"}</span>
        ${p ? '<span class="tick" aria-label="Chosen">✓</span>' : ""}
      </button></li>`;
    }).join("");
  }
  slotList.addEventListener("click", (e) => {
    const b = e.target.closest("[data-slot]");
    if (!b) return;
    active = b.dataset.slot;
    render();
    $("#partsHead").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ---------- Render: parts grid ---------- */
  const grid = $("#partsGrid");
  function renderParts() {
    // Every card looks the same; only the chosen one gets an outline and a green tick.
    // Clashing parts are explained under the price when clicked (data-why), not greyed out.
    grid.innerHTML = PARTS[active].map((p) => {
      const why = incompatibility(active, p);
      const chosen = picks[active] === p.id;
      return `<button type="button" class="pcard ${chosen ? "is-chosen" : ""}" data-part="${p.id}" ${why ? `data-why="${esc(why)}"` : ""}>
        <span class="pcard__brand">${esc(p.brand)}</span>
        <span class="pcard__name">${esc(p.name)}</span>
        <span class="pcard__tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</span>
        ${p.caption ? `<span class="pcard__caption">${esc(p.caption)}</span>` : ""}
        <span class="pcard__foot"><b>${rupees(p.price)}</b><em>${p.stock} left</em></span>
        ${chosen ? '<span class="tick pcard__check" aria-label="Chosen">✓</span>' : ""}
      </button>`;
    }).join("");
  }
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-part]");
    if (!b) return;
    // Incompatible parts can't be picked; the reason shows under the price, never on the card
    if (b.dataset.why) {
      const p = PARTS[active].find((x) => x.id === b.dataset.part);
      showWarn(`${p.name}: ${b.dataset.why}.`);
      return;
    }
    showWarn("");
    const id = b.dataset.part;
    if (picks[active] === id) delete picks[active];
    else picks[active] = id;
    save();
    render(); // stay on the same slot; the visitor moves on by choosing another slot
  });

  /* ---------- Render: 3D preview + summary ---------- */
  const rig = $("#rig");
  function renderPreview() {
    const hasBoard = !!part("board");
    SLOTS.forEach((s) => rig.querySelectorAll(`[data-layer="${s.id}"]`).forEach((el) => {
      const onBoard = el.closest(".mb") && hasBoard; // the board drawing always shows all its coloured blocks
      el.classList.toggle("is-on", !!part(s.id) || !!onBoard);
    }));
    $("#mb").dataset.form = part("board")?.form || "micro";
    const count = SLOTS.filter((s) => part(s.id)).length;
    $("#rigEmpty").hidden = count > 0;
    $("#buildChips").innerHTML = SLOTS.filter((s) => part(s.id)).map((s) => `<span>${s.name}</span>`).join("");
    const w = powerUse();
    $("#powerUse").textContent = `${w}W`;
    const t = totals();
    $("#sumParts").textContent = rupees(t.parts);
    $("#sumAdjust").textContent = t.adjust ? `−${rupees(t.adjust)}` : rupees(0);
    $("#sumPrice").textContent = rupees(t.price);
    const missing = SLOTS.length - t.count;
    $("#sumHint").textContent = missing ? `Choose a part for each slot. ${missing} slot${missing > 1 ? "s" : ""} to go.` : "Every slot is filled. Your PC is ready.";
    $("#addPc").disabled = t.count === 0;
  }

  const warnEl = $("#buildWarn");
  function showWarn(msg) { warnEl.textContent = msg; warnEl.hidden = !msg; }

  function render() { renderSlots(); renderParts(); renderPreview(); }

  // Open up: spreads the layers apart (exploded view)
  const explode = $("#explode");
  const setExplode = () => {
    rig.style.setProperty("--explode", explode.value / 100);
    explode.style.setProperty("--fill", `${explode.value}%`);
  };
  explode.addEventListener("input", setExplode);
  setExplode();

  /* ---------- 3D build: no automatic motion; hold and drag to rotate it.
     Reset shows the front, tilted slightly with the left side further back. ---------- */
  const stage = $(".rig-stage");
  const FRONT = { rx: -6, ry: -22 };
  let rx = FRONT.rx, ry = FRONT.ry, zoom = 1, dragging = false, lastX = 0, lastY = 0;
  const applyView = () => { rig.style.transform = `scale(${zoom}) rotateX(${rx}deg) rotateY(${ry}deg)`; };
  stage.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("is-dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    ry += (e.clientX - lastX) * 0.5;
    rx = Math.min(70, Math.max(-70, rx - (e.clientY - lastY) * 0.4));
    lastX = e.clientX; lastY = e.clientY;
    applyView();
  });
  const stopDrag = () => { dragging = false; stage.classList.remove("is-dragging"); };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
  const setZoom = (z) => { zoom = Math.min(2.2, Math.max(0.6, z)); applyView(); };
  $("#zoomIn").addEventListener("click", () => setZoom(zoom + 0.2));
  $("#zoomOut").addEventListener("click", () => setZoom(zoom - 0.2));
  $("#viewReset").addEventListener("click", () => { zoom = 1; rx = FRONT.rx; ry = FRONT.ry; applyView(); });
  $(".rig-tools").addEventListener("pointerdown", (e) => e.stopPropagation());
  applyView();

  /* ---------- Actions ---------- */
  $("#addPc").addEventListener("click", () => {
    const t = totals();
    if (!t.count) return;
    const chosen = SLOTS.filter((s) => part(s.id)).map((s) => part(s.id));
    const id = "custom-pc-" + chosen.map((p) => p.id).join("-");
    registerProduct({
      id, name: "Custom PC", brand: "Nexora", cat: "custom", img: "laptop",
      price: t.price, mrp: t.parts, rating: 5, reviews: 0, stock: Math.min(...chosen.map((p) => p.stock)),
      specs: chosen.map((p) => p.name),
    });
    store.add(id);
    toast(`Custom PC added to cart · ${rupees(t.price)}`);
  });
  $("#startAgain").addEventListener("click", () => {
    picks = {};
    active = "cpu";
    showWarn("");
    save();
    explode.value = 0;
    setExplode();
    render();
    toast("Build cleared");
  });

  render();
})();
