import Message from './message'

/**
 * Notifies background that a content script is fully loaded and ready to accept its commands.
 */
export default class ExecuteCustomEventMessage extends Message {
  constructor (state) {
    super()
    this.type = Symbol.keyFor(Message.types.EXECUTE_CUSTOM_EVENT)

    this.customEventName = state.customEventName
  }
}
