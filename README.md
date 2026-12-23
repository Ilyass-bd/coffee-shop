# Abrar Coffee

A demo coffee shop site: customers order on their phone, pick up at the counter and pay there. French, English and Arabic.

| Home | Menu | Order (Arabic) | Owner area |
|---|---|---|---|
| ![Home](web/screenshots/home.png) | ![Menu](web/screenshots/menu.png) | ![Order](web/screenshots/order-arabic.png) | ![Owner](web/screenshots/admin.png) |

## What the business gets

- Orders arrive before the customer does, so there is less queue.
- An owner page that refreshes by itself and plays a sound for a new order.
- A menu that stays visible even while the server is waking up.

## Order rules

- Pickup only, payment at the counter, open 07:30 to 21:30 (Casablanca time).
- "As soon as possible" only while open; otherwise a time today or tomorrow.
- The server calculates the price; the browser cannot change it.
- At most 20 of each item. A Moroccan phone number is required.
- Pressing "confirm" again after a network problem does not create a second order.
- Orders older than 7 days are erased the next time someone orders.

## Adapt it for a real client

Everything about the business is in [`web/site.config.json`](web/site.config.json): name, logo, colours, headline, contacts, opening hours, categories, products and prices.

- Logo: replace `web/public/logo.svg`.
- Photos: put files in `web/public/photos/` and set a product's `"image"` to `"/photos/name.webp"`.
- Also change the page title and description in `web/index.html`, and the demo notice in `web/src/i18n.js`.
- After a change, redeploy both the site and the server.

## What is inside

- `web/`: the website and owner page (React + Vite).
- `api/`: the server (ASP.NET Core, .NET 10) with PostgreSQL through Entity Framework Core.
- `api.tests/`: automatic tests of prices, order rules and the owner area protection.

## Run on Windows

You need Node 22 or newer, the .NET 10 SDK and PostgreSQL 17. Run these from this folder.

Start the development database (a private one in `.localdb`, your own databases are not touched):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-db.ps1
```

Start the server, choosing any password for the owner area:

```powershell
$env:AdminKey = "choose-a-password"; dotnet run --project api
```

In a second terminal, start the site:

```powershell
cd web; npm install; npm run dev
```

Open http://localhost:5173. The owner area is at http://localhost:5173/#admin.

To try it on your phone (same Wi-Fi), use `npm run dev -- --host` and open the "Network" address it prints.

## Tests

With the database started, and the server stopped:

```powershell
dotnet test api.tests
```

## Put it online for free

1. **Neon** (database): create a project and copy its connection string.
2. **Render** (server): New, then Blueprint, and choose this repository. It reads `render.yaml`. Fill in:
   - `DATABASE_URL`: the string from Neon.
   - `AdminKey`: a long password you do not use anywhere else.
   - `AllowedOrigins`: the site's address from step 3, without a `/` at the end.
3. **Cloudflare Pages** (site): connect the repository with root directory `web`, build command `npm run build`, output directory `dist`, and the variable `VITE_API_URL` set to the Render address.

The free server sleeps after 15 minutes. Open the site a minute before a meeting.

## Credits

Fonts: Freeman for French and English, Cairo for Arabic (SIL Open Font License). Drawings and logo made for this project.

## Phone checklist before a demo

- [ ] Open the site a minute early.
- [ ] Switch between FR, EN and Arabic.
- [ ] Add items and send a test order.
- [ ] See it arrive on `#admin` with the sound, then mark it ready.
