const ink = '#291a28'
function random(seed) {
  let n = seed
  return () => {
    n = n*16807%2147483647
    return n/2147483647
  }
}
function brush(ctx) {
  return (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w,h)
  }
}
function sky(b,rand) {
  const bands = ['#5899bc','#77b6cb','#a4d1cf','#f2e0b2','#ffcd89']
  bands.forEach((color,i)=>b(0,i*20,432,20,color))
  for(let i=0;i<22;i++) b(rand()*432,rand()*67,12+Math.floor(rand()*40),2,'#fff3cf88')
  for(let j=-12;j<=12;j++){
    const r = Math.round(Math.sqrt(144-j*j))
    b(312-r,39+j,2*r,1,'#fff4bd')
  }
  ;['#9884a0','#866d88','#705872','#584459'].forEach((color,i)=>{
    for(let x=0;x<432;x++){
      const y = 75+15*i+12*Math.sin(x/32+i)+4*Math.cos(x/9)+rand()*5
      b(x,y,1,72,color)
    }
  })
}
function yard(b,r) {
  b(0,130,432,80,'#ac643f')
  b(0,152,432,32,'#eaa761')
  for(let i=0;i<1100;i++){
    b(r()*432,130+r()*80,1+Math.floor(r()*6),1,i%2?'#73393760':'#ffe59660')
  }
  for(let x=188;x<432;x+=24){
    b(x,124,4,24,ink)
    b(x,125,2,20,'#ac6443')
    b(x,130,24,3,'#643334')
    b(x,139,24,2,'#633136')
  }
}
function house(b,r){
  b(12,75,111,83,ink)
  b(15,79,105,76,'#eda65b')
  for(let i=0;i<320;i++) b(16+r()*99,85+r()*68,3,2,'#8a473847')
  b(15,80,105,10,'#92423b')
  for(let i=0;i<30;i++){
    b(24-i,53+i,85+i*2,2,ink)
    for(let x=27-i;x<105+i;x+=7) b(x,53+i,5,1,i%8<2?'#9a3930':'#df6337')
  }
  b(40,97,34,61,ink)
  b(43,100,28,55,'#196464')
  for(let x=44;x<70;x+=6) b(x,101,2,53,'#429892')
  b(64,126,3,3,'#ffbd4c')
  b(90,104,21,24,ink)
  for(let x=94;x<110;x+=6) b(x,105,2,23,'#844539')
  b(6,156,120,5,'#653438')
  b(33,161,48,4,'#a85836')
  for(const x of [126,146]){
    b(x+6,132,7,6,ink)
    b(x+3,137,14,4,ink)
    b(x,141,20,20,ink)
    b(x+2,142,15,17,'#be733a')
    b(x+4,142,8,15,'#fcd17c')
    for(let y=144;y<158;y+=3) b(x+3,y,10,1,'#d69547')
  }
}
function corn(b,t){
  const r = random(42)
  for(let x=214;x<351;x+=7){
    const top = 82+r()*32
    const k = Math.round(Math.sin(t*2+x/16)*2)
    b(x,top,2,Math.round(149-top),'#673739')
    b(x+k,top-6,2,9,'#ffdf91')
    for(let j=0;j<5;j++){
      const side = j%2?1:-1
      for(let i=0;i<10;i++){
        b(x+side*i+k,top+j*7+7-5*Math.sin(i/4),2,4,j%2?'#cc8135':'#efb64e')
      }
    }
  }
}
function farmer(b,s,t){
  const moving = s.x!==s.target
  const stride = moving?Math.round(4*Math.sin(t*15)):0
  const y = 168+(Math.abs(stride)>2?1:0)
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
function agaves(b){
  for(const x of [4,24,330,420]){
    for(let i=-3;i<=3;i++){
      for(let j=0;j<32;j++){
        b(x+i*j/4,209-j+Math.abs(i)*j/6,8-Math.floor(j/4),2,i%2?'#254042':ink)
      }
    }
  }
}
export function renderer(canvas){
  const ctx=canvas.getContext('2d')
  const layer=canvas.cloneNode()
  const base=brush(layer.getContext('2d'))
  const b=brush(ctx)
  const rand=random(102)
  sky(base,rand)
  yard(base,rand)
  house(base,rand)
  const stars=Array.from({length:60},()=>[rand()*432,rand()*55])
  return (s,t,light)=>{
    ctx.drawImage(layer,0,0)
    corn(b,t)
    farmer(b,s,t)
    agaves(b)
    b(0,0,432,210,'rgba(226,61,20,'+(.34*(1-Math.abs(light-1)))+')')
    const night=Math.max(0,light-1)
    b(0,0,432,210,'rgba(5,10,50,'+(.79*night)+')')
    ctx.globalAlpha=night
    for(const [x,y] of stars) b(x,y,1,1,'#e2eaff')
    const glow=ctx.createRadialGradient(82,106,0,82,106,54)
    glow.addColorStop(0,'#ffae37dc')
    glow.addColorStop(1,'#ff832400')
    b(26,50,112,112,glow)
    ctx.globalAlpha=1
    b(78,98,8,13,ink)
    b(79,101,6,8,night>.5?'#ffed88':'#cb8544')
  }
}
