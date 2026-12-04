# NEXORA — UI Reverse Engineering Challenge: Project Report

**Repository:** `https://github.com/Ankitpaiii/Reverse-Engineering`  
**Branch:** `main`  
**Date:** December 4, 2026  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (zero frameworks, zero build step)

---

## 1. Executive Summary

**NEXORA** is a static, multi-page premium-electronics storefront built for the *UI Reverse Engineering Challenge*. The goal of the challenge is **replication fidelity**—reproducing the target website's visual hierarchy, copy, typography, color system, interactive behavior, and responsive layout from direct observation on a locked viewing machine without taking or uploading screenshots of the original site.

Every page, component, and interaction was built in plain HTML5, CSS3, and vanilla JavaScript, with all state (cart, wishlist, sign-in session, and PC Builder configuration) persisted client-side via `localStorage`.

---

## 2. Challenge Requirements & Judging Alignment

| Requirement | Implementation |
| :--- | :--- |
| **Visual & functional replication** | Rebuilt section-by-section from spoken and written observation briefs, refined across iterative review passes. |
| **Public GitHub repository** | Hosted on `Ankitpaiii/Reverse-Engineering` (`main` branch) with incremental commits. |
| **Live deployed URL** | Pure static site deployable directly to GitHub Pages, Vercel, or Netlify without a build pipeline. |
| **Order of replication documentation** | Documented in [README.md](README.md), [DOCUMENTATION.md](DOCUMENTATION.md), and Section 5 of this report. |

### Judging Criteria Breakdown

| Criterion | Weight | Implementation Focus |
| :--- | :---: | :--- |
| Visual similarity & functionality | 40% | Exact section order, real product/hero photography, 3D hero carousel, snow canvas, spotlight scroll gallery. |
| Layout & component accuracy | 20% | Exact column splits (e.g., 1/4 filters + 3/4 catalog grid; 1/4 + 1/2 + 1/4 PC Builder layout). |
| Functional accuracy | 15% | Working mega-menu, live search, multi-filter catalog, sorting, cart drawer, wishlist, SHA-256 auth, coupons, countdown, PC compatibility checker. |
| Responsiveness | 10% | Fluid typography with `clamp()`, CSS Grid/Flexbox, responsive breakpoints at `1100px`, `860px`, and `520px`. |
| Typography, colours & spacing | 10% | `:root` design tokens; Inter (UI), Instrument Serif italic (display emphasis), Times New Roman (offer & testimonials). |
| Code quality | 5% | Commented, modular files separating data (`js/data.js`), shared UI (`js/main.js`), and page-specific scripts. |

---

## 3. Architecture & File Inventory

### Pages (7 HTML Entry Points)

| File | Purpose |
| :--- | :--- |
| `index.html` | Homepage (announcement bar, 3D hero carousel, guarantee strip, statement, metrics, departments, The Edit, Spotlight, first-order offer, features, partners, testimonials, newsletter, footer). |
| `catalog.html` | Explore Catalog with category/brand/price/rating filters, live search, sorting, and product grid. |
| `product.html` | Standalone product detail page (`product.html?id=...`) with gallery, buy box, specs/reviews tabs, and related products. |
| `builder.html` | Interactive Custom PC Builder with 8 component slots, compatibility rules, live pricing/wattage, and interactive 3D preview. |
| `offers.html` | Deals & Promotions page with one-click coupon copy cards (`NEXORA10`, `FLAT2000`). |
| `signin.html` | Centered Sign-In & account creation page with demo account (`arjun@example.com` / `User@123`). |
| `wishlist.html` | Saved devices view (prompts sign-in when logged out; lists saved products when signed in). |

### Stylesheets, Scripts & Assets

- **`css/style.css`**: Global design tokens (`#0b0b0f` near-black, `#ffffff`, `#8b5cf6` purple, lavender, orange accents), component styles, page layouts, and responsive media queries.
- **`js/data.js`**: Centralized data store (`CONFIG`, `SLIDES`, `PRODUCTS`, `CATALOG`, `COLLECTIONS`, testimonials, and fallback inline SVG art).
- **`js/main.js`**: Shared header scroll states, Shop mega-menu, `/` search shortcut, cart drawer, wishlist store, session management (with SHA-256 password hashing), newsletter, and footer.
- **`js/home.js`**: Homepage 3D hero ring carousel, drag/scroll/timer controls, snow particle canvas, scroll-darkening statement, The Edit tabs, Spotlight horizontal scroll gallery, and offer countdown.
- **`js/catalog.js`**: Catalog filtering (category, brand, min/max price, rating), search, sorting, and URL deep-linking.
- **`js/product.js`**: Dynamic product loading, specification tables, customer reviews, and related-product recommendations.
- **`js/builder.js`**: 8-slot PC part selection, socket/RAM/form-factor/PSU compatibility validation, and interactive 3D motherboard/GPU/PSU preview with exploded view.
- **`js/offers.js` & `js/wishlist.js`**: Coupon clipboard actions and wishlist rendering.
- **`assets/`**: Hero category imagery (`smartphone.png`, `laptop.webp`, `headphones.png`, `smartwatch.png`, `tablet.webp`, `charger.webp`) and 11 product photographs under `assets/products/`.

---

## 4. Technical Highlights

- **Performance**: The hero 3D carousel runs its `requestAnimationFrame` loop only while the ring is moving; panel shading uses GPU-friendly overlays instead of per-frame blur; mouse tilt is throttled to one update per frame; the snow canvas runs at low resolution and pauses when off-screen.
- **Accessibility**: Semantic landmarks, ARIA attributes on menus/tabs/carousel/dialogs, keyboard shortcuts (`/` to focus search, `Esc` to close overlays, arrow-key navigation in lists), and `prefers-reduced-motion` support.
- **Zero-Backend Persistence**: Cart items, wishlist entries, user sessions, and PC Builder selections persist across all 7 pages via `localStorage`.

---

## 5. Order of Replication

The storefront was built in 16 structured phases from foundation to polish:

1. **Design tokens**: Palette, typography scale, spacing, and border radii in `:root`.
2. **Header**: Closable announcement bar, `N` logo badge, navigation links, glossy search bar, wishlist/bag icons, and Sign in button.
3. **Shop mega-menu**: Two-column white panel with category icons and live photo preview.
4. **3D Hero carousel**: Six photo panels on a 3D ring over a glass circle, per-slide accent colors, numbered timers, drag/scroll controls, and snow canvas.
5. **Light sections**: Guarantee strip, scroll-darkening `WHY NEXORA` statement, key metrics (`24`, `6`, `24h`, `7-day`), and Departments bento grid.
6. **The Edit**: Tabbed product showcase (*Editor's picks*, *Trending*, *Just landed*) with sliding pill indicator and hover `+ Add` action.
7. **Spotlight**: Pinned horizontal-scroll gallery with dedicated progress bar.
8. **Offer, features, partners & customers**: Live countdown timer, coupon copy, service grid, outlined partner brands, and customer testimonials.
9. **Newsletter & footer**: *THE DROP* signup, link columns, social links, animated `nexora` wordmark, and Back to Top.
10. **Header scroll states**: Dark at top → light after scrolling → auto-hide on scroll down, reveal on scroll up.
11. **Explore Catalog**: Left-quarter filter sidebar, 3-column product grid, search, and sort controls.
12. **Sign-in page**: Centered authentication form with demo login and account creation.
13. **PC Builder**: 8 component slots, real-time compatibility checks, wattage calculation, and interactive 3D hardware preview.
14. **Offers & Wishlist**: Coupon cards and authenticated wishlist view.
15. **Product page**: Breadcrumb, large image gallery, buy box, technical specification/review tabs, and *Complete the set* recommendations.
16. **Polish & performance**: Real product photography integration, typography/spacing passes, animation throttling, and responsive refinements.

---

## 6. Live Screenshots

### Homepage (Above the Fold)
![Homepage](docs/screenshots/index.png)

### Homepage (Full Page)
![Full Homepage](docs/screenshots/home-full.png)

### Explore Catalog
![Explore Catalog](docs/screenshots/catalog.png)

### Product Page
![Product Page](docs/screenshots/product.png)

### Product Page (Full View with Specs & Related Products)
![Full Product Page](docs/screenshots/product-full.png)

### PC Builder
![PC Builder](docs/screenshots/builder.png)

### Offers, Sign In & Wishlist

| Offers | Sign In | Wishlist |
| :---: | :---: | :---: |
| ![Offers](docs/screenshots/offers.png) | ![Sign In](docs/screenshots/signin.png) | ![Wishlist](docs/screenshots/wishlist.png) |

---

## 7. Running & Deploying

### Local Development
```bash
npx http-server -p 5500
# Open http://localhost:5500
```

### Deployment
Because the project has no build step, it can be deployed directly from the `main` branch on **GitHub Pages** (`Settings → Pages → Deploy from a branch: main / (root)`), **Vercel**, or **Netlify**.
