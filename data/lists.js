/**
 * Notel domain lists.
 * All entries are registrable domains (eTLD+1). Matching is exact or
 * any-subdomain (e.g. "guestreservations.com" matches
 * "hyatt-regency-phoenix.guestreservations.com").
 */
const NotelLists = {
  /**
   * Known 3rd/4th-party hotel resellers with widespread complaints
   * (surprise fees, non-refundable bookings, impersonating hotel sites,
   * bookings that never reach the hotel). Verdict: scam.
   */
  scamSites: [
    "guestreservations.com",
    "reservations.com",
    "reservationcounter.com",
    "reservationdesk.com",
    "reservation-desk.com",
    "reservationstays.com",
    "hotelvalues.com",
    "getaroom.com",
    "bookonline.com",
    "hotelsone.com",
    "hotelreservations.com",
    "traveluro.com",
    "algotels.com",
    "amoma.com",
    "bookit.com",
    "otel.com"
  ],

  /**
   * Mixed-reputation resellers and opaque discounters: real companies,
   * frequent complaints. Verdict: suspect.
   */
  suspectSites: [
    "hotelplanner.com",
    "travelup.com",
    "travelup.co.uk",
    "super.com",
    "snaptravel.com",
    "zenhotels.com",
    "stayforlong.com",
    "bluepillow.com",
    "prestigia.com",
    "hotelwiz.com"
  ],

  /**
   * Major legitimate OTAs and metasearch. Not scams, but not the hotel
   * either. Verdict: ota (dimmed by default).
   */
  otaSites: [
    "booking.com",
    "expedia.com",
    "expedia.ca",
    "expedia.co.uk",
    "expedia.com.au",
    "expedia.de",
    "expedia.fr",
    "hotels.com",
    "priceline.com",
    "agoda.com",
    "orbitz.com",
    "travelocity.com",
    "hotwire.com",
    "ebookers.com",
    "wotif.com",
    "lastminute.com",
    "trip.com",
    "kayak.com",
    "trivago.com",
    "trivago.co.uk",
    "trivago.ca",
    "tripadvisor.com",
    "tripadvisor.co.uk",
    "tripadvisor.ca",
    "momondo.com",
    "hotelscombined.com",
    "hostelworld.com",
    "despegar.com",
    "makemytrip.com",
    "traveloka.com",
    "hrs.com",
    "hrs.de"
  ],

  /**
   * Official hotel-brand domains. These veto the name heuristics
   * (e.g. reservations.marriott.com must never be flagged).
   * Verdict: official.
   */
  officialSites: [
    "marriott.com",
    "ritzcarlton.com",
    "hilton.com",
    "ihg.com",
    "hyatt.com",
    "wyndhamhotels.com",
    "choicehotels.com",
    "bestwestern.com",
    "accor.com",
    "all.com",
    "radissonhotels.com",
    "fourseasons.com",
    "mandarinoriental.com",
    "shangri-la.com",
    "melia.com",
    "nh-hotels.com",
    "riu.com",
    "iberostar.com",
    "barcelo.com",
    "motel-one.com",
    "premierinn.com",
    "travelodge.co.uk",
    "travelodge.com",
    "loewshotels.com",
    "omnihotels.com",
    "druryhotels.com",
    "sonesta.com",
    "extendedstayamerica.com",
    "redroof.com",
    "motel6.com",
    "graduatehotels.com",
    "scandichotels.com",
    "strawberry.se",
    "leonardo-hotels.com",
    "dorint.com",
    "minorhotels.com",
    "tajhotels.com",
    "oberoihotels.com",
    "itchotels.com",
    "toyoko-inn.com",
    "apahotel.com",
    "princehotels.com",
    "panpacific.com",
    "langhamhotels.com",
    "rosewoodhotels.com",
    "belmond.com",
    "aman.com",
    "banyantree.com",
    "jumeirah.com",
    "rotana.com",
    "millenniumhotels.com",
    "kempinski.com",
    "oetkercollection.com",
    "peninsula.com",
    "fairmont.com",
    "swissotel.com",
    "moevenpick.com",
    "nikkohotels.com",
    "okura.com"
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = NotelLists;
}
