# Bay Seven Auto Works

An auto workshop and service center theme for Dhaka: symptom finder with likely causes, indicative estimate engine, maintenance packages, and a four-step booking with free pickup that hands off to WhatsApp with a reference ID.

**Live preview:** https://vimverselab-cms.github.io/auto-workshop/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/book`, `/diagnose`, `/packages`, `/policy`, `/service`, `/services`.

## What this theme does

A visitor starts with the **symptom finder** ("car pulls left when braking", "AC blows warm"), sees likely causes with a
confidence label and the recommended services with an **indicative estimate range**, then books with **free pickup** or a
workshop drop-off. The booking opens in **WhatsApp** with a reference ID such as `AW-261205-C2N6`; the workshop confirms
manually and sets the final bill after inspection. There is no backend, no payment gateway and no OBD integration.

| Page | Route | What it holds |
|---|---|---|
| Landing | `/` | hero with gauge and estimate card, trust marquee, symptom finder, services, packages, how it works, workshop, estimate table, pickup areas, reviews, FAQ |
| Services | `/services` | catalogue with system, price, duration and warranty filters, search, sort, "Show more", recently viewed |
| Service | `/service?id=brk-04` | spec strip, included / not included, symptoms, compatible models, FAQ, sticky estimate card, related services |
| Diagnose | `/diagnose` | system → up to 5 symptoms → note → result board (symptom → cause → service) with a running estimate |
| Packages | `/packages` | Basic / Standard / Full, comparison table, mileage suggestion |
| Book | `/book` | vehicle → work → handover → review, one error box, WhatsApp message, success screen, printable estimate sheet |
| Policy | `/policy#estimate` | privacy, terms, estimate & approval, warranty, pickup, cancellation tabs |

## Customise

| Change | Where |
|---|---|
| Headlines, paragraphs, buttons, hero and section photos | the CMS visual editor (stored in `content/data/*.json`) |
| Brand name, WhatsApp number, phone, address, hours, map link | `public/assets/js/config.js` |
| Inspection, express and outside-area pickup fees, labour rate, VAT | `config.js` → `fees`, `estimate` |
| Warranty months, pickup areas, max pickup distance, time slots, closed weekday | `config.js` → `warranty`, `pickup`, `slots`, `closedWeekdays` |
| Services, prices, durations, included items, FAQs | `public/assets/js/data.js` → `services` |
| Symptoms and likely causes | `data.js` → `symptoms` (each lists cause ids) and `causes` (each lists service ids) |
| Packages and the comparison rows | `data.js` → `packages`, `packageMatrix` |
| Car brands, models and their class | `data.js` → `brands` (class sets the price factor in `vehicleClasses`) |
| Reviews, FAQ, equipment, map pins | `data.js` → `reviews`, `faqs`, `equipment`, `areaPins` |
| Colours (light) | `content/globals/theme.json` in the CMS, or the `:root` variables in `public/assets/css/style.css` |
| Colours (dark), fonts, radius, shadows | `.dark` variables in `style.css`; Tailwind names in `public/assets/js/tailwind.config.js` |

Keep `refPrefix`, `whatsappNumber` (international format, no `+`) and the storage keys in `config.js` in step with your brand.

## How the estimate engine works

`public/assets/js/estimate.js` adds up each selected service's `priceFrom`–`priceTo`, multiplies by the vehicle class factor
(hatchback 0.95, sedan 1.0, SUV 1.15, van 1.2, large SUV 1.3), shows an estimated labour share from
`minutes × labourRatePerHour`, and adds the inspection fee, the express fee and the outside-area pickup fee when they apply.
The result is always a range and every screen labels it **indicative**: the final bill follows inspection and the customer's
approval on WhatsApp. The inspection fee is shown before submit and is adjusted against the repair when approved.

## How WhatsApp booking works

`book.js` validates every step, builds the message (customer, area, vehicle, work, symptoms, handover, estimate, fees,
acknowledgement, notes; under 1,800 characters), creates a reference ID (prefix + date + 4 characters) and opens
`https://wa.me/<number>?text=…` in a new tab. Nothing is sent until the customer presses send. The last 20 references are kept
in the browser. The draft, vehicle profile and an unfinished booking are saved in `localStorage` (keys `aw.*.v1`) so the
customer can resume.

## Images

Photos load from the Unsplash CDN in their original context (brakes show a disc and caliper, AC shows climate controls, and so
on). Each one is listed in [CREDITS.md](CREDITS.md). No manufacturer logos are used; car brands appear as text only.

## Sell this theme checklist

- Replace the brand name, WhatsApp number, phone, address and map link in `config.js`.
- Review every price range in `data.js` against your own costs and keep the "indicative" wording.
- Replace the sample reviews and technician with real ones, with permission.
- Swap photos for your own workshop shots where you can (the editor changes page images; card images are in `data.js`).
- Rewrite `/policy` with your own terms and have them checked.
- Test a booking end to end on a phone and confirm the WhatsApp message reaches the right number.

## 1. Fork

Open https://github.com/vimverselab-cms/auto-workshop and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Services, symptoms, packages, price ranges, WhatsApp number, fees, warranty and pickup areas | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
