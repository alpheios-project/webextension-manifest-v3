import Locales from './locales.js'
import L10nSingleton from './l10n-singleton.js'

export default class L10nSupport {
  /**
   * Defines L10n module
  */
  static define () {
    const config = {
      defaultLocale: Locales.en_US,
      messageBundles: Locales.bundleArr(Locales.predefinedLocales())
    }

    const l10n = new L10nSingleton()
    config.messageBundles.forEach(mb => l10n.addMessageBundle(mb))
    l10n.setLocale(config.defaultLocale)
    return l10n
  }
}
