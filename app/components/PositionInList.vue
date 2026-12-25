<template lang="pug">
div.container
  div.previous(v-if="previousPosition && previousYear && !hidePreviousNext" :title="`Positie in ${previousYear.yyyy}`")
    nuxt-link(:to="`/lijst/${previousYear.yyyy}`") ←
    |
    | {{previousPosition}}
  div.main
    position-main.position-main(:position="position" :probably-in-list="song.probablyInList(year, true)")
    position-annotation(v-if='position && previousYear')
      position-change(:position="position" :previous-position="previousPosition" :has-extended-list-history="song.hasExtendedListHistoryBefore(year)")
  div.next(v-if="nextPosition && nextYear && !hidePreviousNext" :title="`Positie in ${nextYear.yyyy}`")
    | {{nextPosition}}
    |
    nuxt-link(:to="`/lijst/${nextYear.yyyy}`") →
</template>

<script setup lang="ts">
import type Year from "~/orm/Year";
import type Song from "~/orm/Song";

const props = withDefaults(defineProps<{
  song: Song
  year: Year
  hidePreviousNext?: boolean
  overridePosition?: number
}>(), {
  hidePreviousNext: false,
  overridePosition: 0
})

const position = computed(() => {
  if (props.overridePosition) {
    return props.overridePosition
  } else {
    return props.song.position(props.year, true);
  }
})

const yearContext = computed(() => useYearStore().context.forYear(props.year))
const previousYear = computed(() => yearContext.value.previous?.year)
const nextYear = computed(() => yearContext.value.next?.year)

const previousPosition = computed(() => {
  if (previousYear.value) {
    return props.song.position(previousYear.value, true);
  }
})
const nextPosition = computed(() => {
  if (nextYear.value) {
    return props.song.position(nextYear.value, true);
  }
})
</script>

<style scoped>
div.container {
  display: flex;
  flex-direction: column;
  padding: 0 10px;

  .position-main {
    margin-bottom: -3px;
  }
  :deep(.annotation) {
    line-height: 1.1;
  }
  div.previous, div.next {
    font-size: 60%;
    line-height: 1.1;
    color: #777;
  }
  div.previous {
    margin-bottom: -1px;
    align-self: flex-start;
  }
  div.next {
    margin-top: -1px;
    align-self: flex-end;
  }
}
</style>
