# whatsapp-viewer

A private, read-only viewer for one exported WhatsApp chat.

`npm install`, then `npm run dev` to see it with mock data (no login needed).

## Setup

You need three things. Fill in the settings listed in [.env.example](.env.example) as you go.

1. **Cloudflare R2:** create a bucket and leave public access off. Create an API token with *Object Read* on that bucket only.
2. **Vercel:** import this repo, add the settings under Settings > Environment Variables for *Production* only, and add your domain. `APP_URL` is that domain with `https://`.
3. **Google Cloud Console:** create a project and set up the OAuth consent screen as *External*. Add both people as test users. Create an OAuth client of type *Web application* with this redirect URI: `<APP_URL>/api/auth/callback`.

Redeploy after changing any setting. To remove someone's access, take them out of `ALLOWED_EMAILS` and redeploy. To sign everyone out, change `SESSION_SECRET`.

## Trying the real chat on your computer

Put the four `R2_` settings from [.env.example](.env.example) in `~/.config/whatsapp-viewer.env`, outside this project. Use the read-only token. Then run `npm run dev:real` and open http://localhost:5174. There is no login, and only this computer can reach it.

## Adding the chat

The bucket holds the unzipped iPhone export exactly as WhatsApp made it: `_chat.txt` and every media file, side by side, with no folders. The site reads it live, so replacing the files updates the site without a redeploy.

Do this yourself, in a normal terminal, and keep the export outside this project.

1. Unzip the export. Check its size with `du -sh "<export folder>"`; the free plan covers 10 GB.
2. In Cloudflare, make a second API token with *Object Read & Write* for this bucket.
3. Set up [rclone](https://rclone.org/s3/#cloudflare-r2): run `rclone config`, choose *S3* then *Cloudflare R2*, and name it `r2`. Then upload:

   ```
   rclone copy "<export folder>" r2:<bucket> --progress --s3-no-check-bucket
   ```

   This prints file names, so don't share its output. Delete the read and write token when you're done; the site only uses the read-only one.

### Profile photos

Exports leave these out. Upload a photo per person to the same bucket, named `_dp-<name>.jpg`: the name shown in the chat, in lower case, with only its letters and numbers. "Sam 🌻" becomes `_dp-sam.jpg`. It is cropped to its centre. Without one, the person gets a plain icon.
