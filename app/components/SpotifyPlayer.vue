<template lang="pug">
button.spotify-preview(
  v-if="mode === 'preview'"
  type='button'
  aria-label='Spotify afspelen'
  title='Spotify afspelen'
  :aria-pressed='active'
  :class='{ "is-muted": active }'
  @click='emit("activate")'
)
  .spotify-preview-cover
    album-cover(:cover='cover')
  v-icon.spotify-preview-logo(:icon='mdiSpotify' size='36' color='#1db954')
div.spotify-embed(v-else-if='!apiFailed' ref='embedContainer')
template(v-else)
  spotify(:spotify-id='spotifyId' :width='width')
  div.spotify-error(role='status') Spotify kon niet automatisch starten. Gebruik de speler om af te spelen.
</template>

<script setup lang="ts">
import { mdiSpotify } from '@mdi/js'

type SpotifyEmbedController = {
  play(): void
  pause(): void
}

type SpotifyIframeApi = {
  createController(
    element: HTMLElement,
    options: { uri: string; width: number | string; height: number },
    callback: (controller: SpotifyEmbedController) => void
  ): void
}

type SpotifyWindow = Window & {
  onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void
  spotifyIframeApi?: SpotifyIframeApi
}

const props = withDefaults(defineProps<{
  spotifyId: string
  cover?: string
  width?: number | string
  mode?: 'preview' | 'player'
  active?: boolean
}>(), {
  width: 280,
  mode: 'preview',
  active: false
})

const emit = defineEmits<{
  activate: []
}>()

const apiFailed = ref(false)
const embedContainer = useTemplateRef<HTMLDivElement>('embedContainer')

let spotifyApiPromise: Promise<SpotifyIframeApi> | undefined
let disposed = false
let activeController: SpotifyEmbedController | undefined

function loadSpotifyIframeApi(): Promise<SpotifyIframeApi> {
  const spotifyWindow = window as SpotifyWindow
  if (spotifyWindow.spotifyIframeApi) {
    return Promise.resolve(spotifyWindow.spotifyIframeApi)
  }
  if (spotifyApiPromise) {
    return spotifyApiPromise
  }

  spotifyApiPromise = new Promise((resolve, reject) => {
    spotifyWindow.onSpotifyIframeApiReady = api => {
      spotifyWindow.spotifyIframeApi = api
      resolve(api)
    }

    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.addEventListener('error', () => reject(new Error('Spotify Embed API failed to load')), { once: true })
    document.head.append(script)
  })

  return spotifyApiPromise
}

async function startPlayback() {
  try {
    const api = await loadSpotifyIframeApi()
    const container = embedContainer.value
    if (disposed || !container) {
      return
    }
    api.createController(
      container,
      {
        uri: `spotify:track:${props.spotifyId}`,
        width: props.width,
        height: 80
      },
      controller => {
        if (disposed) {
          controller.pause()
          return
        }
        activeController = controller
        controller.play()
      }
    )
  } catch (error) {
    if (disposed) {
      return
    }
    console.error('Could not start Spotify playback in the player window', error)
    apiFailed.value = true
  }
}

onMounted(() => {
  if (props.mode === 'player') {
    void startPlayback()
  }
})

onBeforeUnmount(() => {
  disposed = true
  activeController?.pause()
})
</script>

<style scoped>
.spotify-preview {
  position: relative;
  display: grid;
  width: 150px;
  max-width: 100%;
  aspect-ratio: 2 / 1;
  height: auto;
  padding: 0;
  overflow: hidden;
  place-items: center;
  border: 0;
  border-radius: 12px;
  background-color: #121212;
  cursor: pointer;
}

.spotify-preview-cover {
  position: absolute;
  inset: 0;
}

.spotify-preview-cover :deep(.cover) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
}

.spotify-preview::before {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  content: '';
}

.spotify-preview-logo {
  position: relative;
  z-index: 1;
}

.spotify-preview:hover {
  background-color: #282828;
}

.spotify-preview:focus-visible {
  outline: 2px solid #1db954;
  outline-offset: 2px;
}

.spotify-preview.is-muted {
  filter: grayscale(1);
  opacity: 0.5;
}

.spotify-error {
  margin-top: 4px;
  font-size: 0.8rem;
  color: #777;
}
</style>
