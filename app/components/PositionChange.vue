<template lang="pug">
div
  .equal(v-if='equal') =
  .down(v-if='down') -{{diff}}
  .up(v-if='up') +{{diff}}
  .up(v-if='isNew') {{ props.hasExtendedListHistory ? 'opnieuw' : 'nieuw' }}
</template>

<script setup lang="ts">
const props = defineProps<{
  position?: number
  previousPosition?: number
  hasExtendedListHistory?: boolean
}>()

const diff = computed(() => {
  return Math.abs((props.position ?? 0) - (props.previousPosition ?? 0))
})
const equal = computed(() => {
  return props.position && props.position === props.previousPosition
})
const up = computed(() => {
  return props.position && props.previousPosition && props.position < props.previousPosition
})
const isNew = computed(() => {
  return props.position && !props.previousPosition
})
const down = computed(() => {
  return props.previousPosition && (!props.position || props.position > props.previousPosition)
})
</script>

<style scoped>
div {
  font-size: 90%;
  font-style: italic;

  div.up {
    color: #227722;
  }
  div.down {
    color: #aa2222;
  }
  div.equal {
    color: #777;
  }
}
</style>
