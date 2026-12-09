import type { ManagedCrawlStartResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const wikidataEndpoints = {
  crawlArtistsSpotify: () => endpoint<ManagedCrawlStartResponse>('wikidata/crawl-artists-spotify'),
  crawlAlbumDetails: () => endpoint<ManagedCrawlStartResponse>('wikidata/crawl-album-details'),
  crawlArtistDetails: () => endpoint<ManagedCrawlStartResponse>('wikidata/crawl-artist-details'),
  crawlSongDetails: () => endpoint<ManagedCrawlStartResponse>('wikidata/crawl-song-details'),
} as const