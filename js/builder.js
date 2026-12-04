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
      { id: "ddr5-16", brand: "Pulse", name: "Pulse 16 GB (2×8)", tags: ["DDR5", "5600 MT/s"], caption: "Low-profile", price: 5400, stock: 80, watts: 6, mem: "DDR5" },
      { id: "ddr5-32", brand: "Pulse", name: "Pulse 32 GB (2×16)", tags: ["DDR5", "6000 MT/s"], caption: "RGB", price: 9800, stock: 44, watts: 8, mem: "DDR5" },
      { id: "ddr4-16", brand: "Pulse", name: "Pulse 16 GB (2×8)", tags: ["DDR4", "3200 MT/s"], caption: "Low-profile", price: 3600, stock: 70, watts: 5, mem: "DDR4" },
      { id: "ddr4-32", brand: "Pulse", name: "Pulse 32 GB (2×16)", tags: ["DDR4", "3600 MT/s"], caption: "RGB", price: 6900, stock: 26, watts: 7, mem: "DDR4" },
    ],
    gpu: [
      { id: "rx7600", brand: "Nova", name: "Nova RX 7600", tags: ["8 GB", "PCIe 4.0"], caption: "1080p high refresh", price: 26900, stock: 14, watts: 165 },
      { id: "rtx4060", brand: "Nova", name: "Nova RTX 4060", tags: ["8 GB", "PCIe 4.0"], caption: "Efficient 1080p", price: 31500, stock: 23, watts: 115 },
      { id: "rtx4070s", brand: "Nova", name: "Nova RTX 4070 Super", tags: ["12 GB", "PCIe 4.0"], caption: "1440p ultra", price: 58900, stock: 7, watts: 220 },
    ],
    cooler: [
      { id: "frost-120", brand: "Frost", name: "Frost 120 Air", tags: ["Air", "120 mm"], caption: "Tower cooler", price: 2400, stock: 55, watts: 4 },
      { id: "frost-240", brand: "Frost", name: "Frost 240 AIO", tags: ["Liquid", "240 mm"], caption: "All-in-one", price: 7900, stock: 19, watts: 9 },
      { id: "frost-360", brand: "Frost", name: "Frost 360 AIO", tags: ["Liquid", "360 mm"], caption: "All-in-one", price: 11500, stock: 8, watts: 12 },
    ],
    psu: [
      { id: "volt-550", brand: "Volt", name: "Volt 550W", tags: ["80+ Bronze", "550 W"], caption: "Non-modular", price: 4200, stock: 40, watts: 0, capacity: 550 },
      { id: "volt-650", brand: "Volt", name: "Volt 650W", tags: ["80+ Gold", "650 W"], caption: "Fully modular", price: 6900, stock: 31, watts: 0, capacity: 650 },
      { id: "volt-850", brand: "Volt", name: "Volt 850W", tags: ["80+ Gold", "850 W"], caption: "Fully modular", price: 10900, stock: 16, watts: 0, capacity: 850 },
    ],
    case: [
      { id: "shell-mini", brand: "Shell", name: "Shell Mini", tags: ["Mini-ITX", "Glass"], caption: "Small form factor", price: 5900, stock: 22, watts: 0, fits: ["mini"] },
      { id: "shell-m2", brand: "Shell", name: "Shell M2", tags: ["Micro-ATX", "Mesh"], caption: "Compact tower", price: 4500, stock: 37, watts: 0, fits: ["mini", "micro"] },
      { id: "shell-a5", brand: "Shell", name: "Shell A5", tags: ["ATX", "Glass"], caption: "Mid tower", price: 6800, stock: 29, watts: 0, fits: ["mini", "micro", "atx"] },
    ],
    storage: [
      { id: "nvme-1", brand: "Drift", name: "Drift 1 TB NVMe", tags: ["PCIe 4.0", "7000 MB/s"], caption: "M.2 2280", price: 5900, stock: 64, watts: 5 },
      { id: "nvme-2", brand: "Drift", name: "Drift 2 TB NVMe", tags: ["PCIe 4.0", "7000 MB/s"], caption: "M.2 2280", price: 10900, stock: 28, watts: 6 },
      { id: "sata-1", brand: "Drift", name: "Drift 1 TB SATA", tags: ["SATA III", "550 MB/s"], caption: "2.5-inch SSD", price: 4600, stock: 45, watts: 3 },
    ],
  };
  const BUNDLE_DISCOUNT = 0.0425; // applied once two or more parts are chosen
  const STORAGE_KEY = "nexora-pc-build-v1";

  /* ---------- State ---------- */
  let picks = {};
  try { picks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (_) { picks = {}; }
  let active = "cpu";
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
    const slot = SLOTS.find((s) => s.id === active);
    $("#partsTitle").textContent = `Choose a ${slot.noun}`;
    $("#partsCount").textContent = `${PARTS[active].length} options`;
    grid.innerHTML = PARTS[active].map((p) => {
      const why = incompatibility(active, p);
      const chosen = picks[active] === p.id;
      return `<button type="button" class="pcard ${chosen ? "is-chosen" : ""}" data-part="${p.id}" ${why ? 'aria-disabled="true"' : ""}>
        <span class="pcard__brand">${esc(p.brand)}</span>
        <span class="pcard__name">${esc(p.name)}</span>
        <span class="pcard__tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</span>
        ${p.caption ? `<span class="pcard__caption">${esc(p.caption)}</span>` : ""}
        <span class="pcard__foot"><b>${rupees(p.price)}</b><em>${p.stock} left</em></span>
        ${why ? `<span class="pcard__warn">${esc(why)}</span>` : ""}
        ${chosen ? '<span class="pcard__check" aria-hidden="true">✓</span>' : ""}
      </button>`;
    }).join("");
  }
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-part]");
    if (!b) return;
    if (b.getAttribute("aria-disabled") === "true") { toast(b.querySelector(".pcard__warn").textContent); return; }
    const id = b.dataset.part;
    if (picks[active] === id) delete picks[active];
    else picks[active] = id;
    save();
    // Move on to the next empty slot to keep the flow quick
    if (picks[active]) {
      const next = SLOTS.find((s) => !picks[s.id]);
      if (next) active = next.id;
    }
    render();
  });

  /* ---------- Render: 3D preview + summary ---------- */
  const rig = $("#rig");
  function renderPreview() {
    SLOTS.forEach((s) => rig.querySelector(`[data-layer="${s.id}"]`)?.classList.toggle("is-on", !!picks[s.id]));
    const count = SLOTS.filter((s) => picks[s.id]).length;
    $("#rigEmpty").hidden = count > 0;
    $("#buildChips").innerHTML = SLOTS.filter((s) => picks[s.id]).map((s) => `<span>${s.name}</span>`).join("");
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

  function render() { renderSlots(); renderParts(); renderPreview(); }

  // Open up: spreads the layers apart (exploded view)
  const explode = $("#explode");
  const setExplode = () => {
    rig.style.setProperty("--explode", explode.value / 100);
    explode.style.setProperty("--fill", `${explode.value}%`);
  };
  explode.addEventListener("input", setExplode);
  setExplode();

  /* ---------- 3D build: auto-rotates; hold and drag to turn/tilt it ---------- */
  const stage = $(".rig-stage");
  const spin = $(".rig__spin");
  let rz = 0, rx = 58, zoom = 1, dragging = false, lastX = 0, lastY = 0, idleUntil = 0;
  function tickRig(now) {
    if (!dragging && now > idleUntil) rz += 0.25;
    rig.style.transform = `scale(${zoom}) rotateX(${rx}deg)`;
    spin.style.transform = `rotateZ(${rz}deg)`;
    requestAnimationFrame(tickRig);
  // Zoom in / out and reset to the default front view
  const setZoom = (z) => { zoom = Math.min(2.2, Math.max(0.6, z)); };
  $("#zoomIn").addEventListener("click", () => setZoom(zoom + 0.2));
  $("#zoomOut").addEventListener("click", () => setZoom(zoom - 0.2));
  $("#viewReset").addEventListener("click", () => { zoom = 1; rx = 58; rz = 0; idleUntil = performance.now() + 2500; });
  $(".rig-tools").addEventListener("pointerdown", (e) => e.stopPropagation());
  }
  stage.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("is-dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    rz += (e.clientX - lastX) * 0.6;
    rx = Math.min(80, Math.max(15, rx - (e.clientY - lastY) * 0.4));
    lastX = e.clientX; lastY = e.clientY;
  });
  const stopDrag = () => { dragging = false; idleUntil = performance.now() + 2500; stage.classList.remove("is-dragging"); };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
  requestAnimationFrame(tickRig);

  /* ---------- Actions ---------- */
  $("#addPc").addEventListener("click", () => {
    const t = totals();
    if (!t.count) return;
    const chosen = SLOTS.filter((s) => picks[s.id]).map((s) => part(s.id));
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
    save();
    explode.value = 0;
    setExplode();
    render();
    toast("Build cleared");
  });

  render();
})();
