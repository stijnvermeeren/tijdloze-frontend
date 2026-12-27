<template lang="pug">
div
  div.d-flex.align-center
    search-box.flex-grow-1(
      v-model="query"
      placeholder='Artiest en titel'
      :artist-filter='artist => false'
      :album-filter='album => false'
      :song-filter='possibleSong'
      :songs-year='previousYear'
      @selectSearchResult='selectSearchResult($event)'
      @initialResults="initialResults($event)"
      ref="searchBox"
    )
    v-btn.ml-2(
      @click='searchMusicbrainz'
      :disabled='processing'
      :prepend-icon="processing ? undefined : mdiMagnify"
      aria-label="Zoeken op MusicBrainz"
      hide-details
    )
      v-progress-circular.mr-2(v-if="processing" size="small" indeterminate)
      | MusicBrainz
  div(v-if="requestError")
    ui-alert(type="error" title="Fout bij het zoeken in de MusicBrainz dataset.")
      div Probeer het nog eens, of voer de gegevens van het nummer manueel in.
  template(v-if="showingResults")
    div(v-if='!mbHit')
      | Geen resultaten in de MusicBrainz dataset. Controlleer de query.
</template>

<script setup lang="ts">
import type { MBDatasetHit, MBDatasetSearchResponse } from '~/api/contracts'
import { mdiMagnify } from '@mdi/js'
import { apiEndpoints } from '~/api/endpoints'
import type SearchBox from '~/components/SearchBox.vue'
import type Song from '~/orm/Song'

const {$api} = useNuxtApp()

const emit = defineEmits(["search", "selectSearchResult", "mbHit"])

type SongSearchResult = {
  type: 'song'
  item: Song
  score: number
  query?: string
}

const waitingForResults = ref(false)
const query = ref("")
const processing = ref(false)
const showingResults = ref(false)
const mbHit = ref<MBDatasetHit | undefined>(undefined)
const requestError = ref(false)
let requestId = 0

const searchBoxRef = useTemplateRef<InstanceType<typeof SearchBox>>('searchBox')

function clearResults() {
  requestId++
  processing.value = false
  showingResults.value = false
  mbHit.value = undefined
  requestError.value = false
}

watch(query, clearResults, { flush: 'sync' })

const {currentYear, previousYear} = storeToRefs(useYearStore())

async function initialResults(results: SongSearchResult[]) {
  if (waitingForResults.value) {
    waitingForResults.value = false
    if (results.length === 0) {
      searchMusicbrainz()
      searchBoxRef.value!.searchActive = false
    } else if (results.length === 1) {
      selectSearchResult(results[0]!)
      searchBoxRef.value!.searchActive = false
    } else {
      await searchBoxRef.value!.focus()
      searchBoxRef.value!.searchActive = true
    }
  }
}
function setQuery(newQuery: string) {
  clearResults()
  query.value = newQuery;
  waitingForResults.value = !!newQuery
}
function selectSearchResult(result: SongSearchResult) {
  emit("selectSearchResult", result)
}
async function searchMusicbrainz() {
  emit('search');
  const currentRequestId = ++requestId
  mbHit.value = undefined;
  showingResults.value = false;
  requestError.value = false;
  processing.value = true;

  try {
    const result = await $api(apiEndpoints.mbdata.searchQuery(), { params: {query: query.value} })
    if (currentRequestId !== requestId) return
    mbHit.value = result.hit;
    if (mbHit.value) {
      emit('mbHit', mbHit.value);
    }
    showingResults.value = true;
  } catch {
    if (currentRequestId === requestId) {
      requestError.value = true;
    }
  } finally {
    if (currentRequestId === requestId) {
      processing.value = false;
    }
  }
}

function possibleSong(song: Song) {
  return !currentYear.value || !song.position(currentYear.value, true);
}

defineExpose({
  setQuery, processing
})
</script>

<style scoped>
  table {
    margin: 10px auto 10px 0;

    td.spotify {
      max-width: 300px;
      padding-right: 10px;
    }

    td.details {
      font-size: 75%;
    }
  }
</style>
