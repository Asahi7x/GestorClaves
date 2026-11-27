---
version: 1
slug: "src-app-modules-vault"
primary_target: "src/app/modules/vault"
related_targets: ["src/app/core/auth/login"]
---

# Bóveda + desbloqueo

Scope: the unlock screen (`core/auth/login`) and the vault (`modules/vault`), which share one app shell. Mode: **Operate**.

Audience and job: the owner, alone, often in the middle of logging in somewhere else. Gets one credential out in seconds (search, then copy), then sees and fixes weak, reused, or old passwords. Fewer than 50 entries. Desktop and phone are equal.

Constraints: copying must never be slowed down by expression. Must not break on mobile. All copy in Spanish. There is no backend or crypto yet: the build runs on synthetic demo data, labeled as such, and makes no encryption claims in the UI.

## Direction contract

THESIS: The strength of each password is drawn as a guilloché security-printing rosette: more entropy, more lobes and rings. This refuses the category default of a dark sidebar plus a list plus a detail panel, with a green/amber/red bar for strength.

OWN-WORLD: Cool security-paper ground (#E9EEE6, a green-grey tint, not cream). Intaglio-green shell rail (#0F3B3A). Ink #1C1F24. Burgundy (#B23A48) marks critical problems (reused, weak) and gold (#C9A227) marks old passwords. Steel blue (#3D6B8C) is the inner line of the rosettes. Microtext rules serve as dividers. Atkinson Hyperlegible Next for the UI, and Atkinson Hyperlegible Mono only for passwords and numbers. White work surfaces with a 1px hairline, radius 10.

STORY: The owner unlocks and sees how healthy the vault is through a rosette that is complete or broken. They search, copy with one tap, and filter by problem to fix it.

FIRST VIEWPORT: Desktop: a green rail on the left (brand, navigation, auto-lock), search plus «Nueva credencial» at the top. A health band holds a 200px rosette, the score as a sentence, and filter chips for each problem. Below it, the credential table, with a mini rosette, service, username, masked password, age, and the Copiar button on the right of every row. Phone: a top bar, the compact rosette, then the list with large Copiar buttons and a bottom nav. Unlock: a large rosette that draws itself when the master password is accepted.

FORM: Papel de seguridad (#1 on the grounded list; IMPECCABLE’S PICK, chosen by the user over the roll). seed:9a199b52611d78d8. Raises carried over: one color reserved for the active row; a fixed shared scale for every rosette; the focused row expands to show details in place; dense tabular figures; a single chart (the health rosette) owns the header.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Real crypto and backend (the encryption model is decided in PRODUCT.md; not implemented).
- The Salud, Generador, Actividad, and Ajustes screens are still to be built.
