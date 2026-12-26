# Guildly — Antigravity Project Brief

## Product concept (working interpretation)

Build **Guildly**, a lightweight organizer for gaming groups, clubs, and online communities. A guild owner or organizer can maintain a roster, define roles, publish announcements, schedule events, and keep shared resources in one simple hub.

This is a working interpretation based on the project name. The first version should be a useful **single-organizer, local-first guild workspace with an optional public read-only guild page**. Do not imply that real-time multi-user collaboration, accounts, chat, or notifications exist unless they are actually implemented with a free and maintainable backend.

## Target user and core value

The target user is a small gaming group or community that currently spreads information across chat messages, spreadsheets, and pinned posts. Guildly gives organizers a consistent place to maintain the group's information and share a clean public overview.

## MVP requirements

1. Create one or more guild workspaces with name, description, game/community category, region/time zone, optional icon/banner, and public/private visibility setting for the exported page.
2. Manage a roster with display name, optional avatar, member role, status, preferred play times, short bio, and optional profile links. Use fictional sample data in demos.
3. Provide configurable roles (for example, Owner, Officer, Moderator, Member, Recruit) with clear descriptions. Do not build a complex permission engine for the local MVP.
4. Create and manage announcements with title, body, category, pinned status, and date.
5. Schedule events with title, date/time, time zone, description, capacity, and a manually maintained attendance list/RSVP status.
6. Maintain a resource board for links such as guides, game servers, voice channels, rules, build guides, and community documents.
7. Provide a dashboard showing upcoming events, recent announcements, roster summary, and quick actions.
8. Allow the organizer to export/import guild data as JSON and generate a static, read-only public guild page from explicitly selected public fields.
9. Make the public export privacy-safe: private notes, member contact details, hidden profiles, private events, and internal moderation notes must never be published. Show a preview of exactly what will be public before export.
10. The public guild page must be hostable on GitHub Pages. It should be possible to publish the public page as static data without exposing the organizer's local working database.
11. Do not add live chat, OAuth login, Discord bot automation, push notifications, or a hosted database in the MVP. Do not depend on a paid API. Treat these as possible future extensions only after the static/local workflow is sound.

## Recommended implementation direction

- Build a static web app using TypeScript and an open-source stack such as Vite + React.
- Store the organizer's workspace locally in IndexedDB. Provide versioned JSON backup/restore.
- Implement public guild-page generation as a deterministic export step that produces a sanitized static data file and page content. Never copy the whole local database into the public output.
- Keep private and public data models separate. Use an explicit allowlist of exportable fields rather than a denylist.
- Handle event times with time-zone-aware display and preserve the selected time zone in the data.
- Provide clear sample content that demonstrates the workflow without using real people or private community data.
- Make the limitation visible: the MVP is not a hosted multi-user SaaS. The public page is a static publication controlled by the organizer.

## Primary user journey

1. Create a guild workspace and set its basic identity.
2. Add fictional/sample members and assign roles.
3. Publish an announcement and schedule an event.
4. Add useful community resources.
5. Open the “Publish guild page” preview.
6. Select the public fields, inspect the sanitized preview, export the static page/data, and publish it using GitHub Pages.

## Visual direction

Use PlanVisual to present three visual directions: (A) a modern gaming guild dashboard, (B) a friendly community clubhouse, and (C) a minimal event-and-roster organizer. Make it polished but not visually noisy. Show both the organizer dashboard and the public read-only guild page. Wait for the user's selection before finalizing the design.

## Acceptance criteria

- An organizer can create and edit a guild, roster, roles, announcements, events, and resources.
- Data persists locally and can be exported/imported as JSON.
- Event time zones are handled correctly in the UI.
- The public-page export includes only fields explicitly approved for publication.
- A test with private sample fields confirms they never appear in public output.
- The public page works as a static GitHub Pages site.
- The product clearly communicates that real-time multi-user collaboration is not part of this MVP.
- GitHub Pages landing page is deployed and verified.

## Suggested milestone order

1. Repository, data model, product skeleton, and PlanVisual board.
2. Guild setup, roster, and roles.
3. Announcements, events, and resource board.
4. Public/private field separation and static public-page export.
5. Privacy tests, import/export, accessibility, docs, and sample guild.
6. Landing page, GitHub Pages deployment, and final verification.

## Non-negotiable project requirements

These requirements apply to the entire project, not just the first prototype.

### Open-source stack and cost constraints

- Prefer actively maintained, open-source tools and libraries. Use permissive or otherwise compatible open-source dependencies and record their licenses.
- Do not use paid APIs, paid AI APIs, paid databases, paid hosting, subscription-only services, or services that require a credit card to function.
- Do not add a dependency on a proprietary service merely because it has a free tier. The project must remain usable without a surprise bill or a private API key.
- Do not use Vercel, Netlify, or other paid/credit-card-dependent hosting. The public landing page must be deployed using **GitHub Pages**.
- Keep the implementation static-hosting-compatible wherever possible. If a feature genuinely requires a server, first design a useful local-first/static MVP; document the server-dependent feature as a later optional extension. Do not fake backend functionality.
- Pin or document important dependency versions. Avoid unnecessary dependencies.

### GitHub repository and public landing page

1. Create a Git repository for this project and a corresponding GitHub repository named exactly as the project (use the casing in the title of this brief).
2. The source repository should be public because this project is intended to be openly developed. Before the first push, scan the entire commit and working tree for secrets, credentials, personal information, private URLs, machine-specific paths, and accidentally included private files. Never publish them.
3. Add a suitable `.gitignore`, a useful `README.md`, setup/run instructions, feature list, current status, screenshots, contribution notes, and a dependency/license summary.
4. Add an open-source license such as MIT only after checking that all included dependencies/assets are compatible. If a licensing decision is unclear, stop and ask rather than inventing ownership or licensing rights.
5. Create a polished, responsive **GitHub Pages landing page** in the repository. It must explain the product, show its key features, include screenshots or approved PlanVisual-generated imagery, provide a clear link to the repository, and explain how to run/use the project.
6. Deploy the landing page with GitHub Actions and GitHub Pages. Use only free GitHub-hosted capabilities. Configure the correct base path for a project site (`/<repository-name>/`) so assets and routes do not break.
7. Verify the Actions workflow succeeds and the published Pages URL loads. Do not claim it is live until you have actually verified it. If authentication, repository permissions, or Pages settings prevent deployment, finish the local implementation and report the exact remaining manual steps.
8. Keep source code and website content in the repository. Do not place private user data, local database contents, secrets, or personal screenshots in commits.

### PlanVisual is the required visual-planning and asset-generation workflow

Use **PlanVisual** at https://planitvisually.com/ for the project's visual direction and generated visual assets. This is a required part of the workflow, not an optional inspiration link.

1. First check whether the PlanVisual MCP server is already connected in Antigravity.
2. If it is not connected, add it using Antigravity's documented command:

   ```bash
   agy mcp add --type http planvisual https://planitvisually.com/mcp
   ```

   Alternatively, use Antigravity's MCP Servers settings and add this server URL:
   `https://planitvisually.com/mcp`
3. Complete the browser sign-in/authorization flow only with the user's approval. Never ask the user to paste credentials, access tokens, or private authentication codes into project source files.
4. Create a dedicated PlanVisual board for this project. Ask PlanVisual to produce **three meaningfully different visual directions** for the product (and, where applicable, its logo, interface, mascot, environment, character, or sprite style).
5. Present the options to the user and **wait for the user's selection and feedback before committing to a final visual direction or generating a large asset set**. Do not choose on the user's behalf.
6. Record the chosen direction and important feedback in `docs/design-decisions.md` (or an equivalent project design document). Preserve alternatives and rejected paths in the PlanVisual board rather than silently deleting them.
7. Generate/export only the assets needed for the current milestone. Keep assets in organized project folders, check their format and quality, and document any licensing/usage terms supplied by the tool.
8. If Antigravity cannot connect to PlanVisual, do not pretend it did. Explain the exact connection step that is blocked and ask the user to connect it, then continue with clearly marked placeholders only where necessary.

### Security, privacy, quality, and agent behavior

- Inspect the existing workspace and Git state before creating, modifying, or overwriting anything. Preserve existing user work.
- Work in small milestones: plan, implement, test, review, commit, and report. Do not generate the entire product in one unreviewable pass.
- Do not claim that a feature, test, build, repository, push, release, or deployment succeeded unless you ran and verified it.
- No telemetry, analytics, tracking pixels, or data collection by default. Any optional telemetry must be omitted from the MVP unless explicitly approved.
- Do not collect or publish personal information. Use synthetic sample data only. Never commit `.env` files, tokens, cookies, credentials, private exports, or local user data.
- Validate and sanitize imported files and user input. Handle malformed data safely and explain errors clearly.
- Include accessible keyboard navigation, visible focus states, readable contrast, responsive layouts, and reduced-motion support.
- Include tests for important business logic and at least one end-to-end smoke check for the primary user journey.
- Keep documentation accurate. Record known limitations rather than hiding them.
- At the end of each milestone, report what changed, what was tested, test/build results, the commit hash, deployment status, and the next recommended milestone. Do not move into a major new milestone without user approval.
