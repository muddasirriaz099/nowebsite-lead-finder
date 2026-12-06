const APP_NAME = "NoWebsite Lead Finder";
const APP_VERSION = "0.1.0";

const CATEGORY_FILTERS = {
  cleaning: [
    ['craft', 'cleaning'],
    ['office', 'cleaning']
  ],
  dentist: [
    ['amenity', 'dentist'],
    ['healthcare', 'dentist']
  ],
  restaurant: [
    ['amenity', 'restaurant'],
    ['amenity', 'cafe'],
    ['amenity', 'fast_food']
  ],
  salon: [
    ['shop', 'hairdresser'],
    ['shop', 'beauty']
  ],
  plumber: [['craft', 'plumber']],
  electrician: [['craft', 'electrician']],
  car_repair: [
    ['shop', 'car_repair'],
    ['craft', 'mechanic']
  ],
  lawyer: [['office', 'lawyer']],
  hotel: [['tourism', 'hotel']],
  pharmacy: [['amenity', 'pharmacy']]
};

const HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Find local businesses with no website listed in OpenStreetMap and verify their online presence.">
<title>NoWebsite Lead Finder</title>
<style>
:root{font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#172033;background:#f5f7fb}
*{box-sizing:border-box}body{margin:0}.wrap{max-width:1100px;margin:auto;padding:24px}
header{padding:30px 0 20px}h1{font-size:clamp(28px,5vw,42px);margin:0 0 8px;letter-spacing:-1.2px}
.sub{color:#64748b;line-height:1.6;margin:0}.panel,.lead{background:#fff;border:1px solid #e5eaf2;border-radius:16px;padding:18px;box-shadow:0 5px 20px #17203308}
.form{display:grid;grid-template-columns:2fr 1fr auto;gap:12px;align-items:end}
label{display:block;font-size:13px;font-weight:700;margin:0 0 7px;color:#334155}
input,select{width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:10px;font-size:15px;background:#fff;color:#172033}
button,.linkbtn{border:0;border-radius:10px;padding:13px 18px;background:#1d4ed8;color:white;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}
button:disabled{opacity:.55;cursor:wait}.hint{font-size:12px;color:#64748b;line-height:1.5;margin-top:12px}
.status{margin:16px 0;color:#334155;font-size:14px}.results-head{display:flex;justify-content:space-between;gap:12px;align-items:center;margin:24px 0 12px;flex-wrap:wrap}
.results-head h2{font-size:20px;margin:0}.muted{color:#64748b;font-size:13px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.name{font-size:17px;font-weight:800;margin:0 0 8px}.meta{font-size:13px;color:#64748b;line-height:1.6;overflow-wrap:anywhere}
.pill{display:inline-block;font-size:11px;font-weight:800;padding:5px 8px;border-radius:20px;background:#fff7df;color:#8a5b00;margin-bottom:10px}
.pill.yes{background:#e8f7ed;color:#176b36}.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:13px}
.actions a,.actions button{font-size:12px;padding:9px 11px}.actions .secondary{background:#eaf0ff;color:#1d4ed8}
.empty{padding:25px;text-align:center;color:#64748b;background:#fff;border:1px dashed #cbd5e1;border-radius:14px}
footer{padding:30px 0;color:#64748b;font-size:12px;line-height:1.6}
@media(max-width:700px){.wrap{padding:16px}.form{grid-template-columns:1fr}.grid{grid-template-columns:1fr}.panel{padding:14px}}
</style>
</head>
<body>
<div class="wrap">
<header>
  <h1>NoWebsite Lead Finder</h1>
  <p class="sub">Discover local businesses and identify listings where no website is recorded. Verify each lead before contacting them.</p>
</header>
<section class="panel">
  <form id="searchForm" class="form">
    <div><label for="place">City, country</label><input id="place" required placeholder="e.g. Austin, Texas, USA" maxlength="120"></div>
    <div><label for="category">Business type</label><select id="category">
      <option value="cleaning">Cleaning services</option><option value="dentist">Dentists</option>
      <option value="restaurant">Restaurants / cafes</option><option value="salon">Salons / beauty</option>
      <option value="plumber">Plumbers</option><option value="electrician">Electricians</option>
      <option value="car_repair">Car repair</option><option value="lawyer">Lawyers</option>
      <option value="hotel">Hotels</option><option value="pharmacy">Pharmacies</option>
    </select></div>
    <div><button id="searchBtn" type="submit">Find businesses</button></div>
  </form>
  <p class="hint">Data is sourced from OpenStreetMap. “No website listed” does not prove a business has no website. Check the Google search link before outreach. Search is limited to a city area and may return incomplete results.</p>
</section>
<div id="status" class="status" role="status">Enter a city and choose a business type to begin.</div>
<div class="results-head"><h2 id="resultTitle">Results</h2><div><button id="csvBtn" class="secondary" type="button" disabled>Export CSV</button></div></div>
<div id="results" class="grid"><div class="empty">Your business leads will appear here.</div></div>
<footer>Built for research and responsible business outreach. Use public business information only, respect website terms and local marketing/privacy laws, and honour opt-out requests. OpenStreetMap data © OpenStreetMap contributors.</footer>
</div>
<script>
const form=document.getElementById('searchForm');
const statusEl=document.getElementById('status');
const resultsEl=document.getElementById('results');
const searchBtn=document.getElementById('searchBtn');
const csvBtn=document.getElementById('csvBtn');
const resultTitle=document.getElementById('resultTitle');
let currentLeads=[];
const saved=JSON.parse(localStorage.getItem('nwlf_contacted')||'{}');

function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function googleUrl(name,place){return 'https://www.google.com/search?q='+encodeURIComponent('"'+name+'" '+place+' website');}
function render(leads,place){
  currentLeads=leads;
  csvBtn.disabled=!leads.length;
  resultTitle.textContent='Results ('+leads.length+')';
  if(!leads.length){resultsEl.innerHTML='<div class="empty">No matching records found. Try another nearby city or business type.</div>';return;}
  resultsEl.innerHTML=leads.map((x,i)=>{
    const hasSite=!!x.website;
    const done=!!saved[x.id];
    const address=[x.address,x.city].filter(Boolean).join(', ');
    const search=googleUrl(x.name,place);
    return `<article class="lead">
      <div class="pill ${hasSite?'yes':''}">${hasSite?'Website listed':'No website listed — verify'}</div>
      <h3 class="name">${esc(x.name||'Unnamed business')}</h3>
      <div class="meta">${esc(address||'Address not listed')}<br>${x.phone?'Phone: '+esc(x.phone)+'<br>':''}${x.email?'Email: '+esc(x.email)+'<br>':''}${x.website?'Website: '+esc(x.website):'Website: Not recorded in OpenStreetMap'}</div>
      <div class="actions">
        <a class="linkbtn" href="${esc(search)}" target="_blank" rel="noopener">Verify on Google</a>
        ${x.website?`<a class="linkbtn secondary" href="${esc(x.website)}" target="_blank" rel="noopener">Open website</a>`:''}
        <button class="secondary" data-done="${i}" type="button">${done?'Contacted ✓':'Mark contacted'}</button>
      </div>
    </article>`;
  }).join('');
  resultsEl.querySelectorAll('[data-done]').forEach(b=>b.addEventListener('click',()=>{
    const lead=currentLeads[Number(b.dataset.done)];saved[lead.id]=!saved[lead.id];
    localStorage.setItem('nwlf_contacted',JSON.stringify(saved));render(currentLeads,place);
  }));
}
form.addEventListener('submit',async e=>{
  e.preventDefault();const place=document.getElementById('place').value.trim();
  const category=document.getElementById('category').value;
  searchBtn.disabled=true;searchBtn.textContent='Searching…';statusEl.textContent='Searching OpenStreetMap. This may take a little time.';
  resultsEl.innerHTML='<div class="empty">Searching…</div>';
  try{
    const r=await fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({place,category})});
    const data=await r.json();if(!r.ok)throw new Error(data.error||'Search failed');
    statusEl.textContent=`Found ${data.leads.length} records around ${data.location}. Review each result and verify its website.`;
    render(data.leads,place);
  }catch(err){statusEl.textContent='Error: '+err.message;resultsEl.innerHTML='<div class="empty">Search could not be completed. Please try again later.</div>';currentLeads=[];csvBtn.disabled=true;}
  finally{searchBtn.disabled=false;searchBtn.textContent='Find businesses';}
});
csvBtn.addEventListener('click',()=>{
  const cols=['name','phone','email','address','website','website_status','latitude','longitude','osm_url'];
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const rows=[cols.join(','),...currentLeads.map(x=>cols.map(k=>q(x[k])).join(','))];
  const blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nowebsite-leads.csv';a.click();URL.revokeObjectURL(url);
});
</script>
</body>
</html>`;

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8"
  };
}
function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders(origin) });
}
function normalizeWebsite(value) {
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : "https://" + value;
}
function tagValue(tags, keys) {
  for (const key of keys) if (tags[key]) return String(tags[key]);
  return "";
}
function safeText(value, max = 120) {
  return String(value || "").trim().slice(0, max);
}
function overpassFilter([key, value], type, bbox) {
  return `${type}["${key}"="${value}"](${bbox});`;
}

async function findBusinesses(place, category) {
  const filters = CATEGORY_FILTERS[category];
  if (!filters) throw new Error("Please choose a supported business category.");

  const geoUrl = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" + encodeURIComponent(place);
  const geoResponse = await fetch(geoUrl, {
    headers: { "User-Agent": `${APP_NAME}/${APP_VERSION} (public business lookup)` }
  });
  if (!geoResponse.ok) throw new Error("Location lookup service is temporarily unavailable.");
  const geo = await geoResponse.json();
  if (!geo.length || !geo[0].boundingbox) throw new Error("City not found. Please enter a city and country, for example Austin, Texas, USA.");

  const [south, north, west, east] = geo[0].boundingbox.map(Number);
  const bbox = `${south},${west},${north},${east}`;
  const clauses = [];
  for (const f of filters) {
    for (const type of ["node", "way", "relation"]) clauses.push(overpassFilter(f, type, bbox));
  }
  const query = `[out:json][timeout:25];(${clauses.join("")});out center tags;`;
  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
  ];
  let osm;
  let lastError;
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", "User-Agent": `${APP_NAME}/${APP_VERSION}` },
        body: "data=" + encodeURIComponent(query)
      });
      if (!response.ok) throw new Error("OpenStreetMap data service is busy. Please wait and try again.");
      osm = await response.json();
      break;
    } catch (e) { lastError = e; }
  }
  if (!osm) throw (lastError || new Error("Could not retrieve business records."));

  const leads = [];
  const seen = new Set();
  for (const el of (osm.elements || [])) {
    const t = el.tags || {};
    const name = safeText(t.name, 160);
    if (!name) continue;
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const website = normalizeWebsite(tagValue(t, ["website", "contact:website", "url"]));
    const phone = tagValue(t, ["phone", "contact:phone", "mobile"]);
    const email = tagValue(t, ["email", "contact:email"]);
    const address = [
      tagValue(t, ["addr:housenumber"]),
      tagValue(t, ["addr:street"]),
      tagValue(t, ["addr:suburb", "addr:district"])
    ].filter(Boolean).join(" ");
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    leads.push({
      id, name, phone, email, address,
      city: tagValue(t, ["addr:city"]),
      website,
      website_status: website ? "Website listed" : "No website listed in OpenStreetMap — verify",
      latitude: lat ?? "",
      longitude: lon ?? "",
      osm_url: `https://www.openstreetmap.org/${el.type}/${el.id}`
    });
  }
  return { leads: leads.slice(0, 60), location: geo[0].display_name };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders(request.headers.get("Origin")) });

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/api/search" && request.method === "POST") {
      try {
        const body = await request.json();
        const place = safeText(body.place, 120);
        const category = safeText(body.category, 40);
        if (place.length < 2) return json({ error: "Please enter a city and country." }, 400);
        const result = await findBusinesses(place, category);
        return json(result);
      } catch (error) {
        return json({ error: error.message || "Something went wrong. Please try again." }, 500);
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
