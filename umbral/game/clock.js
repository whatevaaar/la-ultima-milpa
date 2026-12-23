// The day advances only through meaningful commitments, never wall-clock time.
export const DAYLIGHT=6;
export function daylightCost(hours, action){return hours[action]??0;}
export function startDay(fatigue){return Math.max(0,DAYLIGHT-fatigue);}
export function spendDaylight(state,cost){
  if(cost<0||state.light<cost)return false;
  state.light-=cost;
  return true;
}
export function daylightLabel(light){
  return light>=5?"Mañana":light>=3?"Mediodía":light>=1?"Tarde":"Crepúsculo";
}
