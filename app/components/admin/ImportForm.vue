<template lang="pug">
div
  v-select(
    v-model="importMode"
    :items="[{value: 'manual', title: 'Expliciete positie in het begin van elke lijn'}, {value: 'auto', title: 'Automatische telling'}, {value: 'regex', title: 'Regex'}]"
    label="Importmethode"
  )
  div.d-flex(v-if="importMode === 'auto'")
    v-text-field(
      v-model="importStart"
      :min="1"
      type="number"
      label="Bovenaan is positie"
      hide-details
    )
    =" "
    span en dan
    =" "
    v-select(
      v-model="importStep"
      :items="[{value: -1, title: 'stijgend (e.g. van 100 naar 1)'}, {value: 1, title: 'dalend (e.g. van 1 naar 100)'}]"
      hide-details
    )
  div.d-flex(v-if="importMode === 'regex'")
    v-text-field(v-model="regex" hide-details label="Regex")
  div
    v-checkbox(v-model="reverse" label="Van onder naar boven" hide-details)
  ui-alert(v-if="importMode === 'regex'")
    | Posities die al gedefinieerd zijn in de lijst worden genegeerd
  ui-alert(v-else)
    ul
      li Eén nummer (artiest + titel) per lijn
      li Lege lijnen en posities die al gedefinieerd zijn in de lijst worden genegeerd
  v-textarea(v-model="importText" :rows="8" :placeholder="importPlaceholder")
  div
    v-btn(@click="startImport") Import beginnen
</template>

<script setup lang="ts">

interface ImportSong {
  overridePosition: number | undefined
  query: string
}

type ImportMode = 'manual' | 'auto' | 'regex'

const props = withDefaults(defineProps<{
  startPosition?: number
}>(), {
  startPosition: 1
})

const emit = defineEmits<{
  startImport: [songs: ImportSong[]]
}>()

const importText = ref('')
const importMode = ref<ImportMode>('regex')
const importStart = ref(props.startPosition)
const importStep = ref(-1)
const reverse = ref(true)

const regex = ref('(?<position>[0-9]+)\\n\\n.+\\n(?<title>.+)\\n\\n(?<artist>.+)')
const parsedRegex = computed(() => new RegExp(regex.value, 'gm'))

const importPlaceholder = computed(() => {
  if (importMode.value === 'auto') {
    return "Pearl Jam - Black\nFleetwood Mac - The Chain"
  } else if (importMode.value === 'manual') {
    return "2 Pearl Jam - Black\n1 Fleetwood Mac - The Chain"
  } else {
    return ""
  }
})

function startImport() {
  const importSongs: ImportSong[] = []
  if (importMode.value === 'regex') {
    for (const matchObject of importText.value.matchAll(parsedRegex.value)) {
      const groups = matchObject.groups
      if (!groups) {
        continue
      }
      const query = `${groups.artist} ${groups.title}`
      const overridePosition = groups.position === undefined ? undefined : parseInt(groups.position)
      importSongs.push({
        overridePosition,
        query
      })
    }
  } else {
    const fragments = importText.value.split("\n")

    let overridePosition: number | undefined = importStart.value

    fragments.forEach(fragment => {
      let cleanFragment = fragment
      if (importMode.value === 'manual') {
        overridePosition = undefined
        const positionMatch = fragment.match(/^[0-9]+/g);
        if (positionMatch && positionMatch.length && positionMatch[0]) {
          overridePosition = parseInt(positionMatch[0]);
        }
        cleanFragment = fragment
            .replace(/^[0-9]*[\.]?/g, "")
            .replaceAll("\t", " ")
            .trim()
      }
      if (cleanFragment) {
        importSongs.push({
          overridePosition: overridePosition,
          query: cleanFragment
        })
      }

      if (importMode.value === 'auto' && overridePosition !== undefined) {
        overridePosition += importStep.value
      }
    })
  }

  if (reverse.value) {
    importSongs.reverse()
  }
  importText.value = "";
  emit('startImport', importSongs)
}
</script>

<style scoped>
</style>