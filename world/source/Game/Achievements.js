import { Events } from './Events.js'
import { uniform } from 'three/tsl'

export class Achievements
{
    events = new Events()
    groups = new Map()
    globalProgress = { ratioUniform: uniform(0), totalCount: 0 }
    rewards = { current: { name: 'red' } }
    setProgress() {}
    addProgress() {}
}
