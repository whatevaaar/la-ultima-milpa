export function consumeDaylight(state,hours){
  state.energy=Math.max(0,state.energy-hours*.09);
}
export function eatMeal(state,result){
  if(result!=="cooked"&&result!=="raw")return;
  state.ate=true;
  state.energy=Math.min(1,state.energy+(result==="cooked"?.65:.22));
  if(result==="cooked"){
    state.nourished=true;
    state.meals++;
  }
}
export function closeNutrition(state){
  state.hunger=Math.max(0,state.hunger+(state.nourished?-1:1));
  if(!state.nourished)state.energy=Math.max(0,state.energy-.12);
}
export function weakness(state){
  return Math.min(1,(1-state.energy)*.55+state.hunger*.27);
}
export function bodyCue(state){
  if(state.hunger>=2||state.energy<.25)return "Te tiemblan las manos del hambre";
  if(state.hunger||state.energy<.55)return "El estómago está vacío. Busca algo de comer.";
  return "";
}
