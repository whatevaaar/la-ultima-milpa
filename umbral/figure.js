import * as M from "three/webgpu";
import { carving } from "./carving.js";

const ink=0x241921, brass=0xdca352, leather=0x643824, cream=0xe2bc83;
const profiles={
  Tomas:[0x36606b,0x453735,0xb86842,0xd9a557,1.01],
  Luz:[0x537360,0x364154,0xc07949,0,0.94],
  Hermano:[0x80624b,0x4c3931,0xb76843,0xc19b67,.98],
  Cobrador:[0x394b43,0x3b3931,0x9a533c,0x4f392c,1.06],
  Vigía:[0x76665a,0x433c37,0xc47a55,0x735339,1.01],
  Camino:[0x422f38,0x302830,0xb56540,0x382129,1.03],
  Acequia:[0x866240,0x43372b,0x955333,0x77502e,.98],
};
export function figure(world,name){
  const [shirt,pants,skin,hat,size]=profiles[name];
  const luz=name==="Luz", tomas=name==="Tomas", armed=!luz&&!tomas;
  const body=new M.Group();
  body.name=name;
  world.add(body);
  body.scale.setScalar(size);
  const mat=new M.MeshLambertMaterial({vertexColors:true,side:M.DoubleSide});
  mat.emissive.setHex(0x130b09);
  function part(parent,label,x,y,z,build){
    const mesh=carving(parent,label,mat,build);
    mesh.position.set(x,y,z);
    return mesh;
  }
  const torso=part(body,"Pecho",0,.89,0,({loft,stroke,bead})=>{
    loft(shirt,[[-.11,.177,.126],[.07,.167,.127],[.24,.19,.146],[.415,.226,.13],[.485,.183,.103],[.51,.075,.084]],16,.035);
    loft(leather,[[0,.179,.142],[.071,.177,.143]]);
    bead(brass,0,.035,.144,.042,.03,.009);
    loft(skin,[[.455,.074,.077],[.605,.069,.066,.022]]);
    const scarf=luz?0xd09b49:tomas?0xe4c79b:0xac3221;
    loft(scarf,[[.441,.184,.176],[.481,.142,.163],[.52,.098,.107]],16,.04,.064);
    for(let i=0;i<5;i++)bead(cream,0,.105+i*.057,.145,.008,.008,.007);
    if(armed||luz){
      stroke(leather,[-.171,.47,.089],[.165,.035,.143],.045);
      if(luz)bead(0x9c5433,.165,.012,.147,.117,.109,.057);
      else for(let i=0;i<10;i++){
        const x=-.12+.027*i,y=.397-i*.035;
        stroke(brass,[x-.022,y-.017,.166],[x+.023,y+.018,.166],.012);
      }
    }
    if(tomas)for(const s of [-1,1])
      stroke(0x382e25,[s*.124,.054,.112],[s*.152,.452,.113],.022);
  });
  const head=part(torso,"Cabeza",0,.635,.036,({loft,bead,stroke})=>{
    loft(skin,[[-.127,.035,.04,.048],[-.11,.075,.074,.029],[-.022,.109,.116],[.076,.107,.107],[.13,.081,.071],[.15,0,0]],16);
    loft(skin,[[-.048,.02,.02,.116],[-.034,.021,.025,.126],[.036,.012,.011,.108]],8);
    const hair=tomas?0x615047:ink;
    bead(hair,0,.064,-.036,.122,.115,.113);
    for(const s of [-1,1]){
      bead(skin,s*.105,-.015,0,.017,.03,.018);
      stroke(ink,[s*.015,.02,.113],[s*.078,.031,.08],.009,.005);
      stroke(cream,[s*.023,.003,.111],[s*.064,.005,.094],.005);
      bead(ink,s*.041,.005,.108,.006,.007,.005);
      stroke(ink,[0,-.079,.113],[s*.033,-.079,.1],.003);
      if(!luz&&name!=="Acequia")stroke(hair,[0,-.055,.121],[s*.057,-.078,.091],.014,.006);
      if(luz)bead(brass,s*.113,-.052,.013,.009,.02,.01);
    }
    if(luz){
      loft(ink,[[.077,.114,.118],[.149,.085,.09],[.18,0,0]]);
      for(let i=0;i<12;i++)bead(ink,-.144+.012*(i%2),.046-i*.039,Math.min(.156,i*.03),.034,.046,.029);
      bead(0xb02f20,-.132,-.38,.16,.054,.025,.025);
    }else{
      const r=tomas?.356:name==="Camino"?.31:name==="Hermano"?.33:.235;
      loft(hat,[[.103,.12,.13],[.112,r,r*.88],[.126,r,r*.88],[.13,.159,.154],[.22,.122,.129],[.25,.083,.08],[.229,0,0]],24);
      loft(ink,[[.136,.162,.157],[.17,.151,.146]],24);
    }
  });
  if(luz)part(body,"Falda",0,0,0,({loft})=>{
    loft(pants,[[.125,.268,.217],[.6,.215,.173],[.91,.174,.135]],32,.072);
    for(const y of [.161,.18,.223])loft(cream,[[y,.286,.232],[y+.01,.286,.232]],32,.03);
  });
  const limbs=[-1,1].map(s=>{
    const hip=part(body,"Cadera",s*.094,.851,0,({stroke})=>{
      stroke(pants,[0,.042,0],[0,-.392,0],.094,.078);
    });
    const knee=part(hip,"Rodilla",0,-.384,0,({bead,stroke})=>{
      bead(pants,0,0,0,.08,.079,.081);
      stroke(pants,[0,0,0],[0,-.31,0],.079,.069);
      stroke(leather,[0,-.24,0],[0,-.413,0],.072,.057);
      bead(ink,0,-.409,.046,.071,.057,.135);
    });
    const arm=part(torso,"Hombro",s*.214,.399,0,({stroke,bead})=>{
      bead(shirt,0,0,0,.082,.081,.083);
      stroke(shirt,[0,0,0],[s*.032,-.284,0],.079,.06);
    });
    const elbow=part(arm,"Codo",s*.032,-.277,0,({stroke,bead})=>{
      bead(shirt,0,0,0,.065,.067,.067);
      stroke(shirt,[0,0,0],[0,-.168,0],.063,.053);
      stroke(cream,[0,-.135,0],[0,-.18,0],.057);
      stroke(skin,[0,-.175,0],[0,-.268,0],.046,.031);
      bead(skin,0,-.292,0,.039,.06,.047);
      for(let i=0;i<4;i++)stroke(skin,[s*.021,-.274-i*.016,.03],[-s*.025,-.274-i*.016,.034],.009);
    });
    return {s,hip,knee,arm,elbow};
  });
  const weapon=armed?part(limbs[0].elbow,"Pistola",0,-.292,0,({stroke,bead})=>{
    stroke(leather,[0,.046,.017],[0,-.039,-.018],.024);
    stroke(ink,[0,-.205,.048],[0,.04,.048],.018);
    bead(0x57504c,0,-.03,.046,.03,.048,.031);
  }):null;
  const gift=armed?null:part(limbs[0].elbow,"Maíz",0,-.3,.047,({bead})=>{
    for(let i=0;i<13;i++)bead(0xffb030,i*.016,-.005,0,.013,.035-i*.001,.036-i*.001);
  });
  if(gift)gift.visible=false;
  return {body,torso,head,limbs,weapon,gift,stride:0,aim:0,collapse:0,clock:0,pace:0};
}

const damp=M.MathUtils.damp;
export function pose(a,dt,distance){
  const {body,torso,head,limbs}=a;
  a.clock+=dt;
  if(a.dead){
    a.collapse=Math.min(1,a.collapse+dt*1.85);
    const p=a.collapse;
    const buckle=Math.sin(Math.PI*p);
    const side=a.fallSide ?? 1;
    const settle=M.MathUtils.smoothstep(p,.12,1);
    body.rotation.order="YXZ";
    body.rotation.x=-1.55*settle;
    body.rotation.z=side*.195*settle;
    body.position.y=.172*settle-.104*buckle;
    torso.rotation.x=.36*buckle;
    torso.rotation.y=side*(.29*buckle+.08*settle);
    head.rotation.y=-side*.64*settle;
    head.rotation.x=.23*buckle;
    for(const {arm,elbow,knee,s,hip} of limbs){
      const bent=s===side;
      const fold=(bent?1.05:.58)*buckle+(bent?.42:.09)*settle;
      hip.rotation.x=-fold*.5;
      knee.rotation.x=fold;
      hip.rotation.z=s*(bent?.18:.04)*settle;
      arm.rotation.z=s*(bent?.16:.69)*settle;
      arm.rotation.x=damp(arm.rotation.x,bent?-.31*buckle:.12*buckle,12,dt);
      elbow.rotation.x=damp(elbow.rotation.x,bent?-.82*buckle-.33*settle:-.12*settle,12,dt);
    }
    return;
  }
  a.stride+=distance*5.1;
  a.pace=damp(a.pace,distance>.0001?1:0,12,dt);
  a.aim=damp(a.aim,a.cue.active?1:0,7,dt);
  const sway=Math.sin(a.stride)*a.pace;
  const recoil=Math.max(0,(a.cooldown-1.73)/.27);
  body.position.set(a.x,Math.abs(sway)*.033,a.z);
  body.rotation.y=a.yaw;
  torso.rotation.y=.097*sway+.21*a.aim;
  torso.rotation.x=.035+.1*a.pace+.014*Math.sin(a.clock*2.6)-.12*recoil;
  head.rotation.y=-torso.rotation.y+(a.inspect>0?.34*Math.sin(a.clock*4):0);
  head.rotation.x=-torso.rotation.x+.103*a.aim;
  for(const {hip,knee,arm,elbow,s} of limbs){
    const bend=Math.max(0,s*Math.cos(a.stride))*a.pace*.57;
    hip.rotation.x=s*sway*.45-bend*.47;
    knee.rotation.x=.07+bend;
    arm.rotation.x=-s*sway*.36*(1-a.aim)-(s<0?1.49:.89)*a.aim-.33*recoil;
    arm.rotation.z=-s*.22*a.aim;
    arm.rotation.y=-.19*a.aim;
    elbow.rotation.x=-.29+(s<0?.14:-.42)*a.aim;
  }
}

export function greet(a,dt,pos,received){
  const {body,head,torso,limbs,gift}=a;
  a.clock+=dt;
  const target=Math.atan2(pos.x-body.position.x,pos.z-body.position.z);
  const delta=target-body.rotation.y;
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  body.rotation.y+=turn*(1-Math.exp(-dt*3));
  head.rotation.y=M.MathUtils.clamp(turn,-.64,.64);
  a.aim=damp(a.aim,received?1:0,4,dt);
  const nod=Math.sin(a.aim*Math.PI);
  torso.rotation.x=.045+.012*Math.sin(2.7*a.clock)+.095*nod;
  head.rotation.x=.25*nod+.05*Math.sin(a.clock*1.5);
  gift.visible=received;
  for(const {s,arm,elbow} of limbs){
    arm.rotation.x=-.12-.46*nod-.2*a.aim;
    elbow.rotation.x=-.34-.84*a.aim;
    elbow.rotation.z=-s*.49*a.aim;
    const free=1-a.aim;
    const pause=.5+.5*Math.sin(a.clock*1.65);
    if(body.name==="Luz" && s===1){
      elbow.rotation.x-=free*1.32;
      elbow.rotation.z-=free*.39;
      arm.rotation.x+=free*(.26+.06*pause);
    }else if(body.name==="Tomas" && s===-1){
      arm.rotation.x-=.25*free*pause;
      elbow.rotation.x-=free*(.54+.44*pause);
      elbow.rotation.z+=free*.46;
    }else arm.rotation.x+=.08*free*Math.sin(a.clock*1.7);
    torso.rotation.z=.024*Math.sin(a.clock*1.57);
  }
}
