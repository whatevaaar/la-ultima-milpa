import {readFileSync as read,writeFileSync as write} from 'node:fs'
let html=read('index.html','utf8')
const js=['rules','season','art','audio','tasks','work','game'].map(p=>read(p+'.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
html=html.replace('src="./game.js">',()=> '>'+js)
for(const p of ['field','night','faces','hero'])html=html.replace(p+'.png','data:image/png;base64,'+read(p+'.png').toString('base64'))
write('La-ultima-milpa-v0.2.html',html)