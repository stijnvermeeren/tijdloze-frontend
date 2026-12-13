<template lang="pug">
comments-sheet(v-if="!isDeleted || isAdmin" ref="commentSheet" :class="{'mine': isMine}")
  template(#header)
    div.commentHeader
      user-avatar(v-if="comment.userId" :id="comment.userId" :user-name="comment.name" :is-admin="comment.isAdmin")
      span.legacyName(v-else) {{ comment.name }}
      span.created(v-tooltip="`Gepubliceerd: ${useDateFormat(comment.created)}`")
        NuxtTime(v-if="createdIsRecent" :datetime="comment.created" locale="nl" relative)
        template(v-else) {{ useDateFormat(comment.created) }}
      span.updated(v-if="showUpdated")
        | (
        span(v-tooltip="`Laatste wijziging: ${useDateFormat(comment.updated)}`") gewijzigd
        | )
      span.icons
        span(v-if="isMine")
          v-btn(:icon="mdiPencil" @click="editComment" title="Wijzigen" density="comfortable" size="x-small" color="blue" variant="outlined")
        span(v-if="!isDeleted && (isMine || isAdmin)")
          v-btn(:icon="mdiDelete" @click="deleteComment" title="Verwijderen" density="comfortable" size="x-small" color="orange" variant="outlined")
        span(v-if="isDeleted && isAdmin")
          v-btn(:icon="mdiRestore" @click="restoreComment" title="Terugzetten" density="comfortable" size="x-small" color="green" variant="outlined")
  div
    template(v-if="!editing")
      div.bericht(:id="messageId" ref="messageElement" :class="{ collapsed: !expanded, long: isOverflowing }") {{message.trim()}}
      button.expand-message(v-if="isOverflowing || expanded" type="button" :aria-expanded="expanded" :aria-controls="messageId" @click="toggleExpanded") {{ expanded ? 'Toon minder' : 'Lees meer' }}
    comments-edit-form(v-else :comment-id="comment.id" :message="message" @submitted="commentEdited")
</template>

<script setup lang="ts">
import {mdiDelete, mdiPencil, mdiRestore} from "@mdi/js";
import type { CommentItem } from '~/api/contracts'
import { apiEndpoints } from '~/api/endpoints'
import {useAuthStore} from "~/stores/auth";
import CommentsSheet from './Sheet.vue'

const {$api} = useNuxtApp()
const emit = defineEmits(['deleted', 'restored'])

const props = defineProps<{
  comment: CommentItem
}>()

const agoMaxDays = 7
const relativeTimeReference = useState('comment-relative-time-reference', () => Date.now())
const createdIsRecent = computed(() =>
  relativeTimeReference.value - new Date(props.comment.created).getTime() < agoMaxDays * 24 * 60 * 60 * 1000
)

onMounted(() => {
  relativeTimeReference.value = Date.now()
})

const isDeleted = ref(!!props.comment.deleted)
const message = ref(props.comment.message)
const editing = ref(false)
const expanded = ref(false)
const isOverflowing = ref(false)
const messageId = useId()
const messageElement = useTemplateRef<HTMLElement>('messageElement')
const commentSheet = useTemplateRef<InstanceType<typeof CommentsSheet>>('commentSheet')

async function toggleExpanded() {
  expanded.value = !expanded.value
  if (!expanded.value) {
    await nextTick()
    const element = commentSheet.value?.$el
    if (!expanded.value && element instanceof HTMLElement) {
      element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }
}

function updateOverflow() {
  const element = messageElement.value
  if (!expanded.value && element) {
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight)
    isOverflowing.value = element.scrollHeight > Math.ceil(lineHeight * 8)
  }
}

useResizeObserver(messageElement, updateOverflow)
watch([message, editing, expanded, messageElement], updateOverflow, { flush: 'post' })

const { isAuthenticated, isAdmin, user } = storeToRefs(useAuthStore())

const isMine = computed(() => {
  const userId = user.value?.id
  return isAuthenticated.value && userId === props.comment.userId;
})
const showUpdated = computed(() => {
  const differenceMillis = new Date(props.comment.updated).getTime() - new Date(props.comment.created).getTime();
  return differenceMillis > 10000;
})

function editComment() {
  editing.value = true;
}

function commentEdited(newMessage: string) {
  message.value = newMessage;
  editing.value = false;
  expanded.value = false;
}
async function deleteComment() {
  if (confirm("Wil je dit bericht werkelijk verwijderen?")) {
    await $api(apiEndpoints.comment.delete(props.comment.id))
    isDeleted.value = true
    emit("deleted")
  }
}
async function restoreComment() {
  if (confirm("Wil je dit bericht werkelijk terugzetten?")) {
    await $api(apiEndpoints.comment.restore(props.comment.id), undefined)
    isDeleted.value = false
    emit("restored")
  }
}

</script>

<style scoped>
  @import "../../assets/styleConfig.css";

  div.commentHeader {
    > * {
      vertical-align: middle
    }
    span.legacyName {
      font-weight: bold;
    }
    span.created {
      margin-left: 30px;
      color: #444;
    }
    span.updated {
      margin-left: 10px;
      color: #444;
    }

    span.icons {
      margin-left: 20px;
      span {
        margin-left: 10px;
      }
    }
  }

  div.bericht {
    white-space: pre-wrap;
    overflow: auto;
    overflow-wrap: anywhere;
  }

  div.bericht.collapsed {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 8;
    -webkit-line-clamp: 8;
    overflow: hidden;
  }

  div.bericht.collapsed.long {
    line-clamp: 5;
    -webkit-line-clamp: 5;
  }

  .expand-message {
    appearance: none;
    display: inline;
    padding: 0;
    border: 0;
    background: transparent;
    font: inherit;
    color: var(--link-color);
    cursor: pointer;
    text-align: left;
    text-decoration: underline;

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        color: var(--hover-link-color);
      }
    }
  }

  .deleted {
    font-style: italic;
  }
</style>
