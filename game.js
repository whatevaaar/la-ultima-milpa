import {places,phases,start,walk,tick,advance} from './rules.js'
import {renderer} from './art.js'

const canvas=document.querySelector('canvas')
const output=document.querySelector('output')
const time=document.querySelector('#time')
const sound=document.querySelector('#sound')
const render=renderer(canvas)
let state=start()
let light=0
let audio
function chirp(){
  if(!audio) return
  const tone=audio.createOscillator()
  const volume=audio.createGain()
  const now=audio.currentTime
  tone.frequency.value=state.phase===2?3900:1700
  tone.frequency.linearRampToValueAtTime(tone.frequency.value+530,now+.14)
  volume.gain.value=.025
  volume.gain.exponentialRampToValueAtTime(.0001,now+.19)
  tone.connect(volume).connect(audio.destination)
  tone.start()
  tone.stop(now+.2)
}
sound.onclick=()=>{
  if(audio) {
    audio.close()
    audio=null
  } else {
    audio=new AudioContext()
    chirp()
  }
  sound.textContent=audio?'Sonido · sí':'Sonido · no'
}
setInterval(chirp,3400)
function clock(){
  document.querySelector('#phase').textContent=phases[state.phase]
  time.textContent=['Pasar a la tarde','Esperar la noche','Amanecer'][state.phase]
}
clock()
time.onclick=()=>{
  state=advance(state)
  output.textContent=['Amanece sobre la parcela.','El sol baja detrás del cerro.','Se oyen grillos en el camino.'][state.phase]
  clock()
}
function go(x,place){
  state=walk(state,x,place)
  output.textContent=place?'Hacia '+place.name.toLowerCase()+'…':'Caminando…'
}
const buttons=places.map(place=>{
  const button=document.createElement('button')
  button.textContent=place.name
  button.onclick=()=>go(place.x,place)
  document.querySelector('nav').append(button)
  return button
})
canvas.onpointerdown=e=>{
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*canvas.width/rect.width
  const y=(e.clientY-rect.top)*canvas.height/rect.height
  const index=[ [6,124,53], [125,168,128], [210,352,76], [353,432,110] ]
    .findIndex(([left,right,top])=>x>=left && x<=right && y>=top && y<=162)
  const place=places[index]
  go(place?.x??x,place)
}
let previous=performance.now()
function frame(now){
  const dt=Math.min(.1,(now-previous)/1000)
  previous=now
  state=tick(state,dt)
  light+=Math.sign(state.phase-light)*Math.min(Math.abs(state.phase-light),dt*1.6)
  render(state,now/1000,light)
  if(state.x===state.target){
    const note=state.active?.note??'Elige un lugar para inspeccionarlo.'
    if(output.textContent!==note && (state.active || output.textContent==='Caminando…')) output.textContent=note
  }
  buttons.forEach((button,i)=>button.classList.toggle('on',places[i]===state.active))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
