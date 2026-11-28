<script setup lang="ts">
import LegalDocument from '../components/LegalDocument.vue'
import { PRIVACY } from '../data/legal'
</script>

<template>
  <LegalDocument :doc="PRIVACY" />
</template>
