import { cropHeading } from "./crops.js";
import { daylightLabel, clockLabel } from "./clock.js";
export function daylightHUD(state){
 if(state.phase!=="day")return "";
 return (cropHeading(state.cropChapter)||"Día "+state.day)+" · "+daylightLabel(state.light)+" · "+clockLabel(state.light);
}
export function earlyHint(state,time,action){
 if(state.phase!=="day"||state.day!==1||state.field!==5||action||time>12)return "";
 return "WASD · Sal al patio y busca las mazorcas";
}
