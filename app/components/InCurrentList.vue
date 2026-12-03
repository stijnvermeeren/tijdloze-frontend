<template lang="pug">
div.container
  div(v-if='(songs && songs.length) || (albums && albums.length)')
    div.yearSelector(v-if="selectedYear")
      div.previousYear {{previousYear?.yyyy}}
      div.yearControls
        v-btn(:icon="mdiChevronLeft" :disabled="!previousYear" aria-label="Vorig jaar" size="x-small" variant="text" @click="selectedYyyy = previousYear?.yyyy")
        v-menu(max-height="320")
          template(v-slot:activator="{ props: menuProps }")
            v-btn.yearButton(v-bind="menuProps" :aria-label="`Kies jaar, ${selectedYear.yyyy}`" size="small" variant="text") {{selectedYear.yyyy}}
          v-list(density="compact")
            v-list-item(v-for="year in yearOptions" :key="year" :active="year === selectedYear.yyyy" :title="String(year)" @click="selectedYyyy = year")
        v-btn(:icon="mdiChevronRight" :disabled="!nextYear" aria-label="Volgend jaar" size="x-small" variant="text" @click="selectedYyyy = nextYear?.yyyy")
      v-btn(:icon="mdiChevronDoubleRight" :disabled="selectedYear.yyyy === currentYear?.yyyy" aria-label="Terug naar huidig jaar" title="Terug naar huidig jaar" size="x-small" variant="text" @click="selectedYyyy = undefined")
    template(v-if="selectedYear" v-for="album in albums" :key="album.id")
      div.currentListHeader
        album-link(:album="album")
        |  ({{album.releaseYear}})
      in-current-list-section(:sections="[{ key: 'album', songs: albumSongs(album) }]" :year="selectedYear" :artist="artist" :hide-cover="hideCover" :hide-subtitle="hideSubtitle")
    in-current-list-section(v-if="selectedYear && songs.length" :sections="songSections" :year="selectedYear" :artist="artist" :hide-cover="hideCover" :hide-subtitle="hideSubtitle")
  div(v-else)
    | Nog geen nummers in de Tijdloze.
</template>

<script setup lang="ts">
import type Artist from "~/orm/Artist";
import type Album from "~/orm/Album";
import type Song from "~/orm/Song";
import { mdiChevronDoubleRight, mdiChevronLeft, mdiChevronRight } from '@mdi/js'

const props = withDefaults(defineProps<{
  songs?: Song[]
  albums?: Album[]
  artist?: Artist
  hideCover?: boolean
  hideSubtitle?: boolean
}>(), {
  songs: () => [],
  albums: () => []
})

const {currentYear, years, context} = storeToRefs(useYearStore())
const selectedYyyy = ref<number>()
const selectedYear = computed(() => years.value.find(year => year.yyyy === selectedYyyy.value) ?? currentYear.value)
const yearOptions = computed(() => [...years.value].reverse().map(year => year.yyyy))
const previousYear = computed(() => selectedYear.value && context.value.forYear(selectedYear.value).previous?.year)
const nextYear = computed(() => selectedYear.value && context.value.forYear(selectedYear.value).next?.year)

const top100Songs = computed(() => {
  return props.songs.filter(song => sortBlock(song) === 1)
})
const fullListSongs = computed(() => {
  return props.songs.filter(song => sortBlock(song) === 2)
})
const otherSongs = computed(() => {
  return props.songs.filter(song => sortBlock(song) === 3)
})
const songSections = computed(() => [
  { key: 'top100', songs: top100Songs.value },
  { key: 'countdown', songs: fullListSongs.value },
  { key: 'other', songs: otherSongs.value }
])

function sortBlock(song: Song) {
  if (selectedYear.value && song.probablyInList(selectedYear.value)) {
    // songs that are probably still in the top 100
    return 1;
  } else if (selectedYear.value && song.probablyInList(selectedYear.value, true)) {
    // songs that are already in the list
    return 2;
  } else {
    return 3;
  }
}
function albumSongs(album: Album): Song[] {
  // Only show songs linked to the current artist (in case this album is actually from a different artist)
  // Test e.g. with the Daft Punk album Random Access Memories.
  const artistId = props.artist?.id
  return artistId
    ? album.songs.filter((song: Song) => song.artistId === artistId || song.secondArtistId === artistId)
    : album.songs
}
</script>


<style scoped>
.container {
  --previous-position-width: 48px;
  --selected-position-width: 80px;
}

div.yearSelector {
  display: grid;
  grid-template-columns: var(--previous-position-width) var(--selected-position-width) minmax(0, 1fr);
  margin-bottom: 0.5em;
}

.previousYear {
  align-self: center;
  color: #777;
  font-size: calc(0.875rem * 0.85);
  text-align: center;
}

.yearControls {
  display: flex;
  align-items: center;
  justify-content: center;
}

.yearSelector > .v-btn {
  align-self: center;
  justify-self: start;
  width: 24px;
  min-width: 24px;
}

.yearControls > .v-btn--icon {
  width: 24px;
  min-width: 24px;
}

.yearButton {
  font-size: 0.875rem;
  min-width: 0;
  letter-spacing: normal;
  padding: 0;
}

div.currentListHeader {
  font-weight: bold;
  margin: 0.3em 0 0.1em;
}
</style>
