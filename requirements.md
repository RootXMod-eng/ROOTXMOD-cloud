# ROOTXMOD Cloud — Requirements

## Confirmed
- Build a website, not a native Android app, and target Vercel deployment.
- Use Supabase for authentication, database and private file storage.
- Mobile-first interface with refined 3D depth, three-line navigation, ROOTXMOD app/APK library, owner YouTube/Telegram links, user profiles, private user spaces, uploads, community features and a full admin area.
- A user's private profile/files are not visible to other users. Public app listings/community posts are separate and explicitly public.
- Deletion immediately hides the item from normal website views and moves it to recoverable Trash/backup; restore is supported, permanent deletion is a distinct action.
- Admin password must not be embedded in source. Use secure authentication and role-based access.

## Implementation assumptions
- This first milestone builds the production-oriented application foundation and primary UI. Real Auth, storage and RLS require the owner's Supabase project values in environment settings before end-to-end account/file flows can run.
- Channel synchronization with YouTube/Telegram is not represented as active until provider access and supported APIs/webhooks are configured. A sync reconciliation job will be needed to detect source deletions where providers do not send reliable immediate events.
- User uploads default private. Public app APKs are admin-managed; untrusted uploads should require review before publication.
- Website installability (PWA) can be added after base routes are stable; no APK deliverable is in scope.

## Quality requirements
- Vercel-compatible Next.js build; server-only secrets excluded from client.
- Apply RLS to every exposed table, explicit per-user policies, private Storage bucket and restricted object path policies.
- Accessible navigation, reduced motion, responsive layouts, meaningful public SEO metadata; no indexing private pages.
