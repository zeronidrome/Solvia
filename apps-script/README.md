# Google Forms integration

The app posts the applicant name, email, requested amount, and Giro or Deposito details to a Google Apps Script web app. The script creates a separate Google Form for each request and opens a prefilled link in a new tab.

## Deploy

1. Create a Google Apps Script project at [script.google.com](https://script.google.com/).
2. Replace its `Code.gs` content with [`Code.gs`](./Code.gs).
3. Deploy it as a web app, executing as the Google account that owns the forms. Restrict access to trusted users; for an internal demo, users must be signed in to Google and allowed by the deployment.
4. Copy the deployment URL ending in `/exec` into a local `.env.local` file as `VITE_GOOGLE_APPS_SCRIPT_URL`. Use `.env.example` as a template, then restart Vite or rebuild the app.
5. Allow pop-ups for the Solvia app. Each successful request opens a result page with a link to its new prefilled Google Form.

The Apps Script limits form creation to 20 requests per day. A web app that executes as its owner can create files in that owner's Google Drive, so the endpoint should only be exposed to trusted users. Do not use this deployment model for a public banking service; use an authenticated backend with abuse protection instead. The Vite environment variable is public client configuration, not a secret.

The Deposito rates and terms in the app are demo values and should be replaced with approved product terms before real use.
