<template lang="pug">
  comments-sheet
    template(#header v-if='isAuthenticated')
      div.commentHeader(v-if="user && displayName")
        user-avatar(:id="user.id" :user-name="displayName" :is-admin="user.isAdmin")
      v-textarea(
        :disabled='submitting'
        :readonly='!displayName'
        :aria-haspopup="!displayName ? 'dialog' : undefined"
        label='Schrijf een nieuwe reactie...'
        v-model='message'
        @focus="isExpanded = true"
        @click="onInputClick"
        @keydown="onInputKeydown"
        hide-details
        rows="1"
        auto-grow
        density="comfortable"
      )
    div(v-if="isAuthenticated && isExpanded")
      v-btn.formsubmit(
        :prepend-icon="mdiSend"
        :disabled='submitting || invalidMessage' @click='submit()'
        density="comfortable"
      )
        | Verzenden
    .message(v-if='!isAuthenticated')
      | Om reacties te plaatsen, moet je je #[nuxt-link(:to="{path: '/auth/login', query: {redirect: route.fullPath}}") aanmelden/registeren].
    display-name-dialog(v-if="nameDialogOpen" v-model="nameDialogOpen")
</template>

<script setup lang="ts">
import {mdiSend} from "@mdi/js";
import { apiEndpoints } from '~/api/endpoints'
import {useAuthStore} from "~/stores/auth";
const emit = defineEmits(['submitted'])

const props = withDefaults(defineProps<{
  expanded?: boolean
  parentId?: number
}>(), {
  expanded: false,
})


const isExpanded = ref(!!props.expanded)
const nameDialogOpen = ref(false)
const message = ref("")
const submitting = ref(false)

const route = useRoute()
const { isAuthenticated, displayName, user } = storeToRefs(useAuthStore())
const invalidMessage = computed(() => {
  return message.value.length === 0;
})

function onInputClick() {
  if (!displayName.value) nameDialogOpen.value = true
}

function onInputKeydown(event: KeyboardEvent) {
  if (!displayName.value && !event.ctrlKey && !event.metaKey && !event.altKey &&
      (event.key.length === 1 || event.key === 'Enter')) {
    event.preventDefault()
    nameDialogOpen.value = true
  }
}

async function submit() {
  submitting.value = true;

  const data = {
    message: message.value,
    parentId: props.parentId
  };
  await useNuxtApp().$api(apiEndpoints.comment.create(), data)
  submitting.value = false;
  message.value = '';
  emit('submitted');
}
</script>
