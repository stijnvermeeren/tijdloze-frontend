import {useAuth0} from "@auth0/auth0-vue";
import { apiEndpoints } from '~/api/endpoints'
import {usePollStore} from "~/stores/poll";
import {useAuthStore} from "~/stores/auth";

export default async function (auth0: ReturnType<typeof useAuth0>) {
  const {$api} = useNuxtApp()
  const user = auth0.user.value
  if (user) {
    const authStore = useAuthStore()
    try {
      const accessToken = await auth0.getAccessTokenSilently()
      if (!accessToken) {
        throw new Error('Auth0 did not return an access token')
      }
      authStore.accessToken = accessToken

      const data = {
        name: user.name,
        firstName: user.given_name,
        lastName: user.family_name,
        nickname: user.nickname,
        email: user.email,
        emailVerified: user.email_verified
      }
      authStore.user = await $api(apiEndpoints.user.current(), data)
    } catch (error) {
      authStore.user = null
      authStore.accessToken = null
      console.error('Failed to synchronize the Auth0 user with the application', error)
      return false
    }

    void $api(apiEndpoints.poll.myVotes())
      .then(pollData => {
        usePollStore().votes = pollData.votes
      })
      .catch(error => {
        console.error('Failed to load the authenticated user poll votes', error)
      })
    return true
  } else {
    useAuthStore().user = null;
    useAuthStore().accessToken = null;
    return false
  }
}
