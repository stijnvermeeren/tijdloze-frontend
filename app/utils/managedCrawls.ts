export interface TrackedCrawl {
  id: string
  type: string
}

const storageKey = 'tijdloze-wikidata-crawls'

function isTrackedCrawl(value: unknown): value is TrackedCrawl {
  if (!value || typeof value !== 'object') {
    return false
  }
  const crawl = value as Record<string, unknown>
  return typeof crawl.id === 'string'
    && crawl.id.length > 0
    && typeof crawl.type === 'string'
    && crawl.type.length > 0
}

export function loadTrackedCrawls(): TrackedCrawl[] {
  const saved = localStorage.getItem(storageKey)
  if (!saved) {
    return []
  }

  const crawls: unknown = JSON.parse(saved)
  if (!Array.isArray(crawls)) {
    throw new Error('Saved Wikidata crawl tracking data is invalid.')
  }
  return crawls.filter(isTrackedCrawl)
}

export function saveTrackedCrawls(crawls: TrackedCrawl[]) {
  const uniqueCrawls = [...new Map(crawls.map(({ id, type }) => [id, { id, type }])).values()]
  localStorage.setItem(storageKey, JSON.stringify(uniqueCrawls))
}
