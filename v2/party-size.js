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
(function () {
  "use strict";

  var maxPartySize = 10;
  var copiedProperties = [
    "display",
    "flex-direction",
    "flex-wrap",
    "align-items",
    "justify-content",
    "gap",
    "row-gap",
    "column-gap",
    "margin-top",
    "margin-right",
    "margin-bottom",
    "margin-left",
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "line-height",
    "letter-spacing",
    "text-transform",
    "text-align",
    "color",
    "border-top-width",
    "border-right-width",
    "border-bottom-width",
    "border-left-width",
    "border-top-style",
    "border-right-style",
    "border-bottom-style",
    "border-left-style",
    "border-top-color",
    "border-right-color",
    "border-bottom-color",
    "border-left-color",
    "border-top-left-radius",
    "border-top-right-radius",
    "border-bottom-left-radius",
    "border-bottom-right-radius",
    "background-color",
    "box-shadow",
    "text-shadow",
    "max-width",
    "box-sizing",
  ];
  function ensurePartyStyles() {
    if (!document.getElementById("thiep-party-style")) {
      var style = document.createElement("style");
      style.id = "thiep-party-style";
      style.textContent =
        "[data-thiep-party-field][hidden]{display:none!important}[data-thiep-party-field] select{cursor:pointer;-webkit-appearance:none;appearance:none;resize:none}[data-thiep-party-field] select:focus{outline:none}";
      (document.head || document.documentElement).appendChild(style);
    }
  }
  function copyFieldStyles(pairs, messageHidden) {
    pairs.forEach(function (pair, index) {
      var computed = getComputedStyle(pair[0]);
      copiedProperties.forEach(function (property) {
        var value = computed.getPropertyValue(property);
        if (index === 0 && property === "display" && value === "none") {
          value = messageHidden ? "block" : value;
        }
        if (value) {
          pair[1].style.setProperty(property, value);
        }
      });
    });
  }
  function arrowBackground(color) {
    var svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='" +
      color +
      "' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>";
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  // Clone the existing message field to inherit the invitation layout and label styling.
  function attachPartySize(form) {
    if (form.querySelector('[name="thiepPartySize"]')) return;
    var messageField = form.querySelector("#rsvp-message-field, #rsvpMessageField");
    var textarea = messageField && messageField.querySelector('textarea[name="message"]');
    if (!messageField || !textarea) return;
    var partyField = messageField.cloneNode(true);
    var originals = [messageField].concat([].slice.call(messageField.querySelectorAll("*")));
    var clones = [partyField].concat([].slice.call(partyField.querySelectorAll("*")));
    var pairs = originals.map(function (element, index) {
      return [element, clones[index]];
    });
    var textareaIndex = originals.indexOf(textarea);
    var select = document.createElement("select");
    select.name = "thiepPartySize";
    select.id = "thiep-party-size";
    if (textarea.className) {
      select.className = textarea.className;
    }
    for (var count = 1; count <= maxPartySize; count++) {
      var option = document.createElement("option");
      option.value = String(count);
      option.textContent = count + " người";
      if (count === 1) {
        option.selected = true;
        option.defaultSelected = true;
      }
      select.appendChild(option);
    }
    var clonedTextarea = clones[textareaIndex];
    clonedTextarea.parentNode.replaceChild(select, clonedTextarea);
    pairs[textareaIndex][1] = select;
    partyField.removeAttribute("id");
    partyField.removeAttribute("hidden");
    [].slice.call(partyField.querySelectorAll("[id]")).forEach(function (element) {
      if (element !== select) {
        if (/count/i.test(element.id)) {
          if (element.parentNode) {
            element.parentNode.removeChild(element);
          }
          return;
        }
        element.removeAttribute("id");
      }
    });
    partyField.setAttribute("data-thiep-party-field", "");
    var label = partyField.tagName === "LABEL" ? partyField : partyField.querySelector("label");
    if (label) {
      var hint = null;
      [].slice.call(label.childNodes).forEach(function (child) {
        if (!(child === select || (child.nodeType === 1 && child.contains(select)))) {
          if (
            !hint &&
            child.nodeType === 1 &&
            /^(SPAN|SMALL|EM|I)$/.test(child.tagName) &&
            /\S/.test(child.textContent)
          ) {
            hint = child;
            return;
          }
          label.removeChild(child);
        }
      });
      if (hint) {
        hint.textContent = "(tính cả bạn)";
      }
      label.insertBefore(
        document.createTextNode(hint ? "Số người tham dự " : "Số người tham dự (tính cả bạn)"),
        label.firstChild,
      );
      if (!label.contains(select)) {
        label.htmlFor = "thiep-party-size";
      }
    }
    messageField.parentNode.insertBefore(partyField, messageField);
    function syncStyles() {
      copyFieldStyles(pairs, messageField.hidden);
      var computed = getComputedStyle(textarea);
      var color = computed.color || "#555";
      select.style.setProperty("width", "100%");
      select.style.setProperty("height", "auto");
      select.style.setProperty("min-height", "0");
      select.style.setProperty("background-image", arrowBackground(color));
      select.style.setProperty("background-repeat", "no-repeat");
      select.style.setProperty("background-position", "right 12px center");
      var padding = parseFloat(computed.paddingRight) || 0;
      select.style.setProperty("padding-right", Math.max(padding, 12) + 22 + "px");
      if (!computed.backgroundColor || computed.backgroundColor === "rgba(0, 0, 0, 0)") {
        select.style.setProperty("background-color", "transparent");
      }
      adjustSpacing();
    }
    function adjustSpacing() {
      var previous = partyField.previousElementSibling;
      if (!(partyField.hidden || !previous)) {
        var fieldRect = partyField.getBoundingClientRect();
        var previousRect = previous.getBoundingClientRect();
        var messageRect = messageField.getBoundingClientRect();
        if (!(!fieldRect.height || !previousRect.height || !messageRect.height)) {
          var gapAbove = fieldRect.top - previousRect.bottom;
          var gapBelow = messageRect.top - fieldRect.bottom;
          if (gapAbove > 0 && gapBelow < gapAbove - 1) {
            var margin = parseFloat(getComputedStyle(partyField).marginBottom) || 0;
            partyField.style.setProperty("margin-bottom", margin + (gapAbove - gapBelow) + "px");
          }
        }
      }
    }
    syncStyles();
    function syncVisibility() {
      var response = form.querySelector('[name="response"]:checked, [name="attendance"]:checked');
      partyField.hidden = !(response && response.value === "yes");
      adjustSpacing();
    }
    if (
      (form.addEventListener("change", syncVisibility),
      form.addEventListener("reset", function () {
        setTimeout(syncVisibility, 0);
      }),
      document.addEventListener("thiep:rendered", function () {
        syncStyles();
        syncVisibility();
      }),
      syncVisibility(),
      [0, 400, 1500].forEach(function (delay) {
        setTimeout(syncVisibility, delay);
      }),
      typeof IntersectionObserver == "function")
    ) {
      var observer = new IntersectionObserver(function (entries) {
        if (
          entries.some(function (entry) {
            return entry.isIntersecting;
          })
        ) {
          syncStyles();
        }
      });
      observer.observe(textarea);
    }
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncStyles, 150);
    });
  }
  function initializePartyFields() {
    ensurePartyStyles();
    [].slice.call(document.querySelectorAll("form.rsvp-live-form")).forEach(attachPartySize);
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", initializePartyFields)
    : initializePartyFields();
})();
