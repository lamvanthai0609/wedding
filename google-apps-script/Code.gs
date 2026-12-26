// Paste into a script bound to the private spreadsheet. Run setup once as owner.
const columns = {
  Config: ["chunk", "json"],
  Guests: ["id", "side", "prefix", "name", "message"],
  RSVP: ["id", "side", "response", "count", "message", "updated"],
  Wishes: ["id", "guestId", "name", "message", "visible", "created"],
};
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  for (const name of Object.keys(columns)) {
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.appendRow(columns[name]);
      sheet.setFrozenRows(1);
    }
    check_(
      sheet.getRange(1, 1, 1, columns[name].length).getDisplayValues()[0].join() ===
        columns[name].join(),
      "Sai cột " + name,
    );
  }
  PropertiesService.getScriptProperties().setProperty("BOOK_ID", book.getId());
  const version = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty(
    "CARD_STATE",
    JSON.stringify({ card: version, wishes: version, reply: version }),
  );
}
// Edits made directly in the bound Sheet also invalidate the relevant cache.
function onEdit(e) {
  const name = e.range.getSheet().getName();
  const area = { Config: "card", Guests: "card", Wishes: "wishes", RSVP: "reply" }[name];
  if (typeof area !== "string") return;
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const props = PropertiesService.getScriptProperties();
    const state = JSON.parse(props.getProperty("CARD_STATE") || "{}");
    state[area] = Utilities.getUuid();
    props.setProperty("CARD_STATE", JSON.stringify(state));
  } finally {
    lock.releaseLock();
  }
}
function check_(ok, message) {
  if (!ok) throw new Error("Card: " + message);
}
function doPost(e) {
  let result;
  try {
    const raw = e.postData.contents;
    check_(raw.length < 2000000, "Dữ liệu quá lớn.");
    result = { ok: true, data: dispatch_(JSON.parse(raw)) };
  } catch (error) {
    result = {
      ok: false,
      temporary: !error.message.startsWith("Card: ") || error.message.includes("đang bận"),
      error: error.message.startsWith("Card: ")
        ? error.message.slice(6)
        : "Không thể đọc hoặc ghi Google Sheets. Kiểm tra cấu hình và thử lại.",
    };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
function dispatch_(request) {
  const props = PropertiesService.getScriptProperties();
  const cache = CacheService.getScriptCache();
  const action = request.action;
  let token = request.token;
  if (action === "login") {
    const password = props.getProperty("ADMIN_PASSWORD");
    check_(
      password && password.length >= 12,
      "Cần đặt ADMIN_PASSWORD từ 12 ký tự trong Script Properties.",
    );
    const failures = Number(cache.get("failures") || 0);
    check_(failures < 8, "Hãy thử đăng nhập lại sau 5 phút.");
    if (request.user !== "lamvanthai" || request.password !== password) {
      cache.put("failures", String(failures + 1), 300);
      check_(false, "Sai tài khoản hoặc mật khẩu.");
    }
    cache.remove("failures");
    token = Utilities.getUuid() + Utilities.getUuid();
    cache.put("admin:" + token, "yes", 7200);
  } else if (!["open", "wish", "reply"].includes(action)) {
    check_(
      typeof token === "string" && token.length === 72 && cache.get("admin:" + token) === "yes",
      "Phiên đã hết hạn. Sao lưu thay đổi rồi đăng nhập lại.",
    );
    if (action === "logout") {
      cache.remove("admin:" + token);
      return true;
    }
  }
  const bookId = props.getProperty("BOOK_ID");
  const load = () => SpreadsheetApp.openById(bookId);
  if (["open", "read", "login", "stats"].includes(action)) {
    // A writer publishes a new generation after flushing. Retry a racing read
    // instead of queuing every guest behind a script-wide lock.
    for (let attempt = 0; attempt < 3; attempt++) {
      const stamp = props.getProperty("CARD_STATE") || "{}";
      const state = JSON.parse(stamp);
      if (state.busy) {
        Utilities.sleep(120);
        continue;
      }
      try {
        const result =
          action === "open"
            ? openCard_(load, request, cache, bookId, state)
            : processCard_(load(), request, token);
        if ((props.getProperty("CARD_STATE") || "{}") === stamp) return result;
      } catch (error) {
        if ((props.getProperty("CARD_STATE") || "{}") === stamp) throw error;
      }
    }
    check_(false, "Hệ thống đang bận. Vui lòng thử lại.");
  }
  const lock = LockService.getScriptLock();
  check_(lock.tryLock(10000), "Hệ thống đang bận. Vui lòng thử lại.");
  try {
    return processCard_(load(), request, token);
  } finally {
    lock.releaseLock();
  }
}

// Never publish cache entries written under an older generation after a change.
function commit_(area, write) {
  const props = PropertiesService.getScriptProperties();
  const state = JSON.parse(props.getProperty("CARD_STATE") || "{}");
  check_(!state.busy, "Cần kiểm tra bảng và chạy lại setup sau lần ghi bị gián đoạn.");
  if (area === "card") props.setProperty("CARD_STATE", JSON.stringify({ ...state, busy: true }));
  try {
    write();
  } finally {
    SpreadsheetApp.flush();
    state[area] = Utilities.getUuid();
    props.setProperty("CARD_STATE", JSON.stringify(state));
  }
}
function cached_(cache, key, seconds, read) {
  try {
    const hit = cache.get(key);
    if (hit != null) return JSON.parse(hit);
  } catch (error) {
    console.warn("Cache read skipped");
  }
  const value = read();
  const raw = JSON.stringify(value);
  // At most three UTF-8 bytes per UTF-16 code unit. Skip oversized entries.
  if (value != null && raw.length <= 32000) {
    try {
      cache.put(key, raw, seconds);
    } catch (error) {
      console.warn("Cache write skipped");
    }
  }
  return value;
}
function record_(book, name, id) {
  const sheet = book.getSheetByName(name);
  const count = sheet.getLastRow() - 1;
  if (count < 1) return null;
  const cell = sheet
    .getRange(2, 1, count, 1)
    .createTextFinder(id)
    .matchEntireCell(true)
    .matchCase(true)
    .findNext();
  if (!cell) return null;
  const row = cell.getRow();
  const keys = columns[name];
  const data = sheet.getRange(row, 1, 1, keys.length).getDisplayValues()[0];
  if (data[0] !== id) return null;
  return { row, item: Object.fromEntries(keys.map((key, i) => [key, data[i]])) };
}
function openCard_(load, q, cache, bookId, state) {
  let book;
  const getBook = () => book || (book = load());
  const key = bookId + ":" + (state.card || "initial");
  const invalid = "Vui lòng mở đúng đường link thiệp riêng của bạn.";
  let guest, rsvp;
  if (q.id !== undefined) {
    check_(
      typeof q.id === "string" && /^[a-f0-9]{20}$/.test(q.id) && ["groom", "bride"].includes(q.side),
      invalid,
    );
    const person = cached_(
      cache,
      key + ":guest:" + q.id,
      3600,
      () => record_(getBook(), "Guests", q.id)?.item,
    );
    check_(person && person.side === q.side, invalid);
    guest = {
      name: person.name,
      label: [person.prefix, person.name].filter(Boolean).join(" "),
      message: person.message,
      invitationSide: person.side,
    };
    const reply = cached_(
      cache,
      bookId + ":reply:" + (state.reply || "initial") + ":" + q.id,
      300,
      () => record_(getBook(), "RSVP", q.id)?.item || {},
    );
    if (reply.side === q.side)
      rsvp = { response: reply.response, count: reply.count, message: reply.message };
  }
  const view = cached_(cache, key + ":view", 21600, () => {
    const config = rows_(getBook(), "Config");
    check_(config.length, "Thiệp chưa được lưu trên Google Sheets.");
    return JSON.parse(config.map((c) => c.json.slice(1)).join("")).view;
  });
  const wishes = cached_(cache, bookId + ":wishes:" + (state.wishes || "initial"), 300, () =>
    rows_(getBook(), "Wishes")
      .filter((w) => w.visible === "yes")
      .slice(-100)
      .map(({ id, name, message }) => ({ id, name, message })),
  );
  return { view, guest, wishes, rsvp };
}
function rows_(book, name) {
  const values = book.getSheetByName(name).getDataRange().getDisplayValues();
  const keys = columns[name];
  check_(values.shift().join() === keys.join(), "Sai tiêu đề cột " + name);
  return values
    .filter((row) => row.some(Boolean))
    .map((row) => Object.fromEntries(keys.map((key, i) => [key, row[i]])));
}
function write_(book, name, items, start) {
  const sheet = book.getSheetByName(name);
  const keys = columns[name];
  const values = items.map((item) =>
    keys.map((key) => {
      const text = String(item[key]);
      return /^[=+@'\-\s]/.test(text) ? "'" + text : text;
    }),
  );
  const old = sheet.getLastRow() - 1;
  if (values.length) {
    const extra = (start || 2) + values.length - 1 - sheet.getMaxRows();
    if (extra > 0) sheet.insertRowsAfter(sheet.getMaxRows(), extra);
    sheet
      .getRange(start || 2, 1, values.length, keys.length)
      .setNumberFormat("@")
      .setValues(values);
  }
  if (!start && old > values.length)
    sheet.getRange(values.length + 2, 1, old - values.length, keys.length).clearContent();
}
function validateGuests_(guests) {
  const ids = new Set();
  for (const g of guests) {
    check_(
      /^[a-f0-9]{20}$/.test(g.id) &&
        !ids.has(g.id) &&
        ["groom", "bride"].includes(g.side) &&
        typeof g.name === "string" &&
        g.name.trim() &&
        typeof g.prefix === "string" &&
        (g.prefix + " " + g.name).trim().length <= 60 &&
        typeof g.message === "string" &&
        g.message.length <= 160,
      "Thông tin khách không hợp lệ hoặc trùng ID.",
    );
    ids.add(g.id);
  }
}
function saveData_(book, data, previousConfig, previousGuests) {
  const { view, guests, base, message, groomMessage, brideMessage } = data;
  check_(
    view &&
      view.schema === "thiep-view/v1" &&
      view.sides.groom &&
      view.sides.bride &&
      Array.isArray(guests),
    "Cấu hình chưa hợp lệ.",
  );
  validateGuests_(guests);
  const json = JSON.stringify({ view, base, message, groomMessage, brideMessage });
  check_(!/data:[^"]*;base64,/i.test(json), "Hãy dùng đường dẫn cho ảnh và nhạc.");
  // Prefix each chunk to prevent date, formula or numeric conversion in Sheets.
  const parts = json.match(/[\s\S]{1,20000}/gu).map((part, i) => ({ chunk: i, json: "~" + part }));
  const previousJson = previousConfig.map((c) => c.json.slice(1)).join("");
  const changedGuests =
    guests.length !== previousGuests.length ||
    guests.some((g, i) => columns.Guests.some((k) => g[k] !== previousGuests[i][k]));
  commit_("card", () => {
    try {
      if (json !== previousJson) write_(book, "Config", parts);
      if (changedGuests) write_(book, "Guests", guests);
    } catch (error) {
      if (json !== previousJson) write_(book, "Config", previousConfig);
      if (changedGuests) write_(book, "Guests", previousGuests);
      throw error;
    }
  });
}
function version_(config, guests) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      JSON.stringify([config, guests]),
      Utilities.Charset.UTF_8,
    ),
  );
}
function stats_(book) {
  return { wishes: rows_(book, "Wishes"), rsvps: rows_(book, "RSVP") };
}
function processCard_(book, q, token) {
  const action = q.action;
  if (action === "moderate") {
    check_(typeof q.id === "string" && /^[a-f0-9-]{36}$/.test(q.id), "ID không hợp lệ.");
    const wish = record_(book, "Wishes", q.id);
    check_(wish, "Không tìm thấy lời chúc.");
    wish.item.visible = q.visible === true ? "yes" : "no";
    commit_("wishes", () => write_(book, "Wishes", [wish.item], wish.row));
    return wish.item;
  }
  const config = rows_(book, "Config");
  const json = config.map((c) => c.json.slice(1)).join("");
  if (["read", "login", "stats", "save", "guest"].includes(action)) {
    const guests = rows_(book, "Guests");
    const version = version_(config, guests);
    if (action === "stats") return { version, ...stats_(book) };
    if (action === "save" || action === "guest") {
      check_(
        version === q.version,
        "Dữ liệu đã thay đổi trên máy khác. Sao lưu rồi tải lại trước khi sửa.",
      );
      if (action === "save") {
        saveData_(book, q.data, config, guests);
        return processCard_(book, { action: "read" }, token);
      }
      check_(
        config.length && typeof q.id === "string" && /^[a-f0-9]{20}$/.test(q.id),
        "Kiểm tra ID khách.",
      );
      const hit = record_(book, "Guests", q.id);
      const index = guests.findIndex((g) => g.id === q.id);
      check_(q.remove ? hit && index >= 0 : q.guest?.id === q.id, "Không tìm thấy khách.");
      if (!q.remove) validateGuests_([q.guest]);
      const sheet = book.getSheetByName("Guests");
      commit_("card", () => {
        if (q.remove) sheet.deleteRow(hit.row);
        else write_(book, "Guests", [q.guest], hit ? hit.row : sheet.getLastRow() + 1);
      });
      return { version: version_(config, rows_(book, "Guests")) };
    }
    const settings = config.length ? JSON.parse(json) : null;
    check_(settings || !guests.length, "Thiếu cấu hình. Khôi phục trang Config trước khi lưu.");
    return {
      token,
      version,
      incremental: true,
      data: settings ? { ...settings, guests } : null,
      ...stats_(book),
    };
  }
  check_(
    config.length && typeof q.id === "string" && /^[a-f0-9]{20}$/.test(q.id),
    "Vui lòng mở đúng đường link thiệp riêng của bạn.",
  );
  const view = JSON.parse(json).view;
  const person = record_(book, "Guests", q.id)?.item;
  check_(person && person.side === q.side, "Vui lòng mở đúng đường link thiệp riêng của bạn.");
  const now = new Date().toISOString();
  check_(typeof q.message === "string" && q.message.length <= 300, "Lời nhắn tối đa 300 ký tự.");
  if (action === "reply") {
    check_(
      view.modules.rsvp &&
        ["yes", "no"].includes(q.response) &&
        Number.isInteger(q.count) &&
        q.count >= 1 &&
        q.count <= 10,
      "Thông tin tham dự chưa hợp lệ.",
    );
    const reply = record_(book, "RSVP", q.id);
    const item = {
      id: person.id,
      side: person.side,
      response: q.response,
      count: q.response === "yes" ? q.count : 0,
      message: view.rsvp.allowMessage === false ? "" : q.message,
      updated: now,
    };
    commit_("reply", () =>
      write_(book, "RSVP", [item], reply ? reply.row : book.getSheetByName("RSVP").getLastRow() + 1),
    );
    return item;
  }
  if (action === "wish") {
    check_(
      view.modules.wishes &&
        typeof q.name === "string" &&
        q.name.trim() &&
        q.name.length <= 60 &&
        q.message.trim(),
      "Kiểm tra tên và lời chúc.",
    );
    const wishes = rows_(book, "Wishes").filter((w) => w.guestId === person.id);
    const same = wishes.find((w) => w.message === q.message && w.name === q.name);
    if (same) return { ok: true, wish: { id: same.id } };
    if (wishes.length >= 3) return { ok: false, reason: "limit" };
    const id = Utilities.getUuid();
    commit_("wishes", () =>
      write_(
        book,
        "Wishes",
        [{ id, guestId: person.id, name: q.name, message: q.message, visible: "yes", created: now }],
        book.getSheetByName("Wishes").getLastRow() + 1,
      ),
    );
    return { ok: true, wish: { id } };
  }
  check_(false, "Yêu cầu không hợp lệ.");
}

// Run once in the Apps Script editor as the owner. Each slot holds one complete
// snapshot in a separate spreadsheet. No Drive-wide permissions are needed.
function installDailyBackup() {
  backupWedding();
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "backupWedding")) {
    ScriptApp.newTrigger("backupWedding")
      .timeBased()
      .everyDays(1)
      .atHour(3)
      .inTimezone("Asia/Ho_Chi_Minh")
      .create();
  }
}
function backupWedding() {
  const props = PropertiesService.getScriptProperties();
  const book = SpreadsheetApp.openById(props.getProperty("BOOK_ID"));
  const day = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  const slot = "BACKUP_" + new Date(day + "T00:00:00Z").getUTCDay();
  const lock = LockService.getScriptLock();
  check_(lock.tryLock(20000), "Hệ thống đang bận. Vui lòng thử lại.");
  try {
    check_(!JSON.parse(props.getProperty("CARD_STATE") || "{}").busy, "Bảng đang cập nhật.");
    check_(book.getSheetByName("Config").getLastRow() > 1, "Thiệp chưa được lưu trên Google Sheets.");
    const existing = props.getProperty(slot);
    const dest = existing
      ? SpreadsheetApp.openById(existing)
      : SpreadsheetApp.create("Thiệp cưới · " + slot);
    check_(dest.getId() !== book.getId(), "Kiểm tra ID bản sao.");
    if (!existing) props.setProperty(slot, dest.getId());
    // Delete only sheets created by this job, never unrelated tabs.
    const oldIds = existing
      ? JSON.parse(props.getProperty(slot + "_TABS") || "[]")
      : [dest.getSheets()[0].getSheetId()];
    const old = dest.getSheets().filter((sheet) => oldIds.includes(sheet.getSheetId()));
    const copies = Object.keys(columns).map((name) => book.getSheetByName(name).copyTo(dest));
    SpreadsheetApp.flush();
    props.setProperty(slot + "_TABS", JSON.stringify(copies.map((sheet) => sheet.getSheetId())));
    old.forEach((sheet) => dest.deleteSheet(sheet));
    copies.forEach((sheet, i) => sheet.setName(Object.keys(columns)[i]));
    dest.rename("Thiệp cưới · " + day);
    console.log(dest.getUrl());
  } finally {
    lock.releaseLock();
  }
}
