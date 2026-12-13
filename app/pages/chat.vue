<template lang="pug">
Title Chatbox
div
  h2 De Tijdloze chatbox
  template(v-if='chatEnabled || skipSettingsCheck')
    div(v-if='isAuthenticated')
      div(v-if='displayName')
        chat
        ui-alert.mt-4
          div Hou het spannend voor iedereen alsjeblieft. Wie in de chat informatie lekt over noteringen in de Tijdloze die nog niet op de radio zijn uitgezonden, kan onmiddellijk en zonder waarschuwing geblokkeerd worden.
      .name-required(v-else)
        p Kies eerst een gebruikersnaam om de chatbox te gebruiken.
        v-btn(@click="nameDialogOpen = true") Kies een gebruikersnaam
        display-name-dialog(v-if="nameDialogOpen" v-model="nameDialogOpen")
    div(v-else)
      | Om toegang te krijgen tot de chatbox moet je je #[nuxt-link(:to="{path: '/auth/login', query: {redirect: route.fullPath}}") aanmelden/registeren].
  template(v-else)
    div Sorry, de chatbox is (nog) niet toegankelijk op dit moment. Probeer later nog eens.
</template>

<script setup lang="ts">
import type { TextValueResponse } from '~/api/contracts'
import { apiEndpoints } from '~/api/endpoints'
import { textKey } from '~/api/endpoints/text'
import { queryKeys } from '~/api/queryKeys'
import {useAuthStore} from "~/stores/auth";
const {data: chatEnabled} = await useApiFetch(
  apiEndpoints.text.byKey(textKey.chatOn),
  { transform: (data: TextValueResponse) => data.value === 'on', key: queryKeys.text.chatOn }
)

const route = computed(() => {
  return useRoute()
})
const isAuthenticated = computed(() => {
  return useAuthStore().isAuthenticated;
})
const displayName = computed(() => {
  return useAuthStore().displayName;
})
const skipSettingsCheck = computed(() => {
  return 'skipSettingsCheck' in useRoute().query
})
const nameDialogOpen = ref(false)
watch(
  () => (chatEnabled.value || skipSettingsCheck.value) && isAuthenticated.value && !displayName.value,
  needsName => {
    if (needsName) nameDialogOpen.value = true
  },
  { immediate: true }
)
</script>

<style scoped>
.name-required {
  margin: 1em 0;
}
</style>
