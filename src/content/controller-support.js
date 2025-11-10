import browser from "webextension-polyfill"
import BgAuthenticator from '@/lib/auth/bg-authenticator.js'
import { TabScript, AppController, ExtensionSyncStorage, Platform, AuthModule,
    PanelModule, PopupModule, ToolbarModule, ActionPanelModule
 } from '@alpheios-core/components'

export default class ControllerSupport {

  static prepareAppController (messagingService) {
    const state = this.initTab()
    const mode = this.defineMode()
    const browserManifest = browser.runtime.getManifest()

    const appController = AppController.create(state, {
      storageAdapter: ExtensionSyncStorage,
      app: { name: browserManifest.name, version: browserManifest.version, buildBranch: 'test', buildNumber: 'test', buildName: 'test' },
      appType: Platform.appTypes.WEBEXTENSION,
      mode: mode
    })

    appController.registerModule(AuthModule, { auth: new BgAuthenticator(messagingService) })
    appController.registerModule(PanelModule, {
      mountPoint: '#alpheios-panel' // To what element a panel will be mounted
    })
    appController.registerModule(PopupModule, {
      mountPoint: '#alpheios-popup'
    })
    appController.registerModule(ToolbarModule)
    appController.registerModule(ActionPanelModule)
    return appController
  }

  static initTab () {
    const state = new TabScript()
    state.status = TabScript.statuses.script.PENDING
    state.setPanelDefault()
    state.setTabDefault()
    return state
  }

  static defineMode () {
    const url = new URL(window.location.href)
    let mode = url.searchParams.get('mode')
    mode = (['dev', 'development'].includes(mode)) ? 'development' : 'production'
    return mode
  }
}
