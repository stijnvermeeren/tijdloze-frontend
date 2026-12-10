import { authGuard, useAuth0 } from '@auth0/auth0-vue'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()
  const auth0 = useAuth0()

  if (import.meta.client) {
    const loggedIn = await authGuard(to)
    if (loggedIn) {
      await useSetUser(auth0)
      if (!authStore.isAdmin) {
        return navigateTo('/', { replace: true, external: true })
      }
    } else {
      return navigateTo('/', { replace: true, external: true })
    }
  } else {
    return navigateTo({ path: '/auth/login', query: { redirect: to.fullPath } }, { replace: true })
  }
})
