import { INDUSTRIES } from './industries'

/** Canonical host. Apex already redirects here. */
export const SITE_URL = 'https://www.arivusystems.com'
export const SITE_NAME = 'Arivu'
export const OG_IMAGE_PATH = '/og.png'
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`

export const DEFAULT_TITLE = 'Arivu | One customer. Every app.'
export const DEFAULT_DESCRIPTION =
  'Arivu is the business platform where Sales, Helpdesk, Audit, Inventory and Marketing share one customer record. Pick your apps, pay per seat in ₹, start a 14-day trial.'

/** Paths that belong in the sitemap and should return the SPA shell. */
export const PUBLIC_PATHS = [
  '/',
  '/product',
  '/solutions',
  ...INDUSTRIES.map((industry) => `/solutions/${industry.key}`),
  '/partnership',
  '/pricing',
  '/blog',
  '/help',
  '/privacy',
  '/terms',
  '/contact',
] as const

export function canonicalPath(path: string) {
  const clean = (path.split('?')[0] ?? '/').split('#')[0] || '/'
  if (clean !== '/' && clean.endsWith('/')) return clean.slice(0, -1)
  return clean
}

export function absoluteUrl(path: string) {
  const clean = canonicalPath(path)
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean}`
}

export function sitemapXml(lastmod = new Date().toISOString().slice(0, 10)) {
  const urls = PUBLIC_PATHS.map(
    (path) => `  <url>\n    <loc>${absoluteUrl(path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
  ).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
