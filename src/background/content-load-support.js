import browser from "webextension-polyfill"

export default class ContentLoadSupport {
  static async executeScript (tabId, file) {
    console.info('executeScript - started', { file })
    try {
      await browser.scripting.executeScript({
        target: { tabId },
        files: [ file ]
      })
    } catch (e) {
      /*
      Each browser has a set of pages on which `tab.executeScript()` is not allowed to run.
      These could be extension pages or sites such as Play Store.
      It is impossible to check if the script is allowed to run before running it.
      The only way to figure this out is to actually run the script.
      As a result, some scripts will fail to run, and, because of this,
      it can be expected for `tabs.executeScript()` to fail from time to time.
      So we will do nothing about it other than quietly catching an error here.
       */
    }
  }

  static get filesSettings () {
    return {
      contentCSSFileNames: ['alpheios-components.css'], 
      compatibilityScriptFileName: 'compatibility-fixes.js'
    }
  }

    /**
   * Loads scripts and styles to a page that does not have them loaded yet.
   * @param tabScript
   * @return {Promise} Will be resolved when all scripts are loaded successfully.
   */
  static async loadContentData (tabScript) {
    console.info('loadContentData - started')
    /*
    const contentScript = this.loadContentScript(tabScript.tabObj.tabId)
    const contentCSS = []
    for (const fileName of this.filesSettings.contentCSSFileNames) {
      contentCSS.push(this.loadContentCSS(tabScript.tabObj.tabId, fileName))
    }
    return Promise.all([contentScript, ...contentCSS])
    */
    for (const fileName of this.filesSettings.contentCSSFileNames) {
      const result = await this.loadContentCSS(tabScript.tabObj.tabId, fileName)
      console.log(result)
    }
  }

  static loadContentScript (tabId) {
    return Promise.all([
      this.executeScript(tabId, this.filesSettings.compatibilityScriptFileName),
      this.executeScript(tabId, this.filesSettings.contentScriptFileName)
    ])
  }

  static async loadContentCSS (tabId, fileName) {
    console.log('loadContentCSS - ', tabId, fileName)
    return browser.scripting.insertCSS({
      target: { tabId },
      files: [ fileName ]
    })
  }
}
