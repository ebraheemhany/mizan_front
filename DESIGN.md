---
name: Mizan / ميزان
description: Arabic-first accounting for Egyptian small businesses. The marketing site is a shopfront; the dashboard is a clean workbench.
colors:
  brand: "#1e46a0"
  brand-deep: "#17388a"
  brand-dark: "#0f2560"
  brand-soft: "#e9effb"
  brand-mint: "#c7d5f2"
  sign: "#f2b826"
  paint: "#c62a1f"
  enamel-white: "#f7f9fc"
  zinc: "#b9c1ca"
  steel: "#131b2e"
  night: "#0b1328"
  felt: "#16171b"
  felt-letter: "#f3f4f6"
  canvas: "#f2f4f7"
  surface: "#ffffff"
  line: "#dfe4ec"
  line-strong: "#c6cfdc"
  ink: "#0e1830"
  ink-2: "#2f3b55"
  body: "#44506a"
  muted: "#5f6983"
  success: "#177a48"
  success-soft: "#e4f3ea"
  success-deep: "#10603a"
  danger: "#b42318"
  danger-soft: "#fdecea"
  info: "#0b6e99"
  info-soft: "#e3f2f8"
  neutral-soft: "#eceff4"
typography:
  display-paint:
    fontFamily: "Rakkas, Cairo, serif"
    fontSize: "min(19svh, 34vw)"
    fontWeight: 400
    lineHeight: 1.1
  headline:
    fontFamily: "Rakkas, Cairo, serif"
    fontSize: "clamp(30px, 3.4vw, 44px)"
    fontWeight: 400
    lineHeight: 1.4
  headline-plate:
    fontFamily: "Rakkas, Cairo, serif"
    fontSize: "clamp(24px, 2.4vw, 34px)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "Rakkas, Cairo, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.375
  paint-line:
    fontFamily: "Cairo, sans-serif"
    fontSize: "max(15px, 2.4svh)"
    fontWeight: 800
  script:
    fontFamily: "Aref Ruqaa, Cairo, serif"
    fontSize: "0.72em"
    fontWeight: 700
    lineHeight: 1
  body:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "32px"
  body-lead:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "36px"
  label:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: "24px"
  price:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "\"tnum\" 1"
  app-title:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.33
rounded:
  field: "8px"
  board-rule: "8px"
  plate-rule: "10px"
  lightbox: "10px"
  btn: "12px"
  btn-lg: "14px"
  icon: "14px"
  plate: "16px"
  card: "18px"
  oval: "50%"
  pill: "9999px"
spacing:
  plate-inset: "8px"
  gutter: "16px"
  gutter-sm: "24px"
  block: "56px"
  header-h: "76px"
  section: "96px"
  section-lg: "128px"
components:
  button-sign:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    rounded: "{rounded.btn}"
    padding: "14px 24px"
  button-sign-hover:
    backgroundColor: "#f7c642"
  button-enamel:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.btn}"
    padding: "14px 20px"
  button-enamel-hover:
    backgroundColor: "#2552b5"
  enamel-plate:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.plate}"
    padding: "28px 24px 24px"
  enamel-plate-white:
    backgroundColor: "{colors.enamel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
  enamel-plate-sign:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
  letterboard:
    backgroundColor: "{colors.felt}"
    textColor: "{colors.felt-letter}"
    padding: "24px 28px 28px"
  shop-board:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    height: "{spacing.header-h}"
  house-plate:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.oval}"
    width: "116px"
    height: "84px"
  app-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  app-button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "#ffffff"
    rounded: "{rounded.btn}"
    height: "44px"
  app-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "40px"
  app-badge-paid:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success-deep}"
    rounded: "{rounded.pill}"
---

# Design System: Mizan / ميزان

## Overview

**Creative North Star: "The Shopfront"**

Mizan opens the owner's day the way they open the shop: the galvanised roll-up shutter winds up and the books are ready inside. The marketing site and the sign-in/sign-up panels are built from the materials of an Egyptian shop street: zinc shutter slats, porcelain-enamel street plates with a white inner rule and rivets, a sign-yellow enamel button, red paint, a black felt letter board for prices, a black-and-white painted curb, a plaster wall and the street at night. Every object is something the owner already walks past; nothing is a floating SaaS card.

There are two registers and they must stay separate. **Shopfront (Persuade)** is the landing page plus the auth side panels: material, tactile, scroll-driven. **Dashboard (Operate)** inherits only the tokens (the cobalt family, success green, canvas/ink/line, Cairo/Inter) and none of the shopfront materials: flat white cards on a cool plaster canvas, 1px lines, dense and quiet, built for an owner working on a phone between customers.

Copy in both registers is plain and literal, simple Modern Standard Arabic (English mirrors it). The world carries the character; the words never do. No metaphors, no wordplay, no invented testimonials, logos or numbers. Demo names and amounts in product scenes are labelled illustrative. Pages stay statically rendered: every moving part is progressive enhancement over a complete static page.

**Motion grammar.** Three verbs only: the shutter rolls, hanging things swing, numbers roll like a shop counter. Plus quiet supporting moves: headings wipe in reading direction, cards rise and settle, the evening light box flickers on. One easing family, `settle` (cubic-bezier(0.16, 1, 0.3, 1)), for arrivals. Reduced motion means everything static, at its final state, and fully readable.

**Key Characteristics:**
- Street-sign cobalt as identity; sign yellow as the way in; green only for money that came in.
- Rakkas sign-painter headings on the shopfront; Cairo (Arabic) / Inter (English) for everything read.
- Depth from physical materials (enamel bevel, brushed steel, felt grooves), never from generic card shadows.
- Logical (inline-start/end) layout everywhere; RTL is the default direction.
- Scroll is the storyteller on the shopfront; the dashboard animates only page and tab entry.

## Colors

A cobalt-enamel street palette on cool plaster, with one warm signal (sign yellow) and one money colour (green).

### Primary
- **Street-Sign Cobalt** (brand): the enamel plate, the header sign board, the logo plate, the secondary button, links and focus in the dashboard. It is identity and action, never a status.
- **Deep Cobalt** (brand-deep): hover/pressed for cobalt buttons in the dashboard, the struck-through stroke and the painted correction on the credit sign, active text on soft-cobalt rows.
- **Night Cobalt** (brand-dark): the darkest cobalt for text or fills that must sit on cobalt.
- **Cobalt Wash** (brand-soft): selected rows, active menu items, dialog header bars, chips in the dashboard.
- **Plate Mint** (brand-mint): body text and nav links sitting on cobalt or night (hero plate paragraph, auth plates, header links at rest). Contrast on cobalt is about 5.8:1.

### Secondary
- **Sign Yellow** (sign): the primary sign-up / open-dashboard button, the painted swash under the hero name, the small hanging tags ("open", "popular"), the `+` markers on price boards, text selection. It marks the way in; it is never a reading background or body text.

### Tertiary
- **Red Paint** (paint): the word that gets struck out on the credit sign, and goods in the CTA window. Hand-painted accents only, never an error colour (that is danger).

### Neutral
- **Plaster** (canvas): page background everywhere; a cool light grey, not cream.
- **White** (surface): dashboard cards, dialogs, inputs, invoice paper in scenes.
- **Enamel White** (enamel-white): the white enamel plate finish and the light logo plate.
- **Hairline** (line) and **Ruled Line** (line-strong): dividers, card borders, ruled ledger rows on the landing (line-strong), input borders.
- **Ink** (ink), **Ink 2** (ink-2), **Body** (body), **Muted** (muted): headings, strong text, running text, hints/labels, in that order of weight.
- **Galvanised Zinc** (zinc): small text on the shutter rail and in the footer.
- **Steel** (steel): footer ground and the iron bar a sign hangs from.
- **Night** (night): inside the shop (hero interior) and the evening CTA.
- **Felt** (felt) and **Felt Letter** (felt-letter): the letter board and its white plastic letters.

### Status (dashboard and scenes)
- **Paid Green** (success / success-soft / success-deep): paid, accepted, money in. Badges use the soft fill with the deep text.
- **Danger** (danger / danger-soft): overdue, failed, destructive actions.
- **Info** (info / info-soft) and **Neutral wash** (neutral-soft): informational and draft/neutral states.

### Named Rules
**The Paid Is Green Rule.** Money that came in (paid, accepted) is always success green, never brand cobalt, so it reads at a glance. Cobalt never signals a status.

**The Two Registers Rule.** Zinc, enamel finishes, felt, night and paint are shopfront materials. The dashboard uses canvas, surface, line, ink, the cobalt family and the status colours, nothing else.

**The Landing Palette Rule.** The marketing pages (wrapped in `.landing`, globals.css) use their own tokens: `--blue-900` #0B1530 (dark grounds, header glass, night), `--blue-600` #1E40AF (primary), `--yellow-400` #F5B70A (CTA and highlights), `--paper` #F7F5F0 (a warm page instead of cold white), `--ink` #0F172A (text) and `--muted` #475569 (secondary text, AA on paper). Inside `.landing` the Tailwind colours (ink, body, muted, brand, sign, night, canvas, line) are remapped to them; the dashboard keeps the cool plaster palette. Dark grounds carry a 3% noise (`.lp-noise`); every interactive element gets a yellow focus ring between two dark rings.

**The Way-In Rule.** Sign yellow is spent on the action that brings a visitor in (create account, or open the dashboard when signed in) and on small hung tags. If yellow appears on something that is not a way in or a hung tag, it is wrong.

### Dark mode (dashboard and account pages)

The workbench at night: the same tokens, redefined in `globals.css` for `html[data-theme='dark']`. The ground is the street's **Night** (#0b1328) and cards are **Steel** (#131b2e), so dark mode comes from the shopfront's own night, not a neutral grey. Lines #222c44 / #323e5a; ink #e9eef8, ink-2 #c7d0e2, body #a9b4c9, muted #8a96ad (5.2:1 or more on every surface). Cobalt fills #3563d0 (white text 5.5:1), hover #4170dc; washes darken (brand-soft #172548, success-soft #102a1f, danger-soft #361a18, info-soft #0e2a3a, neutral-soft #1b2438) and their text lightens. Amber warnings flip: 50–300 become warm dark fills, 600–900 light text; 400–500 stay as dots and bars.

- **Choice:** Light, Dark or Match device (the default), kept in localStorage `mizan-theme`. An inline script in the root layout's `<head>` (`lib/theme.ts`) sets `data-theme` before the first paint, so every page stays static and nothing flashes. The switch (`component/ThemeMenu.tsx`) sits in the dashboard top bar, the phone header and the account pages.
- **Where it applies:** the dashboard, sign-in/sign-up and the small account pages, the desktop sign-in, and the customer's invoice and quote links. Never on the marketing pages: any page whose `.landing` wrapper is a child of `body` stays light, whatever the choice. Printing is always light (the dark palette and `dark:` sit inside `@media screen`).
- **Light islands:** `.theme-light` puts the light tokens back for a shopfront material inside a dark page (the sign-in/sign-up shutter panel). Uploaded company logos sit on a small white plate in dark mode so dark logos stay visible.

**The Text-Colour Split Rule.** A colour used both as a fill under white text and as text on a surface (brand, brand-deep, brand-mint, success, info, danger) has a `--text-color-*` twin: `text-brand` reads the light twin in dark mode, `bg-brand` keeps the fill. New tokens used both ways need the same pair.

## Typography

**Display Font:** Rakkas (with Cairo, serif), shopfront only, loaded without preload
**Body Font:** Cairo for Arabic; Inter then Cairo for English (so Arabic names still render)
**Script Font:** Aref Ruqaa (with Cairo, serif), hand-painted corrections only

**Character:** Rakkas is a sign painter's brush letter, heavy and warm, used the way a shop paints its name. Cairo is plain, wide and very legible in Arabic at small sizes, so everything that is read in sentences is Cairo.

### Hierarchy
- **Display, painted** (Rakkas 400, min(19svh, 34vw), 1.1): the shop name painted on the hero shutter (and at clamp(96px, 9vw, 136px) on the auth shutter). Cobalt paint with a worn mask.
- **Headline** (Rakkas 400, clamp(1.75rem, 3.5vw, 2.75rem), 1.4, balanced; `.lp-h2`): every landing section h2, the hero interior h2 and the CTA h2 (white on night).
- **Hero headline** (Rakkas 400, clamp(2.5rem, 6vw, 4.5rem) capped at 8.4svh, 1.32; `.hero-title`): the biggest thing on the first screen, sign-painted straight onto the shutter (no plate): one line per half of the sentence (it breaks at its comma), the first half white, the second ("no accounting experience needed") sign yellow, both with a hard painted shadow (0.045em down and to the side). In English the sentence flows as one (the yellow half carries on mid-line) at clamp(2.25rem, 4.4vw, 3.6rem), line-height 1.14, since Latin letters run wider. Auth panel plate titles keep Rakkas at clamp(24px, 2.4vw, 34px).
- **Title** (Cairo 700–800, 18–20px): ledger row names, step titles, plan names, shop feature titles. Rakkas stays only on hanging sign words (28px), plates and the logo word.
- **Painted line** (Cairo 800, max(15px, 2.4svh)): the one-line list painted under the hero name.
- **Body** (Cairo 400, 15px / 32px line): running text; max 46–62ch. **Body lead** (18px / 36px) for the section intro next to a headline. Paragraph text is balanced or pretty-wrapped.
- **Label** (Cairo 700, 12px / 24px): plate notes, table headers (bold, muted), hints, step badges.
- **Price** (Cairo 800, 3rem, tabular; `.price-num`): a plain number on the price card with "ج.م / شهريًا" beside it at 14px. No rolling digits (they clipped).
- **App title** (Cairo 800, 24px / 30px at sm): dashboard page titles. The dashboard never uses Rakkas or Ruqaa; its numbers are Cairo 800 tabular.

### Named Rules
**The Sign-Painter Rule.** Rakkas is for the big moments only: the hero h1, section h2s, sign words, plates and the logo word. Every h3, table row, plan name and step title is Cairo 700/800. Never body, buttons, inputs or the dashboard. A Kufi heading face was tried and rejected; do not reintroduce it.

**The Western Digits Rule.** Every number on the landing is 0-9 with `font-variant-numeric: tabular-nums` (`.landing` sets it), in Arabic too: step numbers, prices, dashboard figures.

**The Correction-Only Rule.** Aref Ruqaa appears only as the hand-painted word over a struck-out word (the credit sign). It is not a second display face.

**The Plain Words Rule.** Headlines are literal statements of what Mizan does, in simple MSA. The type is expressive so the sentence does not have to be.

## Layout

- **Containers:** sections sit in a 1152px column (max-w-6xl) with 16px gutters (24px from 640px). The header runs to 1440px, the feature street to 1280px.
- **Rhythm:** every section pads `--section-y` = clamp(64px, 10vw, 128px) top and bottom (`.lp-section`); two sections in a row on the same paper share one padding (`.lp-section + .lp-section` has no top padding). Headline to content is 40–64px. Paragraphs are Cairo 15px (16px from 768px), line-height 1.8, `--muted`.
- **Hero:** the glass header floats over a dark shutter box (`.hero-hood`); below it a full-bleed dark matte shutter (viewport height minus the 76px header, min 600px). The headline, swash and lead are painted on the shutter itself; the buttons and the note sit under them (`.hero-actions`). In 3D the painter (shutter-gl `copy`) measures every laid-out line of the page's own headline and lead (their fonts, starts and baselines) and paints the same lines in the same spots on the slats, so they roll up and bend over the coil letter by letter like the name; the page's text stays in place, invisible (`[data-gl] .hero-painted`), for readers, search and selection, and only the buttons and note lean back and fade at the coil. Without 3D or with reduced motion the HTML text is shown with a paint look: a mask lined up with the real slats (`--rib-h` / `--rib-y` from the shutter's geometry) dims it in every joint and groove, worn edges (`paint-worn`) and a brush wobble (SVG filters `#paint-wobble`). From 1024px the reading start (right in Arabic) carries the shop's painted emblem: the scale mark (as LogoMark) on a cobalt plate, the name under it in sign-painter lettering (cobalt with a white keyline and a hard shadow, word about 12% of the width, set out toward the edge so a wide gap of roughly 200px or more separates it from the headline), the yellow swash and the services line, about as tall as the headline block; the copy sits vertically centred at the reading end, out at the header's edge (80rem column) (max 50% / 640px, 42% / 580px in English; the emblem keeps to its own column, its word and line shrinking to fit, and every painted line is held to the width the page gave it), as wide as its longest headline line (the lead wraps to it, `contain: inline-size`). In 3D the paint carries a soft glow map so the white reads white and the cobalt stays bright on the dark zinc; the hero's wear is lighter than elsewhere. Below 1024px the copy sits above the rail and the name takes whatever room is left above it (none on short phones).
- **Hero scroll:** with motion, the section is the header plus 2.4 shutter heights tall, the stage is sticky at the top, and the shutter rolls up over the first 75% of that scroll; the rest shows the shop interior (dashboard preview, vertically centred, no counter strip). "See the dashboard" scrolls to the open shop.
- **Feature street:** from 1024px with motion the street pins under the header and scrolling the page walks you along it sideways (data-pinned); on short screens the shops scale down to fit the height (never below 0.6). Below 1024px or with reduced motion it is a swipe carousel (`scroll-snap-type: x mandatory`): shops 85% of the screen on phones (the next one peeks in), 360px from 640px. Both have a progress bar and ends that fade out (mask) only where more shops wait; the first shop aligns to the 72rem column and direction follows the locale. The section uses `overflow: clip`, never hidden (hidden stops the stage sticking).
- **Breakpoints:** 640px (gutters, street grid), 768px (hero plate placement, 3-column steps), 1024px (two-column sections, pinned street, 3 price boards in a row), 1280px (full header nav; below it a side sheet).
- **Direction:** logical properties throughout (inline-start/end, start/end offsets); wipes, the street walk and swing direction all flip with `dir`.
- **Dashboard:** dense, card-based, page header with title at inline-start and actions wrapping beneath on phones.

## Elevation & Depth

The shopfront is lit like an object: enamel has a top highlight, a bottom bevel and a long soft drop; steel is a vertical metallic gradient; felt is grooved and inset. The dashboard is flat: 1px borders on plaster, with a shadow only on things that float above the page (dialogs, menus).

### Shadow Vocabulary
- **Enamel plate** (`inset 0 1.5px 0 rgb(255 255 255/.3), inset 0 -2px 0 rgb(0 0 0/.22), 0 1px 1px rgb(8 16 40/.2), 0 22px 36px -18px rgb(8 16 40/.6)`): every enamel plate, sign and tag.
- **Sign button** (`inset 0 1.5px 0 rgb(255 255 255/.5), 0 10px 18px -10px rgb(8 16 40/.75)`), pressed to a shallow 4px drop on `:active`.
- **Header board** (`inset 0 -1px 0 rgb(0 0 0/.25), 0 8px 16px -8px rgb(8 16 40/.6)`).
- **Letter board** (`inset 0 2px 6px rgb(0 0 0/.6), 0 26px 44px -24px rgb(8 16 40/.75)`).
- **Float** (`0 20px 40px -20px rgb(8 16 40/.45)`): dashboard dialogs and popovers only.
- **Light box glow** (two dark frame rings plus a warm 46px and 120px glow): the evening CTA light box only.

### Named Rules
**The Material Depth Rule.** On the shopfront, depth must be explainable by the material (enamel bevel, steel, felt, glass reflection). No generic drop-shadowed cards.

**The Flat Workbench Rule.** Dashboard cards are flat with a 1px hairline. Shadow appears only on floating layers.

## Shapes

- **Enamel plates:** 16px corners with an inner rule inset 8px at 10px radius (tight plates: inset 5px, 1.5px stroke, 7px radius). The rule is white on cobalt, cobalt on white enamel, ink on yellow. A diagonal sky sheen cut sharply at a third of the plate sits under the content.
- **Rivets:** 9px round bolts in each corner of a plate (or at both ends of a strip), steel radial gradient.
- **House-number plates:** ovals (116 × 84px on the landing, 64 × 48px on the sign-up panel) with an oval inner rule and rivets top and bottom.
- **Buttons:** 12px corners.
- **Letter board:** square, framed in a 10px brushed-steel border, hung from a hook by a V of wire.
- **Shop fronts:** near-square (1–3px) windows, a striped awning with scalloped edge or a zinc shutter box, a marble sill.
- **Shutter:** horizontal slats about 44–46px tall with a dark rail at the foot.
- **Dashboard:** 18px cards and dialogs, 12px buttons, 8px fields, 14px icon tiles, full pills for status badges.

**The Inner Rule Rule.** Every enamel plate carries its inner rule following its own corner shape (rectangle or oval). A plate without the rule is a card, not a plate.

## Components

### Buttons
- **Sign button (primary, shopfront):** sign yellow with a soft top highlight and bottom shade gradient, ink text, Cairo 800, 12px corners, 14px × 24px (hero) to 16px × 28px (CTA), 40px tall in the header. Optional trailing arrow pointing to inline-end that nudges 2px on hover. Hover lightens and lifts 1px; active presses 1px down; focus is a 3px ink outline (white on cobalt or night).
- **Enamel button (secondary, shopfront):** cobalt with the same gradient logic, white text; hover brightens; focus is a 2px cobalt outline offset 3px. Used for the non-featured price boards.
- **Header ghost link:** white text, transparent, white 10% wash on hover.
- **Dashboard primary:** flat cobalt, white bold text, 12px corners, 44px tall in dialogs; hover goes to deep cobalt. Cancel is white with a ruled border. The shared shadcn button follows the same cobalt with a 3px ring on focus.

### Enamel Plate (signature)
Three finishes: cobalt (default, white text, mint paragraph), white enamel (ink text, cobalt rule), sign yellow (ink text, ink rule); add the tight variant for small tags. Rivets in the corners. Used for the hero plate, auth panel plates, the street-name plate (with its Latin name under the Arabic, as on Cairo street signs), hanging shop signs, the "open" and "popular" tags, and the house-number ovals.

### Glass Header (navigation)
Sticky and translucent: `rgba(11,21,48,.6)` with a 12px backdrop blur and a hairline bottom border; on pages without the dark hero behind it, it starts darker. After 80px of scroll it shrinks to 64px and darkens, by transform and opacity only (its height in the page never changes, so nothing jumps). Logo plate (light variant) plus the name in Rakkas. From 1024px: three links (features, pricing, FAQ) in Cairo 600 14px, the language chip, a ghost "log in" and the yellow "start free". Below 1024px a menu button opens a light side sheet.

### Zinc Shutter and Painted Lettering (signature)
A real 3D shutter (three.js, lazy-loaded) that rolls up around its coil as the visitor scrolls. In the hero it is the dark variant (`dark: true` in shutter-gl: dark dull zinc, flatter ribs, softer light, dark coil) with the name and line painted at the reading end; the painted headline and lead bend over the coil like the name, and the buttons lean back and fade as they reach it. A padlock on the rail bobs gently, then shakes and unlocks on the first scroll; a small "scroll down" hint fades out. Fallback: `.shutter-css--dark` (dark grey slats with fine horizontal lines) with the same painting, sliding up instead of rolling; the two crossfade in 0.5s. Inside: night-blue wall, warm lamp light, the dashboard preview tilting up into place (count-up figures, bars rising one after another, a ≤4° tilt under the mouse and a soft blue glow behind), and a yellow "open" tag that swings in, then sways gently. The auth side panels and the closing scene keep the light zinc.

### Price Cards
Three clean white cards side by side from 1024px (stacked, max 36rem, below). Each has a head with the plan name (Cairo 800) on a very faint shutter-rib texture, the price (`.price-num`) with its period, the description, features with small blue check discs (15px), and the button inside the card at the bottom. The recommended plan ("احترافي") is the strongest: 2px sign-yellow frame with a soft yellow halo, scale 1.05, a yellow-tinted head and the yellow "most chosen" tag, and the yellow sign button ("اشترك الآن"). Free gets "ابدأ مجانًا" and business "تواصل معنا" (WhatsApp), both cobalt enamel buttons; no plan may look grey or disabled. Signed in, every button reads "إدارة اشتراكك". No monthly/yearly toggle until yearly prices exist.

### Hanging Signs and the Street
Each feature is a shop: an iron bracket, a sign on two chains (cycling cobalt, yellow, white enamel), a shop front with zinc box or striped awning, a lit window playing a one-time product scene when most of it is in view, glass reflection, sill, and a title plus description below in Cairo. Signs trail behind as the street scrolls (damped spring, max ±10°) and drift a little faster than their shop as the page scrolls (parallax 14px vs 6px). On hover the awning drops a little, the sign swings and the window scene rises 6px. The street name plate hangs on the corner wall as the first thing in the street, beside the first shop, level with the middle of the shop windows (240px wide when pinned); the street ends on the black-and-white curb.

### Credit Sign
A white enamel sign hung from a steel bar on chains, swaying gently (7s, ±0.7°). When it scrolls in, a red stroke draws itself across the red word (stroke-dashoffset) and the correction is written over it in Aref Ruqaa, wiping in reading direction. Below it the comparison: "in the notebook" is a ruled notebook page (blue lines, red margin at the reading start) with each entry handwritten in Aref Ruqaa grey and lightly crossed out in pen; "in Mizan" is a clean white card with blue check discs. Row names are Cairo 700. From 768px the page and the card each run behind all rows (subgrid); on phones each row is its own card with before above after.

### House-Number Steps
Oval enamel plates with Rakkas numerals in Western digits, joined by a road (dashed track plus a blue line that draws itself with the scroll, StepsRoad). A plate is pale until the line reaches it, then turns cobalt with a warm glow. From 768px: three columns, a gentle wave between the plates, title (Cairo 700) and text (15px+) centred beneath; on phones the plates run down the start side with a straight line and the text beside them.

### Evening CTA
Night gradient with a warm glow and faint noise, the shop's white light box (logo plus name in cobalt) that flickers on in steps, a white Rakkas headline, light subline, the sign button, and the shop at closing time below: the box files on the shelves lift and show a one-line tooltip on hover or focus, the clock runs, the screen's revenue counts up. The same 3D shutter stays up while the shop is in view and comes all the way down over the last stretch of the page ("your books are safe until morning"), ending on the curb.

### FAQ
A ruled accordion (line-strong borders), questions Cairo 700 16–18px in ink, a round + that turns into × (rotates 45°), answers body text to 62ch opening smoothly (grid-template-rows); a closed answer is inert. From 1024px the heading column is sticky with "another question? message us on WhatsApp" and a WhatsApp button under it.

### Cards / Containers (dashboard)
- **Corner Style:** 18px.
- **Background:** white on plaster.
- **Shadow Strategy:** none at rest (see Flat Workbench Rule); dialogs use Float.
- **Border:** 1px hairline.
- **Internal Padding:** 16px, 20px from 640px. Stat cards: muted 12px label, 24–30px Cairo 800 tabular value, 12px hint, value tinted by tone (ink, cobalt, danger, amber for warning).
- **Dialogs:** 18px popup, a cobalt-wash (or danger-wash) header bar with a white icon tile, body 24px × 20px, footer bar on plaster.

### Inputs / Fields (dashboard)
- **Style:** transparent field, 1px line-strong border, gently rounded (8px); hover tints the border toward cobalt.
- **Focus:** cobalt border plus a soft 2px cobalt ring at 15%.
- **Error / Disabled:** danger border and soft danger ring; disabled at half opacity.

### Status Badges (dashboard)
Full pills, soft fill with deep text: paid/accepted in green, overdue/failed in danger, informational in info, drafts in the neutral wash.

## Do's and Don'ts

### Do:
- **Do** write every line plain and literal in simple Modern Standard Arabic (English mirrors it): say what the product does in concrete terms.
- **Do** set shopfront headings in Rakkas and everything read in sentences in Cairo (Inter for English).
- **Do** keep the hero headline the biggest, clearest thing on the first screen at every size, painted on the dark shutter (rolling over the coil with the slats in 3D), with the painted emblem (mark and name) beside it at the reading start.
- **Do** keep the header a translucent dark glass bar that shrinks and darkens after 80px, with no layout shift.
- **Do** give every enamel plate its inner rule, rivets and the enamel shadow; pick cobalt, white or yellow finish.
- **Do** keep pricing as three clean cards with the recommended one framed in yellow, scaled up and tagged, and every button inside its card.
- **Do** label demo names and amounts in product scenes as illustrative.
- **Do** colour paid and accepted money success green in every badge, scene and summary.
- **Do** render every page statically complete; motion only enhances it after load.
- **Do** make reduced motion fully static at the final state: shutter as a band above the interior, street as a list, signs still, prices at their value, credit sign already corrected, light box on, nothing hidden.
- **Do** use logical properties so RTL and LTR both work without extra rules.

### Don't:
- **Don't** use metaphors, wordplay or slogans in copy; the visual world carries the character.
- **Don't** reintroduce a Kufi heading face or put Rakkas in the dashboard, body text, buttons or inputs.
- **Don't** put the hero headline on a plate or card again (tried and dropped in the 2026-12 redesign: too heavy on the shutter), and don't add chipped or rusted decoration to enamel plates.
- **Don't** invent testimonials, customer logos, usage numbers or press.
- **Don't** bring zinc, enamel, felt, paint or night scenes into the dashboard; it inherits tokens only.
- **Don't** use brand cobalt for paid status, or red paint for errors.
- **Don't** use sign yellow for reading backgrounds, body text or anything that is not a way in or a hung tag.
- **Don't** float a dashboard mock or a feature-card grid on the shopfront; the dashboard appears inside the opened shop, and features are shops on the street.
- **Don't** add motion outside the grammar (roll, swing, count) and its supporting wipes and rises, and never move anything that reduced motion asks to keep still.
- **Don't** make anything depend on client-only rendering to exist; no dynamic rendering for marketing or auth pages.
