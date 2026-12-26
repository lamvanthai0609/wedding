(() => {
  const invitation = document.querySelector("#invitation");
  const welcome = document.querySelector("#welcome");
  const hero = document.querySelector("#hero");
  const openButton = document.querySelector("#open");
  const replayButton = document.querySelector("#replay");
  const heroNames = hero.querySelector(".hero-names");
  const activeAnimations = new Set();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const easeOut = "cubic-bezier(.22,.65,.28,1)";
  const easeInOut = "cubic-bezier(.45,.08,.48,1)";
  const easeEntry = "cubic-bezier(.42,0,.33,1)";
  const shouldSkipMotion = () =>
    reducedMotion.matches ||
    typeof invitation.animate != "function" ||
    window.simpleInvitationMotion;
  let revision = 0;
  function animateElement(target, keyframes, duration, delay = 0, easing = easeOut) {
    const animation = (typeof target == "string" ? document.querySelector(target) : target).animate(
      keyframes,
      {
        duration: duration,
        delay: delay,
        easing: easing,
        fill: "both",
      },
    );
    return (activeAnimations.add(animation), animation);
  }
  function cancelAnimations() {
    for (const animation of activeAnimations) animation.cancel();
    activeAnimations.clear();
  }
  function setPhase(phase) {
    if (phase !== "exiting") {
      delete invitation.dataset.bookOpening;
      delete invitation.dataset.bookState;
    }
    invitation.dataset.phase = phase;
    welcome.inert = phase !== "welcome";
    hero.inert = phase !== "hero";
    welcome.setAttribute("aria-hidden", String(welcome.inert));
    hero.setAttribute("aria-hidden", String(hero.inert));
    openButton.disabled = phase !== "welcome";
    invitation.dispatchEvent(
      new CustomEvent("invitation:phase", {
        detail: phase,
      }),
    );
  }
  function settlePhase(phase, focusTarget) {
    setPhase(phase);
    cancelAnimations();
    focusTarget?.focus({
      preventScroll: true,
    });
  }
  function animateEntrance(delay, duration) {
    for (const [selector, distance] of [
      [".entering-bride", -30],
      [".entering-groom", 31],
    ]) {
      const tilt = Math.abs(distance) * 0.18;
      const translate = (progress) => `translateX(${tilt * progress}cqw)`;
      animateElement(
        selector,
        [
          {
            translate: `${distance}cqw`,
            easing: "ease-in",
          },
          {
            offset: 0.13,
            translate: `${distance * 0.92}cqw`,
          },
          {
            offset: 0.47,
            translate: `${distance * 0.5}cqw`,
          },
          {
            offset: 0.79,
            translate: `${distance * 0.13}cqw`,
            easing: "ease-out",
          },
          {
            translate: "0",
          },
        ],
        duration,
        delay,
        "linear",
      );
      animateElement(
        selector,
        [
          {
            opacity: 0,
          },
          {
            opacity: 1,
          },
        ],
        85,
        delay,
      );
      animateElement(
        `${selector} .near-foot`,
        [
          {
            transform: translate(-1),
          },
          {
            offset: 0.24,
            transform: "translateY(-.75cqw) rotate(-4deg)",
          },
          {
            offset: 0.47,
            transform: translate(1),
          },
          {
            offset: 0.9,
            transform: translate(-0.45),
          },
          {
            transform: "none",
          },
        ],
        duration,
        delay,
        "linear",
      );
      animateElement(
        `${selector} .far-foot`,
        [
          {
            transform: translate(1),
          },
          {
            offset: 0.47,
            transform: translate(-1),
          },
          {
            offset: 0.69,
            transform: "translateY(-.75cqw) rotate(-4deg)",
          },
          {
            transform: "none",
          },
        ],
        duration,
        delay,
        "linear",
      );
      animateElement(
        `${selector} .entering-body`,
        [
          {
            transform: "none",
          },
          {
            offset: 0.25,
            transform: "rotate(.45deg)",
          },
          {
            offset: 0.72,
            transform: "rotate(.3deg)",
          },
          {
            transform: "none",
          },
        ],
        duration,
        delay,
        "linear",
      );
    }
    return animateElement(
      ".entering-bride .veil",
      [
        {
          transform: "rotate(0deg)",
        },
        {
          offset: 0.42,
          transform: "rotate(1deg)",
        },
        {
          transform: "rotate(0deg)",
        },
      ],
      duration,
      delay,
      easeEntry,
    );
  }
  // Sample the CSS fold at fixed intervals before playing it with the Web Animations API.
  function animatePaperOpening(duration, delay) {
    const scene = welcome.querySelector(".scene");
    const tracks = [
      [".paper-camera", "transform"],
      [".paper-lid", "transform"],
      [".paper-props", "transform"],
      [".paper-surface", "transform"],
      [".paper-back", "transform"],
      [".eave-hinge", "transform"],
      [".couple-fold", "transform"],
      [".tray-left", "transform"],
      [".tray-right", "transform"],
      [".card-shadow", "transform"],
      [".cover-hy", "opacity"],
      [".cover-eave", "opacity"],
      [".cover-rule-top", "opacity"],
      [".cover-rule-bottom", "opacity"],
      [".paper-back .welcome-heading", "opacity"],
      [".floor-ink", "opacity"],
      [".floor-shadow", "opacity"],
      [".paper-edge-shadow", "opacity"],
    ].map(([selector, property]) => ({
      selector: selector,
      property: property,
      style: getComputedStyle(scene.querySelector(selector)),
      keyframes: [],
    }));
    const sampleCount = 24;
    for (let sample = 0; sample <= sampleCount; sample++) {
      const progress = sample / sampleCount;
      scene.style.setProperty("--opening", progress);
      for (const { property: property, style: style, keyframes: keyframes } of tracks)
        keyframes.push({
          [property]: style.getPropertyValue(property),
        });
    }
    return (
      scene.style.removeProperty("--opening"),
      tracks.map(({ selector: selector, keyframes: keyframes }) =>
        animateElement(selector, keyframes, duration, delay, "cubic-bezier(.39,.08,.51,.92)"),
      )
    );
  }
  // A replay increments the revision so a previous run cannot advance the current phase.
  async function unfoldInvitation(focusOpen = false, inside = false) {
    const runId = ++revision;
    if (!inside && window.invitationBook?.closeCover()) {
      settlePhase("welcome", focusOpen ? openButton : null);
      return;
    }
    if ((settlePhase("closed"), shouldSkipMotion())) {
      settlePhase("welcome", focusOpen ? openButton : null);
      return;
    }
    const images = [...welcome.querySelectorAll("img.model, .cover-eave, .cover-hy")];
    if ((await Promise.allSettled(images.map((image) => image.decode())), runId !== revision))
      return;
    setPhase("unfolding");
    const startDelay = 55;
    const unfoldDuration = 790;
    const paperAnimations = animatePaperOpening(unfoldDuration, startDelay);
    animateElement(
      ".red-board",
      [
        {
          opacity: 0,
        },
        {
          opacity: 1,
        },
      ],
      285,
      startDelay + 440,
      easeEntry,
    );
    const entranceStart = startDelay + unfoldDuration;
    const entranceDuration = 1320;
    const buttonDuration = 255;
    const entranceAnimation = animateEntrance(entranceStart, entranceDuration);
    animateElement(
      ".guest-block",
      [
        {
          opacity: 0,
          transform: "translateY(.85cqw)",
        },
        {
          opacity: 1,
          transform: "translateY(0)",
        },
      ],
      255,
      startDelay + 590,
      easeOut,
    );
    const buttonAnimation = animateElement(
      ".open",
      [
        {
          opacity: 0,
          transform: "translate(-50%,3px)",
        },
        {
          opacity: 1,
          transform: "translate(-50%,0)",
        },
      ],
      buttonDuration,
      entranceStart + entranceDuration - buttonDuration,
    );
    try {
      await Promise.all(
        [...paperAnimations, entranceAnimation, buttonAnimation].map(
          (animation) => animation.finished,
        ),
      );
    } catch {
      return;
    }
    if (runId === revision) {
      settlePhase("welcome", focusOpen ? openButton : null);
    }
  }
  function animateDeparture(delay) {
    const walkFrames = [
      {
        translate: "0",
        easing: "ease-in",
      },
      {
        offset: 0.12,
        translate: "4cqw",
      },
      {
        offset: 0.47,
        translate: "19cqw",
      },
      {
        offset: 0.73,
        translate: "31cqw",
        easing: "ease-out",
      },
      {
        translate: "46cqw",
      },
    ];
    for (const selector of [".couple-layer", ".couple-shadow"])
      animateElement(selector, walkFrames, 1560, delay, "linear");
    for (const [selector, stride] of [
      [".couple-step-front", 1.7],
      [".couple-hai-bride-near", 1.25],
    ])
      animateElement(
        selector,
        [
          {
            transform: "none",
          },
          {
            offset: 0.23,
            transform: `translate(${stride}cqw,-.85cqw) rotate(-7deg)`,
          },
          {
            offset: 0.47,
            transform: `translateX(${stride}cqw)`,
          },
          {
            offset: 0.86,
            transform: `translateX(${-stride}cqw) rotate(2deg)`,
          },
          {
            transform: "none",
          },
        ],
        1560,
        delay,
        "linear",
      );
    for (const [selector, stride] of [
      [".couple-step-back", 1.65],
      [".couple-hai-bride-far", 1.2],
    ])
      animateElement(
        selector,
        [
          {
            transform: "none",
          },
          {
            offset: 0.47,
            transform: `translateX(${-stride}cqw)`,
          },
          {
            offset: 0.72,
            transform: `translate(${stride}cqw,-.85cqw) rotate(-7deg)`,
          },
          {
            transform: "none",
          },
        ],
        1560,
        delay,
        "linear",
      );
  }
  function animateCoverExit({ departure: departure, foldAway: foldAway, lowerPage: lowerPage }) {
    const easing = "cubic-bezier(.36,.12,.36,1)";
    const releaseStart = lowerPage + 190;
    const releaseDuration = 680;
    const endStart = releaseStart + releaseDuration - 130;
    const paperBack = welcome.querySelector(".paper-back");
    const initialTransform = getComputedStyle(paperBack).transform;
    paperBack.style.setProperty("--back-release", "-49deg");
    const releasedTransform = getComputedStyle(paperBack).transform;
    paperBack.style.removeProperty("--back-release");
    animateElement(
      ".entering-groom .entering-pose",
      [
        {
          rotate: "y 180deg",
        },
        {
          rotate: "y 0deg",
        },
      ],
      195,
      0,
      easeEntry,
    );
    for (const figure of welcome.querySelectorAll(".entering-figure"))
      animateElement(
        figure,
        [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ],
        105,
        130,
        easeEntry,
      );
    for (const element of welcome.querySelectorAll(".linked-couple .model"))
      animateElement(
        element,
        [
          {
            opacity: 0,
            easing: easeEntry,
          },
          {
            opacity: 1,
            offset: 105 / endStart,
          },
          {
            opacity: 1,
            offset: (releaseStart - 130) / endStart,
            easing: easing,
          },
          {
            opacity: 0,
          },
        ],
        endStart,
        130,
        "linear",
      );
    animateDeparture(departure);
    animateElement(
      ".couple-shadow",
      [
        {
          opacity: 0,
        },
        {
          offset: 0.22,
          opacity: 0.63,
        },
        {
          offset: 0.71,
          opacity: 0.49,
        },
        {
          opacity: 0,
        },
      ],
      1440,
      departure + 25,
      easeEntry,
    );
    for (const [selector, angle, depth, tilt] of [
      [".linked-couple .veil", 0, 0, -4],
      [".bride-tail", 0, 0, -3],
      [".groom-tail", -12, 0.7, 2.5],
    ])
      animateElement(
        selector,
        [
          {
            transform: `translateZ(${depth}px) rotate(${angle}deg)`,
            easing: easeEntry,
          },
          {
            offset: 0.47,
            transform: `translateZ(${depth}px) rotate(${angle + tilt}deg)`,
            easing: easeEntry,
          },
          {
            transform: `translateZ(${depth}px) rotate(${angle}deg)`,
          },
        ],
        1460,
        departure + 115,
        "linear",
      );
    animateElement(
      ".eave-hinge",
      [
        {
          transform: "translateZ(.8px) rotateX(var(--upright))",
        },
        {
          transform: "translate3d(-68cqw,0,-2.5cqw) rotateX(calc(var(--upright) - 8deg))",
        },
      ],
      1350,
      departure + 145,
      easeInOut,
    );
    for (const element of welcome.querySelectorAll(".tray-fold"))
      animateElement(
        element,
        [
          {
            transform: "translateZ(var(--depth)) rotateX(var(--upright))",
          },
          {
            transform: "translateZ(var(--depth)) rotateX(calc(var(--upright) - 97deg))",
          },
        ],
        680,
        foldAway,
        easing,
      );
    animateElement(
      ".floor-fold",
      [
        {
          transform: "rotateX(0deg)",
        },
        {
          transform: "rotateX(4.5deg)",
        },
      ],
      790,
      foldAway + 60,
      easing,
    );
    animateElement(
      paperBack,
      [
        {
          transform: initialTransform,
        },
        {
          transform: releasedTransform,
        },
      ],
      790,
      foldAway + 60,
      easing,
    );
    animateElement(
      ".welcome-heading",
      [
        {
          opacity: 1,
        },
        {
          opacity: 0,
        },
      ],
      495,
      foldAway + 60,
      easeEntry,
    );
    for (const element of [".paper-camera", ".card-shadow"])
      animateElement(
        element,
        [
          {
            translate: "0",
          },
          {
            translate: "0 7.5cqh",
          },
        ],
        740,
        lowerPage,
        easing,
      );
    const layers = welcome.querySelectorAll(
      ".paper-back, .lid-face, .paper-floor, .paper-underlay, .paper-edge, .hinge-crease, .floor-shadow, .tray-fold .model",
    );
    for (const element of layers)
      animateElement(
        element,
        [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ],
        releaseDuration,
        releaseStart,
        easing,
      );
    animateElement(
      ".card-shadow",
      [
        {
          opacity: 1,
        },
        {
          opacity: 0,
        },
      ],
      620,
      lowerPage + 35,
      easing,
    );
    animateElement(
      ".open",
      [
        {
          opacity: 1,
          transform: "translate(-50%,0)",
        },
        {
          opacity: 0,
          transform: "translate(-50%,3px)",
        },
      ],
      290,
    );
    for (const [selector, delay, distance, duration] of [
      [".guest-block", departure, 0.85, 850],
      [".red-board", foldAway + 45, 2.8, 660],
    ])
      animateElement(
        selector,
        [
          {
            opacity: 1,
            transform: "translateY(0)",
          },
          {
            opacity: 0,
            transform: `translateY(${distance}cqh)`,
          },
        ],
        duration,
        delay,
        easing,
      );
  }
  function revealHero(delay) {
    animateElement(
      ".portrait-display",
      [
        {
          opacity: 0,
          transform: "translateY(1.65cqw)",
        },
        {
          opacity: 1,
          transform: "translateY(0)",
        },
      ],
      640,
      delay,
      "cubic-bezier(.26,.52,.31,1)",
    );
    animateElement(
      "#portrait",
      [
        {
          opacity: 0,
        },
        {
          opacity: 1,
        },
      ],
      575,
      delay + 70,
      easeOut,
    );
    for (const [selector, offset, opacity = 1, distance = "12px"] of [
      [".hero-meta", 180],
      [".hero-engraving", 320, "var(--engraving-opacity)", ".55cqw"],
      [".hero-actions", 435],
    ])
      animateElement(
        selector,
        [
          {
            opacity: 0,
            transform: `translateY(${distance})`,
          },
          {
            opacity: opacity,
            transform: "translateY(0)",
          },
        ],
        430,
        delay + offset,
      );
  }
  async function openInvitation() {
    if (invitation.dataset.phase !== "welcome" || window.__THIEP_AUTOSCROLL_MANUAL_START__) return;
    if (window.invitationBook?.isClosed()) {
      if (openButton.disabled) return;
      await window.invitationBook.liftCover();
      return unfoldInvitation(true, true);
    }
    const runId = ++revision;
    if (shouldSkipMotion()) {
      settlePhase("hero", heroNames);
      if (!reducedMotion.matches && hero.animate) {
        hero.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      }
      return;
    }
    invitation.focus({
      preventScroll: true,
    });
    const book = window.invitationBook;
    const opening = book?.enabled();
    if (opening) invitation.dataset.bookOpening = "";
    setPhase("exiting");
    try {
      animateCoverExit({
        departure: 215,
        foldAway: 915,
        lowerPage: 1130,
      });
      if (opening) {
        await Promise.all([...activeAnimations].map(animation => animation.finished));
        if (runId !== revision) return;
        if (book.enabled()) await book.turn(1);
        if (runId !== revision) return;
        delete invitation.dataset.bookState;
        delete invitation.dataset.bookOpening;
        revealHero(0);
      } else revealHero(1345);
      await Promise.all([...activeAnimations].map((animation) => animation.finished));
    } catch {
      return;
    }
    if (runId === revision) {
      settlePhase("hero", heroNames);
      for (const [index, child] of [...heroNames.children].entries())
        animateElement(
          child,
          [
            {
              opacity: 0,
              transform: "translateY(9px)",
            },
            {
              opacity: 1,
              transform: "none",
            },
          ],
          460,
          index * 110,
        );
    }
  }
  function replayInvitation() {
    invitation.scrollIntoView({
      block: "start",
      behavior: "instant",
    });
    invitation.focus({
      preventScroll: true,
    });
    unfoldInvitation(true);
  }
  openButton.addEventListener("click", openInvitation);
  replayButton.addEventListener("click", replayInvitation);
  document.querySelector("#back-to-cover").addEventListener("click", async () => {
    if (invitation.inert || invitation.dataset.bookState || invitation.dataset.phase !== "hero") return;
    const book = window.invitationBook;
    if (!book || shouldSkipMotion()) {
      book?.closeCover();
      settlePhase("welcome", openButton);
      return;
    }
    invitation.inert = true;
    try {
      await book.returnToCover();
    } finally {
      invitation.inert = false;
      book.closeCover();
      settlePhase("welcome", openButton);
    }
  });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    const phase = invitation.dataset.phase;
    phase === "closed" || phase === "unfolding"
      ? (++revision, settlePhase("welcome"))
      : phase === "exiting" && (++revision, settlePhase("hero", heroNames));
  });
  const captureMode = /[?&]capture=1\b/.test(location.search);
  window.__dnvdApp = {
    phase: () => invitation.dataset.phase,
    open: () => openInvitation(),
  };
  function start() {
    captureMode
      ? (document.documentElement.classList.add("thiep-capture"), settlePhase("welcome"))
      : unfoldInvitation();
  }
  if (window.invitationReady) document.addEventListener("thiep:rendered", start, { once: true });
  else start();
})();
