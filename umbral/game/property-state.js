// Damage is logical first; renderers only reflect it. A repair reclaims one
// broken board, never creates a second one from an intact door.
export function createPropertyState(){return {doorDamaged:false,repairs:0,marks:0};}
export function breakDoor(state){
 if(!state.barricade)return false;
 state.barricade=false;state.barricadeBroken=true;state.propertyState.doorDamaged=true;
 return true;
}
export function repairDoor(state){
 if(!state.propertyState.doorDamaged)return false;
 state.propertyState.doorDamaged=false;state.propertyState.repairs++;
 state.boards++;return true;
}
export function registerMark(state){state.propertyState.marks=Math.min(32,state.propertyState.marks+1);}
