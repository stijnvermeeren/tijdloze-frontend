<template lang="pug">
in-current-list(:songs="album.songs" hide-cover hide-subtitle)
</template>


<script setup lang="ts">
defineProps({
  album: {
    type: Object,
    required: true
  }
})

</script>