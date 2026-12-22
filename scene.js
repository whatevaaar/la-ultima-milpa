import {encounter,action,step} from './duel.js'
import {render} from './paint.js'
import {soundscape} from './audio.js'
const get=q=>document.querySelector(q)
const canvas=get('canvas')
const ctx=canvas.getContext('2d')
const held=new Set()
const input={x:370,y:164,move:0,steady:false,run:false}
let world=encounter()
const mobile=matchMedia('(pointer:coarse),(any-pointer:coarse),(max-width:760px)')
let paused=mobile.matches
let started=!paused
let direction=0
let sprint=false
let elevation=0
let thumbAim=false
let steady=false
function layout(){
  const speech=get('#speech')
  if(mobile.matches)get('main').insertBefore(speech,get('#status'))
  else get('section').append(speech)
  get('#intro').hidden=!mobile.matches || !paused
}
layout()
mobile.onchange=()=>{layout();pause(true)}
get('#start').onclick=()=>{started=true;pause(false)}
get('#again').onclick=get('#resume').onclick=()=>get('#restart').click()
let audio
let music
let enabled=true
let last=performance.now()
function wake(){
  if(!enabled || paused || !window.AudioContext)return
  if(!audio){
    audio=new AudioContext()
    music=soundscape(audio)
  }
  if(audio.state==='suspended')audio.resume()
}
function pause(value){
  paused=value
  held.clear()
  resetHands()
  get('#intro').hidden=!mobile.matches || !value
  get('#again').hidden=!started
  get('#title').textContent=started?'En pausa':'La deuda'
  get('#start').textContent=started?'Continuar':'Entrar al patio'
  get('#pause').textContent=paused?'Continuar':'Pausa'
  if(paused)audio?.suspend()
  else wake()
}
get('#audio').onclick=()=>{
  enabled=!enabled
  if(enabled)wake()
  else audio?.suspend()
  get('#audio').textContent=enabled?'Sonido · sí':'Sonido · no'
}
get('#pause').onclick=()=>pause(!paused)
get('#restart').onclick=()=>{
  world=encounter()
  elevation=0
  thumbAim=false
  input.x=370
  input.y=164
  pause(false)
}
window.addEventListener('blur',()=>pause(true))
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})
const keys={KeyR:'cycle',KeyF:'load',KeyE:'talk'}
window.addEventListener('keydown',e=>{
  if(e.code==='Escape' && !e.repeat)pause(!paused)
  if(paused || e.repeat)return
  if(e.code==='Space')e.preventDefault()
  wake()
  held.add(e.code)
  if(keys[e.code])action(world,keys[e.code])
})
window.addEventListener('keyup',e=>held.delete(e.code))
function point(e){
  thumbAim=false
  const r=canvas.getBoundingClientRect()
  input.x=432*(e.clientX-r.left)/r.width
  input.y=243*(e.clientY-r.top)/r.height
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=point
canvas.onpointerdown=e=>{
  if(paused)return
  wake()
  point(e)
  canvas.setPointerCapture(e.pointerId)
  if(e.pointerType==='mouse')action(world,e.button===2?'aim':'fire')
}
const hands=new Map()
function resetHands(){
  direction=0
  sprint=false
  steady=false
  hands.clear()
  for(const node of document.querySelectorAll('#stick span,#aim span'))node.style.transform=''
}
function control(id,start,move,end){
  const b=get(id)
  b.onpointerdown=e=>{
    if(paused || world.ending || hands.has(b))return
    wake()
    b.setPointerCapture(e.pointerId)
    hands.set(b,e.pointerId)
    start(e)
  }
  b.onpointermove=e=>{if(hands.get(b)===e.pointerId)move(e)}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    if(hands.get(b)!==e.pointerId)return
    hands.delete(b)
    end(e.type==='pointerup')
  }
}
const limit=v=>Math.min(1,Math.max(-1,v))
function steer(e){
  const r=get('#stick').getBoundingClientRect()
  const x=limit(2*(e.clientX-r.left)/r.width-1)
  direction=Math.abs(x)<.13?0:Math.sign(x)
  sprint=Math.abs(x)>.74
  get('#stick span').style.transform='translateX('+42*x+'%)'
}
control('#stick',steer,steer,()=>{
  direction=0
  sprint=false
  get('#stick span').style.transform=''
})
let origin
function elevate(e){
  const delta=e.clientY-origin.y
  if(Math.abs(delta)>4)origin.drag=true
  if(!origin.drag)return
  if(!world.you.raised && !world.you.open)action(world,'aim')
  thumbAim=true
  elevation=limit(origin.angle+delta*.008)
  get('#aim span').style.transform='translateY('+limit(delta/44)*42+'%)'
}
control('#aim',e=>{
  origin={y:e.clientY,angle:elevation,drag:false}
  thumbAim=true
},elevate,ok=>{
  if(ok && !origin.drag)action(world,'aim')
  get('#aim span').style.transform=''
})
control('#breath',()=>{steady=true},()=>{},()=>{steady=false})
function command(key){
  if(paused || world.ending)return
  wake()
  action(world,key)
}
get('#mechanism').onclick=()=>{
  const p=world.you
  command(p.open && p.chamber==='empty' && p.spare?'load':'cycle')
}
get('#talk').onclick=()=>command('talk')
get('#fire').onclick=()=>command('fire')
function syncPad(p){
  const end=Boolean(world.ending)
  get('#resume').hidden=!end
  get('#mechanism').hidden=get('#talk').hidden=end||p.raised
  get('#fire').hidden=get('#breath').hidden=end||!p.raised
  get('#aim').setAttribute('aria-pressed',String(p.raised))
  get('#breath').setAttribute('aria-pressed',String(steady))
  update('#aimLabel',p.raised?'Bajar':'Encarar')
  update('#talk',Math.abs(p.x-72)<17?'Entrar':'Hablar')
  update('#mechanism',p.open?(p.chamber==='live'||!p.spare?'Cerrar':'Cargar'):'Abrir')
}
function instruction(s){
  if(s.ending)return 'La deuda · v0.3'
  if(s.until>s.time)return s.hint
  if(Math.abs(s.you.x-72)<17)return mobile.matches?'Entra para atrancar la puerta':'Puerta · E para entrar'
  if(s.you.wounded)return 'Herido · caminas más lento'
  if(s.you.raised)return s.you.breath?mobile.matches?'Desliza el círculo derecho para apuntar':'Apunta con el mouse':'Suelta el aire'
  if(s.phase==='talk')return mobile.matches?'Toca Hablar para responder':'E para responder'
  if(s.phase==='warning')return 'Baja el arma'
  return 'Acércate al hombre o vuelve a la puerta'
}
function update(q,text){
  const node=get(q)
  if(node.textContent!==text)node.textContent=text
}
function camera(){
  const layer=get('#world')
  if(!mobile.matches || innerWidth>innerHeight){
    if(layer.hasAttribute('style'))layer.removeAttribute('style')
    return
  }
  const width=layer.parentElement.clientWidth
  const height=layer.parentElement.clientHeight
  const {you,him}=world
  const scale=Math.min(1.52,Math.max(1,432/(him.x-you.x+48)))
  const w=width*scale
  const h=w*9/16
  const left=Math.min(0,Math.max(width-w,width/2-(you.x+him.x)*w/864))
  layer.style.width=w+'px'
  layer.style.height=h+'px'
  layer.style.top=(h<height?(height-h)/2:Math.max(height-h,Math.min(0,height*.67-h*.72)))+'px'
  layer.style.left=left+'px'
}
function frame(now){
  const dt=Math.min(.08,(now-last)/1000)
  last=now
  if(!paused){
    input.move=direction || Number(held.has('KeyD'))-Number(held.has('KeyA'))
    if(thumbAim){
      input.x=world.you.x+130
      input.y=164+130*Math.tan(elevation)
    }
    input.run=sprint||held.has('ShiftLeft')||held.has('ShiftRight')
    input.steady=steady||held.has('Space')
    step(world,input,dt)
    for(const k of world.sounds.splice(0))if(enabled)music?.cue(k)
    const silent=world.quiet>0 || Boolean(world.ending)
    if(enabled && music){
      music.silence(silent)
      if(!silent)music.frame(world.him.raised?'aim':'day',Math.abs(world.you.velocity)>4||Math.abs(world.him.velocity)>4)
    }
    render(ctx,world)
  }
  const p=world.you
  camera()
  if(mobile.matches)syncPad(p)
  const ammo={empty:'vacío',live:'cargado',spent:'casquillo'}
  update('#gun',(p.open?'Abierto':'Cerrado')+' · '+ammo[p.chamber]+' · Reserva '+p.spare)
  update('#speech',paused?'Pausa':world.ending||world.line)
  update('#prompt',instruction(world))
  requestAnimationFrame(frame)
}
render(ctx,world)
requestAnimationFrame(frame)
