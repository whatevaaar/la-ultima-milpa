// Three crisis days, then two playable moments in the agricultural season.
// Calendar gaps are explicit; we do not simulate months of daily meals.
export const PLOT_COUNT=5;
export const emptyPlots=()=>Array.from({length:PLOT_COUNT},()=>null);
export const cropHeading=chapter=>chapter===1?"Dos semanas después":chapter===2?"Tres meses después de la siembra":"";
export function cropAction(s){
 if(!s.cropChapter)return s.cropPlots.includes(null)?"plant":"";
 if(s.cropChapter===1)return s.cropPlots.some(p=>p?.stage==="sprout"&&!p.watered)?"waterCrop":"";
 return s.cropPlots.some(p=>p?.stage==="ripe")?"harvestCrop":"";
}
export function cropReason(s,action){
 if(!action||action!==cropAction(s))return "El surco no necesita esa labor";
 if(action==="plant"&&!s.grain)return "Necesitas una mazorca para sembrar";
 if(action!=="harvestCrop"&&!s.water)return "Jarra vacía · Busca agua en el pozo";
 return "";
}
export function workCrop(s,action){
 if(cropReason(s,action))return false;
 if(action==="plant"){
  const i=s.cropPlots.indexOf(null);
  s.cropPlots[i]={stage:"seed",planted:s.day,watered:false};
  s.grain--;s.water--;s.seeds++;s.planted.push(s.day);
 }else if(action==="waterCrop"){
  const p=s.cropPlots.find(p=>p?.stage==="sprout"&&!p.watered);
  p.watered=true;s.water--;
 }else{
  const p=s.cropPlots.find(p=>p?.stage==="ripe");
  p.stage="harvested";s.grain+=2;s.harvested+=2;s.seeds--;
 }
 return true;
}
export function openCropChapter(s){
 if(s.cropChapter||s.phase!=="finished"||s.meals<2||!s.cropPlots.some(p=>p?.stage==="seed")||s.abandoned)return false;
 s.cropChapter=1;
 for(const p of s.cropPlots)if(p?.stage==="seed")p.stage="sprout";
 // Small recharge from the first rains, not an unlimited well.
 s.well=Math.min(3,s.well+2);
 return true;
}
export function nextCropChapter(s){
 if(s.cropChapter!==1)return false;
 s.cropChapter=2;
 for(const p of s.cropPlots){
  if(p?.stage!=="sprout")continue;
  p.stage=p.watered?"ripe":"wilted";
  if(!p.watered)s.seeds--;
 }
 return true;
}
export function cropPrompt(s){
 const action=cropAction(s);
 if(!s.cropChapter)return action?["plant","E · Sembrar el surco "+(s.cropPlots.indexOf(null)+1)+"/"+PLOT_COUNT+" · −1 maíz y agua"]:["","No queda sitio en el surco"];
 if(action==="waterCrop")return [action,"E · Regar un brote seco · −1 agua"];
 if(action==="harvestCrop")return [action,"E · Cortar las mazorcas maduras"];
 if(s.cropChapter===1)return ["","La tierra está húmeda. Vuelve a la cama cuando termines."];
 return ["",s.harvested?"Ya recogiste lo que dio la tierra":"La tierra no dio maíz"];
}
