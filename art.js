const ink='#291a28'
function brush(ctx) {
  return (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w,h)
  }
}

function farmer(b,s,t){
  const moving = s.x!==s.target
  const stride = moving?Math.round(4*Math.sin(t*15)):0
  const y = 201+(Math.abs(stride)>2?1:0)
  const p = (x,h,w,d,c)=>b(s.x+(s.facing===1?x:-x-w),y+h,w,d,c)
  p(-13,0,26,2,'#57253188')
  for(const a of [stride-4,4-stride]){
    p(a-3,-13,7,14,ink)
    p(a-2,-12,5,9,'#f9db9f')
    p(a,-2,6,3,ink)
  }
  p(-7,-30,15,19,ink)
  p(-5,-29,11,14,'#fff1bc')
  p(-6,-16,13,3,'#893831')
  p(-5,-26,5,11,'#d7a36d')
  p(-5,-16,4,5,'#b65932')
  p(-6,-41,15,13,ink)
  p(0,-39,9,9,'#e08b49')
  p(5,-37,2,2,ink)
  p(3,-32,7,2,ink)
  p(-8,-29,15,3,'#cd3227')
  p(-11,-26,6,4,'#b2222a')
  p(-8,-49,16,10,ink)
  p(-6,-48,12,6,'#ffcb58')
  p(-16,-43,33,5,ink)
  p(-15,-44,31,3,'#efa63c')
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
  farmer(b,s,t)
}