(() => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const targets = document.querySelectorAll(
    ".intro-grid, .stats > div, .section-heading, .experience, .project-card, .toolkit-grid, .education, .contact-inner"
  );
  const animations = new Set();
  let observer;

  function stopMotion() {
    if (observer) observer.disconnect();
    animations.forEach((animation) => animation.cancel());
    animations.clear();
  }

  function startMotion() {
    stopMotion();
    if (preference.matches || !("IntersectionObserver" in window) || !Element.prototype.animate) return;

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (entry.target.contains(document.activeElement)) return;
        const distance = entry.target.matches(".project-card, .experience") ? 32 : 24;
        const animation = entry.target.animate(
          [{ opacity: 0.65, transform: `translateY(${distance}px)` }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 800, easing: "cubic-bezier(.22, 1, .36, 1)" }
        );
        animations.add(animation);
        animation.onfinish = animation.oncancel = () => animations.delete(animation);
      });
    }, { threshold: 0.08 });

    targets.forEach((target) => observer.observe(target));
  }

  document.addEventListener("focusin", (event) => {
    targets.forEach((target) => {
      if (target.contains(event.target)) target.getAnimations().forEach((animation) => animation.cancel());
    });
  });
  preference.addEventListener("change", startMotion);
  startMotion();

  const guide = document.querySelector(".site-guide");
  const guideLinks = [...guide.querySelectorAll(".guide-nav a")];
  const guideSections = guideLinks.map((link) => document.querySelector(link.hash));

  function markCurrent(id) {
    guideLinks.forEach((link) => {
      if (link.hash === `#${id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  guide.addEventListener("click", (event) => {
    const link = event.target.closest(".guide-nav a");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = document.querySelector(link.hash);
    if (!destination) return;
    guide.open = false;
    markCurrent(destination.id);
    destination.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && guide.open) {
      guide.open = false;
      guide.querySelector("summary").focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (guide.open && !guide.contains(event.target)) guide.open = false;
  });

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) markCurrent(entry.target.id);
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    guideSections.forEach((section) => sectionObserver.observe(section));
  }
})();
