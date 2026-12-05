// Theme toggle. The inline head script sets the initial theme before paint;
// this module wires up the buttons and follows system changes until the user chooses.
const KEY = "dayloom-theme";
const root = document.documentElement;
const media = matchMedia("(prefers-color-scheme: dark)");

const stored = () => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
};

function apply(theme) {
  root.dataset.theme = theme;
  document
    .querySelectorAll("[data-theme-toggle]")
    .forEach((btn) =>
      btn.setAttribute("aria-pressed", String(theme === "dark")),
    );
}

export function initTheme() {
  apply(root.dataset.theme || (media.matches ? "dark" : "light"));
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      apply(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* storage unavailable: theme still changes */
      }
    }),
  );
  media.addEventListener("change", (e) => {
    if (!stored()) apply(e.matches ? "dark" : "light");
  });
}
