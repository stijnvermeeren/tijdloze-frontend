<template lang="pug">
div.entry
  div.position
    slot
      position-in-list(:song='song' :override-position="overridePosition" :year='year' :hide-previous-next="hidePreviousNext")
  song-with-cover.song(:song="song" :attribution="attribution")
</template>

<script setup lang="ts">
import type Song from "~/orm/Song";
import type Year from "~/orm/Year";

defineProps<{
  song: Song
  attribution?: string
  overridePosition?: number
  year: Year
  hidePreviousNext?: boolean
}>()
</script>

<style scoped>
  div.entry {
    display: flex;
    min-height: 64px;
    align-items: center;

    .position {
      flex: 0 0 56px;
      font-size: 0.875rem;
      text-align: center;
    }

    .song {
      min-width: 0;
      font-size: 0.9375rem;
    }
  }
</style>
