if (
  !(function (pageLocation, browser) {
    var hostname = String(pageLocation.hostname || "").toLowerCase();
    if (true === true) return true;
    if (pageLocation.protocol === "file:" && browser && browser.webdriver) return true;
    try {
      document.documentElement.style.setProperty("display", "none", "important");
    } catch (error) {}
    return false;
  })(location, typeof navigator !== "undefined" ? navigator : null)
)
  throw new Error("loi");
(() => {
  const invitation = document.querySelector("#invitation");
  const book = window.invitationBook;
  book?.onStep((direction, gesture) => transitionToSheet(currentIndex + direction, gesture));
  const journey = document.querySelector("#journey");
  const allSheets = [...invitation.querySelectorAll("[data-sheet]")];
  let sheets = allSheets.slice();
  const quickNav = invitation.querySelector(".quick-navigation");
  const menuToggle = quickNav.querySelector(".quick-menu-toggle");
  const menu = quickNav.querySelector(".quick-menu");
  const menuButtons = [...menu.querySelectorAll("button")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const clipHeadingSheets = new Set(["hero", "loi-moi", "loi-chuc", "loi-cam-on"]);
  const tiltHeadingSheets = new Set(["gia-dinh", "album-anh", "trang-phuc", "qua-mung"]);
  const visitedSheets = new Set();
  const motionTracks = {
    hero: [
      {
        selector: ".hero-actions",
        leaveAt: 0,
        arriveAt: 540,
        distance: 4,
      },
      {
        selector: ".hero-names",
        leaveAt: 35,
        arriveAt: 430,
        distance: 7,
      },
      {
        selector: ".hero-meta",
        leaveAt: 65,
        arriveAt: 345,
        distance: 5,
      },
      {
        selector: ".hero-engraving",
        leaveAt: 65,
        arriveAt: 345,
        distance: 5,
        artwork: true,
      },
      {
        selector: ".portrait-display",
        leaveAt: 125,
        arriveAt: 270,
        distance: 8,
        artwork: true,
      },
    ],
    "loi-moi": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 850,
        distance: 4,
      },
      {
        selector: ".porch-copy .eyebrow",
        leaveAt: 40,
        arriveAt: 270,
        distance: 4,
      },
      {
        selector: ".porch-guest",
        leaveAt: 70,
        arriveAt: 450,
        distance: 6,
      },
      {
        selector: ".porch-message",
        leaveAt: 105,
        arriveAt: 850,
        distance: 6,
      },
      {
        selector: ".porch-art",
        leaveAt: 125,
        arriveAt: 260,
        distance: 5,
        artwork: true,
      },
    ],
    "gia-dinh": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 540,
        distance: 4,
      },
      {
        selector: ".family-title",
        leaveAt: 40,
        arriveAt: 285,
        distance: 7,
      },
      {
        selector: ".family-groom > *",
        leaveAt: 70,
        arriveAt: 345,
        distance: 5,
        stagger: 45,
      },
      {
        selector: ".family-bride > *",
        leaveAt: 100,
        arriveAt: 415,
        distance: 5,
        stagger: 45,
      },
      {
        selector: ".procession-stage",
        leaveAt: 155,
        arriveAt: 285,
        distance: 7,
        artwork: true,
      },
    ],
    "thoi-gian-dia-diem": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 725,
        distance: 4,
      },
      {
        selector: ".event-title, .event-tabs",
        leaveAt: 40,
        arriveAt: 225,
        distance: 6,
        stagger: 75,
      },
      {
        selector: ".event-when > *",
        leaveAt: 95,
        arriveAt: 355,
        distance: 6,
        stagger: 65,
      },
      {
        selector: ".event-place > *",
        leaveAt: 145,
        arriveAt: 595,
        distance: 5,
        stagger: 55,
      },
    ],
    "thong-tin-tiec-cuoi": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 820,
        distance: 4,
      },
      {
        selector: ".event-title, .reception-invite, .event-tabs",
        leaveAt: 40,
        arriveAt: 225,
        distance: 5,
        stagger: 65,
      },
      {
        selector: ".event-when > *",
        leaveAt: 95,
        arriveAt: 405,
        distance: 6,
        stagger: 75,
      },
      {
        selector: ".event-place > *",
        leaveAt: 150,
        arriveAt: 635,
        distance: 5,
        stagger: 55,
      },
    ],
    "lich-trinh": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 1055,
        distance: 4,
      },
      {
        selector: ".schedule-heading > *, .schedule-tabs",
        leaveAt: 40,
        arriveAt: 235,
        distance: 6,
        stagger: 65,
      },
      {
        selector: "[data-schedule-row]:not([hidden])",
        leaveAt: 85,
        arriveAt: 420,
        distance: 7,
        stagger: 70,
      },
    ],
    "album-anh": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 610,
        distance: 4,
      },
      {
        selector: ".album-title",
        leaveAt: 55,
        arriveAt: 220,
        distance: 5,
      },
    ],
    "trang-phuc": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 1080,
        distance: 4,
      },
      {
        selector: ".dress-heading > *",
        leaveAt: 40,
        arriveAt: 220,
        distance: 5,
        stagger: 70,
      },
      {
        selector: ".dress-palette h3",
        leaveAt: 75,
        arriveAt: 420,
        distance: 5,
      },
      {
        selector: ".dress-hy",
        leaveAt: 75,
        arriveAt: 420,
        distance: 5,
        artwork: true,
      },
      {
        selector: ".dress-note",
        leaveAt: 105,
        arriveAt: 690,
        distance: 6,
      },
    ],
    "loi-chuc": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 630,
        distance: 4,
      },
      {
        selector: ".wish-heading h2",
        leaveAt: 55,
        arriveAt: 215,
        distance: 5,
      },
      {
        selector: ".wish-note",
        leaveAt: 60,
        arriveAt: 650,
        distance: 5,
      },
      {
        selector: "#wish-author",
        leaveAt: 95,
        arriveAt: 1040,
        distance: 4,
      },
      {
        selector: ".wish-actions",
        leaveAt: 70,
        arriveAt: 610,
        distance: 4,
      },
    ],
    "xac-nhan-tham-du": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 870,
        distance: 4,
      },
      {
        selector: ".reply-heading > *",
        leaveAt: 45,
        arriveAt: 220,
        distance: 5,
        stagger: 65,
      },
      {
        selector: ".reply-form > *",
        leaveAt: 70,
        arriveAt: 350,
        distance: 4,
        stagger: 55,
      },
      {
        selector: ".reply-note, .reply-feedback",
        leaveAt: 35,
        arriveAt: 590,
        distance: 5,
        stagger: 45,
      },
    ],
    "qua-mung": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 870,
        distance: 4,
      },
      {
        selector: ".gift-heading > *",
        leaveAt: 35,
        arriveAt: 220,
        distance: 5,
        stagger: 70,
      },
      {
        selector: ".gift-envelope span",
        leaveAt: 70,
        arriveAt: 490,
        distance: 4,
        stagger: 95,
      },
    ],
    "loi-cam-on": [
      {
        selector: ".page-nav",
        leaveAt: 0,
        arriveAt: 1240,
        distance: 4,
      },
      {
        selector: ".thanks-heading h2",
        leaveAt: 40,
        arriveAt: 265,
        distance: 5,
      },
      {
        selector: ".thanks-message",
        leaveAt: 65,
        arriveAt: 600,
        distance: 5,
      },
      {
        selector: ".thanks-farewell",
        leaveAt: 90,
        arriveAt: 875,
        distance: 5,
      },
      {
        selector: ".thanks-signature",
        leaveAt: 105,
        arriveAt: 1320,
        distance: 5,
      },
    ],
  };
  let currentIndex = 0;
  let transition = null;
  let pointerStart;
  function revealGestures(sheet) {
    for (const gesture of sheet.querySelectorAll("[data-gesture]"))
      gesture.classList.add("in-view");
  }
  function scheduleGestures(sheet) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!(sheet !== sheets[currentIndex] || sheet.hidden || transition)) {
          revealGestures(sheet);
        }
      }),
    );
  }
  function markCurrentPage(index) {
    for (const button of menuButtons)
      button.getAttribute("aria-controls") === sheets[index].id
        ? button.setAttribute("aria-current", "page")
        : button.removeAttribute("aria-current");
  }
  function setMenuOpen(expanded, restoreFocus = false) {
    if (
      (menuToggle.setAttribute("aria-expanded", String(expanded)),
      (menu.hidden = !expanded),
      expanded)
    ) {
      const selectedButton = menu.querySelector('[aria-current="page"]');
      menu.scrollTop =
        selectedButton.offsetTop - (menu.clientHeight - selectedButton.offsetHeight) / 2;
      if (restoreFocus) {
        selectedButton.focus({
          preventScroll: true,
        });
      }
    } else
      restoreFocus &&
        menuToggle.focus({
          preventScroll: true,
        });
  }
  function activateSheet(index, focusHeading = true) {
    currentIndex = index;
    book?.update(index, sheets.length);
    markCurrentPage(index);
    for (const [sheetIndex, sheet] of sheets.entries()) {
      const isActive = sheetIndex === index;
      if (
        ((sheet.hidden = !isActive),
        (sheet.inert = !isActive),
        sheet.setAttribute("aria-hidden", String(!isActive)),
        sheet.classList.remove("page-outgoing"),
        !isActive)
      )
        for (const gesture of sheet.querySelectorAll(".in-view"))
          gesture.classList.remove("in-view");
    }
    const activeSheet = sheets[index];
    visitedSheets.add(activeSheet);
    scheduleGestures(activeSheet);
    if (focusHeading) {
      activeSheet.querySelector("h2").focus({
        preventScroll: true,
      });
    }
  }
  function cancelTransition() {
    if (transition) {
      for (const animation of transition.animations) animation.cancel();
      transition.bridge?.remove();
      transition = null;
    }
  }
  function syncMotionPreference() {
    if ((journey.classList.toggle("journey-motion", !reducedMotion.matches), reducedMotion.matches))
      for (const animation of transition?.animations ?? []) animation.finish();
  }
  function animateSheetContent(sheet, entering, skipArtwork = false, revisiting = false) {
    return motionTracks[sheet.id]
      .filter((track) => (!skipArtwork && !revisiting) || !track.artwork)
      .flatMap(
        ({
          selector: selector,
          leaveAt: leaveAt,
          arriveAt: arriveAt,
          distance: distance,
          stagger = 0,
          artwork = false,
        }) =>
          [...sheet.querySelectorAll(selector)].map((element, index) => {
            const computed = getComputedStyle(element);
            const isHeading = element.matches("h2:not(.eyebrow), .porch-guest");
            const baseTransform = computed.transform === "none" ? "" : computed.transform;
            const visibleFrame = {
              opacity: Number(computed.opacity),
              transform: baseTransform || "none",
            };
            const enterDistance = isHeading ? 34 : Math.max(20, distance * 3.1);
            const exitDistance = isHeading ? 27 : Math.max(15, distance * 2.4);
            const offset = entering ? enterDistance : -exitDistance;
            const artworkOffset = artwork ? (entering ? distance : -distance) : offset;
            const translate = (displacement) =>
              `translateY(${displacement}px) ${baseTransform}`.trim();
            const hiddenFrame = {
              opacity: 0,
              transform: translate(artworkOffset),
            };
            const intermediateFrame = {
              opacity: visibleFrame.opacity * 0.9,
              transform: translate(artworkOffset * 0.46),
              offset: 0.54,
            };
            if (isHeading && !revisiting && clipHeadingSheets.has(sheet.id)) {
              const angle = entering ? 27 : -24;
              hiddenFrame.transform = `translateX(${angle}px) ${baseTransform}`.trim();
              intermediateFrame.transform = `translateX(${angle / 2}px) ${baseTransform}`.trim();
              hiddenFrame.opacity = visibleFrame.opacity * 0.23;
              intermediateFrame.opacity = visibleFrame.opacity;
              visibleFrame.clipPath = "inset(-.28em -.4em -.42em -.4em)";
              hiddenFrame.clipPath = entering
                ? "inset(-.28em 77% -.42em -.4em)"
                : "inset(-.28em -.4em -.42em 100%)";
              intermediateFrame.clipPath = entering
                ? "inset(-.28em 23% -.42em -.4em)"
                : "inset(-.28em -.4em -.42em 38%)";
            } else if (isHeading && !revisiting && tiltHeadingSheets.has(sheet.id)) {
              const transform = (rotation, displacement) =>
                `perspective(620px) translateY(${displacement}px) rotateX(${rotation}deg) ${baseTransform}`.trim();
              visibleFrame.transform = transform(0, 0);
              hiddenFrame.transform = transform(entering ? -30 : 20, entering ? 30 : -23);
              intermediateFrame.transform = transform(entering ? -10 : 8, entering ? 13 : -9);
            }
            const frames = artwork
              ? entering
                ? [hiddenFrame, visibleFrame]
                : [visibleFrame, hiddenFrame]
              : entering
                ? [hiddenFrame, intermediateFrame, visibleFrame]
                : [visibleFrame, intermediateFrame, hiddenFrame];
            let arrivalDelay = arriveAt + index * stagger;
            let departureDelay = leaveAt + index * stagger * 0.42;
            return (
              skipArtwork
                ? (arrivalDelay =
                    290 + (arriveAt - 205) * 0.67 + index * Math.min(stagger * 1.44, 115))
                : artwork || (arrivalDelay = Math.max(355, arriveAt + 85) + index * stagger * 1.44),
              revisiting &&
                (arrivalDelay =
                  Math.min(680, 335 + (arriveAt - 205) * 0.5) + index * Math.min(stagger, 75)),
              artwork ||
                (departureDelay = isHeading
                  ? 70
                  : Math.min(135, leaveAt * 0.63 + index * stagger * 0.27)),
              element.animate(frames, {
                duration: entering ? (artwork ? 475 : isHeading ? 900 : 750) : artwork ? 485 : 560,
                delay: entering ? arrivalDelay : departureDelay,
                easing: entering ? "cubic-bezier(.35,.15,.29,1)" : "cubic-bezier(.42,.06,.55,1)",
                fill: "both",
              })
            );
          }),
      );
  }
  function createRoadBridge(outgoing, incoming) {
    const oldRoad = outgoing.querySelector("[data-fold-road]");
    const newRoad = incoming.querySelector("[data-fold-road]");
    const startElement = oldRoad ?? outgoing.querySelector(".procession-road");
    const endElement = newRoad ?? incoming.querySelector(".procession-road");
    if (!startElement && !endElement)
      return {
        bridge: null,
        animations: [],
      };
    const bounds = invitation.getBoundingClientRect();
    const startRect = (startElement ?? endElement).getBoundingClientRect();
    const endRect = (endElement ?? startElement).getBoundingClientRect();
    const forward = sheets.indexOf(incoming) > sheets.indexOf(outgoing) ? 1 : -1;
    const travel = Math.round(bounds.width * 0.13) * forward;
    const bridge = document.createElement("div");
    bridge.className = "scene-bridge scene-bridge-fold";
    bridge.setAttribute("aria-hidden", "true");
    invitation.append(bridge);
    function cloneRoad(source, rect) {
      const clone = source.cloneNode();
      return (
        clone.removeAttribute("data-fold-road"),
        clone.removeAttribute("class"),
        Object.assign(clone.style, {
          left: rect.left - bounds.left + "px",
          top: rect.top - bounds.top + "px",
          width: rect.width + "px",
          height: rect.height + "px",
          transformOrigin: "50% 80%",
        }),
        bridge.append(clone),
        clone
      );
    }
    const animations = [];
    if (oldRoad) {
      const outgoingClone = cloneRoad(oldRoad, startRect);
      animations.push(
        outgoingClone.animate(
          [
            {
              opacity: 1,
              transform: "none",
            },
            {
              offset: 0.31,
              opacity: 1,
              transform: "none",
            },
            {
              offset: 0.76,
              opacity: 0.88,
              transform: `translate(${-travel}px, ${(endRect.top - startRect.top) * 0.5}px) scaleY(.77)`,
            },
            {
              opacity: 0,
              transform: `translate(${-2 * travel}px, ${endRect.top - startRect.top}px) scaleY(.67)`,
            },
          ],
          {
            duration: 1e3,
            easing: "cubic-bezier(.38,.07,.3,1)",
            fill: "both",
          },
        ),
      );
      animations.push(
        oldRoad.animate(
          [
            {
              opacity: 0,
            },
            {
              opacity: 0,
            },
          ],
          {
            duration: 1400,
            fill: "both",
          },
        ),
      );
    }
    if (newRoad) {
      const incomingClone = cloneRoad(newRoad, endRect);
      animations.push(
        incomingClone.animate(
          [
            {
              opacity: 0,
              clipPath: "inset(0 63% 0 0)",
              transform: `translate(${travel}px, ${(startRect.top - endRect.top) * 0.36}px) scaleY(.33)`,
            },
            {
              offset: 0.19,
              opacity: 0.85,
            },
            {
              offset: 0.78,
              opacity: 1,
              clipPath: "inset(0 0 0 0)",
              transform: "none",
            },
            {
              opacity: 0,
              clipPath: "inset(0 0 0 0)",
              transform: "none",
            },
          ],
          {
            duration: 800,
            delay: oldRoad ? 425 : 355,
            easing: "cubic-bezier(.32,.08,.26,1)",
            fill: "both",
          },
        ),
      );
      animations.push(
        newRoad.animate(
          [
            {
              opacity: 0,
            },
            {
              opacity: 1,
            },
          ],
          {
            duration: 165,
            delay: oldRoad ? 1060 : 990,
            fill: "both",
          },
        ),
      );
    }
    return {
      bridge: bridge,
      animations: animations,
    };
  }
  function prepareBridge(outgoing, incoming) {
    return outgoing.dataset.event ||
      incoming.dataset.event ||
      outgoing.classList.contains("story-page") ||
      incoming.classList.contains("story-page")
      ? createRoadBridge(outgoing, incoming)
      : {
          bridge: null,
          animations: [],
        };
  }
  function animateEventSheets(outgoing, incoming) {
    const animations = [];
    const fromCeremony = outgoing.classList.contains("ceremony-page");
    const toReception = incoming.classList.contains("reception-page");
    const easing = "cubic-bezier(.33,.12,.24,1)";
    function animatePart(sheet, selector, frames, duration, delay = 0) {
      animations.push(
        sheet.querySelector(selector).animate(frames, {
          duration: duration,
          delay: delay,
          easing: easing,
          fill: "both",
        }),
      );
    }
    if (
      (fromCeremony &&
        toReception &&
        (animatePart(
          outgoing,
          ".event-couple",
          [
            {
              translate: "0 0",
            },
            {
              offset: 0.27,
              translate: "11cqw -1cqw",
            },
            {
              offset: 0.58,
              translate: "36cqw -3.4cqw",
            },
            {
              translate: "111cqw -5cqw",
            },
          ],
          900,
          95,
        ),
        animatePart(
          outgoing,
          ".event-veil",
          [
            {
              rotate: "0deg",
            },
            {
              offset: 0.42,
              rotate: "8deg",
            },
            {
              rotate: "-2deg",
            },
          ],
          780,
          145,
        ),
        animatePart(
          outgoing,
          ".event-eave",
          [
            {
              translate: "0 0",
            },
            {
              translate: "-7cqw 0",
            },
          ],
          780,
          250,
        )),
      outgoing.classList.contains("reception-page"))
    )
      for (const [selector, delay] of [
        [".banquet-setting-right", 40],
        [".banquet-setting-left", 70],
        [".banquet-card", 105],
        [".banquet-tabletop", 155],
        [".banquet-legs", 215],
      ])
        animatePart(
          outgoing,
          selector,
          [
            {
              opacity: 1,
              transform: "perspective(440px) rotateX(0deg)",
            },
            {
              opacity: 0,
              transform: "perspective(440px) translateY(6px) rotateX(-46deg)",
            },
          ],
          430,
          delay,
        );
    if (
      (incoming.classList.contains("ceremony-page") &&
        (animatePart(
          incoming,
          ".event-eave",
          [
            {
              opacity: 0,
              translate: "12px 4px",
              scale: "1 .91",
            },
            {
              opacity: 1,
              translate: "0 0",
              scale: "1 1",
            },
          ],
          650,
          480,
        ),
        animatePart(
          incoming,
          ".event-couple",
          [
            {
              opacity: 0,
              translate: "-14cqw 8px",
              scale: "1 .93",
            },
            {
              opacity: 1,
              translate: "0 0",
              scale: "1 1",
            },
          ],
          710,
          575,
        ),
        animatePart(
          incoming,
          ".event-veil",
          [
            {
              rotate: "12deg",
            },
            {
              rotate: "0deg",
            },
          ],
          720,
          660,
        )),
      toReception)
    ) {
      const tracks = [
        [".banquet-legs", 430, 550, 42],
        [".banquet-tabletop", 495, 570, 56],
        [".banquet-card", 625, 500, 44],
        [".banquet-setting-left", 680, 480, 35],
        [".banquet-setting-right", 725, 480, 32],
      ];
      for (const [selector, delay, duration, angle] of tracks)
        animatePart(
          incoming,
          selector,
          [
            {
              opacity: 0,
              transform: `perspective(440px) translateY(8px) rotateX(-${angle}deg) scaleY(.88)`,
            },
            {
              opacity: 1,
              transform: "perspective(440px) translateY(0) rotateX(0deg) scaleY(1)",
            },
          ],
          duration,
          delay,
        );
      animatePart(
        incoming,
        ".reception-backdrop",
        [
          {
            opacity: 0,
          },
          {
            opacity: "var(--backdrop-ink)",
          },
        ],
        710,
        310,
      );
    }
    return animations;
  }
  function animateScheduleElements(outgoing, incoming) {
    const animations = [];
    const easing = "cubic-bezier(.29,.11,.25,1)";
    function addAnimation(element, frames, duration, delay = 0) {
      animations.push(
        element.animate(frames, {
          duration: duration,
          delay: delay,
          easing: easing,
          fill: "both",
        }),
      );
    }
    if (incoming.classList.contains("schedule-page")) {
      for (const [className, direction, delay] of [
        ["schedule-bride", -1, 440],
        ["schedule-groom", 1, 335],
      ]) {
        const figure = incoming.querySelector("." + className);
        addAnimation(
          figure,
          [
            {
              opacity: 0,
              translate: `${direction * 24}cqw 4.5cqw`,
              rotate: `${direction * 7}deg`,
            },
            {
              offset: 0.71,
              opacity: 1,
              translate: `${direction * 2}cqw .4cqw`,
              rotate: `${direction * -1.5}deg`,
            },
            {
              opacity: 1,
              translate: "0 0",
              rotate: "0deg",
            },
          ],
          770,
          delay,
        );
        addAnimation(
          figure.querySelector(".reach-paper"),
          [
            {
              opacity: 0,
            },
            {
              offset: 0.34,
              opacity: 1,
            },
            {
              offset: 0.8,
              opacity: 1,
            },
            {
              opacity: 0,
            },
          ],
          1265 - delay,
          delay,
        );
      }
      for (const paper of incoming.querySelectorAll(".clasp-paper"))
        addAnimation(
          paper,
          [
            {
              opacity: 0,
            },
            {
              opacity: 1,
            },
          ],
          240,
          1e3,
        );
    }
    if (outgoing.classList.contains("schedule-page")) {
      for (const paper of outgoing.querySelectorAll(".clasp-paper"))
        addAnimation(
          paper,
          [
            {
              opacity: 1,
            },
            {
              opacity: 0,
            },
          ],
          420,
          185,
        );
      for (const [index, arm] of [...outgoing.querySelectorAll(".schedule-arm")].entries())
        addAnimation(
          arm,
          [
            {
              opacity: 1,
              translate: "0 0",
            },
            {
              opacity: 0,
              translate: `${index ? 13 : -13}cqw 8px`,
            },
          ],
          580,
          225 + index * 45,
        );
    }
    if (incoming.classList.contains("album-page")) {
      addAnimation(
        incoming.querySelector(".album-print"),
        [
          {
            opacity: 0,
            transform: "translateY(12px) rotateX(-18deg)",
          },
          {
            opacity: 1,
            transform: "translateY(0) rotateX(0)",
          },
        ],
        620,
        265,
      );
      for (const [index, tile] of [...incoming.querySelectorAll(".album-tile")].entries())
        addAnimation(
          tile,
          [
            {
              opacity: 0,
              transform: "translateY(7px) rotateX(-28deg)",
            },
            {
              opacity: 1,
              transform: "translateY(0) rotateX(0)",
            },
          ],
          400,
          540 + 65 * index,
        );
      addAnimation(
        incoming.querySelector(".album-more"),
        [
          {
            opacity: 0,
            transform: "translateY(4px)",
          },
          {
            opacity: 1,
            transform: "translateY(0)",
          },
        ],
        340,
        780,
      );
    }
    if (outgoing.classList.contains("album-page")) {
      for (const [index, tile] of [...outgoing.querySelectorAll(".album-tile")].reverse().entries())
        addAnimation(
          tile,
          [
            {
              opacity: 1,
              transform: "translateY(0) rotateX(0)",
            },
            {
              opacity: 0,
              transform: "translateY(4px) rotateX(-20deg)",
            },
          ],
          315,
          45 + 38 * index,
        );
      addAnimation(
        outgoing.querySelector(".album-print"),
        [
          {
            opacity: 1,
            transform: "translateY(0) rotateX(0)",
          },
          {
            opacity: 0,
            transform: "translateY(9px) rotateX(-13deg)",
          },
        ],
        455,
        145,
      );
      addAnimation(
        outgoing.querySelector(".album-more"),
        [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ],
        300,
      );
    }
    return animations;
  }
  function animatePageDetails(outgoing, incoming) {
    const animations = [];
    const easing = "cubic-bezier(.29,.12,.25,1)";
    function staggerElements(
      sheet,
      selector,
      getHiddenFrame,
      entering,
      duration,
      delay,
      stagger = 0,
    ) {
      for (const [index, element] of [...sheet.querySelectorAll(selector)].entries()) {
        const visibleFrame = {
          opacity: 1,
          translate: "0 0",
          rotate: "x 0deg",
        };
        const hiddenFrame = {
          opacity: 0,
          ...getHiddenFrame(index),
        };
        animations.push(
          element.animate(entering ? [hiddenFrame, visibleFrame] : [visibleFrame, hiddenFrame], {
            duration: duration,
            delay: delay + index * stagger,
            easing: easing,
            fill: "both",
          }),
        );
      }
    }
    if (
      (incoming.classList.contains("dress-page") &&
        (staggerElements(
          incoming,
          "[data-dress-swatch]",
          () => ({
            translate: "0 9px",
            rotate: "x 26deg",
          }),
          true,
          545,
          500,
          85,
        ),
        staggerElements(
          incoming,
          ".dress-garment",
          (index) => ({
            translate: `${index === 0 ? -14 : 14}px 12px`,
            rotate: index === 0 ? "3deg" : "-3deg",
          }),
          true,
          745,
          650,
          65,
        )),
      outgoing.classList.contains("dress-page") &&
        (staggerElements(
          outgoing,
          "[data-dress-swatch]",
          () => ({
            translate: "0 6px",
            rotate: "x -25deg",
          }),
          false,
          430,
          75,
          45,
        ),
        staggerElements(
          outgoing,
          ".dress-art",
          () => ({
            translate: "22px 14px",
            rotate: "0deg",
          }),
          false,
          550,
          145,
        )),
      incoming.classList.contains("wish-page"))
    ) {
      staggerElements(
        incoming,
        ".wish-board-art",
        () => ({
          translate: "0 13px",
          rotate: "x -13deg",
        }),
        true,
        600,
        250,
      );
      staggerElements(
        incoming,
        ".wish-paper",
        () => ({
          translate: "0 8px",
          rotate: "x -11deg",
        }),
        true,
        470,
        425,
      );
      const svg = incoming.querySelector(".wish-ink");
      const viewBoxWidth = svg.viewBox.baseVal.width;
      const paths = [...svg.querySelectorAll("path")].map((path) => ({
        path: path,
        length: path.getTotalLength(),
      }));
      const duration = 1080;
      const delay = 605;
      const gap = 0.018;
      const totalLength = paths.reduce((sum, segment) => sum + segment.length, 0);
      const availableTime = 0.8 - paths.length * gap;
      const keyframes = [
        {
          opacity: 0,
          transform: "translate(12px, -6px)",
        },
      ];
      let progress = 0.1;
      for (const { path: path, length: length } of paths) {
        const start = progress + gap;
        const fraction = (availableTime * length) / totalLength;
        animations.push(
          path.animate(
            [
              {
                strokeDashoffset: 1,
              },
              {
                strokeDashoffset: 0,
              },
            ],
            {
              duration: duration * fraction,
              delay: delay + duration * start,
              fill: "both",
            },
          ),
        );
        const steps = Math.ceil(length / 3);
        for (let step = 0; step <= steps; step++) {
          const ratio = step / steps;
          const { x: point, y: nextPoint } = path.getPointAtLength(length * ratio);
          keyframes.push({
            offset: start + fraction * ratio,
            opacity: 1,
            transform: `translate(calc(var(--ink-size) * ${point / viewBoxWidth - 1}), calc(var(--ink-size) * ${nextPoint / viewBoxWidth - 1}))`,
          });
        }
        progress = start + fraction;
      }
      keyframes.push({
        opacity: 1,
        transform: "none",
      });
      animations.push(
        incoming.querySelector(".wish-brush").animate(keyframes, {
          duration: duration,
          delay: delay,
          fill: "both",
        }),
      );
    }
    if (outgoing.classList.contains("wish-page")) {
      staggerElements(
        outgoing,
        ".wish-writing",
        () => ({
          translate: "12px -6px",
        }),
        false,
        285,
        60,
      );
      staggerElements(
        outgoing,
        ".wish-paper",
        () => ({
          translate: "0 9px",
          rotate: "x -12deg",
        }),
        false,
        460,
        140,
      );
      staggerElements(
        outgoing,
        ".wish-board-art",
        () => ({
          translate: "0 8px",
          rotate: "x -12deg",
        }),
        false,
        460,
        190,
      );
    }
    if (incoming.classList.contains("reply-page")) {
      staggerElements(
        incoming,
        ".reply-panel",
        () => ({
          translate: "0 10px",
        }),
        true,
        570,
        265,
      );
      staggerElements(
        incoming,
        ".reply-ground",
        () => ({
          translate: "-12px 8px",
          rotate: "x -15deg",
        }),
        true,
        575,
        260,
      );
      staggerElements(
        incoming,
        ".reply-eave",
        () => ({
          translate: "10px 0",
          rotate: "y -14deg",
        }),
        true,
        560,
        260,
      );
      staggerElements(
        incoming,
        ".reply-couple",
        () => ({
          translate: "4px 8px",
          rotate: "x 8deg",
        }),
        true,
        615,
        380,
      );
      staggerElements(
        incoming,
        ".reply-guests",
        () => ({
          translate: "-11px 6px",
          rotate: "x 7deg",
        }),
        true,
        620,
        455,
      );
    }
    if (outgoing.classList.contains("reply-page")) {
      staggerElements(
        outgoing,
        ".reply-panel",
        () => ({
          translate: "0 8px",
        }),
        false,
        480,
        110,
      );
      staggerElements(
        outgoing,
        ".reply-figures",
        () => ({
          translate: "0 7px",
          rotate: "x 8deg",
        }),
        false,
        475,
        115,
        22,
      );
      staggerElements(
        outgoing,
        ".reply-eave, .reply-ground",
        () => ({
          translate: "0 8px",
          rotate: "x -14deg",
        }),
        false,
        500,
        150,
        24,
      );
    }
    if (incoming.classList.contains("thanks-page")) {
      staggerElements(
        incoming,
        ".thanks-step",
        () => ({
          translate: "0 10px",
          rotate: "x -26deg",
        }),
        true,
        620,
        370,
      );
    }
    if (outgoing.classList.contains("thanks-page")) {
      staggerElements(
        outgoing,
        ".thanks-figures",
        () => ({
          translate: "0 7px",
        }),
        false,
        515,
        105,
      );
      staggerElements(
        outgoing,
        ".thanks-step",
        () => ({
          translate: "0 7px",
          rotate: "x -22deg",
        }),
        false,
        495,
        160,
      );
    }
    for (const [sheet, entering] of [
      [outgoing, false],
      [incoming, true],
    ]) {
      const element = sheet.querySelector(".reply-lantern");
      if (element) {
        const visibleFrame = {
          opacity: 1,
          transform: "none",
        };
        const hiddenFrame = {
          opacity: 0,
          transform: "translateY(-12px) rotate(-6deg)",
        };
        animations.push(
          element.animate(
            entering
              ? [
                  hiddenFrame,
                  {
                    offset: 0.65,
                    opacity: 1,
                    transform: "rotate(3deg)",
                  },
                  visibleFrame,
                ]
              : [visibleFrame, hiddenFrame],
            {
              duration: entering ? 780 : 520,
              delay: entering ? 440 : 100,
              easing: easing,
              fill: "both",
            },
          ),
        );
      }
      for (const [index, item] of [...sheet.querySelectorAll(".gift-envelope img")].entries()) {
        const visibleFrame = {
          opacity: 1,
          transform: "perspective(720px) translateY(0) rotateX(0deg)",
        };
        const hiddenFrame = {
          opacity: 0,
          transform: "perspective(720px) translateY(10px) rotateX(-22deg)",
        };
        animations.push(
          item.animate(entering ? [hiddenFrame, visibleFrame] : [visibleFrame, hiddenFrame], {
            duration: entering ? 650 : 510,
            delay: entering ? 535 + index * 110 : 135 - index * 45,
            easing: easing,
            fill: "both",
          }),
        );
      }
    }
    return animations;
  }
  function buildTransitionEffects(outgoing, incoming) {
    const heroSheet = sheets[0];
    if (outgoing === heroSheet || incoming === heroSheet) {
      const frames = [
        {
          clipPath: "inset(0 0 0 0)",
        },
        {
          clipPath: "inset(100% 0 0 0)",
        },
      ];
      return [
        heroSheet
          .querySelector("#portrait")
          .animate(outgoing === heroSheet ? frames : frames.reverse(), {
            duration: outgoing === heroSheet ? 545 : 640,
            delay: outgoing === heroSheet ? 90 : 245,
            easing: "cubic-bezier(.44,.04,.3,1)",
            fill: "both",
          }),
      ];
    }
    const element = outgoing.querySelector(".procession-group");
    const animations = [
      ...animateScheduleElements(outgoing, incoming),
      ...animatePageDetails(outgoing, incoming),
    ];
    return (
      (outgoing.dataset.event || incoming.dataset.event) &&
        animations.push(...animateEventSheets(outgoing, incoming)),
      element &&
        animations.push(
          element.animate(
            [
              {
                transform: "translate(0, 0)",
                opacity: getComputedStyle(element).opacity,
              },
              {
                transform: "translate(13px, -3px)",
                opacity: 0,
              },
            ],
            {
              duration: 540,
              delay: 85,
              easing: "cubic-bezier(.45,.05,.37,1)",
              fill: "both",
            },
          ),
        ),
      animations
    );
  }
  let extraAnimations = [];
  function cancelExtraAnimations() {
    for (const animation of extraAnimations) animation.cancel();
    extraAnimations = [];
  }
  function animateThanks(sheet) {
    const figures = sheet.querySelector(".thanks-figures");
    return figures
      ? [
          figures.animate(
            [
              {
                opacity: 0,
                scale: "1 1.05",
                easing: "ease-out",
              },
              {
                offset: 0.32,
                opacity: 1,
                scale: "1 1.05",
                easing: "cubic-bezier(.42,.06,.35,1)",
              },
              {
                offset: 0.84,
                opacity: 1,
                scale: "1 1",
              },
              {
                opacity: 1,
                scale: "1 1",
              },
            ],
            {
              duration: 1060,
              delay: 450,
              fill: "both",
            },
          ),
        ]
      : [];
  }
  function jumpToSheet(index) {
    if (invitation.dataset.bookState) return;
    const target = sheets[index];
    if (!target || invitation.dataset.phase !== "hero") return;
    const changed = index !== currentIndex || transition;
    const visited = visitedSheets.has(target);
    if (
      (cancelTransition(),
      cancelExtraAnimations(),
      activateSheet(index),
      !(!changed || reducedMotion.matches || typeof invitation.animate != "function"))
    ) {
      extraAnimations = [
        ...animateSheetContent(target, true, true, visited),
        ...animateThanks(target),
      ];
      for (const animation of extraAnimations)
        animation.finished.then(
          () => animation.cancel(),
          () => {},
        );
    }
  }
  // Only the active transition may commit its target after animations finish.
  async function transitionToSheet(index, gesture) {
    if (
      !sheets[index] ||
      invitation.dataset.phase !== "hero" ||
      transition ||
      index === currentIndex
    )
      return;
    if ((cancelExtraAnimations(), typeof invitation.animate != "function")) {
      activateSheet(index);
      return;
    }
    if (reducedMotion.matches) {
      activateSheet(index);
      sheets[index].animate(
        [
          {
            opacity: 0.64,
          },
          {
            opacity: 1,
          },
        ],
        {
          duration: 260,
          easing: "ease-out",
        },
      );
      return;
    }
    const outgoing = sheets[currentIndex];
    const incoming = sheets[index];
    if (book?.enabled()) {
      const pending = { next: index, animations: [] };
      transition = pending;
      outgoing.inert = true;
      const committed = await book.turn(Math.sign(index - currentIndex), outgoing, gesture);
      if (transition !== pending) return;
      if (committed) {
        outgoing.hidden = true;
        incoming.hidden = false;
        invitation.dataset.bookState = "arriving";
        if (book.enabled()) {
          // The outgoing artwork is already folded. Build only the incoming effects.
          const blank = document.createElement("div");
          pending.animations = [
            ...animateSheetContent(incoming, true),
            ...buildTransitionEffects(blank, incoming),
            ...animateThanks(incoming),
            incoming.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 }),
          ];
          for (const animation of pending.animations) animation.playbackRate = 1.4;
          revealGestures(incoming);
          await Promise.allSettled(pending.animations.map(animation => animation.finished));
        }
        if (transition !== pending) return;
        activateSheet(index, menu.hidden);
      } else outgoing.inert = false;
      cancelTransition();
      delete invitation.dataset.bookState;
      return;
    }
    const visited = visitedSheets.has(incoming);
    outgoing.inert = true;
    incoming.hidden = false;
    outgoing.classList.add("page-outgoing");
    markCurrentPage(index);
    const bridgeEffects = prepareBridge(outgoing, incoming);
    const ceremonyToReception =
      outgoing.classList.contains("ceremony-page") && incoming.classList.contains("reception-page");
    const fadeOut = outgoing.animate(
      [
        {
          opacity: 1,
        },
        {
          opacity: 0,
        },
      ],
      {
        duration: 595,
        delay: ceremonyToReception ? 360 : 290,
        easing: "cubic-bezier(.45,.08,.34,1)",
        fill: "both",
      },
    );
    const fadeIn = incoming.animate(
      [
        {
          opacity: 0,
        },
        {
          opacity: 1,
        },
      ],
      {
        duration: visited ? 380 : 310,
        delay: ceremonyToReception ? 380 : 245,
        easing: "cubic-bezier(.32,.08,.3,1)",
        fill: "both",
      },
    );
    const animations = [
      fadeOut,
      fadeIn,
      ...animateSheetContent(outgoing, false),
      ...animateSheetContent(incoming, true, false, visited),
      ...bridgeEffects.animations,
      ...buildTransitionEffects(outgoing, incoming),
      ...animateThanks(incoming),
    ];
    const pending = {
      next: index,
      animations: animations,
      bridge: bridgeEffects.bridge,
    };
    transition = pending;
    incoming.id === "gia-dinh" || incoming.id === "loi-moi"
      ? revealGestures(incoming)
      : fadeOut.finished.then(
          () => {
            if (transition === pending) {
              revealGestures(incoming);
            }
          },
          () => {},
        );
    await Promise.allSettled(animations.map((animation) => animation.finished));
    if (transition === pending) {
      activateSheet(index, menu.hidden);
      cancelTransition();
    }
  }
  invitation.addEventListener("invitation:phase", (event) => {
    if (event.detail === "hero") {
      journey.hidden = false;
      activateSheet(0, false);
      quickNav.hidden = false;
      return;
    }
    setMenuOpen(false);
    quickNav.hidden = true;
    cancelTransition();
    cancelExtraAnimations();
    visitedSheets.clear();
    journey.hidden = true;
    for (const sheet of sheets.slice(1)) {
      sheet.hidden = true;
      sheet.inert = true;
      sheet.classList.remove("page-outgoing");
      for (const gesture of sheet.querySelectorAll(".in-view")) gesture.classList.remove("in-view");
    }
    sheets[0].hidden = false;
    sheets[0].classList.remove("page-outgoing");
    currentIndex = 0;
    book?.update(0, sheets.length);
  });
  menuToggle.addEventListener("click", (event) => setMenuOpen(menu.hidden, event.detail === 0));
  menu.addEventListener("click", (event) => {
    const button = event.target.closest("button[aria-controls]");
    if (!button) return;
    const index = sheets.findIndex((sheet) => sheet.id === button.getAttribute("aria-controls"));
    setMenuOpen(false);
    if (book?.enabled()) transitionToSheet(index);
    else jumpToSheet(index);
  });
  quickNav.addEventListener("keydown", (event) => {
    if (!(menu.hidden || event.key !== "Escape")) {
      event.preventDefault();
      setMenuOpen(false, true);
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !quickNav.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  invitation.addEventListener("click", (event) => {
    const button = event.target.closest("[data-page-step]");
    if (button) {
      transitionToSheet(currentIndex + Number(button.dataset.pageStep));
    }
  });
  invitation.addEventListener("keydown", (event) => {
    if (
      !(
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.defaultPrevented ||
        invitation.dataset.phase !== "hero" ||
        !["ArrowRight", "ArrowLeft"].includes(event.key) ||
        event.target.closest(".quick-navigation, input, select, textarea, [contenteditable]")
      )
    ) {
      event.preventDefault();
      transitionToSheet(currentIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  invitation.addEventListener("pointerdown", (event) => {
    if (
      !(
        event.pointerType !== "touch" ||
        !event.isPrimary ||
        event.target.closest(".quick-navigation, button, a, form, [data-wish-swipe]")
      )
    ) {
      pointerStart = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
    }
  });
  invitation.addEventListener("pointercancel", () => {
    pointerStart = null;
  });
  invitation.addEventListener("pointerup", (event) => {
    const start = pointerStart;
    if (((pointerStart = null), !start || start.id !== event.pointerId)) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.6) {
      transitionToSheet(currentIndex + (deltaX < 0 ? 1 : -1));
    }
  });
  syncMotionPreference();
  reducedMotion.addEventListener("change", syncMotionPreference);
  const getMenuLabel = (sheetId) =>
    menuButtons
      .find((button) => button.getAttribute("aria-controls") === sheetId)
      ?.textContent.trim() || "";
  function updateStepButton(button, target) {
    if (button) {
      button.hidden = !target;
      if (!(!target || button.getAttribute("aria-controls") === target.id)) {
        button.setAttribute("aria-controls", target.id);
        button.textContent = getMenuLabel(target.id);
      }
    }
  }
  // Rebuild navigation after the renderer disables sections without content.
  function refreshSheets() {
    const current = sheets[currentIndex];
    sheets = allSheets.filter((sheet) => !sheet.hasAttribute("data-off"));
    for (const sheet of allSheets)
      sheet.hasAttribute("data-off") && ((sheet.hidden = true), (sheet.inert = true));
    for (const button of menuButtons)
      button.hidden = !sheets.some((sheet) => sheet.id === button.getAttribute("aria-controls"));
    sheets.forEach((sheet, index) => {
      updateStepButton(sheet.querySelector('[data-page-step="-1"]'), sheets[index - 1]);
      updateStepButton(sheet.querySelector('[data-page-step="1"]'), sheets[index + 1]);
    });
    const newIndex = sheets.indexOf(current);
    if (newIndex >= 0) {
      currentIndex = newIndex;
      book?.update(newIndex, sheets.length);
      return;
    }
    cancelTransition();
    currentIndex = Math.max(0, Math.min(currentIndex, sheets.length - 1));
    if (invitation.dataset.phase === "hero" && !journey.hidden) {
      activateSheet(currentIndex, false);
    }
  }
  function goToSheet(id) {
    const index = sheets.findIndex((sheet) => sheet.id === id);
    if (index >= 0 && index !== currentIndex) {
      jumpToSheet(index);
    }
  }
  window.__dnvdJourney = {
    refresh: refreshSheets,
    go: goToSheet,
    current: () => sheets[currentIndex]?.id,
  };
  window.THIEP_CATALOGUE_TOUR = () => {
    let stopped = false;
    let timer = 0;
    const handleInput = (event) => {
      event.isTrusted && invitation.dataset.phase === "hero"
        ? ((stopped = true), clearTimeout(timer))
        : listenForInput();
    };
    const listenForInput = () => {
      for (const eventName of ["pointerdown", "touchstart", "wheel", "keydown"])
        window.addEventListener(eventName, handleInput, {
          once: true,
          passive: true,
        });
    };
    listenForInput();
    const scheduleNext = () => {
      if (!stopped) {
        if (invitation.dataset.phase !== "hero") {
          timer = setTimeout(scheduleNext, 1e3);
          return;
        }
        timer = setTimeout(() => {
          if (!stopped) {
            if (transition) return scheduleNext();
            currentIndex < sheets.length - 1 ? transitionToSheet(currentIndex + 1) : jumpToSheet(0);
            scheduleNext();
          }
        }, 4500);
      }
    };
    scheduleNext();
  };
})();
