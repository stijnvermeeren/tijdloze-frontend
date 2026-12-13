<template lang="pug">
Title Mijn account
div
  h2 Mijn account
  template(v-if="isAuthenticated")
    p.account-identity(v-if="user") Aangemeld als #[user-avatar(:id="user.id" :user-name="displayNameWithFallback || ''" :is-admin="isAdmin")]
    p(v-if="user") Actief sinds {{ useDateFormat(user.created, { format: 'D MMMM YYYY' }) || 'onbekend' }}
    ui-alert(v-if="nameSaved" type="success" title="Je gebruikersnaam is gewijzigd.")
    v-btn(:prepend-icon="mdiPencil" @click="editingName = true; nameSaved = false") Gebruikersnaam wijzigen
    display-name-dialog(v-if="editingName" v-model="editingName" editing @saved="nameSaved = true")
    ui-alert.mt-4(v-if="error" type="error" title="Er is iets misgegaan") {{ error }}
    div.mt-4
      v-btn(:prepend-icon="mdiLogout" @click="logout" :disabled="loggingOut" :loading="loggingOut") Afmelden
  template(v-else)
    p Meld je aan om je account te beheren.
    v-btn(:to="{ path: '/auth/login', query: { redirect: route.fullPath } }") Aanmelden / registreren
</template>

<script setup lang="ts">
import { useAuth0 } from '@auth0/auth0-vue'
import { mdiLogout, mdiPencil } from '@mdi/js'
import useDateFormat from '~/composables/useDateFormat'

const route = useRoute()
const config = useRuntimeConfig()
const { isAuthenticated, displayNameWithFallback, isAdmin, user } = storeToRefs(useAuthStore())
const editingName = ref(false)
const nameSaved = ref(false)
const loggingOut = ref(false)
const error = ref('')
let auth0: ReturnType<typeof useAuth0> | null = null

onMounted(() => {
  auth0 = useAuth0()
})

async function logout() {
  if (!auth0) {
    error.value = 'Afmelden is nog niet beschikbaar. Probeer het opnieuw.'
    return
  }

  loggingOut.value = true
  error.value = ''
  try {
    await auth0.logout({ logoutParams: { returnTo: config.public.auth0LogoutUri } })
  } catch (cause) {
    console.error('Failed to log out from Auth0', cause)
    error.value = 'Afmelden is niet gelukt. Probeer het opnieuw.'
  } finally {
    loggingOut.value = false
  }
}
</script>

<style scoped>
.account-identity {
  overflow-wrap: anywhere;
}

</style>
