<template lang="pug">
  in-current-list(:songs='artist.allSongs')
</template>


<script setup lang="ts">
import type Artist from '~/orm/Artist'

defineProps<{ artist: Artist }>()
</script>