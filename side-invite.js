// Static servers can open the family directory but cannot rewrite /<side>/<id>.
(() => {
  const guest = { invitationSide: document.currentScript.dataset.side };
  const ids = new URLSearchParams(location.search).getAll("id");
  if (ids.length) {
    if (ids.length !== 1 || !/^[a-f0-9]{20}$/.test(ids[0])) {
      document.body.textContent = "Đường dẫn thiệp không hợp lệ.";
      return;
    }
    guest.id = ids[0];
  }
  const frame = document.createElement("iframe");
  frame.title = "Thiệp cưới";
  frame.name = "thiep:" + encodeURIComponent(JSON.stringify({ guest }));
  frame.src = "../index.html";
  document.body.append(frame);
})();
