<template lang="pug">
Title {{song.title}} ({{song.artist.name}})
.container
  page-entity-header(:cover='song.album.cover' :show-cover='true')
    template(#artist)
      song-artist-link(:song='song')
    template(#title)
      | {{song.title}}
    template(#subtitle)
      v-icon(:icon='mdiAlbum' size='small' aria-hidden='true')
      span.album-details
        album-link(:album='song.album')
        | {{'\u00a0·\u00a0' + song.album.releaseYear}}
    template(v-if='currentYear' #position)
      .song-positions
        .song-position.previous-list-position(v-if='previousYear')
          .previous-year {{previousYear.yyyy}}
          .previous-position
            position-main(:position='previousPosition')
        .song-position
          .current-year {{currentYear.yyyy}}
          position-with-change.current-position(:song='song' :year='currentYear')
    template(v-if='fullSongData?.spotifyId || fullSongData?.youtubeVideoId' #embeds)
      .media-embeds
        .media-embed.spotify-embed(v-if='fullSongData?.spotifyId')
          spotify-player(
            :spotify-id='fullSongData.spotifyId'
            :cover='song.album.cover'
            :width='280'
            mode='preview'
            :active="activeMediaPlayer?.provider === 'spotify' && activeMediaPlayer.id === fullSongData.spotifyId"
            @activate='playSpotify'
          )
        .media-embed.youtube-embed(v-if='fullSongData?.youtubeVideoId')
          youtube-player(
            :video-id='fullSongData.youtubeVideoId'
            :height='75'
            mode='preview'
            :active="activeMediaPlayer?.provider === 'youtube' && activeMediaPlayer.id === fullSongData.youtubeVideoId"
            @activate='playYouTube'
          )
    template(#actions)
      ui-admin-link-btn(:to="`/admin/song/${song.id}`") Admin: nummer aanpassen

  ui-tabs(:tabs="tabs")
    nuxt-page(keepalive :song="song" :full-song-data="fullSongData")

  Teleport(to='body')
    section.media-player-window(v-if='activeMediaPlayer' aria-label='Media player')
      .media-player-window-header
        span {{song.title}} · {{activeMediaPlayer.provider === 'spotify' ? 'Spotify' : 'YouTube'}}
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
          :cover='song.album.cover'
          width='100%'
        )
        youtube-player(
          v-else
          :key='activeMediaPlayer.id'
          mode='player'
          :video-id='activeMediaPlayer.id'
          :title='song.title'
        )
</template>

<script setup lang="ts">
import { mdiAlbum, mdiClose } from '@mdi/js'
import { apiEndpoints } from '~/api/endpoints'
import { idFromSlug } from '~/utils/slug'
import Song from "~/orm/Song";
import {useRepo} from "pinia-orm";

const routeId = useRouteParam('id') || ''
const songId = computed(() => idFromSlug(routeId))

const {data: fullSongData, error, status} = await useApiFetch(
  () => apiEndpoints.song.byId(Number(songId.value)), { lazy: true }
)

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
  const spotifyId = fullSongData.value?.spotifyId
  if (spotifyId) {
    void openMediaPlayer({ provider: 'spotify', id: spotifyId })
  }
}

function playYouTube() {
  const youtubeVideoId = fullSongData.value?.youtubeVideoId
  if (youtubeVideoId) {
    void openMediaPlayer({ provider: 'youtube', id: youtubeVideoId })
  }
}

function closeMediaPlayer() {
  mediaPlayerRequest++
  activeMediaPlayer.value = null
}

watch(songId, closeMediaPlayer)

const {currentYear, previousYear} = storeToRefs(useYearStore())
const previousPosition = computed(() => previousYear.value ? song.value.position(previousYear.value, true) : undefined)

const song = computed<Song>(() => {
  const foundSong = useRepo(Song).withAll().find(songId.value)

  if (!foundSong) {
    throw createError({ statusCode: 404, statusMessage: 'Pagina niet gevonden' })
  }

  return foundSong
})
const tabs = computed(() => {
  const prefix = `/nummer/${songId.value}-${song.value.slug}`
  const tabs = [
    { to: `${prefix}/grafiek`, title: 'Op grafiek' },
    { to: `${prefix}/tijdloze`, title: `In de Tijdloze` }
  ]
  if (fullSongData.value?.lyrics) {
    tabs.push({ to: `${prefix}/lyrics`, title: 'Lyrics' })
  }
  tabs.push({ to: `${prefix}/info`, title: 'Info' })
  return tabs
})

definePageMeta({
  noScrollDepth: 2
})
</script>

<style scoped>
  .album-details {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .song-positions {
    display: flex;
    justify-content: flex-start;
    gap: 24px;
  }

  .song-position {
    text-align: center;
  }

  .previous-list-position {
    color: #777;
  }

  .previous-year, .current-year {
    margin-bottom: 4px;
  }

  .previous-year {
    font-size: calc(0.875rem * 0.85);
  }

  .previous-position {
    font-size: 1.25rem;
  }

  .current-year {
    font-size: 0.875rem;
  }

  .current-position :deep(> div:first-child) {
    font-size: 1.5rem;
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

  div.media-embeds {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    row-gap: 10px;
  }

  .media-embed {
    max-width: 100%;
  }

  @media (max-width: 600px) {
    .media-player-window {
      right: 12px;
      bottom: 12px;
      width: calc(100vw - 24px);
    }
  }
</style>
