<template lang="pug">
form(@submit.prevent="save")
  ui-alert(v-if="error" type="error" title="Er is iets misgegaan") {{ error }}
  ui-alert(v-if="saved" type="success" title="Je gebruikersnaam is gewijzigd.")
  v-text-field(
    v-model="name"
    :class="{ 'mb-4': !authStore.displayName }"
    label="Gebruikersnaam"
    :disabled="saving"
    hide-details
  )
  p.name-info(v-if="authStore.displayName") De gebruikersnaam wordt ook getoond bij alle berichten die je reeds met deze account geschreven hebt.
  v-btn(type="submit" :disabled="saving || !name.trim()" :loading="saving") Gebruikersnaam opslaan
  v-btn.ml-2(v-if="cancellable" type="button" variant="text" :disabled="saving" @click="emit('cancel')") Annuleren
</template>

<script setup lang="ts">
import { apiEndpoints } from '~/api/endpoints'

defineProps<{ cancellable?: boolean }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()
const authStore = useAuthStore()
const { $api } = useNuxtApp()
let suggestedName = authStore.displayNameWithFallback ?? ''
const trimmedSuggestedName = suggestedName.trim()
if (!authStore.displayName && /^[^\s@]+@[^\s@]+$/.test(trimmedSuggestedName)) {
  suggestedName = trimmedSuggestedName.slice(0, trimmedSuggestedName.indexOf('@'))
}
const name = ref(suggestedName)
const saving = ref(false)
const saved = ref(false)
const error = ref('')

async function save() {
  const displayName = name.value.trim()
  if (!displayName || saving.value) return

  saving.value = true
  error.value = ''
  saved.value = false
  try {
    authStore.user = await $api(apiEndpoints.user.displayName(), { displayName })
    name.value = displayName
    saved.value = true
    emit('saved')
  } catch (cause) {
    console.error('Failed to update display name', cause)
    error.value = 'Je gebruikersnaam kon niet worden opgeslagen. Probeer het opnieuw.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.name-info {
  margin: 0.5em 0 1em;
  font-size: 90%;
}
</style>
