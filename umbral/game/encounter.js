// An encounter is a negotiation with a changing intent, not just an AI timer.
export function createEncounter(grace=7) {
  return {called:false,fired:false,threatened:false,quiet:0,grace:0,maxGrace:grace,
    intent:"approach",questioned:false,lowered:false,mercy:false};
}
export function conversation(raid, actors, dt, warned, detected, player) {
  if (!raid.called && actors.some(a=>!a.dead &&
    ((a.z>=-3.9 && a.z<0 && Math.abs(a.x)<2) ||
     (player && Math.hypot(a.x-player.x,a.z-player.z)<2.5)))) {
    raid.called=true;
    raid.grace=warned?12:raid.maxGrace??7;
  }
  if(raid.called)raid.grace=Math.max(0,raid.grace-dt);
  const hostile=raid.fired||raid.threatened||(raid.called&&raid.grace===0);
  raid.quiet=detected||!hostile?0:raid.quiet+dt;
  raid.intent=hostile?"hostile":raid.called?(raid.questioned?"suspicious":"talk"):"approach";
  return {hostile,canTrade:raid.called&&!hostile&&raid.grace>0,hidden:raid.quiet>17};
}
export function intervene(raid, action, {near,drawn,wounded,alone}) {
  if(!near||!raid.called)return "";
  if(action==="ask"&&!raid.questioned&&!raid.fired&&!raid.threatened&&raid.grace>0){
    raid.questioned=true;
    raid.grace+=3;
    return "ask";
  }
  if(action==="lower"&&!drawn&&!raid.lowered&&!raid.fired&&(raid.grace>0||raid.threatened)){
    raid.lowered=true;raid.threatened=false;
    raid.grace=Math.max(raid.grace,2)+4;
    return "lower";
  }
  // Wounded, isolated visitors can leave; no food or ammo is created.
  if(action==="mercy"&&!drawn&&wounded&&alone&&!raid.mercy){
    raid.mercy=true;
    raid.intent="withdraw";
    return "mercy";
  }
  return "";
}
export function encounterLine(raid,day) {
  if(raid.questioned)return ["Mi hermana no sabe que vine. No me hagas volver sin nada.",
    "No me mandaron a pedir favores.","No soy yo el que pone la cuenta."][day-1];
  if(raid.lowered)return "Así está mejor. Hablemos.";
  return "";
}
