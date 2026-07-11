/**
 * Notel content script: scans Google search results (organic + ads),
 * classifies each result's destination domain, and hides/dims/labels
 * fake hotel booking sites.
 */
(function () {
  "use strict";

  const D = self.NotelDetector;
  const LISTS = typeof NotelLists !== "undefined" ? NotelLists : null;
  if (!D || !LISTS) return;

  const DEFAULTS = {
    flaggedAction: "dim", // hide | dim | label  (applies to scam/flagged/blocked)
    dimOtas: true,
    markSuspect: true,
    heuristics: true,
    allowlist: [],
    blocklist: []
  };

  let settings = Object.assign({}, DEFAULTS);
  let scanQueued = false;

  const BADGE_TEXT = {
    scam: "⚠ Known 4th-party reseller",
    flagged: "⚠ Looks like a hotel reseller",
    blocked: "⚠ Blocked by you",
    suspect: "Possible hotel reseller",
    ota: "Third-party booking site"
  };

  // ---------- settings ----------

  function loadSettings(cb) {
    try {
      chrome.storage.sync.get(DEFAULTS, (items) => {
        if (chrome.runtime.lastError) {
          cb(Object.assign({}, DEFAULTS));
        } else {
          cb(Object.assign({}, DEFAULTS, items));
        }
      });
    } catch (e) {
      cb(Object.assign({}, DEFAULTS));
    }
  }

  function saveListChange(key, domain, add) {
    const list = new Set(settings[key] || []);
    if (add) list.add(domain);
    else list.delete(domain);
    const update = {};
    update[key] = Array.from(list);
    try {
      chrome.storage.sync.set(update);
    } catch (e) {
      /* ignore */
    }
  }

  // ---------- URL handling ----------

  function targetUrl(a) {
    let href = a.getAttribute("href") || "";
    try {
      // Google redirect wrappers: /url?q=... and googleadservices adurl=
      const u = new URL(href, location.href);
      if (u.hostname.includes("google") && u.pathname === "/url") {
        const q = u.searchParams.get("q") || u.searchParams.get("url");
        if (q) return new URL(q);
      }
      const adurl = u.searchParams.get("adurl");
      if (adurl) return new URL(adurl);
      return u;
    } catch (e) {
      return null;
    }
  }

  // ---------- result containers ----------

  const CONTAINER_SELECTOR = [
    "div.g",
    "div.MjjYud",
    "div.hlcw0c",
    "div[data-hveid][data-ved]",
    "div.uEierd",
    "div[data-text-ad]"
  ].join(", ");

  function findContainer(el) {
    let c = el.closest(CONTAINER_SELECTOR);
    // Prefer the outermost matching container that holds exactly this result
    while (c && c.parentElement) {
      const p = c.parentElement.closest(CONTAINER_SELECTOR);
      if (!p) break;
      // Stop climbing if parent contains other result headings too
      const headings = p.querySelectorAll("h3, [role='heading']");
      if (headings.length > 1) break;
      c = p;
    }
    return c;
  }

  // ---------- scanning ----------

  function candidateLinks() {
    const links = new Set();
    // Organic results: anchors that wrap an h3 title
    document.querySelectorAll("a h3").forEach((h3) => {
      const a = h3.closest("a[href]");
      if (a) links.add(a);
    });
    // Ads: anchors inside ad blocks with a heading
    document
      .querySelectorAll("#tads a[href], #bottomads a[href], div[data-text-ad] a[href]")
      .forEach((a) => {
        if (a.querySelector("[role='heading'], h3") || a.closest("[role='heading']")) {
          links.add(a);
        }
      });
    return Array.from(links);
  }

  function scan() {
    scanQueued = false;
    for (const a of candidateLinks()) {
      const url = targetUrl(a);
      if (!url || !/^https?:$/.test(url.protocol)) continue;
      const container = findContainer(a) || a;
      const result = D.classify(url.hostname, LISTS, settings);
      const prev = container.dataset.notelVerdict;
      if (prev === result.verdict && container.dataset.notelDomain === result.domain) continue;
      clearMarks(container);
      applyVerdict(container, result);
    }
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    setTimeout(scan, 250);
  }

  // ---------- applying verdicts ----------

  function clearMarks(container) {
    container.classList.remove("notel-dim", "notel-hidden-result");
    container.querySelectorAll(".notel-badge, .notel-stub").forEach((n) => n.remove());
    delete container.dataset.notelVerdict;
    delete container.dataset.notelDomain;
    container.style.removeProperty("display");
  }

  function applyVerdict(container, result) {
    const { verdict, domain, reason } = result;
    container.dataset.notelVerdict = verdict;
    container.dataset.notelDomain = domain;

    if (verdict === "allowed" || verdict === "official" || verdict === "unknown") return;

    if (verdict === "ota") {
      if (!settings.dimOtas) return;
      container.classList.add("notel-dim");
      addBadge(container, "ota", domain, reason);
      return;
    }

    if (verdict === "suspect") {
      if (!settings.markSuspect) return;
      addBadge(container, "suspect", domain, reason);
      return;
    }

    // scam / flagged / blocked -> user-selected action
    const action = settings.flaggedAction || "dim";
    if (action === "hide") {
      hideResult(container, verdict, domain);
    } else if (action === "dim") {
      container.classList.add("notel-dim");
      addBadge(container, verdict, domain, reason);
    } else {
      addBadge(container, verdict, domain, reason);
    }
  }

  function hideResult(container, verdict, domain) {
    container.classList.add("notel-hidden-result");
    container.style.setProperty("display", "none", "important");
    const stub = document.createElement("div");
    stub.className = "notel-stub";
    const label = document.createElement("span");
    label.textContent = "Notel hid a result from " + domain;
    const show = document.createElement("button");
    show.type = "button";
    show.className = "notel-stub-btn";
    show.textContent = "Show";
    show.addEventListener("click", () => {
      container.style.removeProperty("display");
      container.classList.remove("notel-hidden-result");
      container.classList.add("notel-dim");
      addBadge(container, verdict, domain, BADGE_TEXT[verdict] || "");
      stub.remove();
    });
    stub.append(label, show);
    container.parentElement.insertBefore(stub, container);
  }

  function addBadge(container, kind, domain, reason) {
    if (container.querySelector(".notel-badge")) return;
    const badge = document.createElement("div");
    badge.className = "notel-badge notel-badge-" + kind;
    badge.title = domain + (reason ? " — " + reason : "");

    const text = document.createElement("span");
    text.textContent = BADGE_TEXT[kind] || kind;
    badge.appendChild(text);

    const actions = document.createElement("span");
    actions.className = "notel-badge-actions";

    const trust = document.createElement("button");
    trust.type = "button";
    trust.textContent = "Trust";
    trust.title = "Always allow " + domain;
    trust.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      saveListChange("allowlist", domain, true);
    });

    const block = document.createElement("button");
    block.type = "button";
    block.textContent = "Block";
    block.title = "Always filter " + domain;
    block.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      saveListChange("blocklist", domain, true);
    });

    actions.append(trust, block);
    badge.appendChild(actions);

    // Place badge just above the title if possible
    const h = container.querySelector("h3, [role='heading']");
    if (h && h.parentElement) {
      h.parentElement.insertBefore(badge, h);
    } else {
      container.insertBefore(badge, container.firstChild);
    }
  }

  function rescanAll() {
    document.querySelectorAll("[data-notel-verdict]").forEach((c) => clearMarks(c));
    document.querySelectorAll(".notel-stub").forEach((n) => n.remove());
    document.querySelectorAll(".notel-hidden-result").forEach((c) => {
      c.style.removeProperty("display");
      c.classList.remove("notel-hidden-result");
    });
    scan();
  }

  // ---------- boot ----------

  loadSettings((s) => {
    settings = s;
    scan();

    const observer = new MutationObserver(queueScan);
    observer.observe(document.body, { childList: true, subtree: true });

    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "sync") return;
        let changed = false;
        for (const key of Object.keys(DEFAULTS)) {
          if (key in changes) {
            settings[key] = changes[key].newValue;
            changed = true;
          }
        }
        if (changed) rescanAll();
      });
    } catch (e) {
      /* storage unavailable; keep defaults */
    }
  });
})();
