import type { WikipediaFindResponse } from '../contracts/wikipedia'
import type { ManagedCrawlStartResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const wikipediaEndpoints = {
  crawl: () => endpoint<ManagedCrawlStartResponse>('wikipedia/crawl'),
  find: () => endpoint<WikipediaFindResponse>('wikipedia/find'),
} as const