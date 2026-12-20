<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const EMBED_ORIGIN = 'https://app.arivusystems.com'
const CSS_HREF = `${EMBED_ORIGIN}/embed/headless-blocks.css`
const SCRIPT_SRC = `${EMBED_ORIGIN}/embed/headless-blog.js`
const ORG = 'blog_pub_8bd1403310c939b16d289ed6825a5549'
const PATH_PREFIX = '/blog/'

declare global {
  interface Window {
    ArivuHeadlessBlog?: {
      mount: (config: {
        org: string
        target: string
        apiOrigin: string
        pathPrefix: string
        pathname?: string
      }) => Promise<unknown>
    }
  }
}

const route = useRoute()
const managedLinks: HTMLLinkElement[] = []
let loadScriptPromise: Promise<void> | null = null

function ensureStyles() {
  if (
    document.querySelector(`link[href="${CSS_HREF}"]`) ||
    document.querySelector('link[data-arivu-headless-blocks-css]')
  ) {
    return
  }

  const preload = document.createElement('link')
  preload.rel = 'preload'
  preload.as = 'style'
  preload.href = CSS_HREF
  document.head.appendChild(preload)
  managedLinks.push(preload)

  const stylesheet = document.createElement('link')
  stylesheet.rel = 'stylesheet'
  stylesheet.href = CSS_HREF
  stylesheet.setAttribute('data-arivu-headless-blocks-css', 'true')
  document.head.appendChild(stylesheet)
  managedLinks.push(stylesheet)
}

function ensureScript() {
  if (window.ArivuHeadlessBlog?.mount) return Promise.resolve()
  if (loadScriptPromise) return loadScriptPromise

  loadScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="/embed/headless-blog.js"]:not([src*="headless-blog-list"]):not([src*="headless-blog-post"])',
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Arivu blog embed')), {
        once: true,
      })
      return
    }

    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Arivu blog embed'))
    document.body.appendChild(script)
  })

  return loadScriptPromise
}

function mountConfig() {
  return {
    org: ORG,
    target: '#arivu-blog',
    apiOrigin: EMBED_ORIGIN,
    pathPrefix: PATH_PREFIX,
    pathname: route.path,
  }
}

async function mountBlog() {
  const target = document.querySelector('#arivu-blog')
  if (target) target.innerHTML = ''
  await nextTick()

  ensureStyles()
  await ensureScript()

  if (!window.ArivuHeadlessBlog?.mount) {
    throw new Error('Arivu blog embed failed to initialize')
  }

  await window.ArivuHeadlessBlog.mount(mountConfig())
}

onMounted(() => {
  void mountBlog()
})

watch(
  () => route.fullPath,
  () => {
    if (!route.path.startsWith('/blog')) return
    void mountBlog()
  },
)

onBeforeUnmount(() => {
  const target = document.querySelector('#arivu-blog')
  if (target) target.innerHTML = ''
  for (const link of managedLinks) link.remove()
  managedLinks.length = 0
})
</script>

<template>
  <section class="relative px-5 pb-16 pt-28 sm:pb-20 sm:pt-36">
    <div class="mx-auto max-w-6xl">
      <div id="arivu-blog" />
    </div>
  </section>
</template>
