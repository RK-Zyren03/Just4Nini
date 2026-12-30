# Shared scrapbook setup

The page is hosted on GitHub Pages, while Supabase provides private account sign-in and shared storage. Each person uses a separate account and joins the same two-person space with an invite code.

## Create the Supabase project

1. Create a Supabase project and wait for its database to finish provisioning.
2. Open the project's **SQL Editor**, paste all of `supabase/setup.sql`, and run it. If you already ran an earlier version, run the updated SQL again to add/update the private media bucket and tables, including support for HEIC photos and MOV videos.
3. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy `anon` key).
4. Under **Authentication → URL Configuration**, set the site URL to `https://rk-zyren03.github.io/Just4Nini/` and add that same URL to the redirect allow list.
5. Open the scrapbook on each device, enter the Project URL and publishable/anon key, then connect.
6. The first person signs up, creates the shared space, and shares the displayed invite code. The second person signs up on their own device and joins using that code.

Do not enter or publish a Supabase `service_role` or secret key. The browser only uses the public key; row-level security in `setup.sql` limits access to authenticated members of the same pair. Keep the invite code private.

## Features and privacy

Memories, letters, diary entries, notes, nicknames, dares, rewards, and custom date ideas sync through the private shared space. The date idea picker includes a spinning wheel of built-in and custom ideas. The monthly scoreboard can roll random points for logged dates, dares, thoughtful gestures, and shared challenges. Calendar events, virtual flowers, and moments sync in real time. Drawings, photos, and videos (including HEIC photos and MOV videos from phones) can be marked shared or private; private moments are only visible to the person who uploaded them. Media is held in a private Supabase Storage bucket, with signed links and a 50 MB per-file limit. Only the uploader can remove their media. Virtual flowers are shared with both people, or can be addressed to one person's nickname.

Existing user-created local entries are retained and moved into the pair's shared data when the first member connects; built-in starter/demo entries are removed.

Browser reminders require notification permission and only fire while the scrapbook is open. This static GitHub Pages app cannot deliver reminders while the browser is closed.

## Local development

Run `npm ci`, `npm run build`, then serve the repository root over HTTP. The Supabase project must have the setup SQL applied before sign-in and pairing can work.
