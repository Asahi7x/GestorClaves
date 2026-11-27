---
name: GestorClaves
description: Personal password manager drawn as security paper; each password's strength is a guilloché rosette.
colors:
  paper: "#e9eee6"
  surface: "#ffffff"
  hairline: "#cfd9d1"
  hairline-soft: "#e6ece6"
  ink: "#1c1f24"
  ink-soft: "#4a544d"
  muted-glyph: "#7a857d"
  intaglio: "#0f3b3a"
  intaglio-hi: "#17504e"
  intaglio-line: "#4f8a80"
  rail-rule: "#2c6660"
  plate-microtext: "#8fb5ab"
  rail-border: "#3d7a72"
  on-intaglio: "#e4efea"
  on-intaglio-soft: "#a9c7bf"
  active: "#dbe9e4"
  burgundy: "#b23a48"
  burgundy-ink: "#8f2533"
  burgundy-tint: "#f7e6e8"
  gold: "#c9a227"
  gold-ink: "#6f5708"
  gold-tint: "#f6efd5"
  steel: "#3d6b8c"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  brand:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  small:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
  data:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontFeature: "\"tnum\""
  microtext:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontSize: "7px"
    lineHeight: 1
    letterSpacing: "0.24em"
rounded:
  kbd: "4px"
  sm: "6px"
  control: "8px"
  surface: "10px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "7": "28px"
  "8": "32px"
  "12": "48px"
components:
  button-primary:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.intaglio-hi}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-copy:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.intaglio}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "40px"
    width: "112px"
  button-copy-done:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.surface}"
  button-mini:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "48px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.surface}"
  tag-critical:
    backgroundColor: "{colors.burgundy-tint}"
    textColor: "{colors.burgundy-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  tag-old:
    backgroundColor: "{colors.gold-tint}"
    textColor: "{colors.gold-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  nav-item:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.on-intaglio}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  nav-item-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.intaglio}"
  work-surface:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
    padding: "24px 32px"
  row-open:
    backgroundColor: "{colors.active}"
---

# Design System: GestorClaves

## Overview

**Creative North Star: "Papel de seguridad"**

GestorClaves is drawn as security printing: the cool green-grey stock of a banknote or a passport page, an intaglio-green plate, and a guilloché rosette that stands in for every password's strength. More entropy draws more lobes, strands and bands. The vault's health is one large rosette that closes as a seal only when every credential is healthy. While problems remain, every strand leaves an open sector at the top, so the seal stays visibly unclosed. This replaces the category default (dark sidebar, list, detail panel, and a green/amber/red strength bar).

The world is calm and dense, built for getting one credential out in seconds. White work surfaces sit on the paper ground behind a single 1px hairline. The dark intaglio plate holds the brand, navigation, and lock: the rail on desktop, the top and bottom bars on phone, and the left half of the unlock screen. Ornament is limited to two printing devices, the rosette and the microtext rule. Everything else is plain, legible, and tabular.

Atkinson Hyperlegible carries the whole interface. Its Mono cut is kept for secrets and figures, so passwords, counts, scores and bits always read as data.

**Key Characteristics:**
- Cool security-paper ground (never cream) with white hairlined work surfaces.
- Intaglio green is both the plate color and the single action color.
- Burgundy means a critical problem (reused or weak) and gold means old. Neither is decoration.
- One shared rosette geometry at every size, from a 28px meter to a 360px unlock seal.
- Flat surfaces. Depth comes from paper versus surface versus plate, not shadows.
- Desktop and phone are equal: the rail becomes a top bar plus a bottom nav.

## Colors

A restrained security-print palette: green-grey paper, one deep intaglio green, and two warning inks used only when they mean something.

### Primary
- **Intaglio Green** (intaglio): the plate color of the rail, phone bars and unlock panel. It is also the only action color: primary buttons, the Copiar outline, selected chips, focus borders on fields, link text, text selection, and the caret. **Intaglio Green Lifted** (intaglio-hi) is its hover state. **Plate Line Green** (intaglio-line) colors healthy rosette strands when they are drawn on the plate.

### Secondary
- **Security Burgundy** (burgundy): critical problems (reused or weak passwords). It colors rosette strands and invalid-field borders. Text in this role uses **Burgundy Ink** (burgundy-ink) on **Burgundy Tint** (burgundy-tint).
- **Seal Gold** (gold): old passwords as rosette strands, and the outer ring of every rosette. It is never used for text; text in this role uses **Gold Ink** (gold-ink) on **Gold Tint** (gold-tint), which is also the demo-notice treatment.

### Tertiary
- **Steel Blue** (steel): the two inner rings at the heart of each rosette, the global focus outline, and digits in a revealed password.

### Neutral
- **Security Paper** (paper): the page ground. It also fills the active nav item on the plate, so the selected tab reads as paper showing through.
- **Work Surface** (surface): white cards, the list, fields, chips and ghost buttons.
- **Hairline** (hairline): 1px borders on surfaces and 1.5px on controls. **Soft Hairline** (hairline-soft) divides rows.
- **Ink** (ink): body text. **Soft Ink** (ink-soft): secondary text, column heads, icons at rest. **Muted Glyph** (muted-glyph): masked-password dots and the row chevron, which are glyphs and never sentences.
- **On-plate text** (on-intaglio, on-intaglio-soft): primary and secondary text on intaglio. **Rail Rule** (rail-rule) and **Rail Border** (rail-border) are the plate's divider and outline greens. **Plate Microtext** (plate-microtext) is the pale green of the microtext rule on the plate, light enough to read as a printed line rather than a dark smudge.
- **Open Row** (active): reserved for the one credential row expanded in place.

### Named Rules
**The Meaning-Only Ink Rule.** Burgundy and gold appear only where a password has a problem: strands, tags, filter counts, issue pills. A screen with a healthy vault shows neither, apart from the gold rosette ring.

**The One Active Color Rule.** Open Row (active) is used for the expanded credential row and nothing else.

**The Status-Never-By-Color-Alone Rule.** Every tone is paired with a word: a tag, a chip label, or a legend key. The health seal also carries problems in its shape, as the open sector at its top, so color is never the only signal.

## Typography

**Body Font:** Atkinson Hyperlegible Next (self-hosted variable 200 to 800, with system-ui)
**Data Font:** Atkinson Hyperlegible Mono (self-hosted variable 200 to 800, with ui-monospace)

**Character:** One hyperlegible family set heavy for headings and plain for reading, with its Mono cut keeping secrets and figures unambiguous (0/O, 1/l/I).

### Hierarchy
- **Display** (800, 2rem, 1.15, -0.02em): the unlock heading only. It drops to 1.625rem on phone.
- **Headline** (800, 1.625rem, 1.2, -0.015em): the health sentence ("Salud de la bóveda: 74 de 100"). It drops to 1.0625rem on phone.
- **Brand** (800, 1.375rem, -0.01em): the wordmark on the plate, set at 1.125rem in the phone top bar.
- **Title** (800, 1.25rem): inline sheet titles such as "Nueva credencial".
- **Body** (400, 1rem, 1.5): default text. The health verdict uses 1.0625rem.
- **Label** (600, 0.9375rem): form labels, buttons, chips and nav items.
- **Small** (400, 0.875rem): usernames, ages, errors and notes.
- **Caption** (400 or 600, 0.8125rem): column heads, detail terms and tags.
- **Data** (Mono, tabular-nums): passwords, counts, scores, bits and the countdown. Revealed passwords use 1.0625rem with 0.06em tracking. Password fields track at 0.04em.
- **Microtext** (Mono, 7px, 0.24em, uppercase): a repeated "GESTORCLAVES · BÓVEDA PERSONAL" line used as a printed rule.

### Named Rules
**The Mono Is Data Rule.** Atkinson Hyperlegible Mono is used only for secrets and figures, never for labels or prose.

**The Microtext Is Ornament Rule.** Microtext is an aria-hidden, user-select-none rule in Plate Microtext green on the plate. It never carries information. Readable text never goes below 0.75rem.

## Layout

Desktop is a two-column shell: a sticky 248px intaglio rail (brand, microtext rule, nav, and the auto-lock countdown with "Bloquear ahora" pinned to the bottom) beside a main column capped at 1240px with 28px 36px 48px padding and a 20px vertical gap. The main column stacks a toolbar (search up to 560px, primary action pushed right), the health band (rosette beside heading, verdict, legend and filter chips), and the credential list.

The list is a grid table: a 38px rosette mark, service plus username, masked password, state, a right-aligned 112px age column, an 18px chevron, and a fixed Copiar button at the end of every row. The column heads share the rows' exact track list, so each heading sits over its values. Rows are at least 64px tall. A row expands in place to a two-column definition list. It never opens a side panel.

The unlock screen splits about 1.05 : 1 into the plate (microtext, brand, a 360px rosette, one line of copy, microtext) and a form panel capped at 400px.

Breakpoints: at 1100px the password column drops and the age column narrows to 104px, in heads and rows alike. At 860px the rail becomes a sticky top bar plus a fixed four-tab bottom nav (both honor safe-area insets), the main padding becomes 16px with 104px reserved at the bottom, the column heads hide, and the health band turns compact: an 88px rosette beside the heading, the verdict below, the legend hidden, and the filter chips in a single horizontally scrolling row. At 700px rows stack service over state, Copiar grows to 48px tall and keeps its visible label, and forms go to one column with full-width, column-reverse actions.

Spacing runs on 4px steps, mostly 4, 8, 12, 16, 20, 24, 28, 32 and 48.

## Elevation & Depth

The system is flat, and depth is tonal: paper ground, white surfaces with a hairline, and the dark intaglio plate. There is a single soft shadow, used only on the inline "Nueva credencial" sheet so it reads as having just been laid on top of the list.

### Shadow Vocabulary
- **Laid sheet** (`box-shadow: 0 8px 24px -12px rgb(15 59 58 / 0.22)`): the inline creation form only.
- **Field focus halo** (`box-shadow: 0 0 0 3px rgb(15 59 58 / 0.16)` with an intaglio border): a focus treatment, not elevation.

### Named Rules
**The Flat Paper Rule.** Surfaces rest flat behind a 1px hairline. A shadow is allowed only for something newly placed over the list, and it is always soft and intaglio-tinted, never a hard offset.

## Shapes

Corners are gently softened and stepped by role: 10px for work surfaces (health band, list, sheet), 8px for controls (buttons, fields, nav items, Copiar), 6px for mini buttons and the reveal toggle, 4px for the keyboard hint, and full pills for chips, tags, issue pills and the "Pronto" badge. Surfaces take a 1px border and controls a 1.5px border.

The signature silhouette is circular: the rosette's gold outer ring (r 97 in a 200-unit box), woven strands, and two steel inner rings (r 13 and r 9). Icons are an authored 24px set with a 1.6 stroke and round caps and joins.

## Components

### Buttons
Quiet and firm: solid intaglio for the one main action, white with a hairline for the rest.
- **Shape:** control radius (8px), 1.5px border, minimum height 44px (48px for full-width form submits and the toolbar action).
- **Primary:** Intaglio Green with white label text, weight 600, 0 18px padding, 8px gap to an 18px icon. Hover lifts to intaglio-hi. Disabled is #7d9590.
- **Ghost:** a white surface with a hairline border. Hover turns the border intaglio.
- **Press:** scale 0.97 over 120ms. Color transitions run 160ms on the shared ease-out.
- **On-plate:** "Bloquear" is transparent with a Rail Border outline and fills intaglio-hi on hover.
- **Link:** intaglio text with a 1px underline offset 3px, thickening to 2px on hover.

### Copiar (signature action)
The fastest path in the product. Every row ends in an outlined Copiar button: a 1.5px intaglio border and intaglio text on white, 112px minimum width, 40px tall (48px on phone). Hover fills intaglio. On success it stays filled, swaps its icon to a check, and reads "Copiada". A polite live region announces the copy. Inside an open row, **mini** buttons (32px tall, 6px radius, hairline border) copy the username and reveal the password.

### Chips
- **Style:** a white pill with a 1.5px hairline border, 40px tall, a label-weight name, and a Mono count. The count is burgundy-ink for reused or weak and gold-ink for old.
- **State:** a toggle group using aria-pressed. Selected chips fill intaglio with a white label and on-intaglio count. Hover turns the border intaglio.

### Tags
Status pills in rows and the detail view: caption size, weight 600, burgundy-ink on burgundy-tint for critical problems and gold-ink on gold-tint for old passwords. A Mono "+N" follows when a row has more than one problem. Healthy rows carry no pill: the Estado column marks problems only, so a pill always means something needs attention. The age beside it is written out in full words ("hace 3 días", "hace 2 meses", "hace 1 año").

### Cards / Containers
- **Corner Style:** surface radius (10px).
- **Background:** Work Surface on Security Paper.
- **Shadow Strategy:** none, apart from the laid sheet (see Elevation & Depth).
- **Border:** 1px hairline. Rows divide with Soft Hairline.
- **Internal Padding:** 24px 32px for the health band, 20px 24px 24px for the sheet, and 12px 20px for rows.

### Inputs / Fields
- **Style:** 48px tall, white, a 1.5px hairline border, 8px radius, 0 14px padding. Placeholder text is #5f6a62. Hover darkens the border to #b4c2b8.
- **Focus:** the border turns intaglio with a 3px intaglio halo at 16%.
- **Error:** a burgundy border and aria-invalid, with a Small burgundy-ink message linked through aria-describedby.
- **Secrets:** use Mono, track 0.04em, and carry a 44px eye toggle inside the right edge. The new-credential password field shows a live 28px rosette meter.

### Navigation
- **Rail (desktop):** 44px items with an 18 to 20px icon and a label in on-intaglio. The active item is a paper-filled tab with intaglio text at weight 600 and a Mono count. Unbuilt modules sit in on-intaglio-soft with a "Pronto" outline pill.
- **Phone:** a sticky intaglio top bar (brand plus Bloquear) and a fixed four-tab intaglio bottom bar with 52px tabs at 0.75rem. The active tab is paper-filled. Unbuilt tabs stay at full opacity in on-intaglio-soft and carry a visible "Pronto" label under their name, never a faded state. Focus outlines on the plate switch to on-intaglio.

### Guilloché Rosette (signature component)
A single SVG component that draws strength as woven strands. Its geometry is fixed and shared everywhere: a 200-unit box, up to three bands (radius 72, 45 and 24 with amplitudes 17, 10 and 5), a gold outer ring and two steel inner rings. One strand is drawn per entry, colored by tone: ok (intaglio, or intaglio-line on the plate), critico (burgundy), antiguo (gold). Strokes are non-scaling, so line weight stays the same at every size.
- **Scale:** `rosetteFor(score)` maps a 0 to 100 strength onto 1 to 5 strands, 3 to 8 lobes, and one band for small marks (28px meter, 40px row mark).
- **Health seal:** 196px (88px on phone) with three bands and the **broken** mode. In broken mode every strand leaves out an angular sector centred at the top, sized max(0.5 rad, problems / strands × 1.1π), and is drawn as an open path, so an unhealthy vault reads as an open seal that closes only when every credential is healthy. Strands are always solid. It carries an accessible label ("Roseta de salud: N de 100").
- **Unlock seal:** 360px with three bands and nine lobes at 55% opacity on the plate. On submit it switches to **draw** mode: strands trace themselves over 1100ms with a stagger by band and strand. Under reduced motion it renders complete.
- Rosettes are decorative (aria-hidden) unless given a label.

## Do's and Don'ts

### Do:
- **Do** draw every strength or health indicator with the shared rosette geometry and `rosetteFor()`, never a bar or a percentage ring.
- **Do** end every credential row with a visible Copiar button (at least 40px tall, 48px on phone) that confirms in place and announces through a live region.
- **Do** set passwords, counts, scores and timers in Atkinson Hyperlegible Mono with tabular figures.
- **Do** pair every burgundy or gold signal with a Spanish word (tag, chip label or legend key).
- **Do** keep touch targets at 44px or more and keep the steel 2px focus outline (on-intaglio on the plate).
- **Do** expand detail in place inside the row, tinted Open Row.
- **Do** keep healthy rows free of status pills, and write ages in full words.
- **Do** use the shared ease-out `cubic-bezier(0.16, 1, 0.3, 1)`: 160ms for state, 120ms for press, 240 to 280ms for reveals. Collapse all of it under reduced motion.

### Don't:
- **Don't** use a green/amber/red strength bar or any traffic-light meter.
- **Don't** dash rosette strands. Problems show as the seal's open sector, never as a broken line style.
- **Don't** warm the ground toward cream or beige. The paper stays a cool green-grey (#e9eee6).
- **Don't** use burgundy or gold decoratively, or set gold (#c9a227) as text.
- **Don't** put information in microtext, or shrink readable text below 0.75rem.
- **Don't** mark unavailable navigation with opacity. Use on-intaglio-soft plus a visible "Pronto" label.
- **Don't** add hard offset shadows, or shadows on resting surfaces.
- **Don't** open a credential in a side panel or modal when it can expand in place.
- **Don't** use icon fonts or glyph characters as icons. Extend the authored 24px, 1.6-stroke set.
