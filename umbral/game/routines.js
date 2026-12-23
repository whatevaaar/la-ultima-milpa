// Civilians make their own choice to withdraw rather than orbit the player.
export function routineGoal(person,day,origin,context={}){
 if(!person.alive)return null;
 if(person.fear>=2 && day>0)return [-4.65,-4.7];
 if(context.grieving)return context.talked?[-4.7,-3.4]:[-3.65,-2.5];
 if(context.time>8 && context.gifted)return [-4.6,-3.4];
 if(context.time>10 && context.light<=2)return [-1.6,-5.6];
 return origin;
}
export function advanceRoutine(position,goal,dt,clear=()=>true){
 if(!goal)return;
 const dx=goal[0]-position.x,dz=goal[1]-position.z,distance=Math.hypot(dx,dz);
 if(distance<.02)return;
 const stride=Math.min(distance,dt*.65);
 const x=position.x+dx/distance*stride,z=position.z+dz/distance*stride;
 if(clear([position.x,position.z],[x,z])){position.x=x;position.z=z;}
}
