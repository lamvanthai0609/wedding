window.THIEP_VIEW = (function freeze(value) {
  if (value && typeof value === "object") { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
})({
  "schema": "thiep-view/v1",
  "template": {
    "id": "dua-nang-ve-dinh",
    "version": "1.0.10"
  },
  "mode": "publish",
  "locale": "vi-VN",
  "modules": {
    "intro": true,
    "invitation": true,
    "families": true,
    "venues": true,
    "schedules": true,
    "gallery": true,
    "dressCode": true,
    "music": true,
    "wishes": true,
    "rsvp": true,
    "gift": true,
    "footer": true
  },
  "weddingDate": "2027-10-24",
  "couple": {
    "groom": {
      "displayName": "Minh Tuấn",
      "fullName": "NGUYỄN MINH TUẤN",
      "parents": {
        "fatherName": "Nguyễn Văn Hải",
        "motherName": "Trần Thị Lan"
      },
      "hometown": "Hà Nội"
    },
    "bride": {
      "displayName": "Khánh Linh",
      "fullName": "TRẦN KHÁNH LINH",
      "parents": {
        "fatherName": "Trần Quốc Bảo",
        "motherName": "Lê Thị Hương"
      },
      "hometown": "Hải Phòng"
    }
  },
  "sides": {
    "groom": {
      "label": "Nhà trai",
      "startsAt": "2027-10-24T09:00:00+07:00",
      "venue": {
        "name": "Lễ thành hôn",
        "address": "Số 12 phố Minh Họa, Thanh Xuân, Hà Nội",
        "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
      },
      "schedule": [
        {
          "time": "09:00",
          "title": "Đón khách"
        },
        {
          "time": "09:30",
          "title": "Lễ ăn hỏi"
        },
        {
          "time": "10:00",
          "title": "Lễ gia tiên"
        },
        {
          "time": "10:30",
          "title": "Chụp ảnh lưu niệm"
        },
        {
          "time": "11:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Trung tâm tiệc cưới Ánh Dương",
          "address": "Số 12 phố Minh Họa, Thanh Xuân, Hà Nội",
          "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
        }
      }
    },
    "bride": {
      "label": "Nhà gái",
      "startsAt": "2027-10-24T11:00:00+07:00",
      "venue": {
        "name": "Lễ vu quy",
        "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
        "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
      },
      "schedule": [
        {
          "time": "11:00",
          "title": "Đón khách"
        },
        {
          "time": "11:30",
          "title": "Lễ thành hôn"
        },
        {
          "time": "12:00",
          "title": "Nâng ly"
        },
        {
          "time": "12:30",
          "title": "Chụp hình"
        },
        {
          "time": "13:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Nhà hàng tiệc cưới Hoa Sen",
          "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
          "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
        }
      }
    }
  },
  "invitation": {
    "greeting": "Trân trọng kính mời",
    "message": "Đến chung vui cùng gia đình\ntrong ngày trọng đại này."
  },
  "intro": {
    "kicker": "GỬI BẠN MỘT LỜI MỜI",
    "welcomePrefix": "Trân trọng kính mời",
    "startButtonLabel": "MỞ THIỆP",
    "titleLines": [
      "Ngày mình",
      "chung đôi"
    ],
    "image": {
      "id": "intro-photo",
      "url": "./assets/anh-cuoi.webp",
      "alt": "Ảnh cưới cô dâu chú rể",
      "focalPoint": {
        "x": 0.5,
        "y": 0.49
      }
    },
    "hero": {
      "id": "hero-photo",
      "url": "./assets/anh-cuoi.webp",
      "alt": "Ảnh cưới cô dâu chú rể",
      "focalPoint": {
        "x": 0.5,
        "y": 0.49
      }
    }
  },
  "gallery": [
    {
      "id": "album-01",
      "url": "./assets/story/anh-01.webp",
      "alt": "Cùng bước qua ngưỡng cửa"
    },
    {
      "id": "album-02",
      "url": "./assets/story/anh-02.webp",
      "alt": "Cười bên nhau"
    },
    {
      "id": "album-03",
      "url": "./assets/story/anh-03.webp",
      "alt": "Khoảnh khắc trao nhẫn"
    },
    {
      "id": "album-04",
      "url": "./assets/story/anh-04.webp",
      "alt": "Dạo bước qua sân"
    },
    {
      "id": "album-05",
      "url": "./assets/story/anh-05.webp",
      "alt": "Nắm tay bước vào nhà"
    },
    {
      "id": "album-06",
      "url": "./assets/story/anh-06.webp",
      "alt": "Bên bậc thềm"
    },
    {
      "id": "album-07",
      "url": "./assets/story/anh-07.webp",
      "alt": "Ngoảnh lại dưới mái hiên"
    },
    {
      "id": "album-08",
      "url": "./assets/story/anh-08.webp",
      "alt": "Chỉnh tay áo cho nhau"
    },
    {
      "id": "album-09",
      "url": "./assets/story/anh-09.webp",
      "alt": "Sân nhà ngày cưới"
    }
  ],
  "dressCode": {
    "message": "Bạn cứ chọn trang phục khiến mình\nthoải mái và tự tin nhất nhé!",
    "colors": [
      {
        "label": "Ngà",
        "value": "#f2e8d4"
      },
      {
        "label": "Be vàng",
        "value": "#d5b58f"
      },
      {
        "label": "Hồng đất",
        "value": "#be8b83"
      },
      {
        "label": "Xanh rêu nhạt",
        "value": "#a0a488"
      },
      {
        "label": "Nâu trầm",
        "value": "#8c7364"
      }
    ]
  },
  "music": {
    "track": {
      "id": "background-song",
      "url": "./assets/moi-duyen-vang.mp3",
      "title": "Mối Duyên Vàng"
    },
    "volume": 0.35,
    "loop": true
  },
  "wishes": {
    "maxVisibleEntries": 30
  },
  "rsvp": {
    "allowMessage": true
  },
  "gift": {
    "groom": {
      "bankName": "Ngân hàng Minh Họa",
      "accountName": "NGUYEN MINH TUAN",
      "accountNumber": "0000 1111 2222",
      "qr": {
        "id": "groom-gift-qr",
        "url": "./assets/qr-groom.svg",
        "alt": "Mã QR quà mừng nhà trai"
      }
    },
    "bride": {
      "bankName": "Ngân hàng Minh Họa",
      "accountName": "TRAN KHANH LINH",
      "accountNumber": "0000 3333 4444",
      "qr": {
        "id": "bride-gift-qr",
        "url": "./assets/qr-bride.svg",
        "alt": "Mã QR quà mừng nhà gái"
      }
    }
  },
  "footer": {
    "message": "Cảm ơn bạn đã dành thời gian\nvà tình cảm cho hai chúng mình."
  },
  "seo": {
    "title": "Đưa nàng về dinh — Minh Tuấn \u0026 Khánh Linh",
    "description": "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng mình."
  },
  "templateData": {
    "sampleWishes": [
      {
        "name": "Ngọc Anh",
        "message": "Chúc hai bạn luôn giữ được sự dịu dàng và thấu hiểu dành cho nhau."
      },
      {
        "name": "Hoàng Nam",
        "message": "Chúc Tuấn và Linh một đời bình an bên nhau, ngày nào cũng có thật nhiều niềm vui."
      },
      {
        "name": "Thu Hà",
        "message": "Mong ngôi nhà nhỏ của hai bạn luôn đầy ắp tiếng cười và những điều ấm áp."
      },
      {
        "name": "Minh Đức",
        "message": "Chúc mừng ngày chung đôi! Chúc hai bạn mãi nắm tay nhau qua mọi mùa trong cuộc sống."
      },
      {
        "name": "Phương Anh",
        "message": "Chúc hai bạn trăm năm hạnh phúc, luôn thương nhau như những ngày đầu."
      },
      {
        "name": "Gia Hân",
        "message": "Thật vui khi được có mặt trong ngày đặc biệt này. Chúc hai bạn một hành trình thật đẹp!"
      }
    ]
  }
});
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
  if (window.THIEP_MAP_LINK) return;
  var MARK = "data-thiep-map-hidden";
  var AUTO = /^https:\/\/(?:www\.)?google\.[a-z.]+\/maps\/(?:search|dir)\/\?api=1&/i;
  function collect(value, urls, depth) {
    if (!value || typeof value !== "object" || depth > 8) return;
    for (var name in value) {
      if (!Object.prototype.hasOwnProperty.call(value, name)) continue;
      var item = value[name];
      if (name === "mapUrl" && typeof item === "string" && item.trim()) urls[item.trim()] = true;
      else if (item && typeof item === "object") collect(item, urls, depth + 1);
    }
  }
  function hide(link) {
    if (!link.hasAttribute(MARK)) link.setAttribute(MARK, link.hidden ? "hidden" : "shown");
    link.hidden = true;
    link.style.setProperty("display", "none", "important");
  }
  function restore(link) {
    var was = link.getAttribute(MARK);
    link.removeAttribute(MARK);
    link.style.removeProperty("display");
    if (was === "shown" && link.hasAttribute("href")) link.hidden = false;
  }
  function apply() {
    if (typeof document.querySelectorAll !== "function") return;
    var urls = {};
    collect(window.THIEP_VIEW, urls, 0);
    var demo = {};
    if (window.THIEP_MAP_LINK_DEMO && window.THIEP_MAP_LINK_DEMO !== window.THIEP_VIEW) collect(window.THIEP_MAP_LINK_DEMO, demo, 0);
    var links = document.querySelectorAll("a[href], a[" + MARK + "]");
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var href = String(link.getAttribute("href") || "").trim();
      if (href && (AUTO.test(href) || demo[href]) && !urls[href]) hide(link);
      else if (link.hasAttribute(MARK)) restore(link);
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
  window.THIEP_MAP_LINK = { apply: apply, schedule: schedule };
  if (typeof MutationObserver === "function") {
    var watch = { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] };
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
