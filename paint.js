const sprites=['hero.png','visitor.png'].map(name=>{
  const img=new Image()
  img.src=name
  return img
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function barrel(c,p){
  c.save()
  c.translate(0,-38)
  c.rotate(p.open ? .5 : p.angle)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  rect(-4,-2,35,4,'#170f12')
  rect(12,-1.6,19,.75,'#aca499')
  rect(-4,-1,17,2.5,'#854124')
  rect(5,-3,4,3,p.open?'#d89745':'#453b31')
  rect(29,-3,1,2,'#1d1620')
  rect(3,1,4,3,'#c57d45')
  rect(13,0,4,3,'#d88d50')
  if(p.flash>0){
    rect(31,-1,17,2,'#ffefad')
    rect(31,-4,6,8,'#ffc843')
  }
  c.restore()
}
function actor(c,p,img,time){
  if(!img.naturalWidth)return
  c.save()
  c.translate(p.x,202)
  c.scale(p.face,1)
  c.fillStyle='#31192170'
  c.beginPath()
  c.ellipse(0,0,p.dead?30:14,2,0,0,Math.PI*2)
  c.fill()
  if(p.dead){
    c.translate(20,-6)
    c.rotate(-Math.PI/2)
  }
  const moving=!p.dead && Math.abs(p.velocity)>2
  const phase=p.x/5
  const lift=moving?Math.abs(Math.sin(phase))*1.4:Math.sin(time*2)*.42
  if(moving){
    for(const side of [-1,1]){
      c.save()
      c.translate(side*2,-20+lift)
      c.rotate(side*.4*Math.sin(phase))
      c.drawImage(img,img.width*.32,img.height*.67,img.width*.36,img.height*.33,-7,0,15,20)
      c.restore()
    }
  }
  const part=moving ? .69 : 1
  c.drawImage(img,0,0,img.width,img.height*part,-21,-62+lift,42,62*part-lift)
  if(p.wounded){
    c.fillStyle='#802018'
    c.fillRect(-5,-20,9,5)
  }
  barrel(c,p)
  c.restore()
}
export function render(c,s){
  const t=reduced.matches?0:s.time
  c.setTransform(3,0,0,3,0,0)
  c.clearRect(0,0,432,243)
  if(!reduced.matches && (s.you.flash || s.him.flash))c.translate(0,-.8)
  const halo=c.createRadialGradient(118,118,0,118,118,28)
  halo.addColorStop(0,'rgba(255,195,50,'+(.31+.09*Math.sin(t*8))+')')
  halo.addColorStop(1,'transparent')
  c.fillStyle=halo
  c.fillRect(90,90,56,56)
  c.fillStyle='#ffd78eaa'
  for(let i=0;i<23;i++)c.fillRect((t*8+i*57)%432,158+24*Math.cos(i+t),.7,.7)
  actor(c,s.him,sprites[1],t)
  actor(c,s.you,sprites[0],t)
}
