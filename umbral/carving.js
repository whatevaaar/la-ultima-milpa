import * as M from "three/webgpu";

// Cross sections are in metres. Bake all the facets of a moving part into one draw.
export function carving(parent, name, material, build) {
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

