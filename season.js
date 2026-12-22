export const people = ['Doña Petra','Jacinto','Tomás']
export function season(seed) {
  return {seed, day:1, corn:2, hunger:0, planted:false, fed:false,
    raid:2+seed%2, stage:'day', memory:[], log:[], hidden:0, wound:false}
}
export function target(s){
  return 13 + (s.memory[0]?7:0) - s.hunger*4 + (s.hidden?0:4)
}
export function choices(s){
  const spend=s.corn>0
  switch(s.stage){
    case 'day': return [
      ...(spend&&!s.fed?['eat']:[]),...(spend&&!s.planted?['plant']:[]),'visit']
    case 'visit': return spend?['give','deny']:['deny']
    case 'dusk': return [...(spend?['stash']:[]),'dark']
    case 'listen': return ['listen','warn']
    case 'raid': return ['hide','aim']
    case 'aim': return ['fire']
    case 'dawn': return ['next']
    default: return []
  }
}
function morning(s,story){
  s.log.push(story)
  s.hunger=s.fed?0:s.hunger+1
  if(s.hunger>=2){
    s.stage='lost'
    s.log.push('Dos noches sin comer. Al clarear, dejaste la milpa.')
    return
  }
  const harvest=s.planted?2:0
  s.corn+=harvest
  s.log.push(harvest?'La siembra dio dos costales.':'La tierra quedó sin sembrar.')
  if(s.day===2 && s.memory[1]){
    s.corn++
    s.log.push('Jacinto te trajo un costal de su parcela.')
  }
  if(s.day===3 && s.memory[2] && s.raid===2){
    s.corn++
    s.log.push('Tomás volvió de la sierra con un costal para ti.')
  }
  s.stage=s.day===3?'end':'dawn'
}
function encounter(s){
  if(s.day===s.raid){
    s.stage='raid'
    if(s.memory[0]) s.log.push('Petra te avisó. Puedes proteger un costal más y apuntar con calma.')
    if(s.memory[2]) s.log.push('Tomás espera con las mulas. Puede sacar todo el grano.')
  } else if(s.day===1){
    morning(s,s.memory[0]?'Petra encendió su comal. El humo subió hasta el cerro.':'Petra pasó de vuelta con la canasta vacía.')
  } else {
    morning(s,s.seed%4<2?'Un caballo pasó de largo.':'Solo cantaron los grillos.')
  }
}
function resolve(s,action,pulse){
  const hit=action==='fire' && Math.abs(pulse-50)<=target(s)
  const safe=hit||s.memory[2]
  const loss=safe?0:Math.max(0,s.corn-s.hidden-Number(s.memory[0]))
  s.corn-=loss
  s.wound=action==='fire'&&!hit
  if(s.wound) s.log.push('Fallaste. Herido, dejaste de cuidar la siembra.')
  if(s.wound) s.planted=false
  const result=hit?'El disparo ahuyentó a los jinetes.':s.memory[2]?'Tomás puso el grano a salvo.':'Los jinetes se llevaron '+loss+' costales.'
  morning(s,result)
}
export function play(state,action,pulse){
  if(!choices(state).includes(action)) return state
  const s=structuredClone(state)
  switch(action){
    case 'eat': s.corn--; s.fed=true; break
    case 'plant': s.corn--; s.planted=true; break
    case 'visit': s.stage='visit'; break
    case 'give':
    case 'deny': {
      const yes=action==='give'
      if(yes) s.corn--
      s.memory.push(yes)
      s.log=[people[s.day-1]+(yes?' se llevó un costal.':' se fue sin maíz.')]
      s.stage='dusk'
      break
    }
    case 'stash':
    case 'dark':
      s.hidden=action==='stash'?1:0
      s.stage='listen'
      break
    case 'warn':
      s.log.push('Alzaste el quinqué. Tu señal puso a los vecinos en guardia.')
      if(s.raid===s.day) s.planted=false
      s.hidden+=2
      encounter(s)
      break
    case 'listen': encounter(s); break
    case 'aim': s.stage='aim'; break
    case 'hide':
    case 'fire': resolve(s,action,pulse); break
    case 'next': Object.assign(s,{day:s.day+1,stage:'day',planted:false,fed:false,hidden:0,log:[]}); break
  }
  return s
}
