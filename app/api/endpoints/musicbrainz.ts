import type { ApiIdResponse } from '../contracts/shared'
import type { ManagedCrawlStartResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const musicbrainzEndpoints = {
  albumById: (musicbrainzId: string) => endpoint<ApiIdResponse>(`album/musicbrainz/${musicbrainzId}`),
  artistById: (musicbrainzId: string) => endpoint<ApiIdResponse>(`artist/musicbrainz/${musicbrainzId}`),
  crawlAlbumDetails: () => endpoint<ManagedCrawlStartResponse>('musicbrainz/crawl-album-details'),
  crawlArtistDetails: () => endpoint<ManagedCrawlStartResponse>('musicbrainz/crawl-artist-details'),
  crawlSongDetails: () => endpoint<ManagedCrawlStartResponse>('musicbrainz/crawl-song-details'),
  crawlSongs: () => endpoint<void>('musicbrainz/crawl-songs'),
} as const