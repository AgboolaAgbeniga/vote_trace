# VoteTrace Nigeria — Design System (`DESIGN.md`)

> **Foundation:** Adapted from The Verge's 2024 editorial design system. **All structural DNA — the `#131313` near-black canvas, monumental display typography, `PolySans Mono` uppercase metadata, `StoryStream` vertical timeline spine, 8-step rounded pill geometry, and flat 1px hairline elevation — is preserved intact.**  
> **Palette Adaptation:** Acid-mint (`#3cffd0`), ultraviolet (`#5200ff`), and link-hover blue (`#3860be`) are replaced by a **cohesive Nigerian emerald-and-white ramp** anchored on official **Nigerian Flag Green (`#008751`)** and **Flag White (`#ffffff`)** across a smooth `147°–156°` hue arc.

---

## 1. Visual Theme, Atmosphere & Civic Neutrality

VoteTrace Nigeria pairs high-impact investigative journalism aesthetics with national civic infrastructure. The canvas is a warm near-black (`#131313`), headlines command authority in a condensed heavy display face (60–107px), and interface accents flow smoothly across Nigerian Flag Green (`#008751`), high-visibility Naija Green (`#2ED47A`), soft Mint-White hover (`#9CF5C8`), and crisp Flag White (`#ffffff`).

What makes the interface unmistakable is the **EvidenceStream (StoryStream)** timeline: a vertical feed of polling-unit submissions, verification events, and collation updates where every item is a rounded pill-card (`20px–24px` radius), framed by a `1px` hairline border, and anchored to a vertical green/white timeline spine with uppercase monospaced WAT timestamps on the left rail. Reports stack like cryptographic commits in a live national ledger.

There is no light mode on the primary web dashboard — the `#131313` dark canvas is the product, inverting only inside spotlight Flag White (`#ffffff`), Naija Green (`#2ED47A`), Flag Green (`#008751`), or semantic status tiles. Depth is strictly flat: **hairline `1px` borders** and **solid color-block fills** do all the elevation work without drop shadows or decorative gradients.

### Key Characteristics & Project Guardrails
- **Near-black editorial canvas (`#131313`)** as the default surface, paired with Surface Slate (`#2d2d2d`) for quiet secondary containers.
- **Smooth Nigerian Green-to-White Accent Flow (`147°–156°` HSL arc):** Deep Forest Rail (`#0B6E45`) → Official Flag Green (`#008751`) → Naija Green (`#2ED47A`) → Hover Mist Green (`#9CF5C8`) → Flag White (`#ffffff`).
- **Strict Political Neutrality:** Brand accents use *only* Nigeria's national green and white. Never assign party brand colors to candidates, parties, or vote bars, and never use red/blue combinations that echo partisan branding.
- **Non-Judgmental Semantic Colors:** Civic Amber (`#FFB020`) and Investigation Orange (`#FF7A1A`) indicate *"Under Verification"* or *"Conflicting / Discrepancy Open for Review"* — never *"Fraud"*. Every status pairs color with a distinct icon shape and uppercase mono label for color-blind accessibility.
- **Rounded pill-card geometry (`20 / 24 / 30 / 40px`)** for containers and CTAs, contrasted against crisp `2px` newspaper-form inputs.
- **Flat depth — zero drop shadows, zero decorative gradients.**

---

## 2. Color Palette, Roles & Contrast Ratios

### 2.1 Primary Brand Accents (The Nigerian Emerald & White Ramp)
- **Naija Green** (`#2ED47A` — `hsl(147, 66%, 51%)`): High-luminance primary signal green tuned for `#131313` dark surfaces (`9.57:1` contrast vs. `#131313`; `10.81:1` with `#000000` black text). Used for primary CTA pill fills, active `1px` tab underlines, input focus borders, corroborated status badges, and spotlight green tiles.
- **Flag Green** (`#008751` — `hsl(156, 100%, 26%)`): Official Nigerian Flag Green. Used as saturated secondary color-block tile fills with **Flag White `#ffffff` text** (`4.58:1` WCAG AA), `1px` structural/card borders (`4.06:1` UI component AA), and secondary accent blocks (optionally at `0.92` alpha). *Never use `#008751` for small body/label text directly on `#131313`; use `#2ED47A` or `#ffffff` for text.*
- **Flag White** (`#ffffff`): The central white of the Nigerian flag. Used for primary typography, `1px` hairline card outlines, "Submission Received" markers, and high-emphasis spotlight tiles (`#131313` text on top).

### 2.2 Supporting Nigerian Green & Interactive Accents
- **Emerald Console Border** (`#19B368` — `hsl(151, 75%, 40%)`): Mid-tone bridge between `#008751` and `#2ED47A` for subtle green card outlines where `#2ED47A` feels too bright.
- **Forest Timeline Rule** (`#0B6E45` — `hsl(155, 82%, 24%)`): Deep Nigerian forest green used as the `1px` solid or dashed vertical spine on EvidenceStream / StoryStream timeline rails.
- **Hover Light Green** (`#9CF5C8` — `hsl(150, 81%, 79%)`): Crisp mint-white link hover state (`14.43:1` on `#131313`). Replaces `#ffffff` or `#2ED47A` on link/headline hover across every link style without adding underlines.
- **Focus Cyan** (`#1eaedb`): Reserved exclusively for `:focus-visible` keyboard focus rings so keyboard navigation stands out unmistakably against green buttons.

### 2.3 Surfaces, Neutrals & Typography Colors
- **Canvas Black** (`#131313`): Default surface across the platform. Warm newsprint-negative dark rather than harsh `#000000` OLED void.
- **Surface Slate** (`#2d2d2d`): Secondary card background when a container does not require a saturated green/white/amber block.
- **Image Frame** (`#313131`): `1px` hairline frame wrapping uploaded `Form EC8A` photographs and inline imagery.
- **Absolute Black** (`#000000`): Text color exclusively atop luminous fills (`#2ED47A` Naija Green, `#FFB020` Amber, `#ffffff` Flag White).
- **Primary Text** (`#ffffff`): Headlines and primary copy on `#131313` and `#008751` Flag Green tiles.
- **Muted Text** (`#e9e9e9`): Text on `#2d2d2d` Dark Slate buttons and secondary body copy.
- **Secondary Metadata Text** (`#949494` — `6.13:1` on `#131313`): Timestamps, Polling Unit codes, SHA-256 hash excerpts, and source citations.
- **Inverted Text** (`#131313`): Primary copy inside Flag White, Naija Green, and Amber tiles.
- **Dim Gray** (`#8c8c8c`): Pressed/active button state.
- **Overlay Black** (`rgba(0, 0, 0, 0.33)`): Quiet `1px` ring on stacked elements.

### 2.4 Semantic Civic Status Palette (Map Markers, Badges & Forms)
Color is never the sole indicator; always pair with the designated icon/shape and uppercase `PolySans Mono` text label.

| Civic / UI State | Token | Hex | Text on Fill | Icon / Map Marker Shape | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **No Submissions** | `--vt-status-empty` | `#2d2d2d` (`#949494` border) | `#e9e9e9` | Hollow circle | Unreported Polling Units |
| **Submission Received** | `--vt-status-received` | `#ffffff` | `#000000` | Solid circle | Single report / Submission receipt |
| **Under Verification** | `--vt-status-pending` | `#FFB020` | `#000000` | Clock / Diamond | AI processing or Human Review queue |
| **Corroborated Evidence** | `--vt-status-corroborated` | `#2ED47A` | `#000000` | Check / Square | Multi-submission independent consensus |
| **Conflicting / Discrepancy** | `--vt-status-conflict` | `#FF7A1A` | `#000000` | Split / Triangle | Competing clusters or INEC diff under review |
| **Form Input Error** | `--vt-status-error` | `#FF6B5E` | `#000000` | Exclamation | Client math/required-field validation errors only |

### 2.5 Gradient Policy
VoteTrace uses **zero decorative gradients**. Transitions between `#131313` Canvas Black, `#008751` Flag Green, `#2ED47A` Naija Green, and `#ffffff` Flag White happen via crisp solid-block edges and `1px` borders. Smoothness comes from the unified `147°–156°` Nigerian green hue progression, never soft background washes or blurs.

---

## 3. Typography Rules

### 3.1 Font Stack & Open-Source `next/font` Substitutes
- **Display Hero — Manuka** (Klim Type Foundry) → **Production Open-Source Substitute: `Anton` or `Archivo Black`** (fallback: `Impact, Helvetica, sans-serif`). Heavy condensed display face for the **VoteTrace** masthead wordmark and major national dashboard callouts (`60px–107px` only).
- **UI & Headlines — PolySans** → **Production Open-Source Substitute: `Space Grotesk` or `Hanken Grotesk`** (fallback: `system-ui, -apple-system, Segoe UI, sans-serif` with full Unicode combining-diacritic fallback for **Yoruba, Hausa, and Igbo** names and polling-unit addresses). Covers weights `300 / 400 / 500 / 700`.
- **Monospace Labels & Hashes — PolySans Mono** → **Production Open-Source Substitute: `Space Mono` or `JetBrains Mono`** (fallback: `Consolas, Courier New, monospace`). Used **exclusively in UPPERCASE** for kickers, WAT timestamps, INEC Polling Unit codes (`24-08-05-012`), `SHA-256` hash prefixes, verification tags, and primary pill button labels.
- **Editorial Serif — FK Roman Standard** → **Production Open-Source Substitute: `Newsreader` or `Literata`** (fallback: `Georgia, serif`). Reserved strictly for methodology notes, legal integrity statements, and investigative report excerpts — never UI controls.

> **Substitute Line-Height Rule:** `Manuka` uses `0.80` line-height at `60–107px`. When rendering with `Anton` or `Archivo Black`, loosen display line-height by `+0.12` to `+0.15` (`0.92–0.95`) so ascenders and Nigerian diacritics never collide. `Space Grotesk`, `Space Mono`, and `Newsreader` match token metrics directly.

### 3.2 Type Hierarchy

| Role | Font (Substitute) | Size | Weight | Line Height | Letter Spacing | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Hero Wordmark / Display | Manuka (`Anton`) | `107px / 6.69rem` | 900 (400 Anton) | `0.80` (`0.92` sub) | `1.07px` | Masthead "VOTETRACE" & national coverage hero |
| Secondary Display | Manuka (`Anton`) | `90px / 5.63rem` | 900 | `0.80` (`0.92` sub) | — | Election cycle / State dashboard hero |
| Tertiary Display | Manuka (`Anton`) | `60px / 3.75rem` | 900 | `0.80` (`0.95` sub) | — | Large KPI figures (e.g., `176,846` PUs) |
| Large Headline | PolySans (`Space Grotesk`) | `34px / 2.13rem` | 700 | `1.00` | — | Module & section headers |
| Heading Wide | PolySans (`Space Grotesk`) | `32px / 2.00rem` | 400 | `1.10` | `0.32px` | Sub-heroes & feature banners |
| Heading Medium | PolySans (`Space Grotesk`) | `24px / 1.50rem` | 700 | `1.00` | — | Polling-unit & discrepancy tile titles |
| Heading Small | PolySans (`Space Grotesk`) | `20px / 1.25rem` | 700 | `1.00` | — | Compact card & modal titles |
| Light Capitalized Label | PolySans (`Space Grotesk`) | `19px / 1.19rem` | 300 | `1.20` | `1.9px` | Thin-weight eyebrow contrasting heavy display |
| All-Caps Label XL | PolySans (`Space Grotesk`) | `18px / 1.13rem` | 400 | `1.10` | `1.8px` | UPPERCASE section kickers |
| Bold Body | PolySans (`Space Grotesk`) | `16px / 1.00rem` | 700 | `1.00` | — | Emphasized figures & party names |
| Body Relaxed | PolySans (`Space Grotesk`) | `16px / 1.00rem` | 500 | `1.60` | — | Explanations, AI assistant answers |
| Inline Label | PolySans (`Space Grotesk`) | `15px / 0.94rem` | 400 | `1.20` | `0.15px` | Form field labels & inputs |
| Body Compact | PolySans (`Space Grotesk`) | `13px / 0.81rem` | 400 | `1.60` | — | Helper captions & provenance footnotes |
| Eyebrow All-Caps | PolySans (`Space Grotesk`) | `12px / 0.75rem` | 400 | `1.30` | `1.8px` | UPPERCASE state/LGA/ward breadcrumb kicker |
| Tag Label | PolySans (`Space Grotesk`) | `12px / 0.75rem` | 400 | `1.20` | `0.72px` | UPPERCASE election category tag |
| Caption Micro | PolySans (`Space Grotesk`) | `11px / 0.69rem` | 400 | `1.20` | `1.1px` | UPPERCASE document source attribution |
| Meta Nano | PolySans (`Space Grotesk`) | `10px / 0.63rem` | 500 | `1.40` | `1.5px` | UPPERCASE micro-metadata |
| Mono Button Label | PolySans Mono (`Space Mono`) | `12px / 0.75rem` | 600 | `2.00` | `1.5px` | UPPERCASE CTA labels |
| Mono Timestamp / Code | PolySans Mono (`Space Mono`) | `11px / 0.69rem` | 500/600 | `1.20` | `1.1–1.8px` | UPPERCASE WAT timestamps, PU codes, SHA-256 |
| Serif Body | FK Roman (`Newsreader`) | `16px / 1.00rem` | 400 | `1.30` | `-0.16px` | Methodology & Section 84 dossier prose |
| Serif Caption | FK Roman (`Newsreader`) | `20px / 1.25rem` | 400 | `1.20` | — | Pull quotes in transparency reports |

---

## 4. Component Stylings

### 4.1 Buttons

**Primary — Naija Green Pill (`Submit Result`, `Confirm Report`)**
- Background: `#2ED47A` (Naija Green)
- Text: `#000000` (Absolute Black), `Space Grotesk` `16px / 700` or `Space Mono` `12px / 600` UPPERCASE (`1.5px` tracking)
- Border: `none`
- Border radius: `24px`
- Padding: `10px 24px` (min height `44px` touch target)
- Hover: background `rgba(255, 255, 255, 0.2)`, text `#ffffff`, `1px` `#9CF5C8` ring (`0 0 0 1px #9CF5C8`)
- Active: background `rgba(140, 140, 140, 0.87)`, opacity `0.85`
- Focus-visible: `#1eaedb` ring (`2px solid #1eaedb`, `2px` offset)
- Transition: `180ms ease`

**Secondary — Dark Slate Pill (`Choose Another Polling Unit`, `Cancel`)**
- Background: `#2d2d2d` (Surface Slate)
- Text: `#e9e9e9` (Muted Text), `16px / 400`
- Border radius: `24px`
- Padding: `10px 24px`
- Hover: `rgba(255, 255, 255, 0.2)` background, `#ffffff` text, `1px` `#c2c2c2` ring
- Focus-visible: `2px solid #1eaedb`

**Tertiary — Outlined Naija Green (`Download Evidence Bundle`, `Verify Hash`)**
- Background: `transparent`
- Text: `#2ED47A`, Mono `12px / 600` UPPERCASE, `1.5px` tracking
- Border: `1px solid #2ED47A`
- Border radius: `40px`
- Padding: `10px 20px`
- Hover: inverts to `#2ED47A` fill with `#000000` black text (`150ms ease`)

**Outlined Flag Green (Civic Callout — `View Official INEC Record`)**
- Background: `transparent` (or `rgba(0, 135, 81, 0.14)` on hover)
- Text: `#ffffff` (Flag White — maintains crisp `18.1:1` readability over `#131313`)
- Border: `1px solid #008751` (Flag Green)
- Border radius: `30px`
- Hover: fills with solid `#008751` Flag Green, `#ffffff` text

**Status / Category Pill Tag (Non-Interactive)**
- Background: semantic or brand fill (`#2ED47A`, `#008751`, `#ffffff`, `#FFB020`, `#FF7A1A`)
- Text: `#000000` (on `#2ED47A`, `#ffffff`, `#FFB020`, `#FF7A1A`) or `#ffffff` (on `#008751`)
- Border radius: `20px`
- Font: Mono `11px / 600` UPPERCASE, `1.8px` tracking, accompanied by status icon
- Padding: `4px 10px`

### 4.2 Cards, Tiles & EvidenceStream Timeline

**Standard Evidence / Polling-Unit Tile**
- Background: `#131313` + `1px solid #ffffff` (or `1px solid #19B368` on corroborated variants), OR solid `#008751` Flag Green fill (`#ffffff` text), OR `#2d2d2d` Surface Slate
- Border radius: `20px` (standard) or `24px` (feature summary card)
- Padding: `24px–32px` desktop (`20px` mobile)
- Hover: zero lift, zero scale, zero shadow — interactive title transitions smoothly from `#ffffff` to `#9CF5C8` (Hover Light Green) in `150ms ease`

**EvidenceStream Rail (Submission & Audit Timeline)**
- Vertical spine: `1px` dashed or solid `#0B6E45` (Forest Timeline Rule) or `#ffffff` along the left rail
- Left-rail timestamp & hash badge: Mono `11px / 500` UPPERCASE (`1.1px` tracking) in `#949494` or `#2ED47A`
- Stack gap: `12px–16px` vertical rhythm between `20px`-radius cards

### 4.3 Inputs & Election Result Entry Forms
- **Default**: `#131313` background, `1px solid #949494` (or `#ffffff` for active party vote boxes), **`2px` border radius** (crisp official-ledger / newspaper-form precision contrasting with rounded pill containers), `15px–16px` `#ffffff` text, tabular numerals (`font-variant-numeric: tabular-nums`) on all vote inputs, placeholder `#949494`.
- **Focus**: border transitions to `#2ED47A` (Naija Green) with `1px solid #008751` outer hairline. Zero blur glow.
- **Validation Error**: border turns `#FF6B5E` (Error Red) accompanied by an exclamation icon and explicit plain-language explanation below the field (never silently alters user-entered vote totals).

### 4.4 Navigation & Masthead
- **Top Navigation**: `#131313` bar with `1px` bottom `#2d2d2d` divider, left-aligned **VOTETRACE** condensed display wordmark, UPPERCASE mono links (`DASHBOARD`, `MAP`, `DISCREPANCIES`, `CANDIDATES`, `AI ASSISTANT` at `12px`, `1.6px` tracking), and a pinned right **Naija Green Pill CTA (`SUBMIT RESULT`)**.
- **Link Hover**: `#ffffff` → `#9CF5C8` (Hover Light Green), color-only transition, no underline.
- **Active Route**: `1px` inset bottom bar in Naija Green (`box-shadow: inset 0 -1px 0 0 #2ED47A`).

### 4.5 Result-Sheet Image & Comparator Treatment
- **Frame**: `1px solid #313131` or `#ffffff` hairline around `Form EC8A` scans (`3px–4px` inner corner radius inside `20px–24px` parent cards).
- **Side-by-Side Comparator**: Synchronized pan/zoom viewport with Citizen Evidence framed in `1px solid #2ED47A` and Official INEC Publication framed in `1px solid #ffffff`, keeping visual hierarchy factual and neutral.

---

## 5. Layout, Spacing, Radii & Flat Elevation

- **Spacing Base Unit**: `8px` (`2, 4, 6, 8, 12, 16, 20, 24, 32, 48, 64px`).
- **Max Container Width**: `1280px` (`24px` horizontal padding on mobile, `48px` on desktop), 12-column CSS Grid collapsing `4 → 3 → 2 → 1` across breakpoints (`<400px`, `550px`, `768px`, `1024px`, `1280px`).
- **8-Step Border Radius Hierarchy**:
  - `2px`: Vote inputs, official form cells, hash chips
  - `3px` / `4px`: Framed `Form EC8A` images and nested previews
  - `20px`: Standard polling-unit tiles, EvidenceStream cards, status pills
  - `24px`: Feature summary cards & primary/secondary pill buttons
  - `30px`: Outlined Flag Green callout pills
  - `40px`: Outlined Naija Green action pills
  - `50%`: Icon buttons & map cluster circles
- **Elevation**: Strictly flat (`0` box-shadow). Hierarchy is communicated via `1px` solid hairlines (`#313131`, `#ffffff`, `#008751`, `#2ED47A`), `0 -1px 0 inset` active underlines, or solid `#008751` / `#2ED47A` / `#ffffff` block fills.

---

## 6. CSS Variables & Tailwind / `shadcn/ui` Token Mapping (`apps/web/src/app/globals.css`)

```css
:root {
  /* Core Surfaces */
  --vt-canvas: #131313;
  --vt-surface-slate: #2d2d2d;
  --vt-image-frame: #313131;

  /* Nigerian Emerald & White Brand Ramp (147deg - 156deg smooth flow) */
  --vt-forest-rail: #0B6E45;
  --vt-flag-green: #008751;
  --vt-emerald-border: #19B368;
  --vt-naija-green: #2ED47A;
  --vt-hover-green: #9CF5C8;
  --vt-flag-white: #ffffff;
  --vt-black: #000000;

  /* Typography Neutrals */
  --vt-text-primary: #ffffff;
  --vt-text-muted: #e9e9e9;
  --vt-text-secondary: #949494;
  --vt-text-inverted: #131313;

  /* Semantic Civic & Accessibility Tokens */
  --vt-focus-cyan: #1eaedb;
  --vt-status-empty: #2d2d2d;
  --vt-status-received: #ffffff;
  --vt-status-pending: #FFB020;
  --vt-status-corroborated: #2ED47A;
  --vt-status-conflict: #FF7A1A;
  --vt-status-error: #FF6B5E;

  /* shadcn/ui Bridge (Dark-First Canonical Mapping) */
  --background: var(--vt-canvas);
  --foreground: var(--vt-text-primary);
  --card: var(--vt-canvas);
  --card-foreground: var(--vt-text-primary);
  --popover: var(--vt-surface-slate);
  --popover-foreground: var(--vt-text-primary);
  --primary: var(--vt-naija-green);
  --primary-foreground: var(--vt-black);
  --secondary: var(--vt-flag-green);
  --secondary-foreground: var(--vt-flag-white);
  --muted: var(--vt-surface-slate);
  --muted-foreground: var(--vt-text-secondary);
  --accent: var(--vt-hover-green);
  --accent-foreground: var(--vt-black);
  --destructive: var(--vt-status-error);
  --destructive-foreground: var(--vt-black);
  --border: #ffffff;
  --input: #949494;
  --ring: var(--vt-focus-cyan);
}
```

---

## 7. Do's, Don'ts & Screen Review Checklist

### Do
- **Do** keep `#131313` as the primary canvas across dashboards, maps, and search views, using high-contrast `#ffffff` borders and `#2ED47A` / `#008751` Nigerian green blocks for structure. *(Note: during Phase 9 field trials, validate outdoor sunlight legibility of the reporting camera overlay on low-end Android screens.)*
- **Do** pair `#000000` text on `#2ED47A` Naija Green pills and `#ffffff` text on `#008751` Flag Green tiles so every element passes WCAG AA.
- **Do** enforce `tabular-nums` on all vote counts, percentages, accreditation numbers, and party delta columns.
- **Do** format all kickers, Polling Unit codes, timestamps, status pills, and mono buttons in **UPPERCASE** with `1.1px–1.9px` letter-spacing.
- **Do** transition every hovered link to `#9CF5C8` (Hover Light Green) with zero underline.

### Don't
- **Don't** add drop shadows (`box-shadow`), glassmorphism blurs, or background gradients.
- **Don't** render `#008751` Flag Green as small text directly on `#131313` — reserve `#008751` for filled tiles (with white text) and `1px` borders, using `#2ED47A` for green text on dark surfaces.
- **Don't** color-code political parties or candidates with partisan colors — display official party acronyms and `24x24` framed logos neutrally.
- **Don't** use square corners on cards or buttons (`20px–40px` pills), or rounded pill corners on vote-entry inputs (`2px` ledger cells).
- **Don't** use the condensed hero display font (`Manuka` / `Anton`) below `60px` or lowercase `Space Mono` anywhere in UI labels.
- **Don't** use em-dashes (`—`) anywhere in site copy, headlines, decks, page titles, metadata, or UI labels. Write clean sentences using periods, commas, colons, or pipes (`|`).
