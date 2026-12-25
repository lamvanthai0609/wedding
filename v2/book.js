// Desktop binding and page mechanics. The journey controller owns the active sheet.
window.invitationBook = (() => {
  const root = document.querySelector("#invitation");
  const cover = root.closest(".invitation-book");
  const landscape = matchMedia("(min-width: 900px) and (orientation: landscape)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = () => landscape.matches && !reduced.matches && !!root.animate;
  const make = (parent, name, tag = "div") => {
    const element = document.createElement(tag);
    element.className = name;
    parent.append(element);
    return element;
  };
  make(cover, "book-ribbon").setAttribute("aria-hidden", "true");
  const folios = make(root, "book-folios");
  folios.setAttribute("aria-hidden", "true");
  const left = make(folios, "folio-left", "span");
  const right = make(folios, "folio-right", "span");
  // Keep the live guest, theme picker and names in a single place on both layouts.
  const welcome = root.querySelector("#welcome");
  const board = make(welcome, "binding-board");
  const front = make(board, "binding-front");
  front.append(...welcome.querySelectorAll(".red-board, .theme-picker, .spread-title, .guest-block, .open"));
  const button = front.querySelector("#open");
  const label = button.firstChild;
  const originalLabel = label.textContent;
  let lifting;

  function closeCover() {
    if (!landscape.matches) return false;
    cover.dataset.binding = "closed";
    label.textContent = originalLabel;
    button.setAttribute("aria-controls", "welcome");
    return true;
  }

  async function liftCover() {
    cover.dataset.binding = "lifting";
    button.disabled = true;
    if (enabled()) {
      lifting = board.animate([
        { transform: "translateX(-50%) perspective(400vw) rotateY(0deg)" },
        { transform: "translateX(0%) perspective(400vw) rotateY(-180deg)" },
      ], { duration: 930, easing: "cubic-bezier(.42,0,.22,1)", fill: "both" });
      await lifting.finished;
      lifting.cancel();
      lifting = null;
    }
    delete cover.dataset.binding;
    label.textContent = landscape.matches ? "Tiếp theo" : originalLabel;
    button.setAttribute("aria-controls", "hero");
  }

  landscape.addEventListener("change", () => {
    if (!landscape.matches && cover.dataset.binding === "closed") {
      delete cover.dataset.binding;
      button.setAttribute("aria-controls", "hero");
    }
    if (!landscape.matches) label.textContent = originalLabel;
  });
  let navigate;
  let drag;
  let activeTurn;

  for (const direction of [-1, 1]) {
    const previous = direction < 0;
    const corner = make(root, "book-corner book-" + (previous ? "prev" : "next"), "button");
    corner.type = "button";
    corner.setAttribute("aria-label", previous ? "Lật về trang trước" : "Lật sang trang sau");
    corner.addEventListener("pointerdown", event => {
      if (!enabled() || root.dataset.bookState || !event.isPrimary || event.button !== 0 || drag) return;
      corner.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, width: root.clientWidth };
    });
    corner.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId) return;
      const distance = direction * (drag.x - event.clientX);
      if (!drag.started && distance > 6) {
        drag.started = true;
        navigate(direction, drag);
      }
      drag.seek?.(Math.max(0, Math.min(.98, distance / drag.width)));
    });
    const end = event => {
      if (drag?.id !== event.pointerId) return;
      drag.release?.(event.type === "pointerup");
      drag = null;
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      corner.addEventListener(type, end);
    }
    corner.addEventListener("click", () => {
      if (!root.dataset.bookState) navigate(direction);
    });
  }

  function update(index, total) {
    root.querySelector(".book-prev").hidden = index === 0;
    root.querySelector(".book-next").hidden = index === total - 1;
    left.textContent = String(index * 2 + 1).padStart(2, "0");
    right.textContent = String(index * 2 + 2).padStart(2, "0");
    const thickness = Math.round(8 * index / Math.max(1, total - 1));
    cover.style.setProperty("--stack-left", 2 + thickness + "px");
    cover.style.setProperty("--stack-right", 10 - thickness + "px");
  }

  // Each joint adds a small angle relative to its parent. All joints straighten on landing.
  async function turn(direction, outgoing, gesture) {
    const layer = make(cover, "book-turn" + (direction < 0 ? " book-backward" : ""));
    layer.setAttribute("aria-hidden", "true");
    const animations = [];
    const fold = outgoing ? 270 : 0;
    let foldClock;
    const duration = fold + 820;
    const animate = (element, frames, options = {}) => {
      const effect = element.animate(frames, { duration, fill: "both", ...options });
      animations.push(effect);
    };
    root.dataset.bookState = fold ? "folding" : "turning";
    if (outgoing) {
      foldClock = outgoing.animate([{}, {}], { duration: fold });
      animations.push(foldClock);
      // The turning leaf hides one half first. Keep the opposite print until it crosses the spine.
      const half = direction > 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)";
      animate(outgoing, [
        { opacity: 1, clipPath: "inset(0)", offset: 0 },
        { opacity: 1, clipPath: "inset(0)", offset: .45 },
        { opacity: 1, clipPath: half, offset: .46 },
        { opacity: 1, clipPath: half, offset: .73 },
        { opacity: 0, clipPath: half, offset: 1 },
      ], { duration: 690 });
      for (const piece of outgoing.querySelectorAll(
        ".portrait-display,.porch-art,.procession-stage,.event-art,.schedule-art,.album-mount,.dress-art,.wish-stage,.reply-scene,.gift-envelope,.thanks-stage"
      )) {
        animate(piece, [{opacity:1, transform:"perspective(1100px) rotateX(0deg)"},{opacity:0, transform:"perspective(1100px) rotateX(-78deg)"}],
          { duration: fold, easing: "ease-in" });
      }
    }
    const shadow = make(layer,"book-shadow");
    const paper = { duration: 820, delay: fold, easing: "cubic-bezier(.34,.06,.25,1)" };
    animate(shadow,[{opacity:0},{opacity:1},{opacity:0}],paper);
    const count = 8;
    const width = root.clientWidth / 2;
    layer.style.setProperty("--leaf-width", width + "px");
    layer.style.setProperty("--segment-width", 50 / count + "%");
    let parent = layer;
    for (let i = 0; i < count; i++) {
      const segment = make(parent,"book-segment");
      const column = direction > 0 ? i : count - 1 - i;
      segment.style.setProperty("--paper-x", -column * width / count + "px");
      const angles = i === 0 ? [0, 23, 66, 128, 180] : [0, 5, 5, 2, 0];
      animate(segment, angles.map(angle => ({transform: "rotateY(" + (-direction * angle) + "deg)"})),paper);
      parent = segment;
    }
    animate(layer, [{opacity:0},{opacity:1,offset:.05},{opacity:1,offset:.92},{opacity:0}],paper);

    const finish = () => animations.forEach(a => a.finish());
    activeTurn = { finish };
    let commit = true;
    if (gesture) {
      let progress = 0;
      gesture.seek = value => {
        progress = value;
        if (root.dataset.bookState !== "turning") root.dataset.bookState = "turning";
        for (const a of animations) {
          a.pause();
          a.currentTime = Math.min(fold + value * 820, a.effect.getComputedTiming().endTime);
        }
      };
      gesture.release = valid => {
        commit = valid && progress > .18;
        for (const a of animations) {
          if (commit && a.currentTime >= a.effect.getComputedTiming().endTime) continue;
          a.playbackRate = commit ? 1 : -2;
          a.play();
        }
      };
    } else if (fold) {
      foldClock.finished.then(() => {
        if (activeTurn?.finish === finish) root.dataset.bookState = "turning";
      });
    }
    await animations.at(-1).finished;
    activeTurn = null;
    layer.remove();
    for (const animation of animations) animation.cancel();
    return commit;
  }

  function reset() {
    lifting?.finish();
    drag = null;
    activeTurn?.finish();
  }
  landscape.addEventListener("change", reset);
  reduced.addEventListener("change", reset);
  return { closeCover, liftCover, isClosed: () => !!cover.dataset.binding, enabled, turn, update, reset, onStep(callback) { navigate = callback; } };
})();
