import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { vReveal } from './composables/useReveal'
import './style.css'

const app = createApp(App).use(router).directive('reveal', vReveal)

// Routes are lazy-loaded. Mounting before the first route's chunk has arrived renders the
// shell with an empty <RouterView />, so the footer flashes right under the nav. Wait for it.
router.isReady().then(() => app.mount('#app'))

// On a reload the router puts the reader back where they were. Fonts and the scaled product
// window then shift the layout a little, so re-apply once things have settled, unless the
// reader has already moved.
const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
if (nav?.type === 'reload') {
  router.isReady().then(() => {
    const saved = (history.state?.scroll as { top?: number } | undefined)?.top ?? 0
    if (saved <= 0) return
    let moved = false
    const mark = () => (moved = true)
    ;['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, mark, { once: true, passive: true }))
    const again = () => !moved && window.scrollTo({ top: saved, left: 0, behavior: 'instant' as ScrollBehavior })
    document.fonts?.ready.then(again)
    window.addEventListener('load', () => setTimeout(again, 50), { once: true })
  })
}
