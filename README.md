# whatsapp-viewer

A private, read-only viewer for one exported WhatsApp chat.

`npm install`, then `npm run dev` to see it with mock data (no login needed).

## Setup

You need three things. Fill in the settings listed in [.env.example](.env.example) as you go.

1. **Cloudflare R2:** create a bucket and leave public access off. Create an API token with *Object Read* on that bucket only.
2. **Vercel:** import this repo, add the settings under Settings > Environment Variables for *Production* only, and add your domain. `APP_URL` is that domain with `https://`.
3. **Google Cloud Console:** create a project and set up the OAuth consent screen as *External*. Add both people as test users. Create an OAuth client of type *Web application* with this redirect URI: `<APP_URL>/api/auth/callback`.

Redeploy after changing any setting. To remove someone's access, take them out of `ALLOWED_EMAILS` and redeploy. To sign everyone out, change `SESSION_SECRET`.

## Importing the chat

Do this yourself, in a normal terminal. The export and its output must stay outside this project.

1. Install ffmpeg once: `sudo apt install ffmpeg`. Unzip the iPhone export.
2. Prepare the files:

   ```
   node scripts/import-chat.ts "<export folder>" "<output folder>"
   ```

   The report it prints is safe to share: counts, sizes and dates only. Running it again carries on where it left off.
3. Upload the output with [rclone](https://rclone.org/s3/#cloudflare-r2). In Cloudflare, make a second API token with *Object Read & Write* for this bucket. Run `rclone config`, choose *S3* then *Cloudflare R2*, and name it `r2`. Then:

   ```
   rclone copy "<output folder>" r2:<bucket> --progress --s3-no-check-bucket
   ```

   rclone's output shows file names, so don't share it. Delete the read and write token when you're done; the site only uses the read-only one.
