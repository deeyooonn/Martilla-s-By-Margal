# AGENTS.md — Martila's Pickleball Court by Margal

Single source of truth: `Assets - Martila's by Margal/brand_book_v1_2.md`.

## Non-Negotiable Brand & Copy Rules

1. **Brand naming:**
   - Full name: `Martila's Pickleball Court by Margal` (short: `Martila's`, always with apostrophe).
   - Facility type: **covered** pickleball courts — **NEVER** use the word `"indoor"`.
   - Courts: **MARTA** (Court 1, `blue-700` `#0E427A`) and **NILA** (Court 2, `red-600` `#C10213`). Both courts: **MARTA + NILA** (`"Both courts"`). Never show court numbers alone without the court name.
   - Tagline: `Play • Rally • Connect` (bullet separators).
   - Owner credit: `by Margal` (never `Margal's`).
2. **Design tokens (Tailwind v4 `@theme` in `src/app/globals.css`):**
   - Never hard-code hex values in components; always use semantic tokens (`navy-900`, `blue-700`, `blue-500`, `red-600`, `red-400`, `paper-50`, `ink-900`, `slate-600`, `wall-500`, `concrete-200`, `rally-400`).
   - Primary CTA (`rally-400` `#F28C28`) **always** uses dark text (`ink-900` `#0B1220` or `navy-900` `#021B4E`) — **never white text on orange** (fails WCAG contrast at ~2.5:1).
   - At most one `rally-400` primary CTA per screen section.
   - `wall-500` is decorative only — never body text.
3. **Typography (`next/font/google`):**
   - `Fraunces` (`font-display`): Hero H1 with **max ONE italic word** (e.g. `Play. *Rally.* Connect.`). All subsequent section headings stay upright regular Fraunces.
   - `Barlow Condensed` (`font-accent`): Bold/ExtraBold Italic for court names (`MARTA`, `NILA`), numerals (`01`, `02`, `03`), tags, and scoreboard numbers.
   - `Inter` (`font-body`): 400, 500, 600 for body, forms, tables, hub navigation, and admin.
4. **Logo & Imagery:**
   - **PLACEHOLDER LOGO**: Header uses `"Martila's"` in Fraunces italic with a small solid `red-600` circle before it until official SVG files arrive. Never use raw wall/banner photos as the header logo.
   - **Zero gradient fades or text/badge overlays on photos.** Keep venue photography clean and level.
5. **Config Placeholders:**
   - Rates, GCash/Maya/Card payment details, address, phone, email, and hold timer live in `src/config/venue.ts` as typed placeholders pending owner confirmation.
6. **Motion & Strict One-Owner Rule:**
   - **Lenis + GSAP ScrollTrigger**: Landing page (`/`) smooth scroll and scroll-triggered section reveals **only**. Disabled inside `/hub` and `/admin`.
   - **Animate UI (`@animate-ui/react` + `motion`)**: Component interactions (Two-Paddle court toggle, sliding tab indicators, press feedback, accordions, dialogs/sheets, bracket swaps) across `/` and `/hub`.
   - **One owner per element:** Never animate the same DOM element with both GSAP and Motion.
   - **Reduced motion:** Honor `prefers-reduced-motion` everywhere (disable Lenis, disable GSAP reveals, enable `ReducedMotionConfig` in Animate UI).
