# STEP TECH Shop (Angular 18)

Storefront built from the reference screenshots (Home, Shop, Sign In) plus extra features.

**Pages:** Home · Shop (filters, active-filter chips, sort, grid/list view, pagination) · Product (zoom, tabs, reviews, related, recently viewed) · Cart · Checkout · Order confirmation · My Orders · Wishlist · Sign In · Create Account · 404

**Extras:** cart drawer with free-shipping progress bar, promo code `TECH20` (20% off keyboards, mice and audio), live search suggestions, Categories hover menu, wishlist hearts, toasts, newsletter form, countdown, Top Rated carousel, Top Brands, skeleton loaders, back-to-top, responsive/mobile menu. Cart, wishlist, reviews and orders are saved in the browser.

## Requirements
- **Node.js 20 or 22 (LTS)** — https://nodejs.org (minimum 18.19 / 20.11). Check with `node -v`.
- VS Code (any editor works)

## Quick start
- **Windows:** double-click `start.bat` (installs packages the first time, then starts the site).
- **Mac/Linux:** run `./start.sh`.
- **Manually:** open a terminal **inside the folder that contains `package.json`**, then:
```bash
npm install
npm start        # opens http://localhost:4200
```
Use `npm start` (not a static server): the dev server proxies API calls (see below).

## If it doesn't start
| Problem | Fix |
|---|---|
| `ng is not recognized` / `Cannot find module ...` | Packages aren't installed or are damaged: run `reset.bat` (or `./reset.sh`), then `start.bat`. |
| "Node.js ... is too old" | Install Node LTS from nodejs.org, close and reopen the terminal/VS Code. |
| PowerShell: "running scripts is disabled on this system" | Use **Command Prompt** instead (or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once). |
| `EPERM`, `EBUSY`, `spawn` or esbuild errors; antivirus warnings | Move the folder to a short path like `C:\step-tech-shop` (not OneDrive/Downloads), allow the folder in your antivirus, then run `reset.bat`. |
| `ERESOLVE` / network errors during install | Check your internet/VPN, then `reset.bat`. |
| `Could not read package.json` | You're one folder too high or low: `cd step-tech-shop` (the folder with `package.json`). |
| "Port 4200 is already in use" | `npx ng serve --port 4300` |
| Pages open but products show as samples | The API didn't answer — see "Connecting the API" below. The site still works. |

If something else happens, copy the **first error lines** from the terminal and send them to me.

## Connecting the API
Requests go to `/shop-api/...`, which `proxy.conf.json` forwards to `https://shopapi.stepacademy.ge` and adds the header `x-api-key` (the key stays out of the browser bundle, and CORS is avoided). Restart `npm start` after editing the proxy file.

`src/environments/environment.ts` lists the endpoint paths tried in order (`/api/products`, `/products`, …). `src/app/core/product.service.ts` maps common response shapes and field names (name/title, price, rating, brand, category, image, stock…).

Open the browser console (F12): you'll see either `Loaded N products from the API` or a warning saying the built-in sample products are shown.
If you see the warning, check the Network tab for the real endpoint path, response fields and header name, then update `productPaths` / the proxy `headers` / the field names in `normalize()`.

## Notes
- Sign In / Create Account are client-side demo accounts stored in the browser (no auth endpoints were available). "Sign In" in the header opens the sign-in page; "Create one now" opens registration.
- Hover **Categories** in the header to open the category menu.
- For production hosting, replicate the proxy on your server (the key must not ship in front-end code).

## Hero headphones
The hero uses `src/assets/headphones.png` (a cut-out of the reference hero). Replace that file to change the picture. If it can't load, a drawn illustration is shown. The headphones and the Smartphones / Laptops / Audio labels float gently (disabled for visitors who prefer reduced motion).

## Product photos
Photos are chosen in this order for every product:
1. `src/app/core/image-overrides.ts` — pin an exact image (URL or a file in `src/assets`) by product name.
2. The image supplied by the API (if its response includes one).
3. **Photos bundled with the project** (`src/assets/products`, `src/assets/categories`): the 16 products and 4 categories visible in the reference design, matched by product name.
4. A photo found automatically **by name** (Wikipedia / Wikimedia Commons search, strict matching so a wrong picture is never shown). Cached in the browser; needs internet the first time.
5. A built-in illustrated placeholder when nothing matches.

To use your own photos, add them to `src/assets/products/` and map the product name in `image-overrides.ts`.

## Design notes
- Layout, spacing and sizes follow the reference screenshots (measured at the same viewport). The font is **Segoe UI** (the Windows system font used by the reference); other systems fall back to a similar sans-serif.
- Home, Shop and Sign In match the reference; the cart drawer, checkout, orders, wishlist, product page extras, search suggestions, etc. are additions.

## Security note
`proxy.conf.json` contains your API key (used only by the local dev server). Do not publish or commit it to a public repository.
