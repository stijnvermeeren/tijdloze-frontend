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
          spotify-player(:spotify-id='fullSongData.spotifyId' :cover='song.album.cover' :width='280')
        .media-embed.youtube-embed(v-if='fullSongData?.youtubeVideoId')
          youtube-player(:video-id='fullSongData.youtubeVideoId')
    template(#actions)
      ui-admin-link-btn(:to="`/admin/song/${song.id}`") Admin: nummer aanpassen

  ui-tabs(:tabs="tabs")
    nuxt-page(keepalive :song="song" :full-song-data="fullSongData")
</template>

<script setup lang="ts">
import { mdiAlbum } from '@mdi/js'
import { apiEndpoints } from '~/api/endpoints'
import { idFromSlug } from '~/utils/slug'
import Song from "~/orm/Song";
import {useRepo} from "pinia-orm";

const routeId = useRouteParam('id') || ''
const songId = computed(() => idFromSlug(routeId))

const {data: fullSongData, error, status} = await useApiFetch(
  () => apiEndpoints.song.byId(Number(songId.value)), { lazy: true }
)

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
    { to: prefix, title: `In de Tijdloze` },
    { to: `${prefix}/grafiek`, title: 'Op grafiek' }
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
    justify-content: center;
    gap: 24px;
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

  div.media-embeds {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    column-gap: 10px;
    row-gap: 16px;
  }

  .media-embed {
    max-width: 100%;
  }
</style>
