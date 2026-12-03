import type { MBDatasetSearchResponse } from '../contracts/mbdata'
import type { ManagedCrawlStartResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const mbdataEndpoints = {
  crawlSongs: () => endpoint<ManagedCrawlStartResponse>('mbdata/crawl-songs'),
  searchQuery: () => endpoint<MBDatasetSearchResponse>('mbdata/search-query'),
} as const