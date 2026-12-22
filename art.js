const ink='#291a28'
function brush(ctx) {
  return (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w,h)
  }
}

const hero=new Image()
hero.src='hero.png'
function farmer(ctx,b,s,t){
  if(!hero.naturalWidth)return
  const stride=s.x===s.target?0:Math.round(4*Math.sin(t*15))
  ctx.save()
  ctx.translate(Math.round(s.x),202)
  ctx.scale(s.facing,1)
  b(-16,0,32,2,'#371e2788')
  if(stride){
    for(const x of [stride-4,4-stride]){
      b(x-3,-16,7,16,ink)
      b(x-2,-15,5,12,'#ffdc9f')
      b(x,-2,6,3,ink)
    }
  }
  const fraction=stride?.75:1
  ctx.drawImage(hero,0,0,hero.width,hero.height*fraction,-21,-62+Math.round(Math.abs(stride)/3),42,62*fraction)
  ctx.restore()
}
function riders(b){
  for(const x of [214,230]){
    b(x,138,14,6,'#0b0e1d')
    b(x-2,135,5,5,ink)
    for(const leg of [1,4,10,12]) b(x+leg,144,1,6,'#0b0e1d')
    b(x+5,131,5,8,'#0b0e1d')
    b(x+6,127,3,4,ink)
    b(x+3,128,9,1,ink)
  }
}
export function draw(canvas,s,t,game){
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
  if(['raid','aim'].includes(game.stage)) riders(b)
  farmer(ctx,b,s,t)
}