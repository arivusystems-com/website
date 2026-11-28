<script setup lang="ts">
// `dark` = the logo sits on a dark background (uses the light variant of the official SVG).
import { useRoute } from 'vue-router'
defineProps<{ dark?: boolean }>()
const route = useRoute()
// already on the home page: the router won't navigate, so scroll up ourselves
const top = () => {
  if (route.path === '/' && !route.hash) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <RouterLink to="/" class="group inline-flex items-center" aria-label="Arivu home" @click="top">
    <img
      :src="dark ? '/logo/Logo_word_light.svg' : '/logo/Logo_word_dark.svg'"
      alt="Arivu"
      width="1050"
      height="550"
      class="h-11 w-auto transition-transform duration-500 group-hover:scale-105"
    />
  </RouterLink>
</template>
