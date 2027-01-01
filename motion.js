(() => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const targets = document.querySelectorAll(
    ".intro-grid, .stats > div, .section-heading, .experience, .career-annotation, .career-note, .work-guide, .project-card, .skill-map, .education, .contact-inner"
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
        const isCard = entry.target.matches(".experience, .project-card");
        const side = entry.target.matches(".experience--left") ? -1 : 1;
        const narrow = window.matchMedia("(max-width: 780px)").matches;
        const frames = isCard
          ? [
              { opacity: 0.65, transform: `translate3d(${side * (narrow ? 12 : 32)}px, 32px, 0) rotateY(${side * (narrow ? 1 : 4)}deg) scale(.98)` },
              { opacity: 1, transform: `translate3d(${-side * 3}px, -3px, 0) rotateY(${-side}deg) scale(1.005)`, offset: 0.76 },
              { opacity: 1, transform: "translate3d(0, 0, 0) rotateY(0) scale(1)" }
            ]
          : [{ opacity: 0.65, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }];
        const animation = entry.target.animate(frames, { duration: isCard ? 950 : 800, easing: "cubic-bezier(.22, 1, .36, 1)" });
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

  const copyEmail = document.querySelector(".contact-copy");
  const email = document.querySelector("#contact-email");
  const copyStatus = document.querySelector(".copy-status");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    copyEmail.hidden = false;
    copyEmail.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
        copyStatus.textContent = "Email copied.";
      } catch {
        copyStatus.textContent = "Could not copy automatically. Select the email address above to copy it.";
      }
    });
  }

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
