# Nikkei Nexus

The Nikkei Nexus website and its community map, Nikkei Counts, in one Next.js
app. The website is at `/`. The map is at `/counts/map`: people put a tag on
their city or region, say how they are connected to Japan, and can be reached
by other members without anybody's email address ever being shown.

## Running it

```sh
npm install
npm run dev        # http://localhost:3000 and http://localhost:3000/counts/map
```

Without Supabase variables the map runs on `data/seed-pins.json` (invented
people, development only). Checks:

```sh
npm run lint
npm run typecheck
npm run build
npm run check:db   # migrations + security checks on an in-process Postgres
```

## Environment variables

| Variable | Where | What it is |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel | Anon key. It can only read `public.map_pins` and call the member functions. |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel, server only | Used for moderator emails, event decisions, sign-in bans and the digest. |
| `NIKKEI_NEXUS_ADMINS` | Vercel, server only | Comma-separated addresses of the Nikkei Nexus admins who review events. Kept out of the repository, which is public. |
| `NEXT_PUBLIC_SITE_URL` | Vercel | Where this app answers, e.g. `https://kanazawa-map-ten.vercel.app`. Used for email links and Open Graph URLs. Falls back to `NEXT_PUBLIC_HOST_URL`. |
| `NEXT_PUBLIC_HOST_URL` | Vercel | The host website, e.g. `https://www.nikkeinexus.org`. Allowed to show the embed in a frame (`frame-ancestors`). |
| `NEXT_PUBLIC_TILE_URL` | Vercel | Production PMTiles archive. Unset in development. |
| `RESEND_API_KEY` | Vercel | Sends moderator alerts, event decisions and the digest. |
| `DIGEST_FROM` | Vercel | The no-reply sender for all mail, e.g. `Nikkei Counts <no-reply@nikkeinexus.org>`. |
| `CRON_SECRET` | Vercel | Vercel Cron sends it as `Authorization: Bearer …` to `/counts/api/digest`. `DIGEST_SECRET` still works as a fallback. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Vercel | Shows a Cloudflare Turnstile check on the sign-in form. The matching secret key goes in Supabase, not here. |
| `SIGNUP_NOTIFY_TO` | Vercel | Where to email a note when somebody fills in "Get involved" or "Stay in touch", e.g. `hello@nikkeinexus.org`. The sign-up is stored either way. |

## Pages

Website pages live in `app/(site)` and share the navy header and footer. Map
pages and every API route of the map live in `app/(map)/counts`. The `/counts`
prefix is set once, in `lib/paths.ts`.

| Path | What it is |
| --- | --- |
| `/` | Home: the vision, "Why now?", the live map and the "Get involved" form. |
| `/programs` | The three programs and the featured series. |
| `/about` | The founding board. |
| `/faq` | Frequently asked questions. |
| `/support-us` | The "Stay in touch" form. |
| `/immigrantinfluencer` | The My Immigrant Influencer series and its videos. |
| `/counts` | What Nikkei Counts is, with the live map set into the page. |
| `/counts/map` | The full map. Anyone can look; signing in adds yourself and lets you post events for review. |
| `/counts/map?signin=1` | Opens the sign-in panel on arrival. |
| `/counts/map?signin=1&next=/some/page` | After the email link is opened, sends the person on to `/some/page` (same-origin paths only). |
| `/counts/embed` | The map alone, for an iframe on another page. |
| `/counts/moderate` | The moderators' queue. |
| `/counts/api/stats` | `{ "people": number }`, cached for 5 minutes. |
| `/api/signups` | Receives the website's two forms. |

`next.config.ts` redirects the addresses the earlier Wix website gave out
(`/blank-1`, `/blank`, `/blog`, `/groups`) to the page that replaced each one.

The website's words are in `lib/site`, one file per page. Its photos are in
`assets/site`, and the four series videos are in `public/media/influencer`.

The website is set in the two faces of the Nikkei Nexus mark: Times New Roman
for names and headings, Avenir for text. Neither may be hosted without a
licence, so `app/site-fonts.css` asks for the copy installed on the device and
falls back to an open face in `public/fonts`: STIX General, which keeps the
thin strokes and fine serifs of Times New Roman, and Gantari for Avenir. The
map keeps Archivo, which its labels are built from.

Lines the website draws (stakes, connectors, strings, strokes in a drawing)
all take their weight from `--line` in `app/theme.css`.

The Immigrant Influencer page takes videos through a form. The browser
uploads each video in parts straight into a private R2 bucket, then the site
emails `SIGNUP_NOTIFY_TO` a link that opens it. Make the bucket with
`scripts/setup-video-bucket.sh` and set the `VIDEO_R2_*` values in
`.env.example`. Until they are set, the page asks for the video by email.

Every action on the map lives in one dock centred on its bottom edge, and
every panel opens in the same place. A sign-in email lands on the full map
with `?place=1`, which starts placing a tag for somebody who has none.

`npm run e2e` tests the live site end to end in Chrome (`E2E_BASE_URL` points
it elsewhere). Without `SUPABASE_SERVICE_ROLE_KEY` it runs only the signed-out
checks, which write nothing. With the key in `.env.local`, it also makes two
throwaway accounts on Resend's test inbox, signs each in, places both tags,
posts an event for review, opens one card from the other account, and deletes
both accounts.
Reading a real sign-in email, the robot check on the video form and the
moderation queue stay manual.

To show the map on a page of the website, render `LiveMap` from
`components/site/counts/LiveMap.tsx`. It loads the map only when the page
scrolls near it. To show the map on some other site, use an iframe:

```html
<iframe src="https://www.nikkeinexus.org/counts/embed" title="Nikkei Counts map" loading="lazy" style="width:100%;height:480px;border:0"></iframe>
```

Only `NEXT_PUBLIC_HOST_URL` may frame it. If you add a `sandbox` attribute, it
needs `allow-scripts allow-same-origin allow-top-navigation-by-user-activation`.

## Database

Migrations are in `supabase/migrations`. Apply them in order with the
Supabase CLI (`supabase db push`) or the SQL editor. `0006_lock_down_tables.sql`
is the security model:

- The browser has no direct access to any table. Pins are read through the
  `public.map_pins` view (no owner, id or timestamps; coordinates rounded).
- Every write is a `security definer` function that reads the caller from
  `auth.uid()`, refuses banned accounts and takes from a daily quota under a
  lock: 30 pin edits, 10 reports, 5 events, 100 handle lookups, 60 geocoder
  lookups and 200 address searches.
- Pins are rounded to two decimals (about a kilometre) by a trigger, and an
  exact pin is refused.
- Email addresses live only in `auth.users`. Members cannot write to each
  other through the map.

`0007_website_signups.sql` stores the website's two forms in
`private.site_signups`. Only the server can add a row, through
`public.record_site_signup`, which keeps one row per person and form and stops
at 500 new rows a day. Read them in the Supabase table editor (schema
`private`).

`supabase/checks/security.sql` proves each of these. `npm run check:db` runs
it on PGlite; against a local Supabase stack run
`psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/checks/security.sql`.
It runs in a transaction that is rolled back.

## Moderators

Moderators are rows in `public.moderators`; nobody can add themselves. The
Nikkei Nexus admins listed in `NIKKEI_NEXUS_ADMINS` become moderators the first
time they open `/counts/moderate` signed in with that address, and they get
every moderator email even before then. To add somebody else, ask them to sign
in once (so they have an account), then run in the SQL editor:

```sql
insert into public.moderators (user_id)
select id from auth.users where email = 'board.member@example.org'
on conflict do nothing;
```

To remove one: `delete from public.moderators where user_id = (select id from auth.users where email = '…');`
Taking an admin off the list does not remove the row, so do both.

Every event waits for review. Moderators get an email when one is posted and
when a pin is reported. They work the queue at `/counts/moderate`, where they
approve or turn down events (the poster gets an email either way, with the
admin's note if they wrote one), and remove a reported pin, or remove it and
ban the owner (the ban blocks every write and the sign-in itself). To lift a ban:

```sql
delete from private.banned_accounts where user_id = '…';
```

and unban the user under Authentication, Users.

## Supabase settings to switch on

- Authentication, Attack Protection: enable CAPTCHA with Cloudflare Turnstile
  and paste the Turnstile secret key.
- Authentication, Rate Limits: keep sign-in emails low (for example 30 an
  hour) and OTP requests per IP low.
- Authentication, Hooks: set "Before User Created" to the Postgres function
  `public.hook_reject_disposable_email`.
- Authentication, Emails, SMTP Settings: send through Resend
  (`smtp.resend.com`, port 465, username `resend`, a sending-only API key).
  Supabase only lets you edit templates once custom SMTP is on.
- Authentication, Emails, Templates: "Magic link or OTP" and "Confirm sign
  up" both show `{{ .Token }}` and link to
  `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email`. The map spends
  the token in the browser (`lib/auth/emailLink.ts`), so a mail scanner such
  as Proofpoint that opens the link first does not use it up.
- Authentication, URL Configuration: Site URL
  `https://www.nikkeinexus.org/counts/map`, and add
  `https://www.nikkeinexus.org/counts/map**` to Redirect URLs.
