import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class Respawns
{
    constructor(defaultName = 'landing')
    {
        this.game = Game.getInstance()
        this.defaultName = defaultName

        this.setItems()
    }

    setItems()
    {
        this.items = new Map()

        for(const child of this.game.resources.respawnsReferencesModel.scene.children)
        {
            child.rotation.reorder('YXZ')

            let name = child.name.replace(/^respawn(.+)$/i, '$1')

            name = name.charAt(0).toLowerCase() + name.slice(1)

            const item = {
                name: name,
                position: new THREE.Vector3(
                    child.position.x,
                    4,
                    child.position.z
                ),
                rotation: child.rotation.y
            }

            this.items.set(name, item)
        }

        // Facing the open road, not the letters
        this.items.get('landing').rotation = Math.PI * 0.16

        // In front of the numbers
        this.items.set('highlights', { name: 'highlights', position: new THREE.Vector3(14.2, 4, 33.6), rotation: Math.PI * 0.75 })

        // Within reach of the sign, so Enter works straight away
        for(const [ name, x, z ] of [ [ 'projects', 36.5, 16 ], [ 'lab', 15.5, 18.7 ], [ 'circuit', -12.1, 9.3 ] ])
            this.items.get(name).position.set(x, 4, z)
    }

    getByName(name)
    {
        return this.items.get(name)
    }

    getDefault()
    {
        return this.items.get(this.defaultName)
    }

    getClosest(position)
    {
        let closestItem = null
        let closestDistance = Infinity

        this.items.forEach((item) =>
        {
            const distance = Math.hypot(item.position.x - position.x, item.position.z - position.z)

            if(distance < closestDistance)
            {
                closestDistance = distance
                closestItem = item
            }
        })

        return closestItem
    }
}