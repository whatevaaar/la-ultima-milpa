import {test} from 'node:test'
import assert from 'node:assert/strict'
import {action,encounter,step} from './duel.js'
function advanceTime(s,seconds,input={}){
  for(let i=0;i<seconds*60;i++)step(s,{x:410,y:164,move:0,...input},1/60)
}
function perform(s,str){
  for(const key of str.split(' '))action(s,key)
}
test('carga interrumpida, apertura y clic vacío conservan los tres cartuchos',()=>{
  const s=encounter()
  perform(s,'load cycle load load aim fire')
  assert.equal(s.you.spare,2)
  assert.equal(s.you.open,true)
  assert.equal(s.fired,false)
  perform(s,'cycle cycle')
  assert.equal(s.you.spare,3)
  assert.equal(s.you.chamber,'empty')
})
test('hablar exige distancia y puedes prometer ayuda',()=>{
  const s=encounter()
  action(s,'talk')
  assert.equal(s.phase,'approach')
  advanceTime(s,8)
  perform(s,'talk talk talk talk')
  advanceTime(s,6)
  assert.match(s.ending,/palabra/)
})
test('amenazar y bajar el rifle desactiva la confrontación',()=>{
  const s=encounter()
  advanceTime(s,8)
  action(s,'aim')
  advanceTime(s,1)
  assert.equal(s.phase,'warning')
  action(s,'aim')
  advanceTime(s,2)
  assert.equal(s.phase,'talk')
  assert.equal(s.him.spare,3)
})
test('una amenaza sostenida da tiempo al otro para responder',()=>{
  const s=encounter()
  advanceTime(s,8)
  action(s,'aim')
  advanceTime(s,6)
  assert.ok(s.you.dead)
  assert.equal(s.him.spare,2)
})
test('la posición real del rifle decide el impacto y no hay segundo disparo automático',()=>{
  const s=encounter()
  perform(s,'cycle load cycle aim fire fire')
  assert.equal(s.you.spare,2)
  assert.equal(s.you.chamber,'spent')
  assert.equal(s.him.dead,false)
  assert.ok(s.you.kick>0)
})
test('puede interrumpir un diálogo con un tiro letal',()=>{
  const s=encounter()
  advanceTime(s,8)
  perform(s,'cycle load cycle aim')
  advanceTime(s,1)
  action(s,'fire')
  assert.ok(s.him.dead)
  const copy=structuredClone(s)
  advanceTime(s,3)
  action(s,'load')
  assert.deepEqual(s,copy)
})
test('herida, huida y refugio',()=>{
  const s=encounter()
  advanceTime(s,8)
  perform(s,'cycle load cycle aim')
  s.you.angle=.29
  action(s,'fire')
  assert.ok(s.him.wounded)
  assert.equal(s.phase,'leaving')
  const a=encounter()
  advanceTime(a,.72,{move:-1})
  action(a,'talk')
  assert.match(a.ending,/puerta/)
})

test('rendición tras escuchar el motivo de la deuda',()=>{
  const s=encounter()
  advanceTime(s,8)
  perform(s,'talk talk aim')
  assert.equal(s.phase,'yield')
  assert.ok(!s.him.raised)
  advanceTime(s,5)
  assert.equal(s.phase,'leaving')
})
test('el cobrador puede fallar ante un cambio de ritmo',()=>{
  const s=encounter()
  advanceTime(s,8)
  action(s,'aim')
  advanceTime(s,4.55)
  action(s,'aim')
  advanceTime(s,.6,{move:-1,run:true})
  assert.equal(s.him.chamber,'spent')
  assert.ok(!s.you.dead && !s.you.wounded)
})
test('mismo encuentro a 30 y 60 cuadros por segundo',()=>{
  for(const hz of [30,60]){
    const s=encounter()
    for(let i=0;i<hz*8;i++)step(s,{x:410,y:164,move:0},1/hz)
    assert.equal(s.phase,'talk')
    assert.ok(Math.abs(s.him.x-201)<1.1)
  }
})
