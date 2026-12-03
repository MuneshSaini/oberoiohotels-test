# Oberoi Hotels personalization training demo

A static, browser-only prototype built with HTML, CSS, vanilla JavaScript and Tailwind utility classes. It is inspired by the layout patterns of the Oberoi website, but uses sample copy and remote Unsplash photos. The site does not connect to a hotel, mailing service, or payment provider.

## Run locally

From this folder, start the included local static server:

```powershell
node server.js
```

Then open `http://localhost:8000/`. The demo uses the Tailwind CDN and Google Fonts, so those styling resources require an internet connection.

## Included flows

- Homepage with a personalized hero, hotel search, seven property cards, offers, membership banner, and newsletter form.
- City, wildlife, palace, heritage, and beach hotel records; open a property at `hotel.html?slug=mumbai`, `hotel.html?slug=vanyavilas`, or `hotel.html?slug=udaivilas`.
- General and member-only offers at `offers.html`.
- Fake join/login at `account.html?mode=join` and `account.html?mode=login`.
- Reservation steps at `res/search.html`, `res/rooms.html`, `res/guest.html`, and `res/confirmation.html`.
- The “View demo data” menu/footer action displays the profile, current booking, newsletter signups, and recent tracking events saved in this browser.
- A cookie-consent banner lets visitors accept or reject optional personalization tracking; the choice can be changed later from the footer's **Cookie settings**.

The reservation flow is under `/res/` on the same local origin so the demo identity and event log remain available to both the homepage and booking steps. To deploy it as a true `res` subdomain, add a shared identity service/session; browser local storage is isolated between subdomains.

## Deploy to Render

This is a static site: Render serves the HTML, CSS and JavaScript files directly. The included [`render.yaml`](./render.yaml) defines a Static Site with no build step and the project folder as its publish directory. No environment variables are required.

1. In a terminal opened specifically in this project folder, create a dedicated repository and push it to a new, empty GitHub repository:

   ```powershell
   git init
   git add .
   git commit -m "Prepare personalization demo for Render"
   git branch -M main
   git remote add origin https://github.com/YOUR-USER/oberoi-personalization-demo.git
   git push -u origin main
   ```

2. In Render, choose **New → Blueprint**, connect that repository, review the detected `render.yaml`, and apply it. Alternatively choose **New → Static Site** and set the build command to `echo "No build step required"` and the publish directory to `.`.
3. After the deploy succeeds, open the assigned `onrender.com` URL and test the homepage, hotel pages, account flow, and `/res/` booking steps.

This workspace is currently nested inside a Git repository rooted at `C:\Users\Lenovo`. Make sure the repository connected to Render contains only this project; do not run `git add .` from the parent folder, or unrelated files from your home directory could be included. The Render site is public even if its source repository is private.

## Consent and local demo storage

The consent choice is saved in a first-party cookie; engagement events and behavior-based preferences are recorded in `localStorage` only after the visitor accepts. Rejecting clears the engagement data and disables future tracking, while the login and booking demo still work. This is a front-end demonstration, not legal-compliance tooling. The site stores a profile, sample booking, newsletter signups and event log in this browser; it does not send those records to a database. Join with a test email and do not enter real passwords, payment information, or sensitive personal data. External font, style and image providers still receive normal network request information.
