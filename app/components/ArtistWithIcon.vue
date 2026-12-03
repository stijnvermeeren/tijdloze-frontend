<template lang="pug">
item-with-media
  template(#media)
    artist-icon
  template(#title)
    artist-link(v-if="!plainTitle" :artist="artist" :tabindex="tabindex")
    span(v-else) {{artist.name}}
</template>

<script setup lang="ts">
import type Artist from "~/orm/Artist";

defineProps<{
  artist: Artist
  tabindex?: number
  plainTitle?: boolean
}>()
</script>
