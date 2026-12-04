/**
 * Oui waitlist → Google Sheets
 *
 * Paste this into Extensions > Apps Script on your waitlist spreadsheet,
 * then deploy it as a Web App (see apps-script/README.md).
 *
 * Signups are routed to two tabs, created automatically if missing:
 *   - "Fitness Fanatics"
 *   - "Restaurants & Cafes"
 */

const TABS = {
  fitness: {
    name: "Fitness Fanatics",
    columns: [
      "Timestamp", "First name", "Last name", "Email", "Suburb", "Postcode",
      "Age range", "Exercise frequency", "Trackers", "Activities",
      "Favourite venue", "Email consent", "Page", "User agent",
    ],
    fields: [
      null, "first_name", "last_name", "email", "suburb", "postcode",
      "age_range", "frequency", "trackers", "activities",
      "favourite_venue", "consent", "page", "user_agent",
    ],
  },
  venue: {
    name: "Restaurants & Cafes",
    columns: [
      "Timestamp", "Business name", "Venue type", "Locations", "Contact name",
      "Role", "Email", "Phone", "Address", "Website / Instagram",
      "Discount range", "Busiest-wanted times", "Notes", "Contact consent",
      "Page", "User agent",
    ],
    fields: [
      null, "business_name", "venue_type", "locations", "contact_name",
      "role", "email", "phone", "address", "website",
      "discount_range", "quiet_times", "notes", "consent",
      "page", "user_agent",
    ],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};

    // Spam trap
    if (p.website_hp) return json({ ok: true });

    const key = /restaurant|cafe|venue/i.test(p.type || "") ? "venue" : "fitness";
    const cfg = TABS[key];
    const sheet = getOrCreateTab(cfg);

    const row = cfg.fields.map((f) => (f === null ? new Date() : clean(p[f])));
    sheet.appendRow(row);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the /exec URL in a browser shows this, which is handy for checking the deployment.
function doGet() {
  return json({ ok: true, message: "Oui waitlist endpoint is live." });
}

function getOrCreateTab(cfg) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(cfg.name);
  if (!sheet) sheet = ss.insertSheet(cfg.name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(cfg.columns);
    sheet.getRange(1, 1, 1, cfg.columns.length)
      .setFontWeight("bold")
      .setBackground("#ede4ff");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stop values starting with = + - @ being run as formulas (spreadsheet injection)
function clean(v) {
  if (v === undefined || v === null) return "";
  const s = String(v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to create both tabs with headers.
function setup() {
  Object.values(TABS).forEach(getOrCreateTab);
}
