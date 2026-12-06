# CLIPFORGE AI — standalone private app

This folder is a separate Vercel project root. It does not use VEYRA, Supabase, Google OAuth, or multi-user accounts.

## Deploy as a separate Vercel project

1. Import the GitHub repository `oneX-pixel/Revora` into Vercel as a **new project**. Do not change the existing VEYRA project.
2. In the new project's settings, set **Root Directory** to `clipforge`.
3. Framework preset: **Other**. Build command: leave empty. Output directory: `.`.
4. Add environment variable `CLIPFORGE_ACCESS_SECRET` with a long random secret (at least 24 characters; 32+ recommended).
5. Deploy. The deployment URL is the standalone ClipForge URL.

## Private link access

Open the app URL and append the secret as a URL fragment: `https://YOUR-APP.vercel.app/#key=YOUR_SECRET`. The fragment is read by browser JavaScript and exchanged for a seven-day HttpOnly, Secure, SameSite=Strict cookie. The fragment is removed from the address bar immediately. Do not share the URL or secret.

## Current functionality

- Private single-owner access gate
- Save and manage YouTube source URLs in this browser
- Paste or upload SRT/VTT subtitles
- Rank up to 100 possible highlight timestamps
- Review clip ranges, transcript captions, and heuristic scores

## Not implemented yet

This first deployable foundation does **not** download YouTube videos, render MP4s, crop to 9:16, burn captions, or publish to social accounts. Those require a separate authorized video-processing worker and platform API integrations. Use only footage you own or are licensed to edit and publish.

## Data

Source lists and generated suggestions are stored in this browser's local storage. They are not yet synchronized to cloud storage. Clearing browser data will remove them. Use the same browser/device to access the same workspace.

## Security

Never commit the access secret to Git. Set it only as a Vercel environment variable. Rotate it by changing the environment variable and redeploying. The seven-day session cookie will expire naturally; changing the secret invalidates existing sessions.