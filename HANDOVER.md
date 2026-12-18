# Handover: eedresearch.com

Handover notes for whoever takes over the EED Research Institute website.
[README.md](README.md) is the full technical reference: setup, environment
variables, Prismic models, images and deployment. This file covers the
current state, the decisions behind it, what you need access to, and the
open items.

Last updated: 18 December 2026.

## 1. Current state

- **Live site:** https://eedresearch.com. It runs the Next.js app in
  [`nextjs-app/`](nextjs-app/).
- **Code:** https://github.com/lyomu/eed, branch `main`. `main` is in sync
  with GitHub. The `homepage-hero-refresh` and `copy-and-image-update`
  branches are fully merged and can be deleted.
- **Content:** Prismic repository `eri-website-repo`.
- **Deploys are manual.** Pushing to GitHub does not update the site. See
  [README › Deployment](README.md#deployment). Before you change anything,
  compare the server checkout (`git log -1` in `/var/www/apps/eed`) with
  `main` to confirm the latest commits are live.

## 2. Access to transfer

Get each of these from the outgoing maintainer, and rotate any shared
secrets after the handover.

| What | Details |
| --- | --- |
| GitHub | Admin on `lyomu/eed`, or a transfer of the repository to the organisation's account |
| DigitalOcean | Account access, plus root SSH to the Droplet `ubuntu-s-1vcpu-1gb-fra1-01` (164.92.142.118). Add your own SSH key and remove the previous maintainer's. |
| Prismic | Owner or admin on `eri-website-repo` |
| Domain / DNS | Registrar and DNS for `eedresearch.com`. TLS is Let's Encrypt on the Droplet and renews itself. |
| Secrets | `/var/www/apps/eed/nextjs-app/.env.local` on the server (not in Git). After rotating `PRISMIC_WEBHOOK_SECRET`, update the Prismic webhook to match. |

## 3. Server facts not in the README

- **The Droplet is shared.** It also serves `eedadvisory.com`,
  `dev.eedadvisory.com`, WordPress and MySQL through the same Apache. After
  every deploy, check that those sites still respond.
- PM2 process `eed-nextjs`, port 3001, managed by the systemd unit
  `pm2-root`, so it survives reboots.
- Node 22 is installed under `/usr/local/lib/nodejs/` and symlinked into
  `/usr/local/bin`. Node 20 is kept beside it as a rollback. The Prismic
  packages need Node 22 or later.
- The server has about 1 GB of RAM. Builds only succeed because of a 2 GB
  swapfile, which is set in `/etc/fstab`. Run `free -h` before `npm run build`.
- **How to spot the fallback:** if `NEXT_PUBLIC_PRISMIC_ENVIRONMENT` is
  missing at build time, the site serves the bundled fallback content. That
  content looks almost identical to the Prismic content. To check, look for
  `prismic.io` image URLs in the page HTML.
- `.env.local` is chmod 600. Keep it that way.

## 4. Where each kind of content lives

This changed recently, and parts of the README now describe the old setup
(see section 6).

| Content | Source of truth | How to change it |
| --- | --- | --- |
| Page sections, navigation, footer | Prismic (`site_page`, `site_settings`) | Edit and publish in Prismic. Each route falls back to built-in markup if no page is published. |
| **Research portfolio** | **Code only:** `PUBLICATIONS` in [`lib/mock-content.ts`](nextjs-app/lib/mock-content.ts) | Edit the file, commit and deploy. Prismic `research_publication` documents are **ignored** (commit `fe94f34`). |
| **Blog posts** | **Both.** Posts in `BLOG_POSTS` in `lib/mock-content.ts` always show and override a Prismic post with the same slug. Prismic posts show unless listed in `HIDDEN_POSTS` in [`lib/cms.ts`](nextjs-app/lib/cms.ts). | For a code post, edit the file. For a Prismic post, publish it in Prismic and make sure its slug is not in `HIDDEN_POSTS`. |
| Pillar pages (WASH, Energy, Climate, Agriculture) | Mostly code: [`lib/pillars-data.ts`](nextjs-app/lib/pillars-data.ts) | Edit and deploy |
| Team | Code: [`lib/team-data.ts`](nextjs-app/lib/team-data.ts) | Edit and deploy |
| Banner images | [`components/SitePage.tsx`](nextjs-app/components/SitePage.tsx) overrides first, then Prismic | See [README › Images](README.md#images) |

**Recent decisions:**

- On 16 December 2026 the portfolio was moved off Prismic, so the site
  always matches the checked-in list.
- The same day, a change to serve blog posts from Prismic was reverted
  (`e4bc0c5`), so the mixed code-plus-Prismic behaviour above is intended.
- Decide with the client whether content should eventually live fully in
  Prismic, so editors can work without a developer, or stay in code.

## 5. Open items

1. **The contact and inquiry forms send no email.** Submissions are
   validated and then thrown away. See the `TODO`s in
   `app/api/contact/route.ts` and `app/api/inquiry/route.ts`. Choose a
   provider (Resend is suggested), add its API key to `.env.local`, and
   build the sending step. Until then, consider showing an email address
   instead of the forms.
2. **Check the Prismic preview and webhook in the dashboard.** These can only
   be set there:
   - Preview: `https://eedresearch.com`, route `/api/preview`.
   - Webhook: `https://eedresearch.com/api/revalidate`, triggered on publish
     and unpublish, with the server's `PRISMIC_WEBHOOK_SECRET`.

   Without the webhook, published changes take about 60 seconds to appear.
3. **Image licences.** Several banners are AI-generated: `hero-home-solar`,
   `hero-solar-irrigation`, `hero-about-geothermal`, `hero-team-gold` and
   `hero-portfolio-grid`. Confirm the client is happy with them, or replace
   them with licensed photos. Credits are in the README.
4. **Delete one of the two app folders.** [`nextjs-app-google-sans/`](nextjs-app-google-sans/)
   was a font comparison copy. It has not been updated since 27 November and
   is now well out of date. Delete it, unless the client picks Google Sans,
   in which case port the font change into `nextjs-app/` rather than
   swapping folders.
5. **Remove the stale Prismic entries.** The `research_publication`
   documents in Prismic are now unused. Unpublish them, or remove the type,
   so editors are not confused.
6. **No automated tests or CI.** Checks are manual:
   `npx tsc --noEmit && npm run lint` in `nextjs-app/`.
7. **Consider moving off the shared 1 GB Droplet.** Builds on it are fragile
   and put the other sites at risk. Options include building elsewhere and
   copying `.next/` across, a larger Droplet, or Vercel (the README has
   notes).

## 6. README sections now out of date

- *Content management › What editors control* says `research_publication`
  controls the portfolio. It no longer does (see section 4).
- *Known gaps* says the portfolio shows the bundled list only until the
  entries are published in Prismic. It now always shows the bundled list.
- *Scripts*: `migrate-publications.mjs` is no longer relevant to the live
  site.

## 7. First-day checklist

- [ ] Get every item in section 2 and rotate the secrets
- [ ] SSH in and run `pm2 status`, `free -h` and `git -C /var/www/apps/eed log -1`
- [ ] Run the site locally (README › Getting started)
- [ ] Do a trivial deploy end to end, then check all the sites on the Droplet respond
- [ ] Confirm the Prismic preview and webhook (open item 2)
- [ ] Agree priorities for the open items with the client
