(function () {
  "use strict";

  const DEFAULTS = {
    flaggedAction: "dim",
    dimOtas: true,
    markSuspect: true,
    heuristics: true,
    allowlist: [],
    blocklist: []
  };

  const $ = (id) => document.getElementById(id);
  let saveTimer = null;

  function parseList(text) {
    return text
      .split(/[\n,]/)
      .map((s) => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
      .filter(Boolean);
  }

  function render(s) {
    document
      .querySelectorAll('input[name="flaggedAction"]')
      .forEach((r) => (r.checked = r.value === s.flaggedAction));
    $("dimOtas").checked = !!s.dimOtas;
    $("markSuspect").checked = !!s.markSuspect;
    $("heuristics").checked = !!s.heuristics;
    $("allowlist").value = (s.allowlist || []).join("\n");
    $("blocklist").value = (s.blocklist || []).join("\n");
  }

  function collect() {
    const action = document.querySelector('input[name="flaggedAction"]:checked');
    return {
      flaggedAction: action ? action.value : "dim",
      dimOtas: $("dimOtas").checked,
      markSuspect: $("markSuspect").checked,
      heuristics: $("heuristics").checked,
      allowlist: parseList($("allowlist").value),
      blocklist: parseList($("blocklist").value)
    };
  }

  function save() {
    chrome.storage.sync.set(collect(), () => {
      const st = $("status");
      st.textContent = "Saved";
      setTimeout(() => (st.textContent = ""), 1200);
    });
  }

  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
  }

  chrome.storage.sync.get(DEFAULTS, (items) => {
    render(Object.assign({}, DEFAULTS, items));
  });

  document.querySelectorAll("input").forEach((el) => el.addEventListener("change", queueSave));
  document.querySelectorAll("textarea").forEach((el) => el.addEventListener("input", queueSave));
})();
