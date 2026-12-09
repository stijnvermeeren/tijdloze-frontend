<template lang="pug">
.page-header
  .page-header-main
    .page-header-identity
      .page-header-cover(v-if='showCover')
        album-cover(:cover='cover' :size='80')
      .page-header-cover(v-else-if='showArtistIcon')
        artist-icon
      .page-header-details
        .page-header-artist(v-if='$slots.artist')
          slot(name='artist')
        h1.page-header-title
          slot(name='title')
        .page-header-subtitle(v-if='$slots.subtitle')
          slot(name='subtitle')
      .page-header-position(v-if='$slots.position')
        slot(name='position')
    .page-header-embeds(v-if='$slots.embeds')
      slot(name='embeds')
.page-header-actions(v-if='$slots.actions')
  slot(name='actions')
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  cover?: string
  showCover?: boolean
  showArtistIcon?: boolean
}>(), {
  showCover: false,
  showArtistIcon: false
})
</script>

<style scoped>
.page-header {
  margin: -10px -10px 0;
  padding: 32px 10px;
  background-color: var(--input-background-color);
  border-radius: var(--border-radius);

  .page-header-main {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .page-header-identity {
    display: grid;
    flex: 1;
    min-width: 0;
    grid-template-columns: 80px minmax(0, 1fr);
    grid-template-rows: auto auto;
    align-items: center;
    column-gap: 24px;
    row-gap: 12px;
  }

  .page-header-embeds {
    flex: 0 0 20%;
    min-width: 0;
    max-width: 20%;
    margin-left: auto;
  }

  .page-header-cover {
    grid-column: 1;
    grid-row: 1;

  }

  .page-header-details {
    grid-column: 2;
    grid-row: 1;
    text-align: left;
  }

  .page-header-artist {
    font-size: 1.2rem;
  }

  .page-header-title {
    margin: 4px 0;
    font-size: clamp(1.3rem, 3vw, 1.8rem);
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .page-header-subtitle {
    display: flex;
    align-items: center;
    gap: 0.3em;
    font-size: 1rem;
  }

  .page-header-position {
    grid-column: 2;
    grid-row: 2;
  }

  :slotted(.page-header-position-label) {
    font-size: 0.8rem;
  }

  :slotted(.page-header-position-number) {
    font-size: clamp(1.6rem, 3.5vw, 2.4rem);
    font-weight: bold;
    line-height: 1;
  }
}

.page-header-actions {
  display: flex;
  justify-content: flex-end;
  margin: 8px 0;
}

@media (min-width: 1200px) {
  .page-header {
    margin-right: -50px;
    margin-left: -50px;
    padding-right: 50px;
    padding-left: 50px;
  }
}

@media (max-width: 600px) {
  .page-header {
    padding: 16px 12px;

    .page-header-main {
      gap: 8px;
    }

    .page-header-identity {
      column-gap: 8px;
    }

    .page-header-title {
      font-size: clamp(1.2rem, 4.8vw, 1.55rem);
    }

    :slotted(.page-header-position-label) {
      max-width: 90px;
    }

    :slotted(.page-header-position-number) {
      font-size: 1.6rem;
    }
  }
}
</style>
