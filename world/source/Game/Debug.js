// No debug panel in this build. Cycles still asks for its bindings, so those stay.
export class Debug
{
    active = false

    addManualBinding(panel, object, property, settings, update)
    {
        return { update: () => { object[property] = update() } }
    }
}
