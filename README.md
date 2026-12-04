# Oberoi Hotels personalization training demo

A training demo built with HTML, CSS, vanilla JavaScript, Express, and Tailwind utility classes. It is inspired by the layout patterns of the Oberoi website, but uses sample copy and remote Unsplash photos. It does not connect to a hotel, mailing service, or payment provider.

## Run locally

From this folder, install dependencies and start the Express server:

```powershell
npm install
npm start
```

Then open `http://localhost:8000/`. The server hosts the website and its form API. It creates `data/submissions.json` if the file does not exist. The demo uses the Tailwind CDN and Google Fonts, so those styling resources require an internet connection.

The newsletter, join/login demo, and simulated booking forms submit to the Express API and are saved in that JSON file. `GET /api/summary` returns counts only; it does not expose saved names or email addresses. Search selections, the current browser profile, consent, and personalization events remain in browser storage.

## Included flows

- Homepage with a personalized hero, hotel search, seven property cards, offers, membership banner, and newsletter form.
- City, wildlife, palace, heritage, and beach hotel records; open a property at `hotel.html?slug=mumbai`, `hotel.html?slug=vanyavilas`, or `hotel.html?slug=udaivilas`.
- General and member-only offers at `offers.html`.
- Fake join/login at `account.html?mode=join` and `account.html?mode=login`.
- Reservation steps at `res/search.html`, `res/rooms.html`, `res/guest.html`, and `res/confirmation.html`.
- The “View demo data” menu/footer action displays the local profile, current booking, recent tracking events, and aggregate counts for server-side form submissions.
- A cookie-consent banner lets visitors accept or reject optional personalization tracking; the choice can be changed later from the footer's **Cookie settings**.

The reservation flow is under `/res/` on the same local origin so the demo identity and event log remain available to both the homepage and booking steps. To deploy it as a true `res` subdomain, add a shared identity service/session; browser local storage is isolated between subdomains.

## Deploy to Render

The included [`render.yaml`](./render.yaml) defines a Node web service that runs the Express server. JSON-file storage works locally, but Render's default service filesystem is not persistent across redeploys. To retain submissions on Render, configure a persistent disk and set `DATA_DIR` to its mount path before collecting any data.

1. In a terminal opened specifically in this project folder, create a dedicated repository and push it to a new, empty GitHub repository:

   ```powershell
   git init
   git add .
   git commit -m "Prepare personalization demo for Render"
   git branch -M main
   git remote add origin https://github.com/YOUR-USER/oberoi-personalization-demo.git
   git push -u origin main
   ```

2. In Render, choose **New → Blueprint**, connect that repository, review the detected `render.yaml`, and apply it.
3. After the deploy succeeds, open the assigned `onrender.com` URL and test the homepage, hotel pages, account flow, and `/res/` booking steps.

This workspace is currently nested inside a Git repository rooted at `C:\Users\Lenovo`. Make sure the repository connected to Render contains only this project; do not run `git add .` from the parent folder, or unrelated files from your home directory could be included. The Render site is public even if its source repository is private.

## Demo data and privacy

The consent choice is saved in a first-party cookie; engagement events and behavior-based preferences are recorded in `localStorage` only after the visitor accepts. Rejecting clears engagement data and disables future tracking. This is a training prototype, not legal-compliance tooling or a production account system. The JSON file contains submitted names and email addresses, so use test details only. The demo has no password-based authentication and must not be used for real accounts, reservations, payment information, or sensitive personal data. External font, style, and image providers still receive normal network request information.
