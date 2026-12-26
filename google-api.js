window.cardApi = async (action, args = {}) => {
  const url = window.THIEP_SCRIPT_URL;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))
    throw Error("Kiểm tra URL Apps Script trong config/google.js.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), action === "open" ? 8500 : 30000);
  let result;
  try {
    const response = await fetch(url, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ ...args, action }),
      signal: controller.signal,
    });
    if (response.status === 429 || response.status >= 500) throw Error();
    result = await response.json();
  } catch {
    throw Object.assign(
      Error("Không kết nối được Google Sheets. Kiểm tra mạng và quyền truy cập Web App rồi thử lại."),
      { temporary: true },
    );
  } finally {
    clearTimeout(timeout);
  }
  if (!result.ok) {
    const error = Error(result.error || "Không xử lý được yêu cầu.");
    error.temporary = result.temporary ?? /đang bận|Không thể đọc hoặc ghi/.test(error.message);
    throw error;
  }
  return result.data;
};
