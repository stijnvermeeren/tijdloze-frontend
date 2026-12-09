<template lang="pug">
iframe(
  :src="`https://open.spotify.com/embed/track/${spotifyId}?utm_source=generator`"
  :width="width"
  height="80"
  frameBorder="0"
  allowfullscreen
  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
  loading="lazy"
)
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  spotifyId: string
  width?: number | string
}>(), {
  width: 500
})
</script>

<style scoped>
  iframe {
    border-radius: 12px;
    max-width: 100%;
  }
</style>