<template lang="pug">
  span.userAvatar(:class="{ truncate }")
    span.user-details(v-tooltip="`Unieke ID: ${id.substring(id.length - 6)}`")
      Avatar.avatar(:id="avatarMaskId" :name="id" variant="marble" :colors='colors' :size="20")
      span.name {{ userName }}
    span.admin(v-if="isAdmin")
      v-icon(:icon="mdiCheckDecagram" v-tooltip="'tijdloze.rocks admin'" size="16")
</template>

<script setup lang="ts">
import Avatar from 'vue-boring-avatars'
import { mdiCheckDecagram } from "@mdi/js";
import { useId } from 'vue'

withDefaults(defineProps<{
  id: string
  userName: string
  isAdmin?: boolean
  truncate?: boolean
}>(), {
  isAdmin: false
})

const colors = ["#336699","#33aabb","#44ddee","#aaeeff","#ffeeaa","#ffcc33","#ff9944","#ff6655","#ee5566","#dd4477"]
const avatarMaskId = useId()

</script>

<style scoped>
span.userAvatar {
  * {
    vertical-align: middle;
  }
  span.name {
    margin-left: 6px;
    font-weight: bold;
  }
  span.admin {
    color: #7766ff;
    margin-left: 4px;
  }

  &.truncate {
    display: flex;
    align-items: center;
    min-width: 0;
    max-width: 100%;

    .user-details {
      display: flex;
      align-items: center;
      min-width: 0;
    }

    .avatar, .admin {
      flex: none;
    }

    .name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

</style>