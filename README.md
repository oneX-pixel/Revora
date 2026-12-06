# VEYRA

VEYRA is a mobile-first business workspace for customers and leads, projects, tasks, notes, and the LYRA AI assistant.

## Current build

- Single-file responsive web app in `index.html`
- Supabase email/password and Google authentication
- Supabase-backed leads, projects, tasks, and notes (uses the existing owner-scoped RLS policies)
- LYRA chat through the `lyra-chat` Supabase Edge Function
- Google Drive app-data backup and restore flow (requires the Google provider to be linked with the `drive.appdata` scope)
- Mobile navigation and dark premium interface

## Deploy

This repository is configured as a static site. Import it into Vercel and use:
- Framework preset: Other
- Build command: leave empty
- Output directory: `.`
- Install command: leave empty

The entry point is `index.html`.

## Supabase configuration

The app currently targets the VEYRA Supabase project. The frontend contains only the project's publishable key, which is designed for browser use. Never place a service-role/secret key or an AI provider key in this repository.

Required project setup:
1. Enable Email and Google providers in Supabase Auth.
2. Set the allowed Site URL and redirect URLs to the deployed Vercel URL (and local preview URL if used).
3. Configure Google OAuth credentials in Supabase Auth.
4. In Google Cloud, enable Google Drive API and allow the `https://www.googleapis.com/auth/drive.appdata` scope for the OAuth consent configuration.
5. Set your Google OAuth **Web application client ID** in the `GOOGLE_CLIENT_ID` constant near the top of `index.html`. Add your deployed Vercel domain under Authorized JavaScript origins in Google Cloud. The client ID is public; never add the client secret to the HTML. The app requests only the `drive.appdata` scope at runtime.
6. Add `OPENAI_API_KEY` as a Supabase Edge Function secret for the deployed `lyra-chat` function. Do not put it in this repository.

## Important notes

- Google sign-in and Google Drive authorization are distinct. The app asks to link Google identity with the app-data scope when Drive backup is connected.
- Drive access tokens are held in memory only; if the session does not return a provider token after the OAuth callback, reconnect Drive. Do not store provider tokens in localStorage.
- The Drive backup stores one JSON snapshot in the app's private `appDataFolder`.
- LYRA's edge function currently calls the OpenAI Chat Completions API using the server-side `OPENAI_API_KEY` secret.
- This is an initial functional foundation, not a finished commercial SaaS. Billing, Shopify/PayPal, multilingual UI, theme switching, team roles, audit logs, and production-grade automated Drive sync are not yet implemented.
