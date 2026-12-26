# Guildly — Design Decisions & Visual Direction

## PlanVisual MCP Status (Honest Report)

`Guildly.md` requires using **PlanVisual** (`https://planitvisually.com/mcp`) to create a dedicated board with three visual directions and generate visual assets.

- **Current configuration check**: `planvisual` is present in `~/.gemini/config/mcp_config.json` (`https://planitvisually.com/mcp`).
- **Session blocker**: In this environment, the `planvisual` MCP server is **not currently connected/authorized** and exposes no callable MCP tools to the agent.
- **No fabricated claims**: No PlanVisual board or PlanVisual-generated images were created in this run. Custom inline SVG marks and CSS gradients are used strictly as **clearly labeled placeholders** until PlanVisual authorization is completed.
- **How to connect PlanVisual and finish asset generation**:
  1. In Antigravity, open **Additional Options (`...`) → MCP Servers**.
  2. Select **`planvisual`** and complete the browser sign-in / authorization flow (never paste credentials or tokens into project files).
  3. Ask the agent to create the Guildly board in PlanVisual with the three directions below, review them, and export approved logo/banner/illustration assets into `public/assets/`.

---

## Three Visual Directions (for PlanVisual Board & Comparison)

Each direction covers both the **Organizer Dashboard** (high utility, clear public vs. private field separation) and the **Public Read-Only Guild Page** (clean, inviting overview shareable on GitHub Pages).

### Direction A — Modern Gaming Guild Dashboard (Selected Working Baseline)
- **Mood & palette**: Deep slate canvas (`#0b1120`), crisp layered card surfaces (`#111827` / `#172033`), subtle borders (`#26334d`), indigo primary accent (`#6366f1`), emerald public/success accent (`#10b981`), amber private/warning accent (`#f59e0b`).
- **Typography**: System sans-serif stack (`Inter, ui-sans-serif, system-ui, -apple-system, ...`) for zero external network requests, zero tracking, and crisp legibility.
- **Dashboard feel**: Focused left sidebar, compact metric cards, clear `Public` vs `Private (never published)` badges on every record and private input group, quick actions strip.
- **Public page feel**: Bold hero banner with custom SVG emblem placeholder, pinned announcement callouts, time-zone-aware event cards, role-grouped member cards, and clean resource grid.

### Direction B — Friendly Community Clubhouse (Preserved Alternative)
- **Mood & palette**: Warm cream/stone light background (`#faf7f2`), soft rounded cards (`#ffffff`), terracotta/coral and sage accents, playful badge shapes.
- **Best fit for**: Tabletop clubs, hobby groups, book clubs, and cozy co-op communities.
- **Why deferred for MVP baseline**: Slightly noisier for dense schedule/privacy audit tables, though a light-theme toggle can be explored after PlanVisual review.

### Direction C — Minimal Event-and-Roster Organizer (Preserved Alternative)
- **Mood & palette**: High-contrast monochrome slate/white with hairline rules, spreadsheet-inspired tables, single restrained blue accent, ultra-compact density.
- **Best fit for**: Tournament organizers and logistics-heavy raiding guilds who prefer tabular scanning.
- **What we borrowed**: Calm spacing, clear tabular summaries, and low visual noise inside Direction A.

---

## Asset Placeholder Map

| Slot | Current Placeholder | Intended PlanVisual Asset |
| :--- | :--- | :--- |
| Brand mark & favicon | `public/favicon.svg` (inline geometric shield SVG) | Approved Guildly vector logo |
| Landing hero visual | Styled live mini-preview of Organizer + Public Page | Hero product illustration / approved screenshot |
| Guild hero banners | CSS gradient presets (`nebula`, `emerald`, `amber`, `slate`, `crimson`, `ocean`) | Optional themed banner artwork |
| Member avatars | Monogram initials badges with role color ring | Optional fictional mascot/emblem avatars |

---

## Accessibility & Privacy Visual Standards

- WCAG AA text contrast across dark surfaces and form controls.
- Distinct visual treatment for **Private (never published)** sections: amber dashed border + lock icon + explicit label.
- Full keyboard navigation, visible `:focus-visible` focus rings, skip-to-content link, modal Escape-key closing, and `@media (prefers-reduced-motion: reduce)`.
- Zero external font CDNs, zero analytics scripts, zero tracking pixels, zero third-party image requests.
