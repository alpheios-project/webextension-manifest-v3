import browser from "webextension-polyfill"
import L10nSingleton from '@/l10n/l10n-singleton.js'

export default class BrowserActionSupport {
  static get browserIcons () {
    return {
      active: {
        16: 'icons/alpheios_16.png',
        32: 'icons/alpheios_32.png'
      },
      nonactive: {
        16: 'icons/alpheios_black_16.png',
        32: 'icons/alpheios_black_32.png'
      }
    }
  }

  static updateBrowserActionForTab (tab) {
    console.info('updateBrowserActionForTab - started')
    if (tab && tab.hasOwnProperty('status')) { // eslint-disable-line no-prototype-builtins
      if (tab.isEmbedLibActive() || tab.isDisabled()) {
        browser.action.setTitle({ title: this.browserActionDefaults.disabled, tabId: tab.tabObj.tabId })
      } else if (tab.isActive()) {
        browser.action.setTitle({ title: this.browserActionDefaults.deactivate, tabId: tab.tabObj.tabId })
      } else if (tab.isDeactivated()) {
        browser.action.setTitle({ title: this.browserActionDefaults.activate, tabId: tab.tabObj.tabId })
      }
    }
  }

  static get browserActionDefaults () {
    return {
      disabled: L10nSingleton.getMsgS('LABEL_BROWSERACTION_DISABLED'),
      deactivate: L10nSingleton.getMsgS('LABEL_BROWSERACTION_DEACTIVATE'),
      activate: L10nSingleton.getMsgS('LABEL_BROWSERACTION_ACTIVATE')
    }
  }

  static updateIcon (active, tabId) {
    // console.info('updateIcon - started')
    let params = { path: active ? this.browserIcons.active : this.browserIcons.nonactive } // eslint-disable-line prefer-const
    if (tabId) { params.tabId = tabId }
    browser.action.setIcon(params)
  }

  static setIconState (tab) {
    // console.info('setIconState - started')
    const iconState = tab.isActive() && !tab.isEmbedLibActive()
    this.updateIcon(iconState, tab.tabObj.tabId)
  }

  static setBadgeState (tab) {
    // console.info('setBadgeState - started')
    // The badge must be scoped to a specific tab. Calling setBadgeText et al.
    // without a tabId sets the *global* default badge, which then bleeds onto
    // every other tab; once Alpheios is activated on one tab, every tab shows
    // the "On" badge. With no tab to act on, there's nothing for us to do.
    if (!tab) return
    const tabId = tab.tabObj.tabId
    const badgeState = tab.isActive() && !tab.isEmbedLibActive()
    if (badgeState) {
      browser.action.setBadgeText({ text: 'On', tabId })
      browser.action.setBadgeBackgroundColor({ color: [252, 20, 20, 255], tabId })
      if (browser.action.setBadgeTextColor) {
        browser.action.setBadgeTextColor({ color: '#fff', tabId })
      }
    } else {
      browser.action.setBadgeText({ text: '', tabId })
    }
  }
}
