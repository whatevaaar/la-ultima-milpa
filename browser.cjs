const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    for(const [width,height] of [[1280,720],[844,390],[390,760],[568,320]]){
      const touch=width<1000
      const page=await browser.newPage({hasTouch:touch,viewport:{width,height}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(4500)
      await page.goto(process.env.GAME_URL||'http://127.0.0.1:5173/')
      const press=id=>page.locator('#'+id)[touch?'tap':'click']()
      await press('start')
      await page.getByText('El cobrador',{exact:true}).waitFor()
      await page.waitForTimeout(250)
      if(process.env.SHOTS)await page.screenshot({path:'patio-'+width+'.png'})
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('main button:not([hidden])')].every(b=>{
        const r=b.getBoundingClientRect()
        return r.width>=44 && r.height>=44 && r.left>=0 && r.bottom<=innerHeight+.5 && r.right<=innerWidth+.5
      })))
      await press('low')
      await page.getByText('Levantarse').waitFor()
      await press('low')
      await press('aim')
      await page.getByText(/Baje eso/).waitFor()
      await press('aim')
      await press('talk')
      await page.getByText('Tú',{exact:true}).waitFor()
      await press('talk')
      await page.getByText('Aceptar').waitFor()
      await press('decline')
      await page.getByText(/La deuda era/).waitFor()
      await press('pause')
      await press('reset')
      if(touch){
        const cdp=await page.context().newCDPSession(page)
        const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
        const pos=async(id,n)=>{
          const b=await page.locator(id).boundingBox()
          return {id:n,x:b.x+b.width/2,y:b.y+b.height/2}
        }
        const l=await pos('#stick',1),r=await pos('#aim',2)
        await send('touchStart',l)
        await send('touchStart',l,r)
        await send('touchMove',{...l,x:l.x+16,y:l.y-20},{...r,x:r.x+25,y:r.y-28})
        await page.waitForTimeout(180)
        await send('touchEnd')
        await page.getByText('Disparar',{exact:true}).waitFor()
        await press('talk')
      }else{
        await page.keyboard.down('w')
        await page.waitForTimeout(230)
        await page.keyboard.up('w')
        await page.locator('canvas').click({button:'right'})
        await page.locator('canvas').click()
      }
      await page.getByText('▮▮▯',{exact:true}).waitFor()
      assert.deepEqual(errors,[])
      console.log(width,height,'OK')
      await page.close()
    }
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
