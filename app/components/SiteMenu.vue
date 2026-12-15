<template lang="pug">
div
  #sideNav(@click.stop='menuClick($event)')
    nav
      v-list(bg-color="#fadfbb" density="comfortable" :opened="openeds")
        v-list-item(to="/") Start
        v-list-item.subItem.menu-subitem(v-if='commentsOn' :prepend-icon="mdiForumOutline" to="/reacties") Reageer en discussieer
        v-list-item.subItem.menu-subitem(v-if="chatOn" :prepend-icon="mdiMessageTextOutline" to="/chat") Chatbox
        v-list-item.subItem.menu-subitem(v-if="top100InProgress" :prepend-icon="mdiPoll" to="/polls") Polls
        v-list-item.year-list-heading De Tijdloze van ...
        div.years-list(:style='{ "--years-per-row": YEARS_PER_ROW }')
          v-list-item.year-item(
            v-for='year in visibleRecentYears'
            :key='year.yyyy'
            :to='`/lijst/${year.yyyy}`'
            :class="{ 'year-item--latest': year.yyyy === sortedYears[0]?.yyyy }"
          ) {{year.yyyy}}
          v-expand-transition
            div.older-years-panel(v-if='olderYearsExpanded')
              v-list-item.year-item(v-for='year in olderYears' :key='year.yyyy' :to='`/lijst/${year.yyyy}`') {{year.yyyy}}
              v-list-item.older-years-toggle(
                :aria-expanded='olderYearsExpanded'
                aria-label='Oudere jaren verbergen'
                :class='[hasSpaceOnLastYearRow && "older-years-toggle--last-row", "older-years-toggle--expanded"]'
                @click='olderYearsExpanded = !olderYearsExpanded'
              )
                v-icon.older-years-chevron(:icon='mdiChevronUp')
          v-list-item.older-years-toggle.older-years-toggle--collapsed(
            v-if='!olderYearsExpanded'
            aria-expanded='false'
            aria-label='Oudere jaren tonen'
            @click='olderYearsExpanded = true'
          )
            span.older-years-ellipsis(aria-hidden='true') …
            v-icon.older-years-chevron(:icon='mdiChevronDown')
        v-list-item.subItem.menu-subitem(:prepend-icon="mdiDatabase" to="/database") Volledige database
        v-list-group.main-menu-section(value="group-/statistieken")
          template(#activator="{ props }")
            v-list-item.main-menu-activator(v-bind="props")
              span.menu-activator-title Statistieken #[span.addition (top 100)]
          v-list-subheader(title="Verschuivingen")
          v-list-item.menu-subitem(:prepend-icon="mdiArrowUpBoldCircleOutline" to="/statistieken/nieuwkomers") Nieuwkomers
          v-list-item.menu-subitem(:prepend-icon="mdiArrowUUpLeft" to="/statistieken/reentries") Re-entries
          v-list-item.menu-subitem(:prepend-icon="mdiArrowDownBoldCircleOutline" to="/statistieken/exits") Exits
          v-list-item.menu-subitem(:prepend-icon="mdiNumeric1CircleOutline" to="/statistieken/eenjaarsvliegen") Eenjaarsvliegen
          v-list-item.menu-subitem(:prepend-icon="mdiTrendingUp" to="/statistieken/stijgers") Stijgers
          v-list-item.menu-subitem(:prepend-icon="mdiTrendingDown" to="/statistieken/dalers") Dalers
          v-list-item.menu-subitem(:prepend-icon="mdiTrendingNeutral" to="/statistieken/stationair") Stationaire nummers
          v-list-subheader(title="Andere statistieken")
          v-list-item.menu-subitem(:prepend-icon="mdiCounter" to="/statistieken/noteringen") Noteringen
          v-list-item.menu-subitem(:prepend-icon="mdiAlbum" to="/statistieken/noteringen_album") Noteringen (Albums)
          v-list-item.menu-subitem(:prepend-icon="mdiEarth" to="/statistieken/landen") Landen
          v-list-item.menu-subitem(:prepend-icon="mdiTranslate" to="/statistieken/talen") Talen
          v-list-item.menu-subitem(:prepend-icon="mdiMicrophone" to="/statistieken/leadvocals") Lead vocals
          v-list-item.menu-subitem(:prepend-icon="mdiCalendarRange" to="/statistieken/decennia") Decennia
          v-list-item.menu-subitem(:prepend-icon="mdiCakeVariant" to="/statistieken/leeftijden") Leeftijden
        v-list-group.main-menu-section(v-if='isAdmin' value="group-/admin")
          template(#activator="{ props }")
            v-list-item.main-menu-activator.admin-activator(v-bind="props" :prepend-icon="mdiLockOutline")
              span.menu-activator-title Admin
          v-list-item.menu-subitem(:prepend-icon="mdiMusicNotePlus" to="/admin/live") Nummers toevoegen
          v-list-item.menu-subitem(:prepend-icon="mdiMinusCircleOutline" to="/admin/exits") Exits markeren
          v-list-item.menu-subitem(:prepend-icon="mdiPoll" to="/admin/polls") Polls
          v-list-item.menu-subitem(:prepend-icon="mdiLightbulbOnOutline" to="/admin/analysis") Interessante feiten
          v-list-item.menu-subitem(:prepend-icon="mdiAccountMusic" to="/admin/artist") Nieuwe artiest
          v-list-item.menu-subitem(:prepend-icon="mdiAlbum" to="/admin/album") Nieuw album
          v-list-item.menu-subitem(:prepend-icon="mdiSpiderWeb" to="/admin/crawl") Crawler
          v-list-item.menu-subitem(:prepend-icon="mdiAccountGroup" to="/admin/users") Gebruikers
          v-list-item.menu-subitem(:prepend-icon="mdiCogOutline" to="/admin/settings") Instellingen
        div.subItem.website-subitems
          v-list-item(:prepend-icon="mdiInformationOutline" to="/website") Over tijdloze.rocks
          v-list-item(:prepend-icon="mdiBookOpenVariant" to="/website/methodologie") Methodologie
          v-list-item(:prepend-icon="mdiDatabaseOutline" to="/website/opendata") Open data
          v-list-item(:prepend-icon="mdiGithub" to="/website/opensource") Open source
          v-list-item(:prepend-icon="mdiShieldLockOutline" to="/website/privacy") Privacybeleid
          v-list-item(:prepend-icon="mdiEmailOutline" to="/website/contact") Contact

    div.kofi
      v-btn(rounded href='https://ko-fi.com/tijdloze_rocks' size="small" color="brown" variant="tonal")
        img(src="https://storage.ko-fi.com/cdn/cup-border.png" alt="Ko-fi donations" class="kofiimg")
        | Steun ons op Ko-fi

    v-btn.cross-button(@click='close' circle size="small" variant="text" :icon="mdiClose")

</template>

<script setup lang="ts">
import {useRootStore} from "~/stores/root";
import {useAuthStore} from "~/stores/auth";
import {
  mdiAccountGroup,
  mdiAccountMusic,
  mdiAlbum,
  mdiArrowDownBoldCircleOutline,
  mdiArrowUUpLeft,
  mdiArrowUpBoldCircleOutline,
  mdiBookOpenVariant,
  mdiCalendarRange,
  mdiCakeVariant,
  mdiChevronDown,
  mdiChevronUp,
  mdiClose,
  mdiCogOutline,
  mdiCounter,
  mdiDatabase,
  mdiDatabaseOutline,
  mdiEarth,
  mdiEmailOutline,
  mdiForumOutline,
  mdiGithub,
  mdiInformationOutline,
  mdiLightbulbOnOutline,
  mdiLockOutline,
  mdiMessageTextOutline,
  mdiMicrophone,
  mdiMinusCircleOutline,
  mdiMusicNotePlus,
  mdiNumeric1CircleOutline,
  mdiPoll,
  mdiShieldLockOutline,
  mdiSpiderWeb,
  mdiTranslate,
  mdiTrendingDown,
  mdiTrendingNeutral,
  mdiTrendingUp,
} from "@mdi/js";

const YEARS_PER_ROW = 4
const emit = defineEmits(["close"])

const openeds = computed(() => {
  const path = useRoute().path
  const activeGroup = groupMap(path)
  return activeGroup === 'group-/lijst' ? [] : [activeGroup]
})
const { commentsOn, chatOn } = storeToRefs(useConfigStore())
const { lastPosition, listInProgress } = storeToRefs(useRootStore())
const { currentYear, years } = storeToRefs(useYearStore())
const { isAdmin } = storeToRefs(useAuthStore())

const top100InProgress = computed(() => {
  return listInProgress.value && lastPosition.value! <= 100;
})
const sortedYears = computed(() => {
  return [...years.value].reverse();
})
const recentYears = computed(() => sortedYears.value.slice(0, YEARS_PER_ROW))
const visibleRecentYears = computed(() => olderYearsExpanded.value ? recentYears.value : recentYears.value.slice(0, YEARS_PER_ROW - 1))
const olderYears = computed(() => sortedYears.value.slice(YEARS_PER_ROW))
const hasSpaceOnLastYearRow = computed(() => (recentYears.value.length + olderYears.value.length) % YEARS_PER_ROW !== 0)
const olderYearsExpanded = ref(false)

watch([() => useRoute().path, sortedYears], ([path]) => {
  olderYearsExpanded.value = sortedYears.value.some(year => path === `/lijst/${year.yyyy}`)
}, { immediate: true })

function groupMap(path: string) {
  const firstPart = path.split('/').slice(0, 2).join('/')
  switch (path) {
    case '/polls':
    case '/chat':
      return 'inprogress'
    default:
      return `group-${firstPart}`
  }
}
onKeyStroke('Escape', close)

function close(_e?: Event) {
  emit('close');
}
function menuClick(event: MouseEvent) {
  const target = event.composedPath()[0] as HTMLElement | undefined
  if (target?.tagName?.toLowerCase() === 'a' || target?.parentElement?.tagName?.toLowerCase() === 'a') {
    close();
  }
}
</script>


<style scoped>
  @import "../assets/styleConfig.css";

  .kofi {
    margin-top: 30px;
    text-align: center;
    img.kofiimg {
      width: 24px;
      margin-right: 5px;
    }
  }

  .v-list {
    font-size: 16px;
    font-weight: bold;
    color: var(--hover-link-color);

    a {
      color: var(--hover-link-color);
    }

    .v-list-item:not(:only-child) {
      margin-bottom: unset;
    }

    .year-list-heading {
      color: black;
      margin-top: 18px;
    }

    .main-menu-section {
      margin-top: 18px;
    }

    .menu-activator-title {
      color: black;
    }

    .main-menu-activator {
      padding-inline-end: 8px !important;
    }

    :deep(.v-list-group__items) .v-list-item, .v-list-item.subItem {
      padding-inline-start: 16px !important;
      font-size: 14px;
      font-weight: normal;
      padding: 4px 16px;
      min-height: unset;
    }

    .website-subitems {
      margin-top: 30px;
    }

    .website-subitems :deep(.v-list-item) {
      --v-list-prepend-gap: 16px;
      padding-inline-start: 16px !important;
      font-size: 14px !important;
      font-weight: normal;
      padding: 4px 16px;
      min-height: unset;
    }

    .website-subitems :deep(.v-list-item__prepend .v-icon) {
      font-size: 18px !important;
    }

    .menu-subitem, .admin-activator {
      --v-list-prepend-gap: 16px;
    }

    .menu-subitem :deep(.v-list-item__prepend .v-icon), .admin-activator :deep(.v-list-item__prepend .v-icon) {
      font-size: 18px !important;
    }

    .years-list {
      padding: 0;
      display: grid;
      grid-template-columns: repeat(var(--years-per-row), minmax(0, 1fr));

      .year-item {
        min-width: 0;
        padding: 4px 8px !important;
        padding-inline-start: 16px !important;
        padding-inline-end: 0 !important;
        font-size: 14px;
        font-weight: normal;
        min-height: unset;
        white-space: nowrap;
        .v-list-item__content {
          min-width: unset !important;
        }
      }

      .year-item {
        margin-right: 0;
      }

      .year-item--latest {
        font-weight: bold;
      }

      .older-years-panel {
        grid-column: 1 / -1;
        min-width: 0;
        display: grid;
        grid-template-columns: repeat(var(--years-per-row), minmax(0, 1fr));
      }

      .older-years-toggle {
        grid-column: 1 / -1;
        width: 100%;
        box-sizing: border-box;
        min-height: unset;
        padding: 4px 8px !important;
        padding-inline-start: 16px !important;
        padding-inline-end: 8px !important;
        font-size: 14px;
        font-weight: normal;
      }

      .older-years-toggle--expanded {
        width: calc(100% / var(--years-per-row));
        justify-self: end;
      }

      .older-years-toggle--collapsed {
        grid-column: var(--years-per-row);
        width: 100%;
      }

      .older-years-toggle--last-row {
        grid-column: var(--years-per-row);
        width: 100%;
      }

      .older-years-toggle :deep(.v-list-item__content) {
        display: flex;
        align-items: center;
        justify-content: right;
        min-width: 0 !important;
        overflow: visible;
      }

      .older-years-chevron {
        color: inherit;
        font-size: 24px;
        width: 24px;
        height: 24px;
        flex: 0 0 24px;
        opacity: var(--v-medium-emphasis-opacity);
      }

      .older-years-ellipsis {
        font-size: 16px;
        font-weight: bold;
        line-height: 1;
      }
    }

    a.router-link-active {
      color: #409eff;
    }

    span.addition {
      font-size: 12px;
      font-weight: normal;
    }
  }

  #sideNav {
    padding: 20px 25px;
    font-size: 115%;

    @media (max-width: 1199px) {
      padding-top: 50px;
    }
  }

  .cross-button {
    text-align: center;
    position: absolute;
    top: 10px;
    right: 10px;
    cursor: pointer;

    @media (min-width: 1200px) {
      display: none;
    }
  }

</style>