import ExecuteCustomEventMessage from '@/lib/messaging/message/execute-custom-event-message'

export default class ExecuteDocEventSupport {
  
  static createMessage (customEventName) {
    return new ExecuteCustomEventMessage({ customEventName })
  }

  static dispatchEvent (customEventName, tabId, messagingService) {
    messagingService.sendMessageToTab(this.createMessage(customEventName), tabId)
  }

  static checkEmbeddedContent (tabId, messagingService) {
    console.info('checkEmbeddedContent - started')
    this.dispatchEvent('Alpheios_Embedded_Check', tabId, messagingService)
    
    //BackgroundProcess.executeScript(tabId, { code: "document.body.dispatchEvent(new Event('Alpheios_Embedded_Check'))" })
  }

  static notifyPageLoad (tabId, messagingService) {
    console.info('notifyPageLoad - started')
    this.dispatchEvent('Alpheios_Page_Load', tabId, messagingService)

    //BackgroundProcess.executeScript(tabId, { code: "document.body.dispatchEvent(new Event('Alpheios_Page_Load'))" })
  }


  /**
   * Dispatches an Alpheios_Active event to the page
   * @param {String} tabId  the id of the tab to notify
   */
  static notifyPageActive (tabId, messagingService) {
    console.info('notifyPageActive - ', tabId)
    this.dispatchEvent('Alpheios_Active', tabId, messagingService)

    // BackgroundProcess.executeScript(tabId, { func: () => document.body.dispatchEvent(new Event('Alpheios_Active')) })
  }

  /**
   * Dispatches an Alpheios_Inactive event to the page
   * @param {String} tabId  the id of the tab to notify
   */
  static notifyPageInactive (tabId, messagingService) {
    this.dispatchEvent('Alpheios_Inactive', tabId, messagingService)
    
    // BackgroundProcess.executeScript(tabId, { code: "document.body.dispatchEvent(new Event('Alpheios_Inactive'))" })
  }

  static activateAlpheiosOnContent (tabId, messagingService) {
    this.dispatchEvent('Alpheios_Activate_On_Content', tabId, messagingService)
  }

  static reloadAlpheiosOnContent (tabId, messagingService) {
    this.dispatchEvent('Alpheios_Reload', tabId, messagingService)
  }
}
