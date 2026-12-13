<template lang="pug">
v-dialog(:model-value="modelValue" persistent max-width="500" aria-labelledby="display-name-dialog-title")
  v-card
    v-card-title(id="display-name-dialog-title") {{ editing ? 'Gebruikersnaam wijzigen' : 'Kies een gebruikersnaam' }}
    v-card-text
      p(v-if="!editing") Kies een gebruikersnaam om deel te nemen.
      display-name-form(cancellable @saved="onSaved" @cancel="close")
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean; editing?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; saved: [] }>()

function onSaved() {
  emit('saved')
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>
