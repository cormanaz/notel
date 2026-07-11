/**
 * Notel detector: pure logic, no DOM.
 * classify(hostname, lists, settings) -> { verdict, reason, domain }
 *
 * Verdicts:
 *   allowed  - user allowlist, never touched
 *   blocked  - user blocklist, always filtered
 *   official - hotel brand's own domain, never touched
 *   scam     - known bad 4th-party reseller (seed list)
 *   suspect  - mixed-reputation reseller or heuristic mid-score
 *   flagged  - heuristic high score (looks like a reseller domain)
 *   ota      - major legitimate OTA / metasearch
 *   unknown  - everything else, never touched
 */
(function () {
  "use strict";

  // Two-level public suffixes we care about for eTLD+1 extraction.
  const TWO_LEVEL_TLDS = new Set([
    "co.uk", "org.uk", "ac.uk", "gov.uk",
    "com.au", "net.au", "org.au",
    "co.nz", "co.jp", "co.in", "co.kr", "co.za", "co.id", "co.th",
    "com.sg", "com.hk", "com.br", "com.mx", "com.tr", "com.ar",
    "com.my", "com.ph", "com.vn", "com.tw", "com.cn", "com.co"
  ]);

  /** "hyatt-phx.guestreservations.com" -> "guestreservations.com" */
  function rootDomain(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
    const parts = host.split(".");
    if (parts.length <= 2) return host;
    const lastTwo = parts.slice(-2).join(".");
    if (TWO_LEVEL_TLDS.has(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join(".");
    }
    return lastTwo;
  }

  /** domain matches list entry exactly or as a subdomain of it */
  function inList(host, list) {
    for (const entry of list) {
      if (host === entry || host.endsWith("." + entry)) return entry;
    }
    return null;
  }

  /**
   * Score the second-level label of a domain for reseller-name patterns.
   * Each token scores independently, so compound reseller names
   * ("cheaphotelrooms") accumulate points per token.
   */
  function scoreName(sld) {
    const s = String(sld || "").toLowerCase();
    let score = 0;
    const hits = [];
    const tokens = [
      [/reservation/, 4],
      [/booking|book/, 2],
      [/hotel/, 2], [/motel/, 2], [/room/, 2],
      [/resort/, 1], [/suite/, 1], [/lodg/, 1], [/stay/, 1],
      [/deal/, 2], [/discount/, 2], [/cheap/, 2],
      [/value/, 2], [/saver/, 2], [/bargain/, 2], [/promo/, 2],
      [/desk/, 1], [/counter/, 1], [/direct/, 1],
      [/center|centre/, 1], [/hub/, 1], [/line$/, 1],
      [/rate/, 1], [/price/, 1],
      [/guest/, 1]
    ];
    for (const [re, pts] of tokens) {
      if (re.test(s)) {
        score += pts;
        hits.push(re.source);
      }
    }
    return { score, hits };
  }

  /**
   * Classify a hostname.
   * settings: { heuristics: bool, allowlist: string[], blocklist: string[] }
   */
  function classify(hostname, lists, settings) {
    const domain = rootDomain(hostname);
    const cfg = settings || {};
    const allow = (cfg.allowlist || []).map((d) => rootDomain(d));
    const block = (cfg.blocklist || []).map((d) => rootDomain(d));

    if (inList(domain, allow)) {
      return { verdict: "allowed", reason: "your allowlist", domain };
    }
    if (inList(domain, block)) {
      return { verdict: "blocked", reason: "your blocklist", domain };
    }
    if (inList(domain, lists.officialSites)) {
      return { verdict: "official", reason: "official hotel site", domain };
    }
    if (inList(domain, lists.scamSites)) {
      return { verdict: "scam", reason: "known 4th-party reseller", domain };
    }
    if (inList(domain, lists.suspectSites)) {
      return { verdict: "suspect", reason: "reseller with mixed reputation", domain };
    }
    if (inList(domain, lists.otaSites)) {
      return { verdict: "ota", reason: "third-party booking site (OTA)", domain };
    }
    if (cfg.heuristics !== false) {
      const sld = domain.split(".")[0];
      const { score } = scoreName(sld);
      if (score >= 5) {
        return { verdict: "flagged", reason: "domain name looks like a hotel reseller", domain };
      }
      if (score >= 3) {
        return { verdict: "suspect", reason: "domain name resembles a hotel reseller", domain };
      }
    }
    return { verdict: "unknown", reason: "", domain };
  }

  const api = { rootDomain, inList, scoreName, classify };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof self !== "undefined") {
    self.NotelDetector = api;
  } else if (typeof globalThis !== "undefined") {
    globalThis.NotelDetector = api;
  }
})();
