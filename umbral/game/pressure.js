// Pressure depends on work done and the seed, never idle time at dawn.
export function pressureTick(s,dt,seed,atGate){
 if(s.phase!=="day"||s.encounters.length>=s.day||s.light>3)return "";
 const p=s.pressure;
 p.elapsed+=Math.max(0,dt);
 const warning=9+(seed%5);
 if(!p.warned&&p.elapsed>=warning){p.warned=true;return "warning";}
 if(p.warned&&(atGate||p.elapsed>=warning+8))return "arrive";
 return "";
}
export function createPressure(){return {elapsed:0,warned:false};}
