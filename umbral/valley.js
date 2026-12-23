import * as M from "three/webgpu";
import { randomStream } from "./game/raid.js";

const clamp = x => Math.max(0, Math.min(1, x));
export function relief(x,z) {
  const field = clamp((-z-5.4)*1.3);
  const edge = clamp((Math.abs(x)-5.8)/5);
  const ridge = Math.cos(5.15*x + .19*Math.sin(2*z+x));
  const erosion = Math.sin(9*x + 3*z)*Math.cos(z*5);
  return edge*(.43+.22*Math.sin(z+x)) + field*(.06+.091*ridge+.028*erosion)
    + clamp(-z)*.012*erosion;
}

function earth(world, material) {
  const geo = new M.PlaneGeometry(48,48,144,112);
  geo.rotateX(-Math.PI/2);
  const p = geo.attributes.position, colors = [];
  for(let i=0;i<p.count;i++){
    // Spend most vertices in the playable plot, then stretch out to the horizon.
    const project = v => v * (.43 + .57 * (v / 24) ** 2);
    const x=project(p.getX(i)), z=project(p.getZ(i)), h=relief(x,z);
    p.setX(i,x);
    p.setZ(i,z);
    geo.attributes.uv.setXY(i,x/48+.5,.5-z/48);
    p.setY(i,h);
    const trail=clamp(1.45-Math.abs(x+.32*Math.sin(z*1.7))) * clamp(-z);
    const shade=z>0 && z<5.5 && Math.abs(x)<4 ? .48 : 1;
    const tone=shade*(.84+trail*.68+Math.min(.35,h*2)+.11*Math.sin(x*7-z*3));
    colors.push(tone*1.5,tone*1.14,tone*.82);
  }
  geo.setAttribute("color",new M.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  material.vertexColors=true;
  const ground=new M.Mesh(geo,material);
  ground.name="Tierra";
  world.add(ground);
}

export function valley({world,shape,wood,tube,material}) {
  earth(world,material(0x67524a));
  const rand=randomStream(811);
  const box=(...v)=>shape(world,...v);
  const ink=0x382421, lime=0xd7a577, tile=0x9f4328;
  // Tiled roof, projecting rafters and sun-bleached plaster over exposed brick.
  for(const side of [-1,1]){
    for(let j=0;j<9;j++){
      const y=4.22-j*.123, z=2.65+side*j*.42;
      box(ink,0,y-.09,z,9,.14,.49).rotation.x=side*.285;
      for(let i=-17;i<=17;i++){
        if(rand()<.028)continue;
        box([tile,0xb75730,0x803222][Math.floor(rand()*3)],
          i*.255,y+rand()*.026,z,.249,.108,.48).rotation.x=side*.285;
      }
    }
    for(let j=0;j<13;j++){
      const z=j*.42;
      box(wood,side*3.98,3.17,z,.18,Math.max(.1,1-Math.abs(z-2.65)*.32),.46);
    }
    for(let i=0;i<54;i++){
      const x=1.29+rand()*2.42, y=.09+Math.pow(rand(),3)*1.9;
      box(i%3?0xaf724b:0x90503a,side*x,y,-.222,.12+rand()*.27,.05+rand()*.09,.03);
    }
    box(ink,side*2.54,.14,-.245,2.66,.28,.085);
    box(wood,side*3.84,1.55,-.265,.17,3.1,.19);
    box(wood,side*3.54,2.77,-.36,.12,.84,.11).rotation.z=-side*.84;
    if(side===1){
      box(wood,2.93,2.15,-.25,.095,.77,.08);
      box(wood,2.93,2.31,-.253,.42,.095,.085);
    } else {
      // Closed shutters sit on the existing solid wall.
      box(ink,-2.55,1.75,-.26,1.26,1.45,.105);
      for(let slat=0;slat<8;slat++)
        box(slat%3?0x246964:0x387975,-3.04+slat*.14,1.75,-.328,.13,1.24,.05);
      for(const y of [1.33,2.17])box(wood,-2.55,y,-.39,1.17,.12,.06);
      box(wood,-2.55,1.04,-.38,1.45,.12,.36);
    }
    for(let i=0;i<7;i++)
      box(wood,side*(.29+.61*i),3.06,-.39,.15,.17,.94);
  }
  // A shelf with an empty place setting, dried chiles and the household shrine.
  box(wood,2.55,1.69,.33,2.31,.09,.25);
  for(let i=0;i<3;i++){
    const x=2.91+i*.32;
    box(tile,x,1.86,.36,.119,.25,.115,tube);
    box(ink,x,1.995,.36,.083,.025,.083,tube);
  }
  box(ink,2.05,2.14,.245,.75,.87,.058);
  box(0xb58549,2.05,2.14,.281,.66,.78,.03);
  box(0x224946,2.05,2.09,.315,.29,.46,.025);
  box(ink,2.05,2.36,.318,.18,.17,.03);
  for(let i=0;i<3;i++){
    box(0xf2ce93,1.58+i*.24,1.82,.42,.042,.19,.042,tube);
    for(let j=0;j<7;j++)
      box(j%2?0x922718:0x641c13,-1.68-i*.16,2.64-j*.085+i*.06,.31,.064,.15,.065).rotation.z=(j%2?1:-1)*.46;
  }
  // Small town and open belfry below the ridge.
  for(let i=0;i<25;i++){
    const x=rand()*18-9,z=-17-rand()*2,h=.65+rand()*.74;
    box(i%3?lime:0xb47749,x,h/2,z,1.2,h,.83);
    box(ink,x,h,z,1.27,.14,.91);
  }
  const tower=2.56;
  box(lime,tower,1.53,-16,1.03,3.06,1.15);
  for(const s of [-1,1])box(lime,tower+s*.42,3.48,-16,.19,1,.93);
  box(ink,tower,3.62,-16,.19,.33,.19,tube);
  box(tile,tower,4,-16,1.21,.2,1.2);
  box(ink,tower,4.41,-16,.071,.75,.08);
  box(ink,tower,4.53,-16,.43,.07,.08);
  // Folded agave leaves, one mesh for the whole property.
  const blades=[], hues=[];
  for(let i=0;i<42;i++){
    const x=(i%2?1:-1)*(i<6?3.3+rand()*.7:6.6+rand()*6);
    const z=i<6?-.6-rand()*.43:6-rand()*21;
    const y=relief(x,z);
    for(let k=0;k<16;k++){
      const a=k*2.4, dx=Math.cos(a), dz=Math.sin(a), r=.13+rand()*.67;
      const tip=[x+dx*r,y+1.05-r*.83,z+dz*r];
      const mid=[x+dx*r*.31,y+.29,z+dz*r*.31];
      for(const s of [-1,1]){
        const edge=[mid[0]+s*dz*.075,mid[1]-.05,mid[2]-s*dx*.075];
        blades.push(x,y,z,...mid,...edge,...edge,...mid,...tip);
        for(let n=0;n<6;n++)hues.push(.1+s*.035,.164+s*.058,.09+s*.04);
      }
    }
  }
  const geo=new M.BufferGeometry();
  geo.setAttribute("position",new M.Float32BufferAttribute(blades,3));
  geo.setAttribute("color",new M.Float32BufferAttribute(hues,3));
  geo.computeVertexNormals();
  world.add(new M.Mesh(geo,new M.MeshLambertMaterial({vertexColors:true,side:M.DoubleSide})));
}

// Pixel-stepped bands of high cloud on a sky that follows the daylight budget.
export function firmament(world) {
  const w=256,h=64, pixels=new Uint8Array(w*h*4);
  const map=new M.DataTexture(pixels,w,h);
  map.colorSpace=M.SRGBColorSpace;
  const sky=new M.Mesh(new M.SphereGeometry(55,48,24),
    new M.MeshBasicMaterial({map,side:M.BackSide,fog:false,depthWrite:false}));
  sky.renderOrder=-2;
  world.add(sky);
  return (day,light)=>{
    const dusk=1-light/6;
    const horizon=day?[255,197-67*dusk,112-48*dusk]:[76,87,127];
    const high=day?[183-68*dusk,85-44*dusk,58-25*dusk]:[8,12,37];
    for(let y=0;y<h;y++){
      const t=clamp((y-32)/12);
      for(let x=0;x<w;x++){
        const u=x*Math.PI*2/w;
        const cloud=Math.sin(u*7+y*.5)+Math.sin(u*13-y*2)+Math.cos(u*2+y*4)>1.44;
        const j=4*(x+w*y);
        for(let k=0;k<3;k++)
          pixels[j+k]=Math.min(255,horizon[k]*(1-t)+high[k]*t+(cloud && y>34 ? (day?-22:13):0));
        pixels[j+3]=255;
      }
    }
    map.needsUpdate=true;
  };
}
