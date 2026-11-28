<script setup lang="ts">
import PageHero from '../components/PageHero.vue'
</script>

<template>
  <PageHero eyebrow="404" title="This page" accent="isn't here." lede="The link may be old or mistyped. Try one of the main pages instead.">
    <RouterLink to="/" class="btn btn-primary">Back to home</RouterLink>
    <RouterLink to="/product" class="btn btn-ghost">See the product</RouterLink>
  </PageHero>
  <div class="h-40" />
</template>
