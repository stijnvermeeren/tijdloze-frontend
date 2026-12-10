import {createAuth0} from '@auth0/auth0-vue';

export default defineNuxtPlugin((nuxtApp) => {
    const config = useRuntimeConfig()

    nuxtApp.vueApp.use(
        createAuth0({
            domain: config.public.auth0ClientDomain,
            clientId: config.public.auth0ClientId,
            useRefreshTokens: true,
            // Refresh tokens must survive page reloads, otherwise every reload falls back to the iframe flow
            cacheLocation: 'localstorage',
            authorizationParams: {
                redirect_uri: config.public.auth0CallbackUri,
                audience: config.public.auth0Audience,
                scope: 'openid profile email offline_access'
            }
        })
    );
})