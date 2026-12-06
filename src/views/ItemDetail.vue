<script setup>
import { useI18n } from '@museumwnf/viewer-core'
import { useRouter } from 'vue-router'
import {
  DynastyList, OnDisplayIn, PartnerPanel, RelatedMedia, SpecialFeatures,
} from '@museumwnf/viewer-layout/content'
import { StandaloneItemSheet } from '@museumwnf/viewer-layout/standalone'
import { useData } from '../composables/data.js'
import { artIntroHref } from '../composables/artIntro.js'
import { exhibitionLinksForItem, withLanguageParam } from '../composables/exhibitions.js'
import { partnerViewOf } from '../composables/partner.js'
import { itemSheetSpec } from '../composables/sheet.js'
import { hasEvents } from '../composables/timeline.js'

// The item sheet: legacy database_item.php in its three columns, the
// standalone family's `StandaloneItemSheet` over the spec in
// composables/sheet.js. What is this website's fills its slots: the holding
// museum's partner line in the sheet, a monument's special features under
// it, and, in the Related Content column, legacy's blocks in legacy's order
// — the link to the Artistic Introduction, the timeline for this item, the
// dynasties, the related videos, then where the item is on display (the
// exhibitions and the THG galleries).

defineProps({ id: { type: String, required: true } })

const { dynastyById, mdInline, partnerById, tr, translations } = useData()
const { locale } = useI18n()

// "Timeline for this item": legacy's openhcr(), the item's timeline in a
// window of its own (ItemTimeline.vue, hcr.php) at legacy's 790 by 600,
// offered when the item's country has events.
const router = useRouter()
const timelineHref = (record) => router.resolve({ name: 'item-timeline', params: { id: record.id }, query: { lang: locale.value } }).href
function openTimeline(record) {
  window.open(timelineHref(record), 'hcr', 'width=790,height=600,toolbar=0,resizable=0,directories=0,menubar=0,status=0,location=0,scrollbars=0')?.focus()
}

// The way back, as legacy's breadcrumbs: the previous page, then the
// collection's start page.
const back = [
  { label: 'islamicart.item.back', history: true },
  { label: 'islamicart.item.collectionStart', to: { name: 'permanent-collection' } },
]

// Related Content's own parts: the related records by type, and Download:
// the browser's print ("As PDF") and legacy's export.php ("As Word"), the
// sheet's texts as a .doc named after the package's `export_filename` (the
// record's type and id) and the language (object_<id>_en.doc).
const wordFile = (record, language) =>
  `${[record?.export_filename ?? `${record?.type ?? 'item'}_${record?.id ?? ''}`, language].join('_')}.doc`

const related = {
  heading: 'islamicart.item.relatedContent',
  groups: [
    { heading: 'islamicart.item.relatedObjects', type: 'object' },
    { heading: 'islamicart.item.relatedMonuments', type: 'monument' },
  ],
  download: {
    heading: 'islamicart.item.download',
    print: 'islamicart.item.asPdf',
    word: 'islamicart.item.asWord',
    title: 'islamicart.item.wordTitle',
    wordFile,
  },
}

// The holding museum (decision D3, inventory-app#2035): the item's holder
// text, then the partner it refers to as `PartnerPanel`'s summary — "About
// {name}, {city}, {country}", linked to the partner's page: the package's
// `holder_partner_id`, which is null for an associated museum (legacy
// showed no such link for `associated_museums`).
function holderPartner(record, language) {
  const partner = record.holder_partner_id ? partnerById.value.get(record.holder_partner_id) : null
  if (!partner) return null
  return partnerViewOf(partner, tr('partners', partner.id, language))
}

// Decision D5: the dynasty popout — legacy's `dynasty.php` popup. `DynastyList`
// reads the record's own dynasties and resolves each one's translation itself,
// through `tr` below. Only the ones with a text in the sheet's language: the
// popup read dynasty_texts in that language and had nothing for the others.
function itemDynasties(record, language) {
  return (record.dynasty_ids ?? [])
    .map((id) => dynastyById.value.get(id))
    .filter((dynasty) => dynasty && translations('dynasties', language)[dynasty.id]?.name)
}

// Legacy's link to the Artistic Introduction (database_item.php,
// `home_artistic_intro`): on every sheet, to its home page — now its own
// website (its mini-site), in the site's language.
const artIntroHome = () => artIntroHref(locale.value)

// Each exhibition page that places the item, on the exhibition's own website
// (its mini-site), in the site's language, under legacy's heading for the
// Discover Islamic Art exhibitions (`gn_rel_exhibition`) and read as legacy
// read it: "Exhibition | *Theme*".
const onDisplayInGroups = (record) => [{
  heading: 'islamicart.item.relExhibition',
  links: exhibitionLinksForItem(record).map((l) => ({
    label: `${mdInline(l.label)} | <i>${mdInline(l.theme)}</i>`,
    href: withLanguageParam(l.url, locale.value) ?? undefined,
  })),
}]

// The THG galleries, by name in the page's language (else the English name
// the package also carries): the package carries no address for them yet,
// and the legacy page's same-page anchors lead nowhere in this one.
const thgGalleryGroups = (record) => [{
  links: (record.thg_galleries ?? []).map((g) => {
    const name = g.names?.[locale.value] ?? g.name
    return { id: g.id ?? g.name, label: mdInline(name) }
  }),
}]
</script>

<template>
  <StandaloneItemSheet :spec="itemSheetSpec" :id="id" :back="back" :related="related">
    <template #holder="{ row, record, language, dir, glossary }">
      <span v-html="mdInline(row.value, { glossary })"></span>
      <PartnerPanel
        v-if="holderPartner(record, language)"
        variant="summary"
        :partner="holderPartner(record, language)"
        label="partner.info.about"
        :dir="dir"
      />
    </template>

    <!-- A monument's special features after its dating method, before the
         bibliography (legacy's .specials); after the sheet when it has none. -->
    <template #after-datation="{ record, language, dir, glossary }">
      <SpecialFeatures
        :features="record.details ?? []"
        :tr="(feature) => tr('items', feature.id, language)"
        :language="language"
        :glossary="glossary"
        :dir="dir"
        :picture-limit="6"
      />
    </template>
    <template #after-sheet="{ record, text, language, dir, glossary }">
      <SpecialFeatures
        v-if="!text?.method_for_datation"
        :features="record.details ?? []"
        :tr="(feature) => tr('items', feature.id, language)"
        :language="language"
        :glossary="glossary"
        :dir="dir"
        :picture-limit="6"
      />
    </template>

    <template #sidebar="{ record, language, dir }">
      <p v-if="artIntroHome()" class="islamicart-artintro-link">
        <a :href="artIntroHome()">{{ $t('islamicart.nav.artisticIntroduction') }}</a>
      </p>
      <p v-if="hasEvents(record.country_id)" class="islamicart-timeline-link">
        <a :href="timelineHref(record)" :title="$t('islamicart.item.timelineTooltip')" @click.prevent="openTimeline(record)">{{ $t('islamicart.item.timeline') }}</a>
      </p>
      <DynastyList
        v-if="itemDynasties(record, language).length"
        :heading="$t('islamicart.item.dynasties')"
        :dynasties="itemDynasties(record, language)"
        :tr="(d) => translations('dynasties', language)[d.id] ?? {}"
        :dir="dir"
      />
      <RelatedMedia :media="record.media ?? []" :language="language" heading="islamicart.item.relatedVideos" :dir="dir" />
      <p v-if="onDisplayInGroups(record)[0].links.length || thgGalleryGroups(record)[0].links.length" class="islamicart-on-display">
        <br><strong><u>{{ $t('islamicart.item.onDisplayIn') }}</u></strong>
      </p>
      <OnDisplayIn heading="islamicart.item.exhibitions" :groups="onDisplayInGroups(record)" :dir="dir" />
      <OnDisplayIn heading="islamicart.item.galleries" :groups="thgGalleryGroups(record)" :dir="dir" />
    </template>
  </StandaloneItemSheet>
</template>

<style scoped>
/* Legacy's "On display in": a line break, then the words, 16px under the
   block before them and 10px over the exhibitions. */
.islamicart-on-display {
  margin: 16px 0 10px;
}
</style>
