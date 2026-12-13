<template lang="pug">
div.mt-5.mb-7(v-if="!isNotFound")
  div.title Wikipedia ({{language}})
  template(v-if="wikipediaContent")
    div.details
      div Inhoud van Wikipedia met licentie #[a(href="https://creativecommons.org/licenses/by-sa/4.0/deed.nl") Creative Commons BY-SA 4.0]
      div Laatst geladen: {{lastUpdate}}
    div.px-5.mt-2.wikipediaContent(v-html="sanitizedContent")
  div(v-else)
    v-progress-circular(indeterminate size="small")
  div.px-5
    ui-external-link-btn(:href="url") Lees meer op Wikipedia
</template>

<script setup lang="ts">
import { apiEndpoints } from '~/api/endpoints'
import sanitizeHtml from 'sanitize-html';

const props = defineProps<{
  language: string
  url: string
}>()

const {data: wikipediaContent, error} = await useApiFetch(
  apiEndpoints.wikipedia.find(),
  {
    query: {url: props.url},
    lazy: true,
  }
)

const isNotFound = computed(() => getHttpStatus(error.value) === 404)

watch(isNotFound, (notFound) => {
  if (notFound) {
    console.log('Wikipedia content not found (404):', props.url)
  }
}, { immediate: true })

const lastUpdate = computed(() => {
  const rawLastUpdate = wikipediaContent.value?.lastUpdate
  return rawLastUpdate ? useDateFormat(rawLastUpdate, {ago: true}) : undefined
})

function getHttpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') {
    return undefined
  }

  const fetchError = error as { statusCode?: unknown; response?: { status?: unknown } }
  const status = fetchError.statusCode ?? fetchError.response?.status
  return typeof status === 'number' ? status : undefined
}

const sanitizedContent = computed(() => {
  if (wikipediaContent.value) {
    return sanitizeHtml(wikipediaContent.value.content, {
      allowedTags: ['p', 'i', 'b'],
      allowedAttributes: {
        'p': ['class']
      }
    })
  }
})
</script>

<style>
.title {
  font-weight: bold;
}

.details {
  color: #666;
  font-size: 70%;
  font-style: italic;
}

.wikipediaContent {
  color: #666;
  font-size: 90%;
}

.mw-empty-elt {
  display: none
}
</style>
