# Notel

**A browser extension that filters fake hotel booking sites out of Google search results.**

Google searches for hotel names are full of ads and results from "4th-party" resellers (GuestReservations, Reservations.com, ReservationCounter, Traveluro...) that impersonate the hotel, add surprise fees, and sell non-refundable bookings that sometimes never reach the hotel. Notel detects them right in the results page.

Works on Chrome, Edge, Brave, and other Chromium browsers, plus Firefox.

## What it does

Every result (organic and sponsored) on a Google search page is classified by its destination domain:

| Verdict | What it is | Default treatment |
|---|---|---|
| `scam` | Known 4th-party reseller (seed list in `data/lists.js`) | Hide / dim / label — your choice |
| `flagged` | Domain name matches reseller patterns (heuristics) | Same as scam |
| `suspect` | Mixed-reputation reseller, or a mid-score heuristic match | Yellow badge |
| `ota` | Major legitimate OTA (Booking.com, Expedia...) | Dimmed + blue badge |
| `official` | A hotel brand's own domain | Untouched, vetoes heuristics |
| `unknown` | Everything else | Untouched |

Hover any badge for **Trust** / **Block** buttons that add the domain to your personal allow/block list. The toolbar popup lets you pick the filter action (hide, dim, or label), toggle OTA dimming and heuristics, and edit your lists. Everything runs locally — no accounts, no tracking, no network calls.

## Install

### Chrome / Edge / Brave (unpacked)

1. Unzip `notel-chrome.zip` (or use the `notel/` folder directly)
2. Open `chrome://extensions`
3. Turn on **Developer mode** (top right)
4. Click **Load unpacked** and select the folder

### Firefox (temporary add-on)

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on…**
3. Select `notel-firefox.zip` (or the `manifest.json` inside the folder)

Temporary add-ons unload when Firefox restarts. For a permanent install, the zip needs to be signed by Mozilla — submit it at https://addons.mozilla.org (self-distribution signing is free), or use Firefox Developer Edition with `xpinstall.signatures.required` set to `false`.

## File layout

```
manifest.json     MV3 manifest (shared; chrome zip strips the gecko key)
data/lists.js     seed lists: scam sites, suspect sites, OTAs, official hotel domains
src/detector.js   classification logic (pure, no DOM, unit-testable with node)
src/content.js    Google results scanning, badges, hide/dim actions
src/content.css   badge and dimming styles (light + dark mode)
popup/            settings popup
icons/            toolbar and store icons
tests/test.js     node tests for the detector (`node tests/test.js`)
```

## Tuning

- **False positive?** Hover the badge and click **Trust**, or add the domain in the popup's "Always allow" box.
- **Missed a scam site?** Click **Block** on any result, or add it to `data/lists.js` → `scamSites`.
- Heuristic scoring lives in `src/detector.js` (`scoreName`). Score ≥ 5 flags, ≥ 3 marks suspect.

## Prior art

Inspired by [Knockoff](https://github.com/Shpigford/knockoff), which does the same thing for pseudo-brands on Amazon.
