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
        document.pointerLockElement &&
        document.querySelector("aside").textContent.includes("Sal al patio"),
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
    await page.keyboard.press("e");
    await page.keyboard.press("e");
    await walkUntil("s", "Hacer tortillas");
    await page.keyboard.press("e");
    await page.getByText(/Ya comiste hoy/).waitFor();
    for (let day = 1; day <= 3; day++) {
      await page.keyboard.press("n");
      console.log(await page.locator("body").innerText());
      if (day < 3) {
        await page.getByText("E · Amanecer", { exact: true }).waitFor();
        await page.keyboard.press("e");
      }
    }
    await page
      .getByText("E · Entregar maíz", { exact: true })
      .waitFor({ timeout: 90000 });
    await page.screenshot({ path: "raid.jpg" });
    await page.keyboard.press("e");

    await page.getByText("El camino", { exact: true }).waitFor();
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
