# Oui landing page

A static landing page and waitlist for Oui. No build step: `index.html`, `styles.css` and `script.js`.

## Connect the waitlist to Google Sheets

1. Open the waitlist spreadsheet and go to **Extensions → Apps Script**.
2. Delete the starter code, paste in everything from [`apps-script/Code.gs`](apps-script/Code.gs), and save.
3. Pick `setup` in the function dropdown and click **Run**. Approve the permissions prompt. This creates two tabs with headers:
   - **Fitness Fanatics**
   - **Restaurants & Cafes**
4. Click **Deploy → New deployment**, choose the type **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the Web app URL (it ends in `/exec`) and paste it into `SHEET_ENDPOINT` at the top of [`script.js`](script.js).
6. To test, open the `/exec` URL in a browser. It should show `"Oui waitlist endpoint is live."`. Then submit both forms on the page and check the tabs.

> If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version**. That keeps the same URL.

## Deploy to Cloudflare Pages

- **Git:** Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
  Framework preset: **None**. Build command: *(leave empty)*. Output directory: `/`.
- **Or upload directly:** `npx wrangler pages deploy . --project-name oui`
