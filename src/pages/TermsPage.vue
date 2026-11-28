<script setup lang="ts">
import LegalDocument from '../components/LegalDocument.vue'
import { TERMS } from '../data/legal'
</script>

<template>
  <LegalDocument :doc="TERMS" />
</template>
