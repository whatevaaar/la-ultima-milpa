const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    for(const touch of [false,true]){
      const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:375,height:667}:{width:1280,height:720}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(7500)
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5173/')
      const click=touch?'tap':'click'
      const tap=id=>page.locator('#'+id)[click]()
      async function press(id){
        await tap(id)
        const night=['dark','stash'].includes(id)
        if(night)await tap('watch')
        if(!night && !['plant','eat'].includes(id))return
        await page.locator('dialog').waitFor()
        if(process.env.SHOTS && !touch)await page.screenshot({path:id+'.png'})
        await page.locator('#grid button').first()[click]()
        await tap('undo')
        assert.ok(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
        for(let i=0;i<50 && !await page.locator('#finish').isVisible();i++){
          await page.locator('#help').evaluate(b=>b.click())
        }
        await tap('finish')
        if(night)await tap('listen')
      }
      await page.locator('canvas')[click]({position:{x:35,y:65}})
      await press('sound')
      await page.getByText('Sonido · sí').waitFor()
      await press('sound')
      await page.getByText('Sonido · no').waitFor()
      await press('sound')
      const seed=await page.locator('#seed').innerText()
      let raids=0
      for(let i=1;i<=3;i++){
        if(i!==1) await press('eat')
        await press('plant')
        await press('visit')
        await page.locator('aside').waitFor()
        if(process.env.SHOTS && !touch && i===1) await page.screenshot({path:'visita.png',fullPage:true})
        await press(i===1?'give':'deny')
        await press('dark')
        await page.locator('#hide,#next,#repeat').first().waitFor()
        if(await page.locator('#hide').count()){
          raids++
          if(process.env.SHOTS && !touch) await page.screenshot({path:'redada.png',fullPage:true})
          if(touch || i===2) await press('hide')
          else {
            await press('aim')
            await press('fire')
          }
        }
        if(i<3)await press('next')
      }
      assert.equal(raids,1)
      await page.getByText('Tres noches en pie').waitFor()
      assert.ok(await page.locator('blockquote').innerText())
      assert.match(await page.locator('article p').innerText(),/Tiempo en pantalla/)
      await press('repeat')
      assert.equal(await page.locator('#seed').innerText(),seed)
      await press('plant')
      await press('visit')
      await press('give')
      await press('dark')
      await press('next')
      await press('visit')
      await press('deny')
      await press('stash')
      await page.locator('#hide,#repeat').first().waitFor()
      if(await page.locator('#hide').count())await press('hide')
      await page.getByText('La casa vacía').waitFor()
      await press('new')
      assert.notEqual(await page.locator('#seed').innerText(),seed)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.deepEqual(errors,[])
      console.log(touch?'touch OK':'mouse OK')
      await page.close()
    }
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
