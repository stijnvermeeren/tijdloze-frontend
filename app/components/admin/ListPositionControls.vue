<template lang="pug">
div.add-controls
  v-text-field.add-position(
    v-model.number="position"
    :label="`Positie in ${year}`"
    type="number"
    :min="1"
    step="any"
    density="compact"
    :disabled="busy"
    hide-details
  )
  v-btn(@click="emit('submit')" :disabled="disabled || busy || !validPosition" height="40" rounded)
    v-progress-circular.mr-2(v-if="busy" size="small" indeterminate)
    | Toevoegen
ui-alert(v-if="error" type="error") {{error}}
div.position-warnings
  admin-list-position-warnings(:position="position" :list="list")
</template>

<script setup lang="ts">
import type { ListEntry } from '~/stores/root'

defineProps<{
  year?: number
  list: ListEntry[]
  disabled?: boolean
  busy?: boolean
  error?: string
}>()

const position = defineModel<number | string>({ required: true })
const emit = defineEmits<{ submit: [] }>()
const validPosition = computed(() => typeof position.value === 'number' && Number.isInteger(position.value) && position.value >= 1)
</script>

<style scoped>
.add-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.add-position {
  flex: 0 1 114px;
  min-width: 0;
}
</style>
