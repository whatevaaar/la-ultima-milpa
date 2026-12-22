import {task,change,hint,solved,runs,rotate} from './tasks.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
for(const kind of ['plant','eat','watch']){
  test(kind+' · todas las jornadas se pueden resolver tras errores',()=>{
    for(let day=1;day<=3;day++)for(let seed=0;seed<60;seed++){
      const t=task(kind,seed,day)
      assert.deepEqual(t,task(kind,seed,day))
      assert.equal(solved(t),false)
      change(t,-1)
      assert.equal(t.steps,0)
      for(let i=0;i<8;i++)change(t,i)
      for(let i=0;i<t.board.length&&!solved(t);i++)hint(t)
      assert.ok(solved(t))
    }
  })
}
test('acepta cualquier patrón que cumpla todas las pistas',()=>{
  assert.equal(runs([1,1,0,1]),'2 1')
  assert.ok(solved({kind:'watch',n:2,board:[1,0,0,1],goal:[0,1,1,0]}))
  assert.equal(rotate(8),1)
})
