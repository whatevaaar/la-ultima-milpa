import {readFileSync as read,writeFileSync as write} from 'node:fs'
let html=read('index.html','utf8')
const js=['patio','paint','audio','scene'].map(p=>read(p+'.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
html=html.replace('src="./scene.js">',()=> '>'+js)
for(const p of ['yard','faces','hero','visitor'])html=html.replace(p+'.png',()=> 'data:image/png;base64,'+read(p+'.png').toString('base64'))
write('La-ultima-milpa-v0.4.html',html)
