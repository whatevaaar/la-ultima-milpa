// Render selected frames with the real Three renderer. The test driver is built in memory only.
const { chromium } = require("playwright");
const { build } = require("esbuild");
const fs = require("node:fs");
const assert = require("node:assert/strict");
async function run() {
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
 import {createGame} from './umbral/patio.js'
 import {WebGPURenderer} from 'three/webgpu'
 const renderer=new WebGPURenderer({forceWebGL:true})
 let frame
 renderer.setAnimationLoop=fn=>{frame=fn}
 const draw=renderer.render.bind(renderer)
 renderer.render=(world,camera)=>world.updateMatrixWorld(true)
 const app=createGame(window,renderer,{update(){},layer(){}})
 await app.ready
 const {world,camera}=app
 let now=performance.now()
 function tick(n=1){while(n-->0)frame(now+=33)}
 function press(code,n){window.onkeydown({code});if(['KeyE','KeyG'].includes(code))for(let i=0;i<160&&(app.state.work||app.state.resting);i++)tick();tick(n);window.onkeyup({code})}
 function bargain(){
 press('KeyW',34)
 for(let i=0;i<350 && app.state.phase==='raid';i++){
 const a=app.actors.find(a=>!a.dead)
 app.player.yaw=Math.atan2(app.pos.x-a.x,app.pos.z-a.z);tick()
 if(document.querySelector('aside').textContent.includes('Entregar'))press('KeyE')
 }
 }
 function rest(){if(app.hand.visible)press('KeyQ');app.pos.set(-.75,1.58,4.12);app.player.yaw=0;app.player.pitch=-.065;press('KeyE');}
 function cook(){if(!app.state.cooking)return;for(let i=0;i<3;i++)press('KeyE');tick(60);press('KeyE');tick(60);press('KeyE');app.player.yaw=0;app.player.pitch=-.065;}
 function nightFixture(){cook();app.state.grain++;rest();bargain()}
 window.capture=async step=>{
 if(['brotes','cosecha'].includes(step)){
 app.state.grain=2;app.pos.set(3,1.58,-2.5);press('KeyE');press('KeyE');
 app.state.day=3;app.state.meals=2;app.state.encounters=['trade','trade','trade'];rest();
 app.pos.set(0,1.58,-6.94);press('KeyE');
 app.pos.set(3,1.58,-2.5);press('KeyE');
 if(step==='cosecha')rest();
 app.pos.set(1.75,1.58,-3.15);
 app.player.yaw=Math.atan2(app.pos.x-2.55,app.pos.z+2.42);app.player.pitch=step==='brotes'?-.65:-.35;tick();
 }
 if(step==='labor'){app.pos.set(0,1.58,-3.4);window.onkeydown({code:'KeyE'});tick(12);window.onkeyup({code:'KeyE'});}
 if(step==='hambre'){app.state.energy=.2;app.state.hunger=1;tick(400);window.onkeydown({code:'Tab',preventDefault(){}});}
 if(step==='arma-enfundada'){rest();tick(185);}
 if(step==='duelo-social'){app.state.kinOutcome='dead';app.state.kinAnswer='lie';app.state.people.hermano.alive=false;nightFixture();rest();tick(120);app.pos.set(-1.4,1.58,-3.1);app.player.yaw=Math.PI/2;app.player.pitch=-.12;tick();}
 if(step==='amenaza-dia'){app.state.light=3;tick(610);}
 if(step==='cama'){app.pos.set(-.75,1.58,4.12);app.player.yaw=Math.PI/2;app.player.pitch=-.18;tick();}
 if(step==='comal'){app.state.grain=1;app.pos.set(0,1.58,2.7);press('KeyE');for(let i=0;i<3;i++)press('KeyE');tick(60);}
 if(step==='puerta-rota'){
 app.pos.set(0,1.58,.8);app.player.yaw=0;press('KeyE');rest();
 for(let i=0;i<330 && app.state.barricade;i++)tick();
 app.pos.set(0,1.58,2.6);app.player.pitch=-.36;tick();
 }
 if(step==='jacinta-duelo'){
 rest();press('KeyQ');tick(186);const a=app.actors[0];
 app.player.yaw=Math.atan2(app.pos.x-a.x,app.pos.z-a.z);app.player.pitch=Math.atan2(1.16-app.pos.y,Math.hypot(app.pos.x-a.x,app.pos.z-a.z));
 window.onmousedown({button:0});tick(35);press('KeyQ');app.pos.set(.32,1.58,.8);app.player.yaw=0;app.player.pitch=0;tick();
 }
 if(step==='reloj'){window.onkeydown({code:'Tab',preventDefault(){}});tick()}
 if(step==='primer-encuentro'){
 rest();press('KeyQ');tick(185)
 }
 if(step==='barricada'){
 app.pos.set(0,1.58,1.2);app.player.yaw=0;press('KeyE');app.pos.set(0,1.58,2.7);tick()
 }
 if(step==='jacinta'){
 press('KeyW',49);app.player.yaw=Math.PI/2;app.player.pitch=-.15
 }
 if(step==='ofrenda'){
 app.player.yaw=0;press('KeyE');press('KeyE');app.player.yaw=Math.PI/2;tick(12)
 }
 if(step==='entrega'){
 press('KeyW',12);app.player.pitch=-.26
 app.player.yaw=Math.atan2(app.pos.x+2.8,app.pos.z+2.5);press('KeyE');tick(45)
 }
 if(step==='pozo'){
 app.player.yaw=Math.PI/2;press('KeyS',12);app.player.yaw=0;press('KeyW',15);app.player.pitch=-.28
 }
 if(step==='fachada'){app.player.yaw=Math.PI;app.player.pitch=.04}
 if(step==='guardia'){
 app.player.yaw=0
 press('KeyS',51);press('KeyE');nightFixture();press('KeyW',27);app.player.pitch=-.18;tick(14)
 }
 if(step==='luz'){
 press('KeyE');cook();rest();nightFixture();rest()
 press('KeyW',49);app.player.yaw=Math.PI/2;press('KeyW',10)
 app.player.yaw=Math.atan2(app.pos.x+2.8,app.pos.z+2.5);app.player.pitch=-.22;tick(24)
 }
 if(step==='noche'){
 app.player.yaw=Math.PI/2;press('KeyS',10);app.player.yaw=0
 press('KeyS',43);rest();press('KeyQ');tick(150)
 }
 if(step==='paso'){tick(14)}
 if(step==='trato'){
 press('KeyW',34)
 for(let i=0;i<180;i++){const a=app.actors[0];app.player.yaw=Math.atan2(app.pos.x-a.x,app.pos.z-a.z);tick();if(document.querySelector('aside').textContent.includes('Negarse'))break}
 }

 if(step==='tambor'){press('KeyR',14);press('ArrowRight',5);press('ArrowDown',5)}
 if(step==='siembra-humeda'){
 app.player.yaw=0;app.player.pitch=-.065;tick();
 app.pos.set(0,1.58,-3.4);press('KeyE');press('KeyE');
 app.pos.set(3,1.58,-2.5);press('KeyE');app.pos.set(1.75,1.58,-3.15);
 app.player.yaw=Math.atan2(app.pos.x-2.3,app.pos.z+2.42);app.player.pitch=-.69
 }
 if(step==='jarra-vacia'){
 app.player.yaw=0;app.player.pitch=-.065
 app.pos.set(-.45,1.58,2.47);press('KeyE');cook();
 app.player.yaw=Math.atan2(app.pos.x+2.46,app.pos.z-2.47);app.player.pitch=-.32
 }
 if(step==='noche-sin-agua'){nightFixture();app.pos.set(0,1.58,.8);app.player.pitch=-.12}
 if(step==='siembra-seca'){
 rest();app.pos.set(1.75,1.58,-3.15);
 app.player.yaw=Math.atan2(app.pos.x-2.3,app.pos.z+2.42);app.player.pitch=-.69
 }
 tick()
 draw(world,camera)
 return {cropChapter:app.state.cropChapter,sprout:app.plots[0].getObjectByName("Brote de maíz").visible,ripe:app.plots[0].getObjectByName("Maíz maduro").visible,wilted:app.plots[1].getObjectByName("Brote marchito").visible,drawn:app.hand.visible,memorial:world.getObjectByName("Tierra removida y cruz").visible,raidDaylight:app.state.raidDaylight,activeActors:app.actors.filter(a=>!a.dead).length,actor:app.actors[0].body.name,bar:app.state.barricade,carry:world.getObjectByName("Mano de trabajo").visible,gift:world.getObjectByName("Mazorca recibida").visible,phase:app.state.phase,field:app.state.field,round:app.cartridge.visible,angle:app.player.pitch,water:app.state.water,night:app.state.night,wet:app.plots[0].getObjectByName("Tierra húmeda").visible,dry:app.plots[0].getObjectByName("Tierra seca").visible,seeds:app.state.seeds,pos:[app.pos.x,app.pos.z]}
 }
 `,
    },
    bundle: true,
    minify: true,
    format: "esm",
    write: false,
  });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: Number(process.env.WIDTH || 960), height: Number(process.env.HEIGHT || 540) },
    });
    const failures = [];
    page.on("pageerror", (e) => failures.push(e.message));
    await page.route("**/*", (r) =>
      r.request().url().endsWith("juego.js")
        ? r.fulfill({
            contentType: "application/javascript",
            body: Buffer.from(outputFiles[0].contents),
          })
        : r.fulfill({
            contentType: "text/html",
            body: fs.readFileSync("index.html"),
          }),
    );
    await page.goto("http://localhost/?seed=5", {
      waitUntil: "commit",
      timeout: 70000,
    });
    await page.waitForFunction(
      () => typeof window.capture === "function",
      null,
      { timeout: 70000 },
    );
    await page.getByText("ENTRAR", { exact: true }).click();
    await page.waitForFunction(() => document.pointerLockElement !== null && document.querySelector("main").hidden);
    fs.mkdirSync("frames", { recursive: true });
    async function fresh(seed){
      await page.goto("http://localhost/?seed="+seed,{waitUntil:"commit",timeout:70000});
      await page.waitForFunction(()=>typeof window.capture==="function",null,{timeout:70000});
      await page.getByText("ENTRAR",{exact:true}).click();
      await page.waitForFunction(()=>document.pointerLockElement!==null && document.querySelector("main").hidden);
    }
    async function newScene(name){
      const status=await page.evaluate(n=>window.capture(n),name);
      if(name==="brotes"){assert.equal(status.cropChapter,1);assert.ok(status.sprout);assert.match(await page.locator("#daylight").innerText(),/semanas después/);}
      else if(name==="cosecha"){assert.equal(status.cropChapter,2);assert.ok(status.ripe&&status.wilted);assert.match(await page.locator("#daylight").innerText(),/meses después/);}
      else if(name==="labor"){assert.match(await page.locator("aside").innerText(),/Cortando/);assert.equal(status.field,5);}
      else if(name==="hambre"){assert.match(await page.locator("#cue").innerText(),/tiemblan/);assert.match(await page.locator("header").innerText(),/Fuerzas/);}
      else if(name==="arma-enfundada"){assert.equal(status.phase,"raid");assert.equal(status.drawn,false);}
      else if(name==="duelo-social"){assert.equal(status.phase,"day");assert.ok(status.memorial);}
      else if(name==="amenaza-dia"){assert.equal(status.phase,"raid");assert.ok(status.raidDaylight);}
      else if(name==="cama"){assert.match(await page.locator("aside").innerText(),/Acostarse/);}
      else if(name==="comal"){assert.match(await page.locator("aside").innerText(),/Voltear/);}
      else if(name==="puerta-rota"){
        assert.ok(await page.evaluate(()=>window.capture("puerta-rota-recheck")).then(s=>!s.bar));
      }else if(name==="jacinta-duelo"){
        assert.equal(status.phase,"night");assert.match(await page.locator("aside").innerText(),/Decir la verdad/);
        const dialog=await page.locator("footer").boundingBox(),choices=await page.locator("aside").boundingBox();
        assert.ok(dialog.y+dialog.height<=choices.y || dialog.x+dialog.width<=choices.x);
        assert.ok(dialog.y>page.viewportSize().height*.48);
      }else if(name==="reloj"){
        assert.equal(status.phase,"day");
        assert.match(await page.locator("header").innerText(),/Mañana/);
      }else if(name==="barricada"){
        assert.ok(status.bar);
        assert.match(await page.locator("aside").innerText(),/Quitar las tablas/);
      }else{
        assert.equal(status.phase,"raid");
        assert.equal(status.activeActors,1);
        assert.equal(status.actor,"Hermano");
      }
      assert.deepEqual(failures,[]);
      await page.screenshot({path:"frames/"+name+(page.viewportSize().width!==960?"-"+page.viewportSize().width:"")+".png",timeout:90000});
    }
    if(["arma-enfundada","duelo-social","amenaza-dia","cama","comal","barricada","primer-encuentro","reloj","jacinta-duelo","puerta-rota"].includes(process.env.FRAME)){
      await newScene(process.env.FRAME);return;
    }
    for (const name of [
      "casa",
      "jacinta",
      "ofrenda",
      "entrega",
      "pozo",
      "fachada",
      "guardia",
      "luz",
      "noche",
      "paso",
      "trato",
      "tambor",
    ]) {
      const status = await page.evaluate((n) => window.capture(n), name);
      console.log(name, status);
      assert.equal(
        status.phase,
        name === "guardia"
          ? "night"
          : ["noche", "paso", "trato", "tambor"].includes(name)
            ? "raid"
            : "day",
      );
      if (name === "casa") assert.ok(Math.abs(status.angle) < 0.2);
      if (name === "jacinta")
        assert.equal(await page.locator("footer").getAttribute("data-speaker"),"Jacinta");
      if (name === "ofrenda") assert.ok(status.carry);
      if (name === "entrega") assert.ok(status.gift);
      if (name === "luz") assert.equal(await page.locator("footer").getAttribute("data-speaker"),"Luz");
      if (name === "pozo")
        assert.match(await page.locator("aside").innerText(), /Sacar/);
      if (name === "guardia")
        assert.match(await page.locator("aside").innerText(), /guardia/);
      assert.equal(status.field, ["casa", "jacinta"].includes(name) ? 5 : 3);
      assert.deepEqual(failures, []);
      if (name === "tambor"){assert.ok(status.round);assert.match(await page.locator("#reload").innerText(),/Cargar/);}
      if(name==="trato") assert.match(await page.locator("aside").innerText(),/Negarse/);
      if(!process.env.FRAME || process.env.FRAME===name) await page.screenshot({
        timeout: 90000,
        path: "frames/" + name + ".png",
      });
      if(process.env.FRAME===name)return;
    }
    await page.goto("http://localhost/?seed=2", {waitUntil: "commit", timeout: 70000});
    await page.waitForFunction(() => typeof window.capture === "function", null, {timeout: 70000});
    await page.getByText("ENTRAR", {exact: true}).click();
    await page.waitForFunction(() => document.pointerLockElement !== null && document.querySelector("main").hidden);
    await page.evaluate(() => window.capture("casa"));
    for (const name of ["siembra-humeda", "jarra-vacia", "noche-sin-agua", "siembra-seca"]) {
      const status = await page.evaluate(n => window.capture(n), name);
      console.log(name, status);
      assert.equal(status.seeds, 1);
      assert.equal(status.water, name === "siembra-humeda" ? 1 : 0);
      assert.equal(status.phase, name === "noche-sin-agua" ? "night" : "day");
      assert.equal(status.wet, name !== "siembra-seca");
      assert.equal(status.dry, name === "siembra-seca");
      if (name === "noche-sin-agua") assert.equal(status.night, "water");
      assert.deepEqual(failures, []);
      await page.screenshot({timeout: 90000, path: "frames/" + name + ".png"});
    }

    await fresh(1);
    await newScene("primer-encuentro");
    await fresh(1);
    await newScene("barricada");
    await fresh(1);await newScene("reloj");
    await fresh(1);await newScene("labor");
    await fresh(1);await newScene("hambre");
    await fresh(1);await newScene("brotes");
    await fresh(1);await newScene("cosecha");
    await fresh(1);await newScene("jacinta-duelo");
    await fresh(1);await newScene("puerta-rota");
    await fresh(1);await newScene("comal");
    await fresh(1);await newScene("cama");
    await fresh(1);await newScene("amenaza-dia");
    await fresh(1);await newScene("duelo-social");
    await fresh(1);await newScene("arma-enfundada");
    await page.setViewportSize({width:520,height:340});
    for(const name of ["comal","cama","jacinta-duelo","cosecha"]){
      await fresh(1);await newScene(name);
      const boxes=await page.locator("footer,aside,#cue").evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}));
      assert.ok(boxes.every(([l,t,r,b])=>l>=0&&t>=0&&r<=520&&b<=340));
      await page.screenshot({path:"frames/"+name+"-520.png",timeout:90000});
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
