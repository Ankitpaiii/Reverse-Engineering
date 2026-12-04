/* NEXORA — Offers page: "Copy code" buttons copy the coupon and briefly show "✓ Copied". */
(() => {
  const { $$, toast } = window.NEXORA.ui;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      // Fallback for browsers without clipboard permission
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  $$("[data-copy]").forEach((btn) => {
    const original = btn.innerHTML;
    let timer;
    btn.addEventListener("click", async () => {
      await copyText(btn.dataset.copy);
      btn.classList.add("is-copied");
      btn.innerHTML = '<span aria-hidden="true">✓</span><span>Copied</span>';
      toast(`Copied “${btn.dataset.copy}”`);
      clearTimeout(timer);
      timer = setTimeout(() => { btn.classList.remove("is-copied"); btn.innerHTML = original; }, 2000);
    });
  });
})();
