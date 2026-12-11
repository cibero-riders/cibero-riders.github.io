import assert from "node:assert/strict";
import { chromium } from "playwright";

// Refuse to run against any shared environment or with live AI enabled.
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, "http://127.0.0.1:54321");
assert.equal(process.env.REACH_AI_LIVE_ENABLED, "false");
assert.equal(process.env.REACH_AI_FINANCIAL_BACKEND, "disabled");
const base = "http://127.0.0.1:3000";
const browser = await chromium.launch({headless:true});
try {
  const context = await browser.newContext({viewport:{width:1280,height:800}});
  const page = await context.newPage();
  page.on("pageerror",error=>console.error("Browser error:",error.message));
  await page.goto(`${base}/reach/login/`);
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill("reach-admin@example.invalid");
  await page.getByLabel("Parolă").fill("CI-only-password-123!");
  await page.getByRole("button",{name:"Autentificare"}).click();
  try { await page.waitForURL(/\/reach\/?$/, {timeout:15000}); } catch (error) { console.error("Login page URL:",page.url()); console.error("Login feedback:",await page.locator("output").textContent()); await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-login-failure.png`}); throw error; }
  await page.goto(`${base}/reach/intelligence/`);
  await page.getByText("Descoperă teme editoriale",{exact:true}).click();
  await page.getByLabel("Categorie",{exact:true}).selectOption("reflexiv");
  await page.getByLabel("Format sugerat").selectOption("carousel");
  await page.getByLabel("Public țintă",{exact:true}).fill("Curieri de test");
  await page.getByRole("button",{name:"Sugerează teme"}).click();
  await page.getByText("Sugestii simulate, pentru testare.").waitFor();
  assert.equal(await page.getByRole("button",{name:"Editează și selectează"}).count(),3);
  await page.getByRole("button",{name:"Respinge"}).first().click();
  await page.getByRole("button",{name:"Editează și selectează"}).first().click();
  assert.ok((await page.getByLabel("Titlu sau idee proprie").inputValue()).length > 2);
  await page.getByLabel("Titlu sau idee proprie").fill("Idee browser CI");
  await page.getByLabel("Unghi și brief").fill("Un brief editorial fictiv pentru testare.");
  await page.getByRole("button",{name:"Salvează ideea"}).click();
  await page.getByText("Idei salvate",{exact:true}).waitFor();
  await page.reload();
  await page.getByText("Descoperă teme editoriale",{exact:true}).click();
  await page.getByText("Idei salvate",{exact:true}).click();
  await page.getByText("Idee browser CI",{exact:true}).waitFor();
  await page.getByRole("button",{name:"Folosește"}).click();
  assert.equal(await page.getByLabel("Unghi editorial",{exact:false}).inputValue(),"Idee browser CI");
  assert.equal(await page.getByLabel("Brief opțional",{exact:false}).inputValue(),"Un brief editorial fictiv pentru testare.");
  await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-desktop.png`,fullPage:true});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.getByText("Descoperă teme editoriale",{exact:true}).isVisible());
  await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-mobile.png`,fullPage:true});
  await context.close();
  console.log("Authenticated Topic Discovery browser flow passed in isolated Supabase.");
} finally { await browser.close(); }
