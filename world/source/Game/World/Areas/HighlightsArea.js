import * as THREE from 'three/webgpu'
import { texture, vec4, color } from 'three/tsl'
import { Area } from './Area.js'
import { TextCanvas } from '../../TextCanvas.js'
import { InteractivePoints } from '../../InteractivePoints.js'

// 45+ projects, 3.5+ years, and a signpost with the places clients come from
export class HighlightsArea extends Area
{
    constructor(model)
    {
        super(model)

        this.setCaptions()
        this.setSignpost()
        this.setInteractivePoint()
    }

    write(text, size, width, height)
    {
        const canvas = new TextCanvas('Amatic SC', '700', size, width, height, 200, 'center')
        canvas.updateText(text)
        canvas.texture.minFilter = canvas.texture.magFilter = THREE.LinearFilter
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }))
        const alpha = texture(canvas.texture).r
        mesh.material.outputNode = vec4(color('#ffffff').mul(1.25), alpha)
        // The canvas is not flipped, so turn the picture instead
        const uv = mesh.geometry.attributes.uv
        for(let i = 0; i < uv.count; i++)
            uv.setY(i, 1 - uv.getY(i))
        return mesh
    }

    setCaptions()
    {
        const words = [ 'PROJECTS', 'YEARS' ]
        this.references.items.get('caption').forEach((reference, i) =>
        {
            const mesh = this.write(words[i], 1.1, 3.4, 1.2)
            mesh.rotation.set(- Math.PI / 2, 0, Math.PI / 4)
            mesh.position.copy(reference.position)
            this.game.scene.add(mesh)
            this.objects.hideable.push(mesh)
        })
    }

    setSignpost()
    {
        const places = [ 'India', 'USA', 'UK', 'France', 'UAE', 'Africa', 'Sri Lanka' ]
        this.references.items.get('plank').forEach((plank, i) =>
        {
            const mesh = this.write(places[i], 0.4, 1.5, 0.44)
            mesh.position.set((plank.userData.side || 1) * 0.78, 0.01, 0.062)
            plank.add(mesh)
        })
    }

    setInteractivePoint()
    {
        this.interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('interactivePoint')[0].position,
            'Highlights',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () => this.game.ui.open('highlights'),
            () => this.game.inputs.interactiveButtons.addItems([ 'interact' ]),
            () => this.game.inputs.interactiveButtons.removeItems([ 'interact' ]),
            () => this.game.inputs.interactiveButtons.removeItems([ 'interact' ])
        )
    }
}
