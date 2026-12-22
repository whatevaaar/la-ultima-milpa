const ink='#291a28'
function brush(ctx) {
  return (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w,h)
  }
}

const hero=new Image()
hero.src='hero.png'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function farmer(ctx,b,s,t){
  if(!hero.naturalWidth)return
  const moving=s.x!==s.target
  const phase=t*13.6
  const lift=moving?Math.abs(Math.sin(phase))*2:Math.sin(t*2)*.65
  ctx.save()
  ctx.translate(Math.round(s.x),202)
  ctx.scale(s.facing,1)
  b(-15,0,31,2,'#371e2788')
  if(moving){
    // Two planted feet, alternating swing and contact, pivot at the hip.
    for(const side of [-1,1]){
      ctx.save()
      ctx.translate(side*2,-20+lift)
      ctx.rotate(side*.42*Math.sin(phase))
      ctx.drawImage(hero,hero.width*.32,hero.height*.67,hero.width*.36,hero.height*.33,-7,0,15,20)
      ctx.restore()
    }
  }
  const fraction=moving ? .69 : 1
  ctx.drawImage(hero,0,0,hero.width,hero.height*fraction,-21,-62+lift,42,62*fraction-lift)
  ctx.restore()
}
let arrival
function riders(b,t){
  arrival??=t
  const progress=Math.min(1,(t-arrival)/3)
  for(const n of [0,1]){
    const x=273+n*20-progress*63
    const y=130+progress*10+Math.sin(t*9+n)
    b(x,y,15,6,'#090d19')
    b(x-3,y-4,6,7,ink)
    for(const leg of [1,4,10,12]){
      const dx=Math.sin(t*10+leg)*2*(1-progress)
      b(x+leg+dx,y+6,2,6,'#0b0e1d')
    }
    b(x+5,y-8,5,9,'#0b0e1d')
    b(x+6,y-12,3,4,ink)
    b(x+3,y-10,9,1,ink)
  }
}
export function draw(canvas,s,t,game){
  if(reduced.matches)t=0
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,432,243)
  const b=brush(ctx)
  for(let i=0;i<game.corn;i++){
    const x=114+i*16
    b(x+5,157,7,7,ink)
    b(x+2,162,13,5,ink)
    b(x,166,17,16,ink)
    b(x+2,165,13,15,'#b86a33')
    b(x+3,166,8,13,'#edb867')
    for(let y=168;y<179;y+=3) b(x+5,y,8,1,'#d69547')
  }
  for(let i=0;i<25;i++) b((t*7+i*47)%432,150+28*Math.sin(t+i),1,1,'#ffea95b3')
  if(game.planted) for(let i=0;i<7;i++){
    b(265+i*12,187,9,3,'#62321d')
    b(268+i*12,183,2,5,'#748639')
    b(265+i*12,182,4,2,'#a9c84d')
  }
  if(['raid','aim'].includes(game.stage)) riders(b,t)
  else arrival=undefined
  const glow=ctx.createRadialGradient(118,118,0,118,118,28)
  glow.addColorStop(0,'rgba(255,195,50,'+(.31+.09*Math.sin(t*8))+')')
  glow.addColorStop(1,'transparent')
  b(90,90,56,56,glow)
  farmer(ctx,b,s,t)
}