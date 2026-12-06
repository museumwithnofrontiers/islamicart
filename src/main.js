import { createStandardViewer, textsByLanguage } from '@museumwnf/viewer-core'
import { catalogues as sharedTexts } from '@museumwnf/viewer-i18n/standalone'
import '@museumwnf/viewer-layout/style.css'
import '../theme/tokens.css'
import '../theme/overrides.css'
import './styles/site.css'
import config from './dataset.config.js'
import { openOldAddress } from './legacyAddresses.js'

// An old islamicart.museumwnf.org address opens the page it names, from this
// site's own list, before the router starts.
openOldAddress(config.oldAddresses).finally(() => {
  // Every locales/<lang>.json holds this website's own texts, and may overload
  // any entry it receives. Local wins — that is the only merge rule there is.
  createStandardViewer(config, {
    dictionary: sharedTexts,
    ownMessages: textsByLanguage(import.meta.glob('../locales/*.json', { eager: true })),
  })
})
