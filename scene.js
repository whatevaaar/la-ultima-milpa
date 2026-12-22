import {start,act,tick,shield,door} from './patio.js'
import {render} from './paint.js'
import {soundscape} from './audio.js'
const el=q=>document.querySelector(q)
const canvas=el('canvas')
const ctx=canvas.getContext('2d')
const keys=new Set()
const stick={x:0,y:0}
const pointer={x:0,y:0}
let s=start()
let paused=true
let enabled=true
let audio,music
let mouse=false
let last=performance.now()
function put(q,value){
  const n=el(q)
  if(n.textContent!==value)n.textContent=value
}
function wake(){
  if(!enabled||paused||!window.AudioContext)return
  if(!audio){
    audio=new AudioContext()
    music=soundscape(audio)
  }
  if(audio.state==='suspended')audio.resume()
}
function stopStick(){
  stick.x=stick.y=0
  el('#stick span').style.transform=''
}
function pause(value){
  paused=value
  keys.clear()
  stopStick()
  el('#menu').hidden=!paused
  el('#reset').hidden=false
  put('#start','Continuar')
  if(paused)audio?.suspend()
  else wake()
}
function restart(){
  s=start()
  mouse=false
  pause(false)
}
el('#start').onclick=()=>pause(false)
el('#pause').onclick=()=>pause(true)
el('#reset').onclick=restart
el('#audio').onclick=()=>{
  enabled=!enabled
  put('#audio',enabled?'Sonido · sí':'Sonido · no')
}
window.addEventListener('blur',()=>{if(!paused)pause(true)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(true)})
const actions={KeyC:'crouch',KeyR:'reload',KeyE:'talk'}
function command(k){
  if(paused)return
  if(s.end && k==='talk')return restart()
  act(s,k)
}
window.onkeydown=e=>{
  if(e.repeat)return
  if(e.code==='Escape')return pause(!paused)
  if(paused)return
  keys.add(e.code)
  if(actions[e.code])command(actions[e.code])
}
window.onkeyup=e=>keys.delete(e.code)
function locate(e){
  const box=canvas.getBoundingClientRect()
  pointer.x=(e.clientX-box.left)*1000/box.width
  pointer.y=(e.clientY-box.top)*500/box.height
  mouse=true
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=e=>{if(e.pointerType==='mouse')locate(e)}
canvas.onpointerdown=e=>{
  if(paused)return
  locate(e)
  if(e.pointerType==='mouse')command(e.button===2?'aim':'fire')
}
function gesture(id,begin,move,finish){
  const b=el(id)
  let finger=null
  b.onpointerdown=e=>{
    if(paused||finger!==null)return
    finger=e.pointerId
    b.setPointerCapture(finger)
    begin(e)
  }
  b.onpointermove=e=>{if(e.pointerId===finger&&!paused)move(e)}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    if(finger!==e.pointerId)return
    finger=null
    finish(!paused&&e.type==='pointerup')
  }
}
function steer(e){
  const r=el('#stick').getBoundingClientRect()
  const dx=2*(e.clientX-r.left)/r.width-1,dy=2*(e.clientY-r.top)/r.height-1
  const m=Math.max(1,Math.hypot(dx,dy))
  stick.x=dx/m
  stick.y=dy/m
  el('#stick span').style.transform='translate('+stick.x*49+'%,'+stick.y*49+'%)'
}
gesture('#stick',steer,steer,stopStick)
let origin
gesture('#aim',e=>{
  origin={x:e.clientX,y:e.clientY,drag:false}
},e=>{
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y
  if(Math.hypot(dx,dy)<9)return
  origin.drag=true
  if(!s.p.raised)command('aim')
  mouse=false
  s.p.goal=Math.atan2(dy,dx)
},ok=>{
  if(ok&&!origin.drag)command('aim')
})
function primary(){
  if(s.end)return 'talk'
  if(s.p.raised)return s.p.loaded?'fire':'reload'
  return 'talk'
}
el('#talk').onclick=()=>command(primary())
el('#decline').onclick=()=>command('decline')
el('#low').onclick=()=>command('crouch')
function info(){
  const p=s.p
  if(s.end)return 'Fin del encuentro'
  if(s.until>s.time)return s.tip
  if(!p.rounds)return 'Sin cartuchos'
  if(p.reload)return 'Recargando…'
  if(p.hurt)return 'Herido'
  const cover=shield(p,s.v)
  if(cover)return 'A cubierto · '+cover
  if(s.stage==='fight')return 'Al descubierto'
  if(door(p))return 'Puerta de la casa'
  if(p.low)return 'Agachado'
  return p.raised?'Rifle en alto':''
}
function display(){
  const p=s.p
  el('#decline').hidden=s.stage!=='talk'||s.story!==2||p.raised
  put('#who',s.who)
  put('#line',s.line)
  el('#face').hidden=!['Tú','El cobrador'].includes(s.who)
  el('#face').style.backgroundPosition=s.who==='Tú'?'50% center':'100% center'
  el('#aim').hidden=el('#low').hidden=Boolean(s.end)
  el('#aim').setAttribute('aria-pressed',String(p.raised))
  el('#low').setAttribute('aria-pressed',String(p.low))
  put('#low span',p.low?'Levantarse':'Agacharse')
  put('#aimText',p.raised?'Bajar':'Apuntar')
  put('#talk span',s.end?'Otra vez':p.raised?(p.loaded?'Disparar':p.rounds?'Recargar':'Vacío'):door(p)?'Entrar':s.story===2?'Aceptar':'Hablar')
  el('#talk').setAttribute('aria-pressed',String(p.raised))
  put('#bullets','▮'.repeat(p.rounds)+'▯'.repeat(3-p.rounds))
  const status=info()
  put('#status',status)
  el('#status').hidden=!status
}
const vertical=matchMedia('(orientation:portrait)')
function frameYard(){
  if(!vertical.matches){
    canvas.style.transform=''
    return
  }
  const left=Math.min(s.p.x,s.v.x)
  const right=Math.max(s.p.x,s.v.x)
  const scale=Math.max(1,Math.min(1.84,1000/(right-left+150),2*el('#camera').clientHeight/canvas.clientWidth))
  const shift=Math.max(1-scale,Math.min(0,.5-scale*(right+left)/2000))
  canvas.style.transform='translateX('+shift*100+'%) scale('+scale+')'
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)
  last=now
  if(!paused){
    const p=s.p
    const x=stick.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
    const y=stick.y+Number(keys.has('KeyS'))-Number(keys.has('KeyW'))
    if(mouse)p.goal=Math.atan2(pointer.y+70-p.y,pointer.x-p.x)
    else if(!p.raised && Math.hypot(x,y)>.1)p.goal=Math.atan2(y,x)
    tick(s,{x,y,run:keys.has('ShiftLeft')||Math.hypot(stick.x,stick.y)>.85},dt)
    for(const k of s.sounds.splice(0))if(enabled)music?.cue(k)
    if(enabled&&music){
      const quiet=s.quiet>0||Boolean(s.end)
      music.silence(quiet)
      if(!quiet)music.frame(s.stage==='fight'?'aim':'day',p.moving||s.v.moving)
    }
  }
  frameYard()
  render(ctx,s)
  display()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
