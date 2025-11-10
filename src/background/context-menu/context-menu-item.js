import browser from "webextension-polyfill"

export default class ContextMenuItem {
  constructor (data, actionFunc) {
    this.id = data.id
    this.title = data.title
    this.actionFunc = actionFunc
    this.isActive = false
  }

  enable () {
    console.log('ContextMenuItem - enable', this.title, this.isActive)
    if (!this.isActive) {
      browser.contextMenus.create({
        id: this.id,
        title: this.title
      })

      console.log('ContextMenuItem - browser.contextMenus create', this.title)
      this.isActive = true
    }
  }

  disable () {
    if (this.isActive) {
      browser.contextMenus.remove(this.id)
      console.log('ContextMenuItem - browser.contextMenus remove this.title', this.title)
      this.isActive = false
    }
  }
}
