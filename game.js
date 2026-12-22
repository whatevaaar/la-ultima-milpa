import {work} from './work.js'
import {soundscape} from './audio.js'
import {start,walk,tick,places} from './rules.js'
import {season,choices,play,target,people} from './season.js'
import {draw} from './art.js'
const el=q=>document.querySelector(q)
const canvas=el('canvas')
const sound=el('#sound')
let game=season(crypto.getRandomValues(new Uint16Array(1))[0])
let state=start()
let pulse=0
let tracked=false
let elapsed=0
let visibleSince=null
function sampleClock(){
  const now=performance.now()
  if(visibleSince!==null)elapsed+=now-visibleSince
  visibleSince=document.hidden?null:now
}
document.addEventListener('visibilitychange',()=>{
  if(visibleSince!==null || elapsed>0)sampleClock()
})
function beginClock(){
  if(visibleSince===null && !document.hidden)visibleSince=performance.now()
}
function duration(){
  sampleClock()
  const seconds=Math.floor(elapsed/1000)
  return Math.floor(seconds/60)+' min '+seconds%60+' s'
}
let footing=''
const stageNames={day:'La jornada',visit:'La visita',dusk:'Anochece',listen:'En la oscuridad',raid:'Redada',aim:'Una bala',dawn:'Amanece',lost:'La casa vacía',end:'Tres noches en pie'}
const requests=['Mi muchacho lleva dos días con puro caldo. ¿Me apartas un costal?','Se me echó a perder la semilla. Si me prestas maíz, te devuelvo de mi cosecha.','Mis mulas no aguantan otra subida sin comer. ¿Tienes un costal para el camino?']
const labels={eat:'Hacer tortillas · 1',plant:'Sembrar · 1',visit:'Recibir visita',give:'Darle un costal',deny:'Despedirse',stash:'Ocultar un costal',dark:'Vigilar el camino',listen:'Escuchar',hide:'Esconderme',aim:'Apuntar',fire:'Disparar',next:'Empezar el día siguiente'}
let audio
let music
sound.onclick=async()=>{
  if(!audio){
    audio=new AudioContext()
    music=soundscape(audio)
    await audio.resume()
  }else if(audio.state==='running') await audio.suspend()
  else await audio.resume()
  sound.textContent=audio.state==='running'?'Sonido · sí':'Sonido · no'
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && audio?.state==='running') sound.click()
})
function textFor(s){
  const report=s.log.join(' ')
  switch(s.stage){
    case 'day': return (s.hunger?'Si vuelves a pasar hambre, abandonarás la parcela. ':'')+'Toca el patio para caminar. Resiste tres noches. Las tortillas alimentan hoy. Cada siembra da dos costales al amanecer. Al recibir la visita termina el trabajo.'
    case 'visit': return '«'+requests[s.day-1]+'»'+(s.corn?'':' No te queda maíz.')
    case 'dusk': return report+' '+(s.fed?'Ya comiste.':'Esta noche no cenarás.')+' Una sola redada en tres noches. Vigilar mejora la puntería.'
    case 'listen': return 'El viento mueve las hojas. Algo cruje detrás de la cerca…'
    case 'raid': return report+' Llegan hombres a caballo. Si te escondes, perderás las reservas sin proteger. Un fallo arruina la siembra.'
    case 'aim': return 'Dispara cuando la aguja esté en la franja verde. Respira, puedes esperar otro pase.'
    case 'dawn': return report+(s.hunger?' Te despiertas con hambre.':'')
    default: return report+' '+s.memory.map((yes,i)=>people[i]+(yes?' recibió maíz.':' se fue sin ayuda.')).join(' ')+ ' ¿Qué harías distinto con ese costal?'
  }
}
function button(label,id,callback){
  const b=document.createElement('button')
  b.id=id
  b.textContent=label
  b.onclick=callback
  el('nav').append(b)
}
function effect(pan){
  if(audio?.state!=='running')return
  if(pan===null)music.cue('move')
  else music.knock(pan)
}
function reveal(){
  if(tracked)return
  tracked=true
  const raid=game.day===game.raid
  const clue=raid?'Dos rastros paralelos. Los cascos se acercan.':'Huellas solitarias que se alejan hacia el río.'
  el('p').textContent=clue+' Si das la señal, los vecinos pueden salvar dos costales más, pero en una redada los caballos pisotearán tu siembra.'
  el('nav').replaceChildren()
  button('Guardar silencio','listen',()=>act('listen'))
  button('Dar la señal','warn',()=>act('warn'))
}
function begin(k){
  beginClock()
  if(k==='watch')work(k,game,reveal,effect)
  else if(k==='plant'||k==='eat')work(k,game,()=>act(k),effect)
  else act(k)
}
function act(k){
  if(audio?.state==='running') music.cue(k)
  game=play(game,k,pulse)
  if(game.stage==='raid' && audio?.state==='running') music.cue('raid')
  state=walk(state,({eat:73,plant:321,visit:192,stash:126,hide:67,dark:215})[k]??state.target)
  footing=''
  paint()
}
function restart(seed){
  elapsed=0
  visibleSince=null
  state=start()
  game=season(seed)
  footing=''
  paint()
}
el('#reset').onclick=()=>{if(confirm('¿Volver al primer día con la misma semilla?')) restart(game.seed)}
function verse(s){
  if(s.stage==='lost') return 'Quedó la puerta entreabierta, quedó apagado el fogón. El hambre cruzó la cerca y en la casa se quedó.'
  if(s.stage!=='end') return ''
  const first=s.memory[0]?'Petra divisó los potros y al rancho vino a avisar.':'Sin aviso de los potros, la noche empezó a temblar.'
  const last=s.corn?'Quedó maíz en la casa para volver a sembrar.':'Quedó la casa en silencio, ni un grano para sembrar.'
  return first+' '+last
}
function paint(){
  tracked=false
  const s=game
  const visit=s.stage==='visit'
  const night=['listen','raid','aim'].includes(s.stage)
  el('#view').classList.toggle('dark',night)
  el('aside').hidden=!visit
  el('aside').style.backgroundPosition=(s.day-1)*50+'% 0'
  el('strong').textContent=people[s.day-1]
  el('#seed').textContent='v0.2  ·  Semilla '+s.seed
  el('#day').textContent='Día '+s.day+' / 3'
  el('#inventory').textContent='Maíz × '+s.corn+'   ·   '+(s.fed?'Tortillas listas':s.hunger?'Hambre alta':'Sin comer')+'   ·   '+(s.planted?'Sembrado':'Sin siembra')
  el('h2').textContent=visit?people[s.day-1]:stageNames[s.stage]
  el('p').textContent=textFor(s)
  el('blockquote').textContent=verse(s)
  el('#bar').hidden=s.stage!=='aim'
  el('#zone').style.left=50-target(s)+'%'
  el('#zone').style.width=2*target(s)+'%'
  el('nav').replaceChildren()
  if(s.stage==='listen'){
    button('Seguir las huellas','watch',()=>begin('watch'))
    return
  }
  for(const k of choices(s)) button(labels[k],k,()=>begin(k))
  if(['end','lost'].includes(s.stage)){
    el('p').textContent+=' Tiempo en pantalla · '+duration()
    button('Repetir semilla','repeat',()=>restart(s.seed))
    button('Nueva partida','new',()=>restart((s.seed+1)%65536))
  }
}
canvas.onpointerdown=e=>{
  if(game.stage!=='day')return
  beginClock()
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*432/rect.width
  const y=(e.clientY-rect.top)*243/rect.height
  const place=y>184?null:places[x<110?0:x<180?1:x<250?3:2]
  state=walk(state,x,place)
  footing=''
  el('p').textContent=textFor(game)
}
let last=performance.now()
function frame(now){
  state=tick(state,Math.max(0,Math.min(.1,(now-last)/1000)))
  last=now
  if(state.active && !footing){
    footing=state.active===places[1]?'Quedan '+game.corn+' costales.':state.active.note
    el('p').textContent=footing+' '+textFor(game)
  }
  if(audio?.state==='running') music.frame(game.stage,state.x!==state.target)
  draw(canvas,state,now/1000,game)
  if(game.stage==='aim'){
    pulse=50+49*Math.sin(now/420)
    el('#needle').style.left=pulse+'%'
  }
  requestAnimationFrame(frame)
}
paint()
requestAnimationFrame(frame)
