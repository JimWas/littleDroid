# Vercel setup — jimwashkau.com

Last checked: 2026-12-15

This is the checklist for the Vercel project that serves **jimwashkau.com**.
It also explains how changes in this `littleDroid` repo reach the live site.
Keep real secret values out of this file.

## Project settings

| Setting | Value |
| --- | --- |
| Vercel team | `jimwas-projects` |
| Vercel project | `jimwashkau` |
| Connected Git repository | `JimWas/jimwashkau-site` |
| Production branch | `main` |
| Root Directory | `jimwashkau-site` |
| Framework Preset | Vite |
| Install Command | `npm install` (default) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js version | 22.x |

Useful links:

- Project: https://vercel.com/jimwas-projects/jimwashkau
- General settings: https://vercel.com/jimwas-projects/jimwashkau/settings/general
- Build & Deployment: https://vercel.com/jimwas-projects/jimwashkau/settings/build-and-deployment
- Environment Variables: https://vercel.com/jimwas-projects/jimwashkau/settings/environment-variables
- Git / Deploy Hooks: https://vercel.com/jimwas-projects/jimwashkau/settings/git
- Domains: https://vercel.com/jimwas-projects/jimwashkau/settings/domains

The site repo is a monorepo: the app and its `package.json` live under
`jimwashkau-site/`, so that folder must be the Vercel Root Directory.

The build runs `node scripts/sync-nursery.mjs` before Vite. That script clones
`JimWas/littleDroid` `main` into `jimwashkau-site/vendor/littleDroid` and Vite
aliases `little-droid` to that folder. Nothing needs to be copied into the site
repo by hand.

## Domains

- Production domain: `www.jimwashkau.com`
- Apex domain: `jimwashkau.com` → redirects to `https://www.jimwashkau.com/`

## Environment variables

Set these in **Project → Settings → Environment Variables**. Set them for
**Production** at minimum; add the same values to Preview if previews should
work too.

| Variable | Required | Used by | Notes |
| --- | --- | --- | --- |
| `SITE_GPS_API_KEY` | Yes for GPS telemetry | `POST /api/location` | The sender must pass this same value as the `X-API-KEY` header. |
| `BLOB_READ_WRITE_TOKEN` | Yes for production GPS storage | `/api/location` storage | Add a Vercel Blob store to the project; Vercel supplies the token. Without it, the API falls back to a local `.data/location-log.json`, which is not durable on Vercel. |
| `STRIPE_SECRET_KEY` | Yes for DiskSpaceMatrix checkout | `/api/create-diskspacematrix-checkout`, `/api/stripe-webhook` | Stripe secret key. Checkout returns an error when this is missing. |
| `STRIPE_WEBHOOK_SECRET` | Yes for the Stripe webhook | `/api/stripe-webhook` | Signing secret for the webhook endpoint. |
| `GITHUB_TOKEN` | Yes for the Stripe webhook | `/api/stripe-webhook` | Server-side token allowed to invite a paid buyer to the private `JimWas/DiskSpaceMatrix` repo. Use a token with collaborator/admin permission for that repo. |
| `STRIPE_DISKSPACEMATRIX_PRICE_ID` | Optional | `/api/create-diskspacematrix-checkout` | Falls back to the price ID in the source. Set only if the price changes. |
| `PUBLIC_SITE_URL` | Optional | Checkout success/cancel URLs | Defaults to `https://www.jimwashkau.com`. |
| `LITTLEDROID_REF` | Optional | `scripts/sync-nursery.mjs` during the build | Branch, tag, or SHA of littleDroid to clone. Defaults to `main`. |

Notes:

- **No Vercel environment variable is needed for the littleDroid nursery itself.**
  It is built into the static site from the `littleDroid` repo at build time.
- `VERCEL_DEPLOY_HOOK` is **not** a Vercel environment variable. It is a GitHub
  Actions repository secret in `JimWas/littleDroid` — see the next section.
- After changing an environment variable, redeploy for the new value to take
  effect.
- In Stripe, the webhook endpoint is
  `https://www.jimwashkau.com/api/stripe-webhook`, listening for
  `checkout.session.completed`. Its signing secret goes into
  `STRIPE_WEBHOOK_SECRET`.

## Automatic deploy from littleDroid

### Preferred: a Vercel Deploy Hook

`littleDroid/.github/workflows/publish-site.yml` runs on every push to `main`.
If the repository secret `VERCEL_DEPLOY_HOOK` exists, it sends a POST to that
URL, which tells Vercel to redeploy the `jimwashkau` project.

One-time setup:

1. In Vercel, open the `jimwashkau` project → **Settings → Git → Deploy Hooks**.
2. Create a hook named `littleDroid publish` for branch `main`.
3. Copy the generated URL.
4. In GitHub, open `JimWas/littleDroid` → **Settings → Secrets and variables →
   Actions → New repository secret**.
5. Name it exactly **`VERCEL_DEPLOY_HOOK`** and paste the URL as the value.

From the terminal the last step is:

```bash
gh secret set VERCEL_DEPLOY_HOOK --repo JimWas/littleDroid
# Paste the Deploy Hook URL at the prompt.
```

Verify the secret exists (values are never shown):

```bash
gh secret list --repo JimWas/littleDroid
```

Then push any commit to littleDroid `main`, or re-run the latest **Publish
nursery** workflow. Its “Redeploy jimwashkau.com” step should no longer print
`VERCEL_DEPLOY_HOOK is not set`.

### Fallback: the site repo’s scheduled refresh

`JimWas/jimwashkau-site` has a workflow named **Refresh nursery**
(`.github/workflows/refresh-nursery.yml`). It runs on GitHub’s schedule at
`:17` and `:47` every hour (UTC), and can also be run manually. It writes the
littleDroid `main` SHA into `jimwashkau-site/nursery-revision.txt`, commits that
to the site repo, and that commit makes Vercel build the site.

Run it manually whenever a littleDroid change needs to go live immediately and
the Deploy Hook is not available:

```bash
gh workflow run refresh-nursery.yml --repo JimWas/jimwashkau-site --ref main
gh run list --repo JimWas/jimwashkau-site --workflow refresh-nursery.yml --limit 3
```

A Vercel **Redeploy** of the latest production deployment also works in a
pinch, because the build itself clones the latest littleDroid `main`.

### Deploy flow at a glance

```text
push to littleDroid main
  → Publish nursery workflow
  → POST secrets.VERCEL_DEPLOY_HOOK
  → Vercel redeploys the jimwashkau project
  → build clones littleDroid main and bundles the nursery

fallback when the hook is missing:
  GitHub schedule / manual refresh
  → commit nursery-revision.txt in jimwashkau-site main
  → Vercel detects the commit and builds the site
```

## Checking a deployment

1. LittleDroid → **Actions → Publish nursery** should be green. If its log says
   `VERCEL_DEPLOY_HOOK is not set`, add the secret above.
2. jimwashkau-site → **Actions → Refresh nursery** should be green if that
   route was used.
3. Vercel → `jimwashkau` → **Deployments** should show the newest Production
   deployment as **Ready**.
4. Hard-refresh `https://www.jimwashkau.com/bb8` and `…/bb9`. The URL path is
   the droid picker; `?droid=bb9e` also works.

If a deployment is slow or stale:

- Check that the latest commit exists on `jimwashkau-site` `main`
  (`nursery-revision.txt` should show the littleDroid SHA).
- Re-run the Refresh nursery workflow (command above).
- Confirm `VERCEL_DEPLOY_HOOK` is listed in littleDroid’s GitHub Actions secrets.
- In Vercel, check the latest Production deployment’s build log for
  `Nursery source: littleDroid <sha> (main)`.
