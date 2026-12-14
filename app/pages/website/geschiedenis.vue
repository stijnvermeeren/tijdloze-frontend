<template></template>

<script setup lang="ts">
definePageMeta({
  middleware: () => navigateTo('/website#geschiedenis', { redirectCode: 301, replace: true }),
})
</script>
