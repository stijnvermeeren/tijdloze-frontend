<template lang="pug">
ui-alert(v-if="occupied" type="warning")
  | Er staat al een nummer op positie {{position}}.
ui-alert(v-if="hasGap" type="warning")
  | Er is een afstand tussen positie {{position}} en de hoogste toegevoegde positie {{highestPosition}}.
</template>

<script setup lang="ts">
import type { ListEntry } from '~/stores/root'

const props = defineProps<{
  position: number | string
  list: ListEntry[]
}>()

const occupied = computed(() => props.list.some(entry => entry.position === props.position))
const highestPosition = computed(() => props.list[0]?.position)
const hasGap = computed(() => {
  const position = props.position
  const highest = highestPosition.value
  if (typeof position !== 'number' || !Number.isFinite(position) || position < 1 || highest === undefined) {
    return false
  }

  return position < highest - 1
})
</script>
