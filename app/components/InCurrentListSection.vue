<template lang="pug">
transition-group.list(name="list" tag="div")
  div.entry(v-for="item in items" :key="item.song.id" :class="{ top100: item.section === 'top100', countdown: item.section === 'countdown' }")
    div.positionColumns
      div.previousPosition(:title="previousYear ? `Positie in ${previousYear.yyyy}` : undefined")
        .previousValue
          position-main(:position="previousYear ? item.song.position(previousYear, true) : undefined")
        position-annotation.changeSpacer(v-if="previousYear && item.song.position(year, true)" aria-hidden="true")
          position-change(:position="item.song.position(year, true)" :previous-position="item.song.position(previousYear, true)" :has-extended-list-history="item.song.hasExtendedListHistoryBefore(year)")
      div.selectedPosition(:title="`Positie in ${year.yyyy}`")
        position-with-change(:song="item.song" :year="year")
    song-with-cover.song(:song="item.song" :artist="artist" album-subtitle :hide-cover="hideCover" :hide-subtitle="hideSubtitle")
</template>

<script setup lang="ts">
import type Song from '~/orm/Song';
import type Year from '~/orm/Year';
import type Artist from '~/orm/Artist';
import { sortWith, ascend } from 'ramda';

const props = defineProps<{
  sections: { key: string, songs: Song[] }[]
  year: Year
  artist?: Artist
  hideCover?: boolean
  hideSubtitle?: boolean
}>()

const previousYear = computed(() => useYearStore().context.forYear(props.year).previous?.year)

const items = computed(() => {
  return props.sections.flatMap(section =>
    sortWith(
      [
        ascend((song: Song) => song.position(props.year, true) ?? Infinity),
        ascend((song: Song) => previousYear.value ? (song.position(previousYear.value, true) ?? Infinity) : Infinity)
      ],
      section.songs
    ).map(song => ({ song, section: section.key }))
  )
})
</script>

<style scoped>
.list {
  position: relative;
}

.list-move, .list-enter-active, .list-leave-active {
  transition: transform 0.35s ease, opacity 0.35s ease;
}

.list-enter-from, .list-leave-to {
  opacity: 0;
}

.list-leave-active {
  position: absolute;
  width: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .list-move, .list-enter-active, .list-leave-active {
    transition: none;
  }
}

.entry {
  display: grid;
  grid-template-columns: var(--previous-position-width) var(--selected-position-width) minmax(0, 1fr);
  align-items: center;
  min-height: 64px;
}

.entry.top100 {
  background-color: var(--input-background-color);
}

.entry.countdown {
  background-color: color-mix(in srgb, var(--input-background-color) 50%, var(--background-color));
}

.song {
  min-width: 0;
  font-size: 0.9375rem;
}

.positionColumns {
  display: grid;
  grid-column: span 2;
  grid-template-columns: var(--previous-position-width) var(--selected-position-width);
  align-items: center;
  font-size: 0.875rem;
}

.previousPosition, .selectedPosition {
  text-align: center;
}

.previousPosition {
  color: #777;
  padding-left: 6px;
}

.previousValue {
  font-size: 85%;
}

.changeSpacer {
  visibility: hidden;
}
</style>