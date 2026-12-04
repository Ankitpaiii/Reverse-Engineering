# NEXORA — UI Reverse Engineering Challenge

A hand-built replica of the **NEXORA** premium-electronics storefront, made for the *UI Reverse Engineering
Challenge*. The target site was observed on a locked viewing laptop and rebuilt from spoken and written
descriptions. No screenshots of the original were taken or uploaded.

![Homepage](docs/screenshots/index.png)

| | |
|---|---|
| **Stack** | HTML5, CSS3, vanilla JavaScript (no framework, no build step) |
| **Pages** | Home, Explore Catalog, Product, PC Builder, Offers, Sign in, Wishlist |
| **Run locally** | `npx http-server -p 5500` then open `http://localhost:5500` |
| **Deploy** | Upload the folder as-is to Vercel / Netlify / GitHub Pages |
| **Demo login** | `arjun@example.com` / `User@123` |

---

## 1. Challenge requirements

| Requirement | How it is met |
|---|---|
| Replicate the given website (similarity, not creativity) | Every section's copy, order, colours, imagery and motion rebuilt from observation, refined over many review passes |
| Public GitHub repository, commits checked | All work is committed in this repository |
| Live deployed URL (not localhost) | Pure static site, deployable without a build step |
| Documentation explaining the **order of replication** | This README (§4) |

### Judging criteria and focus

| Criterion | Weight | What we did |
|---|---|---|
| Visual similarity and functionality features | 40% | Section-by-section matching, real product photography, 3D hero carousel |
| Layout and component accuracy | 20% | Exact element order and column splits (e.g. ¼ filters / ¾ grid, ¼ / ½ / ¼ builder) |
| Functional accuracy | 15% | Every control works: menus, filters, sort, search, cart, wishlist, sign-in, coupons, countdown, PC builder |
| Responsiveness | 10% | Fluid type with `clamp()`, grid/flex, breakpoints at 1100 / 860 / 520 px |
| Typography, colours and spacing | 10% | Design tokens in `:root`; Inter, Instrument Serif italic, Times New Roman |
| Code quality | 5% | Commented code; shared logic split from page logic; content separated from behaviour |

---

## 2. Approach

**Working method.** One teammate described each section of the viewing laptop aloud (text, order, colours, sizes, motion). That became a written brief, the section was built, and it was then compared with the original and corrected in short loops.

**Technical approach.**
- **Plain static files.** Loads fast, deploys anywhere, and is easy to fine-tune pixel by pixel.
- **Content and logic are separate.** Products, slides, catalog, testimonials and settings live in `js/data.js`. Shared behaviour (header, cart, wishlist, sign-in, drawer, footer) lives in `js/main.js`. Each page has its own small script.
- **State without a backend.** Cart, wishlist, sign-in session and the PC build persist in `localStorage` across pages. Passwords for accounts created in the browser are stored only as SHA-256 hashes.
- **Images.** Product and hero photographs were supplied by the team (`assets/`). Products without a photo use inline SVG illustrations generated in code.
- **Performance.** The hero's animation loop runs only while the ring moves. Panel shading uses a GPU-friendly overlay instead of per-frame blur, mouse tilt is throttled to one update per frame, and the snow canvas is low-resolution and pauses off-screen.
- **Accessibility.** Semantic landmarks; ARIA on menus, tabs, carousel and dialogs; keyboard shortcuts (`/` focuses search, `Esc` closes menus, arrow keys in lists); `prefers-reduced-motion` respected.

---

## 3. Project structure

```
index.html      Homepage
catalog.html    Explore Catalog (filters, search, sort, product grid)
product.html    Product page (product.html?id=…)
builder.html    PC Builder
offers.html     Deals & Promotions
signin.html     Sign in
wishlist.html   Wishlist

css/style.css   Design tokens, components, every page, responsive rules
js/data.js      Content & configuration (categories, slides, products, catalog, testimonials, SVG art)
js/main.js      Shared: header, Shop menu, search, cart/wishlist store, drawer, sign-in, newsletter, footer
js/home.js      Homepage: hero carousel + snow, statement, departments, The Edit, Spotlight, offer, customers
js/catalog.js   Explore Catalog
js/product.js   Product page (specs, reviews, related products)
js/builder.js   PC Builder (parts, compatibility, 3D preview, pricing)
js/offers.js    Coupon copy buttons
js/wishlist.js  Wishlist page
assets/         Team-supplied photographs (hero slides + products/)
docs/screenshots/  Screenshots used in this README
```

---

## 4. Order of replication

We built **design tokens and structure first**, then **sections top to bottom**, then **interactions and dynamics**, then **inner pages**, and finally **polish and performance**.

| # | Phase | Work |
|---|---|---|
| 1 | Design tokens | Palette (near-black `#0b0b0f`, white, purple `#8b5cf6`, lavender, orange), fonts, radii |
| 2 | Header | Announcement bar with ✕, N logo, Shop / New In / PC Builder / Offers, glossy search, heart, bag, Sign in |
| 3 | Shop menu | Large white two-column panel; categories with icons; photo preview; clicking a category opens its catalog |
| 4 | Hero carousel | Six photo panels on a 3D ring over a glass circle, autoplay timers, drag, per-slide colours, rising headlines, snow |
| 5 | Light sections | Guarantee strip, WHY NEXORA statement (words darken on scroll), metrics, Departments photo grid |
| 6 | The Edit | Pill tabs with sliding indicator, product cards (photo, rating, prices, heart, hover Add) |
| 7 | Spotlight | Pinned horizontal-scroll gallery with photos and its own progress bar |
| 8 | Offer, features, partners, customers | Countdown, coupon copy, service cells, outlined brands, testimonials |
| 9 | Newsletter and footer | The Drop sign-up, link columns, socials, animated wordmark, Back to Top |
| 10 | Header scroll states | Black at the top → white after scrolling → hides on scroll down, returns on scroll up |
| 11 | Explore Catalog | Filters (category, brand, MIN/MAX, rating), search, sort, deep links |
| 12 | Sign-in page | Large centred form, working demo login, create account |
| 13 | PC Builder | Eight slots, real part lists, compatibility rules, 3D motherboard preview, live pricing |
| 14 | Offers and Wishlist | Coupon cards with Copy code; wishlist sign-in prompt / saved devices |
| 15 | Product page | Breadcrumb, large gallery + buy box, specification/review tabs, Complete the set |
| 16 | Polish and performance | Real photography everywhere, typography/spacing passes, hero performance work, responsiveness |

---

## 5. Pages and features

### Shared header and footer
- **Announcement:** purple dot and *"Welcome to NEXORA - UI Reverse Engineering Challenge. Good luck!"*, silver text, closable.
- **Logo:** the N badge turns lavender-purple on hover.
- **Search:** *"Search devices, brands..."* with a `/` hint; Enter opens the catalog with the results.
- **Icons:** the heart opens the Wishlist page; the bag opens the cart drawer; **Sign in** opens the Sign-in page.
- **Shop menu:** Smartphones, Laptops, Headphones, Smartwatches, Tablets and Accessories, each with a category photo preview.
- **Newsletter:** **— THE DROP** / **One email a week.** / *Only when it's worth it.*, an email field with a → circle button, and the helper line.
- **Footer:** contact details with purple icons, socials (Instagram, X, YouTube, LinkedIn), Shop / Account / Company columns, the animated **nexora** wordmark, and Back to Top.

### Homepage
![Full homepage](docs/screenshots/home-full.png)

1. **Hero:** a 3D merry-go-round of six photo panels.

   | Slide | Headline | Ring colour |
   |---|---|---|
   | 01 / 06 — SMARTPHONES | Pocket-sized *Flagships* | purple |
   | 02 / 06 — LAPTOPS | Silicon that *things* faster | light blue |
   | 03 / 06 — HEADPHONES | Silence *engineer* | light orange |
   | 04 / 06 — SMARTWATCHES | Time, *Reimagine* | light green |
   | 05 / 06 — TABLETS | Canvas meets *compute* | light pink |
   | 06 / 06 — ACCESSORIES | The *details* that matter | light blue |

   Also: **Shop …** pill buttons, numbered timers, "Drag the ring | Scroll", and a light sweep across the photos.
2. **Guarantee strip:** *Sealed manufacturer warranty* ✦ · *Free express delivery over ₹5,000*.
3. **— WHY NEXORA:** a full-screen statement that darkens word by word, followed by the metrics 24 / 6 / 24h / 7- day.
4. **THE DEPARTMENTS:** *Six aisles, nothing filler.* as a photo bento grid that opens each category.
5. **— THE EDIT:** *What people are actually buying*, with Editor's picks / Trending / Just landed.
6. **— SPOTLIGHT:** *Built to be Held.* as a pinned horizontal gallery.
7. **First-order offer:** 10% off, the coupon **Nexora 10**, and a live countdown.
8. **Features, Authorized Partners, Customers:** includes the purple **— CUSTOMERS** label and black initial badges.

### Explore Catalog
![Explore Catalog](docs/screenshots/catalog.png)

- **Heading:** *— All Collections* / **Explore Catalog** / green *Showing 6 of 6 premium electronics.*
- **Filters (left quarter):** a funnel icon on **Filters**, ↺ Reset, CATEGORY and BRAND radios (purple when chosen), MIN / MAX price boxes, rating rows that fill purple with a ✓, and **Apply Filter**.
- **Grid (right three-quarters):** six phones in a 3×2 grid.

  | Phone | Price |
  |---|---|
  | Galaxy Z Fold 6 | ₹1,64,999 |
  | iPhone 16 | ₹79,900 |
  | Galaxy S25+ | ₹99,999 |
  | OnePlus 13 | ₹69,999 |
  | Galaxy S25 Ultra | ₹1,29,999 |
  | iPhone 16 Pro Max | ₹1,34,900 |

  Each card shows its rating first and opens a **+ Add** pill on hover.
- **Search and sort:** live search, plus Newest first / Price: low to high / Price: high to low / Highest rated / Most popular.

### Product page
![Product](docs/screenshots/product.png)

- **Breadcrumb:** **Home › Products › Smartphones › Apple iPhone 16**.
- **Buy box:** a large image beside the brand, name, rating, price, crossed-out price and % off badge, stock, highlights, **Add to cart**, **Buy now** and the wishlist heart. Below it: Express shipping · 1 year warranty · Easy returns.
- **Tabs:** **Technical specifications** / **Customer reviews**. Unselected is green; selected is purple and underlined. The *Detailed specifications* table has rows such as Processor, Display, Battery and Camera.
- **— COMPLETE THE SET:** *You may also like* with three related products.

### PC Builder
![PC Builder](docs/screenshots/builder.png)

- **Heading:** **— CUSTOM PC** / **Build your PC**, then eight slots, each with a green ✓ once chosen.
- **Part cards:** in a 2-column grid, for example:
  - Processors: Vertex V5 8600, Vertex V9 9900X, Corex C5 14500, Corex C9 14900K
  - Motherboards: Vertex V650 Micro / Mini, Auron X870 Pro, Corex B760, Auron Z790 Max
  - Memory: Pulse · Graphics: Nova / Vertex · Coolers: Breeze / Tide · PSUs: Volt · Cases: Frame · Storage: Flash
- **Compatibility:** socket, DDR4/DDR5, board vs case, and PSU capacity are all checked. A clash is explained in a light-red box under the price.
- **3D preview:** a motherboard drawn from the team's sketch (size follows Mini-ITX / Micro-ATX / ATX), a PSU and a GPU. Drag to rotate, **+ / − / ↺**, and **Open up** for an exploded view.
- **Summary:** ⚡ Power use, **Parts**, **Build adjustment**, **Price**, **Add PC to cart** and **Start again**.

### Offers · Sign in · Wishlist
| Offers | Sign in | Wishlist |
|---|---|---|
| ![Offers](docs/screenshots/offers.png) | ![Sign in](docs/screenshots/signin.png) | ![Wishlist](docs/screenshots/wishlist.png) |

- **Offers:** **Deals & Promotions** and two coupon cards, **NEXORA Launch Special** (`NEXORA10`) and **Flat ₹2,000 Off** (`FLAT2000`), each with **Copy code** that shows ✓ Copied.
- **Sign in:** a centred form with email and lock icons, *Forgot password?*, **Sign in →**, Create an account, and the Demo user box.
- **Wishlist:** a purple outline heart, *Sign in to view your Wishlist*, and a black **Sign In** pill. Once signed in it shows the saved devices.

---

## 6. Configuration (`js/data.js`)

| Setting | Purpose |
|---|---|
| `CONFIG.offerExpiry` / `couponCode` | Homepage offer countdown and code |
| `CONFIG.newsletterEndpoint` | Set a URL to POST newsletter sign-ups |
| `CONFIG.demoUser` | Demo sign-in account |
| `SLIDES` | Hero copy, colours and photos |
| `PRODUCTS`, `CATALOG`, `COLLECTIONS` | Store products, Explore Catalog list, The Edit tabs |
| `js/builder.js → PARTS`, `js/product.js → DETAILS` | PC Builder parts; product specification tables |

## 7. Notes and assumptions

- PC Builder brands (Vertex, Corex, Auron, Pulse, Nova, Breeze, Tide, Volt, Frame, Flash) and any prices not dictated from the original are placeholders that can be edited in one place.
- Customer reviews on product pages are sample content; there is no review backend.
- There is no server: accounts, cart and wishlist are stored per browser.
- Photographs in `assets/` were supplied by the team.

A longer section-by-section write-up is in [DOCUMENTATION.md](DOCUMENTATION.md).
