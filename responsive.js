(() => {
  const spread = matchMedia("(min-width: 900px) and (orientation: landscape)");
  const composer = document.querySelector(".wish-composer");
  const dialog = document.querySelector("#wish-dialog");
  const form = dialog.querySelector(".wish-form");
  const date = document.querySelector(".spread-date");

  function updateDate() {
    const value = window.THIEP_VIEW?.weddingDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      date.textContent = "";
      return;
    }
    date.dateTime = value;
    date.textContent = value.split("-").reverse().join(" · ");
  }

  // Move the existing form so that drafts and the original submit handler survive rotation.
  function placeForm() {
    const focused = form.contains(document.activeElement) ? document.activeElement : null;
    if (spread.matches) {
      if (dialog.open) dialog.close();
      composer.append(form);
      focused?.focus({ preventScroll: true });
    } else {
      dialog.append(form);
      if (focused) document.querySelector(".wish-open").focus({ preventScroll: true });
    }
  }

  updateDate();
  document.addEventListener("thiep:rendered", updateDate);
  placeForm();
  spread.addEventListener("change", placeForm);
})();
