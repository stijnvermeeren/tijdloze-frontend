<template lang="pug">
div.tabs-container
  v-tabs.mb-6(show-arrows)
    v-tab(v-for='tab in tabs' :key='tab.to' :to="tab.to" exact)
      div {{tab.title}}
      div.subtitle(v-if="tab.subtitle") ({{tab.subtitle}})
  slot
</template>

<script setup lang="ts">
import type { TabItem } from '~/types/tabs'

defineProps<{
  tabs: TabItem[]
}>()
</script>

<style scoped>
.tabs-container {
  margin: 20px 0;
}

.v-tabs {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.25);
}

:deep(.v-btn) {
  font-weight: bold;
}

:deep(.v-btn__content) {
  flex-direction: column;
}

.subtitle {
  font-weight: normal;
  font-size: 80%;
}

:deep(.v-tab__slider) {
  opacity: 0;
}
:deep(.v-tab--selected .v-tab__slider) {
  opacity: 1;
  height: 2px;
}
</style>