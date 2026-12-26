(() => {
  const picker = document.getElementById("invitation-theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  // Only tint the green paper layers. The masks, garments and lanterns are independent.
  const layers = [...document.querySelectorAll(
    '#forest-ink [result="tinted"], #green-paper [result="tinted"]'
  )].map(layer => ({ layer, original: layer.getAttribute("values") }));
  const riceGreen = ".82 .18 0 0 0  .9 .1 0 0 0  .38 .62 0 0 0  0 0 0 1 0";

  function applyTheme(value) {
    const light = window.THIEP_VIEW.theme !== "forest";
    picker.value = light ? "la-ma" : "forest";
    document.documentElement.dataset.theme = picker.value;
    meta.content = light ? "#747d44" : "#234f40";
    for (const { layer, original } of layers) {
      layer.setAttribute("values", light ? riceGreen : original);
    }
  }

  function readTheme() {
    applyTheme(new URL(location.href).searchParams.get("theme"));
  }

  picker.addEventListener("change", () => {
    applyTheme(picker.value);
    const url = new URL(location.href);
    if (picker.value === "la-ma") url.searchParams.delete("theme");
    else url.searchParams.set("theme", picker.value);
    // Some local file previews restrict history changes.
    try {
      history.replaceState(history.state, "", url);
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  });
  window.addEventListener("pageshow", readTheme);
  document.addEventListener("thiep:rendered", readTheme);
  readTheme();
})();
