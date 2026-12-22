const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try{
    for(const touch of [false,true]){
      const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:375,height:667}:{width:1280,height:720}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('http://127.0.0.1:5173/')
      const click=touch?'tap':'click'
      const canvas=page.locator('canvas')
      const box=await canvas.boundingBox()
      await canvas[click]({position:{x:box.width*.34,y:box.height*.69}})
      await page.getByText(/Dos costales/).waitFor({timeout:5000})
      await page.locator('#sound')[click]()
      await page.locator('nav button').last()[click]()
      await page.getByText(/Hay huellas/).waitFor({timeout:6000})
      for(const label of ['Tarde','Noche','Mañana']){
        await page.locator('#time')[click]()
        await page.getByText(label,{exact:true}).waitFor({timeout:2000})
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.deepEqual(errors,[])
      console.log(touch?'touch OK':'mouse OK')
      await page.close()
    }
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
