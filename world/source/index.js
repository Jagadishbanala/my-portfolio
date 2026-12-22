import './threejs-override.js'
import { Game } from './Game/Game.js'

// The signs in the world are drawn with these fonts, so they have to be there first
const fonts = Promise.all([ document.fonts.load('700 40px "Amatic SC"'), document.fonts.load('700 40px Figtree') ])
const patience = new Promise(resolve => setTimeout(resolve, 3000))

Promise.race([ fonts, patience ]).catch(() => {}).then(() => { window.world = new Game() })
