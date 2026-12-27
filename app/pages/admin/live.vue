<template lang="pug">
Title Admin: nummers toevoegen
div
  h2 Admin: nummers toevoegen

  ui-alert(v-if='previousSong'
    type="success"
    :title="`Net toegevoegd op positie ${previousAddition?.position} in ${previousAddition?.year}`"
  )
    div
      | {{ previousSong.artist.name }}
      template(v-if='previousSong.secondArtist')
        |
        | en {{previousSong.secondArtist.name}}
      |
      | - {{ previousSong.title }}
      |
      v-btn(@click='undo()' :disabled='busy' :loading="removal?.source === 'undo'" rounded size="small") Ongedaan maken

  ui-alert(v-if="removalError && (removalError.source === 'undo' || !currentYear || !topSongs.length)" type="error") {{removalError.message}}
  ui-alert(v-if="yearMutationError" type="error") {{yearMutationError}}

  v-btn(v-if='!lastSong' @click='deleteYear' :disabled="busy" rounded color="warning")
    | Jaar {{currentYear?.yyyy}} starten ongedaan maken

  v-btn(v-if='lastPosition === 1 && nextYearYyyy !== currentYear?.yyyy' @click='startYear' :disabled="busy" rounded color="blue")
    | Jaar {{nextYearYyyy}} starten

  ui-card.overflow-visible
    template(#title)
      span(ref="nextSongTitle") Volgend nummer

    div.query(v-if="importQuery")
      | Importeren van "{{importQuery}}".
      =" "
      v-btn(
        size="small"
        rounded
        :prepend-icon="mdiSearchWeb"
        :href="`https://www.google.com/search?q=${encodeURIComponent(importQuery)}`"
        target="_blank"
      ) Zoek info op Google

    div
      div(:inert="busy")
        admin-m-b-dataset-search(
          v-model="query"
          @mbHit='fillMBData($event)'
          @search="startSearch"
          @selectSearchResult="selectExistingSong($event.item)"
          ref="search"
        )

      hr.my-2

      div(v-if="nextSongTab === 'existing' && nextSong")
        song-with-position(
          v-if="currentYear"
          :song="nextSong"
          :year="currentYear"
          :override-position="numericNextPosition"
        )
        admin-list-position-controls(
          v-model="nextPosition"
          :year="currentYear?.yyyy"
          :list="currentList"
          :busy="adding"
          :disabled="(busy && !adding) || !!additionError"
          :error="additionError"
          @submit="add(nextSong.id)"
        )

      div(v-show="nextSongTab === 'new'")
        admin-new-song-wizard(
          @newSong='add($event.id)'
          @existingSong='selectExistingSong($event)'
          ref="wizard"
        )
          template(#submit="{ isValid, submitting, submit }")
            admin-list-position-controls(
              v-model="nextPosition"
              :year="currentYear?.yyyy"
              :list="currentList"
              :disabled="!isValid || !!additionError || (busy && !adding && !submitting)"
              :busy="submitting || adding"
              :error="additionError"
              @submit="submit"
            )

      div(v-if="nextSongTab === 'hide'")
        v-btn(@click="nextSongTab = 'new'" :disabled="busy" variant="plain" ripple) Nieuw nummer manueel toevoegen

  ui-card(v-if="currentYear && topSongs.length" :title="`Hoogste nummers toegevoegd in ${currentYear.yyyy}`")
    template(#buttons)
      v-btn(to="/admin/lijst" :disabled="busy" color="amber" rounded size="small") Nummers verwijderen uit de lijst
    ui-alert(v-if="removalError?.source === 'entry'" type="error") {{removalError.message}}
    div.live-list-entry(v-for="entry in topSongs" :key="entry.position")
      song-with-position.live-list-song(
        :song="entry.song"
        :attribution="entry.attribution"
        :override-position="entry.position"
        :year="currentYear"
      )
      v-btn(
        :icon="mdiDelete"
        title="uit de lijst verwijderen"
        aria-label="uit de lijst verwijderen"
        :disabled="busy"
        :loading="removal?.source === 'entry' && removal.position === entry.position && removal.year === currentYear.yyyy"
        size="x-small"
        @click="confirmRemove(entry.position, entry.song, currentYear.yyyy)"
      )

  ui-card(:title="`Tijdloze ${currentYear?.yyyy}: import`")
    template(#buttons)
      v-btn(v-if="importSongs.length" @click="cancelImport" :disabled="busy" color="amber" rounded size="small") Import annuleren
    div(v-if="importSongs.length")
      div In de wachtrij om geïmporteerd te worden...
      div(v-for="{overridePosition, query} in importSongs")
        strong {{overridePosition}}.
        =" "
        span {{query}}
    div(v-else)
      div(:inert="busy")
        admin-import-form(:startPosition="numericNextPosition" @startImport="startImport")
</template>

<script setup lang="ts">
import type { MBDatasetHit } from '~/api/contracts'
import { apiEndpoints } from '~/api/endpoints'
import type MBDatasetSearch from '~/components/admin/MBDatasetSearch.vue'
import type NewSongWizard from '~/components/admin/new-song-wizard/index.vue'
import List from "~/orm/List";
import Song from "~/orm/Song";
import {mdiDelete, mdiSearchWeb} from "@mdi/js";
import {useRepo} from "pinia-orm";

interface ImportSong {
  overridePosition: number | undefined
  query: string
}

const {$api} = useNuxtApp()

definePageMeta({ middleware: 'admin' })

const wizard = useTemplateRef<InstanceType<typeof NewSongWizard>>('wizard')
const search = useTemplateRef<InstanceType<typeof MBDatasetSearch>>('search')
const nextSongTitle = useTemplateRef<HTMLElement>('nextSongTitle')
let unmounted = false
onUnmounted(() => { unmounted = true })

const {lastSong, lastPosition} = storeToRefs(useRootStore())
const {currentYear} = storeToRefs(useYearStore())

const nextSongTab = ref('hide')
const nextSong = ref<Song | undefined>(undefined)
const processing = ref(false)
const adding = ref(false)
const removal = ref<{ position: number; year: number; source: 'undo' | 'entry' } | undefined>(undefined)
const additionError = ref('')
const yearMutationError = ref('')
const removalError = ref<{ source: 'undo' | 'entry'; message: string } | undefined>(undefined)
const busy = computed(() => processing.value || !!wizard.value?.submitting || !!search.value?.processing)
const query = ref('')
const importQuery = ref('')
const importSongs = ref<ImportSong[]>([])
const nextPosition = ref<number | string>(lastPosition.value ? lastPosition.value - 1 : 100)
const previousAddition = ref<{ position: number; songId: number; year: number } | undefined>(undefined)

const nextYearYyyy = computed(() => {
  return (new Date()).getFullYear();
})
const nextPositionAuto = computed(() => {
  return lastPosition.value ? lastPosition.value - 1 : 100;
})
const numericNextPosition = computed(() => {
  return typeof nextPosition.value === 'number' && Number.isFinite(nextPosition.value) ? nextPosition.value : undefined
})
const currentList = computed(() => currentYear.value ? useRootStore().list(currentYear.value) : [])
const topSongs = computed(() => currentList.value.slice(0, 2))
const previousSong = computed(() => {
  const addition = previousAddition.value
  if (!addition || addition.year !== currentYear.value?.yyyy) return undefined
  if (topSongs.value.some(entry => entry.position === addition.position && entry.song.id === addition.songId)) return undefined
  return currentList.value.find(entry => entry.position === addition.position && entry.song.id === addition.songId)?.song
})
watch(nextPositionAuto, (newValue) => {
  if (!importQuery.value && !adding.value) {
    nextPosition.value = newValue
  }
})

watch([previousAddition, previousSong, topSongs, currentYear], ([addition, song, top, year], [oldAddition, oldSong]) => {
  if (addition && (
    addition.year !== year?.yyyy ||
    top.some(entry => entry.position === addition.position && entry.song.id === addition.songId) ||
    (addition === oldAddition && oldSong && !song)
  )) {
    previousAddition.value = undefined
  }
})

function loadNextFromImport() {
  let canBeImported = false;
  let nextImport = importSongs.value.shift();
  while (!canBeImported && nextImport) {
    const {overridePosition, query: newQuery} = nextImport;
    if (!overridePosition || !useRootStore().songs.find((song: Song) => song.position(currentYear.value!, true) === overridePosition)) {
      importQuery.value = newQuery
      query.value = newQuery
      search.value!.setQuery(newQuery)
      nextPosition.value = overridePosition ?? nextPositionAuto.value;
      canBeImported = true;
    } else {
      nextImport = importSongs.value.shift()
    }
  }
  if (!canBeImported) {
    importQuery.value = ''
    query.value = ''
    search.value!.setQuery('')
    nextPosition.value = nextPositionAuto.value
  }
}
async function startImport(songs: ImportSong[]) {
  const allSongs = useRepo(Song).withAll().get()
  for (const song of songs) {
    const queryFragments = useSearchQueryFragments(song.query)
    const results = allSongs.filter(useSearchFilter(queryFragments, useSearchSongContent))
    if (results.length !== 1) {
      console.log(song.query, results.length)
    }
  }

  importSongs.value = songs
  loadNextFromImport();
  await nextTick()
  nextSongTitle.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
}
function cancelImport() {
  importSongs.value = []
}
function startSearch() {
  wizard.value?.discardCreatedSong()
  additionError.value = ''
  nextSongTab.value = 'hide'
}
function selectExistingSong(song: Song) {
  wizard.value?.discardCreatedSong()
  additionError.value = ''
  nextSongTab.value = 'existing';
  nextSong.value = song;
}
function fillMBData(data: MBDatasetHit) {
  nextSongTab.value = 'new';
  wizard.value!.loadPreset({
    songTitle: data.title,
    language: data.language,
    leadVocals: data.leadVocals,
    recordingMBId: data.recordingMBId,
    workMBId: data.workMBId,
    artistName: data.name,
    artistMBId: data.artistMBId,
    artistCountryId: data.countryId,
    secondArtistName: data.secondArtistName,
    secondArtistMBId: data.secondArtistMBId,
    secondArtistCountryId: data.secondArtistCountryId,
    albumTitle: data.albumTitle,
    albumMBId: data.albumMBId,
    albumYear: data.releaseYear,
    albumIsSingle: data.isSingle,
    albumIsSoundtrack: data.isSoundtrack
  });
}
async function undo() {
  await remove(previousAddition.value!.position, previousAddition.value!.year, 'undo')
}
async function confirmRemove(position: number, song: Song, year: number) {
  if (confirm(`"${song.artist.name} - ${song.title}" (positie ${position}) verwijderen uit de lijst van ${year}?`)) {
    await remove(position, year, 'entry')
  }
}
async function waitForListPosition(year: number, position: number, songId: number | undefined) {
  await until(() => {
    const list = useRepo(List).find(year)
    return list ? list.songIds[position - 1] : null
  }).toBe(songId, { timeout: 15000, throwOnTimeout: true })
}
async function remove(position: number, year: number, source: 'undo' | 'entry') {
  processing.value = true;
  removal.value = { position, year, source }
  removalError.value = undefined
  try {
    await $api(apiEndpoints.listEntry.delete(year, position))
    await waitForListPosition(year, position, undefined)
    if (year === previousAddition.value?.year && position === previousAddition.value.position) {
      previousAddition.value = undefined
    }
  } catch (error) {
    console.error('Failed to remove list entry or confirm the update', error)
    removalError.value = { source, message: 'De wijziging is mogelijk opgeslagen maar nog niet zichtbaar. Vernieuw de pagina en controleer de lijst voordat je opnieuw probeert.' }
  } finally {
    processing.value = false;
    removal.value = undefined
  }
}
async function startYear() {
  processing.value = true
  yearMutationError.value = ''
  try {
    await $api(apiEndpoints.year.create(nextYearYyyy.value), undefined)
  } catch (error) {
    console.error('Failed to start year', error)
    yearMutationError.value = 'Het jaar kon niet worden gestart of de wijziging kon niet worden bevestigd. Controleer de huidige status voordat je het opnieuw probeert.'
  } finally {
    processing.value = false
  }
}
async function deleteYear() {
  processing.value = true
  yearMutationError.value = ''
  try {
    await $api(apiEndpoints.year.delete(currentYear.value!.yyyy))
  } catch (error) {
    console.error('Failed to delete year', error)
    yearMutationError.value = 'Het jaar kon niet worden verwijderd of de wijziging kon niet worden bevestigd. Controleer de huidige status voordat je het opnieuw probeert.'
  } finally {
    processing.value = false
  }
}
async function add(songId: number) {
  const position = numericNextPosition.value
  if (position === undefined || position < 1) {
    throw new Error('Invalid list position')
  }
  processing.value = true;
  adding.value = true
  additionError.value = ''
  const year = currentYear.value!.yyyy
  const isNewSong = nextSongTab.value === 'new'
  const data = {
    songId
  }
  try {
    try {
      await $api(apiEndpoints.listEntry.create(year, position), data)
      await waitForListPosition(year, position, songId)
    } catch (error) {
      console.error('Failed to add list entry or confirm the update', error)
      additionError.value = 'De wijziging is mogelijk opgeslagen maar nog niet zichtbaar. Vernieuw de pagina en controleer de lijst voordat je opnieuw probeert.'
      return
    }

    if (unmounted) return
    if (isNewSong) wizard.value?.reset()
    previousAddition.value = year === currentYear.value?.yyyy
      ? { position, songId, year }
      : undefined
    nextSongTab.value = 'hide';
    nextSong.value = undefined;

    loadNextFromImport();
    await nextTick()
    nextSongTitle.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  } finally {
    processing.value = false;
    adding.value = false
  }
}
</script>

<style scoped>
.live-list-entry {
  display: flex;
  align-items: center;
}

.live-list-song {
  flex: 1;
  min-width: 0;
}

</style>
