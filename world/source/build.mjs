// npm run build: makes ../world.js (the program) and ../world-files.js (models and pictures)
import esbuild from 'esbuild'
import fs from 'fs'
import path from 'path'

const env = Object.fromEntries(['DAY_CYCLE_PROGRESS', 'YEAR_CYCLE_PROGRESS', 'PLAYER_SPAWN', 'COMPRESSED'].map(k => ['import.meta.env.VITE_' + k, '""']))
await esbuild.build({ entryPoints: ['index.js'], bundle: true, format: 'iife', target: 'es2022', minify: true, legalComments: 'none', outfile: '../world.js', logLevel: 'error',
    alias: { '@dimforge/rapier3d': '@dimforge/rapier3d-compat' }, define: { ...env, 'import.meta.env': '{}' } })

const files = {}, types = { '.png': 'png', '.webp': 'webp', '.jpg': 'jpeg' }
for(const entry of fs.readdirSync('files', { recursive: true }).sort())
{
    const name = entry.replaceAll('\\', '/'), type = path.extname(name)
    if(type !== '.glb' && !types[type]) continue
    const data = fs.readFileSync(path.join('files', name)).toString('base64')
    files[name] = type === '.glb' ? data : `data:image/${types[type]};base64,${data}`
}
fs.writeFileSync('../world-files.js', 'window.WORLD_FILES=' + JSON.stringify(files))
console.log('Built', Object.keys(files).length, 'files')
