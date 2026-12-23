import * as M from "three/webgpu";

// Cross sections are in metres. Bake all the facets of a moving part into one draw.
function carving(parent, name, material, build) {
  const vertices = [], colors = [];
  function triangle(a,b,c,color,light) {
    vertices.push(...a,...b,...c);
    const tint=new M.Color(color).multiplyScalar(light);
    for(let i=0;i<3;i++) colors.push(tint.r,tint.g,tint.b);
  }
  function loft(color, rows, count=12, pleat=0, drop=0) {
    let last;
    for(const [y,w,d,z=0,x=0] of rows) {
      const row=[];
      for(let j=0;j<count;j++){
        const angle=j*Math.PI*2/count, r=1+(j%2 ? pleat : 0);
        row.push([x+w*r*Math.sin(angle),y-drop*Math.max(0,Math.cos(angle)),z+d*r*Math.cos(angle)]);
      }
      if(last)for(let j=0;j<count;j++){
        const k=(j+1)%count, shade=1-(j%3)*.064;
        triangle(last[j],last[k],row[j],color,shade);
        triangle(last[k],row[k],row[j],color,shade);
      }
      last=row;
    }
  }
  function bead(color,x,y,z,w,h,d){
    loft(color,[-1,-.67,0,.67,1].map(t=>{
      const r=Math.sqrt(1-t*t);
      return [y+h*t,w*r,d*r,z,x];
    }),10);
  }
  function stroke(color,a,b,r,end=r){
    const axis=new M.Vector3(...b).sub(new M.Vector3(...a)).normalize();
    const u=new M.Vector3(0,0,1).cross(axis);
    if(u.lengthSq()<.001)u.set(1,0,0);
    u.normalize();
    const v=axis.clone().cross(u);
    const ring=(p,size)=>[0,1,2,3,4,5].map(i=>new M.Vector3(...p)
      .addScaledVector(u,size*Math.cos(i*Math.PI/3))
      .addScaledVector(v,size*Math.sin(i*Math.PI/3)).toArray());
    const start=ring(a,r), finish=ring(b,end);
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      triangle(start[i],start[j],finish[i],color,1);
      triangle(start[j],finish[j],finish[i],color,1);
      triangle(finish[0],finish[i],finish[j],color,1);
    }
  }
  build({loft,bead,stroke});
  const geo=new M.BufferGeometry();
  geo.setAttribute("position",new M.Float32BufferAttribute(vertices,3));
  geo.setAttribute("color",new M.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new M.Mesh(geo,material);
  mesh.name=name;
  parent.add(mesh);
  return mesh;
}

export function makeJacinta(world){
  const root=new M.Group();
  root.name="Jacinta";
  world.add(root);
  const material=new M.MeshLambertMaterial({vertexColors:true,side:M.DoubleSide});
  // A small warm fill keeps the features legible under the eaves.
  material.emissive.setHex(0x170d09);
  const ink=0x241718, skin=0xb56540, fold=0x77321e, grey=0x675955;
  const wine=0x781e1a, rust=0xb53821, thread=0xe79a58;
  const part=(parent,name,build)=>carving(parent,name,material,build);
  part(root,"Enaguas",({loft,bead,stroke})=>{
    loft(0x674336,[[.115,.286,.217],[.42,.25,.19],[.82,.195,.155],[.99,.15,.12]],40,.085);
    for(const y of [.138,.158,.205]){
      const r=.306-y*.12;
      loft(y===.158 ? ink : 0xc59661,[[y,r,r*.766],[y+.012,r,r*.766]],40,.085);
    }
    for(const s of [-1,1]){
      const x=s*.11,z=.04+s*.04;
      bead(ink,x,.026,z,.069,.027,.14);
      bead(skin,x,.057,z,.062,.043,.124);
      stroke(skin,[x,.052,z-.05],[x,.22,z-.05],.044,.055);
      stroke(ink,[x-.059,.07,z+.03],[x+.059,.07,z+.06],.013);
    }
  });
  const torso=part(root,"Rebozo",({loft,stroke})=>{
    loft(wine,[[-.04,.18,.145],[.07,.197,.157],[.28,.26,.173],[.4,.24,.142],[.465,.108,.094]],24,.03);
    loft(rust,[[.175,.266,.191],[.29,.29,.204],[.395,.254,.174],[.456,.165,.126],[.48,.085,.088]],28,.034,.102);
    for(let i=0;i<5;i++){
      const y=.184+i*.018;
      loft([ink,thread,wine,thread,fold][i],[[y,.273+i*.004,.198+i*.002],[y+.009,.275+i*.004,.199+i*.002]],28,.034,.102);
    }
    for(let k=0;k<7;k++){
      const y=.32+k*.014;
      loft(k%3?0x942416:0xdd5a2b,[[y,.284-k*.008,.203-k*.004],
        [y+.005,.283-k*.008,.204-k*.004]],28,.034,.102);
    }
    for(let j=0;j<42;j++){
      const a=j*Math.PI/21,x=Math.sin(a)*.27,z=Math.cos(a)*.195;
      const y=.18-Math.max(z,0)*.52;
      stroke(j%3?wine:rust,[x,y,z],[x*1.05,y-.095-.025*Math.sin(j*13),z*1.08],.006,.002);
    }
    loft(skin,[[.405,.076,.074],[.57,.068,.073,.028]]);
  });
  torso.position.y=.88;
  const head=part(torso,"Rostro",({bead,loft,stroke})=>{
    loft(skin,[[-.125,.03,.04,.055],[-.104,.065,.077,.034],[-.06,.091,.1,.013],[-.012,.111,.118],[.026,.106,.112],[.078,.109,.113],[.13,.081,.084],[.143,0,0]],16);
    loft(skin,[[-.05,.024,.019,.117],[-.036,.019,.03,.123],[.034,.011,.011,.109]],8);
    bead(0x372e2e,0,.067,-.037,.126,.123,.132);
    loft(0x382f31,[[.08,.113,.122],[.127,.101,.11,-.008],[.166,.067,.077,-.019],[.179,0,0,-.023]],16);
    bead(grey,0,.014,-.16,.083,.076,.079);
    for(const s of [-1,1]){
      bead(skin,s*.106,-.019,-.006,.019,.035,.021);
      bead(thread,s*.115,-.058,.001,.008,.014,.009);
      stroke(ink,[s*.017,.028,.113],[s*.076,.033,.081],.009,.005);
      stroke(fold,[s*.018,.006,.112],[s*.072,.009,.084],.008,.009);
      stroke(0xe7bb88,[s*.023,.005,.115],[s*.065,.006,.093],.004,.005);
      bead(ink,s*.04,.006,.109,.007,.007,.006);
      stroke(fold,[s*.032,-.011,.117],[s*.07,-.009,.092],.002);
      stroke(fold,[s*.025,-.043,.112],[s*.045,-.083,.092],.0025,.001);
      stroke(ink,[0,-.073,.115],[s*.029,-.076,.103],.0038,.002);
      for(let i=0;i<10;i++){
        const color=[grey,0x463b38,0x998981,0x332c2b,0xb6a694][i%5];
        const join=[s*(.097+i*.002),.063+i*.006,.075-i*.011];
        stroke(color,[s*.003,.097+i*.008,.116-i*.012],join,.008);
        stroke(color,join,[s*.067,.02,-.15],.009,.006);
      }
    }
  });
  head.position.set(0,.615,.078);
  const hands=part(torso,"Manos",({bead,stroke})=>{
    for(const s of [-1,1]){
      stroke(wine,[s*.229,.016,0],[s*.204,-.124,.069],.063,.052);
      stroke(0xdca36c,[s*.204,-.124,.069],[s*.12,-.117,.212],.052,.042);
      stroke(skin,[s*.12,-.117,.212],[s*.07,-.112,.267],.036,.032);
      bead(skin,s*.064,-.11,.269,.044,.029,.056);
      for(let j=0;j<4;j++){
        const x=s*(.027+.018*j);
        stroke(skin,[x,-.109,.28],[x,-.094,.34-.005*j],.01,.008);
      }
      stroke(skin,[s*.069,-.098,.25],[s*.029,-.061,.282],.016,.011);
    }
  });
  hands.position.set(0,.2,.068);
  const ear=part(hands,"Mazorca recibida",({bead,stroke})=>{
    for(let i=0;i<15;i++)for(let j=0;j<8;j++){
      const a=j*Math.PI/4,r=.03-i*.0008;
      bead(j%2?0xffb633:0xec8c1d,(i-7)*.015,r*Math.sin(a),r*Math.cos(a),.009,.012,.012);
    }
    stroke(0xbd943c,[-.14,0,0],[.08,-.024,.017],.024,.006);
  });
  ear.position.set(0,-.06,.299);
  ear.visible=false;
  const jug=part(hands,"Jarro",({loft,stroke})=>{
    loft(0xb85732,[[-.068,.055,.055],[-.024,.085,.085],[.035,.081,.081],[.082,.06,.06],[.096,.07,.07]]);
    loft(ink,[[.096,.07,.07],[.096,.052,.052],[.026,.05,.05],[.025,0,0]]);
    for(const y of [.018,.036])loft(thread,[[y,.085,.085],[y+.006,.085,.085]]);
    for(let i=0;i<8;i++){
      const at=t=>[.065+.057*Math.sin(t),.017+.049*Math.cos(t),0];
      stroke(fold,at(i*Math.PI/8),at((i+1)*Math.PI/8),.009);
    }
  });
  jug.position.set(0,-.015,.298);
  const water=part(jug,"Agua del jarro",({loft})=>{
    loft(0x719fa9,[[.079,.05,.05],[.08,0,0]]);
  });
  let received=-Infinity,night=false,owned=false,filled=false;
  const direction=()=>night?0:1.21;
  root.rotation.y=direction();
  return {
    root,
    show(day,caller,answered,time){
      root.visible=day||caller;
      night=caller;
      root.position.set(day?-2.8:.32,0,day?-2.5:-1.35);
      jug.visible=caller;
      filled=caller && answered;
      water.visible=filled;
      if(filled)received=time;
      if(!day){
        owned=false;
        ear.visible=false;
        root.rotation.y=direction();
      }
    },
    give(time){ received=time; owned=true; },
    update(time,dt,pos){
      if(!root.visible)return;
      const dx=pos.x-root.position.x,dz=pos.z-root.position.z;
      const age=owned||filled?time-received:Infinity;
      ear.visible=age>=.35 && owned;
      const reach=Math.sin(Math.PI*M.MathUtils.clamp(age/1.2,0,1));
      const target=Math.atan2(dx,dz)-direction();
      const turn=Math.atan2(Math.sin(target),Math.cos(target));
      const near=Math.hypot(dx,dz)<3.6;
      const gaze=filled && age>1.5 ? -1.45 : near||night ? M.MathUtils.clamp(turn,-1.6,1.6) : .55*Math.sin(time*.67);
      root.rotation.y=M.MathUtils.damp(root.rotation.y,direction()+gaze*.35,2.6,dt);
      torso.rotation.y=M.MathUtils.damp(torso.rotation.y,gaze*.37,4,dt);
      torso.rotation.x=.049+.014*Math.sin(time*2.5)+.108*reach;
      head.rotation.y=M.MathUtils.damp(head.rotation.y,gaze*.28,6,dt);
      head.rotation.x=.025+.3*reach+(near?Math.max(-.14,(1.48-pos.y)*.52):.078);
      const lift=owned||filled ? -.72+.66*reach : near?-.24:-.45;
      hands.rotation.x=M.MathUtils.damp(hands.rotation.x,lift,13,dt);
      jug.rotation.x=-hands.rotation.x-torso.rotation.x;
      hands.position.z=.068+.058*reach;
    }
  };
}
