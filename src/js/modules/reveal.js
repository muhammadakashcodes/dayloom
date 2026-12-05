// One-time fade-and-rise on scroll. Content stays fully visible when JavaScript,
// IntersectionObserver or motion is unavailable: the hiding class is only added here.
export function initReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!items.length || reduced || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("reveal-ready");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  items.forEach((el) => io.observe(el));
}
