import test from "node:test";
import assert from "node:assert/strict";
import {
  createGun,
  fireRound,
  startReload,
  updateReload,
  cancelReload,
  reloadInput,
} from "./umbral/game/reload.js";
import { applyLookDelta } from "./umbral/game/controls.js";
import { createAttackCue, advanceAttackCue } from "./umbral/game/feel.js";
test("Una bala asentada sobrevive al cierre y la mirada se libera al final", () => {
  const g = createGun(),
    p = { yaw: 0, pitch: 0 };
  for (let i = 0; i < 2; i++) {
    fireRound(g);
    updateReload(g, 1);
  }
  startReload(g);
  updateReload(g, 1);
  assert.equal(reloadInput(g, "up"), "rejected");
  updateReload(g, 1);
  for (const d of ["right", "down", "up"]) {
    assert.equal(reloadInput(g, d), "accepted");
    updateReload(g, 1);
  }
  cancelReload(g);
  assert.equal(applyLookDelta(p, g, 15, 15, 1), false);
  updateReload(g, 1);
  assert.equal(g.loaded, 5);
  assert.ok(applyLookDelta(p, g, 15, 15, 1));
  assert.equal(fireRound(g), "fired");
});
test("El muro cancela la amenaza y obliga a apuntar otra vez", () => {
  const c = createAttackCue();
  for (const visible of [true, true, false, true, true])
    assert.notEqual(advanceAttackCue(c, 0.8, visible, 1), "fire");
  assert.equal(advanceAttackCue(c, 0.3, true, 1), "fire");
});
import { season, act as rawAct, settle, resolveEncounter, tributeOptions, remaining } from "./umbral/game/harvest.js";
import { stepTortilla, advanceTortilla } from "./umbral/game/tortilla.js";
function act(s,a){
 const ok=rawAct(s,a);
 if(ok&&a==="eat"){for(let i=0;i<3;i++)stepTortilla(s);advanceTortilla(s,2);stepTortilla(s);advanceTortilla(s,2);stepTortilla(s);}
 return ok;
}
test("Cinco mazorcas y tres encuentros con una reserva que no se duplica", () => {
  const s = season();
  for (let i = 0; i < 3; i++) assert.ok(act(s, "pick"));
  for (let d = 1; d <= 3; d++) {
    if (d === 2) {
      assert.ok(act(s, "draw"));
      assert.ok(act(s, "pick"));
      assert.ok(act(s, "pick"));
      assert.equal(act(s, "pick"), false);
    }
    assert.ok(act(s, "eat"));
    assert.equal(act(s, "eat"), false);
    if (d === 1) assert.ok(act(s, "plant"));
    if (d === 3) assert.ok(act(s, "give"));
    assert.ok(act(s, "sleep"));
    if (d < 3) { assert.ok(resolveEncounter(s,"fight")); assert.ok(act(s, "wake")); }
  }
  assert.equal(s.phase, "raid");
  assert.equal(s.grain, 0);
  assert.match(settle(s), /Luz/);
  assert.equal(s.seeds, 1);
});
test("Sin comer se pierde y no hay cosecha instantánea", () => {
  const s = season();
  for (const a of ["pick", "plant", "sleep", "wake", "sleep", "wake", "sleep"])
    { act(s, a); if(s.phase==="raid")resolveEncounter(s,"fight"); }
  assert.equal(s.phase, "lost");
  assert.equal(s.field, 4);
});
import { patrol, advance, offer, encounterPlan } from "./umbral/game/raid.js";
test("El mismo camino se reproduce y hay entradas por ambas puertas", () => {
  const counts = new Set();
  for (let i = 0; i < 40; i++) {
    const list = patrol(i * 7101);
    assert.deepEqual(list, patrol(i * 7101));
    counts.add(list.length);
    for (const a of list) {
      let entered = false;
      for (let tick = 0; tick < 1000; tick++) {
        advance(a, 0.05, { visible: false });
        if (a.z > 0 && a.z < 5.4 && Math.abs(a.x) < 4) entered = true;
        if (Math.abs(a.z) < 0.2)
          assert.ok(Math.abs(a.x) < 0.9 || Math.abs(a.x) > 4.2);
        if (Math.abs(a.z - 5.4) < 0.2)
          assert.ok(Math.abs(a.x) > 4.2 || Math.abs(a.x - 2.55) < 0.5);
      }
      assert.ok(entered);
    }
  }
  assert.equal(counts.size, 2);
});
test("En la oscuridad el ruido despierta la búsqueda pero no autoriza un tiro a ciegas", () => {
  const a = patrol(1)[0];
  const seen = { visible: true, hostile: true, lit: true };
  assert.equal(advance(a, 0.05, seen), "windup");
  for (let i = 0; i < 45; i++)
    assert.notEqual(
      advance(a, 0.05, { ...seen, visible: false, heard: true }),
      "fire",
    );
  assert.ok(a.alert);
  assert.equal(advance(a, 0.05, seen), "windup");
});
test("No hay pago gratis con manos vacías o una semilla enterrada",()=>{
  const s={...season(),phase:"raid",field:0,seeds:1,planted:[1]};
  assert.match(offer(s),/Negarse/);
  assert.deepEqual(tributeOptions(s),[]);
  assert.equal(settle(s),"");
  assert.equal(s.seeds,1);
  assert.equal(remaining(s),1);
});
import { blocked } from "./umbral/game/raid.js";
test("El dintel deja pasar, el baúl detiene incluso de pie", () => {
  const door = {
    min: { x: -1, y: 2.2, z: -0.35 },
    max: { x: 1, y: 3, z: 0.35 },
  };
  for (const y of [0.88, 1.58]) {
    const pos = { x: 0, y, z: 0 };
    assert.equal(blocked(door, pos), false);
    assert.equal(
      blocked(
        { min: { ...door.min, y: 0 }, max: { ...door.max, y: 1.2 } },
        pos,
      ),
      true,
    );
  }
});
import {
  path,
  passage,
  sees,
  remember,
  conversation,
  chooseCover,
} from "./umbral/game/search.js";
test("Busca por el hueco y conserva el último lugar conocido", () => {
  const boxes = [
    { min: { x: -2, y: 0, z: -0.2 }, max: { x: 2, y: 2, z: 0.2 } },
  ];
  const start = [0, -2],
    goal = [0, 2];
  assert.equal(passage(boxes, start, goal), false);
  const route = path(boxes, start, goal, [
    [-3, -1],
    [-3, 1],
  ]);
  assert.deepEqual(route, [[-3, -1], [-3, 1], goal]);
  const a = patrol(1)[0];
  const noise = [0, -1];
  remember(a, noise, [], "search");
  noise[0] = 4;
  assert.deepEqual(a.last, [0, -1]);
  assert.deepEqual(
    chooseCover(a, [], (p) => p[0] !== 0 || p[1] !== -6),
    [0, -6],
  );
});
test("La oscuridad y el muro cambian la detección", () => {
  const a = { x: 0, z: 0, yaw: 0 },
    p = { x: 0, y: 1.58, z: 3 };
  assert.ok(sees(a, p, true, false, false));
  p.y = 0.88;
  assert.equal(sees(a, p, true, false, false), false);
  assert.ok(sees(a, p, true, true, false));
  assert.equal(sees(a, p, false, true, true), false);
  assert.equal(sees(a, { ...p, z: -4 }, true, true, false), false);
});
test("La oferta depende de la llegada y disparar la cancela", () => {
  const a = patrol(1),
    s = { fired: false, quiet: 0 };
  assert.ok(!conversation(s, a, 20, false, false).canTrade);
  a[0].x = 1;
  a[0].z = -3;
  assert.ok(conversation(s, a, 0.05, true, false).canTrade);
  assert.equal(conversation(s, a, 8, true, false).hostile, false);
  s.fired = true;
  assert.equal(conversation(s, a, 0.05, true, false).canTrade, false);
  assert.ok(!conversation(s, a, 16, true, false).hidden);
  assert.ok(!conversation(s, a, 1, true, true).hidden);
  assert.ok(conversation(s, a, 18, true, false).hidden);
});
test("Ni el agua ni la luz se cobran cuando falla una labor", () => {
  const s = season();
  for (const a of ["pick", "pick", "pick", "plant", "plant"])
    assert.ok(act(s, a));
  s.light=0;
  const before = { ...s };
  assert.equal(act(s, "eat"), false);
  assert.equal(act(s, "draw"), false);
  assert.deepEqual(s, before);
  act(s, "sleep");
  resolveEncounter(s,"fight");
  act(s, "wake");
  assert.equal(act(s, "eat"), false);
  assert.equal(s.light, 6);
  assert.ok(act(s, "draw"));
  assert.equal(s.water, 2);
  assert.equal(s.well, 1);
  assert.ok(act(s, "draw"));
  assert.equal(s.well, 0);
  assert.equal(s.water, 3);
  assert.ok(act(s, "eat"));
  assert.equal(s.light, 6);
});
test("Los favores previos pueden dejar la noche en silencio", () => {
  const s = season(2);
  for (const a of ["pick", "give", "sleep"]) assert.ok(act(s, a));
  resolveEncounter(s,"fight");
  assert.equal(s.night, "quiet");
  assert.equal(act(s, "answer"), false);
  act(s, "wake");
  assert.deepEqual(s.ignored, []);
});

import { investigate } from "./umbral/game/search.js";
test("El tambor se oye de cerca y un muro amortigua el ruido", () => {
  const a = patrol(1)[0];
  a.x = a.z = 0;
  const wall = { min: { x: -1, y: 0, z: 1 }, max: { x: 1, y: 2, z: 2 } };
  assert.equal(investigate([a], [wall], [0, 4], "drum").length, 0);
  assert.equal(investigate([a], [], [0, 4], "drum").length, 1);
  assert.equal(sees(a, { x: 0, y: 1, z: 6 }, true, false, true), false);
  assert.equal(investigate([a], [], [0, 7], "run").length, 1);
});

import { abandonProperty, jacintaWarned, record } from "./umbral/game/harvest.js";
test("La misma semilla separa sembrar de compartir: no regala agua ni grano", () => {
  const garden = season(2), favor = season(2);
  for (const s of [garden, favor]) {
    assert.ok(act(s, "pick"));
    assert.ok(act(s, "pick"));
    assert.ok(act(s, "eat"));
  }
  assert.ok(act(garden, "plant"));
  assert.ok(act(favor, "give"));
  assert.ok(act(garden, "sleep"));
  assert.ok(act(favor, "sleep"));
  resolveEncounter(garden,"fight");
  resolveEncounter(favor,"fight");
  assert.equal(garden.night, "water");
  assert.equal(garden.water, 0);
  assert.equal(act(garden, "answer"), false);
  assert.equal(favor.night, "quiet");
  assert.equal(favor.water, 1);
  assert.equal(jacintaWarned(favor), true);
  assert.equal(jacintaWarned(garden), false);
  assert.deepEqual(garden.planted, [1]);
});
test("Huir no preserva la cosecha expuesta, pero tampoco duplica pérdidas ni toca la reserva", () => {
  const s = season(5);
  s.phase = "raid";
  s.field = 1;
  s.grain = 2;
  s.cache = 1;
  s.seeds = 1;
  s.planted = [2];
  abandonProperty(s);
  abandonProperty(s);
  assert.equal(s.field, 0);
  assert.equal(s.grain, 2);
  assert.equal(s.cache, 1);
  assert.equal(s.seeds, 1);
  assert.equal(s.raidLoss, "field");
  assert.match(record(s), /faltaba otra mazorca/);
  const bare = {...season(), phase: "raid", field: 0};
  abandonProperty(bare);
  assert.equal(bare.raidLoss, "empty");
  assert.equal(bare.field, 0);
});

test("No se puede adelantar el amanecer ni terminar con un encuentro temprano",()=>{
  const s=season(5);
  for(let day=1;day<=2;day++){
    assert.ok(act(s,"sleep"));
    assert.equal(s.phase,"raid");
    assert.equal(act(s,"wake"),false);
    assert.equal(act(s,"sleep"),false);
    assert.ok(resolveEncounter(s,"hide"));
    assert.equal(s.phase,"night");
    assert.equal(resolveEncounter(s,"trade"),false);
    assert.ok(act(s,"wake"));
  }
  assert.ok(act(s,"sleep"));
  assert.equal(s.phase,"lost");
  assert.deepEqual(s.encounters,["hide","hide"]);
});

test("La violencia anterior sube el tributo y las fuentes no se mezclan",()=>{
 const s={...season(),day:3,phase:"raid",violence:1,grain:1,field:2};
 assert.deepEqual(tributeOptions(s),["field"]);
 assert.equal(settle(s,"grain"),"");
 assert.equal(s.grain,1);
 assert.ok(settle(s,"field"));
 assert.equal(s.field,0);
 assert.equal(s.lostGrain,2);
});

test("El mismo origen produce distinta presión por la conducta y no por azar opaco",()=>{
 const s={...season(1),day:2,encounters:["trade"]};
 assert.equal(encounterPlan(s,1).count,1);
 assert.equal(encounterPlan({...s,encounters:["hide"]},1).count,2);
 assert.equal(encounterPlan({...s,shots:1},1).count,2);
 assert.deepEqual(encounterPlan(s,1),encounterPlan(s,1));
});

import { createEncounter, intervene, encounterLine } from "./umbral/game/encounter.js";
test("La palabra y bajar el arma compran tiempo una sola vez; perdonar exige una herida",()=>{
 const v=createEncounter(9);v.called=true;v.grace=3;
 const near={near:true,drawn:true,wounded:false,alone:true};
 assert.equal(intervene(v,"ask",near),"ask");
 assert.equal(v.grace,6);assert.match(encounterLine(v,1),/hermana/);
 assert.equal(intervene(v,"ask",near),"");
 assert.equal(intervene(v,"lower",near),"");
 assert.equal(intervene(v,"lower",{...near,drawn:false}),"lower");
 assert.equal(v.grace,10);
 assert.equal(intervene(v,"mercy",{...near,drawn:false}),"");
 v.fired=true;
 assert.equal(intervene(v,"mercy",{...near,drawn:false,wounded:true}),"mercy");
 assert.equal(v.intent,"withdraw");
 assert.equal(intervene(v,"mercy",{...near,drawn:false,wounded:true}),"");
});

import { daylightLabel, advanceClock, startDay, startWork, tickWork } from "./umbral/game/clock.js";
test("El reloj avanza por segundos y las labores no saltan horas",()=>{
 const s=season();assert.equal(daylightLabel(s.light),"Mañana");
 assert.ok(startWork(s,"pick"));assert.equal(tickWork(s,1),"");
 assert.equal(tickWork(s,.5),"pick");assert.equal(s.light,6);
 advanceClock(s,25);assert.equal(s.light,5);
 advanceClock(s,50);assert.equal(daylightLabel(s.light),"Mediodía");
 advanceClock(s,100);assert.equal(daylightLabel(s.light),"Crepúsculo");
 assert.equal(startDay(2),4);
});

import { kinOutcome, answerKin, advancePeople, harmCharacter, kinRevisit, kinRevisitLine, needsKinAnswer } from "./umbral/game/characters.js";
test("La verdad no se confunde con una mentira; testimonios del tercer día cambian la relación",()=>{
 const a=season();a.phase="night";a.night="water";kinOutcome(a,"dead");
 assert.ok(needsKinAnswer(a));assert.ok(answerKin(a,"lie"));
 assert.equal(a.people.jacinta.belief,"left");assert.equal(a.people.hermano.alive,false);
 a.day=3;advancePeople(a);assert.equal(a.people.jacinta.belief,"dead");
 assert.ok(kinRevisit(a));assert.match(kinRevisitLine(a),/Tomás/);
 assert.ok(a.people.jacinta.resentment>=3);
 assert.ok(harmCharacter(a,"jacinta"));assert.ok(!harmCharacter(a,"jacinta"));
 assert.ok(!kinRevisit(a));assert.equal(a.people.tomas.fear,2);
});

import { breakDoor, registerMark } from "./umbral/game/property-state.js";
test("El deterioro de la puerta queda tras anochecer y repararla recupera sólo una tabla",()=>{
 const s=season();assert.ok(act(s,"bar"));assert.equal(s.boards,0);
 assert.ok(breakDoor(s));assert.ok(!breakDoor(s));
 assert.ok(s.propertyState.doorDamaged);assert.ok(act(s,"repair"));
 assert.equal(s.boards,1);assert.ok(!act(s,"repair"));
 assert.equal(s.propertyState.repairs,1);
 for(let i=0;i<40;i++)registerMark(s);
 assert.equal(s.propertyState.marks,32);
});

import { daylightHUD, earlyHint } from "./umbral/game/ui.js";
test("El indicador diurno informa sin abrir inventario y la ayuda se retira al empezar",()=>{
 const s=season();assert.match(daylightHUD(s),/6 h/);
 assert.match(earlyHint(s,1,""),/WASD/);assert.equal(earlyHint(s,1,"pick"),"");
 assert.equal(earlyHint(s,15,""),"");s.phase="raid";assert.equal(daylightHUD(s),"");
});

test("Un testigo ausente no revela por arte de magia la muerte",()=>{
 const a=season();a.phase="night";a.night="water";kinOutcome(a,"dead");
 answerKin(a,"lie");harmCharacter(a,"tomas");a.day=3;advancePeople(a);
 assert.equal(a.people.jacinta.belief,"left");assert.ok(!kinRevisit(a));
 const b=season();b.phase="night";b.night="water";kinOutcome(b,"wounded");
 assert.ok(answerKin(b,"truth"));assert.match(b.reply,/heriste/);
 b.day=3;assert.ok(kinRevisit(b));assert.match(kinRevisitLine(b),/No he dormido/);
});
test("Bajar el arma permite desescalar una amenaza que todavía no ha terminado en disparo",()=>{
 const v=createEncounter();Object.assign(v,{called:true,threatened:true,grace:0});
 const ctx={near:true,drawn:false,wounded:false,alone:true};
 assert.equal(intervene(v,"lower",ctx),"lower");assert.equal(v.threatened,false);
 assert.ok(v.grace>0);assert.equal(intervene(v,"lower",ctx),"");
 const shot=createEncounter();Object.assign(shot,{called:true,fired:true,threatened:true});
 assert.equal(intervene(shot,"lower",ctx),"");
});

import { routineGoal, advanceRoutine } from "./umbral/game/routines.js";
test("Una vecina con miedo se retira sin teletransportarse ni reaparecer si murió",()=>{
 const s=season(),p=s.people.jacinta,pos={x:-2.8,z:-2.5};
 assert.deepEqual(routineGoal(p,1,[-2.8,-2.5]),[-2.8,-2.5]);
 p.fear=2;const goal=routineGoal(p,1,[-2.8,-2.5]);
 advanceRoutine(pos,goal,1);assert.ok(pos.x< -2.8);assert.ok(pos.x>goal[0]);
 advanceRoutine(pos,goal,20);assert.ok(Math.abs(pos.x-goal[0])<.01);
 p.alive=false;assert.equal(routineGoal(p,1,goal),null);
});
test("Atacar a una civil cierra favores posteriores; una mazorca no compra el perdón",()=>{
 const s=season();harmCharacter(s,"jacinta");s.day=2;s.grain=2;
 assert.ok(!act(s,"give"));assert.equal(s.grain,2);
 s.day=3;s.gifts.push(3);s.phase="raid";
 assert.ok(!tributeOptions(s).includes("luz"));
});

test("La masa se paga una vez; cocinar ambos lados, retirar cruda o quemar cambia el resultado",()=>{
 for(const [wait,result] of [[2,"cooked"],[.2,"raw"],[5,"burnt"]]){
  const s=season();rawAct(s,"pick");assert.ok(rawAct(s,"eat"));assert.equal(s.grain,0);assert.equal(s.water,1);assert.equal(s.light,6);assert.equal(rawAct(s,"eat"),false);
  for(let i=0;i<3;i++)stepTortilla(s);
  advanceTortilla(s,wait);
  if(s.cooking){stepTortilla(s);advanceTortilla(s,wait);stepTortilla(s);}
  assert.equal(s.tortillas[0].result,result);assert.equal(s.meals,result==="cooked"?1:0);
  assert.equal(s.cooking,null);assert.equal(s.grain,0);
 }
});
import { pressureTick } from "./umbral/game/pressure.js";
import { beginDayEncounter } from "./umbral/game/harvest.js";
test("Un encuentro diurno no consume el descanso ni duplica la redada del mismo día",()=>{
 const s=season(1);s.light=3;s.grain=1;
 assert.equal(pressureTick(s,9,1,false),"");
 assert.equal(pressureTick(s,1,1,false),"warning");
 assert.equal(pressureTick(s,.1,1,true),"arrive");
 assert.ok(beginDayEncounter(s));assert.ok(s.raidDaylight);
 assert.equal(s.hunger,0);assert.ok(resolveEncounter(s,"trade"));
 assert.equal(s.phase,"day");assert.equal(s.light,3);
 assert.equal(pressureTick(s,99,1,true),"");
 assert.ok(act(s,"sleep"));assert.equal(s.phase,"night");assert.equal(s.encounters.length,1);
 assert.ok(act(s,"wake"));assert.equal(s.day,2);assert.equal(s.pressure.warned,false);
});
import { shareTestimony } from "./umbral/game/characters.js";
test("Las rutinas dependen de la jornada y del duelo; el trayecto respeta obstáculos",()=>{
 const s=season(1),j=s.people.jacinta;
 assert.deepEqual(routineGoal(j,2,[-2.8,-2.5],{grieving:true,talked:false}),[-3.65,-2.5]);
 assert.deepEqual(routineGoal(j,2,[-2.8,-2.5],{time:12,gifted:true}),[-4.6,-3.4]);
 assert.deepEqual(routineGoal(j,2,[-2.8,-2.5],{time:12,light:2}),[-1.6,-5.6]);
 const pos={x:0,z:0};advanceRoutine(pos,[2,0],1,()=>false);assert.equal(pos.x,0);
 s.kinOutcome="dead";s.kinAnswer="lie";s.day=2;
 assert.ok(shareTestimony(s));assert.equal(j.belief,"dead");
 assert.equal(shareTestimony(s),false);
});


import { consumeDaylight, weakness, bodyCue } from "./umbral/game/survival.js";
test("La tortilla cruda sólo alivia parcialmente: la cocida recupera fuerzas y reduce el ayuno",()=>{
 const s=season();consumeDaylight(s,6);const initial=s.energy;
 rawAct(s,"pick");rawAct(s,"eat");for(let i=0;i<5;i++)stepTortilla(s);
 assert.ok(s.energy>initial&&s.energy<.7);assert.equal(s.meals,0);assert.equal(s.nourished,false);
 rawAct(s,"sleep");assert.equal(s.hunger,1);assert.match(bodyCue(s),/estómago|tiemblan/);
 resolveEncounter(s,"fight");rawAct(s,"wake");
 const weak=weakness(s);rawAct(s,"pick");act(s,"eat");assert.equal(s.meals,1);
 assert.ok(weakness(s)<weak);rawAct(s,"sleep");assert.equal(s.hunger,0);
});
test("Descansar acelera el reloj sin saltar instantáneamente al encuentro",()=>{
 const s=season();advanceClock(s,1,true);assert.equal(s.phase,"day");assert.equal(s.light,4.5);
 advanceClock(s,3,true);assert.equal(s.light,0);assert.ok(rawAct(s,"sleep"));assert.equal(s.phase,"raid");
});

import { openCropChapter, nextCropChapter } from "./umbral/game/crops.js";
test("Una temporada no crea cosechas gratis: sólo madura el brote que recibió agua",()=>{
 const s=season();s.grain=2;
 assert.ok(rawAct(s,"plant"));assert.ok(rawAct(s,"plant"));assert.equal(s.seeds,2);
 assert.equal(rawAct(s,"harvestCrop"),false);
 s.phase="finished";s.meals=2;assert.ok(openCropChapter(s));assert.equal(s.well,3);
 s.phase="day";assert.ok(rawAct(s,"draw"));assert.ok(rawAct(s,"waterCrop"));
 assert.equal(s.cropPlots[0].watered,true);assert.equal(s.cropPlots[1].watered,false);
 assert.ok(nextCropChapter(s));assert.equal(s.cropPlots[0].stage,"ripe");assert.equal(s.cropPlots[1].stage,"wilted");
 assert.ok(rawAct(s,"harvestCrop"));assert.equal(s.grain,2);assert.equal(s.harvested,2);assert.equal(s.seeds,0);
 assert.equal(rawAct(s,"harvestCrop"),false);
});
test("No hay salto agrícola si moriste, huiste o no sembraste",()=>{
 const s=season();s.grain=1;rawAct(s,"plant");
 s.meals=1;s.phase="finished";assert.equal(openCropChapter(s),false);
 s.meals=2;s.abandoned=true;assert.equal(openCropChapter(s),false);
 s.abandoned=false;s.phase="lost";assert.equal(openCropChapter(s),false);
 assert.equal(openCropChapter({...season(),phase:"finished",meals:3}),false);
});
