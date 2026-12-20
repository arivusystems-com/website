import type { RouteLocationNormalized } from 'vue-router'
import { FAQS } from './data/faqs'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  OG_IMAGE_URL,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from './data/seo'

const upsertMeta = (selector: string, create: () => HTMLMetaElement, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.content = content
}

const namedMeta = (name: string, content: string) =>
  upsertMeta(`meta[name="${name}"]`, () => {
    const el = document.createElement('meta')
    el.name = name
    return el
  }, content)

const propertyMeta = (property: string, content: string) =>
  upsertMeta(`meta[property="${property}"]`, () => {
    const el = document.createElement('meta')
    el.setAttribute('property', property)
    return el
  }, content)

const canonicalLink = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

const jsonLd = (data: unknown) => {
  let el = document.head.querySelector<HTMLScriptElement>('script#seo-jsonld')
  if (!el) {
    el = document.createElement('script')
    el.id = 'seo-jsonld'
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

const faqSchema = () => ({
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
})

export function applySeo(to: RouteLocationNormalized) {
  const title = typeof to.meta.title === 'string' ? to.meta.title : DEFAULT_TITLE
  const description = typeof to.meta.description === 'string' ? to.meta.description : DEFAULT_DESCRIPTION
  const notFound = to.name === 'not-found'
  const url = absoluteUrl(to.path)

  document.title = title
  namedMeta('description', description)
  namedMeta('robots', notFound ? 'noindex, nofollow' : 'index, follow')
  canonicalLink(url)

  propertyMeta('og:type', 'website')
  propertyMeta('og:site_name', SITE_NAME)
  propertyMeta('og:title', title)
  propertyMeta('og:description', description)
  propertyMeta('og:url', url)
  propertyMeta('og:image', OG_IMAGE_URL)
  propertyMeta('og:image:width', '1200')
  propertyMeta('og:image:height', '630')
  propertyMeta('og:locale', 'en_IN')

  namedMeta('twitter:card', 'summary_large_image')
  namedMeta('twitter:title', title)
  namedMeta('twitter:description', description)
  namedMeta('twitter:image', OG_IMAGE_URL)

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      name: 'Arivu Systems',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/logo/Logo_word_dark.svg`,
      email: 'hello@arivusystems.com',
    },
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    {
      '@type': 'WebPage',
      name: title,
      description,
      url,
    },
  ]
  if (to.name === 'home' || to.name === 'pricing') graph.push(faqSchema())
  jsonLd({ '@context': 'https://schema.org', '@graph': graph })
}
