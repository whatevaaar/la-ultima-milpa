import * as M from "three/webgpu";
import { carving } from "./carving.js";

export function makeHands(hand,loading){
  const mat=new M.MeshLambertMaterial({vertexColors:true,side:M.DoubleSide});
  const skin=0xc57a50, nail=0xe6a579, crease=0x8a4935, cloth=0xd9bd8b;
  function digit({stroke,bead},base,middle,tip,r){
    stroke(skin,base,middle,r,r*.91);
    bead(skin,...middle,r,r,r);
    stroke(skin,middle,tip,r*.92,r*.82);
    bead(skin,...tip,r*.84,r*.84,r*.84);
    bead(nail,tip[0],tip[1]+r*.67,tip[2],r*.55,r*.18,r*.54);
  }
  function sleeve({stroke},wrist,end){
    const point=t=>wrist.map((x,i)=>x+t*(end[i]-x));
    stroke(skin,wrist,point(.52),.041,.056);
    stroke(cloth,point(.42),end,.063,.084);
    for(const [t,color] of [[.42,cloth],[.46,0x906045],[.52,cloth]])stroke(color,point(t),point(t+.024),.066);
  }
  carving(hand,"Derecha",mat,parts=>{
    sleeve(parts,[.044,-.107,.101],[.097,-.26,.293]);
    parts.bead(skin,.034,-.091,.055,.039,.059,.066);
    for(let i=0;i<3;i++){
      const y=-.079-i*.022;
      digit(parts,[.048,y,.038],[.027,y,-.009],[-.029,y,.002+i*.005],.013-i*.0008);
      parts.stroke(crease,[.037,y-.01,.001],[.027,y-.01,-.012],.0015);
    }
    digit(parts,[.031,-.086,.089],[-.023,-.065,.084],[-.043,-.041,.035],.016);
  });
  const index=carving(hand,"Índice",mat,parts=>{
    digit(parts,[0,0,0],[-.017,.008,-.052],[-.049,.003,-.033],.012);
  });
  index.position.set(.047,-.055,.038);
  carving(loading,"Izquierda",mat,parts=>{
    sleeve(parts,[-.089,-.063,.069],[-.219,-.204,.146]);
    parts.bead(skin,-.061,-.044,.038,.049,.04,.047);
    for(let i=0;i<3;i++)digit(parts,[-.074,-.037-i*.012,.009],
      [-.036,-.047-i*.013,-.01],[-.02,-.034-i*.012,.012],.011);
  });
  const pinch=carving(loading,"Pinza",mat,parts=>{
    digit(parts,[-.048,-.046,.06],[-.019,-.02,.046],[.001,-.017,.011],.014);
    digit(parts,[-.072,-.016,.021],[-.04,.021,.012],[-.008,.014,.004],.011);
  });
  return (kick,gesture)=>{
    index.rotation.y=.16-Math.min(.62,kick*3);
    pinch.rotation.x=gesture.roundVisible?0:-.48;
  };
}

// The same hand carries the last visible ear until it is used or given away.
export function carryMaize(camera){
  const mat=new M.MeshLambertMaterial({vertexColors:true,side:M.DoubleSide});
  const palm=carving(camera,"Mano de trabajo",mat,({stroke,bead})=>{
    const skin=0xb66a45;
    stroke(0xc4a378,[.126,-.14,.246],[.055,-.056,.08],.069,.057);
    stroke(skin,[.055,-.057,.082],[0,-.015,.012],.043,.039);
    bead(skin,.008,-.019,.009,.058,.034,.051);
    for(let i=0;i<4;i++){
      const x=.027-i*.021;
      stroke(skin,[x,-.025,-.01],[x,-.006,-.047],.012);
      stroke(skin,[x,-.006,-.047],[x,.031,-.042],.011);
    }
    stroke(skin,[.039,-.012,.035],[.001,.028,.055],.016);
    for(let i=0;i<16;i++)for(let k=0;k<9;k++){
      const r=.023+i*.00068, angle=k*Math.PI*2/9;
      bead((k+i)%4?0xffb02b:0xe58919,(i-8)*.015,.03+r*Math.sin(angle),r*Math.cos(angle),.009,.012,.013);
    }
    stroke(0xb0893e,[.151,.027,0],[.064,.027,0],.017,.032);
  });
  palm.visible=false;
  let lift=0;
  return (state,dt,effort,time,offer)=>{
    const full=state.phase==="day" && state.grain>0;
    lift=M.MathUtils.damp(lift,full?1:0,10,dt);
    palm.visible=state.phase==="day" && lift>.03;
    palm.position.set(.226-.059*offer,-.157-.3*(1-lift)+.028*offer+.007*effort*Math.sin(time*9),-.351-.13*offer);
    palm.rotation.set(.06,-.35,-.46+.15*offer);
  };
}
