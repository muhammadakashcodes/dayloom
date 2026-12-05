// Mobile menu: aria-expanded, Escape to close (focus returns to the button),
// closes on link click, outside click, and when the layout reaches desktop width.
export function initNav() {
  const btn = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  const set = (open) => {
    nav.dataset.open = String(open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  set(false);

  btn.addEventListener("click", () => set(nav.dataset.open !== "true"));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) set(false);
  });
  document.addEventListener("click", (e) => {
    if (
      nav.dataset.open === "true" &&
      !nav.contains(e.target) &&
      !btn.contains(e.target)
    )
      set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.dataset.open === "true") {
      set(false);
      btn.focus();
    }
  });
  matchMedia("(min-width: 48rem)").addEventListener("change", (e) => {
    if (e.matches) set(false);
  });
}
