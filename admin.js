(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const { download, csv, rows, zip } = InviteFiles;
  const panel = $("#panel"),
    form = $("#person"),
    viewer = $("#viewer");
  const sides = { groom: "Nhà trai", bride: "Nhà gái" };
  const routes = { groom: "nha-trai", bride: "nha-gai" };
  const key = "thiep-draft-v1";
  const defaultMessage =
    "{khach} ơi, ngày {ngay} chúng mình tổ chức lễ cưới. Trân trọng mời {khach} đến chung vui cùng gia đình {ben} nhé!\n\n{link}";
  const initial = () => ({
    view: structuredClone(THIEP_VIEW),
    guests: [],
    message: defaultMessage,
    base: location.protocol === "file:" ? "" : new URL("./", location.href).href,
  });
  let data = initial(),
    current = "Tổng quan",
    dirty = false,
    editing = "",
    revision = 0;
  const online = Boolean(window.THIEP_SCRIPT_URL);
  let snapshot;
  const cacheKey = "thiep-view-cache:" + window.THIEP_SCRIPT_URL;
  async function sync(action, args = {}) {
    $("#app").inert = true;
    notify("Đang đồng bộ Google Sheets…");
    try {
      const result = await cardApi(action, { token: snapshot?.token, ...args });
      snapshot = result;
      if (action !== "save") data = result.data || initial();
      dirty = false;
      try {
        // Cache public configuration only, never guest details or sessions.
        if (result.data) localStorage.setItem(cacheKey, JSON.stringify(data.view));
      } catch {
        /* Storage is optional. */
      }
      notify(
        result.data
          ? "Đã đồng bộ Google Sheets."
          : "Bảng mới. Nhập bản sao cũ nếu có, kiểm tra địa chỉ web rồi chọn Lưu online để mở thiệp.",
      );
    } finally {
      $("#app").inert = false;
    }
  }
  async function saveGuest(change, hadChanges) {
    // Keep bulk import, unsaved configuration and older deployments on the full-save path.
    if (!online || !snapshot.incremental || !snapshot.data || hadChanges) return save();
    $("#app").inert = true;
    notify("Đang lưu khách…");
    try {
      const result = await cardApi("guest", {
        token: snapshot.token,
        version: snapshot.version,
        ...change,
      });
      snapshot.version = result.version;
      dirty = false;
      notify("Đã đồng bộ Google Sheets.");
    } catch (error) {
      notify(error.message, true);
    } finally {
      $("#app").inert = false;
    }
  }

  // Refresh only a visible dashboard. Discard responses overtaken by a save or edit.
  let checking = false;
  async function refreshStats() {
    if (
      !snapshot?.incremental ||
      checking ||
      document.hidden ||
      current !== "Tổng quan" ||
      dirty ||
      $("#app").inert ||
      $("#app").hidden ||
      $("dialog[open]") ||
      panel.contains(document.activeElement)
    )
      return;
    checking = true;
    const previous = snapshot;
    const version = snapshot.version;
    try {
      const result = await cardApi("stats", { token: snapshot.token });
      if (
        previous !== snapshot ||
        version !== snapshot.version ||
        current !== "Tổng quan" ||
        dirty ||
        $("#app").inert ||
        panel.contains(document.activeElement) ||
        $("dialog[open]")
      )
        return;
      if (result.version !== version) {
        notify("Dữ liệu đã thay đổi trên máy khác. Chọn Tải lại để cập nhật.", true);
        return;
      }
      if (
        JSON.stringify(result.rsvps) === JSON.stringify(snapshot.rsvps) &&
        JSON.stringify(result.wishes) === JSON.stringify(snapshot.wishes)
      )
        return;
      const opened = Array.from(panel.querySelectorAll("details"), (el) => el.open);
      Object.assign(snapshot, result);
      render();
      panel.querySelectorAll("details").forEach((el, i) => (el.open = opened[i]));
    } catch (error) {
      if (error.message.startsWith("Phiên đã hết hạn")) previous.incremental = false;
      if (!dirty && previous === snapshot) notify(error.message, true);
    } finally {
      checking = false;
    }
  }
  if (online) {
    setInterval(refreshStats, 90000);
    document.addEventListener("visibilitychange", refreshStats);
  }
  function dashboard() {
    const byId = new Map(snapshot.rsvps.map((r) => [r.id, r]));
    const replies = data.guests.map((g) => {
      const r = byId.get(g.id);
      return { g, reply: r?.side === g.side ? r : null };
    });
    const grid = box(panel, "stats");
    const yes = replies.filter((item) => item.reply?.response === "yes");
    const no = replies.filter((item) => item.reply?.response === "no");
    for (const [title, value] of [
      ["Số người tham dự", yes.reduce((sum, item) => sum + Number(item.reply.count), 0)],
      ["Thiệp báo vắng", no.length],
      ["Chưa trả lời", replies.length - yes.length - no.length],
    ])
      el("strong", el("div", grid, title), value);
    const table = el("details", panel, null, "card");
    el("summary", table, "Hồi đáp · " + yes.length + " thiệp xác nhận tham dự");
    const values = replies.map(({ g, reply }) => [
      label(g),
      sides[g.side],
      reply ? (reply.response === "yes" ? "Tham dự" : "Vắng") : "Chưa trả lời",
      reply?.count || "",
      reply?.message || "",
    ]);
    btn(table, "Xuất hồi đáp Excel", () =>
      InviteFiles.excel("hoi-dap.xlsx", [
        ["Khách", "Bên mời", "Trả lời", "Số người", "Lời nhắn"],
        ...values,
      ]),
    );
    for (const row of values) el("p", table, row.filter(Boolean).join(" · "), "entry");
    const wishes = el("details", panel, null, "card");
    el("summary", wishes, "Lời chúc · " + snapshot.wishes.length);
    for (const w of [...snapshot.wishes].reverse()) {
      const line = box(wishes, "between entry");
      el("span", line, w.name + " — " + w.message);
      const button = btn(line, w.visible === "yes" ? "Ẩn" : "Hiện", async () => {
        button.disabled = true;
        try {
          const updated = await cardApi("moderate", {
            token: snapshot.token,
            id: w.id,
            visible: w.visible !== "yes",
          });
          w.visible = updated.visible;
          button.textContent = w.visible === "yes" ? "Ẩn" : "Hiện";
          notify("Đã cập nhật lời chúc.");
        } finally {
          button.disabled = false;
        }
      });
    }
  }
  function notify(text, bad = false) {
    $("#status").textContent = text;
    $("#status").classList.toggle("bad", bad);
  }
  function changed() {
    revision++;
    dirty = true;
    notify(
      online
        ? "Có thay đổi chưa lưu lên Google Sheets."
        : "Có thay đổi chưa lưu. Xem trước hoặc lưu nháp trên máy này.",
    );
  }
  function run(action) {
    return async () => {
      try {
        await action();
      } catch (err) {
        notify(err.message, true);
      }
    };
  }
  function el(tag, root, text, cls) {
    const item = document.createElement(tag);
    if (text != null) item.textContent = text;
    if (cls) item.className = cls;
    root.append(item);
    return item;
  }
  const box = (root, cls = "row") => el("div", root, null, cls);
  function btn(root, text, fn, cls) {
    const b = el("button", root, text, cls);
    b.type = "button";
    b.onclick = run(fn);
    return b;
  }
  function card(title) {
    const section = box(panel, "card");
    el("h2", section, title);
    return section;
  }
  function field(root, label, target, k, type = "text") {
    const wrap = el("label", root, label);
    const input = el(type === "textarea" ? "textarea" : "input", wrap);
    if (type === "textarea") input.rows = 3;
    else input.type = type;
    const v = target[k] ?? "";
    if (type === "checkbox") input.checked = v;
    else input.value = type === "datetime-local" ? v.slice(0, 16) : v;
    if (type === "number") Object.assign(input, { min: 0, max: 1, step: 0.05 });
    input.oninput = () => {
      target[k] =
        type === "checkbox"
          ? input.checked
          : type === "number"
            ? +input.value
            : type === "datetime-local" && input.value
              ? input.value + ":00+07:00"
              : input.value;
      if (k === "startsAt" && target === data.view.sides.groom)
        data.view.weddingDate = input.value.slice(0, 10);
      changed();
    };
    return input;
  }
  function picker(root, title, accept, action) {
    const input = el("input", root);
    input.type = "file";
    input.accept = accept;
    input.hidden = true;
    input.onchange = run(async () => {
      const file = input.files[0];
      input.value = "";
      if (file) await action(file);
    });
    btn(root, title, () => input.click());
  }
  function media(root, target, audio = false) {
    const line = box(root);
    if (!audio && target.url) {
      const img = el("img", line, null, "thumb");
      img.alt = "Ảnh";
      img.src = target.url;
    }
    if (!target.url?.startsWith("data:")) field(line, "Đường dẫn", target, "url");
    else
      btn(line, "Bỏ tệp", () => {
        target.url = "";
        changed();
        render();
      });
    if (online) return;
    picker(line, audio ? "Chọn nhạc" : "Chọn ảnh", audio ? "audio/*" : "image/*", async (file) => {
      if (!file.type.startsWith(audio ? "audio/" : "image/") || file.size > 15000000)
        throw Error("Sai loại tệp hoặc dung lượng vượt 15 MB.");
      const reader = new FileReader();
      reader.onload = () => {
        target.url = reader.result;
        changed();
        render();
      };
      reader.readAsDataURL(file);
    });
  }
  const uid = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(10)), (v) => v.toString(16).padStart(2, "0")).join(
      "",
    );
  const label = (g) => [g.prefix, g.name].filter(Boolean).join(" ");
  const guest = (g) => ({
    version: 1,
    invitationSide: g.side,
    label: label(g),
    name: g.name,
    message: g.message,
  });
  function isLocalHost(host) {
    if (host === "localhost" || host === "[::1]") return true;
    if (!/^\d+(?:\.\d+){3}$/.test(host)) return false;
    const [first, second] = host.split(".").map(Number);
    return (
      first === 127 ||
      first === 10 ||
      (first === 192 && second === 168) ||
      (first === 172 && second >= 16 && second <= 31)
    );
  }
  function url(g) {
    if (!/^https?:\/\//i.test(data.base))
      throw Error("Nhập địa chỉ website ở Tổng quan trước khi tạo link.");
    let root = new URL(data.base);
    // A Sheet initialized on Live Server may still contain a loopback URL after deployment.
    if (
      online &&
      isLocalHost(root.hostname) &&
      location.protocol === "https:" &&
      !isLocalHost(location.hostname)
    ) {
      root = new URL("./", location.href);
    }
    root.search = root.hash = "";
    root.pathname = root.pathname.replace(/(index\.html)?\/?$/, "").replace(/\/?$/, "/");
    const directory = new URL(routes[g.side] + "/", root);
    if (!g.id) return directory.href;
    if (online && isLocalHost(root.hostname)) {
      directory.searchParams.set("id", g.id);
      return directory.href;
    }
    return new URL(g.id + (online ? "" : "/"), directory).href;
  }
  function invitation(g) {
    const values = {
      khach: label(g),
      ten: g.name,
      ben: sides[g.side].toLowerCase(),
      link: url(g),
      ngay: data.view.sides[g.side].startsAt.slice(0, 10).split("-").reverse().join("/"),
    };
    const template = data[g.side + "Message"] || data.message;
    return template.replace(/\{(khach|ten|ben|link|ngay)\}/g, (_, k) => values[k]);
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Đã sao chép.");
    } catch {
      prompt("Sao chép nội dung sau", text);
    }
  }
  function preview(g) {
    const frame = document.createElement("iframe");
    frame.title = "Xem trước thiệp";
    const payload = { guest: g && guest(g) };
    if (location.protocol === "file:") payload.preview = data.view;
    else frame.draftView = structuredClone(data.view);
    frame.name = "thiep:" + encodeURIComponent(JSON.stringify(payload));
    frame.style.visibility = "hidden";
    frame.onload = () => (frame.style.visibility = "visible");
    frame.src = "index.html";
    $("#stage").replaceChildren(frame);
    viewer.showModal();
  }
  $("#narrow").onclick = () => ($("#stage iframe").style.maxWidth = "390px");
  $("#wide").onclick = () => ($("#stage iframe").style.maxWidth = "");
  $("#close").onclick = () => viewer.close();
  viewer.onclose = () => $("#stage").replaceChildren();
  $("#preview").onclick = () => preview();

  function stats() {
    const grid = box(panel, "stats");
    for (const side of ["", "groom", "bride"]) {
      const item = el("div", grid, sides[side] || "Tổng khách");
      el("strong", item, data.guests.filter((g) => !side || g.side === side).length);
    }
  }
  function edit(g = { prefix: "Bạn", name: "", side: "groom", message: "" }) {
    editing = g.id || "";
    for (const k of ["prefix", "name", "side", "message"]) form.elements[k].value = g[k];
    $("#edit").showModal();
    form.elements.name.focus();
  }
  $("#cancel").onclick = () => $("#edit").close();
  form.onsubmit = (e) => {
    e.preventDefault();
    const g = Object.fromEntries(new FormData(form));
    for (const k in g) g[k] = g[k].trim();
    if (!g.name || label(g).length > 60)
      return alert("Nhập tên khách. Tổng tên và xưng hô tối đa 60 ký tự.");
    const hadChanges = dirty;
    g.id = editing || uid();
    if (editing) data.guests[data.guests.findIndex((item) => item.id === editing)] = g;
    else data.guests.push(g);
    $("#edit").close();
    changed();
    render("Khách mời");
    saveGuest({ id: g.id, guest: g }, hadChanges);
  };
  const headers = ["Tên khách", "Xưng hô", "Bên mời", "Lời mời", "ID", "Link"];
  const normalize = (s) =>
    String(s || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]/g, "");
  async function importGuests(file) {
    const [first, ...lines] = (await rows(file)).filter((row) => row.some(Boolean));
    if (!first) throw Error("Danh sách trống.");
    const keys = first.map(normalize);
    const column = (...names) => keys.findIndex((k) => names.includes(k));
    const name = column("tenkhach", "ten", "hoten", "name", "tenkhachmoi"),
      side = column("benmoi", "ben", "side", "nha");
    if (name < 0 || side < 0) throw Error("Cần cột Tên khách và Bên mời. Hãy tải mẫu CSV.");
    const list = new Map(data.guests.map((g) => [g.id, g]));
    lines.forEach((r, i) => {
      const read = (n) =>
        String(r[n] || "")
          .trim()
          .replace(/^'(?=[=+@-])/, "");
      const s = normalize(read(side));
      const g = {
        name: read(name),
        side: ["nhatrai", "trai", "groom"].includes(s)
          ? "groom"
          : ["nhagai", "gai", "bride"].includes(s)
            ? "bride"
            : "",
        prefix: read(column("xungho", "prefix")),
        message: read(column("loimoi", "message")),
        id: read(column("id")) || uid(),
      };
      if (!validGuest(g)) throw Error("Kiểm tra tên, bên mời, ID hoặc độ dài lời mời ở dòng " + (i + 2));
      list.set(g.id, g);
    });
    data.guests = [...list.values()];
    changed();
    render();
    if (await save())
      notify(
        "Đã nhập " +
          lines.length +
          (online ? " dòng lên Google Sheets." : " dòng. Kiểm tra danh sách trước khi xuất."),
      );
  }
  function validGuest(g) {
    return (
      ["groom", "bride"].includes(g.side) &&
      /^[a-f0-9]{20}$/.test(g.id) &&
      [g.name, g.message, g.prefix].every((v) => typeof v === "string") &&
      g.name.trim() &&
      label(g).length <= 60 &&
      g.message.length <= 160
    );
  }
  function guests() {
    stats();
    const section = card("Danh sách khách");
    const actions = box(section);
    btn(actions, "+ Thêm khách", () => edit(), "primary");
    picker(actions, "Nhập Excel / CSV", ".xlsx,.csv", importGuests);
    btn(actions, "Mẫu CSV", () => csv([headers, ["Nguyễn Văn An", "Bạn", "Nhà trai", "", "", ""]]));
    btn(actions, "Xuất CSV", () =>
      csv([
        headers,
        ...data.guests.map((g) => [g.name, g.prefix, sides[g.side], g.message, g.id, url(g)]),
      ]),
    );
    btn(actions, "Xuất Excel", () =>
      InviteFiles.excel("khach-moi.xlsx", [
        headers,
        ...data.guests.map((g) => [g.name, g.prefix, sides[g.side], g.message, g.id, url(g)]),
      ]),
    );
    const filters = box(section);
    const search = el("input", filters);
    search.placeholder = "Tìm tên hoặc ID…";
    search.type = "search";
    const select = el("select", filters);
    for (const [v, n] of Object.entries({ "": "Cả hai nhà", ...sides }))
      el("option", select, n).value = v;
    const list = box(section, "grid-list");
    function show() {
      list.replaceChildren();
      for (const g of data.guests.filter(
        (g) =>
          (!select.value || select.value === g.side) &&
          normalize(label(g) + " " + g.id).includes(normalize(search.value)),
      )) {
        const line = box(list, "between entry");
        const detail = box(line, "detail");
        el("strong", detail, label(g));
        el("p", detail, sides[g.side] + " · " + g.id, "note");
        const buttons = box(line);
        btn(buttons, "Xem", () => preview(g));
        btn(buttons, "Copy link", () => copy(url(g)));
        btn(buttons, "Copy lời mời", () => copy(invitation(g)));
        btn(buttons, "Sửa", () => edit(g));
        btn(
          buttons,
          "Xóa",
          () => {
            if (!confirm("Xóa " + label(g) + " khỏi danh sách?")) return;
            const hadChanges = dirty;
            data.guests = data.guests.filter((item) => item !== g);
            changed();
            render();
            saveGuest({ id: g.id, remove: true }, hadChanges);
          },
          "danger",
        );
      }
      if (!list.childElementCount) el("p", list, "Chưa có khách phù hợp.", "note");
    }
    search.oninput = select.onchange = show;
    show();
    const message = card("Lời mời gửi qua Zalo");
    field(message, "Mẫu tin nhắn", data, "message", "textarea");
    el("p", message, "Dùng {khach} cho xưng hô và tên, {ten} cho tên, {ngay}, {ben} và {link}.", "note");
  }

  function overview() {
    stats();
    if (online) dashboard();
    const info = card("Thiệp của hai gia đình");
    field(info, "Địa chỉ website đã đăng (gồm cả thư mục con nếu có)", data, "base", "url");
    for (const [side, name] of Object.entries(sides)) {
      const line = box(info, "between entry");
      el(
        "strong",
        line,
        name + " · " + data.view.sides[side].startsAt.slice(0, 10).split("-").reverse().join("/"),
      );
      const buttons = box(line);
      btn(buttons, "Xem thiệp", () => preview({ side }));
      btn(buttons, "Copy link", () => copy(url({ side })));
      const event = data.view.sides[side];
      if (event.startsAt.slice(0, 10) !== event.reception.startsAt.slice(0, 10)) {
        el(
          "p",
          info,
          name +
            " có ngày lễ và ngày tiệc khác nhau. Bộ đếm và lời mời dùng ngày lễ. Hãy kiểm tra trước khi gửi.",
          "danger",
        );
      }
    }
    btn(info, "+ Thêm khách", () => edit(), "primary");
    const manage = card("Dữ liệu và sao lưu");
    const line = box(manage);
    if (online && !snapshot.data) {
      btn(line, "Khôi phục cấu hình đã lưu trên máy", () => {
        const cached = JSON.parse(localStorage.getItem(cacheKey));
        if (!cached) throw Error("Máy này chưa có cấu hình đã đồng bộ.");
        if (!confirm("Thay cấu hình đang sửa bằng bản lưu trên máy?")) return;
        data.view = cached;
        changed();
        render();
      });
    }
    btn(line, "Sao lưu riêng", () =>
      download("ban-nhap-rieng.json", JSON.stringify(data), "application/json"),
    );
    picker(line, "Nhập bản sao / cấu hình", ".json,.js", async (file) => {
      const raw = (await file.text()).replace(/\r\n/g, "\n");
      const imported = JSON.parse(
        file.name.endsWith(".js") ? raw.slice(raw.indexOf("})(") + 3, raw.indexOf("\n});") + 2) : raw,
      );
      const view = imported.view || imported;
      if (
        view.schema !== "thiep-view/v1" ||
        !view.sides?.bride ||
        !view.sides.groom ||
        !view.couple ||
        !Array.isArray(view.gallery) ||
        !Array.isArray(view.loveStory) ||
        (imported.view && (!Array.isArray(imported.guests) || !imported.guests.every(validGuest)))
      )
        throw Error("Tệp không đúng định dạng.");
      if (!confirm("Thay nội dung đang sửa bằng dữ liệu từ tệp?")) return;
      data = imported.view ? imported : { ...data, view };
      changed();
      render();
    });
    btn(line, "Xuất cấu hình", () => download("wedding-config.js", configText(), "text/javascript"));
    if (!online && window.showSaveFilePicker)
      btn(line, "Lưu vào tệp…", async () => {
        const handle = await showSaveFilePicker({ suggestedName: "wedding-config.js" });
        const stream = await handle.createWritable();
        await stream.write(configText());
        await stream.close();
        notify("Đã ghi cấu hình. Link khách được xuất riêng trong gói ZIP.");
      });
    btn(line, online ? "Khôi phục cấu hình từ tệp gốc" : "Nạp lại cấu hình web", () => {
      if (confirm("Bỏ các chỉnh sửa cấu hình? Danh sách khách vẫn được giữ.")) {
        data.view = structuredClone(THIEP_VIEW);
        changed();
        render();
      }
    });
    el(
      "p",
      manage,
      "Bản sao riêng gồm cả danh sách khách. File wedding-config.js chỉ chứa thông tin thiệp.",
      "note",
    );
  }
  function sequence(section, items, blank, build) {
    const refresh = () => {
      changed();
      render();
    };
    items.forEach((item, i) => {
      const group = box(section, "entry");
      const line = box(group);
      el("strong", line, "#" + (i + 1));
      for (const [symbol, diff] of [
        ["↑", -1],
        ["↓", 1],
      ]) {
        btn(line, symbol, () => {
          [items[i], items[i + diff]] = [items[i + diff], items[i]];
          refresh();
        }).disabled = !items[i + diff];
      }
      btn(
        line,
        "Xóa",
        () => {
          items.splice(i, 1);
          refresh();
        },
        "danger",
      );
      build(group, item);
    });
    btn(section, "+ Thêm mục", () => {
      items.push(blank());
      refresh();
    });
  }
  function family() {
    const view = data.view;
    for (const [side, title] of Object.entries(sides)) {
      const person = view.couple[side],
        grid = box(card(title), "grid");
      field(grid, "Tên hiển thị", person, "displayName");
      field(grid, "Họ tên đầy đủ", person, "fullName");
      field(grid, "Tên bố", person.parents, "fatherName");
      field(grid, "Tên mẹ", person.parents, "motherName");
      field(grid, "Quê quán", person, "hometown");
    }
    const intro = card("Bìa và lời mời");
    field(intro, "Dòng kính mời trên bìa chung", view.intro, "welcomePrefix");
    field(intro, "Lời chào chung", view.invitation, "greeting");
    field(intro, "Nội dung lời mời", view.invitation, "message", "textarea");
    field(intro, "Lời cảm ơn", view.footer, "message", "textarea");
  }
  function events(side) {
    const details = data.view.sides[side];
    const invite = card("Lời mời " + sides[side].toLowerCase());
    field(invite, "Dòng kính mời", details, "greeting").placeholder =
      "Gia đình " + sides[side].toLowerCase() + " kính mời";
    field(invite, "Nội dung trên thiệp", details, "message", "textarea").placeholder =
      data.view.invitation.message;
    field(invite, "Lời mời Zalo", data, side + "Message", "textarea").placeholder = data.message;
    el(
      "p",
      invite,
      "Để trống để dùng mẫu chung. Lời mời riêng của từng khách được ưu tiên trên thiệp.",
      "note",
    );
    for (const [title, item] of [
      ["Buổi lễ", details],
      ["Tiệc cưới", details.reception],
    ]) {
      const grid = box(card(title), "grid");
      field(grid, "Ngày giờ Việt Nam", item, "startsAt", "datetime-local");
      field(grid, "Tên lễ / địa điểm", item.venue, "name");
      field(grid, "Địa chỉ", item.venue, "address");
      field(grid, "Google Maps (https)", item.venue, "mapUrl", "url");
      if (item === details.reception) field(grid, "Ngày âm lịch", item, "lunarDate");
    }
    sequence(
      card("Lịch trình"),
      details.schedule,
      () => ({ time: "", title: "" }),
      (group, item) => {
        const grid = box(group, "grid");
        field(grid, "Giờ", item, "time", "time");
        field(grid, "Hoạt động", item, "title");
      },
    );
    const gift = data.view.gift[side],
      section = card("Quà mừng");
    field(section, "Ngân hàng", gift, "bankName");
    field(section, "Tên chủ tài khoản", gift, "accountName");
    field(section, "Số tài khoản", gift, "accountNumber");
    media(section, gift.qr);
  }
  function gallery() {
    const view = data.view;
    media(card("Ảnh cưới chính"), view.intro.hero);
    const music = card("Nhạc nền");
    media(music, view.music.track, true);
    field(music, "Âm lượng (0 đến 1)", view.music, "volume", "number");
    field(music, "Phát lặp lại", view.music, "loop", "checkbox");
    sequence(
      card("Album ảnh"),
      view.gallery,
      () => ({ id: uid(), url: "", alt: "" }),
      (group, item) => {
        media(group, item);
        field(group, "Mô tả ảnh", item, "alt");
      },
    );
  }
  function settings() {
    const v = data.view;
    const opts = (v.personalization ??= {});
    const rules = card("Thiệp theo bên mời");
    for (const [k, n] of Object.entries({
      onlyVenue: "Chỉ hiện địa điểm của bên mời",
      onlySchedule: "Chỉ hiện lịch trình của bên mời",
      onlyGift: "Chỉ hiện quà mừng của bên mời",
      reverseNames: "Đặt tên cô dâu trước trên thiệp nhà gái",
      showName: "Hiện tên khách trên bìa",
      prefill: "Điền tên khách khi viết lời chúc",
    })) {
      opts[k] ??= true;
      field(rules, n, opts, k, "checkbox");
    }
    const modules = box(card("Nội dung hiển thị"), "grid");
    for (const [k, n] of Object.entries({
      invitation: "Lời mời",
      families: "Gia đình",
      venues: "Lễ và tiệc",
      schedules: "Lịch trình",
      gallery: "Album",
      loveStory: "Chuyện chúng mình",
      countdown: "Đếm ngược",
      music: "Nhạc nền",
      wishes: "Lời chúc",
      rsvp: "Xác nhận",
      gift: "Quà mừng",
      footer: "Cảm ơn",
    }))
      field(modules, n, v.modules, k, "checkbox");
    const meta = card("Giao diện và tìm kiếm");
    const color = el("select", el("label", meta, "Màu thiệp"));
    el("option", color, "Xanh lá mạ").value = "la-ma";
    el("option", color, "Xanh rừng").value = "forest";
    color.value = v.theme || "la-ma";
    color.onchange = () => {
      v.theme = color.value;
      changed();
    };
    field(meta, "Tiêu đề", v.seo, "title");
    field(meta, "Mô tả", v.seo, "description", "textarea");
    field(meta, "Cho phép lời nhắn khi xác nhận", v.rsvp, "allowMessage", "checkbox");
  }

  const pages = {
    "Tổng quan": overview,
    "Khách mời": guests,
    "Gia đình & Lời mời": family,
    "Nhà trai": () => events("groom"),
    "Nhà gái": () => events("bride"),
    "Ảnh & Nhạc": gallery,
    "Chuyện chúng mình": () =>
      sequence(
        card("Các cột mốc"),
        data.view.loveStory,
        () => ({ title: "", note: "" }),
        (group, item) => {
          field(group, "Tiêu đề", item, "title");
          field(group, "Nội dung", item, "note");
        },
      ),
    "Cài đặt": settings,
  };
  function render(page = current) {
    current = page;
    if (online) stored(tab, pageKey, page);
    $("#brand").textContent =
      data.view.couple.groom.displayName + " & " + data.view.couple.bride.displayName;
    $("main h1").textContent = page;
    for (const button of $("nav").children)
      button.classList.toggle("active", button.textContent === page);
    panel.replaceChildren();
    pages[page]();
  }
  function configText(view = data.view) {
    return (
      "window.THIEP_VIEW = (function freeze(value) {\n  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }\n  return value;\n})(" +
      JSON.stringify(view, null, 2) +
      ");\n"
    );
  }
  function publish() {
    if (data.guests.length > 65000 || !data.guests.every(validGuest))
      throw Error("Kiểm tra danh sách khách trước khi xuất.");
    const files = [];
    const view = structuredClone(data.view);
    const mediaFiles = [
      view.intro.hero,
      ...view.gallery,
      view.music.track,
      view.gift.groom.qr,
      view.gift.bride.qr,
    ];
    for (const item of mediaFiles) {
      const match = /^data:(image|audio)\/([a-z0-9.+-]+);base64,/i.exec(item?.url);
      if (!match) continue;
      const extensions = {
        jpeg: "jpg",
        png: "png",
        webp: "webp",
        gif: "gif",
        avif: "avif",
        "svg+xml": "svg",
        mpeg: "mp3",
        mp3: "mp3",
        mp4: "m4a",
        wav: "wav",
        ogg: "ogg",
        aac: "aac",
      };
      const ext = Object.hasOwn(extensions, match[2]) && extensions[match[2]];
      if (!ext) throw Error("Định dạng chưa hỗ trợ khi xuất ZIP: " + match[2]);
      const path = "assets/uploads/" + uid() + "." + ext;
      const bytes = Uint8Array.from(atob(item.url.slice(match[0].length)), (c) => c.charCodeAt(0));
      files.push([path, bytes]);
      item.url = "./" + path;
    }
    files.push(["config/wedding-config.js", configText(view)]);
    for (const g of [{ side: "groom" }, { side: "bride" }, ...data.guests]) {
      const path = routes[g.side] + "/" + (g.id ? g.id + "/" : "") + "index.html";
      const payload = encodeURIComponent(JSON.stringify({ guest: guest(g) }));
      const html =
        '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Thiệp cưới · ' +
        sides[g.side] +
        "</title>" +
        "<style>body{margin:0}iframe{display:block;border:0;width:100%;height:100vh;height:100dvh}</style>" +
        '<iframe title="Thiệp cưới" name="thiep:' +
        payload +
        '" src="' +
        (g.id ? "../../" : "../") +
        'index.html"></iframe></html>';
      files.push([path, html]);
    }
    download("thiep-va-khach.zip", zip(files), "application/zip");
  }
  // Large image and music drafts exceed localStorage's small per-site limit.
  function largeDraft(value) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(key, 1);
      request.onupgradeneeded = () => request.result.createObjectStore("drafts");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("drafts", value ? "readwrite" : "readonly");
        const store = tx.objectStore("drafts");
        const op = value ? store.put(value, "current") : store.get("current");
        tx.oncomplete = () => {
          db.close();
          resolve(op.result);
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
  }
  async function save() {
    if (online) {
      try {
        if (/data:[^"]*;base64,/i.test(JSON.stringify(data.view)))
          throw Error("Hãy thay tệp ảnh và nhạc bằng đường dẫn trước khi lưu.");
        await sync("save", { version: snapshot.version, data });
        return true;
      } catch (error) {
        notify(error.message, true);
        return false;
      }
    }
    const version = revision;
    try {
      const draft = JSON.stringify(data);
      if (draft.length > 2000000) {
        await largeDraft(draft);
        if (version !== revision) return false;
        localStorage.setItem(key, "indexed");
      } else localStorage.setItem(key, draft);
      dirty = false;
      notify("Đã lưu nháp trên máy. Xuất gói web để khách thấy thay đổi.");
      return true;
    } catch {
      notify("Không đủ bộ nhớ trình duyệt. Hãy tải bản sao riêng trước khi thoát.", true);
    }
  }
  $("#save").onclick = save;
  $("#publish").onclick = () => $("#export").showModal();
  if (online) {
    $("#save").textContent = "Lưu online";
    $("#publish").textContent = "Tải lại";
    $("#publish").onclick = run(async () => {
      if (dirty && !confirm("Bỏ thay đổi chưa lưu và tải lại từ Sheets?")) return;
      await sync("read");
      render();
    });
  }
  $("#zip").onclick = run(() => {
    $("#export").close();
    publish();
  });
  $("#dismiss").onclick = () => $("#export").close();
  window.addEventListener("beforeunload", (event) => {
    if (dirty) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  for (const title of Object.keys(pages)) btn($("nav"), title, () => render(title));
  const signin = $("#signin");
  const fields = signin.elements;
  const sessionKey = "thiep-admin:" + window.THIEP_SCRIPT_URL;
  const pageKey = sessionKey + ":page";
  const persistent = "localStorage";
  const tab = "sessionStorage";

  // Storage can be blocked by browser privacy settings. Login still works in memory.
  function stored(area, key, value) {
    try {
      const storage = window[area];
      if (value === undefined) return storage.getItem(key);
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
      return true;
    } catch {
      return null;
    }
  }
  function forgetSession() {
    stored(tab, sessionKey, null);
    stored(persistent, sessionKey, null);
  }
  function rememberSession() {
    forgetSession();
    const remember = fields.remember.checked;
    const record = JSON.stringify({
      token: snapshot.token,
      user: remember ? fields.user.value : undefined,
      expires: Date.now() + 7200000,
    });
    if (!stored(remember ? persistent : tab, sessionKey, record)) {
      if (remember) stored(tab, sessionKey, record);
      notify("Trình duyệt hạn chế lưu phiên. Bạn có thể cần đăng nhập lại sau khi tải trang.", true);
    }
  }
  function openAdmin() {
    signin.reset();
    $("#error").textContent = "";
    $("#login").hidden = true;
    $("#app").hidden = false;
    const page = online && stored(tab, pageKey);
    render(Object.hasOwn(pages, page) ? page : "Tổng quan");
  }
  async function restoreSession() {
    $("#remember-option").hidden = !online;
    if (!online) return;
    const raw = stored(tab, sessionKey) || stored(persistent, sessionKey);
    if (!raw) return;
    let record;
    try {
      record = JSON.parse(raw);
    } catch {
      forgetSession();
      return;
    }
    if (record?.user) {
      fields.user.value = record.user;
      fields.remember.checked = true;
    }
    if (!record?.token || !(record.expires > Date.now())) {
      forgetSession();
      $("#error").textContent = "Phiên đã hết hạn. Vui lòng đăng nhập lại.";
      return;
    }
    $("#restoring").hidden = false;
    try {
      await sync("read", { token: record.token });
      openAdmin();
    } catch (error) {
      if (error.message.startsWith("Phiên đã hết hạn")) {
        forgetSession();
        $("#error").textContent = "Phiên đã hết hạn. Vui lòng đăng nhập lại.";
      } else {
        $("#error").textContent = error.message;
      }
    }
  }
  $("#show-password").onclick = (event) => {
    const reveal = fields.password.type === "password";
    fields.password.type = reveal ? "text" : "password";
    event.currentTarget.setAttribute("aria-label", reveal ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  };
  signin.onsubmit = async (e) => {
    e.preventDefault();
    if (online) {
      const submit = signin.querySelector('[type="submit"]');
      submit.disabled = true;
      $("#error").textContent = "Đang kết nối Google Sheets…";
      try {
        await sync("login", { user: fields.user.value, password: fields.password.value });
        rememberSession();
      } catch (error) {
        $("#error").textContent = error.message;
        return;
      } finally {
        submit.disabled = false;
      }
    } else {
      if (fields.user.value !== "lamvanthai" || fields.password.value !== "1") {
        $("#error").textContent = "Tài khoản hoặc mật khẩu chưa đúng.";
        return;
      }
      try {
        const saved = localStorage.getItem(key);
        data = JSON.parse(saved === "indexed" ? await largeDraft() : saved) || initial();
      } catch {
        notify("Không đọc được bản nháp. Hãy nhập tệp sao lưu.", true);
      }
    }
    openAdmin();
  };
  $("#logout").onclick = async () => {
    if (dirty && !confirm("Thoát và bỏ thay đổi chưa lưu?")) return;
    dirty = false;
    if (online) {
      forgetSession();
      stored(tab, pageKey, null);
      $("#app").hidden = true;
      try {
        await cardApi("logout", { token: snapshot.token });
      } catch {
        /* The local session was cleared before contacting Apps Script. */
      }
    }
    location.reload();
  };
  window.addEventListener("storage", (event) => {
    if (event.key !== sessionKey || event.newValue || !snapshot || stored(tab, sessionKey)) return;
    if (dirty) {
      notify("Đã đăng xuất ở tab khác. Hãy sao lưu thay đổi trước khi tải lại.", true);
      return;
    }
    location.reload();
  });
  restoreSession().finally(() => {
    $("#restoring").hidden = true;
    signin.hidden = false;
  });
})();
