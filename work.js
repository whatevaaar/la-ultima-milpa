import {task,change,solved,hint,irrigated,clues} from './tasks.js'
const instructions={
  plant:['Abrir los surcos','Gira cada pieza para llevar agua desde la esquina superior izquierda a toda la milpa. Los surcos con agua se vuelven azules.'],
  eat:['Calentar el comal','Enciende todas las brasas. Tocar una cambia también las cuatro vecinas en cruz. Puedes deshacer cualquier paso.'],
  watch:['Huellas en el polvo','Marca las pisadas. Los números indican grupos consecutivos por fila y columna. Entre dos grupos deja al menos un hueco. El verde confirma una línea.']
}
const tiles=['·','╵','╶','└','╷','│','┌','├','╴','┘','─','┴','┐','┤','┬','┼']
function signs(grid,t){
  const goal=clues(t.goal,t.n)
  const current=clues(t.board,t.n)
  return i=>{
    const label=document.createElement('span')
    if(i>=0){
      label.textContent=i<t.n?goal[i]:goal[i].replaceAll(' ','\n')
      if(current[i]===goal[i])label.className='match'
    }
    grid.append(label)
  }
}
export function work(kind,state,done,sfx){
  const panel=document.querySelector('dialog')
  const get=id=>panel.querySelector('#'+id)
  const grid=get('grid')
  let t=task(kind,state.seed,state.day)
  const history=[]
  const n=t.n
  const tracking=kind==='watch'
  const columns=n+Number(tracking)
  grid.style.gridTemplateColumns='repeat('+columns+',1fr)'
  grid.className=kind
  get('workTitle').textContent=instructions[kind][0]
  get('guide').textContent=instructions[kind][1]
  function move(i){
    history.push(structuredClone(t))
    const marked=i===null?hint(t):null
    if(i!==null)change(t,i)
    sfx(tracking?((i??marked)%n)/(n-1)*2-1:null)
    redraw(marked)
  }
  function redraw(marked){
    const wet=kind==='plant'?irrigated(t):null
    const ready=solved(t)
    grid.replaceChildren()
    const label=signs(grid,t)
    if(tracking){
      label(-1)
      for(let col=0;col<n;col++)label(n+col)
    }
    t.board.forEach((v,i)=>{
      if(tracking && i%n===0)label(i/n)
      const b=document.createElement('button')
      b.textContent=wet?tiles[v]:v?'◆':'·'
      b.classList.toggle('lit',wet?wet.has(i):Boolean(v))
      b.classList.toggle('hinted',i===marked)
      b.setAttribute('aria-label','Fila '+(1+Math.floor(i/n))+', columna '+(1+i%n)+' '+b.textContent)
      b.onclick=()=>move(i)
      grid.append(b)
    })
    get('progress').textContent=ready?'Listo. Puedes terminar la tarea.':'Movimientos '+t.steps+' · Pistas '+t.hints
    get('finish').hidden=!ready
    get('help').disabled=ready
    get('undo').disabled=!history.length
  }
  get('help').onclick=()=>move(null)
  get('undo').onclick=()=>{if(history.length){t=history.pop();redraw()}}
  get('back').onclick=()=>panel.close()
  get('finish').onclick=()=>{
    if(!solved(t))return
    panel.close()
    done()
  }
  redraw()
  panel.showModal()
  panel.scrollTop=0
}
