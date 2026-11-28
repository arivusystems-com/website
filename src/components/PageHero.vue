<script setup lang="ts">
// Header for every inner page: one <h1>, an eyebrow, a lede and optional actions in the slot.
// An optional `visual` slot adds a graphic beside the copy on large screens.
defineProps<{ eyebrow: string; title: string; accent?: string; lede: string }>()
</script>

<template>
  <header class="relative isolate overflow-hidden px-5 pb-6 pt-28 sm:pt-40">
    <div class="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" aria-hidden="true">
      <div class="absolute -left-32 top-0 size-[30rem] rounded-full bg-sales/20 blur-[110px]" style="animation: blob 18s ease-in-out infinite" />
      <div class="absolute right-[-8rem] top-10 size-[26rem] rounded-full bg-marketing/15 blur-[110px]" style="animation: blob 22s ease-in-out infinite reverse" />
    </div>
    <div class="mx-auto grid max-w-6xl items-center gap-12" :class="$slots.visual ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8' : ''">
      <div>
        <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-mute" style="animation: rise 0.9s 0.05s cubic-bezier(0.2, 0.8, 0.2, 1) both">{{ eyebrow }}</p>
        <h1 class="max-w-4xl text-balance font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-extrabold leading-[0.95]" style="animation: rise 0.9s 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) both">
          {{ title }} <span v-if="accent" class="gradient-text">{{ accent }}</span>
        </h1>
        <p class="mt-6 max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg" style="animation: rise 0.9s 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) both">{{ lede }}</p>
        <div v-if="$slots.default" class="mt-8 flex max-w-xs flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center [&>.btn]:justify-center" style="animation: rise 0.9s 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both">
          <slot />
        </div>
      </div>
      <div v-if="$slots.visual" class="hidden lg:block" style="animation: pop 0.9s 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both">
        <slot name="visual" />
      </div>
    </div>
  </header>
</template>
