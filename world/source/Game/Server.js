import { Events } from './Events.js'

// The original shares scores through a server. This build has none.
export class Server
{
    connected = false
    initData = null
    events = new Events()
    start() {}
    send() { return false }
}
