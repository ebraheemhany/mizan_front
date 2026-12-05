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
- **Headline** (Rakkas 400, clamp(30px, 3.4vw, 44px), 1.4, balanced): every landing section h2. The CTA h2 goes to clamp(30px, 3.6vw, 46px) in white.
- **Headline, plate** (Rakkas 400, clamp(24px, 2.4vw, 34px), 1.45, white): the hero h1 and auth panel plate titles. Kept to two lines in the hero.
- **Title** (Rakkas 400, 24px / 26px at sm, snug): ledger row names, step titles, hanging shop-sign words (28px). Shop feature titles under each window switch to Cairo 800 at 18–20px.
- **Painted line** (Cairo 800, max(15px, 2.4svh)): the one-line list painted under the hero name.
- **Body** (Cairo 400, 15px / 32px line): running text; max 46–62ch. **Body lead** (18px / 36px) for the section intro next to a headline. Paragraph text is balanced or pretty-wrapped.
- **Label** (Cairo 700, 12px / 24px): plate notes, table headers (bold, muted), hints, step badges.
- **Price** (Cairo 900, 56px, tabular, LTR digits): letter-board prices, digits roll in.
- **App title** (Cairo 800, 24px / 30px at sm): dashboard page titles. The dashboard never uses Rakkas or Ruqaa; its numbers are Cairo 800 tabular.

### Named Rules
**The Sign-Painter Rule.** Rakkas is for shopfront headings and painted words only: h1/h2/h3, plate titles, sign words, the logo word. Never body, buttons, inputs or the dashboard. A Kufi heading face was tried and rejected; do not reintroduce it.

**The Correction-Only Rule.** Aref Ruqaa appears only as the hand-painted word over a struck-out word (the credit sign). It is not a second display face.

**The Plain Words Rule.** Headlines are literal statements of what Mizan does, in simple MSA. The type is expressive so the sentence does not have to be.

## Layout

- **Containers:** sections sit in a 1152px column (max-w-6xl) with 16px gutters (24px from 640px). The header runs to 1440px, the feature street to 1280px.
- **Rhythm:** sections pad 96px vertically (128px from 640px). Headline to content is 56–80px. Within a section, the headline sits at inline-start and the short intro paragraph aligns to its baseline at inline-end on large screens.
- **Hero (two columns on the shutter):** a full-bleed stage, viewport height minus the 76px header (min 600px). From 1024px wide: the painted name, yellow swash and painted line sit centred in the reading-start half (right in Arabic), and a landscape enamel plate (max 576px, 40vw) sits centred in the other half; both are vertically centred on the same middle line. Below 1024px they stack: painted block on top, plate above the 30px rail with 16px side insets. The plate holds a Rakkas h1 (22–29px) and a 14px paragraph, both start-aligned across the full inner width, then one row with the yellow button and the note beside it (wrapping under it on phones). The 3D paint sizes itself to the room it has (it measures the plate).
- **Hero scroll:** with motion, the section is 2.55 stage heights tall, the stage is sticky under the header, and the shutter opens over the first 68% of that scroll; the rest lets the shop interior (dashboard preview) be seen.
- **Feature street:** from 1024px with motion, the street pins and scrolling walks sideways through six shops (400 / 440 / 372px widths repeating, 76px apart; direction follows the locale). Below 1024px or with reduced motion: a single column, then a 2-column grid from 640px.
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

### Shop Sign Board (header / navigation)
The header is the shop's own cobalt sign: sticky, 76px, cobalt with a top-light gradient, a white inner rule inset 6px × 26px at 8px radius, and a rivet at each end. Logo plate (light variant) plus the name in Rakkas 28–32px. Nav links in Cairo 600 14px plate-mint, white on hover, white focus ring. Language menu as a translucent white chip with a yellow icon. One yellow sign button for the way in. Below 1280px a menu button opens a light side sheet (plaster/white world, cobalt buttons).

### Zinc Shutter and Painted Lettering (signature)
A real 3D shutter (three.js, lazy-loaded) that rolls up around its coil as the visitor scrolls, with the name and line painted on the slats and bending over the coil; the enamel plate leans back and fades as it reaches the coil. A padlock on the rail unlocks on the first scroll; a small "scroll down" hint fades out. Fallback: a CSS slat gradient with the same painting (worn-paint mask) that slides up instead of rolling; the two crossfade in 0.5s. Inside: night-blue wall, warm lamp light, the dashboard preview tilting up into place, a counter edge, and a yellow "open" tag that swings once. The auth side panels reuse the flat CSS shutter with the painted name and swash.

### Letter-Board Price Boards
Three boards, kept as three for clarity, each hung from a hook and wire: plan name, rolling price in 56px Cairo 900 with the period, description, then features with yellow `+` markers above a faint divider. Each line of white letters is tilted a fraction of a degree (−0.6° to 0.5°) as if placed by hand. The featured board sits 24px higher, carries a yellow "popular" tag rotated 3°, and gets the sign button; the others get the enamel button.

### Hanging Signs and the Street
Each feature is a shop: an iron bracket, a sign on two chains (cycling cobalt, yellow, white enamel), a shop front with zinc box or striped awning, a lit window playing a one-time product scene, glass reflection, sill, and a title plus description below in Cairo. Signs swing with scroll velocity on a damped spring (max ±11°). The street ends on the black-and-white curb.

### Credit Sign
A white enamel sign hung from a steel bar on chains, swaying gently (7s, ±0.7°). When it scrolls in, a deep-cobalt stroke strikes the red word and the correction is painted over it in Aref Ruqaa, wiping in reading direction. Below it, a ruled ledger (line-strong rows) compares the notebook with Mizan, Mizan's column marked by small cobalt check discs.

### House-Number Steps
Oval cobalt plates with Rakkas numerals in the locale's digits (Arabic-Indic in Arabic), title and short text centred beneath from 768px.

### Evening CTA
Night gradient with a warm glow, the shop's white light box (logo plus name in cobalt) that flickers on in steps, a white Rakkas headline, mint subline, the sign button, and the shop front below with its shutter coming halfway down, ending on the curb.

### FAQ
A ruled accordion (line-strong top and row borders), questions Cairo 700 16–18px with a cobalt chevron, answers body text to 62ch. The heading column is sticky on large screens.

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
- **Do** keep the hero in two columns on the 3D shutter from 1024px (painted name with swash and line in the reading-start half, plate in the other, same vertical centre), stacked below that, with the plate landscape (max 576px): full-width start-aligned headline and paragraph, button and note on one row.
- **Do** keep the header as the shop's cobalt sign board with its inner rule and end rivets.
- **Do** give every enamel plate its inner rule, rivets and the enamel shadow; pick cobalt, white or yellow finish.
- **Do** keep pricing as three letter boards side by side, featured one raised with the yellow tag.
- **Do** label demo names and amounts in product scenes as illustrative.
- **Do** colour paid and accepted money success green in every badge, scene and summary.
- **Do** render every page statically complete; motion only enhances it after load.
- **Do** make reduced motion fully static at the final state: shutter as a band above the interior, street as a list, signs still, prices at their value, credit sign already corrected, light box on, nothing hidden.
- **Do** use logical properties so RTL and LTR both work without extra rules.

### Don't:
- **Don't** use metaphors, wordplay or slogans in copy; the visual world carries the character.
- **Don't** reintroduce a Kufi heading face or put Rakkas in the dashboard, body text, buttons or inputs.
- **Don't** add chipped-enamel decoration to other plates. The hero plate alone is aged (component/landing/PlateWear.tsx + .enamel--aged): one outer corner chipped to dark steel with a rust edge and a hairline crack along the top border, a rust bloom round one bottom rivet, duller gloss. Wear never crosses the text.
- **Don't** invent testimonials, customer logos, usage numbers or press.
- **Don't** bring zinc, enamel, felt, paint or night scenes into the dashboard; it inherits tokens only.
- **Don't** use brand cobalt for paid status, or red paint for errors.
- **Don't** use sign yellow for reading backgrounds, body text or anything that is not a way in or a hung tag.
- **Don't** float a dashboard mock or a feature-card grid on the shopfront; the dashboard appears inside the opened shop, and features are shops on the street.
- **Don't** add motion outside the grammar (roll, swing, count) and its supporting wipes and rises, and never move anything that reduced motion asks to keep still.
- **Don't** make anything depend on client-only rendering to exist; no dynamic rendering for marketing or auth pages.
