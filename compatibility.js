// Use feature checks so embedded browsers and older Safari get the same fallbacks.
(() => {
  const root = document.documentElement;
  const measured = !CSS.supports("width", "1cqw") || !CSS.supports("height", "1cqh");
  window.simpleInvitationMotion = measured || !CSS.registerProperty || !CSS.supports("opacity", "sin(1rad)");
  root.classList.toggle("simple-invitation", window.simpleInvitationMotion);

  if (!CSS.supports("height", "100svh")) {
    const fitViewport = () => root.style.setProperty("--screen-h", window.innerHeight / 100 + "px");
    fitViewport();
    window.addEventListener("resize", fitViewport);
  }

  if (measured) {
    // Each container uses its parent's units for its own dimensions. Only its
    // descendants inherit its measured units. Hidden sheets are measured on reveal.
    const observer = new ResizeObserver(entries => {
      for (const { target, contentRect: { width, height } } of entries) {
        if (!width || !height) continue;
        target.style.setProperty("--box-width", width / 100 + "px");
        target.style.setProperty("--box-height", height / 100 + "px");
      }
    });
    document.querySelectorAll(
      ".invitation, .scene, .album-mount, .paper-calendar, .wish-content, .event-art, " +
      ".procession-stage, .schedule-art, .reply-scene, .reply-art, .thanks-stage"
    ).forEach(element => observer.observe(element));
  }

  // Safari before 15.4 has no native modal dialog or method="dialog".
  for (const dialog of document.querySelectorAll("dialog")) {
    if (typeof dialog.showModal === "function") continue;
    dialog.classList.add("fallback-dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    let previous;
    Object.defineProperty(dialog, "open", { get: () => dialog.hasAttribute("open") });
    dialog.showModal = () => {
      previous = document.activeElement;
      dialog.setAttribute("open", "");
      root.classList.add("modal-active");
      dialog.querySelector("button")?.focus({ preventScroll: true });
    };
    dialog.close = () => {
      dialog.removeAttribute("open");
      root.classList.remove("modal-active");
      dialog.dispatchEvent(new Event("close"));
      previous?.focus({ preventScroll: true });
    };
    dialog.addEventListener("submit", event => {
      if (event.target.getAttribute("method") !== "dialog") return;
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener("keydown", event => {
      if (event.key === "Escape") dialog.close();
    });
  }
})();
