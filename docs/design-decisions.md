# Guildly — Design Decisions & Visual Direction

## PlanVisual Board & Final Selection

- **PlanVisual Board:** https://planitvisually.com/b/guildly-visual-direction
- **Status:** Connected via PlanVisual MCP (`https://planitvisually.com/mcp`); all three visual directions (A, B, and C) were presented with generated UI concept sheets showing the logo, organizer dashboard, and public read-only guild page.
- **User Selection:** **Direction B — Friendly Community Clubhouse** (recorded on the PlanVisual board as `opt-b-community-clubhouse`, with closing summary card `final-direction-b`).
- **Preserved Alternatives:** Directions A and C remain preserved on the PlanVisual board for reference or future themes.

---

## Chosen Direction: B — Friendly Community Clubhouse

- **Mood & palette:**
  - Sunlit warm cream canvas (`#faf7f2`) and soft cream-stone sidebar (`#f4ede3`).
  - Crisp rounded white card surfaces (`#ffffff`) with warm subtle shadows and hairline borders (`#e5dccf` / `#d3c5b2`).
  - Primary terracotta accent (`#c95d36`, hover `#b04d2a`, soft tint for active nav).
  - Sage green public/success accent (`#3f765c`, dark ink `#234d3a`).
  - Honey amber private-only markers (`#fef7e8` background, dashed `#b4690e` border, dark amber `#7c4408` text).
  - High-contrast warm charcoal typography (`#231f1b` primary, `#4e463e` secondary, `#6e6358` muted) using a zero-tracking system sans-serif stack.
- **Why chosen:** Warm, approachable, and inviting for both gaming guilds and mixed community clubs (tabletop, co-op, casual groups), while preserving sharp separation between **Public** and **Private (never published)** data.
- **Standalone Static Export Parity:** `src/lib/staticPageGenerator.ts` renders the exact same sunlit Clubhouse palette so exported GitHub Pages guild sites match the organizer hub seamlessly.

---

## Preserved Alternative Directions (on PlanVisual Board)

### Direction A — Modern Gaming Guild Dashboard
- Deep slate dark canvas (`#0b1120`), indigo/emerald accents, amber dashed private badges, and geometric shield mark. Preserved on the PlanVisual board (`opt-a-modern-gaming`).

### Direction C — Minimal Event-and-Roster Organizer
- Cool-white Swiss/editorial canvas (`#f8fafc`), hairline borders, restrained cobalt accent, tabular roster/event grid, and monochrome monogram mark. Preserved on the PlanVisual board (`opt-c-minimal-organizer`).

---

## Approved & Exported Assets

| Asset | Path | Format / Size | Usage |
| :--- | :--- | :--- | :--- |
| Clubhouse Crest (Logo & Favicon) | `public/favicon.svg` | Vector SVG (`64×64` viewBox) | Browser favicon, sidebar brand header, landing nav (`ClubhouseCrest` component) |
| Clubhouse Sunset Banner | `public/assets/clubhouse-banner.svg` | Vector SVG (`1200×260` viewBox) | Illustrated hero banner for the default guild banner preset on Dashboard and Public Guild View |
| Approved Direction B Concept Sheet | `public/assets/direction-b-concept.jpg` | JPEG (`1200×675`, ~91 KB) | Landing page visual showcase and README preview |

All vector assets are self-contained inside the repository with zero external CDN requests, zero analytics, and permissive MIT compatibility.

---

## Accessibility & Privacy Visual Standards

- WCAG AA contrast across light cream/white surfaces, buttons, badges, and form controls.
- Distinct visual treatment for **Private (never published)** fields: honey-amber dashed border + lock icon + explicit label.
- Full keyboard navigation, visible terracotta `:focus-visible` outlines, skip-to-content link, modal Escape-key closing, responsive mobile drawer, and `@media (prefers-reduced-motion: reduce)`.
