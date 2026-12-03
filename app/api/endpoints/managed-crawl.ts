import type { ManagedCrawlCancellationResponse, ManagedCrawlStatusResponse } from '../contracts/managed-crawl'
import { endpoint } from './shared'

export const managedCrawlEndpoints = {
  cancel: (id: string) => endpoint<ManagedCrawlCancellationResponse>(`crawl/${encodeURIComponent(id)}`, 'DELETE'),
  status: (id: string) => endpoint<ManagedCrawlStatusResponse>(`crawl/${encodeURIComponent(id)}`),
} as const
