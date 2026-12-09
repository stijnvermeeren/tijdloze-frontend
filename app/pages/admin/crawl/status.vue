<template lang="pug">
Title Admin: Crawl status
div
  h2 Crawl status
  p
    nuxt-link(to="/admin/crawl") Back to crawl actions
  ui-alert(v-if="pageError" type="error" :title="pageError")
  p(v-if="crawls.length === 0") No crawls are being tracked in this browser.

  v-card.mb-4(v-for="crawl in crawls" :key="crawl.id")
    v-card-title.d-flex.align-center
      span {{crawlTypeLabel(crawl.type)}}
      v-chip.ml-3(:color="statusColor(crawl.status)" size="small") {{crawl.status ?? 'Checking'}}
      v-spacer
      v-btn(
        v-if="crawl.status === 'running'"
        color="error"
        variant="text"
        size="small"
        :loading="crawl.interrupting"
        :disabled="crawl.interrupting"
        @click="interruptCrawl(crawl)"
      ) Interrupt
      v-btn(variant="text" size="small" @click="forgetCrawl(crawl.id)") Forget
    v-card-text
      div Crawl ID: {{crawl.id}}
      div(v-if="(crawl.status === 'running' || crawl.status === 'cancelling') && crawl.total > 0")
        | Processed {{crawl.completed}} of {{crawl.total}}
        v-progress-linear.mt-2(:model-value="progress(crawl)" color="primary")
      div(v-else-if="crawl.status === 'running'") Waiting for crawl items to load...
      div(v-else-if="crawl.status === 'unknown'") This crawl is no longer known to the server.
      div(v-if="crawl.error" class="text-error") {{crawl.error}}
      div.mt-4(v-if="crawl.logs.length")
        h3 Logs
        ul.crawl-logs
          li(v-for="(log, index) in crawl.logs" :key="`${index}-${log}`") {{log}}
      div(v-else) No logs received yet.
</template>

<script setup lang="ts">
import type { ManagedCrawlStatus } from '~/api/contracts'
import { apiEndpoints } from '~/api/endpoints'
import {
  loadTrackedCrawls,
  saveTrackedCrawls,
  type TrackedCrawl,
} from '~/utils/managedCrawls'

definePageMeta({ middleware: 'admin' })

interface CrawlStatusView extends TrackedCrawl {
  status?: ManagedCrawlStatus | 'unknown'
  completed: number
  total: number
  logs: string[]
  error?: string
  interrupting: boolean
  requestVersion: number
}

const {$api} = useNuxtApp()
const crawls = ref<CrawlStatusView[]>([])
const pageError = ref('')
const pollingInterval = ref<ReturnType<typeof setInterval>>()
let polling = false

onMounted(() => {
  try {
    crawls.value = loadTrackedCrawls().map(crawl => ({
      ...crawl,
      completed: 0,
      total: 0,
      logs: [],
      interrupting: false,
      requestVersion: 0,
    }))
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Unable to load saved crawl tracking data.'
    return
  }

  void pollCrawls()
  pollingInterval.value = setInterval(() => void pollCrawls(), 1500)
})

onBeforeUnmount(() => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
  }
})

async function pollCrawls() {
  if (polling) {
    return
  }
  polling = true
  try {
    const pending = crawls.value.filter(crawl =>
      crawl.status !== 'completed'
      && crawl.status !== 'failed'
      && crawl.status !== 'cancelled'
      && crawl.status !== 'unknown'
      && !crawl.interrupting
    )
    await Promise.all(pending.map(async crawl => {
      const requestVersion = crawl.requestVersion
      try {
        const status = await $api(apiEndpoints.managedCrawl.status(crawl.id))
        if (crawl.requestVersion !== requestVersion) return
        Object.assign(crawl, {
          status: status.status,
          completed: status.completed,
          total: status.total,
          logs: status.logs,
          error: undefined,
        })
      } catch (error) {
        if (crawl.requestVersion !== requestVersion) return
        if (httpStatus(error) === 404) {
          crawl.status = 'unknown'
          crawl.error = undefined
        } else {
          crawl.error = error instanceof Error ? error.message : 'Unable to load crawl status.'
        }
      }
    }))
  } finally {
    polling = false
  }
}

async function interruptCrawl(crawl: CrawlStatusView) {
  if (crawl.status !== 'running' || crawl.interrupting) {
    return
  }

  crawl.interrupting = true
  crawl.requestVersion++
  crawl.error = undefined
  try {
    const response = await $api(apiEndpoints.managedCrawl.cancel(crawl.id))
    crawl.status = response.status
  } catch (error) {
    const status = httpStatus(error)
    if (status === 404) {
      crawl.status = 'unknown'
      crawl.error = undefined
    } else if (status === 409) {
      crawl.error = 'This crawl has already finished; refreshing its status.'
      void pollCrawls()
    } else {
      crawl.error = error instanceof Error ? error.message : 'Unable to interrupt crawl.'
    }
  } finally {
    crawl.interrupting = false
  }
}

function forgetCrawl(id: string) {
  crawls.value = crawls.value.filter(crawl => crawl.id !== id)
  try {
    saveTrackedCrawls(loadTrackedCrawls().filter(crawl => crawl.id !== id))
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Unable to update saved crawl tracking data.'
  }
}

function httpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') {
    return undefined
  }
  const fetchError = error as { statusCode?: unknown; response?: { status?: unknown } }
  const status = fetchError.statusCode ?? fetchError.response?.status
  return typeof status === 'number' ? status : undefined
}

function crawlTypeLabel(type: string) {
  switch (type) {
    case 'artists-spotify':
      return 'Wikidata: artists with Spotify IDs'
    case 'artist-details':
      return 'Wikidata: artist details'
    case 'album-details':
      return 'Wikidata: album details'
    case 'song-details':
      return 'Wikidata: song details'
    default:
      return type
  }
}

function statusColor(status: CrawlStatusView['status']) {
  if (status === 'completed') return 'success'
  if (status === 'failed' || status === 'unknown') return 'error'
  if (status === 'cancelling' || status === 'cancelled') return 'warning'
  return 'primary'
}

function progress(crawl: CrawlStatusView) {
  return crawl.total > 0 ? Math.min((crawl.completed / crawl.total) * 100, 100) : 0
}
</script>

<style scoped>
.crawl-logs {
  max-height: 24rem;
  overflow-y: auto;
  white-space: pre-wrap;
}
</style>
