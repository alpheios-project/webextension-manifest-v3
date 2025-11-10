import ContextMenuItem from './context-menu-item.js'
import ContextMenuSeparator from './context-menu-separator.js'
import L10nSingleton from '@/l10n/l10n-singleton.js'

export default class ContextMenu {
  constructor () {
    this.items = {}
  }

  initialize () {
    this.items = {
      activate: new ContextMenuItem(this.defaults.activate),
      deactivate: new ContextMenuItem(this.defaults.deactivate),
      separatorOne: new ContextMenuSeparator(this.defaults.separatorOne),
      info: new ContextMenuItem(this.defaults.info),
      disabled: new ContextMenuItem(this.defaults.disabled)
    }
    this.setInitialState() // This one will be enabled by default    
  }

  get defaults () {
    return {
      activate: { 
        id: 'activate-alpheios-content',
        title: L10nSingleton.getMsgS('LABEL_CTXTMENU_ACTIVATE')
      },
      deactivate: { 
        id: 'deactivate-alpheios-content',
        title: L10nSingleton.getMsgS('LABEL_CTXTMENU_DEACTIVATE')
      },
      info: { 
        id: 'show-alpheios-panel-info',
        title: L10nSingleton.getMsgS('LABEL_CTXTMENU_INFO')
      },
      disabled: { 
        id: 'disabled-alpheios-content',
        title: L10nSingleton.getMsgS('LABEL_CTXTMENU_DISABLED')
      },
      separatorOne: { 
        id: 'separator-one'
      }
    }
  }

  isActivateItem (itemId) {
    return itemId === this.defaults.activate.id
  }

  isDeactivateItem (itemId) {
    return itemId === this.defaults.deactivate.id
  }

  isOpenInfoItem (itemId) {
    return itemId === this.defaults.info.id
  }

  disableAll () {
    this.items.activate.disable()
    this.items.deactivate.disable()
    this.items.separatorOne.disable()
    this.items.info.disable()
    this.items.disabled.disable()
    this.items.separatorOne.disable()
  }

  setInitialState () {
    this.items.activate.enable()
    this.items.deactivate.disable()
    this.items.separatorOne.enable()
    this.items.disabled.disable()
    this.items.info.disable()
  }

  setDisabledState () {
    this.items.activate.disable()
    this.items.deactivate.disable()
    this.items.disabled.enable()
    this.items.info.disable()
    this.items.separatorOne.enable()
  }

  setActivatedState (isPanelOpen) {
    this.items.activate.disable()
    this.items.deactivate.enable()
    this.items.disabled.disable()
    this.items.separatorOne.enable()

    if (isPanelOpen) this.items.info.disable()
    else this.items.info.enable()
  }

  setDeactivatedState () {
    this.items.activate.enable()
    this.items.deactivate.disable()
    this.items.separatorOne.enable()
    this.items.disabled.disable()
    this.items.info.disable()
  }
}

