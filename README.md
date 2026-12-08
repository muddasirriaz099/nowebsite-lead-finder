# Local Business Lead Finder V1.1

A small Cloudflare Worker app for researching public OpenStreetMap business listings by city and category.

## V1.1 improvements
- Tries three public Overpass API servers in sequence if one is unavailable or rate-limited.
- Uses category-specific OpenStreetMap tags (for example `craft=plumber` and `amenity=dentist`) instead of treating every category as a shop.
- Adds request timeouts and clearer temporary-service error messages.
- Keeps CSV and JSON export, public phone/email fields, website-listed status, and Google verification links.

## Files
- `worker-v1.js` — Worker code and browser interface.
- `wrangler.toml` — Worker name and entry point.

## Deploy from the connected GitHub repository
1. Upload/replace `worker-v1.js`, `wrangler.toml`, and this `README.md` in the repository root.
2. Commit the changes to the branch configured as the Cloudflare production branch (`main`, unless changed in Cloudflare).
3. Cloudflare should start a new build from the Git commit. Open the latest deployment and confirm it succeeded.
4. Open the Worker URL and search one city/category with 10 results first.
5. Check `https://YOUR-WORKER-URL/health` for the V1.1 health response.

## Accuracy and usage notes
- “No website listed” means no website tag was present in the OpenStreetMap listing. It does **not** prove the business has no website.
- Email addresses are only copied when publicly present in the OpenStreetMap record; they are not mailbox-verified.
- Google links are verification/search shortcuts, not a Google Maps API scrape or a Google Business Profile audit.
- This is not a full SEO audit and does not crawl business websites.
- OpenStreetMap Nominatim and Overpass are community services with fair-use limits and occasional outages. Search one city/category at a time, start with 10 results, and avoid rapid repeated requests or bulk scraping.
- The app does not guarantee that every category will have records in every city because tagging coverage varies.
