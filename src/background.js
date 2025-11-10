import browser from "webextension-polyfill"
import BackgroundProcess from "@/background/background-process"

browser.runtime.onInstalled.addListener(async () => {
  console.log('Hello - background')
  const backgroundProcess = new BackgroundProcess()
  backgroundProcess.initialize()
})