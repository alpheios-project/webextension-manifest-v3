import {
  HTMLPage, L10n, Locales, enUS, enGB,
  AuthModule, PanelModule, PopupModule, ToolbarModule, ActionPanelModule, Platform, 
  Logger, TabScript 
} from '@alpheios-core/components'
import ContentReadyMessage from '@/lib/messaging/message/content-ready-message.js'
import StateMessage from '@/lib/messaging/message/state-message'
import StateResponse from '@/lib/messaging/response/state-response'

import MessagingService from '@/lib/messaging/service.js'
import FilesAttachSupport from '@/content/file-attach-support.js'
import ControllerSupport from '@/content/controller-support.js'
import Message from '@/lib/messaging/message/message'

(() => {
  console.log('Content is loaded')
  let appController
  let messagingService = null
  const logger = Logger.getInstance()

  const sendAlpheioReadyToBackground = () => {
    messagingService.sendMessageToBg(new ContentReadyMessage(appController.state))
      .catch((error) => logger.error('Unable to send content ready message to background', error))
  }

  const sendStateToBackground = () => {
    messagingService.sendMessageToBg(new StateMessage(appController.state))
      .catch((error) => logger.error('Unable to send state to background', error))
  }

  const sendResponseToBackground = (request, state = appController.state) => {
    messagingService.sendResponseToBg(new StateResponse(request, state)).catch(
      (error) => {
        logger.error('Unable to send a response to a state request', error)
      }
    )
  }

  const handleStateRequest = (request) => {
    console.log('handleStateRequest - request', request)
    const requestState = TabScript.readObject(request.body)

    console.log('handleStateRequest - requestState', requestState)
    const diff = appController.state.diff(requestState)

    console.log('handleStateRequest - diff', diff)

    if (diff.has('tabID')) {
      if (!appController.state.tabID) {
        // Content script has been just loaded and does not have its tab ID yet
        appController.state.tabID = diff.tabID
        appController.state.tabObj = requestState.tabObj
      } else if (!appController.state.hasSameID(diff.tabID)) {
        logger.warn(`State request with the wrong tab ID "${Symbol.keyFor(diff.tabID)}" received. This tab ID is "${Symbol.keyFor(appController.state.tabID)}"`)
        // TODO: Should we ignore such requests?
        appController.state.tabID = requestState.tabID
        appController.state.tabObj = requestState.tabObj
      }
    }

    if (diff.has('status') && diff.status === TabScript.statuses.script.ACTIVE) {
      // This is an activation request

      // Set state according to activation request data
      if (diff.has('panelStatus')) { appController.state.panelStatus = diff.panelStatus }
      if (diff.has('tab')) { appController.state.tab = diff.tab }
      appController.activate()
        .then(() => {
          // Set watchers after UI Controller activation so they will not notify background of activation-related events
          appController.state.setWatcher('panelStatus', sendStateToBackground)
          appController.state.setWatcher('tab', sendStateToBackground)
          sendResponseToBackground(request)
        })
        .catch((error) => logger.error(`Unable to activate Alpheios: ${error}`))
      return
    } else if (diff.has('status') && diff.status === TabScript.statuses.script.DEACTIVATED) {
      // This is a deactivation request
      appController.deactivate()
        .then(() => {
          sendResponseToBackground(request)
        })
        .catch((error) => logger.error(`UI controller cannot be deactivated: ${error}`))
      return
    }

    if (diff.has('panelStatus')) {
      if (diff.panelStatus === TabScript.statuses.panel.OPEN) {
        appController.api.ui.openPanel()
      } else if (diff.panelStatus === TabScript.statuses.panel.CLOSED) {
        appController.api.ui.closePanel()
      }
    }

    if (diff.has('tab') && diff.tab) {
      appController.api.ui.changeTab(diff.tab)
    }

    sendResponseToBackground(request)
  }

  const handleAlpheiosCustom = async (request) => {
    console.log('handleAlpheiosCustom - started', request)

    if (request.customEventName === 'Alpheios_Active') {
      initAlpheios()
    }
    if (request.customEventName === 'Alpheios_Reload') {
      reloadAlpheios()
    }
  }

  const initAlpheios = async () => {
    FilesAttachSupport.attachCss('styles/alpheios-components.css')
    appController = ControllerSupport.prepareAppController(messagingService)

    console.log('prepareAppController - appController init started')

    try {
      await appController.init()

      messagingService.addHandler(Message.types.STATE_REQUEST, handleStateRequest, appController)
      sendAlpheioReadyToBackground()
    } catch (error) {
      logger.error('Unable to activate Alpheios', error)
    } 
  }

  const reloadAlpheios = () => {
    if (appController.state.isActive()) {
      appController.deactivate().catch((error) => logger.error(`Unable to deactivate Alpheios: ${error}`))
    }
    window.location.reload()
  }

  const initContent = async () => {
    console.log('initContent started')
    messagingService = new MessagingService()
    
    messagingService.addHandler(Message.types.EXECUTE_CUSTOM_EVENT, handleAlpheiosCustom)
    browser.runtime.onMessage.addListener(messagingService.listener.bind(messagingService))
  }

  initContent()
})()