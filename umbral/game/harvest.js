import { createPressure } from "./pressure.js";
import { startTortilla } from "./tortilla.js";
import { createPropertyState, repairDoor } from "./property-state.js";
import { createCharacters, dayCharacter, giveFavor, advancePeople, needsKinAnswer, answerKin, apologize } from "./characters.js";
import { DAYLIGHT, startDay, WORK_SECONDS } from "./clock.js";
import { emptyPlots, cropReason, workCrop, openCropChapter, nextCropChapter } from "./crops.js";
import { closeNutrition } from "./survival.js";
export const neighbors = ["Jacinta", "Tomás", "Luz"];
export function season(seed = 0) {
  return {
    day: 1,
    propertyState:createPropertyState(),
    people:createCharacters(),events:[],kinOutcome:"unknown",kinAnswer:"",
    phase: "day",
    pressure:createPressure(),raidDaylight:false,
    field: 5,
    grain: 0,
    seeds: 0,
    planted: [],cropPlots:emptyPlots(),cropChapter:0,harvested:0,
    raidLoss: null,
    ate: false,nourished:false,energy:1,work:null,resting:false,
    cooking:null,tortillas:[],
    hunger: 0,
    gifts: [],
    light: DAYLIGHT,
    water: 2,
    well: 3,
    cache: 0,
    alarm: false,
    answered: [],
    ignored: [],
    order: seed % 2,
    night: "",
    reply: "",
    fatigue: 0,
    encounters: [],
    meals: 0,
    violence: 0,
    shots: 0,
    lostGrain: 0,
    abandoned: false,
    wounded: false,
    declined: [],
    lies: [],
    killedKin: false,
    ammoGift: false,
    barricade: false,
    boards: 1,
    barricadeBroken: false,
    photoTaken: false,
  };
}
export function reason(s, a) {
  if (!Object.hasOwn(WORK_SECONDS,a)) return "";
  if (["plant","waterCrop","harvestCrop"].includes(a))return s.light<=0?"Falta luz":cropReason(s,a);
  if (a === "draw" && s.water >= 3) return "La jarra está llena";
  if (a === "draw" && !s.well) return "Se secó el pozo";
  if (a === "eat" && s.nourished) return "Ya comiste hoy";
  if (a === "pick" && !s.field) return "Sólo queda rastrojo";
  if (a === "give" && !s.people[dayCharacter(s.day)].alive)return "Ya no vendrá";
  if(a==="give" && s.people[dayCharacter(s.day)].fear>=2)return "No quiere acercarse";
  if (a === "give" && s.gifts.includes(s.day))
    return neighbors[s.day - 1] + " ya recibió su parte";
  if (a === "hide" && s.cache) return "Hay una mazorca oculta bajo la cama";
  if(a==="repair"&&!s.propertyState.doorDamaged)return "La puerta está entera";
  if(a==="bar" && !s.boards)return "No quedan tablas";
  if (a === "alarm" && s.alarm) return "Las latas ya cuelgan de la puerta";
  if (s.light <= 0) return "Falta luz · Descansa en la cama";
  if (["plant", "eat", "give", "hide"].includes(a) && !s.grain)
    return "No llevas maíz · " + s.field + " en la milpa";
  if (["plant", "eat"].includes(a) && !s.water)
    return "Jarra vacía · Pozo al fondo, entre los muros";
  return "";
}
export function nightOffer(s) {
  if (s.reply || needsKinAnswer(s)) return "";
  if (s.night === "water" && !s.killedKin)
    return s.water ? "Dar un jarro de agua" : "No queda agua";
  if (s.night === "watch") return "Hacer guardia · mañana pierdes 2 h";
  return "";
}
function respond(s) {
  if (s.reply || !nightOffer(s)) return false;
  if (s.night === "water") {
    if (!s.water) return false;
    s.water--;
    s.reply = "Gracias. No le digas al niño cómo está la cosa.";
  } else {
    s.fatigue = 2;
    s.reply = "Ya puse las latas atrás. Si suenan, me despiertas.";
    s.alarm = true;
  }
  s.answered.push(s.night);
  return true;
}
export function act(s, a) {
  if (s.phase === "night") {
    if (a === "answer") return respond(s);
    if (["truth","lie","silence"].includes(a))return answerKin(s,a);
    if (a !== "wake") return false;
    if(needsKinAnswer(s))answerKin(s,"silence");
    if (!s.reply && s.night !== "quiet") s.ignored.push(s.night);
    s.day++;
    advancePeople(s);
    s.ate = false;s.nourished=false;s.work=null;s.resting=false;
    s.phase = "day";
    s.light = startDay(s.fatigue);
    s.pressure=createPressure();
    s.fatigue = 0;
    s.reply = "";
    s.night = "";
    return true;
  }
  if (s.phase !== "day" || s.cooking) return false;
  if(a==="apology")return apologize(s);
  if(a==="decline" && !s.gifts.includes(s.day) && !s.declined.includes(s.day)){
    s.declined.push(s.day);
    if(s.grain)s.lies.push(s.day);
    return true;
  }
  if(a==="photo" && !s.photoTaken){s.photoTaken=true;return true;}
  if(a==="unbar" && s.barricade){s.barricade=false;s.boards++;return true;}
  if(a==="claim" && s.ammoGift){s.ammoGift=false;return true;}
  if (a === "recover" && s.cache) {
    s.grain++;
    s.cache--;
    return true;
  }
  if (a === "sleep" && s.cropChapter) {
    if(nextCropChapter(s)){resetCropDay(s);return true;}
    s.phase="finished";s.resting=false;s.work=null;return true;
  }
  if (a === "sleep") {
    closeNutrition(s);s.resting=false;s.work=null;s.light=0;
    if(s.hunger===3)s.phase="lost";
    else if(s.encounters.length>=s.day)nightAfterEncounter(s);
    else{s.phase="raid";s.raidLoss=null;}
    return true;
  }
  if (!Object.hasOwn(WORK_SECONDS, a) || reason(s, a)) return false;

  if (a === "pick") {
    s.field--;
    s.grain++;
  }
  if (a === "draw") {
    const n = Math.min(2, 3 - s.water, s.well);
    s.well -= n;
    s.water += n;
  }
  if (a === "alarm") s.alarm = true;
  if(a==="bar"){s.barricade=true;s.boards--;}
  if(a==="repair")repairDoor(s);
  if (a === "hide") {
    s.grain--;
    s.cache++;
  }
  if (a === "give") {
    s.grain--;
    s.gifts.push(s.day);
    giveFavor(s,dayCharacter(s.day));
    if(s.day===2)s.ammoGift=true;
  }
  if (["plant","waterCrop","harvestCrop"].includes(a))return workCrop(s,a);
  if (a === "eat") {
    s.grain--;
    s.water--;
    s.cooking = startTortilla();
  }
  return true;
}
// All three evenings have a playable confrontation. Only a resolved
// confrontation allows the next morning, and only the third can end the run.
export function resolveEncounter(s, outcome) {
  if (s.phase !== "raid") return false;
  s.encounters.push(outcome);
  if (outcome === "fight") s.violence++;
  if(s.raidDaylight){s.raidDaylight=false;s.phase="day";return true;}
  nightAfterEncounter(s);
  return true;
}
export function beginDayEncounter(s){
 if(s.phase!=="day"||s.encounters.length>=s.day||s.cooking)return false;
 s.phase="raid";s.raidDaylight=true;s.raidLoss=null;return true;
}
function resetCropDay(s){
 s.phase="day";s.light=DAYLIGHT;s.resting=false;s.work=null;s.ate=false;s.nourished=false;s.pressure=createPressure();
}
function nightAfterEncounter(s){
  if(s.day===3){s.phase="finished";if(openCropChapter(s))resetCropDay(s);return;}
  s.phase="night";
  const event = (s.day + s.order) % 2 ? "water" : "watch";
  const paid = event === "water" ? s.gifts.includes(1) : s.alarm;
  s.night = s.day===1 && ["dead","wounded"].includes(s.kinOutcome) && s.people.jacinta.alive ? "water" : paid || (event==="water"&&!s.people.jacinta.alive) || (event==="watch"&&!s.people.tomas.alive) ? "quiet" : event;
  if(s.day===1 && s.killedKin && s.people.jacinta.alive)s.night="water";
}

export function record(s) {
  const lines = [];
  if(s.harvested)lines.push("Cosechaste "+s.harvested+" mazorcas nuevas.");
  if(s.cropPlots.some(p=>p?.stage==="wilted"))lines.push("La sequía secó parte de lo sembrado.");
  if(s.cropChapter && s.seeds)lines.push("Dejaste mazorcas en pie.");
  else if (s.seeds)
    lines.push(
      s.seeds === 1
        ? "Quedó una semilla bajo la tierra."
        : "Quedaron " + s.seeds + " semillas bajo la tierra.",
    );
  else lines.push("El surco quedó vacío.");
  if (s.cache) lines.push("Bajo la cama quedó maíz para mañana.");
  if (s.gifts.length)
    lines.push(
      "Compartiste con " +
        s.gifts.map((n) => neighbors[n - 1]).join(", ") +
        ".",
    );
  if (s.ignored.includes("water"))
    lines.push("Jacinta volvió con el jarro vacío.");
  if (s.answered.includes("watch")) lines.push("Tomás guardó contigo la casa.");
  if(s.kinAnswer==="truth")lines.push("Jacinta supo de tu boca lo de su hermano.");
  if(s.people.jacinta.memories.some(m=>m.event==="testimony"))lines.push("Jacinta descubrió tu silencio o tu mentira.");
  if(!s.people.jacinta.alive)lines.push("Jacinta no volvió a su casa.");
  if(s.tortillas.some(t=>t.result==="burnt"))lines.push("Se quemó masa que ya no pudiste recuperar.");
  if(s.photoTaken)lines.push("Guardaste la fotografía familiar.");
  if(s.propertyState.doorDamaged)lines.push("La puerta quedó sin tablas.");
  if(s.propertyState.repairs)lines.push("Volviste a componer la puerta.");
  if(s.abandoned)lines.push("Dejaste la casa y lo que habías sembrado.");
  if(s.lostGrain)lines.push("Perdiste "+s.lostGrain+" mazorca(s) en los encuentros.");
  if (s.raidLoss === "field") lines.push("Al alba faltaba otra mazorca en la milpa.");
  else if (s.raidLoss === "grain") lines.push("Se llevaron una mazorca de tus provisiones.");
  else if (s.raidLoss === "empty") lines.push("Revolvieron el patio, pero no encontraron grano en pie.");
  return lines.join(" ");
}
export function tribute(s){
  return (s.day===3 && (s.violence>0 || s.people.jacinta.resentment>=3)) || (s.day===1 && s.lies.includes(1)) ? 2 : 1;
}
export function tributeOptions(s){
  const cost=tribute(s), choices=[];
  if(s.day===3 && s.gifts.includes(3) && !s.lies.includes(3) && s.people.luz.alive && s.people.luz.fear<2)choices.push("luz");
  if(s.grain>=cost)choices.push("grain");
  if(s.field>=cost)choices.push("field");
  return choices;
}
export function settle(s,choice=tributeOptions(s)[0]){
  if(s.phase!=="raid" || !tributeOptions(s).includes(choice))return "";
  if(choice==="luz")return "Luz les dijo que ya habías pagado. Te dejaron en paz.";
  const count=tribute(s);
  s[choice]-=count;
  s.lostGrain+=count;
  return count===1 ? "Se llevó una mazorca." : "Se llevaron dos mazorcas.";
}
export function remaining(s){
  return s.grain+s.field+s.cache+s.seeds;
}

// A family can retreat safely without keeping everything it leaves outside.
// Resolve exactly once, even if several ending conditions are reached together.
export function abandonProperty(s) {
  if (s.phase !== "raid" || s.raidLoss !== null) return;
  if (s.field > 0) {
    s.field--;
    s.lostGrain++;
    s.raidLoss = "field";
  } else if (s.grain) {
    s.grain--;
    s.lostGrain++;
    s.raidLoss = "grain";
  } else s.raidLoss = "empty";
}
export function jacintaWarned(s) {
  return s.people.jacinta.alive && !s.killedKin && !s.lies.includes(1) && (s.gifts.includes(1) || s.answered.includes("water") || (s.seeds>0 && s.water>0));
}
