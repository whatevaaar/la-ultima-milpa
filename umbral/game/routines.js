// Civilians make their own choice to withdraw rather than orbit the player.
export function routineGoal(person,day,origin){
 if(!person.alive)return null;
 if(person.fear>=2 && day>0)return [-4.65,-4.7];
 return origin;
}
export function advanceRoutine(position,goal,dt){
 if(!goal)return;
 const dx=goal[0]-position.x,dz=goal[1]-position.z,distance=Math.hypot(dx,dz);
 if(distance<.02)return;
 const stride=Math.min(distance,dt*.65);
 position.x+=dx/distance*stride;position.z+=dz/distance*stride;
}
