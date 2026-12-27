<template lang="pug">
div
  div(:inert="submitting || !!createdSong")
    div(:inert="!!submittedArtistId")
      div.heading Artiest
      admin-new-song-wizard-artist.indent(ref="artistRef")
    div(:inert="!!submittedSecondArtistId")
      v-checkbox(v-model="hasSecondArtist" label="Tweede artiest")
    div(v-show="hasSecondArtist" :inert="!!submittedSecondArtistId")
      div.heading Tweede artiest
      admin-new-song-wizard-artist.indent(ref="secondArtistRef")

    div(:inert="!!submittedAlbumId")
      div.heading Album
      admin-new-song-wizard-album.indent(:artist-id="artistId" ref="albumRef")

    div.heading Nummer
    admin-new-song-wizard-song(
      :artist-id="artistId"
      :artist-name="artistRef?.artistName"
      :album-title="albumRef?.albumTitle"
      ref="songRef"
      @existingSong="emit('existingSong', $event)"
    )

  div
    ui-alert(v-if="submitError" type="error") {{submitError}}
    slot(name="submit" :is-valid="isValid" :submitting="submitting" :submit="submit")
      v-btn(
        color="blue"
        rounded
        :disabled='!isValid || submitting'
        @click='submit'
      ) {{buttonLabel}}
    slot(name="after-submit")
</template>

<script setup lang="ts">
import type { ApiIdResponse } from '~/api/contracts'
import type ArtistWizard from './Artist.vue'
import type AlbumWizard from './Album.vue'
import type SongWizard from './Song.vue'

interface SongPreset {
  artistName: string
  artistMBId?: string
  artistCountryId?: string
  secondArtistName?: string
  secondArtistMBId?: string
  secondArtistCountryId?: string
  albumTitle: string
  albumMBId?: string
  albumYear?: number
  albumIsSingle: boolean
  albumIsSoundtrack: boolean
  songTitle: string
  recordingMBId?: string
  workMBId?: string
  language?: string
  leadVocals?: string
}

const emit = defineEmits(['existingSong', 'newSong'])

const artistRef = useTemplateRef<InstanceType<typeof ArtistWizard>>('artistRef')
const secondArtistRef = useTemplateRef<InstanceType<typeof ArtistWizard>>('secondArtistRef')
const albumRef = useTemplateRef<InstanceType<typeof AlbumWizard>>('albumRef')
const songRef = useTemplateRef<InstanceType<typeof SongWizard>>('songRef')

const hasSecondArtist = ref(false)
const submitting = ref(false)
const createdSong = ref<ApiIdResponse | undefined>(undefined)
const submittedArtistId = ref<number | undefined>(undefined)
const submittedSecondArtistId = ref<number | undefined>(undefined)
const submittedAlbumId = ref<number | undefined>(undefined)
const submitError = ref('')

const props = withDefaults(defineProps<{
  buttonLabel?: string
}>(), {
  buttonLabel: "Toevoegen"
})

const artistId = computed<number | undefined>(() => {
  if (artistRef.value?.artistId && artistRef.value.artistType === 'existing') {
    return artistRef.value.artistId;
  }
})
const isValid = computed<boolean>(() => {
  const secondArtistValid = !hasSecondArtist.value || !!secondArtistRef.value?.artistValid
  return !!artistRef.value?.artistValid && secondArtistValid && !!albumRef.value?.albumValid && !!songRef.value?.songValid
})

async function loadPreset(preset: SongPreset) {
  discardCreatedSong()
  await artistRef.value!.loadPreset(preset.artistName, preset.artistMBId, preset.artistCountryId)

  if (preset.secondArtistName) {
    hasSecondArtist.value = true
    await secondArtistRef.value!.loadPreset(preset.secondArtistName, preset.secondArtistMBId, preset.secondArtistCountryId)
  } else {
    hasSecondArtist.value = false
    secondArtistRef.value?.reset()
  }

  await albumRef.value!.loadPreset(preset.albumTitle, preset.albumMBId, preset.albumYear, preset.albumIsSingle, preset.albumIsSoundtrack)
  await songRef.value!.loadPreset(preset.songTitle, preset.recordingMBId, preset.workMBId, preset.language, preset.leadVocals)
}

async function submit() {
  submitting.value = true
  submitError.value = ''
  try {
    if (!createdSong.value) {
      submittedArtistId.value ??= await artistRef.value!.submit()
      const payloadArtistId = submittedArtistId.value
      if (!payloadArtistId) return

      let payloadSecondArtistId = undefined
      if (hasSecondArtist.value) {
        submittedSecondArtistId.value ??= await secondArtistRef.value!.submit()
        payloadSecondArtistId = submittedSecondArtistId.value
      }

      submittedAlbumId.value ??= await albumRef.value!.submit(payloadArtistId)
      const payloadAlbumId = submittedAlbumId.value
      if (!payloadAlbumId) return

      createdSong.value = await songRef.value!.submit(payloadArtistId, payloadSecondArtistId, payloadAlbumId)
    }

    emit('newSong', createdSong.value)
  } catch (error) {
    console.error('Failed to create song', error)
    submitError.value = 'Het aanmaken is mislukt of kon niet worden bevestigd. Controleer of het nummer al bestaat voordat je opnieuw probeert.'
  } finally {
    submitting.value = false
  }
}

function reset() {
  artistRef.value!.reset()
  hasSecondArtist.value = false
  secondArtistRef.value!.reset()
  albumRef.value!.reset()
  songRef.value!.reset()
  createdSong.value = undefined
  submittedArtistId.value = undefined
  submittedSecondArtistId.value = undefined
  submittedAlbumId.value = undefined
  submitError.value = ''
}

function discardCreatedSong() {
  if (createdSong.value || submittedArtistId.value || submittedSecondArtistId.value || submittedAlbumId.value) reset()
  else submitError.value = ''
}

defineExpose({
  discardCreatedSong, loadPreset, reset, submitting
})
</script>

<style scoped>
  .heading {
    margin-bottom: 10px;
    font-size: 20px;
    font-weight: bold;
  }

  div.indent {
    margin-left: 20px;
    margin-bottom: 20px;
  }
</style>
