<script setup>
import { StandaloneGlobalDatabaseSearch } from '@museumwnf/viewer-layout/standalone'
import { useData } from '../composables/data.js'
import { databaseScope } from '../composables/search.js'
import { resultNamesCountry } from '../composables/sheet.js'

// The Database page: the global database search, scoped to this site
// (composables/search.js), its results naming no country where this site's
// own rule names none (src/no-country.json, the Jerusalem records; pass 10,
// S2). The route loads the site's items, which the rule reads.
const { itemById } = useData()
const scope = databaseScope()
const namesCountry = resultNamesCountry((id) => itemById.value?.get(id))
</script>

<template>
  <StandaloneGlobalDatabaseSearch :scope="scope" :names-country="namesCountry" />
</template>
