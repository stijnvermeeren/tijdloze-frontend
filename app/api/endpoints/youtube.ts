import type { ManagedCrawlStartResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const youtubeEndpoints = {
  crawlSongVideos: () => endpoint<ManagedCrawlStartResponse>('youtube/crawl-song-videos'),
} as const
