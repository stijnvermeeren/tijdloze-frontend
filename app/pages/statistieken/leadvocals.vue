<template lang="pug">
Title Lead Vocals
div
  .page-heading
    h2 Lead vocals
    nuxt-link(to="/website/methodologie/leadvocals")
      v-btn(rounded variant="tonal" size="small" :prepend-icon="mdiInformationOutline") Methodologie
  .toelichting
    p
      make-links(text="Hoeveel mannen en vrouwen zingen de lead vocals in de nummers van de Tijdloze top 100? En hoeveel nummers zijn instrumentaal of duetten?")
  ui-data-table(:data="counts" property-name="Lead vocals")
  .graph(v-for='{vocalsGenderId, dataPoints} in graphData')
    d3-distribution-graph(:points='dataPoints' :title='vocalsGenders[vocalsGenderId]')
</template>

<script setup lang="ts">
import vocalsGenders from '~/utils/leadVocals'
import { mdiInformationOutline } from '@mdi/js'
import type { SongYearEntry } from '~/types/statistieken/songYearEntry'

const {songs} = storeToRefs(useRootStore())
const {years} = storeToRefs(useYearStore())

const graphData = computed(() => {
  const dataPoints: Record<string, SongYearEntry[]> = {};
  const allYears = years.value
  const result = Object.keys(vocalsGenders).map((vocalsGenderId: string) => {
    dataPoints[vocalsGenderId] = [];
    return {
      vocalsGenderId: vocalsGenderId,
      dataPoints: dataPoints[vocalsGenderId]
    };
  });

  songs.value.forEach(song => {
    const leadVocalId = song.leadVocals
    if (leadVocalId) {
      allYears.forEach(year => {
        const position = song.position(year)
        if (position) {
          dataPoints[leadVocalId]!.push({
            song: song,
            year: year,
            position: position
          });
        }
      });
    }
  });

  return result;
})
const counts = computed(() => {
  const allYears = years.value
  return graphData.value.map(({vocalsGenderId, dataPoints}) => {
    return {
      entry: vocalsGenders[vocalsGenderId]!,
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
