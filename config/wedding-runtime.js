(function () {
  if (window.THIEP_PHOTO_FRAME) return;
  var MARK = "data-thiep-frame";
  var ONCE = { once: true };
  // Bản xem trước đang chỉnh ảnh ghi đè theo media id trước khi portal gửi lại bản nháp.
  var overrides = {};
  function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }
  var resolver = document.createElement("a");
  function key(src) {
    if (!src) return "";
    resolver.setAttribute("href", String(src));
    return String(resolver.href || src).split("#")[0];
  }
  function frameOf(media) {
    var point = media.focalPoint;
    var hasPoint = point && typeof point === "object" && isFinite(point.x) && isFinite(point.y);
    var zoom = clamp(Number(media.zoom) || 1, 0.2, 4);
    if (!hasPoint && zoom === 1) return null;
    return {
      point: hasPoint,
      x: hasPoint ? clamp(Number(point.x), 0, 1) : 0.5,
      y: hasPoint ? clamp(Number(point.y), 0, 1) : 0.5,
      zoom: zoom
    };
  }
  function collect(value, frames, depth) {
    if (!value || typeof value !== "object" || depth > 8) return;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) collect(value[i], frames, depth + 1);
      return;
    }
    if (typeof value.id === "string" && typeof value.url === "string") {
      var frame = frameOf(Object.prototype.hasOwnProperty.call(overrides, value.id) ? overrides[value.id] : value);
      if (frame) {
        frames[key(value.url)] = frame;
        if (typeof value.thumbnailUrl === "string" && value.thumbnailUrl) frames[key(value.thumbnailUrl)] = frame;
      }
      return;
    }
    for (var name in value) {
      if (Object.prototype.hasOwnProperty.call(value, name)) collect(value[name], frames, depth + 1);
    }
  }
  function qrFrames(frames) {
    var gift = window.THIEP_VIEW && window.THIEP_VIEW.gift;
    if (!gift || typeof gift !== "object") return;
    var sides = ["groom", "bride"];
    for (var i = 0; i < sides.length; i++) {
      var qr = gift[sides[i]] && gift[sides[i]].qr;
      if (!qr || typeof qr.url !== "string" || !qr.url) continue;
      var frame = frameOf(Object.prototype.hasOwnProperty.call(overrides, qr.id) ? overrides[qr.id] : qr);
      if (!frame) continue;
      frame.qr = true;
      frames[key(qr.url)] = frame;
      if (typeof qr.thumbnailUrl === "string" && qr.thumbnailUrl) frames[key(qr.thumbnailUrl)] = frame;
    }
  }
  function placeQr(img, frame) {
    var x = pct(frame.x);
    var y = pct(frame.y);
    img.style.setProperty("object-position", x + " " + y);
    if (frame.zoom === 1) {
      img.style.removeProperty("scale");
      img.style.removeProperty("transform-origin");
      img.style.removeProperty("clip-path");
    } else {
      img.style.setProperty("scale", String(frame.zoom));
      img.style.setProperty("transform-origin", x + " " + y);
      if (frame.zoom > 1) {
        var cut = 1 - 1 / frame.zoom;
        img.style.setProperty("clip-path", "inset(" + pct(frame.y * cut) + " " + pct((1 - frame.x) * cut) + " " + pct((1 - frame.y) * cut) + " " + pct(frame.x * cut) + ")");
      } else {
        img.style.removeProperty("clip-path");
      }
    }
    img.setAttribute(MARK, "qr");
  }
  function reset(img) {
    var own = img.getAttribute(MARK);
    img.removeAttribute(MARK);
    if (own === "point" || own === "zoom" || own === "fit" || own === "center" || own === "qr") img.style.removeProperty("object-position");
    if (own === "fit") img.style.removeProperty("object-fit");
    if (own === "zoom" || own === "fit" || own === "qr") {
      img.style.removeProperty("scale");
      img.style.removeProperty("transform-origin");
      img.style.removeProperty("clip-path");
    }
  }
  function pct(value) {
    return Math.round(value * 10000) / 100 + "%";
  }
  function place(img, frame) {
    var style = window.getComputedStyle(img);
    var own = img.getAttribute(MARK);
    if (frame.qr && (own === "qr" || (style.objectFit !== "cover" && own !== "zoom" && own !== "fit" && own !== "point"))) {
      placeQr(img, frame);
      return;
    }
    if (own === "qr") reset(img);
    if (style.objectFit === "contain" && own !== "fit") {
      // Ảnh xem trọn (trình xem album): điểm lấy nét là để cắt khung, ở đây
      // chỉ làm ảnh lệch khỏi giữa nên luôn canh giữa.
      if (own !== "center") reset(img);
      img.style.setProperty("object-position", "50% 50%");
      img.setAttribute(MARK, "center");
      return;
    }
    if (style.objectFit !== "cover" && own !== "fit") {
      reset(img);
      return;
    }
    var x = pct(frame.x);
    var y = pct(frame.y);
    if (frame.point || frame.zoom < 1) img.style.setProperty("object-position", x + " " + y);
    // Ảnh mẫu đã tự cắt hình (khung vòm, khung tròn) thì chỉ đặt vị trí, không phóng.
    var foreignClip = own !== "zoom" && own !== "fit" && style.clipPath && style.clipPath !== "none";
    var scale = frame.zoom;
    var fit = false;
    if (frame.zoom < 1 && !foreignClip) {
      // Thu nhỏ: ảnh "contain" (thấy trọn) phóng lại k lần quanh focalPoint, k >= 1.
      var w = img.naturalWidth;
      var h = img.naturalHeight;
      var bw = img.clientWidth;
      var bh = img.clientHeight;
      if (!w || !h || !bw || !bh) {
        if (!img.complete) img.addEventListener("load", schedule, ONCE);
        scale = 1;
      } else {
        var contain = Math.min(bw / w, bh / h);
        var cover = Math.max(bw / w, bh / h);
        scale = Math.max(1, frame.zoom * cover / contain);
        fit = true;
      }
    }
    if (fit) img.style.setProperty("object-fit", "contain");
    else if (own === "fit") img.style.removeProperty("object-fit");
    if ((scale > 1 || fit) && !foreignClip) {
      var cut = 1 - 1 / scale;
      img.style.setProperty("scale", String(scale));
      img.style.setProperty("transform-origin", x + " " + y);
      img.style.setProperty("clip-path", "inset(" + pct(frame.y * cut) + " " + pct((1 - frame.x) * cut) + " " + pct((1 - frame.y) * cut) + " " + pct(frame.x * cut) + ")");
      img.setAttribute(MARK, fit ? "fit" : "zoom");
      return;
    }
    if (own === "zoom" || own === "fit") {
      img.style.removeProperty("scale");
      img.style.removeProperty("transform-origin");
      img.style.removeProperty("clip-path");
    }
    img.setAttribute(MARK, frame.point ? "point" : "none");
  }
  function apply() {
    if (typeof document.getElementsByTagName !== "function") return;
    var frames = {};
    collect(window.THIEP_VIEW, frames, 0);
    qrFrames(frames);
    var images = document.getElementsByTagName("img");
    for (var i = 0; i < images.length; i++) {
      var img = images[i];
      var frame = frames[key(img.getAttribute("src"))] || (img.currentSrc ? frames[key(img.currentSrc)] : null);
      if (frame) place(img, frame);
      else if (img.hasAttribute(MARK)) reset(img);
    }
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function run() {
      queued = false;
      apply();
    }, 0);
  }
  window.THIEP_PHOTO_FRAME = { apply: apply, schedule: schedule, key: key, overrides: overrides };
  if (typeof MutationObserver === "function") {
    var watch = { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] };
    new MutationObserver(schedule).observe(document.documentElement, watch);
  }
  document.addEventListener("DOMContentLoaded", schedule);
  document.addEventListener("thiep:rendered", schedule);
  window.addEventListener("load", schedule);
}());
(function () {
  if (window.THIEP_PARENT_TITLE) return;
  var TITLE = "(?:ông|bà)\\s*[:.]?\\s*";
  var TAIL = new RegExp("(^|[^\\p{L}])" + TITLE + "$", "iu");
  function esc(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function names() {
    var out = [];
    var couple = window.THIEP_VIEW && window.THIEP_VIEW.couple;
    ["groom", "bride"].forEach(function (key) {
      var parents = couple && couple[key] && couple[key].parents;
      if (!parents) return;
      [parents.fatherName, parents.motherName].forEach(function (name) {
        if (typeof name === "string" && name.trim()) out.push(name.trim());
      }, null);
    }, null);
    return out;
  }
  function nextText(node) {
    var next = node.nextSibling;
    if (!next && node.parentNode && node.parentNode.childNodes.length === 1) next = node.parentNode.nextSibling;
    while (next && next.nodeType === 3 && !next.nodeValue.trim()) next = next.nextSibling;
    return next ? String(next.textContent || "").trim() : "";
  }
  function apply() {
    if (!document.body || typeof document.createTreeWalker !== "function") return;
    var list = names();
    if (!list.length) return;
    var inline = list.map(function (name) {
      return new RegExp("(^|[^\\p{L}])" + TITLE + "(?=" + esc(name) + ")", "giu");
    }, null);
    var walker = document.createTreeWalker(document.body, 4, null);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    for (var i = 0; i < nodes.length; i++) {
      var text = nodes[i].nodeValue;
      if (!text || !/ông|bà/iu.test(text)) continue;
      var value = text;
      for (var j = 0; j < inline.length; j++) value = value.replace(inline[j], "$1");
      if (TAIL.test(value)) {
        var after = nextText(nodes[i]).toLowerCase();
        for (var k = 0; k < list.length; k++) {
          if (after.indexOf(list[k].toLowerCase()) === 0) { value = value.replace(TAIL, "$1"); break; }
        }
      }
      if (value !== text) nodes[i].nodeValue = value;
    }
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function run() {
      queued = false;
      apply();
    }, 0);
  }
  window.THIEP_PARENT_TITLE = { apply: apply, schedule: schedule };
  if (typeof MutationObserver === "function") {
    var watch = { childList: true, subtree: true, characterData: true };
    new MutationObserver(schedule).observe(document.documentElement, watch);
  }
  document.addEventListener("DOMContentLoaded", schedule);
  document.addEventListener("thiep:rendered", schedule);
  window.addEventListener("load", schedule);
}());
(function () {
  if (window.THIEP_LINE_BREAK) return;
  var SKIP = /url|src|href|image|photo|music|audio|video|id$/i;
  function values() {
    var out = [];
    function walk(value, key, depth) {
      if (depth > 8 || value == null) return;
      if (typeof value === "string") {
        if (value.indexOf("\n") < 0 || SKIP.test(key)) return;
        var lines = value.split("\n").map(function (line) { return line.trim(); }).filter(Boolean);
        if (lines.length > 1) out.push(lines);
        return;
      }
      if (typeof value !== "object") return;
      Object.keys(value).forEach(function (k) { walk(value[k], k, depth + 1); }, null);
    }
    walk(window.THIEP_VIEW, "", 0);
    return out;
  }
  function matches(text, list) {
    for (var i = 0; i < list.length; i++) {
      var at = text.indexOf(list[i][0]);
      if (at < 0) continue;
      var next = text.indexOf(list[i][1], at + list[i][0].length);
      if (next > at && text.slice(at + list[i][0].length, next).indexOf("\n") >= 0) return true;
    }
    return false;
  }
  function apply() {
    if (!document.body || typeof document.createTreeWalker !== "function") return;
    var list = values();
    if (!list.length) return;
    var walker = document.createTreeWalker(document.body, 4, null);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.indexOf("\n") >= 0) nodes.push(node);
    }
    for (var i = 0; i < nodes.length; i++) {
      var text = nodes[i];
      var parent = text.parentNode;
      if (!parent || parent.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|PRE)$/.test(parent.nodeName)) continue;
      if (parent.hasAttribute("data-thiep-lines") || !matches(text.nodeValue, list)) continue;
      var mode = String(getComputedStyle(parent).whiteSpace || "normal");
      if (mode !== "normal" && mode !== "nowrap") continue;
      var wanted = mode === "nowrap" ? "pre" : "pre-line";
      if (parent.childNodes.length === 1) {
        parent.style.whiteSpace = wanted;
        parent.setAttribute("data-thiep-lines", "");
        continue;
      }
      var span = document.createElement("span");
      span.setAttribute("data-thiep-lines", "");
      span.style.whiteSpace = wanted;
      parent.replaceChild(span, text);
      span.appendChild(text);
    }
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function run() {
      queued = false;
      apply();
    }, 0);
  }
  window.THIEP_LINE_BREAK = { apply: apply, schedule: schedule };
  if (typeof MutationObserver === "function") {
    var watch = { childList: true, subtree: true, characterData: true };
    new MutationObserver(schedule).observe(document.documentElement, watch);
  }
  document.addEventListener("DOMContentLoaded", schedule);
  document.addEventListener("thiep:rendered", schedule);
  window.addEventListener("load", schedule);
}());
