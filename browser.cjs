const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    for(const touch of [false,true]){
      const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:390,height:760}:{width:1280,height:820}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(12000)
      await page.goto(process.env.GAME_URL||'http://127.0.0.1:5173/')
      if(touch)await page.locator('#start').tap()
      const press=async(key,code)=>touch?page.locator(['cycle','load'].includes(key)?'#mechanism':'#'+key).tap():page.keyboard.press(code)
      const text=async pattern=>page.getByText(pattern).first().waitFor()
      await press('cycle','r')
      await press('load','f')
      await text(/Abierto · cargado/)
      await press('cycle','r')
      await text(/Cerrado · cargado/)
      await text(/Vengo por/)
      if(process.env.SHOTS)await page.screenshot({path:touch?'movil.png':'deuda.png',fullPage:true})
      const canvas=page.locator('canvas')
      if(touch)await press('aim')
      else await canvas.click({button:'right'})
      await text(/Baje eso/)
      if(touch)await press('aim')
      else await canvas.click({button:'right'})
      await text(/Vengo por/)
      for(let i=0;i<4;i++)await press('talk','e')
      await text(/cumplir tu palabra/)
      await page.locator(touch?'#resume':'#restart').click()
      await text(/Reserva 3/)
      await press('cycle','r')
      await press('load','f')
      await press('cycle','r')
      const box=await canvas.boundingBox()
      const position={x:box.width*.72,y:box.height*164/243}
      if(touch){
        await canvas.tap({position})
        await press('aim')
      }else await canvas.click({button:'right',position})
      await text(/Baje eso/)
      await page.waitForTimeout(860)
      if(touch)await press('fire')
      else await canvas.click({position})
      await text(/casquillo/)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.deepEqual(errors,[])
      if(touch)await mobileChecks(page)
      await page.close()
      console.log(touch?'touch OK':'mouse OK')
    }
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})

async function mobileChecks(page){
  const first=page.locator('#resume')
  if(await first.isVisible())await first.tap()
  else{
    await page.locator('#pause').tap()
    await page.locator('#again').tap()
  }
  for(const [width,height] of [[320,568],[360,640],[430,932],[568,320],[667,375],[844,390],[915,412],[390,760]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(100)
    const layout=await page.evaluate(()=>{
      const boxes=[...document.querySelectorAll('button,section,#speech,#status')].map(b=>[b.id,b.getBoundingClientRect()]).filter(([,r])=>r.width)
      return boxes.filter(([id,r])=>r.top<0||r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||(!['speech','status'].includes(id) && r.height<43)).map(([id])=>id)
    })
    assert.deepEqual(layout,[],width+'x'+height+' '+layout)
    if(process.env.SHOTS && width===844)await page.screenshot({path:'horizontal.png'})
  }
  const cdp=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const center=async(id,n)=>{
    const r=await page.locator(id).boundingBox()
    return {id:n,x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const l=await center('#stick',1),r=await center('#aim',2)
  await send('touchStart',l)
  await send('touchStart',l,r)
  await send('touchMove',{...l,x:l.x+37},{...r,y:r.y+20})
  await page.waitForTimeout(200)
  assert.ok(await page.locator('#fire').isVisible())
  await send('touchEnd')
  await page.waitForTimeout(100)
  assert.equal(await page.locator('#stick span').evaluate(b=>b.style.transform),'')
  await page.locator('#pause').tap()
  await page.locator('#start').tap()
}
