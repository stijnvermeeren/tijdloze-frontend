<template lang="pug">
item-with-media.songWithCover
  template(v-if="!hideCover" #media)
    album-cover(:cover="song.album.cover" :key="mounted ? 'mounted' : 'initial'")
  template(#title)
    song-link(v-if="!plainTitle" :song='song')
    span.plainTitle(v-else) {{song.title}}
  template(v-if="!hideSubtitle || (albumSubtitle && song.secondArtist)" #subtitle)
    span.albumSubtitle(v-if="albumSubtitle")
      template(v-if="!hideSubtitle")
        v-icon(:icon='mdiAlbum' size='small' aria-hidden='true')
        span.albumDetails
          album-link(:album='song.album')
          | {{'\u00a0·\u00a0' + song.album.releaseYear}}
      span.secondArtist(v-if="creditedArtist")
        span(v-if="!hideSubtitle") ·
        | met
        artist-link(:artist="creditedArtist")
    template(v-else)
      | van #[song-artist-link(:song='song' :plain-artist="plainArtist")] uit {{song.album.releaseYear}}
  template(v-if="attribution" #extra)
    | In de officiële lijst als "
    span {{attribution}}
    | "
</template>

<script setup lang="ts">
import type Song from "~/orm/Song";
import type Artist from "~/orm/Artist";
import { mdiAlbum } from '@mdi/js'

const props = defineProps<{
  song: Song
  artist?: Artist
  attribution?: string
  plainArtist?: boolean
  plainTitle?: boolean
  hideCover?: boolean
  hideSubtitle?: boolean
  albumSubtitle?: boolean
}>()

const creditedArtist = computed(() => {
  if (!props.song.secondArtist) return undefined
  return props.artist?.id === props.song.secondArtistId ? props.song.artist : props.song.secondArtist
})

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

.secondArtist {
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
}
</style>
