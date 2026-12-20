# Arivu Marketing Website

Vue 3 + Vite + Tailwind CSS 4 + TypeScript (same stack as the Arivu product). No animation library: everything is CSS and small composables.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Pages

Routing is `vue-router` (history mode). Routes and page titles live in `src/router.ts`; each page is a short file in `src/pages/` that stacks the section components.

| Route | Page | Sections |
|-------|------|----------|
| `/` | `HomePage` | Hero, Marquee, Chaos-to-clarity, Explore cards, Founder's Launch |
| `/product` | `ProductPage` | Platform, One record, Quote to cash, Astra, Trust, Founder's Launch |
| `/solutions` | `SolutionsPage` | Hero matrix, industry picker, Founder's Launch |
| `/solutions/:industry` | `IndustryPage` | Hero, today vs Arivu, day in the life, apps, price link, other industries, Founder's Launch |
| `/partnership` | `PartnershipPage` | Partner types, why partner, contact |
| `/pricing` | `PricingPage` | Price builder, FAQ, Founder's Launch |
| `/blog` | `BlogPage` | Post list from `src/data/posts.ts` |

Because the URLs are real paths, the host must serve `index.html` for any unknown path (an SPA fallback), otherwise a refresh on `/pricing` returns a 404. On Vercel that rewrite lives in `vercel.json`.

## SEO

- Canonical host: `https://www.arivusystems.com`
- `robots.txt` is in `public/`
- `sitemap.xml` is in `public/`; keep it in sync with the public routes in `src/data/seo.ts`
- Page titles, descriptions, canonicals and share tags are applied in `src/seo.ts`
- Submit `https://www.arivusystems.com/sitemap.xml` in Google Search Console after deploy

## Where to edit

| What | File |
|------|------|
| Demo / trial / login / blog / legal URLs | `src/data/apps.ts` |
| App names, colours, icons | `src/data/apps.ts` |
| Prices, seats, GST, founder spots | `src/data/pricing.ts` |
| Industry copy, steps, "today vs Arivu" rows, customer quote | `src/data/industries.ts` |
| FAQ copy | `src/data/faqs.ts` |
| Blog posts | `src/data/posts.ts` |
| Partnership copy | `src/pages/PartnershipPage.vue` |
| Which sections a page shows | `src/pages/*.vue` |
| Nav and footer links | `src/components/NavBar.vue`, `src/components/SiteFooter.vue` |
| Brand colours, fonts, keyframes | `src/style.css` |
| Logos | `public/logo/` (official SVGs from arivusystems.com) |

## Before launch

- `src/data/pricing.ts`: per-app prices are **placeholders** inside the ₹149–₹499 range from the architecture doc. Replace with the real catalog.
- `TRIAL_URL` currently points to the demo form (`app.arivusystems.com/demo`). Split it if a self-serve signup exists.
- Industry pages are **draft copy** written from what the apps do. The "How it usually runs" side of each comparison is general, not customer research. Have each reviewed.
- Industry pages have no customer proof yet. Add a real, approved `proof` quote to an industry in `src/data/industries.ts` and the block appears.
- The Astra chat answer and the Priya / Acme examples are illustrative.
- The Partnership page is **draft copy** with no programme terms (margins, tiers). Its CTAs go to the demo form until a partner contact exists.
- `src/data/posts.ts` is empty, so the Blog page shows a "coming soon" state that links to the existing blog.
