/* Node unit tests: node tests/test.js */
const lists = require("../data/lists.js");
const D = require("../src/detector.js");

const settings = { heuristics: true, allowlist: [], blocklist: [] };
let pass = 0;
let fail = 0;

function expect(hostname, verdict, opts) {
  const r = D.classify(hostname, lists, opts || settings);
  if (r.verdict === verdict) {
    pass++;
  } else {
    fail++;
    console.error(`FAIL: ${hostname} -> ${r.verdict} (expected ${verdict}) [${r.reason}]`);
  }
}

// rootDomain
console.assert(D.rootDomain("hyatt-phx.guestreservations.com") === "guestreservations.com");
console.assert(D.rootDomain("www.travelup.co.uk") === "travelup.co.uk");
console.assert(D.rootDomain("reservations.marriott.com") === "marriott.com");

// scam seed list, incl. subdomains
expect("guestreservations.com", "scam");
expect("hyatt-regency-phoenix.guestreservations.com", "scam");
expect("www.reservationcounter.com", "scam");
expect("traveluro.com", "scam");
expect("algotels.com", "scam");

// suspect seed list
expect("hotelplanner.com", "suspect");
expect("www.travelup.co.uk", "suspect");

// OTAs
expect("www.booking.com", "ota");
expect("secure.expedia.com", "ota");
expect("hotels.com", "ota");
expect("tripadvisor.com", "ota");

// official hotel sites (must veto heuristics)
expect("reservations.marriott.com", "official");
expect("www.hilton.com", "official");
expect("extendedstayamerica.com", "official");
expect("choicehotels.com", "official");

// heuristics: flagged (score >= 5)
expect("hotelbookingdeals.com", "flagged");
expect("cheaphotelrooms.net", "flagged");
expect("hotelreservationdesk.net", "flagged");

// heuristics: suspect (score >= 3)
expect("myreservations.net", "suspect");
expect("hotelvaluesaver.io", "flagged");

// unknown: normal sites must never be touched
expect("en.wikipedia.org", "unknown");
expect("nytimes.com", "unknown");
expect("github.com", "unknown");
expect("phoenixsuns.com", "unknown");
expect("thepointsguy.com", "unknown");

// heuristics off
expect("hotelbookingdeals.com", "unknown", { heuristics: false, allowlist: [], blocklist: [] });

// user lists win over everything
expect("guestreservations.com", "allowed", {
  heuristics: true,
  allowlist: ["guestreservations.com"],
  blocklist: []
});
expect("booking.com", "blocked", {
  heuristics: true,
  allowlist: [],
  blocklist: ["www.booking.com"]
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
