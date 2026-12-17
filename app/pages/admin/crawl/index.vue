<template lang="pug">
Title Admin: Crawler
div
  h2 Crawler
  p
    nuxt-link(to="/admin/crawl/status") View crawl status and logs
  h3 Process results
  ul
    li
      nuxt-link(to="/admin/crawl/artist") Artists
    li
      nuxt-link(to="/admin/crawl/album") Albums
    li
      nuxt-link(to="/admin/crawl/song") Songs
  h3 Wikipedia content
  p (Re)load Wikipedia summary content for all Wikipedia URLs for songs, albums and artists.
  p
    v-btn(
      :loading="starting.includes('Wikipedia content')"
      @click="startCrawl(apiEndpoints.wikipedia.crawl(), 'Wikipedia content')"
    ) Start Wikipedia crawl
  h3 Load details from Musicbrainz export
  p Obtain data such as Musicbrainz Ids from the musicbrainz_export dataset, based on artist name and song title.
  p
    v-btn(
      :loading="starting.includes('MusicBrainz export: songs')"
      @click="startCrawl(apiEndpoints.mbdata.crawlSongs(), 'MusicBrainz export: songs')"
    ) Songs
  h3 Load YouTube videos
  p Find official YouTube music videos, based on artist name and song title.
  p
    v-btn(
      :loading="starting.includes('YouTube: song videos')"
      @click="confirmAndStartYouTubeCrawl"
    ) Songs
  h3 Load details from Musicbrainz
  p Obtain identifiers such as Wikidata Id by calling the Musicbrainz API with an existing Musicbrainz Id.
  p
    v-btn(
      :loading="starting.includes('MusicBrainz: artist details')"
      @click="startCrawl(apiEndpoints.musicbrainz.crawlArtistDetails(), 'MusicBrainz: artist details')"
    ) Artists
    v-btn(
      :loading="starting.includes('MusicBrainz: album details')"
      @click="startCrawl(apiEndpoints.musicbrainz.crawlAlbumDetails(), 'MusicBrainz: album details')"
    ) Albums
    v-btn(
      :loading="starting.includes('MusicBrainz: song details')"
      @click="startCrawl(apiEndpoints.musicbrainz.crawlSongDetails(), 'MusicBrainz: song details')"
    ) Songs
  h3 Load details from Wikidata
  p Obtain identifiers such as Wikipedia URLs by calling the Wikidata API with an existing Wikidata Id.
  p
    v-btn(
      :loading="starting.includes('Wikidata: artists with Spotify IDs')"
      @click="startCrawl(apiEndpoints.wikidata.crawlArtistsSpotify(), 'Wikidata: artists with Spotify IDs')"
    ) Artists with Spotify IDs
    v-btn(
      :loading="starting.includes('Wikidata: artist details')"
      @click="startCrawl(apiEndpoints.wikidata.crawlArtistDetails(), 'Wikidata: artist details')"
    ) Artist details
    v-btn(
      :loading="starting.includes('Wikidata: album details')"
      @click="startCrawl(apiEndpoints.wikidata.crawlAlbumDetails(), 'Wikidata: album details')"
    ) Album details
    v-btn(
      :loading="starting.includes('Wikidata: song details')"
      @click="startCrawl(apiEndpoints.wikidata.crawlSongDetails(), 'Wikidata: song details')"
    ) Song details
  ui-alert(v-if="startMessage" :key="startMessageType" :type="startMessageType" :title="startMessage")
    nuxt-link(v-if="trackedCrawlId" to="/admin/crawl/status") Follow this crawl
</template>

<script setup lang="ts">
import type { ApiEndpoint } from '~/api/endpoints'
import type { ManagedCrawlStartResponse } from '~/api/contracts'
import { apiEndpoints } from '~/api/endpoints'
import { saveTrackedCrawls, loadTrackedCrawls } from '~/utils/managedCrawls'
const {$api} = useNuxtApp()

definePageMeta({
  middleware: 'admin'
})

const starting = ref<string[]>([])
const startMessage = ref('')
const startMessageType = ref<'error' | 'success'>('success')
const trackedCrawlId = ref('')

function confirmAndStartYouTubeCrawl() {
  if (confirm('Deze crawl zal ongeveer $5 tot $10 credits van Scrapewise opgebruiken. Ben je er zeker van?')) {
    startCrawl(apiEndpoints.youtube.crawlSongVideos(), 'YouTube: song videos')
  }
}

async function startCrawl(
  endpoint: ApiEndpoint<ManagedCrawlStartResponse, undefined, 'GET'>,
  label: string,
) {
  if (starting.value.includes(label)) return
  starting.value.push(label)
  startMessage.value = ''
  trackedCrawlId.value = ''
  startMessageType.value = 'success'

  let crawl: { id: string; type: string }
  let message = `Started ${label} crawl.`
  try {
    const response = await $api(endpoint)
    if (typeof response?.id !== 'string' || !response.id) {
      throw new Error('The server did not return a crawl ID.')
    }
    crawl = { id: response.id, type: label }
  } catch (error) {
    const activeCrawlId = getConflictCrawlId(error)
    if (!activeCrawlId) {
      startMessageType.value = 'error'
      startMessage.value = error instanceof Error ? error.message : 'Unable to start the crawl.'
      starting.value = starting.value.filter(type => type !== label)
      return
    }

    crawl = { id: activeCrawlId, type: label }
    message = `A ${label} crawl is already running; it has been added to tracking.`
  }

  try {
    rememberCrawl(crawl)
    startMessageType.value = 'success'
    startMessage.value = message
  } catch (error) {
    startMessageType.value = 'error'
    startMessage.value = `Crawl ${crawl.id} started, but its ID could not be saved: ${
      error instanceof Error ? error.message : 'unknown storage error'
    }`
  } finally {
    starting.value = starting.value.filter(type => type !== label)
  }
}

function rememberCrawl(crawl: { id: string; type: string }) {
  const saved = loadTrackedCrawls()
  saveTrackedCrawls([...saved, crawl])
  trackedCrawlId.value = crawl.id
}

function getConflictCrawlId(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') {
    return undefined
  }
  const fetchError = error as {
    statusCode?: unknown
    response?: { status?: unknown }
    data?: unknown
  }
  const status = fetchError.statusCode ?? fetchError.response?.status
  if (status !== 409 || !fetchError.data || typeof fetchError.data !== 'object') {
    return undefined
  }
  const crawlId = (fetchError.data as { crawlId?: unknown }).crawlId
  return typeof crawlId === 'string' ? crawlId : undefined
}
</script>

<style scoped>

</style>
