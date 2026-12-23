const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function smoke() {
  const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:5173";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: [
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--disable-dev-shm-usage",
    ],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 520, height: 340 },
    });
    const errors = [];
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => console.log(e.message));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (route) => {
      if (new URL(route.request().url()).origin === origin)
        return route.continue();
      errors.push(route.request().url());
      return route.abort();
    });
    await page.goto(origin + "/?seed=5");
    await page
      .getByRole("button", { name: "ENTRAR", exact: true })
      .click({ timeout: 20000 });
    await page.waitForFunction(
      () =>
        document.pointerLockElement && document.querySelector("main").hidden,
    );
    async function walkUntil(key, text) {
      await page.keyboard.down(key);
      console.log("walk", text);
      await page.waitForFunction(
        (t) => document.querySelector("aside").textContent.includes(t),
        text,
      );
      await page.keyboard.up(key);
      console.log("arrived", text);
    }
    await page.screenshot({ path: "day.jpg" });
    await walkUntil("w", "Cortar");
    for(let i=0;i<2;i++){
      await page.keyboard.press("e");
      await page.waitForFunction(()=>document.querySelector("aside").textContent.includes("Cortando"));
      await page.waitForFunction(()=>document.querySelector("aside").textContent.includes("Cortar"));
    }
    await walkUntil("s", "Preparar tortilla");
    await page.keyboard.press("e");
    for(let i=0;i<3;i++)await page.keyboard.press("e");
    await page.waitForFunction(()=>{const t=document.querySelector("aside").textContent;return t.includes("Se está dorando")&&t.includes("Voltear");});
    await page.keyboard.press("e");
    await page.waitForFunction(()=>{const t=document.querySelector("aside").textContent;return t.includes("Se está dorando")&&t.includes("Retirar");});
    await page.keyboard.press("e");
    await page.getByText(/Tortilla cocida/).waitFor();
    console.log("comal cocido");
    await page.keyboard.down("s");
    await page.waitForFunction(()=>!document.querySelector("aside").textContent.includes("Ya comiste hoy"));
    await page.keyboard.up("s");
    await walkUntil("a", "Acostarse");
    await page.keyboard.press("e");
    await page.locator("footer[data-speaker=\"Hombre del patio\"]").waitFor();
    await page.screenshot({ path: "raid.jpg" });
    // A remote E or N is no longer a safe way to bypass an encounter.
    await page.keyboard.press("e");
    await page.keyboard.press("n");
    assert.equal(await page.locator("main").evaluate(n=>n.hidden),true);
    assert.deepEqual(errors, []);
    await page.route("**/juego.js", (route) => route.abort());
    await page.reload();
    await page
      .getByRole("button", { name: "REINTENTAR CON WEBGL2" })
      .waitFor({ timeout: 3000 });
    console.log("Inicio, partida y recuperación verificados");
  } finally {
    await browser.close();
  }
}
smoke().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
