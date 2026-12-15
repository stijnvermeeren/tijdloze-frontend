<template lang="pug">
Title Landen
div
  .page-heading
    h2 Tijdloze landen
    nuxt-link(to="/website/methodologie/landen")
      v-btn(rounded variant="tonal" size="small" :prepend-icon="mdiInformationOutline") Methodologie
  .toelichting
    p
      | Wat is het land van herkomst van de artiesten in de Tijdloze top 100? Hoeveel noteringen heeft elk land per jaar?
  ui-data-table(:data="counts" property-name="Land")
    template(v-slot:itemName="{value}")
      nuxt-link(:to='`/database?type=artiesten&land=${value}`')
        country-icon(:country-id='value' :include-name='true')

  .graph(v-for='{countryId, dataPoints} in graphData')
    d3-distribution-graph(:points='dataPoints')
      nuxt-link(:to='`/database?type=artiesten&land=${countryId}`')
        country-icon(:country-id='countryId' :include-name='true')
</template>

<script setup lang="ts">
import countries from '~/utils/country'
import { sortBy } from 'ramda'
import { mdiInformationOutline } from '@mdi/js'
import type { SongYearEntry } from '~/types/statistieken/songYearEntry'

const {usedCountryIds, songs} = storeToRefs(useRootStore())
const {years} = storeToRefs(useYearStore())

const graphData = computed(() => {
  const sortedUsedCountryIds = sortBy((countryId: string) => countries[countryId]!)(
    [...usedCountryIds.value]  // convert set to sortable array
  )
  const dataPoints: Record<string, SongYearEntry[]> = {};
  const allYears = years.value

  const result = sortedUsedCountryIds.map(countryId => {
    dataPoints[countryId] = [];
    return {
      countryId: countryId,
      dataPoints: dataPoints[countryId]
    };
  });

  songs.value.forEach(song => {
    const countryId = song.artist.countryId
    if (countryId) {
      allYears.forEach(year => {
        const position = song.position(year)
        if (position) {
          dataPoints[countryId]!.push({
            song: song,
            year: year,
            position: position
          });
        }
      });
    }
  });

  // Only return countries with at least on top 100 entry.
  return result.filter(data => data.dataPoints.length)
})

const counts = computed(() => {
  const allYears = years.value
  return graphData.value.map(({countryId, dataPoints}) => {
    return {
      entry: countryId,
      total: dataPoints.length,
      perYear: Object.fromEntries(
        allYears.map(year => [
          year.yyyy,
          dataPoints.filter(dataPoint => dataPoint.year.equals(year)).length
        ])
      )
    }
  });
})
</script>

<style scoped>
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
