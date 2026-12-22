const sprites=['hero.png','visitor.png'].map(name=>{
  const img=new Image()
  img.src=name
  return img
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function barrel(c,p){
  c.save()
  c.translate(0,-38)
  c.rotate(p.raised||p.flash ? Math.atan2(Math.sin(p.angle),Math.abs(Math.cos(p.angle))) : .86)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  rect(-4,-2,35,4,'#170f12')
  rect(12,-1.6,19,.75,'#aca499')
  rect(-4,-1,17,2.5,'#854124')
  rect(5,-3,4,3,p.reload?'#d89745':'#453b31')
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
  c.translate(p.x,p.y)
  const size=1.48+p.y/740
  c.scale(Math.cos(p.angle)<0?-size:size,size*(p.low ? .65 : 1))
  c.fillStyle='#31192170'
  c.beginPath()
  c.ellipse(0,0,p.dead?30:14,2,0,0,Math.PI*2)
  c.fill()
  if(p.dead){
    c.translate(20,-6)
    c.rotate(-Math.PI/2)
  }
  const moving=!p.dead && p.moving
  const phase=p.stride/12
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
  if(p.hurt){
    c.fillStyle='#802018'
    c.fillRect(-5,-20,9,5)
  }
  barrel(c,p)
  c.restore()
}

const yard=new Image()
yard.src='yard.png'
function foreground(c,p){
  if(!yard.naturalWidth)return
  const cover=p.x<535 && p.y<429-.329*p.x
  const cart=p.x>781 && p.y<473-.22*p.x
  if(!cover&&!cart)return
  const path=cover?[[0,350],[35,332],[128,308],[164,321],[302,262],[377,228],[413,203],[448,218],[477,190],[520,194],[522,263],[0,433]]:
    [[810,210],[910,177],[975,202],[971,306],[919,318],[822,290]]
  c.save()
  c.beginPath()
  for(const [x,y] of path)c.lineTo(x,y)
  c.closePath()
  c.clip()
  c.globalAlpha=.82
  c.drawImage(yard,0,0,1000,500)
  c.restore()
}
export function render(c,s){
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,1000,500)
  if(yard.naturalWidth)c.drawImage(yard,0,0,1000,500)
  const t=reduced.matches?0:s.time
  const p=s.p
  const speaker=s.who==='Tú'?p:s.who==='El cobrador'?s.v:null
  for(const a of [p,s.v].sort((u,v)=>u.y-v.y)){
    actor(c,a,sprites[a===p?0:1],t)
    foreground(c,a)
    if(a===speaker){
      const y=a.y-(1.48+a.y/740)*(a.low?42:63)-7
      c.beginPath()
      c.moveTo(a.x,y)
      c.lineTo(a.x-9,y-15)
      c.lineTo(a.x+9,y-15)
      c.closePath()
      c.fillStyle='#ffdc95'
      c.strokeStyle='#301a14'
      c.lineWidth=2
      c.fill()
      c.stroke()
    }
  }
  if(p.raised){
    c.save()
    c.translate(p.x,p.y-(1.48+p.y/740)*(p.low?25:38))
    c.rotate(p.angle)
    c.fillStyle='#fff4b4'
    c.shadowBlur=3
    c.shadowColor='black'
    for(let d=74;d<151;d+=15)c.fillRect(d,-1,5,2)
    c.restore()
  }
}
