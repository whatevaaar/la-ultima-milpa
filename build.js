import {build} from 'esbuild'
import {copyFile} from 'node:fs/promises'

await build({
  entryPoints: ['umbral/patio.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  outfile: 'dist/juego.js'
})
await copyFile('index.html','dist/index.html')
