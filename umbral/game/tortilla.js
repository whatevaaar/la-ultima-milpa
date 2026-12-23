import { eatMeal } from "./survival.js";
// Both faces cook independently. Same timing under every seed; pause stops the clock.
export const COOK_MIN=1.4, COOK_MAX=4.4;
export function startTortilla(){return {stage:"press",presses:0,elapsed:0,first:0};}
export function finishTortilla(state,result){
 if(!state.cooking)return false;
 state.cooking=null;state.tortillas.push({day:state.day,result});
 eatMeal(state,result);
 return true;
}
export function stepTortilla(state){
 const c=state.cooking;if(!c)return "";
 if(c.stage==="press"){
   c.presses++;
   if(c.presses===3){c.stage="first";c.elapsed=0;}
   return "press";
 }
 if(c.stage==="first"){c.first=c.elapsed;c.elapsed=0;c.stage="second";return "flip";}
 const result=c.first>=COOK_MIN&&c.elapsed>=COOK_MIN?"cooked":"raw";
 finishTortilla(state,result);return result;
}
export function advanceTortilla(state,dt){
 const c=state.cooking;
 if(!c||c.stage==="press")return false;
 c.elapsed+=Math.max(0,dt);
 if(c.elapsed>=COOK_MAX)return finishTortilla(state,"burnt");
 return false;
}
export function tortillaPrompt(c){
 if(c.stage==="press")return "E · Aplanar la masa ("+c.presses+"/3)";
 return (c.elapsed<COOK_MIN?"Masa húmeda":c.elapsed<3.2?"Se está dorando":"Se está tostando")+"\nE · "+(c.stage==="first"?"Voltear":"Retirar");
}
export function tortillaResult(result){
 return {cooked:"Tortilla cocida",raw:"Quedó cruda · apenas recuperaste fuerzas",burnt:"Se quemó la masa",abandoned:"Dejaste la masa"}[result]||"";
}
