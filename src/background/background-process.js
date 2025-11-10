import { Tab, TabScript } from '@alpheios-core/components'
import browser from 'webextension-polyfill'
import Message from '@/lib/messaging/message/message.js'
import ContextMenu from './context-menu/context-menu.js'
import L10nSupport from '@/l10n/l10n-support.js'
import BrowserActionSupport from './browser-action-support.js'
import MessagingService from '@/lib/messaging/service.js'
import ExecuteDocEventSupport from './execute-doc-event-support.js'
import StateRequest from '@/lib/messaging/request/state-request.js'

export default class BackgroundProcess {
  constructor () {
    this.contextMenu = new ContextMenu()

    this.tabs = new Map() // A list of tabs that have content script loaded
    this.tab = undefined // A tab that is currently active in a browser window

    this.messagingService = new MessagingService()
  }

  initialize () {
    L10nSupport.define()
    console.log('initialize - this.contextMenu', this.contextMenu)

    this.messagingService.addHandler(Message.types.CONTENT_READY_MESSAGE, this.contentReadyMessageHandler, this)
    this.messagingService.addHandler(Message.types.STATE_MESSAGE, this.stateMessageHandler, this)

    browser.runtime.onMessage.addListener(this.messagingService.listener.bind(this.messagingService))

    browser.tabs.onActivated.addListener(this.tabActivationListener.bind(this))
    browser.tabs.onDetached.addListener(this.tabDetachedListener.bind(this))
    browser.tabs.onAttached.addListener(this.tabAttachedListener.bind(this))
    browser.tabs.onRemoved.addListener(this.tabRemovalListener.bind(this))
    browser.tabs.onCreated.addListener(this.tabCreatedListener.bind(this))

    this.contextMenu.initialize()

    browser.runtime.onInstalled.addListener(this.handleOnInstalled.bind(this))
    browser.contextMenus.onClicked.addListener(this.menuListener.bind(this))
    browser.action.onClicked.addListener(this.browserActionListener.bind(this))
  }

  async menuListener (info, tab) {
    console.log('menuListener - ', { info, tab })

    if (this.contextMenu.isActivateItem(info.menuItemId))
      return this.activateContent(new Tab(tab.id, tab.windowId))

    if (this.contextMenu.isDeactivateItem(info.menuItemId))
      return this.deactivateContent(new Tab(tab.id, tab.windowId))

    if (this.contextMenu.isOpenInfoItem(info.menuItemId))
      return this.openInfoTab(new Tab(tab.id, tab.windowId))
  }

  async browserActionListener (tab) {
    const tmpTabUniqueId = Tab.createUniqueId(tab.id, tab.windowId)

    if (this.tabs.has(tmpTabUniqueId) && this.tabs.get(tmpTabUniqueId).isActive()) {
      this.deactivateContent(new Tab(tab.id, tab.windowId))
    } else {
      this.activateContent(new Tab(tab.id, tab.windowId))
    }
  }

  async activateContent (tabObj) {
    console.info('activateContent - started', { tabObj })

    let tab
    let isNewTab = false
    if (!this.tabs.has(tabObj.uniqueId)) {
      await this.createTab(tabObj)
      isNewTab = true
    }
    tab = this.tabs.get(tabObj.uniqueId)
    this.setDefaultTabState(tab)
    tab.activate()
    this.updateUI(tab)

    if (!isNewTab) this.setContentState(tab)

    ExecuteDocEventSupport.notifyPageActive(tab.tabObj.tabId, this.messagingService)
  }

  async deactivateContent (tabObj) {
    console.info('deactivateContent - started', { tabObj })

    if (!this.tabs.has(tabObj.uniqueId)) return false
    const tab = this.tabs.get(tabObj.uniqueId)
    this.setDefaultTabState(tab)
    tab.deactivate()
    this.updateUI(tab)

    this.setContentState(tab)
    ExecuteDocEventSupport.notifyPageInactive(tab.tabObj.tabId, this.messagingService)
  }

  async openPanel (tabObj) {
    if (!this.tabs.has(tabObj.uniqueId)) { await this.createTab(tabObj) }

    const tab = TabScript.create(this.tabs.get(tabObj.uniqueId)).activate().setPanelOpen()

    this.setContentState(tab)
  }

  async openInfoTab (tabObj) {
    console.info('openInfoTab - started', { tabObj })
    if (!this.tabs.has(tabObj.uniqueId)) { await this.createTab(tabObj) }

    const tab = TabScript.create(this.tabs.get(tabObj.uniqueId))
    tab.activate()
    tab.setPanelOpen().changeTab('info')

    this.setContentState(tab)
  }

  async createTab (tabObj) {
    console.info('createTab started', tabObj)

    let newTab = new TabScript(tabObj) // eslint-disable-line prefer-const
    newTab.tab = TabScript.props.tab.values.INFO // Set active tab to `info` by default
    this.tabs.set(tabObj.uniqueId, newTab)

    ExecuteDocEventSupport.activateAlpheiosOnContent(tabObj.tabId, this.messagingService)
    return newTab
  }

  setDefaultTabState (tab) {
    console.info('setDefaultTabState - started', tab)
    tab.setPanelDefault()
    tab.setTabDefault()
    return this
  }

  updateUI (tab) {
    console.info('updateUI started')
    // Menu and icon states should reflect a status of a content script
    BrowserActionSupport.updateBrowserActionForTab(tab)
    this.setMenuForTab(tab)
    BrowserActionSupport.setIconState(tab)
    BrowserActionSupport.setBadgeState(tab)
  }

  setMenuForTab (tab) {
    if (!tab) {
      this.contextMenu.setInitialState()
      return 
    }

    const tabId = tab.tabObj.tabId

    console.log('setMenuForTab - tab', {
      tab,
      'tab.status': tab.status,
      'tab.isActive()': tab.isActive()
    })

    if (!tab.hasOwnProperty('status')) return this.contextMenu.setInitialState()

    if (tab.isEmbedLibActive() || tab.isDisabled()) {
      this.contextMenu.setDisabledState()
      BrowserActionSupport.updateIcon(false, tabId)
      return
    }

    if (tab.isActive()) {
      this.contextMenu.setActivatedState(tab.isPanelOpen())
      BrowserActionSupport.updateIcon(true, tabId)
      return
    }

    if (tab.isDeactivated()) {
      this.contextMenu.setDeactivatedState()
      BrowserActionSupport.updateIcon(false, tabId)
      return
    }
  }

  setContentState (tab) {
    console.log('setContentState - tab', tab)
    this.messagingService.sendRequestToTab(new StateRequest(tab), 10000, tab.tabObj.tabId).then(
      message => {
        const contentState = TabScript.readObject(message.body)
        if (contentState.isDeactivated() && !contentState.isEmbedLibActive()) {  
          this.setDefaultTabState(tab)
        } else {
          tab.update(contentState)
        } 
        this.updateUI(tab)
      },
      error => {
        console.log(`No status confirmation from tab ${tab.tabObj.tabId}, windows ${tab.tabObj.windowId} on state request: ${error.message}`)
      }
    )
  }

  contentReadyMessageHandler (message, sender) {
    const contentState = TabScript.readObject(message.body)
    contentState.updateTabObject(sender.tab.id, sender.tab.windowId)
    const tab = this.tabs.get(contentState.tabID)

    // Update an embedded lib status

    console.log('contentReadyMessageHandler - ', {
      tab,
      tabs: this.tabs,
      'contentState.tabID': contentState.tabID
    })
    tab.embedLibStatus = contentState.embedLibStatus
    if (!tab.isEmbedLibActive()) {
      // Send an activation state message to the content script
      this.setContentState(tab)
    }

    this.updateUI(tab)
  }

  stateMessageHandler (message, sender) {
    const contentState = TabScript.readObject(message.body)
    contentState.updateTabObject(sender.tab.id, sender.tab.windowId)
    if (!contentState.isPending()) {
      /*
        If we receive a message with the PENDING state, this means that controller is not fully
        initialized yet. Because of this, it has no valid state at the moment and most of its state
        information presents no value and should be ignored. Except for the one piece: whether an
        embedded library is active on a page. Due to presence of an embedded library attribute
        content script can discover that early, and it's useful for us to pick up this info
        in order to update our UI.
      */

      if (!contentState.isEmbedLibActive()) {
        const tab = this.tabs.get(contentState.tabID)
        tab.update(contentState)
        this.updateUI(tab)
      }
    } else {
      const tab = this.tabs.get(contentState.tabID)
      tab.embedLibStatus = contentState.embedLibStatus
      this.updateUI(tab)
    }
  }

  tabActivationListener (info) {
    console.log('tabActivationListener - started')
    const tmpUniqueTabId = Tab.createUniqueId(info.tabId, info.windowId)
    this.tab = tmpUniqueTabId
    const tab = this.tabs.has(tmpUniqueTabId) ? this.tabs.get(tmpUniqueTabId) : undefined
    console.log('tabActivationListener - started')
    this.setMenuForTab(tab)
    BrowserActionSupport.setBadgeState(tab)
  }

  tabDetachedListener (tabId, detachInfo) {
    const tmpUniqueTabObj = Tab.createUniqueId(tabId, detachInfo.oldWindowId)
    if (this.tabs.has(tmpUniqueTabObj)) {
      this.tabs.get(tmpUniqueTabObj).deattach()
    }
  }

  tabAttachedListener (tabId, attachInfo) {
    console.log('tabAttachedListener - started')
    let keyForChange = null
    let valueForChange = null

    this.tabs.forEach((value, key) => {
      if (value.isDeattached) {
        keyForChange = key
        valueForChange = value
      }
    })

    if (!keyForChange) {
      this.tabs.forEach((value, key) => {
        if (value.tabObj.tabId === tabId) {
          keyForChange = key
          valueForChange = value
        }
      })
    }

    if (keyForChange) {
      this.tabs.delete(keyForChange)
      const newKey = Tab.createUniqueId(tabId, attachInfo.newWindowId)
      this.tabs.set(newKey, valueForChange.updateTabObject(tabId, attachInfo.newWindowId))
      this.setMenuForTab(valueForChange)
      BrowserActionSupport.setBadgeState(valueForChange)
    }
  }

  async tabCreatedListener (tab) {
    console.log('tabCreatedListener - started')
    BrowserActionSupport.setBadgeState()
  }

  tabRemovalListener (tabID, removeInfo) {
    const tmpTabUniqueId = Tab.createUniqueId(tabID, removeInfo.windowId)

    if (this.tabs.has(tmpTabUniqueId)) {
      this.tabs.delete(tmpTabUniqueId)
    }
  }

  handleOnInstalled (details) {
    if (details.previousVersion) {
      browser.tabs.query({}).then((tabs) => {
        tabs.forEach((t) => {
          ExecuteDocEventSupport.reloadAlpheiosOnContent(tabObj.tabId, this.messagingService)
        })
      })
    }
  }
}
