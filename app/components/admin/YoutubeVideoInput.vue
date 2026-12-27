<template lang="pug">
div.d-flex.align-center.flex-wrap
  div.flex-grow-1.d-flex.align-center
    v-text-field(v-model="youtubeVideoId" label="YouTube video ID" hide-details)
  youtube-player.youtube-preview.ml-3(
    v-if="youtubeVideoId"
    :video-id="youtubeVideoId"
    :width="200"
  )
  v-btn.ml-2(v-if='query' :icon="mdiSearchWeb" :href="searchUrl" target="_blank" aria-label="Zoeken op YouTube")
</template>

<script setup lang="ts">
import {mdiSearchWeb} from "@mdi/js";
import {extractUrlValue} from "~/utils/extractUrlValue";

const youtubeVideoId = defineModel<string>()

watch(youtubeVideoId, (value) => {
  if (!value) {
    return
  }

  const videoId = extractYoutubeVideoId(value)
  if (videoId) {
    youtubeVideoId.value = videoId
  }
})

const props = defineProps<{
  query: string
}>()

function extractYoutubeVideoId(value: string): string | undefined {
  return extractUrlValue(value, hostname => {
    return hostname === 'youtu.be'
      || ['youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(hostname)
  }, (url, hostname) => {
    if (hostname === 'youtu.be') {
      const videoId = url.pathname.split('/')[1]
      return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : undefined
    }

    const videoId = url.searchParams.get('v')
      ?? url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1]
    return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : undefined
  })
}

const searchUrl = computed(() => {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(props.query)}`
})
</script>

<style scoped>
.youtube-preview {
  border-radius: 12px;
  overflow: hidden;
}
</style>
