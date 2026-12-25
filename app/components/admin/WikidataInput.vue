<template lang="pug">
div.d-flex
  v-text-field(v-model="wikidataId" label="Wikidata Id" hide-details)
  v-btn.ml-2(v-if='wikidataId' :icon="mdiOpenInNew" :href="visitUrl" target="_blank")
  v-btn.ml-2(v-if='query' :icon="mdiSearchWeb" :href="searchUrl" target="_blank")
</template>

<script setup lang="ts">
import {mdiOpenInNew, mdiSearchWeb} from "@mdi/js";
import {extractUrlValue} from "~/utils/extractUrlValue";

const wikidataId = defineModel<string>()

watch(wikidataId, (value) => {
  if (!value) {
    return
  }

  const id = extractWikidataId(value)
  if (id) {
    wikidataId.value = id
  }
})

const props = defineProps<{
  query: string
}>()

function extractWikidataId(value: string): string | undefined {
  return extractUrlValue(value, hostname => {
    return hostname === 'wikidata.org' || hostname.endsWith('.wikidata.org')
  }, url => {
    return url.pathname.match(/\/(Q\d+)(?:\.json)?\/?$/)?.[1]
  }, () => value.match(/\bQ\d+\b/)?.[0])
}

const visitUrl = computed(() => {
  return `https://www.wikidata.org/wiki/${wikidataId.value}`
})

const searchUrl = computed(() => {
  const encodedQuery = encodeURIComponent(props.query)
  return `https://www.wikidata.org/w/index.php?go=Go&search=${encodedQuery}&title=Special%3ASearch&ns0=1&ns120=1`
})
</script>
