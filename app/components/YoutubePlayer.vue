<template lang="pug">
script-you-tube-player(
  :video-id='videoId'
  :width='playerWidth'
  :height='playerHeight'
  :root-attrs='rootAttrs'
  @ready='playerReady = true'
  @error='playerFailed = true'
  @state-change='onStateChange'
)
  template(#default)
    div.youtube-player-play-button(v-if='!playerReady && !playerFailed' aria-hidden='true')
      v-icon(:icon='mdiPlay' size='22.5' color='white')
  template(#error)
    div.youtube-player-error YouTube video kon niet worden geladen.
</template>

<script setup lang="ts">
import { mdiPlay } from '@mdi/js'

const props = withDefaults(defineProps<{
  videoId: string
  width?: number
  height?: number
  playingWidth?: number
  playingHeight?: number
}>(), {
  width: 150,
  height: 90,
  playingWidth: 352,
  playingHeight: 198
})

const hasStartedPlaying = ref(false)
const playerReady = ref(false)
const playerFailed = ref(false)
const playerWidth = computed(() => hasStartedPlaying.value ? props.playingWidth : props.width)
const playerHeight = computed(() => hasStartedPlaying.value ? props.playingHeight : props.height)
const rootAttrs = computed(() => ({
  style: {
    width: `${playerWidth.value}px`,
    maxWidth: '100%',
    aspectRatio: `${playerWidth.value} / ${playerHeight.value}`,
    transition: 'width 250ms ease',
    borderRadius: '12px',
    overflow: 'hidden'
  }
}))

function onStateChange(event: { data: number }) {
  if (event.data === 1) {
    hasStartedPlaying.value = true
  }
}
</script>

<style scoped>
.youtube-player-play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  width: 51px;
  height: 36px;
  place-items: center;
  transform: translate(-50%, -50%);
  border-radius: 9px;
  background-color: #f00;
  pointer-events: none;
}

.youtube-player-play-button :deep(.v-icon) {
  margin-left: 2px;
}

.youtube-player-error {
  position: absolute;
  inset: 0;
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  color: white;
  text-align: center;
  background-color: black;
}

:deep(iframe) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
