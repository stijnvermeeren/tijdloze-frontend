<template lang="pug">
  entry-count(:songs='[song]')
  table.lijst.song-entries
    thead
      tr
        th.year Jaar
        th.position Positie
    tbody
      tr(v-for='entry in yearsWithEntries' :key='entry.year.yyyy' :class='{ "year-gap": entry.hasGapBefore }')
        td.year
          year-link(:year='entry.year')
        td.position
          position-with-change(:song='song' :year='entry.year')
</template>

<script setup lang="ts">
import {allEntriesIntervals} from "~/utils/intervals";
import type Song from '~/orm/Song'

const props = defineProps<{ song: Song }>()

const {years} = storeToRefs(useYearStore())

const intervals = computed(() => {
  return allEntriesIntervals([props.song], years.value, true);
})
const yearsWithEntries = computed(() => intervals.value
  .slice()
  .reverse()
  .flatMap((interval, intervalIndex) => interval.slice().reverse().map((year, yearIndex) => ({
    year,
    hasGapBefore: intervalIndex > 0 && yearIndex === 0,
  })))
)
</script>

<style scoped>
table.song-entries {
  width: 10rem;
  max-width: 100%;

  tbody td {
    padding-top: 0.5em;
    padding-bottom: 0.5em;
  }

  tbody tr.year-gap td {
    padding-top: 2em;
  }
}
</style>
