<template lang="pug">
img.cover(v-if="cover" :src="`/data/covers/${cover}.jpg`" :style="size ? { width: size + 'px', height: size + 'px' } : undefined")
v-icon.cover(v-else :icon="mdiMusicBoxOutline" color="grey" :size='size')
</template>

<script setup lang="ts">
import {mdiMusicBoxOutline} from "@mdi/js";

defineProps<{
  cover?: string
  size?: number
}>()
</script>

<style>
.cover {
  height: 56px;
  width: 56px;
}
</style>
