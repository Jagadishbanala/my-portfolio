import { Events } from './Events.js'
import { Game } from './Game.js'

// Starts sharp and steps down by itself when a device can't keep up
export class Quality
{
    static STEPS = [
        { level: 0, ratio: 2 },
        { level: 1, ratio: 1.5 },
        { level: 1, ratio: 1 },
        { level: 1, ratio: 0.8 },
    ]

    /** Laptops without a graphics card of their own start with the lighter picture */
    static async detect()
    {
        try
        {
            const info = (await navigator.gpu?.requestAdapter())?.info
            let name = info ? `${info.vendor} ${info.architecture} ${info.description}` : ''
            if(!name.trim())
            {
                const gl = document.createElement('canvas').getContext('webgl2')
                const extension = gl?.getExtension('WEBGL_debug_renderer_info')
                name = extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : ''
                gl?.getExtension('WEBGL_lose_context')?.loseContext()
            }
            Quality.integrated = /intel/i.test(name) && !/hpg|arc/i.test(name)
            Quality.device = name
        }
        catch(error) {}
    }

    constructor()
    {
        this.game = Game.getInstance()

        this.events = new Events()

        const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches)
        this.step = isMobile ? 1 : Quality.integrated ? 2 : 0
        this.level = Quality.STEPS[this.step].level // 0 = highest quality
    }

    changeLevel(level = 0)
    {
        // Same
        if(level === this.level)
            return
            
        this.level = level
        this.events.trigger('change', [ this.level ])
    }

    setStep(step)
    {
        this.step = step
        const { level, ratio } = Quality.STEPS[step]
        const viewport = this.game.viewport
        viewport.pixelRatioMax = ratio
        viewport.measure()
        viewport.events.trigger('change')
        viewport.events.trigger('throttleChange')
        this.changeLevel(level)
    }

    /** Called once driving starts */
    watch()
    {
        let frames = 0, from = 0, last = 0, settle = 1500, slow = 0
        this.fps = 60

        const tick = () =>
        {
            const now = performance.now()

            // A long gap is a hidden tab or a loading hitch, not a slow device
            if(document.hidden || now - last > 500)
            {
                from = now + settle
                frames = 0
            }
            last = now

            if(now < from)
                return

            frames++
            if(now - from < 1500)
                return

            this.fps = frames / (now - from) * 1000
            frames = 0
            from = now
            slow = this.fps < 42 ? slow + 1 : 0

            if(slow === 2)
            {
                slow = 0
                from = now + settle
                this.setStep(this.step + 1)

                if(this.step === Quality.STEPS.length - 1)
                    this.game.ticker.events.off('tick', tick)
            }
        }

        if(this.step < Quality.STEPS.length - 1)
            this.game.ticker.events.on('tick', tick)
    }
}
