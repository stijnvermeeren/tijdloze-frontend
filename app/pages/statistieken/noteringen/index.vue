<template lang="pug">
div
  .toelichting
    p
      make-links(text='Deze tabel toont het aantal keer dat een nummer van een bepaalde artiest in een top 100 van de Tijdloze stond. Deze lijst heeft een opvallend ander uitzicht dan de meeste Tijdloze ranglijsten. Het is hier ver zoeken naar [Deep Purple], [Gorki], [Nirvana], [The Cure] of [Queen]. Aan de top in deze lijst vinden we immers de bands met veel nummers in de Tijdloze, niet noodzakelijk de echte toppers. Koploper hier is [U2]. [dEUS], [The Rolling Stones], [Radiohead] en [The Doors] vervolledigen de opmerkelijke top vijf. Nog opvallend: [The Beatles] staan nog steeds relatief hoog, hoewel er van [2002] tot en met [2008] geen enkel nummer van hen in de Tijdloze stond!')

  table.lijst.perVijf
    thead
      tr
        th.r
        th.l Artiest
        th Noteringen
    tbody
      tr(v-for='{position, entry} in rankingList')
        td.r {{position}}
        td.l
          artist-link(:artist='entry.artist')
        td {{entry.count}}
</template>

<script setup lang="ts">
import ranking from '~/utils/ranking';
import type Artist from '~/orm/Artist'
import type Year from '~/orm/Year'

const props = defineProps<{ artists: Artist[]; years: Year[] }>()

const rankingList = computed(() => {
  const data = props.artists.map((artist: Artist) => {
    return {
      artist: artist,
      count: artist.allSongs
        .map(song => song.listCount(props.years))
        .reduce((a: number, b: number) => a + b, 0)
    };
  }).filter(({ count }) => count > 0);
  return ranking(
    data,
    ({count}) => -count,
    ({artist}) => artist.name,
    200
  );
})
</script>
