# Local Business Lead Finder V1

This repository version is deployed as a Cloudflare Worker using Git integration.

## Files to upload to the repository root

- `worker-v1.js` — application and API
- `wrangler.toml` — tells Cloudflare to deploy `worker-v1.js`
- `README.md` — this guide

Keep the old `worker.js` and other existing project files as a backup. Do not upload `wrangler-v1.toml`; Cloudflare expects the root config to be named `wrangler.toml`.

## Cloudflare Git build settings

- Repository: `muddasirriaz099/nowebsite-lead-finder`
- Production branch: `main`
- Build command: leave blank (Wrangler config is used directly)
- Deploy command, if Cloudflare requires one: `npx wrangler deploy`
- Root directory: `/`
- Config file: `wrangler.toml`

If Cloudflare's build screen has a deploy command already populated, do not replace it unless the build fails. The root `wrangler.toml` sets the entry point to `worker-v1.js`.

## How to use

Open the Worker URL, enter a city (include state/country for best results), choose a category and result limit, then press Find businesses. Export CSV for Excel/Google Sheets or JSON for structured data.

## Accuracy and usage notes

- Data comes from public OpenStreetMap Nominatim and Overpass community services. These services have fair-use limits and may be temporarily unavailable. Run small, occasional searches; do not bulk scrape.
- “No website listed” means no website tag was present in that OpenStreetMap listing. It does not prove that the business has no website. Verify each business manually using its Google search link.
- Email and phone are shown only when publicly present in the OpenStreetMap record. V1 does not crawl websites, discover emails from contact pages, verify mailboxes, or audit Google Business Profiles.
- CSV is Excel-compatible and can be imported into Google Sheets. It is not a native XLSX file.
- The contacted checkbox is held in the current browser session only; it is not a permanent database.
