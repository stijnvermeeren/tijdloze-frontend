<template lang="pug">
  entry-count(:songs='[song]')
  table.lijst.song-entries
    thead
      tr
        th.year Jaar
        th.position Positie
    tbody
      tr(v-for='year in yearsWithEntries' :key='year.yyyy')
        td.year
          year-link(:year='year' short)
        td.position
          position-with-change(:song='song' :year='year')
</template>

<script setup lang="ts">
import {allEntriesIntervals} from "~/utils/intervals";
import type Song from '~/orm/Song'

const props = defineProps<{ song: Song }>()

const {years} = storeToRefs(useYearStore())

const intervals = computed(() => {
  return allEntriesIntervals([props.song], years.value, true);
})
const yearsWithEntries = computed(() => intervals.value.flat().reverse())
</script>

<style scoped>
table.song-entries {
  width: 10rem;
  max-width: 100%;

  tbody td {
    padding-top: 0.5em;
    padding-bottom: 0.5em;
  }
}
</style>
