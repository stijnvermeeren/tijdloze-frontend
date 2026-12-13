<template lang="pug">
v-sheet.comment(:elevation="0" rounded)
  div.commentHeader
    slot(name="header")
  div
    slot
</template>

<script setup lang="ts">
</script>

<style scoped>
  @import "../../assets/styleConfig.css";

  .comment {
    padding: 0.5em 2em;
    margin-bottom: 2px;
    box-shadow: var(--surface-shadow);
    &.mine {
      .commentHeader :deep(span.name) {
        font-style: italic;
      }
    }
    div.commentHeader {
      margin-bottom: 0.4em;
      :deep(span.name) {
        font-weight: bold;
      }
    }
  }

  div.deleted {
    font-style: italic;
  }
</style>
