const {chromium}=require('playwright')
const assert=require('node:assert/strict')

async function smoke(){
  const origin='http://127.0.0.1:5173'
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      if(new URL(route.request().url()).origin===origin) return route.continue()
      errors.push(route.request().url())
      return route.abort()
    })
    await page.goto(origin)
    await page.getByRole('button',{name:'ENTRAR',exact:true}).click({timeout:20000})
    await page.waitForFunction(()=>document.pointerLockElement && document.querySelector('footer').textContent)
    await page.keyboard.press('e')
    await page.getByText('El costal',{exact:true}).waitFor({timeout:5000})
    assert.deepEqual(errors,[])
    await page.route('**/juego.js',route=>route.abort())
    await page.reload()
    await page.getByRole('button',{name:'REINTENTAR CON WEBGL2'}).waitFor({timeout:3000})
    console.log('Inicio, partida y recuperación verificados')
  } finally {await browser.close()}
}
smoke().catch(error=>{console.error(error);process.exitCode=1})
