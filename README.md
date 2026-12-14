# ROOTXMOD Cloud

Vercel-ready Next.js website for ROOTXMOD apps, Telegram-verified accounts, private user spaces and recoverable file storage.

## Run locally
1. Install Node.js 22+ and pnpm 11.
2. `pnpm install`
3. Copy `.env.example` to `.env.local` and configure Supabase and a Telegram bot.
4. Apply `supabase/migrations/0001_rootxmod.sql` in Supabase SQL Editor.
5. Add `http://localhost:3000/api/auth/telegram` as the Telegram Login URL / domain allowed by your bot configuration.
6. `pnpm dev`.

## Vercel
Import this existing GitHub repository into Vercel. Set the same environment variables in Project Settings for Preview and Production, apply the SQL migration, set the production URL in Supabase Auth URL configuration, and redeploy. Secrets such as `TELEGRAM_BOT_TOKEN` and `SUPABASE_SERVICE_ROLE_KEY` must be server-only environment variables.

Telegram login uses Telegram's signed Login Widget payload and verifies its HMAC on the server with the bot token. Supabase RLS remains the authority for private data. Admin access is provisioned only for the Telegram ID configured in `ROOTXMOD_ADMIN_TELEGRAM_ID`; do not put an admin password in source.

The dashboard currently uses sample app listings until real ROOTXMOD APK metadata and channel URLs are supplied. Channel synchronization is not active until provider credentials and sync jobs are configured. Deleted user files are hidden immediately and kept in Trash; the binary is not permanently removed until a separate purge action is implemented.
