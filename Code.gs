/**
 * Google Sheets bridge for Local Business Lead Finder V1.
 * Create a blank Google Sheet, open Extensions > Apps Script, paste this file,
 * save, then Deploy > New deployment > Web app.
 * Execute as: Me. Who has access: Anyone. Copy the /exec URL into the Worker.
 * Keep the Web App URL private; it can append rows to this spreadsheet.
 */
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var leads = Array.isArray(body.leads) ? body.leads.slice(0, 40) : [];
    if (!leads.length) return output({ ok: false, error: "No leads received." });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Leads") || ss.insertSheet("Leads");
    var headers = [
      "Business Name", "City", "State", "Phone", "Website", "Website Status",
      "Public Emails", "Email Status", "Audit Score", "SEO Title", "Meta Description",
      "H1 Count", "Mobile Viewport", "Audit Issues", "Google Search", "Google Maps", "OSM Source"
    ];
    if (sheet.getLastRow() === 0) sheet.appendRow(headers);

    var rows = leads.map(function (x) {
      var a = x.audit || {};
      return [
        x.name || "", x.city || "", x.state || "", x.phone || "", x.website || "",
        x.website_status || "", (x.emails || []).join("; "), x.email_status || "",
        a.score == null ? "" : a.score, a.title || "", a.meta || "", a.h1_count == null ? "" : a.h1_count,
        a.viewport == null ? "" : a.viewport, (a.issues || []).join("; "),
        x.google_search_url || "", x.google_maps_url || "", x.osm_url || ""
      ];
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
    return output({ ok: true, saved: rows.length });
  } catch (err) {
    return output({ ok: false, error: String(err && err.message || err) });
  }
}

function output(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
