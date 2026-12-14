# ROOTXMOD Cloud — Architecture & Design

## Product architecture
- **Hosting:** Vercel; Next.js App Router with TypeScript and server-rendered public app pages.
- **Identity/data/files:** Supabase Auth, Postgres and Storage. Private user content is protected by Postgres RLS and per-user Storage object policies. Never ship a Supabase service-role secret to a browser bundle.
- **Deletion behavior:** app-owned deletions move records into a per-user Trash state and hide them from normal views. Restore returns the record to its prior folder/visibility. Permanent deletion is a separate explicit action. Source-channel sync is not active until a supported channel integration is configured.
- **Roles:** owner/admin/moderator/user, enforced by server-side checks and RLS. Admin UUID is deployment configuration, never a hard-coded password.
- **Deployment:** Vercel build uses `pnpm build`; secrets are configured in Vercel environment settings. `.env.example` contains placeholders only.

## Project structure
- `src/app`: routes, metadata and page composition.
- `src/components`: responsive navigation and product UI.
- `src/lib/supabase`: browser/server clients and typed helpers.
- `supabase/migrations`: tables, grants, RLS policies, private storage bucket and indexes.
- `public`: app-owned icons/manifest/robots/sitemap.

## Design direction
Three distinct directions considered: **Obsidian Neon Control Room** (0.58), **Soft Aurora Cloud Studio** (0.27), **Retro Terminal Archive** (0.15). Chosen: Obsidian Neon Control Room, echoing the supplied ROOTXMOD/TeleDrive dark glass starting point while prioritizing mobile clarity.

- **Design movement:** premium cyber utility UI with restrained glass surfaces and physical depth.
- **Core principles:** dense but legible; user privacy is visible; touch-first actions; motion never blocks work.
- **Color philosophy:** near-black navy gives downloads and files a calm workspace; electric cyan and violet mark actions and active states; mint indicates safe/complete states.
- **Layout paradigm:** compact top bar and collapsible three-line rail on desktop; thumb-reachable bottom navigation and slide-in drawer on phones; content uses variable-width editorial rows rather than uniform tile grids.
- **Signature elements:** glowing ROOTXMOD monogram; layered app cards with subtle perspective; sync/trash status chips.
- **Interaction:** clear focus, immediate feedback, confirmations for permanent deletion, and visible private/public labels.
- **Animation:** short 140–220ms transitions; pointer tilt only on fine pointers; reduced-motion preference respected; no heavy continuous 3D loops.
- **Typography:** system sans stack with strong numeric labels; compact uppercase eyebrow labels; readable body size and contrast.
- **Brand essence:** a secure home for ROOTXMOD apps and user files; bold, practical, protective.
- **Brand voice:** direct, useful, creator-first. Examples: “Your apps. Your space.” / “Deleted here? Recover it from Trash.”
- **Wordmark:** angular RX glyph paired with ROOTXMOD; no third-party brand impersonation.
- **Signature brand color:** electric cyan `#4DE2FF`.
