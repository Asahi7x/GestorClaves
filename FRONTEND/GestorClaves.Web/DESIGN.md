---
name: GestorClaves
description: Personal password manager drawn as security paper; each password's strength is a guilloché rosette.
colors:
  paper: "#e9eee6"
  surface: "#ffffff"
  hairline: "#cfd9d1"
  hairline-soft: "#e6ece6"
  hairline-hover: "#b4c2b8"
  ink: "#1c1f24"
  ink-soft: "#4a544d"
  placeholder: "#5f6a62"
  muted-glyph: "#7a857d"
  intaglio: "#0f3b3a"
  intaglio-hi: "#17504e"
  intaglio-line: "#4f8a80"
  intaglio-disabled: "#7d9590"
  rail-rule: "#2c6660"
  plate-microtext: "#8fb5ab"
  rail-border: "#3d7a72"
  on-intaglio: "#e4efea"
  on-intaglio-soft: "#a9c7bf"
  active: "#dbe9e4"
  burgundy: "#b23a48"
  burgundy-ink: "#8f2533"
  burgundy-tint: "#f7e6e8"
  burgundy-rule: "#e3b3ba"
  gold: "#c9a227"
  gold-ink: "#6f5708"
  gold-tint: "#f6efd5"
  gold-rule: "#e2cf8a"
  steel: "#3d6b8c"
  ok-ink: "#1f6650"
  ok-tint: "#e1efe8"
  ok-rule: "#b9d6c8"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
  brand:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
  panel-title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
  lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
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
  tab:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
  data:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontFeature: "\"tnum\""
  secret-display:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.06em"
  figure:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 700
    fontFeature: "\"tnum\""
  recovery-code:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontSize: "1.3125rem"
    fontWeight: 600
    letterSpacing: "0.08em"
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
  circle: "50%"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "7": "28px"
  "8": "32px"
  "10": "40px"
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
  button-primary-disabled:
    backgroundColor: "{colors.intaglio-disabled}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-danger-hover:
    backgroundColor: "{colors.burgundy-ink}"
  button-sm:
    typography: "{typography.small}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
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
  text-link:
    textColor: "{colors.intaglio}"
    typography: "{typography.label}"
    padding: "6px 0"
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
  alert:
    backgroundColor: "{colors.burgundy-tint}"
    textColor: "{colors.burgundy-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
  alert-info:
    backgroundColor: "{colors.gold-tint}"
    textColor: "{colors.gold-ink}"
  alert-ok:
    backgroundColor: "{colors.ok-tint}"
    textColor: "{colors.ok-ink}"
  nav-item:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.on-intaglio}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  nav-item-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.intaglio}"
  nav-alert:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "0 7px"
    height: "22px"
  tab:
    backgroundColor: "{colors.intaglio}"
    textColor: "{colors.on-intaglio-soft}"
    typography: "{typography.tab}"
    rounded: "{rounded.control}"
    height: "52px"
  tab-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.intaglio}"
  work-surface:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
    padding: "24px 32px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
    padding: "24px"
  toggle-card:
    backgroundColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "52px"
  recovery-plate:
    backgroundColor: "{colors.gold-tint}"
    textColor: "{colors.ink}"
    typography: "{typography.recovery-code}"
    rounded: "{rounded.surface}"
    padding: "18px 16px"
  row-open:
    backgroundColor: "{colors.active}"
---

# Design System: GestorClaves

## Overview

**Creative North Star: "Papel de seguridad"**

GestorClaves is drawn as security printing: the cool green-grey stock of a banknote or a passport page, an intaglio-green plate, and a guilloché rosette that stands in for every password's strength. More entropy draws more lobes, strands and bands. The vault's health is one large rosette that closes as a seal only when every credential is healthy. While problems remain, every strand leaves an open sector at the top, so the seal stays visibly unclosed. This replaces the category default (dark sidebar, list, detail panel, and a green/amber/red strength bar).

The world is calm and dense, built for getting one credential out in seconds. White work surfaces sit on the paper ground behind a single 1px hairline. The dark intaglio plate holds the brand, navigation, and lock: the rail on desktop, the top and bottom bars on phone, and the plate half of the login, register and recover screens. Ornament is limited to three printing devices: the rosette, the microtext rule, and the gold certificate frame around the recovery code. Everything else is plain, legible, and tabular.

Atkinson Hyperlegible carries the whole interface. Its Mono cut is kept for secrets and figures, so passwords, counts, scores, bits and the recovery code always read as data.

**Key Characteristics:**
- Cool security-paper ground (never cream) with white hairlined work surfaces.
- Intaglio green is both the plate color and the single action color.
- Burgundy means a critical problem (reused or weak), a failed security event, or a destructive action; gold means old, or a notice. Neither is decoration.
- One shared rosette geometry at every size, from a 28px meter to a 360px unlock seal.
- Flat surfaces. Depth comes from paper versus surface versus plate, not shadows.
- Desktop and phone are equal: the rail becomes a top bar plus a five-tab bottom nav.

## Colors

A restrained security-print palette: green-grey paper, one deep intaglio green, two warning inks used only when they mean something, and a quiet confirmation green.

### Primary
- **Intaglio Green** (intaglio): the plate color of the rail, phone bars and auth plate. It is also the only action color: primary buttons, the Copiar outline, selected chips, focus borders on fields, links, the range slider and checkbox accent, step numbers in the guided fix, text selection, and the caret. **Intaglio Green Lifted** (intaglio-hi) is its hover state, on surfaces and on the plate alike. **Plate Line Green** (intaglio-line) colors healthy rosette strands when they are drawn on the plate. **Spent Intaglio** (intaglio-disabled) is a disabled primary button: the same hue drained toward grey, never a faded opacity.

### Secondary
- **Security Burgundy** (burgundy): critical problems (reused or weak passwords). It colors rosette strands, invalid-field borders, the problem-count pill on the Salud nav item, the solid danger button, and the hover border of outlined destructive actions. Text in this role uses **Burgundy Ink** (burgundy-ink) on **Burgundy Tint** (burgundy-tint). **Burgundy Rule** (burgundy-rule) is the 1px border of an error alert, the inline delete confirmation, and the Ajustes danger panel.
- **Seal Gold** (gold): old passwords as rosette strands, the outer ring of every rosette, and the outer border of the recovery-code certificate. It is never used for text; text in this role uses **Gold Ink** (gold-ink) on **Gold Tint** (gold-tint), which is also the notice (alert-info) treatment. **Gold Rule** (gold-rule) is the notice border and the inner frame line of the recovery-code certificate.

### Tertiary
- **Steel Blue** (steel): the two inner rings at the heart of each rosette, the global focus outline, and digits in a revealed password.
- **Confirmation Green** (ok-ink on ok-tint, bordered by ok-rule): a completed action ("Guardado") in an ok alert, and the all-good state on Salud. It is a different, softer green from intaglio so a confirmation never reads as a button.

### Neutral
- **Security Paper** (paper): the page ground. It also fills the active nav item and active bottom tab on the plate, so the selected tab reads as paper showing through, and it backs the round icons in the activity log.
- **Work Surface** (surface): white cards, panels, the list, fields, chips, toggle cards and ghost buttons.
- **Hairline** (hairline): 1px borders on surfaces and 1.5px on controls. **Soft Hairline** (hairline-soft) divides rows and the generator's meter column. **Hairline Hover** (hairline-hover) darkens a field's border on hover.
- **Ink** (ink): body text. **Soft Ink** (ink-soft): secondary text, leads, hints, column heads, icons at rest. **Placeholder** (placeholder): field placeholder text, dark enough to pass contrast. **Muted Glyph** (muted-glyph): masked-password dots and the row chevron, which are glyphs and never sentences.
- **On-plate text** (on-intaglio, on-intaglio-soft): primary and secondary text on intaglio; on-intaglio-soft is also the resting color of inactive bottom tabs. **Rail Rule** (rail-rule) and **Rail Border** (rail-border) are the plate's divider and outline greens. **Plate Microtext** (plate-microtext) is the pale green of the microtext rule on the plate, light enough to read as a printed line rather than a dark smudge.
- **Open Row** (active): an expanded row, either a credential opened in place or a problem opened into its guided fix.

### Named Rules
**The Meaning-Only Ink Rule.** Burgundy and gold appear only where they mean something: a password problem (strands, tags, filter counts, issue pills, the Salud nav pill), a failed security event, a destructive action, or a notice. A screen with a healthy vault and nothing to warn about shows neither, apart from the gold rosette ring.

**The One Active Color Rule.** Open Row (active) is used for an expanded row and nothing else.

**The Status-Never-By-Color-Alone Rule.** Every tone is paired with a word: a tag, a chip label, a legend key, a tally label, or a level name beside the meter. The health seal also carries problems in its shape, as the open sector at its top, so color is never the only signal.

**The Green-Is-Done Rule.** Confirmation Green confirms a finished action or a fully healthy vault. It never grades a password and never sits beside burgundy and gold as a traffic light.

## Typography

**Body Font:** Atkinson Hyperlegible Next (self-hosted variable 200 to 800, with system-ui)
**Data Font:** Atkinson Hyperlegible Mono (self-hosted variable 200 to 800, with ui-monospace)

**Character:** One hyperlegible family set heavy for headings and plain for reading, with its Mono cut keeping secrets and figures unambiguous (0/O, 1/l/I).

### Hierarchy
- **Display** (800, 1.75rem, 1.15, -0.02em): every page title (Bóveda's health sentence, Salud, Generador, Actividad, Ajustes) and the auth heading. It drops to 1.375rem on phone (1.0625rem for the vault health sentence and 1.1875rem for the Salud heading, which sit beside a compact rosette).
- **Headline** (800, 1.5rem): the empty-vault heading; 1.25rem on phone.
- **Brand** (800, 1.375rem, -0.01em): the wordmark on the plate, set at 1.125rem in the phone top bar and 1.25rem in the phone auth band.
- **Title** (800, 1.25rem): sheet titles ("Nueva credencial"), problem-group heads on Salud, the all-good heading.
- **Panel title** (800, 1.125rem): the heading of each settings panel.
- **Lead** (400, 1.0625rem): verdicts under a health heading, state titles (loading, error, empty), the meter level in the generator. The Salud verdict is set one step up at 1.125rem.
- **Body** (400, 1rem, 1.5): default text. Page leads are body in ink-soft, capped at 62ch.
- **Label** (600, 0.9375rem): form labels, buttons, chips, toggle cards, nav items, alerts.
- **Small** (400, 0.875rem): usernames, hints, errors, the strength meter line, timestamps, the auto-lock block, small buttons.
- **Caption** (400 or 600, 0.8125rem): column heads, detail terms, tags, device lines in the activity log, step numbers.
- **Tab** (400, 0.75rem): bottom-bar labels, the keyboard hint, and tags on phone. This is the floor for readable text.
- **Data** (Mono, tabular-nums): passwords, counts, scores, bits and the countdown. Revealed passwords use 1.0625rem with 0.06em tracking; password fields track at 0.04em.
- **Secret display** (Mono, 400, 2rem, 1.3, 0.06em): the generator's output only; 1.375rem on phone.
- **Figure** (Mono, 700, 1.5rem): the Salud tally counts and the generator's length value (1.25rem on phone).
- **Recovery code** (Mono, 600, 1.3125rem, 0.08em): the code in four-character groups, four to a line (two to a line and 1.1875rem under 420px). Typed back in, it uses a two-row Mono textarea at 1.125rem, uppercase, 0.1em tracking.
- **Microtext** (Mono, 7px, 0.24em, uppercase): a repeated "GESTORCLAVES · BÓVEDA PERSONAL" line used as a printed rule.

### Named Rules
**The Mono Is Data Rule.** Atkinson Hyperlegible Mono is used only for secrets and figures, never for labels or prose.

**The Microtext Is Ornament Rule.** Microtext is an aria-hidden, user-select-none rule in Plate Microtext green on the plate. It never carries information. Readable text never goes below 0.75rem.

**The Colored Secret Rule.** A revealed or generated password is set character by character: letters in ink, digits in steel, symbols in burgundy-ink, so a misread is caught before it is typed.

## Layout

The app shell is a two-column grid: a sticky 248px intaglio rail beside a main column capped at 1240px with 28px 36px 48px padding (24px 24px 40px under 1100px). The rail holds the brand, a microtext rule, the five-item nav, and, pinned to the bottom above a Rail Rule divider, the account email (truncated with an ellipsis), the auto-lock countdown and "Bloquear ahora". A skip link ("Saltar al contenido") slides in from the top edge on focus and targets the main column. Pages are a single grid with a 20px gap: a page head (title plus a 62ch lead), then surfaces and panels. Ajustes is capped at 860px, with forms at 460px.

The vault stacks a toolbar (search up to 560px, primary action pushed right), the health band (rosette beside heading, verdict, legend and filter chips), and the credential list. The list is a grid table: a 38px column holding a 40px rosette mark, service plus username, masked password, state, a right-aligned 112px age column, an 18px chevron, and a fixed Copiar button at the end of every row. The column heads share the rows' exact track list. Rows are at least 64px tall and expand in place, never into a side panel. The vault has dedicated states: a drawing 72px rosette while loading, an error panel with a retry, and an empty state with a ghost rosette beside a headline and two actions.

Salud leads with a seal band (a 260px broken rosette beside the title, verdict, a tally of fixes per group, and a legend, with 28px 36px padding and a 40px gap), then one list per problem group, ordered by the most serious issue. Generador is one surface split into the output and a meter column (120px rosette) behind a soft hairline, then an options grid: the length slider beside four character-set toggle cards. Actividad groups events into days under small ink-soft day headings, each day a hairlined list of 36px round-icon rows.

The auth screens split about 1.05 : 1 into the plate (microtext, brand, a 360px rosette, one line of copy, microtext) as a `header` landmark, and a form panel capped at 420px.

Breakpoints: at 1100px the password column drops and the age column narrows to 104px. At 860px the rail becomes a sticky top bar (brand plus Bloquear) and a fixed five-tab bottom nav (both honor safe-area insets), the main padding becomes 16px with 104px reserved at the bottom, column heads hide, and every health band turns compact: a small rosette (88px on Bóveda, 96px on Salud) beside the title, the verdict and tally below, the legend hidden, and the vault's filter chips in a single sideways-scrolling row. The auth plate collapses to a compact band (a 56px mark beside the brand), and the generator stacks with a 64px meter. At 700px rows stack service over state, Copiar grows to 48px and keeps its label, panels pad 16px, two-column forms go to one column, and form actions become full-width and column-reverse.

Spacing runs on 4px steps, mostly 4, 8, 12, 16, 20, 24, 28, 32, 40 and 48, with 14px kept for control and row insets.

## Elevation & Depth

The system is flat, and depth is tonal: paper ground, white surfaces with a hairline, and the dark intaglio plate. There is a single soft shadow, used only on the inline "Nueva credencial" sheet so it reads as having just been laid on top of the list.

### Shadow Vocabulary
- **Laid sheet** (`box-shadow: 0 8px 24px -12px rgb(15 59 58 / 0.22)`): the inline creation form only. In its compact (in-row) form it has no shadow.
- **Field focus halo** (`box-shadow: 0 0 0 3px rgb(15 59 58 / 0.16)` with an intaglio border): a focus treatment, not elevation.
- **Certificate frame** (`box-shadow: inset 0 0 0 4px surface, inset 0 0 0 5px gold-rule` inside a 1px gold border): the double printed rule around the recovery code. It is a border device, not elevation.

### Named Rules
**The Flat Paper Rule.** Surfaces rest flat behind a 1px hairline. A shadow is allowed only for something newly placed over the list, and it is always soft and intaglio-tinted, never a hard offset.

## Shapes

Corners are gently softened and stepped by role: 10px for work surfaces and panels (health and seal bands, the list, the sheet, the generator plate, the recovery certificate), 8px for controls (buttons, fields, toggle cards, alerts, nav items, tabs, Copiar), 6px for mini buttons and the reveal toggle, 4px for the keyboard hint, full pills for chips, tags, counts and the Salud nav pill, and true circles for step numbers and activity icons. Surfaces take a 1px border and controls a 1.5px border.

The signature silhouette is circular: the rosette's gold outer ring (r 97 in a 200-unit box), woven strands, and two steel inner rings (r 13 and r 9). Icons are an authored 24px set with a 1.6 stroke and round caps and joins.

## Components

### Buttons
Quiet and firm: solid intaglio for the one main action, white with a hairline for the rest.
- **Shape:** control radius (8px), 1.5px border, minimum height 44px (48px for full-width form submits and the toolbar action).
- **Primary:** Intaglio Green with white label text, weight 600, 0 18px padding, 8px gap to an 18px icon. Hover lifts to intaglio-hi. Disabled is Spent Intaglio.
- **Ghost:** a white surface with a hairline border. Hover turns the border intaglio.
- **Danger:** solid burgundy with white text, hover burgundy-ink, used only for the final irreversible confirmation. A destructive action that only opens a confirmation is a ghost button with burgundy-ink text whose border turns burgundy on hover.
- **Small:** 36px tall, 0 12px padding, 0.875rem, for actions inside rows and confirmations.
- **Press:** scale 0.97 over 120ms. Color transitions run 160ms on the shared ease-out.
- **On-plate:** "Bloquear" is transparent with a Rail Border outline and fills intaglio-hi on hover.
- **Link:** intaglio text at weight 600 with a 1px underline offset 3px, thickening to 2px on hover.

### Copiar (signature action)
The fastest path in the product. Every row ends in an outlined Copiar button: a 1.5px intaglio border and intaglio text on white, 112px minimum width, 40px tall (48px on phone). Hover fills intaglio. On success it stays filled, swaps its icon to a check, and reads "Copiada". A polite live region in the shell announces the copy. Inside an open row, **mini** buttons (32px tall, 6px radius, hairline border) copy the username and reveal the password, and editing and deleting happen in place: the row turns into the compact sheet, and delete asks inline in a burgundy-ruled confirmation box.

### Chips
- **Style:** a white pill with a 1.5px hairline border, 40px tall, a label-weight name, and a Mono count. The count is burgundy-ink for reused or weak and gold-ink for old.
- **State:** a toggle group using aria-pressed. Selected chips fill intaglio with a white label and on-intaglio count. Hover turns the border intaglio. The same chip filters the activity log.

### Tags
Status pills in rows and the detail view: caption size, weight 600, burgundy-ink on burgundy-tint for critical problems and gold-ink on gold-tint for old passwords. A Mono "+N" follows when a row has more than one problem; on Salud the secondary problems are spelled out as "también …" tags under the reason. Healthy rows carry no pill. Ages are written out in full words ("hace 3 días", "hace 2 meses", "hace 1 año").

### Cards / Containers
- **Corner Style:** surface radius (10px).
- **Background:** Work Surface on Security Paper.
- **Shadow Strategy:** none, apart from the laid sheet (see Elevation & Depth).
- **Border:** 1px hairline; the danger panel in Ajustes swaps it for Burgundy Rule and sets its title in burgundy-ink. Rows divide with Soft Hairline.
- **Internal Padding:** 24px 32px for the health band, 28px 36px for the Salud seal band, 24px for panels (16px on phone), 20px 24px 24px for the sheet, and 12px 20px for rows.

### Alerts
Inline messages with an 18px icon, 0.9375rem text, 12px 14px padding, 8px radius and a 1px rule. Error: burgundy-ink on burgundy-tint with Burgundy Rule, announced with role="alert". Notice: gold-ink on gold-tint with Gold Rule. Confirmation: ok-ink on ok-tint with ok-rule, announced with role="status". The activity log raises a failed-login alert above the list, and the failed event row itself is tinted burgundy.

### Inputs / Fields
- **Style:** 48px tall, white, a 1.5px hairline border, 8px radius, 0 14px padding, Placeholder text. Hover darkens the border to Hairline Hover. Textareas grow from 88px; selects carry a drawn chevron.
- **Focus:** the border turns intaglio with a 3px intaglio halo at 16%.
- **Error:** a burgundy border and aria-invalid, with a Small burgundy-ink message linked through aria-describedby.
- **Secrets:** the shared secret input uses Mono, tracks 0.04em, and carries a 44px eye toggle (aria-pressed, "Mostrar/Ocultar …") inside the right edge.
- **Strength meter:** a 28px rosette beside the level in ink and the bits in Mono, in Small ink-soft. When a minimum applies and is not met, the requirement follows in burgundy-ink.
- **Checks and ranges:** 20px native checkboxes and the range slider take the intaglio accent. Character-set toggle cards are 52px, 1.5px hairline boxes holding a checkbox, a label and a caption sample; checked turns the border intaglio.
- **Form layout:** labelled rows 6px apart, stacked 18px apart, actions right-aligned with a 10px gap.

### Navigation
- **Rail (desktop):** 44px items with an icon and a label in on-intaglio; hover fills intaglio-hi. The active item is a paper-filled tab with intaglio text at weight 600. Bóveda carries a Mono credential count; Salud carries a burgundy pill with the number of credentials to fix ("N por arreglar"), shown only when there is something to fix.
- **Phone:** a sticky intaglio top bar (brand plus Bloquear) and a fixed five-tab intaglio bottom bar with 52px tabs at 0.75rem in on-intaglio-soft. The active tab is paper-filled. Focus outlines on the plate switch to on-intaglio.

### Auth Plate
Login, register and recover share one plate layout. On desktop the plate shows the 360px seal at 55% opacity, which draws itself at full strength on submit. On phone the plate is a compact band: a 56px mark (three strands, six lobes, two bands, stroke weight 1.2) in on-intaglio-soft beside the brand, turning on-intaglio as it draws.

### Recovery Code (certificate)
The one secret the user must keep. A gold-tint certificate with a 1px gold border and an inset gold-rule frame holds the code in Mono four-character groups. Below it: "Copiar código" and "Descargar .txt" ghost buttons, a hint, and a "Guardé mi código…" checkbox that gates continuing.

### Guided Fix (Salud)
Each problem row opens in place (Open Row) into three numbered steps: 28px outlined intaglio circles with caption numbers, a step title, and actions. Step two proposes a new password in password-text with its strength meter.

### Guilloché Rosette (signature component)
A single SVG component that draws strength as woven strands. Its geometry is fixed and shared everywhere: a 200-unit box, up to three bands (radius 72, 45 and 24 with amplitudes 17, 10 and 5), a gold outer ring and two steel inner rings. One strand is drawn per entry, colored by tone: ok (intaglio, or whatever `--rosette-ok` is set to), critico (burgundy), antiguo (gold). Strokes are non-scaling, so line weight stays the same at every size.
- **Scale:** `rosetteFor(score)` maps a 0 to 100 strength onto 1 to 5 strands, 3 to 8 lobes, and one band for small marks (28px meter, 40px row mark).
- **Health seal:** 196px on Bóveda and 260px on Salud (88px and 96px on phone) with three bands and the **broken** mode. In broken mode every strand leaves out an angular sector centred at the top, sized max(0.5 rad, problems / strands × 1.1π), and is drawn as an open path, so an unhealthy vault reads as an open seal that closes only when every credential is healthy. Strands are always solid. It carries an accessible label ("Roseta de salud: N de 100").
- **Unlock seal:** 360px with three bands and nine lobes at 55% opacity on the plate. On submit it switches to **draw** mode: strands trace themselves over 1100ms with a stagger by band and strand. Under reduced motion it renders complete.
- **Ghost:** the empty vault's 160px rosette (120px on phone) with `--rosette-ok` set to Hairline, a seal not yet printed.
- **Loading:** a 72px two-band rosette in draw mode.
- Rosettes are decorative (aria-hidden) unless given a label.

## Do's and Don'ts

### Do:
- **Do** draw every strength or health indicator with the shared rosette geometry and `rosetteFor()`, never a bar or a percentage ring.
- **Do** end every credential row with a visible Copiar button (at least 40px tall, 48px on phone) that confirms in place and announces through a live region.
- **Do** set passwords, counts, scores, timers and the recovery code in Atkinson Hyperlegible Mono with tabular figures.
- **Do** pair every burgundy or gold signal with a Spanish word (tag, chip label, tally label or legend key).
- **Do** keep touch targets at 44px or more and keep the steel 2px focus outline (on-intaglio on the plate).
- **Do** expand detail, edits, fixes and delete confirmations in place inside the row, tinted Open Row.
- **Do** keep healthy rows free of status pills, and write ages in full words.
- **Do** build new pages from the shared page head, panels, form rows and alerts in the global stylesheet rather than restyling them per screen.
- **Do** use the shared ease-out `cubic-bezier(0.16, 1, 0.3, 1)`: 160ms for state, 120ms for press, 240 to 280ms for reveals. Collapse all of it under reduced motion.

### Don't:
- **Don't** use a green/amber/red strength bar or any traffic-light meter.
- **Don't** dash rosette strands. Problems show as the seal's open sector, never as a broken line style.
- **Don't** warm the ground toward cream or beige. The paper stays a cool green-grey (#e9eee6).
- **Don't** use burgundy or gold decoratively, or set gold (#c9a227) as text.
- **Don't** use Confirmation Green to grade strength.
- **Don't** put information in microtext, or shrink readable text below 0.75rem.
- **Don't** mark unavailable navigation or disabled actions with opacity. Use on-intaglio-soft with a visible label on the plate, and Spent Intaglio for a disabled primary.
- **Don't** add hard offset shadows, or shadows on resting surfaces.
- **Don't** open a credential in a side panel or modal when it can expand in place.
- **Don't** use icon fonts or glyph characters as icons. Extend the authored 24px, 1.6-stroke set.
