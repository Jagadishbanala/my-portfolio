import { Game } from './Game.js'
import { ProjectsArea } from './World/Areas/ProjectsArea.js'
import { CircuitArea } from './World/Areas/CircuitArea.js'
import { LabArea } from './World/Areas/LabArea.js'

// Escape closes what is open, one thing at a time. With nothing open it leaves the world.
export class ClosingManager
{
    constructor()
    {
        this.game = Game.getInstance()

        this.game.inputs.addActions([
            { name: 'close', categories: [ 'intro', 'menu', 'racing', 'cinematic', 'wandering' ], keys: [ 'Keyboard.Escape', 'Gamepad.circle' ] },
        ])

        this.game.inputs.events.on('close', (action) =>
        {
            if(action.active && !this.closeOne() && action.activeKeys.has('Keyboard.Escape'))
                this.game.leave()
        })
    }

    closeOne()
    {
        const { projects, lab, circuit } = this.game.world.areas || {}

        if(!projects)
            return false

        if(this.game.ui.current)
            this.game.ui.close()
        else if(projects.state === ProjectsArea.STATE_OPEN || projects.state === ProjectsArea.STATE_OPENING)
            projects.close()
        else if(lab.state === LabArea.STATE_OPEN || lab.state === LabArea.STATE_OPENING)
            lab.close()
        else if(circuit.state === CircuitArea.STATE_STARTING || circuit.state === CircuitArea.STATE_RUNNING)
            circuit.finish(true)
        else
            return false

        return true
    }
}
