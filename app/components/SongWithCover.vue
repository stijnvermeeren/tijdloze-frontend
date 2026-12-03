<template lang="pug">
item-with-media.songWithCover
  template(v-if="!hideCover" #media)
    album-cover(:cover="song.album.cover" :key="mounted ? 'mounted' : 'initial'")
  template(#title)
    song-link(v-if="!plainTitle" :song='song')
    span.plainTitle(v-else) {{song.title}}
  template(v-if="!hideSubtitle" #subtitle)
    span.albumSubtitle(v-if="albumSubtitle")
      v-icon(:icon='mdiAlbum' size='small' aria-hidden='true')
      span.albumDetails
        album-link(:album='song.album')
        | {{'\u00a0·\u00a0' + song.album.releaseYear}}
    template(v-else)
      | van #[song-artist-link(:song='song' :plain-artist="plainArtist")] uit {{song.album.releaseYear}}
  template(v-if="attribution" #extra)
    | In de officiële lijst als "
    span {{attribution}}
    | "
</template>

<script setup lang="ts">
import type Song from "~/orm/Song";
import { mdiAlbum } from '@mdi/js'

const props = defineProps<{
  song: Song
  attribution?: string
  plainArtist?: boolean
  plainTitle?: boolean
  hideCover?: boolean
  hideSubtitle?: boolean
  albumSubtitle?: boolean
}>()

// Fix for wrong covers on hydration mismatch on homepage.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
</script>

<style scoped>
.songWithCover.songWithCover {
  height: auto;
  min-height: 64px;
  text-align: left;
}

.songWithCover :deep(> div:last-child) {
  min-width: 0;
  overflow-wrap: anywhere;
}

.songWithCover :deep(> div:first-child:not(:last-child)) {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.plainTitle {
  font-style: italic;
}

.albumSubtitle {
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
  max-width: 100%;
}

.albumDetails {
  min-width: 0;
}
</style>
