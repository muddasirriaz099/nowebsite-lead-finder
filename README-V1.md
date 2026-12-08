# Local Business Lead Finder V1

This is a separate V1 package. It does not replace the existing `worker.js`, `wrangler.toml`, or live Worker. The V1 entry point is `worker-v1.js` and its separate config is `wrangler-v1.toml`.

## What V1 does

1. Geocodes a city with OpenStreetMap Nominatim.
2. Finds businesses in supported categories using OpenStreetMap Overpass.
3. Detects whether a website URL is recorded in the OSM listing.
4. For listed websites, checks the homepage and at most one same-domain contact/about page.
5. Extracts publicly visible email addresses without guessing them.
6. Runs a basic on-page check: HTTP status, HTTPS, title, meta description, H1 count and viewport tag.
7. Exports CSV and JSON from the browser.
8. Can append the results to a Google Sheet through the included `Code.gs` Apps Script bridge.

## Accuracy and free-service limits

- “No website listed in OSM” does not prove the business has no website. Verify by searching the business name before outreach.
- Public email discovery is not mailbox verification. Email status is labelled unverified.
- Google Maps links are verification shortcuts, not a Google Maps data scraper. GBP owner-only data is not accessed.
- Nominatim and Overpass are community services with fair-use policies, rate limits and occasional downtime. This is for small, occasional searches (up to 40 records per run), not bulk scraping.
- Website audits are basic technical checks, not a full SEO audit or ranking prediction.
- No API keys or paid services are required for V1.

## Safe deployment without replacing the current Worker

1. Keep the existing `worker.js` and `wrangler.toml` unchanged.
2. Upload `worker-v1.js` and `wrangler-v1.toml` to the repository as new files. You may also upload `Code.gs` and this README.
3. In Cloudflare, create a **new Worker** named `nowebsite-lead-finder-v1` (do not edit the existing Worker).
4. Open the new Worker's editor, paste the complete contents of `worker-v1.js`, and deploy.
5. Open the new Worker URL. Search `Dallas, Texas, USA`, select `Plumbers`, and start with 10 results.

The `wrangler-v1.toml` file is for a later Wrangler/CLI deployment. The Cloudflare dashboard editor can be used from a mobile browser in desktop mode.

## Optional Google Sheets setup

1. Create a blank Google Sheet.
2. Open **Extensions → Apps Script**.
3. Replace the editor contents with `Code.gs` and save.
4. Select **Deploy → New deployment → Web app**.
5. Set **Execute as: Me** and **Who has access: Anyone**, then deploy and authorize.
6. Copy the Web App URL ending in `/exec`.
7. In the Local Business Lead Finder page, paste that URL into the Google Apps Script URL field and press **Save to Google Sheets**.

Treat the Web App URL as private because it can append rows to your sheet. If it is exposed, redeploy with a new deployment URL. The Worker accepts only Google Apps Script Web App URLs.

## Android steps

- Open GitHub in Chrome and enable **Desktop site** if needed.
- Open `muddasirriaz099/nowebsite-lead-finder`.
- Add the new files using **Add file → Create new file** or upload them from the ZIP.
- For the Worker code, create a separate Cloudflare Worker; do not paste it into the existing production Worker.
- Use the CSV download for Excel or import the CSV into Google Sheets. The Apps Script bridge is optional.
