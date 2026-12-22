import { Events } from './Events.js'
import { Game } from './Game.js'

// The panels over the world (places, controls, cards). Markup lives in index.html.
export class Ui
{
    constructor()
    {
        this.game = Game.getInstance()
        this.events = new Events()
        this.current = null
        this.element = document.querySelector('.panels')
        this.panels = new Map()

        for(const element of this.element?.querySelectorAll('[data-panel]') || [])
            this.panels.set(element.dataset.panel, element)
    }

    open(name)
    {
        const panel = this.panels.get(name)
        if(!panel)
            return

        if(this.current)
            this.panels.get(this.current).hidden = true

        else
            this.before = [ ...this.game.inputs.filters ]

        this.current = name
        panel.hidden = false
        this.element.classList.add('is-open')
        this.game.inputs.filters.clear()
        this.game.inputs.filters.add('menu')
        panel.querySelector('h2')?.focus({ preventScroll: true })
        this.events.trigger('open', [ name ])
    }

    close()
    {
        if(!this.current)
            return

        const name = this.current
        this.panels.get(name).hidden = true
        this.current = null
        this.element.classList.remove('is-open')
        this.game.inputs.filters.clear()
        for(const filter of this.before)
            this.game.inputs.filters.add(filter)
        this.events.trigger('close', [ name ])
    }

    /** Web pages open in a new tab, files download */
    follow(url)
    {
        const link = document.createElement('a')
        link.href = url
        if(url.endsWith('.pdf'))
            link.download = ''
        else if(url.startsWith('http'))
        {
            link.target = '_blank'
            link.rel = 'noopener'
        }
        document.body.append(link)
        link.click()
        link.remove()
    }
}
