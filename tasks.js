// U R D L. Generate connected furrows first, then rotate individual pieces.
const ports=[1,2,4,8]
export const rotate=v=>((v<<1)&15)|(v>>3)
function neighbours(i,n){
  const col=i%n
  return [i-n,col===n-1?-1:i+1,i+n,col===0?-1:i-1]
}
function connected(board,n){
  const wet=new Set([0])
  for(const i of wet){
    neighbours(i,n).forEach((j,d)=>{
      if((board[i]&ports[d]) && (board[j]&ports[(d+2)%4]))wet.add(j)
    })
  }
  return wet
}
function channels(n,pick){
  const a=Array(n*n).fill(0)
  const stack=[0]
  while(stack.length){
    const i=stack.at(-1)
    const adj=neighbours(i,n)
    const ways=[0,1,2,3].filter(d=>adj[d]!==0 && a[adj[d]]===0)
    if(!ways.length){stack.pop();continue}
    const d=ways[pick(ways.length)]
    a[i]|=ports[d]
    a[adj[d]]=ports[(d+2)%4]
    stack.push(adj[d])
  }
  return a
}
function flip(a,i,n){
  for(const j of [i,...neighbours(i,n)])if(j>=0 && j<a.length)a[j]^=1
}
export function runs(line){
  return line.join('').split(/0+/).filter(Boolean).map(x=>x.length).join(' ')||'0'
}
export function clues(a,n){
  const rows=Array.from({length:n},(_,i)=>runs(a.slice(i*n,(i+1)*n)))
  const cols=rows.map((_,i)=>runs(a.filter((v,j)=>j%n===i)))
  return [...rows,...cols]
}
export function task(kind,seed,day){
  let x=seed+day*737+kind.length
  function pick(n){
    x=x*48271%2147483647
    return Math.floor(n*x/2147483647)
  }
  const n={plant:day+3,eat:day===3?4:3,watch:day+4}[kind]
  const empty=Array(n*n).fill(0)
  let goal=empty.map(()=>1)
  let board=empty.slice()
  const moves=new Set()
  if(kind==='plant'){
    goal=channels(n,pick)
    board=goal.map(v=>[v,rotate(v),rotate(rotate(v)),rotate(rotate(rotate(v)))][pick(4)])
    board[0]=rotate(goal[0])
  }else if(kind==='eat'){
    board=goal.slice()
    while(moves.size<2+day*2)moves.add(pick(n*n))
    for(const i of moves)flip(board,i,n)
    if(board.every(Boolean)){flip(board,0,n);toggle(moves,0)}
  }else{
    goal=empty.map(()=>pick(100)<50?1:0)
    goal[pick(goal.length)]=1
  }
  return {kind,n,goal,board,moves,steps:0,hints:0}
}
function toggle(set,i){
  if(!set.delete(i))set.add(i)
}
export function change(t,i){
  if(!Number.isInteger(i)||i<0||i>=t.board.length)return
  t.steps++
  if(t.kind==='eat'){
    flip(t.board,i,t.n)
    toggle(t.moves,i)
  }else if(t.kind==='plant')t.board[i]=rotate(t.board[i])
  else t.board[i]^=1
}
export function irrigated(t){return connected(t.board,t.n)}
export function solved(t){
  if(t.kind==='plant')return irrigated(t).size===t.board.length
  if(t.kind==='eat')return t.board.every(Boolean)
  return clues(t.board,t.n).join('|')===clues(t.goal,t.n).join('|')
}
export function hint(t){
  if(solved(t))return
  const i=t.kind==='eat'?[...t.moves][0]:t.board.findIndex((v,j)=>v!==t.goal[j])
  t.hints++
  change(t,i)
  if(t.kind==='plant')t.board[i]=t.goal[i]
  return i
}
