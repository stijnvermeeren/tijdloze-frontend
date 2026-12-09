<template lang="pug">
template(v-if="mode === 'preview'")
  button.youtube-preview(
    type='button'
    aria-label='YouTube afspelen'
    title='YouTube afspelen'
    :aria-pressed='active'
    :class='{ "is-muted": active }'
    :style='{ width: width + "px", height: height + "px" }'
    @click='emit("activate")'
  )
    img(:src='thumbnailUrl' alt='')
    div.youtube-player-play-button(aria-hidden='true')
      v-icon(:icon='mdiPlay' size='22.5' color='white')
template(v-else-if="mode === 'player'")
  iframe.youtube-player-frame(
    :src='playerUrl'
    :title='title || "YouTube video"'
    width='320'
    height='180'
    allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
    referrerpolicy='strict-origin-when-cross-origin'
    allowfullscreen
  )
template(v-else)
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
  title?: string
  width?: number
  height?: number
  playingWidth?: number
  playingHeight?: number
  mode?: 'inline' | 'preview' | 'player'
  active?: boolean
}>(), {
  width: 150,
  height: 90,
  playingWidth: 352,
  playingHeight: 198,
  mode: 'inline',
  active: false
})

const emit = defineEmits<{
  activate: []
}>()

const hasStartedPlaying = ref(false)
const playerReady = ref(false)
const playerFailed = ref(false)
const thumbnailUrl = computed(() => `https://img.youtube.com/vi/${encodeURIComponent(props.videoId)}/mqdefault.jpg`)
const playerUrl = computed(() => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(props.videoId)}?autoplay=1&controls=1&playsinline=1`)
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
.youtube-preview {
  position: relative;
  display: grid;
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  place-items: center;
  border: 0;
  border-radius: 12px;
  background-color: #111;
  cursor: pointer;
}

.youtube-preview img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.youtube-preview.is-muted {
  filter: grayscale(1);
  opacity: 0.5;
}

.youtube-preview:focus-visible {
  outline: 2px solid #f00;
  outline-offset: 2px;
}

.youtube-player-frame {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 12px;
}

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

:deep(iframe:not(.youtube-player-frame)) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
