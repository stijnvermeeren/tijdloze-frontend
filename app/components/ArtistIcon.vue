<template lang="pug">
v-icon.artist-icon(:icon='mdiAccountMusic' color='grey')
</template>

<script setup lang="ts">
import { mdiAccountMusic } from '@mdi/js'
</script>

<style scoped>
.artist-icon {
  height: 56px;
  width: 56px;
}
</style>
