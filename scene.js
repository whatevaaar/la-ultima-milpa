import {encounter,action,step} from './duel.js'
import {render} from './paint.js'
import {soundscape} from './audio.js'
const get=q=>document.querySelector(q)
const canvas=get('canvas')
const ctx=canvas.getContext('2d')
const held=new Set()
const input={x:370,y:164,move:0,steady:false,run:false}
let world=encounter()
let paused=false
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
for(const b of document.querySelectorAll('#pad button')){
  const key=b.dataset.hold
  b.onpointerdown=e=>{
    if(paused)return
    wake()
    b.setPointerCapture(e.pointerId)
    if(key)held.add(key)
    else action(world,b.dataset.do)
  }
  b.onlostpointercapture=()=>held.delete(key)
}
function instruction(s){
  if(s.ending)return 'La deuda · v0.3'
  if(s.until>s.time)return s.hint
  if(Math.abs(s.you.x-72)<17)return 'Puerta · E o Hablar / entrar'
  if(s.you.wounded)return 'Herido · caminas más lento'
  if(s.you.raised)return s.you.breath?'Apunta con el mouse o arrastra':'Suelta el aire'
  if(s.phase==='talk')return 'E o Hablar para responder'
  if(s.phase==='warning')return 'Baja el arma'
  return 'Acércate al hombre o vuelve a la puerta'
}
function update(q,text){
  const node=get(q)
  if(node.textContent!==text)node.textContent=text
}
function frame(now){
  const dt=Math.min(.08,(now-last)/1000)
  last=now
  if(!paused){
    input.move=Number(held.has('KeyD'))-Number(held.has('KeyA'))
    input.run=held.has('ShiftLeft')||held.has('ShiftRight')
    input.steady=held.has('Space')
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
  const ammo={empty:'vacío',live:'cargado',spent:'casquillo'}
  update('#gun',(p.open?'Abierto':'Cerrado')+' · '+ammo[p.chamber]+' · Reserva '+p.spare)
  update('#speech',paused?'Pausa':world.ending||world.line)
  update('#prompt',instruction(world))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
