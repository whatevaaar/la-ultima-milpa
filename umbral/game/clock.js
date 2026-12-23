// One clock for exploration, labor and afternoon encounters. Paused frames
// never advance it. "Light" is remaining daylight in fractional game hours.
export const DAYLIGHT=6;
export const DAY_SECONDS=150;
export const WORK_SECONDS=Object.freeze({pick:1.5,eat:0,give:.6,plant:3,waterCrop:2,harvestCrop:2,draw:3,hide:1.5,alarm:3,bar:3,repair:4});
export function startDay(fatigue){return Math.max(0,DAYLIGHT-fatigue);}
export function advanceClock(state,dt,resting=false){
  if(state.phase!=="day" && !(state.phase==="raid"&&state.raidDaylight))return 0;
  const elapsed=Math.min(state.light,Math.max(0,dt)*(resting?DAYLIGHT/4:DAYLIGHT/DAY_SECONDS));
  state.light=Math.max(0,state.light-elapsed);
  return elapsed;
}
export function daylightLabel(light){
  return light>=5?"Mañana":light>=3?"Mediodía":light>0?"Tarde":"Crepúsculo";
}
export function clockLabel(light){
  const minutes=Math.max(0,Math.round((Math.min(DAYLIGHT,light))*60));
  const h=Math.floor(minutes/60);
  return h+" h "+String(minutes%60).padStart(2,"0")+" min";
}
export function startWork(state,action){
  const duration=WORK_SECONDS[action]??0;
  if(!duration||state.work)return false;
  state.work={action,remaining:duration};
  return true;
}
export function tickWork(state,dt){
  if(!state.work)return "";
  state.work.remaining-=Math.max(0,dt);
  if(state.work.remaining>0)return "";
  const action=state.work.action;
  state.work=null;
  return action;
}
