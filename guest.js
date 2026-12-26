// Each published invitation contains only its own guest. The common card stays at the site root.
(() => {
  let view = window.THIEP_VIEW;
  let guest = window.THIEP_GUEST;
  if (window !== parent && window.name.startsWith("thiep:")) {
    try {
      const payload = JSON.parse(decodeURIComponent(window.name.slice(6)));
      if (location.protocol === "file:" && payload.preview) view = payload.preview;
      else if (window.frameElement?.draftView) view = window.frameElement.draftView;
      guest = payload.guest;
    } catch {
      // An unrelated frame must not prevent the public card from opening.
    }
  }
  const preview = view !== window.THIEP_VIEW;
  const side = guest?.invitationSide;
  function apply() {
    if (side === "groom" || side === "bride") {
      window.THIEP_GUEST = { ...guest, version: 1 };
      const date = view.sides[side].startsAt?.slice(0, 10);
      view = { ...view, weddingDate: date };
      document.documentElement.dataset.side = side;
    }
    window.THIEP_VIEW = preview ? { ...view, mode: "demo" } : view;
  }
  if (preview || (!window.THIEP_SCRIPT_URL && !guest?.id)) return apply();
  const identity = { side, id: guest?.id };
  const html = document.documentElement;
  html.dataset.loading = "pending";
  const key = "thiep-public-v1:" + window.THIEP_SCRIPT_URL;
  const minute = 60000;
  const bundled = view;

  function readPublic() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      const age = Date.now() - record?.saved;
      if (record?.view?.schema === bundled.schema && age >= 0 && age < 360 * minute)
        return { ...record, age };
    } catch {
      /* Private browsing may block storage. */
    }
  }

  function showPublic(publicView, notice) {
    // No guest labels, private replies, bank details or send actions in the fallback.
    guest = side ? { invitationSide: side } : null;
    view = {
      ...publicView,
      gift: {},
      personalization: { ...publicView.personalization, onlyVenue: true, onlySchedule: true },
      modules: { ...publicView.modules, gift: false, rsvp: false, wishes: false },
    };
    window.invitationNotice = notice;
    apply();
  }

  async function fetchCard() {
    try {
      return await cardApi("open", identity);
    } catch (error) {
      if (!error.temporary || navigator.onLine === false) throw error;
      await new Promise((resolve) => setTimeout(resolve, 350 + Math.random() * 650));
      return cardApi("open", identity);
    }
  }

  function connect(result) {
    view = result.view;
    if (view?.schema !== bundled.schema || (identity.id && result.guest?.invitationSide !== side))
      throw Error("Thông tin thiệp chưa hợp lệ.");
    try {
      const { gift, ...publicView } = view;
      localStorage.setItem(key, JSON.stringify({ saved: Date.now(), view: publicView }));
    } catch {
      /* Rendering does not depend on storage. */
    }
    if (identity.id) {
      guest = result.guest;
      window.sendRsvp = (values) => cardApi("reply", { ...identity, ...values });
      window.__THIEP_DELIVERY__ = { version: 1, rsvp: result.rsvp };
    }
    window.__THIEP_WISHES__ = {
      guestLabel: guest?.name,
      list: async () => result.wishes,
      submit: (values) => cardApi("wish", { ...identity, ...values }),
    };
    window.invitationNotice = "";
    apply();
  }

  const cached = readPublic();
  // An ID must be checked on every open, including after a transfer or deletion.
  const instant = !identity.id && cached && cached.age < 5 * minute;
  if (instant) showPublic(cached.view, "Đang cập nhật thiệp…");
  const pending = fetchCard()
    .then(connect)
    .catch((error) => {
      if (!error.temporary) {
        if (instant) {
          window.invitationNotice = error.message;
          return;
        }
        html.dataset.loading = "error";
        window.invitationError = error.message;
        return;
      }
      showPublic(
        cached?.view || bundled,
        "Thiệp dự phòng · Hãy xác nhận lại lịch với gia đình. Kết nối lại để gửi phản hồi.",
      );
    });
  if (instant) window.refreshInvitation = pending;
  window.invitationReady = instant ? Promise.resolve(true) : pending.then(() => !window.invitationError);
})();
