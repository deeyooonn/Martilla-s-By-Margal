# Martila's Pickleball Court by Margal — Brand Book v1.2

> Companion to `MARTILAS_PROJECT_CONTEXT.md` and `ANIMATION_COMMAND.md`. Where the files disagree on visual, verbal, or motion identity, **this file wins**.
> Built from the owner's photos, the painted wall logos, and the Facebook graphics.
> No application code. Token names and values are specifications for agents to implement once, in the Tailwind theme.

---

## 0. How agents use this file

1. Define every color, font, radius, and spacing value **once** as a design token (Sections 4 and 11). Never hard-code hex values in components.
2. Use the voice rules and microcopy in Section 8 for every user-facing string, including the chatbot.
3. Do **not** redraw or approximate the logo. Use the official files. Until they exist, use the temporary type-based placeholder in Section 3.5 and flag it.
4. Anything marked **ESTIMATE** or **DERIVED** needs owner or designer confirmation before launch (Section 14).
5. When using exported Stitch layouts (`stitch_brand_book - Light mode.zip` / `Dark mode.zip`), treat them as structural wireframes only—enforce this Brand Book's tokens, typography, and copy rules over any raw export defaults.

---

## 1. Brand essence

| | |
|---|---|
| **Name** | Martila's Pickleball Court by Margal |
| **Short name** | Martila's |
| **Tagline** | Play • Rally • Connect |
| **Established** | 2026 |
| **Location label** | Margal Sports Center |
| **Courts** | **MARTA** and **NILA**. The name "Martila's" is a blend of the two. |
| **Category** | Sports and recreation, two **covered** pickleball courts (never call them "indoor"), bookable by 2-hour blocks |

**Positioning:** a clean, well-kept neighborhood court that feels welcoming to first-timers and serious enough for tournaments.

**Personality (in order):** welcoming, energetic, tidy, social, dependable.

**What the brand should feel like:** a bright, well-lit court on a good day. Bold sports lettering, calm and organized layouts, and photography that shows people actually playing.

**Brand promise (internal):** easy to book, easy to play, easy to come back.

---

## 2. Naming rules

| Use | Write | Never |
|---|---|---|
| Full name | Martila's Pickleball Court by Margal | Martilas, MARTILA'S Court (in running text) |
| Short name | Martila's (with the apostrophe) | Martila, Martilas |
| Facility type | Covered pickleball courts | Indoor courts |
| Courts | **MARTA**, **NILA** (uppercase, always) | Marta court, Court Marta |
| Court numbers | Court 1 = MARTA, Court 2 = NILA (secondary reference only) | Using numbers alone in the UI |
| Both courts | **MARTA + NILA** (label: "Both courts") | "Court 1 & 2" |
| Tagline | Play • Rally • Connect (bullet separators) | Commas, slashes, or reordering |
| Owner credit | by Margal (script style in the logo; plain "by Margal" in text) | Margal's (possessive) |

---

## 3. Logo system

### 3.1 Components (as seen in the provided assets)

1. **Primary lockup:** a red pickleball with blue holes sits behind the italic wordmark "MARTILA'S". Below it, a banner reads "PICKLEBALL COURT", then the script "by Margal", then "EST. 2026", all on a blue ring with a net pattern.
2. **Wordmark:** "MARTILA'S" in bold italic sports lettering: white fill, blue outline, red offset shadow (painted wall version); navy fill with a red "S" (Facebook cover version).
3. **Ball icon:** the red pickleball with blue holes, used alone as the avatar (circle crop) on a white background.
4. **Court wordmarks:** **MARTA** and **NILA**, in the same lettering style (white fill, blue outline, red offset shadow). These are painted on the walls and are brand elements in their own right.

### 3.2 Versions

| Version | When to use |
|---|---|
| Full color on white or light backgrounds | Default |
| Full color on navy | Footers, dark sections (use the reversed-ready art; do not place the full-color logo on busy photos) |
| One-color navy | Print match sheets, black-and-white printing, stamps |
| One-color white | Over photography or on navy and red fields |

### 3.3 Clear space and minimum size

- **Clear space:** keep a margin around the logo equal to the height of the letter "M" in the wordmark on every side.
- **Minimum size, full lockup:** 120 px wide on screen, 30 mm in print. Below this, use the **wordmark only**.
- **Minimum size, wordmark only:** 80 px wide on screen, 20 mm in print. Below this, use the **ball icon**.
- "by Margal" and "EST. 2026" are too small to read under the minimum lockup size; the simplified versions drop them.

### 3.4 Logo don'ts

- Do not stretch, rotate, recolor, outline, add glows or extra drop shadows, or change the italic angle.
- Do not place the full-color logo on a busy photo or on a red background.
- Do not retype the wordmark in a different font to "recreate" it.
- Do not use low-resolution photos of the painted wall as the logo.

### 3.5 Temporary placeholder (until official files arrive)

- Header: the text "Martila's" in the display italic face (Section 5) with a small solid red circle (the ball) before it. Mark clearly in code comments and the decision log as **PLACEHOLDER LOGO**.
- Favicon and avatar: solid red circle with a few navy dots, simplified. Replace as soon as real files exist.

---

## 4. Color

### Website theme update — December 13, 2026

The owner's revised web direction uses soft khaki in light mode and deep espresso in dark mode. These theme roles supersede the original website surface and text assignments below; physical brand colors and court identities remain unchanged. Values are defined centrally in `src/app/globals.css`, with semantic tokens consumed by components.

| Website role | Light | Dark |
|---|---|---|
| Page / `paper-50` | `#E5E1D5` | `#191613` |
| Cards / `surface` | `#EEEADF` | `#241F1B` |
| Headings / `navy-900` | `#302F2C` | `#ECDFCE` |
| Body / `ink-900` | `#373633` | `#DED1C2` |
| Secondary text / `slate-600` | `#5F5C54` | `#BCAE9D` |
| Borders / `concrete-200` | `#C4C0B2` | `#786859` |
| Editorial emphasis / `editorial-accent` | `#645D51` | `#D6B68B` |
| Links and MARTA / `blue-700` | `#466276` | `#A9BED0` |
| NILA labels / `court-red` | `#90504D` | `#E7ACA0` |
| Workspace button / text | `#504C45` / `#F0ECDF` | `#C3A179` / `#241A12` |

Use neutral page backgrounds, restrained accents, and distinct heading/body/secondary text roles. The landing page may use subtle static khaki or espresso gradients behind content, alongside the mouse glow; photography stays free of overlays. Use muted amber `#CBA36D` for the primary CTA with fixed dark text `#0B1220`, and keep logo red and brand navy fixed. Error text uses `error-600`; court labels use `court-red`, which adapts for readable dark mode. No blue background washes or bright white panels. Normal text pairs target WCAG AA 4.5:1 in both themes.

Guidance: [Color Expert](https://github.com/meodai/skill.color-expert) and [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). The palette follows the owner's described khaki direction; an exact Prime reference URL was not supplied.

### 4.1 Sampling method

Colors were sampled from the provided images: flat graphics (Facebook cover and logo) for brand colors, and photos for court surfaces. Photos carry a **warm lighting cast**, so photo-sampled values are marked and should be confirmed against the original logo file or a physical paint code.

### 4.2 Core palette

| Token | Hex | Source / status | Role |
|---|---|---|---|
| `navy-900` | `#021B4E` | Facebook cover wordmark (flat graphic) | Primary brand color: headlines, wordmark, secondary buttons, footer, active tab indicators |
| `blue-700` | `#0E427A` | Logo ring and ball holes (photo) | Secondary blue: links, ring graphics, **MARTA** accent & paddle |
| `blue-500` | `#3C65A1` | Court surface (photo, lit) | Court illustrations, charts, large fills |
| `red-600` | `#C10213` | Facebook cover "S" (flat graphic) | Brand red: ball, highlights, **NILA** accent & paddle, key emphasis |
| `red-400` | `#D75950` | Court kitchen zone (photo, lit) | Court illustrations, soft red fills |
| `white` | `#FFFFFF` | Letter fill, court lines | Surfaces, text on dark |
| `paper-50` | `#F6F4EF` | **DERIVED** warm off-white | Default public page background (editorial feel) |
| `ink-900` | `#0B1220` | **DERIVED** near-black navy | Body text on light backgrounds, text on `rally-400` CTAs |
| `slate-600` | `#5B6475` | **DERIVED** | Secondary text |
| `wall-500` | `#8F8F8C` | **ESTIMATE** neutral gray of the wall paint | Decorative neutrals only (never text) |
| `concrete-200` | `#D9D8D3` | **DERIVED** from the court surround | Borders, dividers, disabled fills |
| `rally-400` | `#F28C28` | **DERIVED** from the orange BOOK NOW button in the promo reel (adjusted to separate from brand red and pass contrast with dark text) | The single primary call-to-action color (used in both light and dark views) |

### 4.3 Usage proportions & theme rules

- **Default public palette:** Light editorial (`paper-50` and `white` surfaces, `navy-900` and `ink-900` text) is the primary public experience. About 60% paper and white, 25% navy, 10% blue and red accents combined, 5% orange (call-to-action only).
- **Orange restriction:** `rally-400` appears at most once per screen section and always uses dark (`ink-900` / `navy-900`) text—never white text.
- **Dark / Night surfaces:** If dark mode or a dark editorial section is rendered, anchor it in `navy-900` (`#021B4E`) / `ink-900` (`#0B1220`) and **keep `rally-400` (`#F28C28`) with dark text as the primary CTA**—never substitute generic bright blue buttons or full-width red banners.

### 4.4 Court identity colors (UI decision)

| Court | UI accent | Why |
|---|---|---|
| **MARTA** | `blue-700` (`#0E427A`) | Cool, calm half of the name |
| **NILA** | `red-600` (`#C10213`) | Warm, energetic half of the name |
| **Both courts** | Navy with both accents (two paddles / two small dots) | Combined |

Always pair the color with the **court name text**; never rely on color alone.

### 4.5 Booking status colors (week view & hub)

| Status | Treatment | Text label |
|---|---|---|
| Available | White fill, `navy-900` border | "Available" |
| Held | Soft orange tint (`rally-400` at low opacity), `ink-900` text | "Held" |
| Booked | Solid `navy-900`, white text | "Booked" |
| Past / unavailable | `concrete-200` fill, `slate-600` text | "Unavailable" |

### 4.6 System feedback colors (DERIVED, confirm during design review)

Success: deep green (`#14532D`) with a pale green background (`#F0FDF4`). Warning: `rally-400` family with `ink-900` text. Error: `red-600` with white or on a pale red background (`#FEF2F2`). Info: `blue-700`. Every pair must meet Section 12 contrast rules.

---

## 5. Typography

### 5.1 Families (all available on Google Fonts; load via `next/font/google`)

| Role | Family | Weights and styles | Used for |
|---|---|---|---|
| **Display (editorial)** | **Fraunces** | Regular and **Italic**, variable | Hero H1 (with max one italic accent word) and upright section headings |
| **Sports accent** | **Barlow Condensed** | Bold and ExtraBold, **Italic** | Court names (MARTA, NILA), numerals (01, 02, 03), tags, scoreboard-style numbers, match numbers |
| **Body and UI** | **Inter** | 400, 500, 600 | Paragraphs, forms, tables, hub navigation, admin |

**Fallback stacks:** a system serif for display, a system condensed or sans for accent, and a system UI sans for body. Fonts must not cause layout shift.

### 5.2 Type scale (fluid on marketing pages)

| Style | Size (desktop / mobile) | Line height | Notes |
|---|---|---|---|
| Display XL | 96 / 44 px | 1.0 | Hero H1 only; Fraunces; tight tracking |
| Display L | 64 / 36 px | 1.05 | Section headlines (upright Fraunces) |
| Heading | 36 / 26 px | 1.15 | Subsections |
| Subheading | 22 / 19 px | 1.3 | Card titles |
| Body L | 20 / 18 px | 1.6 | Intro paragraphs |
| Body | 16 px | 1.6 | Default text |
| Small | 14 px | 1.5 | Helper text, captions |
| Label | 12 to 13 px | 1.3 | Uppercase, +0.08em tracking, Barlow Condensed |

### 5.3 Typographic rules

- **Single italic accent word in Hero H1 only:** Place one italic accent word in the Hero headline (e.g., *"Play. Rally. Connect."*). Keep all subsequent section headings (*"Two distinct courts"*, *"How booking works"*, *"Visit the venue"*) in **upright regular Fraunces** so the italic emphasis does not become repetitive.
- Sentence case for headlines and buttons. Uppercase is reserved for court names (MARTA, NILA), small labels, and numerals.
- Maximum line length 65 to 75 characters for body copy.
- Numerals for steps and sections use the accent face in italic: `01`, `02`, `03`. Use `tabular-nums` on timers and pricing tables.
- Never use more than three families on a page.

---

## 6. Imagery

### 6.1 What the existing photos show (use as direction)

- Symmetrical, wide court shots with the net in the foreground and a wall wordmark centered behind.
- Night shots: cool white spotlights, dark steel trusses, blue court glowing.
- Daytime social shots: people mid-game, relaxed posture, covered roof and steel trusses overhead, umbrellas and tables in the background.
- Details: scoreboard, ball machine, mesh fencing, the red pickleball mural.

### 6.2 Direction & anti-slop photo rules

- **Zero gradient fades or text/badge overlays on photos.** Never place dark bottom gradients, floating pills, or duplicated court-name badges directly over photography. Let level, clean photos speak for themselves.
- **Avoid duplicate court-name repetition:** In the MARTA and NILA feature cards, prefer wide court-action or full-court perspective shots (saving the cropped painted wall-wordmark photos for the venue strip) so "MARTA" and "NILA" aren't repeated twice in the same card.
- Real people playing and laughing beat empty courts. Aim for at least half of hero and feature images to include people (with their consent).
- **Color-correct the warm cast** in existing photos so court blues stay true and walls look neutral gray.
- Crop to straight, level lines; keep verticals vertical.
- Every image has meaningful alt text describing what is shown (e.g., `"Two players rallying at the net on MARTA covered court"`).
- Never use generic stock photos (especially tennis or padel).

### 6.3 Graphic motifs & the Two-Paddle feature

- **Two-Paddle interactive motif:** Two minimal, flat vector pickleball paddles (`1.75px` rounded stroke geometry matching Lucide icons—left paddle in `blue-700` `#0E427A` for MARTA, right paddle in `red-600` `#C10213` for NILA, with subtle ball-hole dots). No 3D gradients, glows, or drop shadows. Used as the interactive court selector/visualizer on both `/` and `/hub`.
- **Ball dots & Net hatch:** Repeating circular pickleball holes or diagonal net lines from the logo ring, used sparingly as dividers or confirmation card textures in `concrete-200`.
- **Offset shadow lettering** (white fill, blue outline, red offset shadow): signature effect, **only for the court names MARTA and NILA** and one large numeral per page. Never use it for headings or buttons.

---

## 7. Layout, multi-page architecture & UI principles

- **Multi-page separation (Editorial Landing vs. Interactive Hub):**
  - `/` (**Editorial Landing Page**): High-impact, concise marketing page. Large type, generous whitespace, numbered sections (`01`, `02`, `03`), quiet single-line facts row (no big-number SaaS stat bars), Two-Paddle court showcase, venue photo strip, concise 3-step summary, and direct entry into `/hub`.
  - `/hub` (**Player Booking Hub / Dashboard**): Dedicated, app-like player workspace (no login required) with persistent sidebar/bottom navigation across **Schedule & Calendar**, **Courts & Rates**, **Find My Booking**, and **Policies & Visit**.
  - `/admin` (**Owner Workspace**): Dense, flat, high-clarity operations tables and bracket tools.
- **Corner radius:** 12 px for cards and panels, 8 px for inputs and buttons, full round only for avatars and the ball icon.
- **Elevation:** nearly flat. One soft shadow level for floating panels (dialogs, slide-over booking drawers, chatbot window).
- **Borders:** 1 px `concrete-200` by default, `navy-900` for selected and available-slot outlines.
- **Spacing:** 8 px base grid. Marketing section padding 96 px desktop, 56 px mobile.
- **Grid:** 12 columns desktop, 4 columns mobile, 24 px gutters (16 px mobile).
- **Focus ring:** 2 px `blue-700` with a 2 px offset on every interactive element.

### 7.1 Buttons

| Type | Look | Use |
|---|---|---|
| Primary CTA | `rally-400` fill, **`ink-900` or `navy-900` text** (white text fails contrast on orange), 8 px radius, medium weight | "Book a court", "Pay downpayment". One per section. |
| Secondary | `navy-900` fill, white text | Supporting actions |
| Outline | 1 px `navy-900` border, `navy-900` text | Tertiary actions, "View details" |
| Text link | `navy-900` with underline on hover and focus | Inline navigation |
| Destructive (admin) | `red-600` fill, white text | Cancel booking; always with a confirmation step |

### 7.2 Other components

- **Court tags:** small pill with the court name in Barlow Condensed italic; MARTA (`blue-700`), NILA (`red-600`), with text always present.
- **Week grid:** square-ish cells, 44 px minimum tap target, state shown by fill plus text (Section 4.5).
- **Chat widget:** `navy-900` header with the ball icon, white message area, user messages in blue-tinted bubble, assistant messages in white with a `concrete-200` border; `rally-400` reserved for the booking link button.
- **Cards:** white on `paper-50`, 1 px `concrete-200` border, 12 px radius, no shadow by default.
- **Footer:** `navy-900` background, white text, `red-600` top accent rule, tagline in Barlow Condensed italic.

---

## 8. Voice and tone

### 8.1 Personality in words

Friendly, clear, upbeat, and practical. We sound like a helpful court host, not a corporation and not a hype account.

| We are | We are not |
|---|---|
| Welcoming and plain-spoken | Stiff or legalistic |
| Energetic, in short sentences | Shouty, all caps, or emoji-heavy |
| Clear about rules, including no refunds | Vague or apologetic about policy |
| Local and relatable | Forcing slang or jokes |

### 8.2 Language rules

- Match the customer's language: English, Tagalog, or Taglish.
- In Tagalog and Taglish, use "po" and "opo" with customers for politeness.
- Keep sentences short. Lead with the action.
- Use "you" and "your" in English. Do not use "we" for system messages.
- Emoji: at most one, and only in chatbot replies when the customer uses them first. Never in policies or errors.
- Currency format: `₱1,500` (no decimals unless needed).
- Time format: `2:00 PM to 4:00 PM`, with the date written as `Sat, Mar 14`.

### 8.3 Microcopy library

**Calls to action:** Book a court · Pick this slot · Pay downpayment · View booking · Ask a question

**Status labels:** Available, Held, Booked, Unavailable.

**Booking flow**
- Week view title: `"Pick your time"`
- Court choice: `"MARTA"`, `"NILA"`, `"Both courts"`
- Review heading: `"Review your booking"`
- Policy acknowledgement checkbox (required): `"I understand that downpayments are non-refundable."`
- Confirmation: `"You're in! Your booking is confirmed."` plus the reference code.
- Hold timer: `"Pay within five minutes of acceptance, or before the session starts if sooner. If time runs out, the slot opens again after any payment in progress is resolved."` (`holdMinutes: 5` in venue config)
- Payment instructions: After acceptance, show PayMongo hosted checkout for the account's enabled card, e-wallet and QR Ph methods. Confirm only from a verified provider payment. Notifications stay in the booking pages; no SMS/email is sent.
- Competing requests: Keep other requests pending during the accepted customer's hold. After verified payment, remove overlapping requests from the active queue and retain their closed status in history. On expiry, allow the admin to accept another pending request.
- Hold expired: `"This slot was released because payment wasn't completed. Pick a time to try again."`
- Slot taken: `"That slot was just booked. Here are the open times."`

**Policy statement (use everywhere, same wording):**
`"Downpayments are non-refundable. Please double-check your date, time, and court before paying."`

**Errors**
- `"That phone number doesn't look right. Use a number like 0917 123 4567."`
- `"Payment didn't go through. Your slot is released. You can try again."`

**Chatbot**
- Greeting (English): `"Hi! I can help with rates, schedules, and booking. What would you like to know?"`
- Greeting (Tagalog): `"Hello po! Pwede ko pong tulungan kayo sa rates, schedule, at booking. Ano po ang maitutulong ko?"`
- Greeting (Taglish): `"Hi po! Pwede kitang tulungan sa rates, schedule, at booking. Ano'ng gusto mong malaman?"`
- Unknown answer: `"I don't have that information yet. Please contact us here: [contact placeholder]."`
- Booking handoff: `"You can reserve a slot here: [booking page link]."`
- Rates not set yet: `"Rates are being finalized. Please check back soon or contact us: [contact placeholder]."`

### 8.4 Words and phrases

Prefer: court, slot, booking, game, rally, play, covered court, bring your paddle (if rentals are not offered), see you on the court.
Avoid: "indoor", "unfortunately" as an opener, "kindly", "please be advised", "simply", "just", exclamation marks in policies and errors.

---

## 9. Print: tournament match sheet

- A4 landscape, one page, whole bracket.
- White background; **one-color navy logo** in the header; red used only for section rules and the court tag so the sheet still reads in black and white.
- Court tags printed as text: **MARTA** and **NILA**, with the accent face; add an outline or filled marker so they differ without color.
- Match numbers in Barlow Condensed italic; names in Inter; blank score boxes with 1 pt borders.
- Footer: `"Martila's Pickleball Court by Margal • Play • Rally • Connect"` in small type.
- Minimum printed text size 7 pt on the densest bracket; warn the admin if scaling goes below it.

---

## 10. Social and external presence

- Facebook avatar: ball icon on white, circle crop.
- Cover: wordmark graphic with "by Margal". Keep an uncluttered safe area for the profile photo overlay.
- Post templates: `paper-50` background, big `navy-900` headline, one `red-600` accent word, ball dot pattern accent, `rally-400` button graphic reading `"Book now"`.

---

## 11. Design tokens summary (for the Tailwind theme)

Define once; reference by name.

| Group | Tokens |
|---|---|
| Colors | `navy-900`, `blue-700`, `blue-500`, `red-600`, `red-400`, `white`, `paper-50`, `ink-900`, `slate-600`, `wall-500`, `concrete-200`, `rally-400`, plus status and feedback tokens |
| Fonts | `font-display` (Fraunces), `font-accent` (Barlow Condensed), `font-body` (Inter) |
| Radii | `radius-card` 12 px, `radius-control` 8 px, `radius-full` |
| Spacing | 8 px scale; marketing section padding 96 / 56 px |
| Breakpoints | 375 (design), 768, 1024, 1440 |
| Motion | durations 0.15–0.25 s (UI), 0.2–0.3 s (dialogs/sheets), 0.7–0.8 s (scroll reveal); ease-out only |
| Focus | 2 px `blue-700`, 2 px offset |

---

## 12. Accessibility and contrast

Computed contrast ratios for key pairs (WCAG 2.x; 4.5:1 required for body text, 3:1 for large text and UI components):

| Foreground on background | Ratio | Verdict |
|---|---|---|
| `navy-900` on `white` | 16.5:1 | Pass |
| `navy-900` on `paper-50` | 15.1:1 | Pass |
| `ink-900` on `paper-50` | 17.0:1 | Pass |
| `slate-600` on `paper-50` | 5.4:1 | Pass (body OK) |
| `red-600` on `white` | 6.4:1 | Pass |
| `red-600` on `paper-50` | 5.8:1 | Pass |
| `white` on `red-600` | 6.4:1 | Pass |
| `white` on `navy-900` | 16.5:1 | Pass |
| `white` on `blue-700` | 10.1:1 | Pass |
| `blue-500` on `white` | 5.9:1 | Pass |
| `ink-900` on `rally-400` | 7.6:1 | Pass |
| `white` on `rally-400` | ~2.5:1 | **Fail: never use white text on orange** |
| `wall-500` on `white` | 3.2:1 | Decorative or large UI only, **never body text** |

Rules:
- Status and court identity are never conveyed by color alone.
- All interactive elements have visible focus and keyboard access.
- Respect `prefers-reduced-motion`.

---

## 13. Quick reference (cheat sheet)

- **Colors:** navy `#021B4E`, blue `#0E427A`, red `#C10213`, orange CTA `#F28C28` (dark text), paper `#F6F4EF`, ink `#0B1220`.
- **Fonts:** Fraunces (Hero H1 + one italic word; upright elsewhere), Barlow Condensed Italic (MARTA, NILA, numerals), Inter (everything else).
- **Courts:** MARTA = blue, NILA = red, always labeled in text, paired with the Two-Paddle toggle.
- **Shape:** 12 px cards, 8 px controls, flat, calm, clean photos (zero gradient overlays).
- **Voice:** friendly, short, clear, "po" in Tagalog, never shy about the no-refund rule.
- **Tagline:** Play • Rally • Connect.
- **CTA:** one orange button per section, dark text (`#0B1220` / `#021B4E`).
- **Motion split:** Lenis + GSAP = Landing Page (`/`) scroll and reveals only; Animate UI (Motion) = component interactions across `/` and `/hub`. One owner per element.
- **Never:** redraw the logo, white text on orange, say "indoor", add photo gradient overlays, or use offset-shadow lettering on anything except MARTA, NILA, and one big numeral.

---

## 14. Open items to confirm

1. Official logo files (SVG preferred, transparent background) in full color, one-color, and reversed versions.
2. Whether a designer or sign-maker holds exact paint or print color codes (replace the sampled hex values if so).
3. Confirm the orange call-to-action shade (`rally-400` `#F28C28`).
4. Confirm the fonts used in the painted wordmark, if known; otherwise keep the Section 5 pairing.
5. Written consent from people shown in photos before using them on the website and social posts.
6. Final contact details and domain for the voice microcopy placeholders.
7. Confirm Taglish and Tagalog microcopy with a native speaker from the business.

---

## 15. Component and motion system (Animate UI + Lenis/GSAP)

Full execution rules live in `ANIMATION_COMMAND.md`. Summary of brand rules:

### 15.1 Division of labor (avoids two animation systems fighting)

| Layer | Tool | Owns |
|---|---|---|
| Page scroll | **Lenis** | Smooth scrolling on `/` (Editorial Landing Page) **only**. Disabled inside `/hub` and `/admin`. |
| Scroll-triggered reveals | **GSAP + ScrollTrigger** | Headline and paragraph fade-and-slide (`24px`, `0.7–0.8s` ease-out) on `/` only. |
| Component interactions | **Animate UI (`imskyleen/animate-ui` / Motion)** | Hover, press, open and close, Two-Paddle court toggle, sliding tab indicators, accordions, dialogs/sheets, animated Lucide icons (`1.75px` stroke), bracket swap animations |

**Rule: one owner per element.** Never animate the same element with both GSAP and Motion.

### 15.2 Brand mapping: which components to use

| Brand need | Component direction | Brand rule |
|---|---|---|
| Two-Paddle Court Switcher | Custom Motion SVG + Toggle | Left `blue-700` paddle (MARTA) & right `red-600` paddle (NILA), `1.75px` flat geometry; tilts/highlights active court (`200ms` ease-out) |
| Primary and secondary buttons | Animated button primitive | Press feedback only: `scale: 0.97` (`150ms` ease-out). No bounce, no wobble. |
| Hub sidebar & court filter tabs | Animated tabs with sliding indicator | Shared `layoutId` pill in `navy-900`; labels stay readable at all times |
| FAQ | Animated accordion | Smooth height change, chevron rotates (`200ms` ease-out), no overshoot |
| Booking slide-over sheet, checkout dialog, admin confirmations | Animated sheet / dialog | Fade and slight rise (`200–250ms` ease-out); overlay in `navy-900/40` |
| Chat widget open and close | Animated popover / sheet | Same tempo as dialogs |
| Navigation links | Sliding text on hover | Subtle (`180ms` ease-out); one pattern across `/` |
| Icons | Animated Lucide icons | One icon family site-wide, rounded line style at `1.75px` stroke, `navy-900` or `slate-600`; animate on hover or state change only |
| Tournament bracket swaps | Layout animation on swapped matches | `200ms` ease-out so the admin sees what moved; instant when reduced motion is on |
| Booking confirmed | One-time check-mark draw | `400ms` ease-out; the only celebratory moment—no confetti |
| Backgrounds | Avoid by default | If used, only subtle ball-dot or net-hatch patterns in `paper-50` and `concrete-200` |

### 15.3 Tempo, easing, and reduced motion

- **Tempo:** set one global tempo through Animate UI's provider (`150–250ms` UI, `200–300ms` dialogs/sheets).
- **Easing:** ease-out or well-damped springs only. Zero bouncy or elastic springs.
- **Reduced motion:** honor `prefers-reduced-motion` everywhere—disable Lenis, disable GSAP reveals, and enable reduced-motion mode in Animate UI's global provider.
- **Admin area:** minimal motion (dialog fades, tab indicator, bracket match swap). No scroll reveals or hover text slides.
- **Performance:** animate only `transform` and `opacity`; keep all animation code in `'use client'` components; protect the `/` LCP budget (under 2.5 s).

---

*End of brand book.*
