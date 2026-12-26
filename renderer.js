(function () {
  "use strict";

  var templateId = "dua-nang-ve-dinh";
  var sides = ["groom", "bride"];
  var sideLabels = {
    groom: "Nhà trai",
    bride: "Nhà gái",
  };
  var ceremonyTitles = {
    groom: "Lễ thành hôn",
    bride: "Lễ vu quy",
  };
  var weekdays = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  var fallbackAddress = "Địa chỉ sẽ được gia đình thông báo";
  var defaultWish = "Hãy gửi những lời chúc tốt đẹp nhất tới cô dâu chú rể nhé!";
  var defaultThanks = `Cảm ơn bạn đã dành thời gian
và tình cảm cho hai chúng mình.`;
  var listeners = null;
  var statusTimer = 0;
  var wishesRequested = false;
  var state = {
    view: null,
    mode: "",
    guest: null,
    keep: false,
    side: {
      venue: "groom",
      reception: "groom",
      schedule: "groom",
    },
    avail: {
      venue: [],
      reception: [],
      schedule: [],
    },
    photos: [],
    photoIndex: 0,
    wishes: [],
    wishIndex: 0,
    gift: {},
  };
  var monthNumbers = {
    giêng: 1,
    một: 1,
    hai: 2,
    ba: 3,
    tư: 4,
    bốn: 4,
    năm: 5,
    sáu: 6,
    bảy: 7,
    tám: 8,
    chín: 9,
    mười: 10,
    "mười một": 11,
    "mười hai": 12,
    chạp: 12,
  };
  function normalizeMonth(text) {
    return String(text).replace(
      /tháng\s+(mười\s+một|mười\s+hai|giêng|chạp|mười|một|hai|ba|tư|bốn|năm|sáu|bảy|tám|chín)(?![\p{L}])/iu,
      function (match, month) {
        var number = monthNumbers[month.toLowerCase().replace(/\s+/g, " ")];
        return number ? "tháng " + number : match;
      },
    );
  }
  function trimText(value) {
    return typeof value == "string" ? value.trim() : "";
  }
  function isModuleEnabled(view, key) {
    return !!(view.modules && view.modules[key] === true);
  }
  function query(selector, root) {
    return (root || document).querySelector(selector);
  }
  function queryAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    return (
      className && (element.className = className),
      typeof text == "string" && (element.textContent = text),
      element
    );
  }
  function renderLines(element, content) {
    if (element) {
      var lines = (
        Array.isArray(content)
          ? content.join(`
`)
          : trimText(content)
      )
        .split(/\r?\n/u)
        .map(trimText)
        .filter(Boolean);
      element.replaceChildren();
      lines.forEach(function (line, index) {
        if (index) {
          element.appendChild(document.createElement("br"));
        }
        element.appendChild(document.createTextNode(line));
      });
      element.hidden = !lines.length;
    }
  }
  function setText(selector, text, root) {
    queryAll(selector, root).forEach(function (element) {
      element.textContent = text;
    });
  }
  function getGuest() {
    var guest = window.THIEP_GUEST;
    return guest && typeof guest == "object" && guest.version === 1 ? guest : null;
  }
  function getSideOrder(guest) {
    return guest && guest.invitationSide === "bride" ? ["bride", "groom"] : ["groom", "bride"];
  }
  function getSideLabel(view, side) {
    var details = view.sides && view.sides[side];
    return trimText(details && details.label) || sideLabels[side];
  }
  function parseDateTime(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/u.exec(trimText(value));
    if (!match) return null;
    var date = new Date(
      Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
    ).getUTCDay();
    return {
      year: match[1],
      month: match[2],
      day: match[3],
      weekday: weekdays[date],
      time: match[4] ? match[4] + ":" + match[5] : "",
    };
  }
  function getMapUrl(venue) {
    if (/^https:\/\//u.test(trimText(venue && venue.mapUrl))) return trimText(venue.mapUrl);
    var address = trimText(venue && venue.address);
    return address
      ? "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(address.replace(/\s*\n\s*/gu, ", "))
      : "";
  }
  function updateMapLink(link, venue, side) {
    if (link) {
      var url = getMapUrl(venue);
      link.hidden = !url;
      url ? (link.href = url) : link.removeAttribute("href");
      link.setAttribute("data-action", "map.open." + side);
    }
  }
  var disabledSheets = {};
  function markUnavailable(sheetId, unavailable) {
    disabledSheets[sheetId] = disabledSheets[sheetId] || unavailable;
  }
  function updateSheetVisibility(view) {
    queryAll("[data-sheet][data-module]").forEach(function (sheet) {
      var disabled =
        !isModuleEnabled(view, sheet.getAttribute("data-module")) || disabledSheets[sheet.id];
      if (sheet.id === "hero") {
        disabled = false;
      }
      disabled ? sheet.setAttribute("data-off", "") : sheet.removeAttribute("data-off");
    });
    var journey = window.__dnvdJourney;
    if (journey && typeof journey.refresh == "function") {
      journey.refresh();
    }
  }
  function renderCouple(view, guest) {
    var couple = view.couple || {};
    var groom = trimText(couple.groom && couple.groom.displayName) || "Chú rể";
    var bride = trimText(couple.bride && couple.bride.displayName) || "Cô dâu";
    var settings = view.personalization || {};
    var side = guest?.invitationSide;
    var reverse = side === "bride" && settings.reverseNames !== false;
    setText("[data-groom]", reverse ? bride : groom);
    setText("[data-bride]", reverse ? groom : bride);
    var names = reverse ? bride + " và " + groom : groom + " và " + bride;
    var invitation = query("#invitation");
    if (invitation) {
      invitation.setAttribute("aria-label", "Thiệp cưới " + names);
    }
    queryAll(".welcome-names, .hero-names").forEach(function (element) {
      element.setAttribute("aria-label", names);
    });
    var guestLabel = (guest && trimText(guest.label)) || "Quý khách";
    var host = side && view.sides[side];
    var house = host && (host.greeting || "Gia đình " + getSideLabel(view, side).toLocaleLowerCase("vi") + " kính mời");
    var coverName = settings.showName === false ? "Quý khách" : guestLabel;
    setText(".custom-guest-name", coverName);
    query("#guest").classList.toggle("long-name", coverName.length > 19);
    setText("[data-guest]", guestLabel);
    var greeting = view.invitation.greeting || "Trân trọng kính mời";
    setText(".guest-block .eyebrow", house || view.intro.welcomePrefix || greeting);
    setText("#loi-moi-title, .reception-invite", house || greeting);
    renderLines(query(".porch-message"), guest?.message || host?.message || view.invitation.message);
    var person = guest?.name || guest?.label || "";
    var wishName = query("#wish-name");
    if (settings.prefill !== false && person) wishName.defaultValue = person;
    query("#rsvpForm").elements.guestName.value = person;
    setText(".reply-heading p", person ? guestLabel + " sẽ tham dự lễ cưới chứ?" : "Bạn sẽ tham dự lễ cưới chứ?");
    var guestElement = query(".porch-guest");
    if (guestElement) {
      guestElement.classList.toggle("porch-guest-long", guestLabel.length > 23);
    }
    var intro = view.intro || {};
    var image = intro.hero || intro.image || (view.media && view.media.hero) || null;
    var portrait = query("#portrait");
    if (portrait) {
      var url = image && trimText(image.url);
      portrait.hidden = !url;
      url
        ? portrait.getAttribute("src") !== url && (portrait.src = url)
        : portrait.removeAttribute("src");
      portrait.alt = (image && trimText(image.alt)) || "Ảnh cưới " + names;
      var focalPoint = image && image.focalPoint;
      focalPoint && typeof focalPoint.x == "number"
        ? portrait.style.setProperty(
            "--portrait-position",
            focalPoint.x * 100 + "% " + focalPoint.y * 100 + "%",
          )
        : portrait.style.removeProperty("--portrait-position");
    }
    var meta = query(".hero-meta p");
    if (meta) {
      meta.textContent = "SAVE THE DATE";
    }
  }
  function renderFamilies(view) {
    var couple = view.couple || {};
    var hasFamily = false;
    sides.forEach(function (side) {
      var person = couple[side] || {};
      var parents = person.parents || {};
      var father = trimText(parents.fatherName);
      var mother = trimText(parents.motherName);
      var hometown = trimText(person.hometown);
      setText('[data-parent="' + side + '.father"]', father ? "Ông " + father : "");
      setText('[data-parent="' + side + '.mother"]', mother ? "Bà " + mother : "");
      setText('[data-parent="' + side + '.hometown"]', hometown);
      var familyElement = query(".family-" + side);
      if (familyElement) {
        familyElement.hidden = !(father || mother || hometown);
        var details = familyElement.querySelector("h3");
        if (details) {
          details.textContent = getSideLabel(view, side);
        }
      }
      if (father || mother || hometown) {
        hasFamily = true;
      }
    });
    markUnavailable("gia-dinh", !hasFamily);
  }
  function getCeremony(view, side) {
    var details = (view.sides && view.sides[side]) || {};
    var venue = details.venue || {};
    var at = parseDateTime(details.startsAt);
    return trimText(venue.name) || trimText(venue.address) || at
      ? {
          venue: venue,
          at: at,
        }
      : null;
  }
  function getReception(view, side) {
    var details = view.sides && view.sides[side];
    var reception = details && details.reception;
    if (!reception || typeof reception != "object") return null;
    var venue = reception.venue || {};
    var at = parseDateTime(reception.startsAt);
    return trimText(venue.name) || trimText(venue.address) || at
      ? {
          venue: venue,
          at: at,
          lunar: trimText(reception.lunarDate),
        }
      : null;
  }
  function getSchedule(view, side) {
    var details = view.sides && view.sides[side];
    return details && Array.isArray(details.schedule)
      ? details.schedule.filter(function (entry) {
          return entry && (trimText(entry.time) || trimText(entry.title));
        })
      : [];
  }
  var eventSections = {
    venue: {
      sheet: "#thoi-gian-dia-diem",
      attr: "data-venue-side",
    },
    reception: {
      sheet: "#thong-tin-tiec-cuoi",
      attr: "data-reception-side",
    },
    schedule: {
      sheet: "#lich-trinh",
      attr: "data-schedule-side",
    },
  };
  function setEventField(sheet, field, value) {
    queryAll('[data-event-field="' + field + '"]', sheet).forEach(function (element) {
      element.textContent = value || "";
      element.hidden = !value;
    });
  }
  function renderCeremony(sheet, side) {
    var ceremony = getCeremony(state.view, side);
    if (ceremony) {
      var at = ceremony.at;
      setEventField(sheet, "title", trimText(ceremony.venue.name) || ceremonyTitles[side]);
      setEventField(sheet, "day", at ? at.day : "");
      setEventField(sheet, "weekday", at ? at.weekday : "");
      setEventField(sheet, "month", at ? "Tháng " + Number(at.month) + " · " + at.year : "");
      setEventField(sheet, "hour", at && at.time ? at.time : "");
      var dateElement = query(".ceremony-date-set", sheet);
      if (dateElement) {
        dateElement.hidden = !at;
      }
      setEventField(sheet, "venue", "");
      var field = query('[data-event-field="address"]', sheet);
      renderLines(field, ceremony.venue.address);
      if (field && field.hidden) {
        field.hidden = false;
        field.textContent = fallbackAddress;
      }
      updateMapLink(query("[data-event-directions]", sheet), ceremony.venue, side);
    }
  }
  function renderReception(sheet, side) {
    var reception = getReception(state.view, side);
    if (reception) {
      var at = reception.at;
      setEventField(sheet, "weekday", at ? at.weekday : "");
      setEventField(sheet, "date", at ? at.day + "." + at.month + "." + at.year : "");
      setEventField(sheet, "hour", at && at.time ? at.time : "");
      setEventField(
        sheet,
        "lunar",
        reception.lunar
          ? "Nhằm " +
              normalizeMonth(reception.lunar.charAt(0).toLowerCase() + reception.lunar.slice(1))
          : "",
      );
      var calendar = query(".reception-calendar", sheet);
      if (calendar) {
        calendar.hidden = !at;
      }
      setEventField(
        sheet,
        "venue",
        trimText(reception.venue.name) ||
          "Tiệc cưới " + getSideLabel(state.view, side).toLocaleLowerCase("vi-VN"),
      );
      var field = query('[data-event-field="address"]', sheet);
      renderLines(field, reception.venue.address);
      if (field && field.hidden) {
        field.hidden = false;
        field.textContent = fallbackAddress;
      }
      updateMapLink(query("[data-event-directions]", sheet), reception.venue, side);
    }
  }
  function renderSchedule(sheet, side) {
    var rows = query(".schedule-rows", sheet);
    if (rows) {
      rows.replaceChildren.apply(
        rows,
        getSchedule(state.view, side).map(function (entry) {
          var row = createElement("li");
          row.setAttribute("data-schedule-row", "");
          var time = createElement("time", null, trimText(entry.time));
          return (
            (time.hidden = !trimText(entry.time)),
            row.append(time, createElement("span", null, trimText(entry.title))),
            row
          );
        }),
      );
    }
  }
  function selectSide(section, side, animate) {
    var options = eventSections[section];
    var sheet = query(options.sheet);
    if (!(!sheet || state.avail[section].indexOf(side) < 0)) {
      state.side[section] = side;
      section === "venue"
        ? renderCeremony(sheet, side)
        : section === "reception"
          ? renderReception(sheet, side)
          : renderSchedule(sheet, side);
      queryAll("[" + options.attr + "]", sheet).forEach(function (tab) {
        var selected = tab.getAttribute(options.attr) === side;
        if (
          (tab.setAttribute("aria-selected", String(selected)),
          (tab.tabIndex = selected ? 0 : -1),
          selected)
        ) {
          var panel = query('[role="tabpanel"]', sheet);
          if (panel) {
            panel.setAttribute("aria-labelledby", tab.id);
          }
        }
      });
      if (
        !(
          !animate ||
          typeof sheet.animate != "function" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
      ) {
        queryAll("[data-event-field]:not([hidden]), [data-schedule-row]", sheet).forEach(
          function (element, index) {
            element.animate(
              [
                {
                  opacity: 0.17,
                  translate: "0 4px",
                },
                {
                  opacity: 1,
                  translate: "0 0",
                },
              ],
              {
                duration: 360,
                delay: index * 20,
                easing: "cubic-bezier(.23,.59,.29,1)",
                fill: "backwards",
              },
            );
          },
        );
      }
    }
  }
  function setupEventSection(view, guest, section, isAvailable) {
    var options = eventSections[section];
    var sheet = query(options.sheet);
    var order = getSideOrder(guest);
    if (
      ((state.avail[section] = order.filter(function (side) {
          var option = section === "schedule" ? "onlySchedule" : "onlyVenue";
          if (guest?.invitationSide && view.personalization?.[option] !== false && side !== guest.invitationSide) return false;
          return isAvailable(view, side);
      })),
      !!sheet)
    ) {
      var tabs = query(".event-tabs", sheet);
      if (
        (tabs &&
          (order.forEach(function (side) {
            var tab = query("[" + options.attr + '="' + side + '"]', tabs);
            if (tab) {
              tabs.appendChild(tab);
              tab.hidden = state.avail[section].indexOf(side) < 0;
              tab.textContent = getSideLabel(view, side);
            }
          }),
          (tabs.hidden = state.avail[section].length < 2)),
        !state.avail[section].length)
      ) {
        markUnavailable(sheet.id, true);
        if (section === "schedule") {
          renderSchedule(sheet, "none");
        }
        return;
      }
      var keepSide = state.keep && state.avail[section].indexOf(state.side[section]) >= 0;
      selectSide(section, keepSide ? state.side[section] : state.avail[section][0], false);
    }
  }
  function renderGallery(view) {
    state.photos = (Array.isArray(view.gallery) ? view.gallery : []).filter(function (photo) {
      return photo && trimText(photo.url);
    });
    var count = state.photos.length;
    queryAll("#album-anh [data-album-photo]").forEach(function (item) {
      if (item.classList.contains("album-more")) {
        item.hidden = count <= 5;
        return;
      }
      var index = Number(item.getAttribute("data-album-photo"));
      var photo = state.photos[index];
      item.hidden = !photo;
      var image = item.querySelector("img");
      if (image) {
        if (!photo) {
          image.removeAttribute("src");
          image.removeAttribute("data-art-src");
          return;
        }
        const full = trimText(photo.url);
        const thumbnail = trimText(photo.thumbnailUrl) ||
          full.replace(/^((?:\.\/)?assets\/story\/anh-0[1-5])\.webp$/, "$1-thumb.webp");
        if (image.closest("[data-art-loaded]")) {
          if (image.getAttribute("src") !== thumbnail) image.src = thumbnail;
        } else image.dataset.artSrc = thumbnail;
        image.alt = trimText(photo.alt) || "Ảnh cưới " + (index + 1);
        var focalPoint = photo.focalPoint;
        image.style.objectPosition =
          focalPoint && typeof focalPoint.x == "number"
            ? focalPoint.x * 100 + "% " + focalPoint.y * 100 + "%"
            : "";
      }
    });
    var strip = query(".album-strip");
    if (strip) {
      strip.hidden = count < 2;
      strip.setAttribute("data-count", String(Math.max(0, Math.min(count, 5) - 1)));
    }
    markUnavailable("album-anh", !count);
    if (state.photoIndex >= count) {
      state.photoIndex = 0;
    }
  }
  var album = {
    revision: 0,
    transition: null,
  };
  function getAlbumPhoto() {
    return query("#album-photo");
  }
  function setPhoto(image, index) {
    var photo = state.photos[index];
    image.src = trimText(photo.url);
    image.alt = trimText(photo.alt) || "Ảnh cưới " + (index + 1);
  }
  function updatePhotoPosition() {
    setText("#album-position", state.photoIndex + 1 + " / " + state.photos.length);
  }
  function cancelAlbumTransition() {
    var transition = album.transition;
    if (transition) {
      transition.effects.forEach(function (effect) {
        effect.cancel();
      });
      transition.outgoing.remove();
      album.transition = null;
    }
  }
  function openAlbum(index) {
    var viewer = query("#album-viewer");
    if (!(!viewer || !state.photos.length)) {
      album.revision++;
      cancelAlbumTransition();
      state.photoIndex = Math.max(0, Math.min(index, state.photos.length - 1));
      setPhoto(getAlbumPhoto(), state.photoIndex);
      updatePhotoPosition();
      queryAll("[data-album-move]", viewer).forEach(function (element) {
        element.disabled = state.photos.length < 2;
      });
      if (!viewer.open && typeof viewer.showModal == "function") {
        viewer.showModal();
      }
    }
  }
  // Discard stale image loads when the user changes photos rapidly.
  function movePhoto(step) {
    var viewer = query("#album-viewer");
    var count = state.photos.length;
    if (!(!viewer || !viewer.open || count < 2)) {
      var revision = ++album.revision;
      var nextIndex = (state.photoIndex + step + count) % count;
      var image = new Image();
      setPhoto(image, nextIndex);
      Promise.resolve(typeof image.decode == "function" ? image.decode() : null)
        .catch(function () {})
        .then(function () {
          if (!(revision !== album.revision || !viewer.open)) {
            cancelAlbumTransition();
            var outgoing = getAlbumPhoto();
            var container = query(".album-viewer-stage", viewer);
            if (!(!outgoing || !container)) {
              if (
                (outgoing.removeAttribute("id"),
                outgoing.setAttribute("aria-hidden", "true"),
                (image.id = "album-photo"),
                container.appendChild(image),
                (state.photoIndex = nextIndex),
                updatePhotoPosition(),
                typeof image.animate != "function" ||
                  matchMedia("(prefers-reduced-motion: reduce)").matches)
              ) {
                outgoing.remove();
                return;
              }
              var timing = {
                duration: 340,
                easing: "cubic-bezier(.24,.55,.26,1)",
                fill: "both",
              };
              var transition = {
                outgoing: outgoing,
                effects: [
                  outgoing.animate(
                    [
                      {
                        opacity: 1,
                        translate: "none",
                      },
                      {
                        opacity: 0,
                        translate: -step * 12 + "px 0",
                      },
                    ],
                    timing,
                  ),
                  image.animate(
                    [
                      {
                        opacity: 0,
                        translate: step * 16 + "px 0",
                      },
                      {
                        opacity: 1,
                        translate: "none",
                      },
                    ],
                    timing,
                  ),
                ],
              };
              album.transition = transition;
              Promise.all(
                transition.effects.map(function (effect) {
                  return effect.finished.catch(function () {});
                }),
              ).then(function () {
                if (album.transition === transition) {
                  cancelAlbumTransition();
                }
              });
            }
          }
        });
    }
  }
  function calendarLink(start, names, ceremonyTitle) {
    function stamp(date) {
      return date.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    }
    var title = names.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Thiep cuoi//VI",
      "BEGIN:VEVENT", "UID:" + stamp(start) + "-wedding@thiep.local",
      "DTSTAMP:" + stamp(new Date()), "DTSTART:" + stamp(start),
      "SUMMARY:" + ceremonyTitle + " " + title, "END:VEVENT", "END:VCALENDAR", ""
    ];
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
  }

  function renderMemories(view) {
    var side = state.guest?.invitationSide || "groom";
    var ceremony = view.sides?.[side]?.startsAt;
    var start = new Date(ceremony);
    var date = parseDateTime(ceremony);
    var valid = date && Number.isFinite(start.getTime());
    var label = valid ? [date.day, date.month, date.year].join(" · ") : "";
    var story = view.loveStory || [];
    query(".milestones").replaceChildren(...story.map(function (entry, index) {
      var item = createElement("li", "", entry.title);
      var note = entry.note || (index === story.length - 1 ? label : "");
      if (note) item.append(createElement("p", "", note));
      return item;
    }));
    markUnavailable("chuyen-chung-minh", !story.length);
    markUnavailable("dem-nguoc", !valid);
    if (!valid) return;

    var time = query(".count-date");
    time.dateTime = ceremony;
    time.textContent = date.time + "  ·  " + label;
    setText(".calendar-month", "Tháng " + date.month + " · " + date.year);
    var cells = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(function (day) {
      return createElement("span", "", day);
    });
    var first = new Date(Date.UTC(date.year, date.month - 1, 1));
    var last = new Date(Date.UTC(date.year, date.month, 0)).getUTCDate();
    for (var i = 0; i < (first.getUTCDay() + 6) % 7; i++) cells.push(createElement("span"));
    for (var day = 1; day <= last; day++) {
      cells.push(createElement("span", day === Number(date.day) ? "chosen-day" : "", String(day)));
    }
    query(".calendar-days").replaceChildren(...cells);

    var link = query(".save-date");
    var names = [view.couple.groom.displayName, view.couple.bride.displayName];
    if (side === "bride" && view.personalization?.reverseNames !== false) names.reverse();
    link.href = calendarLink(start, names.join(" & "), ceremonyTitles[side]);
    var clock = query(".clock-face");
    var digits = queryAll("b", clock);
    var message = query(".wedding-message");
    var tomorrow = Date.parse(ceremony.slice(0, 10) + "T00:00:00+07:00") + 86400000;
    var timer;
    function tick() {
      var now = Date.now();
      var seconds = Math.ceil((start.getTime() - now) / 1000);
      if (seconds <= 0) {
        clock.hidden = link.hidden = true;
        message.textContent = now < tomorrow
          ? "Hôm nay là ngày chúng mình thành đôi!"
          : "Cảm ơn bạn đã cùng chúng mình đón ngày vui!";
        if (now < tomorrow) timer = setTimeout(tick, tomorrow - now);
        return;
      }
      var values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60, seconds % 60];
      values.forEach(function (value, index) {
        var text = String(value).padStart(2, "0");
        if (digits[index].textContent !== text) digits[index].textContent = text;
      });
      timer = setTimeout(tick, 1000);
    }
    clock.hidden = link.hidden = false;
    message.textContent = "";
    var sheet = query("#dem-nguoc");
    function syncClock() {
      clearTimeout(timer);
      if (!sheet.hidden && !document.hidden) tick();
    }
    var observer = new MutationObserver(syncClock);
    observer.observe(sheet, { attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", syncClock, { signal: listeners.signal });
    listeners.signal.addEventListener("abort", function () {
      observer.disconnect();
      clearTimeout(timer);
    });
    syncClock();
  }
  function getWishService() {
    var service = window.__THIEP_WISHES__;
    return state.mode !== "demo" &&
      service &&
      typeof service.list == "function" &&
      typeof service.submit == "function"
      ? service
      : null;
  }
  // Merge remote wishes with the entries already shown on the card.
  function loadWishes() {
    var service = getWishService();
    if (!(!service || wishesRequested)) {
      wishesRequested = true;
      var nameField = query('[name="wishName"]');
      if (nameField && !nameField.value && trimText(service.guestLabel)) {
        nameField.defaultValue = trimText(service.guestLabel);
        nameField.value = trimText(service.guestLabel);
      }
      service.list().then(
        function (response) {
          var knownIds = {};
          state.wishes.forEach(function (wish) {
            if (wish.id) {
              knownIds[wish.id] = true;
            }
          });
          var additions = (Array.isArray(response) ? response : [])
            .filter(function (wish) {
              return wish && trimText(wish.name) && trimText(wish.message) && !knownIds[wish.id];
            })
            .map(function (wish) {
              return {
                id: wish.id,
                name: trimText(wish.name),
                message: trimText(wish.message),
                remote: true,
              };
            });
          if (additions.length) {
            state.wishes = state.wishes.concat(additions);
            showWish(state.wishIndex);
          }
        },
        function () {},
      );
    }
  }
  function renderWishes(view) {
    var templates = view.templateData || {};
    var data = templates[templateId] || {};
    var samples =
      state.mode === "demo" && Array.isArray(data.sampleWishes) ? data.sampleWishes : [];
    state.wishes = state.wishes
      .filter(function (wish) {
        return wish.local || wish.remote;
      })
      .concat(
        samples
          .filter(function (wish) {
            return wish && trimText(wish.message);
          })
          .map(function (wish) {
            return {
              name: trimText(wish.name),
              message: trimText(wish.message),
            };
          }),
      );
    showWish(state.wishIndex);
  }
  function showWish(index) {
    var message = query("#wish-copy");
    var author = query("#wish-author");
    var pages = query(".wish-pages");
    var controls = query(".wish-controls");
    var card = query(".wish-card");
    var count = state.wishes.length;
    if (message) {
      if ((card && card.classList.toggle("wish-empty", !count), !count)) {
        message.textContent = defaultWish;
        if (author) {
          author.textContent = "";
        }
        if (pages) {
          pages.replaceChildren();
        }
        if (controls) {
          controls.hidden = true;
        }
        return;
      }
      state.wishIndex = ((index % count) + count) % count;
      var wish = state.wishes[state.wishIndex];
      if (
        ((message.textContent = wish.message),
        author && (author.textContent = wish.name),
        card && (card.scrollTop = 0),
        controls && (controls.hidden = count < 2),
        !!pages)
      ) {
        for (
          var start = Math.max(0, Math.min(state.wishIndex - 2, count - 5)),
            end = Math.min(start + 5, count),
            buttons = [],
            page = start;
          page < end;
          page++
        ) {
          var button = createElement("button");
          button.type = "button";
          button.setAttribute("data-wish-page", String(page));
          button.setAttribute("aria-label", "Lời chúc " + (page + 1) + " / " + count);
          button.setAttribute("aria-pressed", String(page === state.wishIndex));
          buttons.push(button);
        }
        pages.replaceChildren.apply(pages, buttons);
      }
    }
  }
  function showStatus(selector, message) {
    var element = query(selector);
    if (element) {
      element.textContent = message;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(function () {
        element.textContent = "";
      }, 4200);
    }
  }
  function getSavedRsvp() {
    var delivery = window.__THIEP_DELIVERY__;
    var rsvp = delivery && delivery.version === 1 && delivery.rsvp;
    return rsvp && typeof rsvp == "object" ? rsvp : {};
  }
  function renderRsvp(view) {
    var form = query("#rsvpForm");
    if (form) {
      var saved = getSavedRsvp();
      queryAll('input[name="response"]', form).forEach(function (radio) {
        radio.checked = saved.response ? saved.response === radio.value : radio.value === "yes";
      });
      const size = form.elements.thiepPartySize;
      if (Number(saved.count)) size.value = String(saved.count);
      const updateSize = () => {
        size.disabled = form.elements.response.value === "no";
        size.closest(".party-size").hidden = size.disabled;
      };
      form.onchange = updateSize;
      updateSize();
      var allowMessage = !(view.rsvp && view.rsvp.allowMessage === false);
      var messageField = query("#rsvpMessageField");
      if (messageField) {
        messageField.hidden = !allowMessage;
      }
      var textarea = form.querySelector('textarea[name="message"]');
      if (textarea) {
        textarea.disabled = !allowMessage;
        textarea.value = allowMessage && trimText(saved.message) ? trimText(saved.message) : "";
      }
      var status = query("#rsvpStatus");
      if (status) status.textContent = saved.response ? "Đã ghi nhận hồi đáp của bạn." : "";
    }
  }
  function renderGifts(view, guest) {
    var gifts = view.gift || {};
    var only = view.personalization?.onlyGift !== false && guest?.invitationSide;
    setText(".gift-heading p", only ? "Thông tin nhận quà mừng của " + getSideLabel(view, only).toLowerCase() + "." : "Thông tin nhận quà mừng của hai gia đình.");
    var container = query("#gifts");
    state.gift = {};
    var count = 0;
    getSideOrder(guest).forEach(function (side) {
      var gift = !only || only === side ? gifts[side] : null;
      var available = gift && (trimText(gift.accountNumber) || (gift.qr && trimText(gift.qr.url)));
      if (available) {
        state.gift[side] = gift;
        count++;
      }
      var button = container && container.querySelector('[data-gift-side="' + side + '"]');
      if (button) {
        button.hidden = !available;
        container.appendChild(button);
        var label = button.querySelector("span");
        if (label) {
          label.textContent = getSideLabel(view, side);
        }
        button.setAttribute(
          "aria-label",
          "Mở phong bì " + getSideLabel(view, side).toLocaleLowerCase("vi-VN"),
        );
      }
    });
    if (container) {
      container.setAttribute("data-count", String(count));
    }
    markUnavailable("qua-mung", !count);
  }
  function openGift(side) {
    var gift = state.gift[side];
    var dialog = query("#gift-dialog");
    if (!(!gift || !dialog)) {
      var title = getSideLabel(state.view, side);
      setText("#gift-household-title", title);
      var bank = trimText(gift.bankName);
      var accountName = trimText(gift.accountName);
      var accountNumber = trimText(gift.accountNumber);
      var details = query(".gift-details", dialog);
      if (details) {
        details.hidden = !(bank || accountName || accountNumber);
      }
      setText("[data-gift-bank]", bank, dialog);
      setText("[data-gift-holder]", accountName, dialog);
      setText("[data-gift-account]", accountNumber, dialog);
      var qrImage = query(".gift-qr", dialog);
      var qrUrl = gift.qr && trimText(gift.qr.url);
      if (qrImage) {
        qrImage.hidden = !qrUrl;
        qrUrl
          ? ((qrImage.src = qrUrl),
            (qrImage.alt =
              trimText(gift.qr.alt) || "Mã QR nhận quà mừng " + title.toLocaleLowerCase("vi-VN")))
          : (qrImage.removeAttribute("src"), (qrImage.alt = ""));
      }
      var pending = query(".gift-pending", dialog);
      if (pending) {
        pending.hidden = !!(bank || accountName || accountNumber || qrUrl);
      }
      if (!dialog.open && typeof dialog.showModal == "function") {
        dialog.showModal();
      }
    }
  }
  function renderThanks(view) {
    var message = query(".thanks-message");
    if (message) {
      renderLines(message, view.footer && view.footer.message);
      if (message.hidden) {
        renderLines(message, defaultThanks);
      }
    }
  }
  function isInvitationOpen() {
    var phase = query("#invitation") && query("#invitation").getAttribute("data-phase");
    return phase === "hero" || phase === "exiting";
  }
  function configureMusic(view) {
    var audio = query("#wedding-music");
    var toggle = query("#music-toggle");
    var track = isModuleEnabled(view, "music") && view.music && view.music.track;
    var url = track ? trimText(track.url) : "";
    if (audio && audio.canPlayType('audio/mp4; codecs="mp4a.40.2"') &&
        ["assets/moi-duyen-vang.mp3", "./assets/moi-duyen-vang.mp3"].includes(url))
      url = "./assets/moi-duyen-vang.m4a";
    if ((toggle && (toggle.hidden = !url || !isInvitationOpen()), !!audio)) {
      if (!url) {
        audio.pause();
        if (audio.getAttribute("src")) {
          audio.removeAttribute("src");
          audio.load();
        }
        syncMusicToggle();
        return;
      }
      if (audio.getAttribute("src") !== url) {
        audio.src = url;
      }
      audio.loop = view.music.loop !== false;
      var volume = Number(view.music.volume);
      audio.volume = volume >= 0 && volume <= 1 ? volume : 0.3;
      syncMusicToggle();
    }
  }
  function syncMusicToggle() {
    var audio = query("#wedding-music");
    var toggle = query("#music-toggle");
    if (!(!audio || !toggle)) {
      var playing = !audio.paused && !audio.ended;
      toggle.setAttribute("aria-pressed", String(playing));
      toggle.title = playing ? "Tắt nhạc" : "Bật nhạc";
    }
  }
  function playMusic() {
    var audio = query("#wedding-music");
    if (!(!audio || !audio.getAttribute("src") || !audio.paused)) {
      Promise.resolve(audio.play())
        .then(syncMusicToggle)
        .catch(function () {});
    }
  }
  function handleClick(event) {
    var target = event.target && event.target.closest ? event.target : null;
    if (target) {
      var houseTab = target.closest("[data-house]");
      if (houseTab) {
        for (var section in eventSections)
          if (houseTab.hasAttribute(eventSections[section].attr)) {
            var side = houseTab.getAttribute(eventSections[section].attr);
            if (side !== state.side[section]) {
              selectSide(section, side, true);
            }
            return;
          }
      }
      var photoButton = target.closest("[data-album-photo]");
      if (photoButton) {
        event.preventDefault();
        openAlbum(Number(photoButton.getAttribute("data-album-photo")));
        return;
      }
      var moveButton = target.closest("[data-album-move]");
      if (moveButton) {
        movePhoto(Number(moveButton.getAttribute("data-album-move")));
        return;
      }
      if (target.id === "album-viewer" && target.open) {
        target.close();
        return;
      }
      var pageButton = target.closest("[data-wish-page]");
      if (pageButton) {
        showWish(Number(pageButton.getAttribute("data-wish-page")));
        return;
      }
      var shiftButton = target.closest("[data-wish-shift]");
      if (shiftButton) {
        showWish(state.wishIndex + Number(shiftButton.getAttribute("data-wish-shift")));
        return;
      }
      var giftButton = target.closest("[data-gift-side]");
      if (giftButton) {
        openGift(giftButton.getAttribute("data-gift-side"));
        return;
      }
      if (target.closest(".wish-close")) {
        var wishDialog = query("#wish-dialog");
        if (wishDialog && wishDialog.open) {
          wishDialog.close();
        }
        return;
      }
      if ((target.id === "wish-dialog" || target.id === "gift-dialog") && target.open) {
        var bounds = target.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          target.close();
        }
        return;
      }
      var actionElement = target.closest("[data-action]");
      var action = actionElement ? actionElement.getAttribute("data-action") : "";
      if (action === "invitation.start") playMusic();
      else if (action === "wishes.open") {
        setText(".wish-error", "");
        var dialog = query("#wish-dialog");
        if (dialog && !dialog.open && typeof dialog.showModal == "function") {
          dialog.showModal();
        }
      } else if (action === "music.toggle") {
        var audio = query("#wedding-music");
        if (!audio || !audio.getAttribute("src")) return;
        audio.paused ? playMusic() : (audio.pause(), syncMusicToggle());
      }
    }
  }
  function handleKeydown(event) {
    var viewer = query("#album-viewer");
    if (viewer && viewer.open && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      event.stopPropagation();
      movePhoto(event.key === "ArrowRight" ? 1 : -1);
      return;
    }
    var tab = event.target && event.target.closest && event.target.closest(".event-tabs");
    if (tab && ["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(event.key) >= 0) {
      var tabs = queryAll("[data-house]:not([hidden])", tab);
      var currentIndex = tabs.indexOf(event.target);
      if (currentIndex < 0 || tabs.length < 2) return;
      event.preventDefault();
      event.stopPropagation();
      var nextIndex =
        event.key === "Home"
          ? tabs[0]
          : event.key === "End"
            ? tabs[tabs.length - 1]
            : tabs[
                (currentIndex + (event.key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length
              ];
      nextIndex.click();
      nextIndex.focus();
    }
  }
  async function handleSubmit(event) {
    var form = event.target;
    var kind = form && form.getAttribute ? form.getAttribute("data-form") : "";
    if (kind) {
      if ((event.preventDefault(), kind === "wishes")) {
        var name = trimText(form.elements.wishName && form.elements.wishName.value).slice(0, 60);
        var message = trimText(form.elements.wishMessage && form.elements.wishMessage.value).slice(
          0,
          300,
        );
        if (!name || !message) {
          setText(".wish-error", "Vui lòng điền tên và lời chúc.");
          return;
        }
        if (window.invitationReady && !window.sendRsvp) {
          setText(".wish-error", "Vui lòng dùng link mời riêng để gửi lời chúc.");
          return;
        }
        const service = getWishService();
        const wish = { name, message, local: true };
        if (service) {
          const submit = form.querySelector('[type="submit"]');
          if (submit.disabled) return;
          submit.disabled = true;
          setText(".wish-error", "Đang gửi…");
          try {
            const result = await service.submit({ name, message });
            if (!result?.ok) {
              setText(".wish-error", result?.reason === "limit"
                ? "Bạn đã gửi đủ số lời chúc cho thiệp này."
                : "Chưa gửi được lời chúc. Bạn thử lại nhé.");
              return;
            }
            wish.id = result.wish?.id;
          } catch (error) {
            setText(".wish-error", "Chưa xác nhận được lời chúc. Bạn nhấn gửi lại nhé.");
            return;
          } finally {
            submit.disabled = false;
          }
        }
        setText(".wish-error", "");
        const existing = wish.id ? state.wishes.findIndex(item => item.id === wish.id) : -1;
        if (existing < 0) state.wishes.push(wish);
        showWish(existing < 0 ? state.wishes.length - 1 : existing);
        const dialog = form.closest("dialog");
        if (dialog?.open) dialog.close();
        form.reset();
        if (service?.guestLabel) form.elements.wishName.value = service.guestLabel;
        showStatus("#wish-status", service ? "Cảm ơn bạn vì lời chúc yêu thương!" :
          state.mode === "demo" ? "Đây là bản xem trước nên lời chúc chưa được gửi." :
          "Lời chúc chỉ hiển thị trên máy này.");
        return;
      }
      var status = query("#rsvpStatus");
      if (window.sendRsvp && state.mode !== "demo") {
        const button = form.querySelector('[type="submit"]');
        if (button.disabled) return;
        button.disabled = true;
        status.textContent = "Đang gửi…";
        window.sendRsvp({
          response: form.elements.response.value,
          count: Number(form.elements.thiepPartySize.value),
          message: form.elements.message.disabled ? "" : form.elements.message.value.trim(),
        }).then(saved => {
          window.__THIEP_DELIVERY__.rsvp = saved;
          status.textContent = "Cảm ơn bạn! Đã ghi nhận hồi đáp.";
        }).catch(error => {
          status.textContent = error.message;
        }).finally(() => { button.disabled = false; });
        return;
      }
      if (status) {
        status.textContent =
          state.mode === "demo"
            ? "Đây là bản xem trước nên nội dung chưa được gửi."
            : "Vui lòng mở thiệp bằng đường link riêng được gửi cho bạn để xác nhận tham dự.";
      }
    }
  }
  window.THIEP_RENDER = function (view) {
    if (!(!view || typeof view != "object")) {
      try {
        if (listeners) {
          listeners.abort();
        }
        listeners = new AbortController();
        state.keep = state.view !== null;
        state.view = view;
        state.mode = trimText(view.mode);
        var guest = getGuest();
        state.guest = guest;
        disabledSheets = {};
        renderCouple(view, guest);
        renderFamilies(view);
        setupEventSection(view, guest, "venue", getCeremony);
        setupEventSection(view, guest, "reception", getReception);
        setupEventSection(view, guest, "schedule", function (config, side) {
          return getSchedule(config, side).length > 0;
        });
        renderGallery(view);
        renderMemories(view);
        renderWishes(view);
        loadWishes();
        renderRsvp(view);
        renderGifts(view, guest);
        renderThanks(view);
        configureMusic(view);
        updateSheetVisibility(view);
        var seo = view.seo || {};
        if (trimText(seo.title)) {
          document.title = trimText(seo.title);
        }
        var description = query('meta[name="description"]');
        if (description && trimText(seo.description)) {
          description.setAttribute("content", trimText(seo.description));
        }
      } catch (error) {
        if (window.console) {
          console.error("Đưa nàng về dinh:", error);
        }
      }
      var listenerOptions = {
        signal: listeners.signal,
      };
      document.addEventListener("click", handleClick, listenerOptions);
      document.addEventListener("keydown", handleKeydown, {
        signal: listeners.signal,
        capture: true,
      });
      document.addEventListener("submit", handleSubmit, listenerOptions);
      var viewer = query("#album-viewer");
      if (viewer) {
        viewer.addEventListener(
          "close",
          function () {
            album.revision++;
            cancelAlbumTransition();
          },
          listenerOptions,
        );
        var albumStage = query(".album-viewer-stage", viewer);
        var albumPointer = null;
        if (albumStage) {
          albumStage.addEventListener(
            "pointerdown",
            function (event) {
              if (event.pointerType === "touch" && event.isPrimary) {
                albumPointer = {
                  id: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                };
              }
            },
            listenerOptions,
          );
          albumStage.addEventListener(
            "pointercancel",
            function () {
              albumPointer = null;
            },
            listenerOptions,
          );
          albumStage.addEventListener(
            "pointerup",
            function (event) {
              var start = albumPointer;
              if (((albumPointer = null), !(!start || start.id !== event.pointerId))) {
                var deltaX = event.clientX - start.x;
                if (
                  Math.abs(deltaX) > 45 &&
                  Math.abs(deltaX) > Math.abs(event.clientY - start.y) * 1.5
                ) {
                  movePhoto(deltaX > 0 ? -1 : 1);
                }
              }
            },
            listenerOptions,
          );
        }
      }
      var wishCard = query(".wish-card");
      var wishPointer = null;
      if (wishCard) {
        wishCard.addEventListener(
          "pointerdown",
          function (event) {
            if (event.pointerType === "touch" && event.isPrimary) {
              wishPointer = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
              };
            }
          },
          listenerOptions,
        );
        wishCard.addEventListener(
          "pointerup",
          function (event) {
            var start = wishPointer;
            if (((wishPointer = null), !(!start || start.id !== event.pointerId))) {
              var deltaX = event.clientX - start.x;
              if (
                Math.abs(deltaX) > 48 &&
                Math.abs(deltaX) > Math.abs(event.clientY - start.y) * 1.5
              ) {
                showWish(state.wishIndex + (deltaX < 0 ? 1 : -1));
              }
            }
          },
          listenerOptions,
        );
      }
      var invitation = query("#invitation");
      if (invitation) {
        invitation.addEventListener(
          "invitation:phase",
          function () {
            if (state.view) {
              configureMusic(state.view);
            }
          },
          listenerOptions,
        );
      }
      var audio = query("#wedding-music");
      if (audio) {
        audio.addEventListener("play", syncMusicToggle, listenerOptions);
        audio.addEventListener("pause", syncMusicToggle, listenerOptions);
      }
      document.addEventListener(
        "visibilitychange",
        function () {
          if (document.hidden && audio) {
            audio.pause();
          }
        },
        listenerOptions,
      );
      window.addEventListener(
        "pagehide",
        function () {
          if (audio) {
            audio.pause();
          }
        },
        listenerOptions,
      );
      document.dispatchEvent(new CustomEvent("thiep:rendered"));
    }
  };
  function showConnectionNote() {
    const note = query("#connection-note");
    note.hidden = !window.invitationNotice;
    note.querySelector("span").textContent = window.invitationNotice || "";
    const retry = note.querySelector("button");
    retry.hidden = window.invitationNotice === "Đang cập nhật thiệp…";
    retry.onclick = () => location.reload();
  }
  async function renderInitialView() {
    if (!window.invitationReady) {
      if (window.THIEP_VIEW) window.THIEP_RENDER(window.THIEP_VIEW);
      return;
    }
    const intro = query("#crane-intro");
    if (!(await window.invitationReady)) {
      query("#crane-status").textContent = window.invitationError;
      const retry = query("#crane-retry");
      retry.hidden = false;
      retry.onclick = () => location.reload();
      return;
    }
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Complete the greeting faster on warm loads. Never wait for looping wing beats.
    if (motion && !window.simpleInvitationMotion && intro.getAnimations) {
      const flights = intro.getAnimations({ subtree: true }).filter(
        animation => animation.animationName === "fly-together" || animation.animationName === "stamp",
      );
      for (const animation of intro.getAnimations({ subtree: true })) {
        if (animation.effect.getTiming().iterations === 1) animation.playbackRate = 3;
      }
      await Promise.allSettled(flights.map(animation => animation.finished));
    }
    document.documentElement.dataset.loading = "leaving";
    window.THIEP_RENDER(window.THIEP_VIEW);
    if (motion && intro.animate) {
      const fade = intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: window.simpleInvitationMotion ? 240 : 460, easing: "ease-in-out" });
      await fade.finished.catch(() => {});
    }
    delete document.documentElement.dataset.loading;
    intro.remove();
    showConnectionNote();
    if (window.refreshInvitation) {
      const previous = window.THIEP_VIEW;
      await window.refreshInvitation;
      if (previous !== window.THIEP_VIEW) window.THIEP_RENDER(window.THIEP_VIEW);
      showConnectionNote();
    }
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", renderInitialView, {
        once: true,
      })
    : renderInitialView();
})();
