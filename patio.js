export const wall=[[0,429],[520,258]]
export const cart=[[815,290],[958,258]]
const bound=(n,a,b)=>Math.max(a,Math.min(n,b))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function near(p,[[x,y],[u,v]]){
  const dx=u-x,dy=v-y
  const k=bound(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy),0,1)
  return Math.hypot(p.x-x-k*dx,p.y-y-k*dy)
}
export function free(p){
  const top=Math.max(148,345-.45*p.x, .22*p.x-12)
  return p.x>=26 && p.x<=984 && p.y>=top && p.y<=461 &&
    near(p,wall)>17 && near(p,cart)>34 && !(p.x<148&&p.y<312)
}
export function shield(a,b){
  const n=Math.ceil(distance(a,b)/5)
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}
    if(near(p,cart)<30)return 'carreta'
    if((a.low || b.low) && near(p,wall)<10)return 'muro'
  }
  return ''
}
function walk(p,dx,dy,other){
  p.moving=false
  for(const [key,delta] of [['x',dx],['y',dy]]){
    const next={...p,[key]:p[key]+delta}
    if(delta && free(next) && distance(next,other)>40){
      p[key]+=delta
      p.moving=true
      p.stride+=Math.abs(delta)
    }
  }
}
function person(x,y,angle){
  return {x,y,angle,goal:angle,raised:false,low:false,rounds:3,loaded:true,
    reload:0,kick:0,flash:0,stride:0,moving:false,dead:false,hurt:false}
}
export function start(){
  return {p:person(352,414,0),v:person(680,228,Math.PI),time:0,age:0,stage:'talk',
    who:'El cobrador',line:'Vengo por lo que me debía tu padre.',story:0,
    sounds:[],end:'',quiet:0,tip:'',until:0}
}
function say(s,stage,who,line){
  Object.assign(s,{stage,who,line,age:0})
}
function note(s,msg){
  s.tip=msg
  s.until=s.time+1.8
}
function end(s,line){
  say(s,'end','La deuda',line)
  s.end=line
  for(const p of [s.p,s.v])p.raised=p.moving=false
}
export const door=p=>distance(p,{x:221,y:274})<46
export function speak(s){
  if(door(s.p))return end(s,'Atrancaste la puerta. La deuda se quedó afuera.')
  if(s.stage==='fight')return note(s,'Ya no escucha.')
  if(s.stage==='yield')return say(s,'leave','El cobrador','Me voy. No tire.')
  if(s.stage!=='talk')return
  if(distance(s.p,s.v)>405)return note(s,'Acércate para hablar.')
  const lines=[['Tú','Mi padre está enterrado allá arriba. ¿Qué le debía?'],
    ['El cobrador','Un viaje. Iba a sacar a mi hermano de la barranca. Lo dejó solo.'],
    ['Tú','Conozco la vereda. Al clarear lo acompaño.'],
    ['El cobrador','Entonces al clarear. Y tráigase una pala.']]
  const [who,line]=lines[s.story++]
  say(s,s.story===4?'leave':'talk',who,line)
}
function cycle(p){
  if(p.loaded||p.reload||!p.rounds)return
  p.raised=false
  p.reload=1.65
}
function fire(s,a,b){
  if(!a.raised||!a.loaded||a.reload)return
  const player=a===s.p
  a.loaded=false
  a.rounds--
  a.kick=.38
  a.flash=.09
  s.quiet=3
  s.sounds.push('fire')
  const dx=b.x-a.x,dy=b.y-a.y
  const cross=Math.abs(dx*Math.sin(a.angle)-dy*Math.cos(a.angle))
  const forward=dx*Math.cos(a.angle)+dy*Math.sin(a.angle)
  const block=shield(a,b)
  if(!block && forward>0 && cross<(b.low?13:20)){
    if(cross<10||b.hurt){
      b.dead=true
      return end(s,player?'Al amanecer vendrán sus hijos a buscarlo.':'La tierra se quedó con tu nombre.')
    }
    b.hurt=true
    b.raised=false
    if(player)return say(s,'leave','El cobrador','¡No tire más!')
  }
  say(s,'fight','El patio',block?'El tiro dio en '+(block==='muro'?'el muro.':'la carreta.'):'El eco vuelve de la barranca.')
}
export function act(s,k){
  if(s.end)return
  const p=s.p
  if(k==='decline' && s.stage==='talk' && s.story===2 && !p.raised){
    say(s,'leave','Tú','La deuda era de mi padre. Yo no voy a ir.')
    return
  }
  if(k==='talk'&&!p.raised)return speak(s)
  if(k==='crouch')p.low=!p.low
  if(k==='reload')cycle(p)
  if(k==='aim'){
    p.reload=0
    p.loading=false
    p.raised=!p.raised
    if(!p.raised && s.stage==='warn')say(s,'talk','El cobrador','Así está mejor.')
  }
  if(k==='fire'){
    if(!p.loaded){note(s,'Rifle vacío');s.sounds.push('click');return}
    fire(s,p,s.v)
  }
}
function track(p,dt,time){
  p.flash=Math.max(0,p.flash-dt)
  p.kick*=Math.exp(-5*dt)
  p.reload=Math.max(0,p.reload-dt)
  if(!p.reload && p.loading)p.loaded=true
  p.loading=p.reload>0
  const sway=(p.moving ? .19:p.low ? .014:.032)+(p.hurt ? .06:0)
  const diff=p.goal-p.angle+Math.sin(time*4)*sway-p.kick
  p.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*5))
}
function visitor(s,dt){
  const {p,v,stage,age}=s
  v.moving=false
  v.goal=Math.atan2(p.y-v.y,p.x-v.x)
  if(stage==='leave'){
    v.raised=false
    v.goal=0
    walk(v,dt*(v.hurt?45:88),v.y>192?-dt*44:0,p)
    if(v.x>=971||age>8)end(s,s.story>=3?'Al alba tendrás que cumplir tu palabra.':'El camino quedó solo. La deuda sigue en pie.')
    return
  }
  if(stage==='yield'){
    if(age>5)say(s,'leave','El cobrador','No vuelvo.')
    return
  }
  if(stage==='talk' && p.raised){
    if(s.story>=2)say(s,'yield','El cobrador','No tire. Ya perdimos bastante.')
    else say(s,'warn','El cobrador','Baje eso. Todavía estamos a tiempo.')
  }else if(stage==='warn' && age>2.5){
    say(s,'fight','El patio','El hombre levanta el rifle.')
  }else if(stage==='fight'){
    if(!v.rounds){v.raised=false;say(s,'yield','El cobrador','Se acabó. Déjeme ir.');return}
    if(!v.loaded)cycle(v)
    v.raised=v.loaded
    if(shield(v,p)){
      const around=p.x<545?{x:562,y:347}:{x:770,y:365}
      const d=distance(v,around)
      if(d>6)walk(v,(around.x-v.x)*dt*32/d,(around.y-v.y)*dt*32/d,p)
    }else if(v.loaded && age>2.35)fire(s,v,p)
  }
}
export function tick(s,i,dt){
  if(s.end)return
  s.time+=dt
  s.age+=dt
  s.quiet=Math.max(0,s.quiet-dt)
  const p=s.p
  const speed=(p.low?58:i.run?178:113)*(p.hurt ? .55:1)*(p.raised ? .65:1)
  const step=speed*dt/Math.max(1,Math.hypot(i.x,i.y))
  walk(p,i.x*step,i.y*step,s.v)
  if(p.reload && p.moving && i.run && !p.low){
    p.loading=false
    p.reload=0
    note(s,'Interrumpiste la recarga.')
  }
  track(p,dt,s.time)
  track(s.v,dt,s.time+.5)
  visitor(s,dt)
}
