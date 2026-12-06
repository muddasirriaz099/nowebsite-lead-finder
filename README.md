# NoWebsite Lead Finder

A small MVP that searches OpenStreetMap for public business listings in a city and shows whether a website is recorded in the OpenStreetMap listing.

## Important accuracy note
“No website listed” means only that OpenStreetMap has no website tag for that listing. It does **not** prove the business has no website. Use the Google verification link before contacting a business.

## Files
- `worker.js` — Cloudflare Worker, API and user interface in one file.
- `wrangler.toml` — minimal Wrangler configuration.
- `.gitignore` — ignores common local files.

## Deploy on Cloudflare (mobile browser)
1. Create a new Cloudflare Worker named `nowebsite-lead-finder`.
2. Open its code editor.
3. Replace the starter code with the complete contents of `worker.js`.
4. Save and deploy.
5. Open the Worker URL. Search a city and business type.

You can also connect this GitHub repository to a Cloudflare deployment later. Keep this project separate from your other repositories.

## Supported categories
Cleaning, dentists, restaurants/cafes, salons/beauty, plumbers, electricians, car repair, lawyers, hotels, pharmacies.

## Data and usage limits
- Geocoding: OpenStreetMap Nominatim.
- Business records: OpenStreetMap Overpass API.
- Public endpoints have fair-use limits and may be temporarily busy. This MVP is for small, occasional searches, not bulk scraping or high-volume commercial use.
- Results may be incomplete and contact details may be missing.
- No contact details are guessed or generated.
- Use public business details responsibly, comply with local privacy and marketing rules, and honour opt-out requests.

## Current MVP limitations
- Website verification is manual through a Google search link.
- Leads marked “Contacted” are saved in the browser's local storage on that device.
- CSV export is available.
- No user accounts, shared database, payments, or subscription billing yet.
