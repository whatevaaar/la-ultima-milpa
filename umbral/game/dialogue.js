import { needsKinAnswer } from "./characters.js";
// Dialogue describes what people want and know. It never includes controls,
// interpretation, or the mechanics of a transaction.
const names=["Jacinta","Tomás","Luz"];
export function neighborSpeech(s){
  const i=s.day-1, speaker=names[i];
  if(s.people[speaker.toLowerCase().replace("á","a")].fear>=2)return {speaker,line:"No te acerques. Ya sé lo que pasó."};
  if(s.gifts.includes(s.day))return {speaker,line:[
    "Gracias. Vi a mi hermano por la cuesta. Anda con una pistola. No le abras si viene bravo.",
    "Te dejé dos tiros en el baúl. No traigo más.",
    "Conozco al que manda. Si viene, dile que me busque."
  ][i]};
  if(s.declined.includes(s.day))return {speaker,line:s.lies.includes(s.day)
    ? ["Te vi cortar. No me digas eso.","Está bien. No te voy a pedir otra vez.","No me mientas. Ya vi lo que llevas."][i]
    : ["Bueno. A ver qué le doy al niño.","Ni modo. Me voy a buscar por otro lado.","Está bien. Cuida la puerta."][i]};
  return {speaker,line:[
    "¿No te sobra una mazorca? El niño lleva dos días con pura agua.",
    "Me quedan dos tiros. Si me das de comer, te los dejo.",
    "Los hombres que vienen me conocen. Dame una mazorca y hablo con ellos."
  ][i]};
}
export function nightSpeech(s){
  if(s.reply)return {speaker:s.night==="water"?"Jacinta":"Tomás",line:s.reply};
  if(s.night==="quiet")return null;
  if(needsKinAnswer(s))return {speaker:"Jacinta",line:"¿Dónde quedó mi hermano? Dime nomás dónde está."};
  if(s.night==="water")return {speaker:"Jacinta",line:s.killedKin
    ? "¿Dónde quedó mi hermano? Dime nomás dónde está."
    : "Abre tantito. Me urge agua, el niño está ardiendo."};
  return {speaker:"Tomás",line:"Oí gente atrás de la casa. ¿Te quedas despierto un rato?"};
}
export function visitorSpeech(s){
  if(s.day===1 && s.lies.includes(1))return "Mi hermana dice que le negaste maíz. Te vi cortar. Dame dos.";
  if(s.day===1)return "Soy hermano de Jacinta. Traigo hambre. Dame una mazorca y me voy.";
  if(s.day===2)return "No vine a platicar. Una mazorca.";
  return s.violence>0 ? "Mataste a uno de los nuestros. Ahora queremos dos." : "Dame maíz. Con eso nos arreglamos.";
}
