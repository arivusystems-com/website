import { createRouter, createWebHistory } from 'vue-router'
import { industryByKey } from './data/industries'

const SUFFIX = 'Arivu'

/** Page titles and descriptions live next to the routes so they stay in sync with the nav. */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./pages/HomePage.vue'),
      meta: {
        title: 'Arivu | One customer. Every app.',
        description:
          'Arivu is the business platform where Sales, Helpdesk, Audit, Inventory and Marketing share one customer record. Pick your apps, pay per seat in ₹, start a 14-day trial.',
      },
    },
    {
      path: '/product',
      name: 'product',
      component: () => import('./pages/ProductPage.vue'),
      meta: {
        title: `Product | ${SUFFIX}`,
        description: 'Seven apps on one customer record: Sales, Helpdesk, Audit, Inventory, Marketing, Portal and Learning, and what each one does.',
      },
    },
    {
      path: '/solutions',
      name: 'solutions',
      component: () => import('./pages/SolutionsPage.vue'),
      meta: {
        title: `Solutions | ${SUFFIX}`,
        description: 'How retail, real estate, education, healthcare, services and more run on Arivu.',
      },
    },
    {
      // title and description are filled in per industry by the guard below
      path: '/solutions/:industry',
      name: 'industry',
      component: () => import('./pages/IndustryPage.vue'),
      props: true,
    },
    {
      path: '/partnership',
      name: 'partnership',
      component: () => import('./pages/PartnershipPage.vue'),
      meta: {
        title: `Partnership | ${SUFFIX}`,
        description: 'Implement, resell or build on Arivu. Partner with us to bring one customer record to more businesses.',
      },
    },
    {
      path: '/pricing',
      name: 'pricing',
      component: () => import('./pages/PricingPage.vue'),
      meta: {
        title: `Pricing | ${SUFFIX}`,
        description: 'Per-seat pricing in ₹ plus the apps you switch on. Build your price, start a 14-day trial.',
      },
    },
    {
      path: '/blog',
      name: 'blog',
      component: () => import('./pages/BlogPage.vue'),
      meta: {
        title: `Blog | ${SUFFIX}`,
        description: 'Product updates, guides and stories from the Arivu team.',
      },
    },
    {
      path: '/help',
      name: 'help',
      component: () => import('./pages/HelpPage.vue'),
      meta: {
        title: `Help center | ${SUFFIX}`,
        description: 'Guides and answers for every Arivu app. Coming soon.',
      },
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('./pages/PrivacyPage.vue'),
      meta: {
        title: `Privacy Policy | ${SUFFIX}`,
        description: 'How Arivu Systems collects, uses, shares and protects information.',
      },
    },
    {
      path: '/terms',
      name: 'terms',
      component: () => import('./pages/TermsPage.vue'),
      meta: {
        title: `Terms of Service | ${SUFFIX}`,
        description: 'The terms that govern your use of the Arivu Systems website, platform and services.',
      },
    },
    {
      path: '/contact',
      name: 'contact',
      component: () => import('./pages/ContactPage.vue'),
      meta: {
        title: `Contact | ${SUFFIX}`,
        description: 'Questions about Arivu, pricing or partnering? Send us a message and we will reply in under an hour.',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('./pages/NotFoundPage.vue'),
      meta: { title: `Page not found | ${SUFFIX}` },
    },
  ],
  scrollBehavior(to, from, saved) {
    // back / forward / reload: put the reader exactly where they were
    if (saved) return { ...saved, behavior: 'instant' }
    // in-page anchors (e.g. /#record) scroll smoothly, clear of the fixed header
    if (to.hash) return { el: to.hash, top: 80, behavior: from.name && from.path === to.path ? 'smooth' : 'instant' }
    // a different page starts at the top; the same page (e.g. logo click) is handled by the caller
    return { top: 0, left: 0, behavior: 'instant' }
  },
})

// /solutions/:industry only exists for known industries; anything else is a 404.
router.beforeEach((to) => {
  if (to.name !== 'industry') return
  const ind = industryByKey(String(to.params.industry))
  if (!ind) return { name: 'not-found', params: { pathMatch: to.path.slice(1).split('/') }, replace: true }
  to.meta.title = `${ind.name} | Solutions | ${SUFFIX}`
  to.meta.description = `${ind.name} on Arivu. ${ind.hero.lede}`
})

const descTag = () => {
  let el = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (!el) {
    el = document.createElement('meta')
    el.name = 'description'
    document.head.appendChild(el)
  }
  return el
}

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') document.title = to.meta.title
  if (typeof to.meta.description === 'string') descTag().content = to.meta.description
})

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    description?: string
  }
}
