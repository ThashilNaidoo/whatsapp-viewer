# whatsapp-viewer

A private, read-only viewer for one exported WhatsApp chat.

`npm install`, then `npm run dev` to see it with mock data (no login needed).

## Setup

You need three things. Fill in the settings listed in [.env.example](.env.example) as you go.

1. **Cloudflare R2:** create a bucket and leave public access off. Create an API token with *Object Read* on that bucket only.
2. **Vercel:** import this repo, add the settings under Settings > Environment Variables for *Production* only, and add your domain. `APP_URL` is that domain with `https://`.
3. **Google Cloud Console:** create a project and set up the OAuth consent screen as *External*. Add both people as test users. Create an OAuth client of type *Web application* with this redirect URI: `<APP_URL>/api/auth/callback`.

Redeploy after changing any setting. To remove someone's access, take them out of `ALLOWED_EMAILS` and redeploy. To sign everyone out, change `SESSION_SECRET`.
