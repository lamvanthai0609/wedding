// The base view is frozen. Share its other sections with the red edition.
(() => {
  const view = window.THIEP_VIEW;
  const colors = [
    { label: "Trắng ngà", value: "#F3EADB" },
    { label: "Vàng champagne", value: "#D7BD96" },
    { label: "Xanh sage", value: "#A5AF96" },
    { label: "Xanh ô liu", value: "#78866B" },
    { label: "Xanh rừng", value: "#345849" },
  ];
  window.THIEP_VIEW = Object.freeze({
    ...view,
    dressCode: Object.freeze({
      ...view.dressCode,
      colors: Object.freeze(colors.map(Object.freeze)),
    }),
  });
})();
