export type ManagedCrawlStatus = 'running' | 'cancelling' | 'cancelled' | 'completed' | 'failed'

export interface ManagedCrawlCancellationResponse {
  status: 'cancelling'
}

export interface ManagedCrawlStartResponse {
  id: string
  type: string
  status: 'running'
}

export interface ManagedCrawlStatusResponse {
  id: string
  type: string
  status: ManagedCrawlStatus
  completed: number
  total: number
  logs: string[]
}
