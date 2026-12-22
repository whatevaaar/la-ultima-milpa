import {season,play,choices} from './season.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const run=(s,list)=>list.split(' ').reduce((a,k)=>play(a,k),s)
test('no hay gastos dobles ni deuda',()=>{
  const s=run(season(0),'eat eat plant visit give')
  assert.deepEqual([s.corn,s.stage],[0,'visit'])
  assert.equal(play(s,'give'),s)
})
test('dos noches sin tortillas terminan la partida',()=>{
  assert.equal(run(season(1),'visit deny dark listen next visit deny dark listen').stage,'lost')
})
test('Petra salva un costal y un fallo pierde la siembra',()=>{
  const s=run({...season(0),corn:3},'eat plant visit give dark listen next plant visit deny dark listen')
  assert.equal(play(s,'hide').corn,3)
  assert.equal(play(play(s,'aim'),'fire',0).corn,1)
  assert.equal(play(play(s,'aim'),'fire',50).corn,3)
})
test('Jacinto devuelve semilla y Tomás resguarda el grano',()=>{
  const s=run(season(1),'eat plant visit deny dark listen next plant visit give dark listen')
  assert.equal(s.corn,3)
  const end=run(s,'next eat visit give dark listen hide')
  assert.deepEqual([end.stage,end.corn],['end',1])
})
test('recorre todas las decisiones de cuatro semillas',()=>{
  function explore(s,raids){
    assert.ok(s.corn>=0 && s.day<=3)
    if(s.stage==='raid') raids++
    if(s.stage==='end') assert.equal(raids,1)
    const options=choices(s)
    if(!options.length) assert.ok(['end','lost'].includes(s.stage))
    for(const k of options){
      explore(play(s,k,50),raids)
      if(k==='fire') explore(play(s,k,0),raids)
    }
  }
  for(let i=0;i<4;i++) explore(season(i),0)
})

test('la señal protege reservas a costa de la siembra solo en redada',()=>{
  const s={...season(2),day:2,stage:'listen',memory:[false,false],planted:true}
  assert.equal(run(s,'warn hide').corn,2)
  assert.equal(play(s,'warn').planted,false)
  assert.equal(play({...s,day:1},'warn').planted,true)
})
