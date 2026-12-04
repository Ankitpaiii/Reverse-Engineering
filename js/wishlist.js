/* NEXORA — Wishlist page: signed-out visitors see a sign-in prompt;
   signed-in visitors see the devices they've hearted (kept in sync with the shared store). */
(() => {
  const { $, byId, cardHTML, store, syncCounts, user } = window.NEXORA.ui;

  function render() {
    const signedIn = !!user();
    $("#wishSignedOut").hidden = signedIn;
    $("#wishSignedIn").hidden = !signedIn;
    if (!signedIn) return;
    const ids = store.wishlist();
    $("#wishGrid").innerHTML = ids.map((id) => cardHTML(byId[id], { brand: true })).join("");
    $("#wishNone").hidden = ids.length > 0;
    $("#wishCount").textContent = `${ids.length} saved device${ids.length === 1 ? "" : "s"}`;
    syncCounts();
  }

  store.subscribe(render); // un-hearting a card removes it right away
  render();
})();
