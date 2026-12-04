# NEXORA — UI Reverse Engineering: Project Documentation

A replica of the **NEXORA** electronics storefront, built for the *UI Reverse Engineering Challenge*.
The target site was observed on a locked viewing laptop and rebuilt by hand from written descriptions,
with no screenshots of the original taken or uploaded.

![Homepage](docs/screenshots/index.png)

---

## 1. Challenge requirements

| Requirement | How this project meets it |
|---|---|
| Replicate an existing website as closely as possible (similarity, not creativity) | Every section, its copy, order, colours and interactions were rebuilt from what was observed, refined over many review passes |
| Public GitHub repository, commits checked | Source lives in this repository |
| Live deployed URL (not localhost) | Static site: deployable as-is to any static host (Vercel / Netlify / GitHub Pages) |
| Project documentation explaining the **order of replication** | This file (see §4) |

### Judging criteria and where we focused

| Criterion | Weight | Focus |
|---|---|---|
| Visual similarity and functionality features | 40% | Section-by-section matching of layout, imagery and motion |
| Layout and component accuracy | 20% | Exact element order, alignment, column splits (e.g. ¼ / ½ / ¼ on the builder) |
| Functional accuracy | 15% | Every control works: menus, filters, sort, cart, wishlist, sign-in, coupons, countdown |
| Responsiveness | 10% | Fluid type with `clamp()`, grid/flex layouts, breakpoints at 1100 / 860 / 520 px |
| Typography, colours and spacing | 10% | Design tokens in `:root`; Inter, Instrument Serif and Times New Roman as observed |
| Code quality | 5% | Plain, commented HTML/CSS/JS, shared code split from page code, data separated from logic |

---

## 2. Tech stack and approach

- **Plain HTML5, CSS3 and vanilla JavaScript.** No framework and no build step, so it loads fast, deploys
  anywhere as static files, and is easy to tune pixel by pixel.
- **No external image hosts.** Product drawings are inline SVG generated in `js/data.js`; the six hero
  photographs were supplied by the team and live in `assets/`.
- **Fonts:** Inter (UI), Instrument Serif italic (emphasised words), Times New Roman (offer and testimonials),
  loaded from Google Fonts.
- **State without a backend:** wishlist, cart, the demo sign-in and the PC build are kept in `localStorage`,
  so they persist across pages and refreshes. Passwords for accounts created in the browser are stored only as
  SHA-256 hashes.
- **Accessibility:** semantic landmarks, `aria-*` on menus, carousel, tabs and dialogs, keyboard support
  (`/` focuses search, `Esc` closes menus, arrow keys in the Shop menu and sort list), and
  `prefers-reduced-motion` respected.

### Working method

1. One teammate watched the locked viewing laptop and described each section aloud (text, order, colours,
   sizes, motion).
2. The description was turned into a written build brief per section.
3. The section was built, then compared against the live site and corrected in short review loops
   (e.g. "*make `week` stay on the same line*", "*the ring should be glass and change colour per slide*").

---

## 3. Project structure

```
index.html        Homepage (hero carousel → statement → departments → The Edit → Spotlight → offer → … → footer)
catalog.html      Explore Catalog (filters, search, sort, 3×3 grid)
builder.html      PC Builder (slots, part grid, 3D preview, live pricing)
offers.html       Deals & Promotions (coupon cards)
signin.html       Sign-in page (demo login)
wishlist.html     Wishlist (sign-in prompt / saved devices)

css/style.css     All styles: design tokens, components, page sections, responsive rules
js/data.js        Content & configuration: categories, slides, products, catalog, testimonials, SVG art
js/main.js        Shared on every page: header, Shop menu, search, cart/wishlist store, drawer, sign-in, footer
js/home.js        Homepage only: hero carousel, snow, statement, departments, The Edit, Spotlight, offer, customers
js/catalog.js     Explore Catalog filters / search / sort
js/builder.js     PC Builder parts, compatibility, 3D preview, pricing
js/offers.js      Coupon "Copy code" buttons
js/wishlist.js    Wishlist page
assets/           Hero photographs supplied by the team
docs/screenshots/ Screenshots used in this document
```

Pages share the same header, newsletter and footer markup. Shared behaviour lives in `js/main.js` and is
exposed to page scripts through `window.NEXORA.ui`.

---

## 4. Order of replication

We built **structure and design tokens first**, then **content sections top to bottom**, then
**interactions and dynamics**, and finally **extra pages**. Each step was reviewed against the live site.

| # | Phase | What was done |
|---|---|---|
| 1 | Design tokens | Colour palette (near-black `#0b0b0f`, white, purple accent `#8b5cf6`, lavender, orange), font stack, radii |
| 2 | Header | Announcement bar, logo, Shop / New In / PC Builder / Offers, glossy search with `/` key, heart, bag, Sign in |
| 3 | Shop mega-menu | Two-column white panel, six categories with icons and descriptions, live preview on hover |
| 4 | Hero carousel | Six-slide 3D ring with autoplay timers, drag, numbered selectors, per-slide colours |
| 5 | Light sections | Guarantee strip, "WHY NEXORA" statement, metrics, Departments grid |
| 6 | The Edit | Tabs with sliding indicator, product cards, wishlist hearts, Add button |
| 7 | Spotlight | Pinned horizontal-scroll gallery with its own progress bar |
| 8 | Offer, features, partners, customers | Countdown, coupon copy, service cells, outlined brand names, testimonials |
| 9 | Newsletter and footer | The Drop sign-up, four link columns, socials, animated wordmark, Back to Top |
| 10 | Header scroll states | Black at top → white after a slight scroll → hides on scroll down, returns on scroll up |
| 11 | Explore Catalog page | Filter panel, search, sort dropdown, category deep links from the Shop menu |
| 12 | Sign-in page | Large centred form with working demo login |
| 13 | PC Builder page | Eight slots, real part list, compatibility rules, 3D exploded preview, pricing |
| 14 | Offers and Wishlist pages | Coupon cards with copy, wishlist sign-in prompt |
| 15 | Polish | Real product photos in the hero, spacing/typography passes, responsiveness checks |

---

## 5. Pages, copy and behaviour

### 5.1 Shared header (every page)

- Announcement: purple dot + **"Welcome to NEXORA - UI Reverse Engineering Challenge. Good luck!"**, silver text, black bar, ✕ to close (shown again on every visit).
- Logo: rounded-square **N** badge + **nexora** wordmark; badge turns lavender-purple with a white N on hover.
- Links: **Shop ▾**, **New In** (→ Explore Catalog), **PC Builder** (→ builder), **Offers** (→ offers page).
- Search: **"Search device"** with `/` hint; Enter opens the catalog filtered by the query.
- Heart → Wishlist page; bag → cart drawer with quantities and subtotal; **Sign in** → sign-in page.
- **Shop menu:** white two-column panel. Left: **Categories** with Smartphones, Laptops, Headphones, Smartwatches, Tablets and Accessories plus their descriptions. Right: the category photo, `01/06`, label and *Browse category / Browse collection*. Clicking a category opens Explore Catalog with it selected.
- A purple → orange reading-progress line runs across the very top of the page.

### 5.2 Homepage

![Full homepage](docs/screenshots/home-full.png)

1. **Hero carousel.** Six large portrait panels on one 3D ring over a glass circle whose tint follows the slide. The front panel is sharp; panels turning away blur and dim, more so on the left. Autoplay every 5 s, drag the ring, or pick `01 Smartphones … 06 Accessories`. Headlines rise from below; descriptions fade in. Snowflakes drift in the top-right corner.

   | Slide | Headline | Description | Ring colour |
   |---|---|---|---|
   | 01 / 06 — SMARTPHONES | Pocket-sized *Flagships* | Flagship cameras, Titanium frames, all-day Silicone | purple |
   | 02 / 06 — LAPTOPS | Silicon that *things* faster | Workstation power that still fits in a backpack | light blue |
   | 03 / 06 — HEADPHONES | Silence *engineer* | White when you want it. Detail when you need it. | light orange |
   | 04 / 06 — SMARTWATCHES | Time, *Reimagine* | Health sensors and notifications, on your wrist. | light green |
   | 05 / 06 — TABLETS | Canvas meets *compute* | a sketchbook, a studio and a second screen. | light pink |
   | 06 / 06 — ACCESSORIES | The *details* that matter | Charges, cables, and everything in between. | light blue |

   Each slide has a white **Shop …** pill with a coloured → circle and **Browse all 6 categories**.
2. **Guarantee strip:** *Sealed manufacturer warranty* ✦ / *Free express delivery over ₹5,000*, each shown dark with a light-grey line beneath.
3. **— WHY NEXORA:** full-screen statement whose words darken while scrolling: *We carry fewer devices than / a marketplace — on / purpose. Everyone is / sourced from the brand, / checked against its serial, / and shipped sealed with the / full warranty. Less scrolling. / More certainty.* Metrics: **24** Flagship devices in stock · **6** Curated categories · **24h** Dispatch window · **7- day** Replacement guarantee. Content rises in as it enters the view.
4. **THE DEPARTMENTS:** *Six aisles, nothing filler.* Bento grid: Smartphones tall on the left, Laptops over Headphones, then Smartwatches / Tablets / Accessories. Each tile opens its catalog.
5. **— THE EDIT:** *What people are actually buying* with an Editor's picks / Trending / Just landed pill selector. Cards: Galaxy Z Fold 6, iPhone 16, iPad Pro M4, Apple Watch Series 10 with rating, price and struck-through MRP, a heart toggle, a hover image swap with a paper wobble, and an expanding **+ Add**. **See All Editors Picks** → Explore Catalog.
6. **— SPOTLIGHT:** *Built to be Held.* The section pins and vertical scroll moves six product panels sideways, with a lavender progress bar. Panels open product details.
7. **First-order offer:** *on the first order* / **10% off** *your first device* / *Apply at checkout on any product in the online store*, coupon **Nexora 10** with copy, and a days / hours / minutes / seconds countdown to a configurable expiry.
8. **Features:** Sealed and Genuine · Express by default · 7-day replacement · Humans on call (icon turns purple on hover).
9. **Authorized Partners:** outlined **Apple · Samsung · Sony** that fill black on hover and open the brand's catalog.
10. **Customers:** Priya Mehta, Arjun Sharma and Rahul Verma in serif type; clicking a name swaps the quote.
11. **Newsletter + footer** (shared, see §5.8).

### 5.3 Explore Catalog — `catalog.html`

![Explore Catalog](docs/screenshots/catalog.png)

- **— All Collections** (thin purple outline lettering), **Explore Catalog**, *Showing X of Y premium electronics.* (Y = the selected category's total).
- Search **"Search in catalogs"** (live) and a **Newest first** sort dropdown: Newest first, Price: low to high, Price: high to low, Highest rated, Most popular.
- Filter panel: **Filter / Reset**; Category (All Categories, Accessories, Headphones, Laptops, Smartphones, Smartwatches, Tablets); Brands (All Brands, Apple, Bose, Dell, OnePlus, Samsung, Sony); Price Range **MIN / MAX**; Customer Rating rows that fill purple with a ✓; **Apply Filter**.
- Opening from the Shop menu or a department pre-selects that category.

### 5.4 PC Builder — `builder.html`

![PC Builder](docs/screenshots/builder.png)

- **— CUSTOM PC** / **Build your PC**. Left: eight slots (Processor, Motherboard, Memory, Graphics card, Cooler, Power supply, Case, Storage), each *Not chosen* until filled, with a green ✓ once filled.
- Middle: a 2-column grid of parts with a purple brand name, black name, grey spec tags, bold price and green **60 left**. Examples: Vertex V5 8600 ₹18,900 · Vertex V9 9900X ₹44,900 · Corex C5 14500 ₹21,900 · Corex C9 14900K ₹52,900; motherboards Vertex V650 Micro / Mini, Auron X870 Pro, Corex B760, Auron Z790 Max; Pulse memory; Nova / Vertex graphics; Breeze / Tide coolers; Volt PSUs; Frame cases; Flash storage.
- **Compatibility:** socket (V7 / C17), memory type (DDR4 / DDR5), board size vs. case, PSU capacity vs. power draw. Clashes are explained in a light-red box under the price.
- Right: a 3D build drawn from the team's sketch (green board with grey / copper / black blocks, PSU with a fan grille, GPU bar). The board size follows its form factor (Mini-ITX < Micro-ATX < ATX). Drag to rotate, **+ / − / ↺** for zoom and reset, **Open up** slider for an exploded view.
- Summary: ⚡ *Power use* in watts, **Parts**, **Build adjustment** (bundle discount), **Price** in purple, a hint line, **Add PC to cart** (dark grey, lavender on hover) and **Start again**.

### 5.5 Offers — `offers.html`

![Offers](docs/screenshots/offers.png)

**Deals & Promotions** / *Unlock promotional codes and store discounts on premium electronics.* Two coupon cards
(🏷 Special offer): **NEXORA Launch Special** (10% off the first order, minimum ₹5,000, code `NEXORA10`) and
**Flat ₹2,000 Off** (orders above ₹50,000, code `FLAT2000`). **Copy code** copies the code and shows ✓ Copied.

### 5.6 Sign in — `signin.html`

![Sign in](docs/screenshots/signin.png)

A centred card with a purple **N** badge, **Welcome back**, *Sign in to your Nexora account*, Email address
(envelope icon), Password with *Forgot password?* (lock icon), **Sign in →**, *Don't have an account? Create an account*,
and a **Demo user** box: `arjun@example.com / Pass: User@123`. Signing in redirects to the store and shows the
user's name in the header.

### 5.7 Wishlist — `wishlist.html`

![Wishlist](docs/screenshots/wishlist.png)

Signed out: a purple outline heart, **Sign in to view your Wishlist**, *Save your favorite devices and access them anywhere.*,
and a black pill **Sign In** button → sign-in page. Signed in: a grid of hearted devices.

### 5.8 Newsletter and footer (every page)

**— THE DROP** / **One email a week.** / *Only when it's worth it.* (separated-letter italic serif); email field with
a white → circle button; *New launches, restocks, and the occasional honest "skip this one". Unsubscribe any / time.*
Footer columns: contact (address, phone, email with purple icons, Instagram / X / YouTube / LinkedIn), Shop (category
links), Account, Company; an oversized animated **nexora** wordmark fading out at the bottom; **© 2026**; **Back to Top**.

---

## 6. Configuration (`js/data.js`)

| Setting | Purpose |
|---|---|
| `CONFIG.offerExpiry` | Countdown target for the first-order offer |
| `CONFIG.couponCode` | Code shown and copied in the homepage offer |
| `CONFIG.newsletterEndpoint` | Set a URL to POST newsletter sign-ups (none by default) |
| `CONFIG.demoUser` | Demo sign-in account |
| `SLIDES` | Hero copy, colours (`btn`, `timer`, `ring`) and optional `photo` / `photoCrop` |
| `PRODUCTS`, `CATALOG`, `COLLECTIONS` | Store catalogue, Explore Catalog list (with dates for "Newest first"), The Edit tabs |
| `js/builder.js → PARTS` | PC Builder parts, prices, specs and compatibility fields |

## 7. Running and deploying

- **Locally:** serve the folder with any static server (for example `npx http-server -p 5500`) and open `http://localhost:5500`.
- **Deploying:** upload the folder as-is to Vercel, Netlify or GitHub Pages. There is no build step.

## 8. Notes and assumptions

- Brand names in the PC Builder (Vertex, Corex, Auron, Pulse, Nova, Breeze, Tide, Volt, Frame, Flash) and prices not dictated from the live site are placeholders that can be edited in one place.
- There is no real backend: accounts, cart and wishlist are stored per browser, and the newsletter posts only if an endpoint is configured.
- The hero photographs in `assets/` were supplied by the team.
