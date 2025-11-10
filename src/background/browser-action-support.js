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
    const badgeState = tab ? tab.isActive() && !tab.isEmbedLibActive() : false
    if (badgeState) {
      browser.action.setBadgeText({ text: 'On' })
      browser.action.setBadgeBackgroundColor({ color: [252, 20, 20, 255] })
      if (browser.action.setBadgeTextColor) {
        browser.action.setBadgeTextColor({ color: '#fff' })
      }
    } else {
      browser.action.setBadgeText({ text: '' })
    }
  }
}
