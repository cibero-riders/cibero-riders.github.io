import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServerClient } from "@supabase/ssr";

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
  page.on("console",message=>{if(message.type()==="error")console.error("Browser console:",message.text());});
  page.on("requestfailed",request=>{if(request.url().includes("127.0.0.1:3000"))console.error("Local resource failed:",new URL(request.url()).pathname,request.failure()?.errorText);});
  await page.goto(`${base}/reach/intelligence/`);
  await page.waitForURL(/\/reach\/login\/?$/);
  const jar = new Map();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:entries=>entries.forEach(({name,value})=>jar.set(name,value))}});
  const login = await supabase.auth.signInWithPassword({email:"reach-admin@example.invalid",password:"CI-only-password-123!"});
  assert.ifError(login.error);
  assert.ok(jar.size > 0);
  await context.addCookies([...jar].map(([name,value])=>({name,value,url:base})));
  await page.goto(`${base}/reach/intelligence/`);
  await page.waitForLoadState("networkidle");
  const topics = page.locator("details").filter({has:page.getByText("Descoperă teme editoriale",{exact:true})});
  await topics.locator("summary").first().click();
  await topics.locator("select").nth(0).selectOption("reflexiv");
  await topics.locator("select").nth(1).selectOption("carousel");
  await topics.locator("input").first().fill("Curieri de test");
  await page.getByRole("button",{name:"Sugerează teme"}).click();
  try { await page.getByText("Sugestii simulate, pentru testare.").waitFor({timeout:10000}); } catch (error) { console.error("Topic status:",await topics.innerText()); console.error("Script resources:",await page.evaluate(()=>performance.getEntriesByType("resource").filter(x=>x.name.includes("/_next/")).map(x=>({path:new URL(x.name).pathname,duration:x.duration})))); await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-generation-failure.png`,fullPage:true}); throw error; }
  assert.equal(await page.getByRole("button",{name:"Editează și selectează"}).count(),3);
  await page.getByRole("button",{name:"Respinge"}).first().click();
  await page.getByRole("button",{name:"Editează și selectează"}).first().click();
  assert.ok((await topics.locator("input").nth(1).inputValue()).length > 2);
  await topics.locator("input").nth(1).fill("Idee browser CI");
  await topics.locator("textarea").fill("Un brief editorial fictiv pentru testare.");
  await page.getByRole("button",{name:"Salvează ideea"}).click();
  await page.getByText("Idei salvate",{exact:true}).waitFor();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.getByText("Descoperă teme editoriale",{exact:true}).click();
  await page.getByText("Idei salvate",{exact:true}).click();
  await page.getByText("Idee browser CI",{exact:true}).waitFor();
  await page.getByText("Idee browser CI",{exact:true}).locator("..").getByRole("button",{name:"Folosește"}).click();
  assert.equal(await page.getByPlaceholder("Perspectiva sau mesajul principal").inputValue(),"Idee browser CI");
  assert.equal(await page.getByPlaceholder("Adaugă context și detalii, dacă dorești.").inputValue(),"Un brief editorial fictiv pentru testare.");
  await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-desktop.png`,fullPage:true});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.getByText("Descoperă teme editoriale",{exact:true}).isVisible());
  await page.screenshot({path:`${process.env.RUNNER_TEMP}/topic-mobile.png`,fullPage:true});
  await context.close();
  console.log("Authenticated Topic Discovery browser flow passed in isolated Supabase.");
} finally { await browser.close(); }
