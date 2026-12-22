import { Events } from './Events.js'

// This world is silent: the calls stay, nothing is loaded or played.
const item = () => ({ play() {}, playRandomNext() {}, positions: [], volume: 0, rate: 1, items: [ { positions: [] } ] })

export class Audio
{
    constructor()
    {
        this.events = new Events()
        this.mute = { active: true, toggle() {} }
        this.groups = { get: item }
    }
    register() { return item() }
    init() {}
}
