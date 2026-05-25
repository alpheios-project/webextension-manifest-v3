import BackgroundProcess from "@/background/background-process"

// MV3: the background service worker is terminated when idle and re-loaded
// on demand. Listeners must therefore be registered synchronously at the top
// level on every script execution -- not inside a one-shot event such as
// runtime.onInstalled, which only fires on install/update. BackgroundProcess
// .initialize() registers action.onClicked (and all the other listeners),
// so we construct and initialize it here so the click handler is present
// every time the worker wakes up.
console.log('Hello - background')
const backgroundProcess = new BackgroundProcess()
backgroundProcess.initialize()