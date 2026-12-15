<template lang="pug">
.page-heading
  h2 {{ title }}
  nuxt-link(:to='methodologyLink')
    v-btn(rounded variant="tonal" size="small" :prepend-icon="mdiInformationOutline") Methodologie
</template>

<script setup lang="ts">
import { mdiInformationOutline } from '@mdi/js'

defineProps<{
  title: string
  methodologyLink: string
}>()
</script>

<style scoped>
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
