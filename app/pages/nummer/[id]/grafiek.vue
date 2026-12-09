<template></template>

<script setup lang="ts">
definePageMeta({
  middleware: (to) => navigateTo(to.path.replace(/\/grafiek\/?$/, ''), { replace: true }),
})
</script>
