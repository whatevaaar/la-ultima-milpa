const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
function person(x,face){
  return {x,face,raised:false,angle:.8,goal:0,spare:3,chamber:'empty',open:false,
    velocity:0,wounded:false,dead:false,breath:2.4,kick:0,flash:0,recover:0,holding:false}
}
export function encounter(){
  return {you:person(112,1),him:person(419,-1),time:0,phase:'approach',since:0,
    line:'Viene un hombre por el camino.',hint:'',until:0,ending:'',sounds:[],fired:false,quiet:0,story:0}
}
function phase(s,name,line){
  s.phase=name
  s.since=s.time
  s.line=line
}
function finish(s,text){
  s.ending=text
  s.you.velocity=s.him.velocity=0
  s.you.raised=s.him.raised=false
}
export function handle(p,key){
  if(key==='cycle'){
    if(!p.open && p.chamber==='live')p.spare++
    if(!p.open)p.chamber='empty'
    p.open=!p.open
    p.raised=false
    return p.open?'Abierto':'Cerrado'
  }
  if(!p.open)return 'Está cerrado'
  if(p.chamber==='live')return 'Ya hay un cartucho'
  if(!p.spare)return 'No quedan cartuchos'
  p.chamber='live'
  p.spare--
  return 'Cartucho dentro'
}
function notice(s,msg){
  s.hint=msg
  s.until=s.time+1.6
}
function talk(s){
  const {you,him}=s
  if(you.raised)return notice(s,'Baja el rifle para hablar.')
  if(s.phase==='fight' || s.phase==='warning')return notice(s,'Aléjate de él.')
  if(s.phase==='leaving')return
  if(s.phase==='yield'){
    phase(s,'leaving','—No vuelvo. Se lo juro.')
    return
  }
  if(him.x-you.x>110)return notice(s,'Acércate para hablar.')
  if(s.phase==='approach'){
    phase(s,'talk','—Vengo por lo que me debía tu padre.')
    return
  }
  const lines=['—Mi padre está enterrado allá arriba. ¿Qué le debía?',
    '—Un viaje. Iba a sacar a mi hermano de aquí. Lo dejaron solo en la barranca.',
    '—Yo conozco esa vereda. Al clarear lo acompaño.']
  if(s.story<lines.length)phase(s,'talk',lines[s.story++])
  else phase(s,'leaving','—Entonces al clarear. Y tráigase una pala.')
}
function threaten(s){
  if(['warning','fight','yield'].includes(s.phase))return
  if(s.story>=2 || s.him.wounded){
    phase(s,'yield','—No tire. Ya perdimos bastante.')
    s.him.raised=false
  }else phase(s,'warning','—Baje eso. Todavía estamos a tiempo.')
}
function shoot(s,p,victim){
  if(p.open || p.chamber!=='live' || !p.raised || p.recover>0){
    s.sounds.push('click')
    if(p===s.you)notice(s,p.open?'Sigue abierto.':!p.raised?'Rifle abajo.':'Clic. No hay tiro.')
    return
  }
  p.chamber='spent'
  p.flash=.085
  p.kick=.56
  p.recover=.45
  s.quiet=3
  s.sounds.push('fire')
  const range=(victim.x-p.x)*p.face
  const y=164+Math.tan(p.angle)*range
  const hit=range>0 && y>=146 && y<=202
  if(hit){
    if(victim.wounded || y<180){
      victim.dead=true
      finish(s,victim===s.you?'La tierra se quedó con tu nombre.':'Al amanecer vendrán sus hijos a buscarlo.')
      return
    }
    victim.wounded=true
    victim.raised=false
    victim.recover=1
  }
  if(p===s.you){
    s.fired=true
    if(hit || s.story>=2 || s.phase==='yield')phase(s,'leaving','—¡No tire más!')
    else phase(s,'fight','El eco vuelve de la barranca.')
  }else phase(s,'fight',hit?'Te falla una pierna. La puerta sigue abierta.':'El tiro se perdió entre las cañas.')
}
export function action(s,key){
  if(s.ending)return
  const p=s.you
  if(key==='talk' && Math.abs(p.x-72)<17 && !p.raised){
    finish(s,'Atrancaste la puerta. Afuera quedaron las preguntas.')
    return
  }
  if(key==='talk')return talk(s)
  if(key==='aim'){
    if(p.open)return notice(s,'El mecanismo está abierto.')
    p.raised=!p.raised
    if(p.raised && p.face===1 && s.phase!=='leaving')threaten(s)
  }else if(key==='fire')shoot(s,p,s.him)
  else if(['cycle','load'].includes(key)){
    notice(s,handle(p,key))
    s.sounds.push(key)
  }
}
function motion(p,dt,time,steady){
  p.flash=Math.max(0,p.flash-dt)
  p.recover=Math.max(0,p.recover-dt)
  p.kick*=Math.exp(-dt*6)
  const resting=Math.abs(p.velocity)<1
  if(!steady)p.holding=p.breath>.3
  const held=steady && p.holding && resting && p.raised
  p.breath=clamp(p.breath+dt*(held?-1:steady?0:.65),0,2.4)
  if(!p.breath)p.holding=false
  const sway=(held ? .009:.05)+(resting?0:.16)+(p.wounded ? .06:0)
  const desired=p.raised?p.goal+Math.sin(time*4)*sway-p.kick:.86
  p.angle+=(desired-p.angle)*(1-Math.exp(-dt*(p.wounded?3:5)))
}
function visitor(s,dt){
  const p=s.him
  const age=s.time-s.since
  const gap=p.x-s.you.x
  if(s.phase==='talk' && gap>120)phase(s,'approach','—Espere. No he terminado.')
  p.velocity=0
  if(s.phase==='approach'){
    if(gap>89)p.velocity=-29
    else phase(s,'talk','—Vengo por lo que me debía tu padre.')
  }else if(s.phase==='talk' && age>13){
    phase(s,'leaving','—Ya veo que aquí tampoco se acuerdan.')
  }else if(s.phase==='leaving'){
    p.face=1
    p.raised=false
    p.velocity=p.wounded?22:48
    if(p.x>=431)finish(s,s.fired?'Se fue vivo. En el pueblo ya oyeron el tiro.':s.story===3?'Al alba tendrás que cumplir tu palabra.':'La deuda sigue en pie.')
  }else if(s.phase==='yield' && age>4)phase(s,'leaving','Se da la vuelta sin mirarte.')
  else if(s.phase==='warning'){
    if(!s.you.raised || s.you.face<0)phase(s,'approach','—Así está mejor.')
    else if(age>2)phase(s,'fight','El hombre echa mano al arma.')
  }else if(s.phase==='fight')opponent(s,age)
  p.x=Math.max(s.you.x+35,p.x+p.velocity*dt)
}
function opponent(s,age){
  const p=s.him
  p.face=-1
  if(!p.spare && p.chamber!=='live'){
    p.raised=false
    phase(s,'yield','—Se acabó. Déjeme ir.')
    return
  }
  if(!p.open && p.chamber!=='live' && age>.45)handle(p,'cycle')
  if(p.open && p.chamber==='empty' && age>1.05)handle(p,'load')
  if(p.open && age>1.55)handle(p,'cycle')
  if(age>1.65){
    p.raised=true
    // When the target changes pace the visitor must settle his aim again.
    const moving=Math.abs(s.you.velocity)>35
    p.goal=moving ? .49*Math.cos(age*2.2) : .035*Math.sin(s.time*3)
  }
  if(age>2.95)shoot(s,p,s.you)
}
export function step(s,input,dt){
  if(s.ending)return
  s.time+=dt
  s.quiet=Math.max(0,s.quiet-dt)
  const p=s.you
  const dx=input.x-p.x
  if(Math.abs(dx)>1)p.face=Math.sign(dx)
  p.goal=clamp(Math.atan2(input.y-164,Math.max(1,Math.abs(dx))),-1.15,1.15)
  const speed=(input.run?101:59)*(p.wounded ? .5:1)*(p.raised ? .55:1)
  p.velocity+=(input.move*speed-p.velocity)*(1-Math.exp(-12*dt))
  p.x=clamp(p.x+p.velocity*dt,18,Math.min(412,s.him.x-35))
  if(p.raised && p.face===1 && !['leaving','yield'].includes(s.phase))threaten(s)
  motion(p,dt,s.time,input.steady)
  motion(s.him,dt,s.time+1,false)
  visitor(s,dt)
  if(p.x<=24 && input.move<0)finish(s,'Te fuiste por la huerta. La casa quedó sola.')
}
