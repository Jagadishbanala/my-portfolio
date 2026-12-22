import { Game } from './Game.js'
import { ProjectsArea } from './World/Areas/ProjectsArea.js'
import { LabArea } from './World/Areas/LabArea.js'

// Everything around the 3D picture: start card, key guide, places, exit, touch buttons.
export class Page
{
    constructor()
    {
        this.game = Game.getInstance()
        this.root = document.documentElement
        this.begin = document.querySelector('.begin')
        this.canvas = this.game.canvasElement

        for(const button of document.querySelectorAll('[data-open]'))
            button.addEventListener('click', () =>
            {
                this.opener = button
                if(this.game.ui.current === button.dataset.open)
                    this.game.ui.close()
                else
                    this.game.ui.open(button.dataset.open)
            })

        for(const button of document.querySelectorAll('[data-close]'))
            button.addEventListener('click', () => this.game.ui.close())

        for(const button of document.querySelectorAll('[data-place]'))
            button.addEventListener('click', () => this.goTo(button.dataset.place))

        for(const button of document.querySelectorAll('[data-race]'))
            button.addEventListener('click', () =>
            {
                const circuit = this.game.world.areas.circuit
                if(button.dataset.race === 'restart')
                    circuit.restart()
                else
                    circuit.finish(true)
                this.canvas.focus()
            })

        // Held buttons on touch screens
        for(const button of document.querySelectorAll('[data-hold]'))
        {
            const key = `Page.${button.dataset.hold}`
            const press = event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); this.game.inputs.start(key); button.classList.add('is-held') }
            const release = () => { this.game.inputs.end(key); button.classList.remove('is-held') }
            button.addEventListener('pointerdown', press)
            for(const name of [ 'pointerup', 'pointercancel', 'lostpointercapture' ])
                button.addEventListener(name, release)
            button.addEventListener('contextmenu', event => event.preventDefault())
        }

        // Keyboard focus goes back to where it was
        this.game.ui.events.on('close', () =>
        {
            (this.opener?.offsetParent ? this.opener : this.canvas).focus({ preventScroll: true })
            this.opener = null
        })
    }

    progress(ratio)
    {
        const bar = document.querySelector('.loading progress')
        if(bar)
            bar.value = Math.round(ratio * 100)
    }

    /** The world is ready: show the keys and wait for Start */
    ready(callback)
    {
        this.root.classList.add('is-ready')
        this.begin.hidden = false
        const button = this.begin.querySelector('[data-start]')

        // Move the truck out from behind the card
        const { width, height } = this.game.viewport
        const focus = this.game.view.focusPoint
        focus.magnet.active = false
        if(width > height && width > 752)
        {
            focus.position.x += 1.7
            focus.position.z -= 1.7
        }
        else
        {
            focus.position.x += 2.6
            focus.position.z += 2.6
        }

        button.focus({ preventScroll: true })

        this.start = () =>
        {
            this.start = () => {}
            this.root.classList.add('is-driving')
            this.begin.hidden = true
            this.canvas.focus({ preventScroll: true })
            callback()
        }
        button.addEventListener('click', () => this.start())
    }

    goTo(name)
    {
        const { projects, lab } = this.game.world.areas
        this.opener = null
        this.game.ui.close()
        if(projects.state === ProjectsArea.STATE_OPEN || projects.state === ProjectsArea.STATE_OPENING)
            projects.close()
        if(lab.state === LabArea.STATE_OPEN || lab.state === LabArea.STATE_OPENING)
            lab.close()
        this.game.inputs.filters.clear()
        this.game.inputs.filters.add('wandering')
        this.game.player.respawn(name)
        this.canvas.focus({ preventScroll: true })
    }

    leave()
    {
        window.leaveWorld('exit')
    }
}
