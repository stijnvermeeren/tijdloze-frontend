<template lang="pug">
Title Talen
div
  statistics-page-heading(title="Tijdloze talen" methodology-link="/website/methodologie/talen")
  .toelichting
    p
      | In welke taal wordt gezongen in de nummers van de Tijdloze top 100? Hoeveel noteringen heeft elke taal per jaar?

  ui-data-table(:data="counts" property-name="Taal")

  .graph(v-for='{languageId, dataPoints} in graphData')
    d3-distribution-graph(:points='dataPoints' :title='languages[languageId]')
</template>

<script setup lang="ts">
import languages from '~/utils/language'
import type { SongYearEntry } from '~/types/statistieken/songYearEntry'

const {songs} = storeToRefs(useRootStore())
const {years} = storeToRefs(useYearStore())

const graphData = computed(() => {
  const dataPoints: Record<string, SongYearEntry[]> = {};
  const allYears = years.value
  const result = Object.keys(languages).map((languageId: string) => {
    dataPoints[languageId] = [];
    return {
      languageId: languageId,
      dataPoints: dataPoints[languageId]
    };
  });

  songs.value.forEach(song => {
    const languageId = song.languageId
    if (languageId) {
      allYears.forEach(year => {
        const position = song.position(year)
        if (position) {
          dataPoints[languageId]!.push({
            song: song,
            year: year,
            position: position
          });
        }
      });
    }
  });

  // Only return languages with at least on top 100 entry.
  return result.filter(data => data.dataPoints.length)
})
const counts = computed(() => {
  const allYears = years.value
  return graphData.value.map(({languageId, dataPoints}) => {
    return {
      entry: languages[languageId]!,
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
