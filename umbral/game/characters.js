export const characterIds=["jacinta","tomas","luz","hermano"];
export const dayCharacter=day=>characterIds[day-1];
export function createCharacters(){
 return Object.fromEntries(characterIds.map(id=>[id,{id,alive:true,trust:0,fear:0,resentment:0,belief:"unknown",memories:[]}]));
}
export function rememberCharacter(state,id,event){
 const p=state.people[id];p.memories.push({day:state.day,event});
 state.events.push({day:state.day,person:id,event});
}
export function giveFavor(state,id){
 const p=state.people[id];if(!p.alive)return;
 p.trust++;rememberCharacter(state,id,"help");
}
export function harmCharacter(state,id){
 const p=state.people[id];if(!p.alive)return false;
 p.alive=false;p.fear=3;p.resentment=3;
 rememberCharacter(state,id,"violence");
 for(const other of characterIds.filter(x=>x!==id && state.people[x].alive)){
   state.people[other].fear+=2;state.people[other].resentment++;
   rememberCharacter(state,other,"heard-violence");
 }
 return true;
}
// The fact is separate from Jacinta's belief. Only a confession or testimony
// can make her know; refusing to answer does not automatically reveal truth.
export function kinOutcome(state,outcome){
 state.kinOutcome=outcome;
 if(outcome==="dead")state.people.hermano.alive=false;
 rememberCharacter(state,"hermano",outcome);
}
export function needsKinAnswer(state){
 return state.phase==="night" && state.night==="water" && state.people.jacinta.alive &&
  ["dead","wounded"].includes(state.kinOutcome) && !state.kinAnswer;
}
export function answerKin(state,answer){
 if(!needsKinAnswer(state)||!["truth","lie","silence"].includes(answer))return false;
 const p=state.people.jacinta;state.kinAnswer=answer;
 p.belief=answer==="truth"?state.kinOutcome:answer==="lie"?"left":"suspects";
 p.resentment+=answer==="truth"?2:1;p.trust-=answer==="truth"?0:1;
 rememberCharacter(state,"jacinta",answer);
 state.reply=answer==="truth"?(state.kinOutcome==="dead"?"¿Tú? ¿Y dónde lo dejaste?":"¿Lo heriste? Voy a buscarlo.") :
  answer==="lie"?"Si lo ves, dile que lo estoy buscando.":"Entonces no tenemos nada que hablar.";
 return true;
}
export function shareTestimony(state){
 const j=state.people.jacinta;
 if(!j.alive||!["lie","silence"].includes(state.kinAnswer)||!["dead","wounded"].includes(state.kinOutcome)||j.memories.some(m=>m.event==="testimony"))return false;
 if(state.kinOutcome==="dead"&&!state.people.tomas.alive)return false;
 j.belief=state.kinOutcome;j.resentment+=2;j.trust-=2;
 rememberCharacter(state,"jacinta","testimony");
 return true;
}
export function advancePeople(state){
 if(state.day===3)shareTestimony(state);
}
export function kinRevisit(state){
 const j=state.people.jacinta;
 return j.alive && state.day===3 && (state.kinAnswer==="truth" || j.memories.some(m=>m.event==="testimony"));
}
export function kinRevisitLine(state){
 if(state.people.jacinta.memories.some(m=>m.event==="apology"))return "Eso no me lo devuelve. Déjame sola.";
 if(state.kinAnswer==="truth")return "No he dormido. No quiero que te acerques a mi casa.";
 return state.kinOutcome==="dead"?"Tomás vio dónde quedó mi hermano. No vuelvas a decirme que no sabes.":"Mi hermano volvió herido. Me dijo lo que hiciste.";
}

export function threatenCharacter(state,id){
 const p=state.people[id];
 if(!p.alive||p.memories.some(m=>m.day===state.day&&m.event==="threat"))return false;
 p.fear+=2;p.resentment++;p.trust--;
 rememberCharacter(state,id,"threat");return true;
}
export function apologize(state){
 if(!kinRevisit(state)||state.people.jacinta.memories.some(m=>m.event==="apology"))return false;
 rememberCharacter(state,"jacinta","apology");return true;
}
