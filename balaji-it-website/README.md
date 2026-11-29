# Balaji IT & Training Solution — Website starter

## Included
- Responsive premium-style homepage
- Course filters, mobile navigation and enquiry form
- Express backend with SQLite enquiry storage
- Basic security headers, JSON size limit and enquiry rate limiting

## Run locally
1. Install Node.js 20 or newer.
2. In this folder, run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

Enquiries are stored in `enquiries.sqlite` in the project folder. Set `DB_PATH` to use a different location.

## Before publishing
- Confirm the official brand name and approved logo.
- Confirm the course list, course availability, eligibility, durations and certifications.
- Confirm both phone numbers and provide the official email address.
- Replace the illustrative laptop artwork with approved institute/classroom photography if available.
- Add a privacy notice and obtain the institute's approval for collecting enquiry details.
- Set HTTPS, environment variables, database backups and production hosting.
- Add an authenticated admin interface if staff need to view/manage enquiries. The starter intentionally does not expose enquiry records publicly.
- Test the form and phone links on real Android/iOS devices.

## Deployment
This is a Node.js application. Deploy it to a host that supports Node.js and persistent disk storage (or configure a managed database). Do not deploy SQLite on ephemeral storage without configuring a persistent volume.

## Admission enquiry storage and export

Submitted enquiries are saved in the server-side SQLite database file `enquiries.sqlite` (created automatically beside `server.js`). Back up this file regularly. To export enquiries safely, set a strong `ADMIN_KEY` environment variable on the server, then send a GET request to `/api/admin/enquiries.csv` with the HTTP header `x-admin-key: YOUR_ADMIN_KEY`. The endpoint returns a CSV file and does not expose records without the key. Never publish the key in frontend JavaScript or share it publicly.

For a public website, deploy the app to a host with persistent disk/database storage. A local `localhost` website is visible only on the computer running it; enquiries submitted there stay on that computer.
