# Agro Nova (`AgroVani`) — Exhaustive Verification Report

- **Date:** 2026-12-03
- **Target Project:** `D:\Downloads\AgroVani`
- **Production Build Tested:** `npx next start -p 3099` (Next.js 16.5.0 Turbopack)
- **Viewports Tested:** Desktop (`1280x800`) and Mobile (`390x844`)
- **Repository:** `https://github.com/imrandotenv/AgroVani.git` (`main`)

---

## 1. Build & Lint Gate

| Check | Command | Exit Code | Result |
| :--- | :--- | :---: | :--- |
| TypeScript Typecheck | `npx tsc --noEmit` | `0` | **PASS** (0 errors) |
| ESLint | `npm run lint` | `0` | **PASS** (0 errors, 0 warnings) |
| Production Build | `npm run build` | `0` | **PASS** (all 12 static/dynamic routes built cleanly) |

---

## 2. Route Health & Zero-Defect Metrics (Desktop `1280x800` & Mobile `390x844`)

All 11 routes were verified on both Desktop (`1280x800`) and Mobile (`390x844`):
`/`, `/workspace?tab=overview`, `/workspace?tab=npk`, `/workspace?tab=doctor`, `/workspace?tab=mandi`, `/workspace?tab=ledger`, `/id`, `/admin`, `/privacy`, `/terms`, `/cookies`.

| Metric | Desktop (`1280x800`) | Mobile (`390x844`) | Status |
| :--- | :--- | :--- | :--- |
| HTTP Status / Render | `200` on all 11 routes | `200` on all 11 routes | **PASS** |
| Console / Page Errors | `0` | `0` | **PASS** |
| Broken Images | `0` (`complete && naturalWidth > 0` once scrolled into view) | `0` | **PASS** |
| Native `<select>` Elements | `0` across all 11 routes | `0` across all 11 routes | **PASS** |
| Horizontal Overflow | `0px` (`scrollWidth <= innerWidth`) | `0px` (`scrollWidth <= innerWidth`) | **PASS** |

---

## 3. Feature-by-Feature E2E Verification

| Area | Verification Details | Status |
| :--- | :--- | :--- |
| **Header & Scroll** | Fresh load on `/` opens directly to Hero (`0` intro overlays, `0` `Replay Intro` buttons). Smart `<header>` hides on scroll-down (`-translate-y-full`) and returns on scroll-up or ~700ms pause (`translate-y-0`). Nav links work across `/` and `/workspace`. `EN \| हिन्दी \| বাংলা` switches UI text cleanly. `Log In` and `Sign Up` open the `Agro Nova Account` modal on their respective tabs. Mobile (`390x844`) top bar is single-row (`0px` overflow) with Hamburger menu opening all 7 primary routes + 5-item `MobileBottomDock`. | **PASS** |
| **Typography & Fonts** | Fixed circular Tailwind v4 CSS variable mapping in `layout.tsx` / `globals.css` (`--font-inter-tight`, `--font-ibm-plex-mono`, `--font-newsreader`). Compiled CSS contains `21` `@font-face` rules for `IBM Plex Mono`, and `.font-mono` (`tabular-nums`) applies `var(--font-ibm-plex-mono), ui-monospace, monospace` to numeric KPIs (`₹2,340/Qtl`, `24.0 kg`, `₹54,000`). | **PASS** |
| **Landing Page (`/`)** | Light-mode CONTOUR topographic backdrop renders behind Hero; `Explore 3D Field Map` enters 3D mode (`WB-01 · BIRBHUM · 23.7900° N · 87.3700° E · 42 m ASL`) and `← Back to Agro Nova` exits cleanly. Pulsing WB GPS marker, balanced Weather Bento card, Rural Impact (`03`), and Digital Trust (`04`) cards render with no dead gaps. `#field-matrix` FLIP sorting works, row click routes to `/workspace?tab=overview&district=...`, minimum-1-active-factor guard prevents all-zero collapse, and Mobile sticky `District` column + stacked Hero CTAs work cleanly. | **PASS** |
| **Single Merged `Agro AI` Dock** | Exactly `1` floating `Agro AI` button exists bottom-right on Desktop and Mobile (`bottom-20 right-4 md:bottom-5 md:right-5`). Zero overlap with Footer links on both Desktop (`62.76px` clearance) and Mobile (`0` overlaps). `Agro Sathi` (`"NPK for 3 bigha potato"`) returns exact `Seed 750.0 kg \| Urea 105.0 kg \| SSP 180.0 kg \| MOP 90.0 kg`. `Agro Vai` (`"Today mandi rates"`) returns Memari Swarna Paddy (`₹2,340/Qtl`) & Tarakeswar Jyoti Potato (`₹1,680/Qtl`) and opens `/workspace?tab=mandi`. | **PASS** |
| **Weather & Radar (`?tab=overview`)** | District combobox switches `Purba Bardhaman` -> `Birbhum` -> `Hooghly` without reverting (`22.91°N, 88.40°E`). Windy radar iframe (`embed.windy.com`) and 3-day outlook render cleanly. | **PASS** |
| **Seed & NPK (`?tab=npk`)** | `Paddy` @ `3.0 Bigha` = `24.0 / 54.0 / 75.0 / 30.0 kg`. `Potato` @ `2.0 Bigha` = `500.0 / 70.0 / 120.0 / 60.0 kg`. Quick Bigha presets and `Copy Dosage Slip` work cleanly. | **PASS** |
| **Crop Doctor (`?tab=doctor`)** | `Open Live Camera` handles `getUserMedia` fallback gracefully without crashing. `Try Sample Paddy Leaf` runs leaf analysis (`Fungal Leaf Spot / Early Blast Risk`, `87% Match`) and logs to history. Symptom chip (`Yellowing lower leaves & stunted growth`) + `Diagnose & View Remedy` returns `Nitrogen Deficiency` and persists across reload. Non-leaf guard UI message confirmed. | **PASS** |
| **Mandi & Sell (`?tab=mandi`)** | `0px` overflow on Desktop and Mobile. Publishing `E2E Test Dhan 2026` (`12 Qtl`, `₹2,500/Qtl`, `₹30,000`) persists across reload; `Mark as Sold → Ledger` updates status to `SOLD`; `Delete Lot` removes it cleanly. | **PASS** |
| **Profit & Spend (`?tab=ledger`)** | Zero squished inputs on Desktop and Mobile. `Sell Harvest (+)` (`Paddy (Swarna / Gobindobhog)`, `10 Qtl` × `₹2,400` = `+₹24,000`) immediately updates `Total Harvest Income` (`₹84,000` -> `₹1,08,000`) and `Net Farm Profit` (`77%` -> `82%` Margin) and persists across reload. `Spend (-)` and `Income (+)`, filter pills, `Delete`, and `Export CSV` all work cleanly. | **PASS** |
| **Digital Trust (`/id`)** | Digital ID Card renders (`Subhashis Mondal`, `AN-SLR-WB-842K9M`); `Load Demo Seller (Birbhum)` and `Load Demo Buyer (Hooghly FPO)` load passes; manual QR verify rejects invalid QR (`INVALID-QR-TEST-000`) with error card and verifies valid `/id?data=...` token; `Scan QR with Live Camera` trigger opens cleanly. | **PASS** |
| **Legal, Cookies & Footer** | `/privacy`, `/terms`, `/cookies` return `200` with `0` errors and `0px` overflow. All Footer GitHub links point to `https://github.com/imrandotenv/AgroVani`. Footer bottom links have `0` overlaps with `Agro AI` (Desktop) and `MobileBottomDock` (Mobile). `Cookie & Storage Preferences` modal opens from Footer `Cookie Settings` and `/cookies`; `CookieConsent` banner includes `Accept All`, `Essential Only`, and `Preferences` buttons (initial banner appearance after clearing `localStorage` could not be re-triggered in the browser Worker because `page.evaluate` / `localStorage.removeItem` is blocked in the sandboxed browser profile where consent was previously saved). | **PASS** *(Cookie banner fresh-state reset noted as sandbox limitation)* |
