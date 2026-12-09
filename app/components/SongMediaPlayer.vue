<template lang="pug">
.media-embeds
  .media-embed.spotify-embed(v-if='spotifyId')
    spotify-player(
      :spotify-id='spotifyId'
      :cover='cover'
      :width='280'
      mode='preview'
      :active="activeMediaPlayer?.provider === 'spotify' && activeMediaPlayer.id === spotifyId"
      @activate='playSpotify'
    )
  .media-embed.youtube-embed(v-if='youtubeVideoId')
    youtube-player(
      :video-id='youtubeVideoId'
      :height='75'
      mode='preview'
      :active="activeMediaPlayer?.provider === 'youtube' && activeMediaPlayer.id === youtubeVideoId"
      @activate='playYouTube'
    )

Teleport(to='body')
  section.media-player-window(v-if='activeMediaPlayer' aria-label='Media player')
    .media-player-window-header
      span {{title}} · {{activeMediaPlayer.provider === 'spotify' ? 'Spotify' : 'YouTube'}}
      v-btn(
        :icon='mdiClose'
        size='small'
        variant='text'
        aria-label='Close media player'
        @click='closeMediaPlayer'
      )
    .media-player-window-content
      spotify-player(
        v-if="activeMediaPlayer.provider === 'spotify'"
        :key='activeMediaPlayer.id'
        mode='player'
        :spotify-id='activeMediaPlayer.id'
        :cover='cover'
        width='100%'
      )
      youtube-player(
        v-else
        :key='activeMediaPlayer.id'
        mode='player'
        :video-id='activeMediaPlayer.id'
        :title='title'
      )
</template>

<script setup lang="ts">
import { mdiClose } from '@mdi/js'

const props = defineProps<{
  title: string
  cover?: string
  spotifyId?: string
  youtubeVideoId?: string
}>()

type ActiveMediaPlayer = { provider: 'spotify' | 'youtube'; id: string }
const activeMediaPlayer = ref<ActiveMediaPlayer | null>(null)
let mediaPlayerRequest = 0

async function openMediaPlayer(player: ActiveMediaPlayer) {
  const request = ++mediaPlayerRequest
  if (activeMediaPlayer.value) {
    activeMediaPlayer.value = null
    await nextTick()
  }
  if (request === mediaPlayerRequest) {
    activeMediaPlayer.value = player
  }
}

function playSpotify() {
  if (props.spotifyId) {
    void openMediaPlayer({ provider: 'spotify', id: props.spotifyId })
  }
}

function playYouTube() {
  if (props.youtubeVideoId) {
    void openMediaPlayer({ provider: 'youtube', id: props.youtubeVideoId })
  }
}

function closeMediaPlayer() {
  mediaPlayerRequest++
  activeMediaPlayer.value = null
}

watch(() => [props.title, props.spotifyId, props.youtubeVideoId], closeMediaPlayer)
</script>

<style scoped>
.media-embeds {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  row-gap: 10px;
}

.media-embed {
  max-width: 100%;
}

.media-player-window {
  position: fixed;
  z-index: 2000;
  right: 16px;
  bottom: 16px;
  width: min(360px, calc(100vw - 32px));
  padding: 10px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.28);
}

.media-player-window-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-weight: 600;
}

.media-player-window-header span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.media-player-window-content :deep(iframe) {
  display: block;
  max-width: 100%;
}

.media-player-window-content :deep(.spotify-embed) {
  width: 100%;
}

@media (max-width: 600px) {
  .media-player-window {
    right: 12px;
    bottom: 12px;
    width: calc(100vw - 24px);
  }
}
</style>
