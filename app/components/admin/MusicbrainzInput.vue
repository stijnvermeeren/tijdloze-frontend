<template lang="pug">
div.d-flex
  v-text-field(v-model="musicbrainzId" :label="`Musicbrainz Id (${musicbrainzCategory})`" hide-details)
  v-btn.ml-2(v-if='musicbrainzId' :icon="mdiOpenInNew" :href="visitUrl" target="_blank")
  v-btn.ml-2(v-if='query' :icon="mdiSearchWeb" :href="searchUrl" target="_blank")
</template>

<script setup lang="ts">
import {mdiOpenInNew, mdiSearchWeb} from "@mdi/js";
import {extractUrlValue} from "~/utils/extractUrlValue";

const musicbrainzId = defineModel<string>()

watch(musicbrainzId, (value) => {
  if (!value) {
    return
  }

  const id = extractMusicbrainzId(value)
  if (id) {
    musicbrainzId.value = id
  }
})

const props = defineProps<{
  musicbrainzCategory: string
  query?: string
}>()

function extractMusicbrainzId(value: string): string | undefined {
  return extractUrlValue(value, hostname => hostname === 'musicbrainz.org', url => {
    const match = url.pathname.match(/^\/([^/]+)\/([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})(?:\/|$)/i)
    return match?.[1] === props.musicbrainzCategory ? match[2] : undefined
  })
}

const visitUrl = computed(() => {
  return `https://musicbrainz.org/${props.musicbrainzCategory}/${musicbrainzId.value}`
})

const searchUrl = computed(() => {
  const encodedQuery = encodeURIComponent(props.query ?? '').replaceAll("%20", "+")
  let type = props.musicbrainzCategory
  if (type === 'release-group') {
    type = 'release_group'
  }
  return `https://musicbrainz.org/search?query=${encodedQuery}&type=${type}&limit=25&method=indexed`
})
</script>
