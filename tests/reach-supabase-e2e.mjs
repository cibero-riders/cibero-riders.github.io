import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import sharp from "sharp";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const password = "CI-only-password-123!";
async function user(email, admin) {
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(error);
  if (admin) { const result = await service.from("admin_users").insert({ user_id: data.user.id, display_name: "Test", role: "admin", is_active: true }); assert.ifError(result.error); }
  const jar = new Map();
  const client = createServerClient(url, anon, { cookies: { getAll: () => [...jar].map(([name,value]) => ({ name,value })), setAll: (entries) => entries.forEach(({ name,value }) => jar.set(name,value)) } });
  const login = await client.auth.signInWithPassword({ email, password }); assert.ifError(login.error);
  return { client, cookie: [...jar].map(([name,value]) => `${name}=${value}`).join("; ") };
}
const administrator = await user("reach-admin@example.invalid", true);
const regular = await user("reach-user@example.invalid", false);
const fakePng = await sharp({ create: { width:32, height:32, channels:3, background:"#4d2476" } }).png().toBuffer();
// Manual first-post flow: authenticated storage, persisted caption and 4:5 export.
const postUrl="http://127.0.0.1:3000/api/reach/post-ready/";
assert.equal((await fetch(postUrl)).status,401);
assert.equal((await fetch(postUrl,{headers:{Cookie:regular.cookie}})).status,403);
const postId="00000000-0000-4000-8000-000000000315";
const badImage=new FormData(); badImage.set("id","00000000-0000-4000-8000-000000000316"); badImage.set("brief","Imagine invalidă"); badImage.set("caption","Test"); badImage.set("image",new Blob(["not a PNG"],{type:"image/png"}),"invalid.png");
assert.equal((await fetch(postUrl,{method:"POST",headers:{Cookie:administrator.cookie},body:badImage})).status,400);
const largeImage=new FormData(); largeImage.set("id","00000000-0000-4000-8000-000000000317"); largeImage.set("brief","Imagine prea mare"); largeImage.set("caption","Test"); largeImage.set("image",new Blob([new Uint8Array(3000001)],{type:"image/png"}),"large.png");
assert.equal((await fetch(postUrl,{method:"POST",headers:{Cookie:administrator.cookie},body:largeImage})).status,400);
const postForm=new FormData(); postForm.set("id",postId); postForm.set("brief","Postare pentru parteneri"); postForm.set("caption","Pe traseu. La birou. Sau ambele."); postForm.set("image",new Blob([fakePng],{type:"image/png"}),"fixture.png");
const postSaved=await fetch(postUrl,{method:"POST",headers:{Cookie:administrator.cookie},body:postForm}); assert.equal(postSaved.status,200,await postSaved.clone().text());
const postRow=await administrator.client.from("reach_content").select("storage_path").eq("id",postId).single(); assert.ifError(postRow.error);
const storedOriginal=await administrator.client.storage.from("reach-media").download(postRow.data.storage_path); assert.ifError(storedOriginal.error); assert.deepEqual(Buffer.from(await storedOriginal.data.arrayBuffer()),fakePng);
const deniedPostImage=await regular.client.storage.from("reach-media").download(postRow.data.storage_path); assert.ok(deniedPostImage.error,"post image must remain private");
const postList=await (await fetch(postUrl,{headers:{Cookie:administrator.cookie}})).json(); const manualPost=postList.posts.find(item=>item.id===postId);
assert.equal(manualPost.caption,"Pe traseu. La birou. Sau ambele."); assert.equal(manualPost.hasImage,true);
const postEdit=new FormData(); postEdit.set("id",postId); postEdit.set("brief","Postare pentru parteneri"); postEdit.set("caption","Caption revizuit");
const edited=await fetch(postUrl,{method:"POST",headers:{Cookie:administrator.cookie},body:postEdit}); assert.equal(edited.status,200,await edited.clone().text());
const reopened=(await (await fetch(postUrl,{headers:{Cookie:administrator.cookie}})).json()).posts.find(item=>item.id===postId); assert.equal(reopened.caption,"Caption revizuit"); assert.equal(reopened.hasImage,true);
const postImage=`${postUrl}image/?id=${postId}&download=1`;
assert.equal((await fetch(postImage,{headers:{Cookie:regular.cookie}})).status,403);
const postExported=await fetch(postImage,{headers:{Cookie:administrator.cookie}}); assert.equal(postExported.status,200); const exportedMeta=await sharp(Buffer.from(await postExported.arrayBuffer())).metadata(); assert.equal(exportedMeta.width/exportedMeta.height,1);
for (const mode of ["contain","cover","original"]) { const res=await fetch(`${postImage}&mode=${mode}`,{headers:{Cookie:administrator.cookie}}); assert.equal(res.status,200); const meta=await sharp(Buffer.from(await res.arrayBuffer())).metadata(); assert.equal(meta.width/meta.height,mode==="original"?1:4/5); }

const masterUrl="http://127.0.0.1:3000/api/reach/master/";
const masterRequest=(method,cookie,body)=>fetch(masterUrl,{method,headers:{...(cookie?{Cookie:cookie}:{}),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
assert.equal((await masterRequest("GET","")).status,401);
assert.equal((await masterRequest("POST",regular.cookie,{title:"Master de test",content:"Text"})).status,403);
const longMaster="Un text editorial amplu. ".repeat(450); assert.ok(longMaster.length>6000 && longMaster.length<20000);
const masterSaved=await masterRequest("POST",administrator.cookie,{title:"Master de test",content:longMaster}); assert.equal(masterSaved.status,200,await masterSaved.clone().text());
const master=(await masterSaved.json()).master; const reopenedMasters=(await (await masterRequest("GET",administrator.cookie)).json()).masters; assert.equal(reopenedMasters.find(item=>item.id===master.id).body,longMaster);
assert.equal((await masterRequest("POST",administrator.cookie,{id:master.id,title:"Master actualizat",content:"Text actualizat."})).status,200);
assert.equal((await masterRequest("POST",administrator.cookie,{id:postId,title:"Altă categorie",content:"Nu modifica"})).status,400);
assert.equal((await masterRequest("POST",administrator.cookie,{title:"Prea lung",content:"a".repeat(20001)})).status,400);
const memoryUrl = "http://127.0.0.1:3000/api/reach/memory/";
async function memory(method, cookie, body) { return fetch(memoryUrl, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); }
assert.equal((await memory("GET", "")).status, 401);
assert.equal((await memory("PUT", regular.cookie, { text: "Test public", used: true })).status, 403);
const savedMemory = await memory("PUT", administrator.cookie, { text: "Exemplu public anterior", used: true });
assert.equal(savedMemory.status, 200, await savedMemory.clone().text());
const memoryKey = (await savedMemory.json()).key;
assert.equal((await memory("PUT", administrator.cookie, { key: memoryKey, text: "Exemplu editat", used: true })).status, 200);
assert.ok((await (await memory("GET", administrator.cookie)).json()).items.some((item) => item.key === memoryKey && item.value.text === "Exemplu editat"));
const base = "http://127.0.0.1:3000/api/reach/ai/";
async function request(method, cookie, body) { return fetch(base, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); }
const brief = { task: "content", language: "ro", brief: "Un mesaj informativ pentru curieri și parteneri locali." };
assert.equal((await request("POST", "", brief)).status, 401);
assert.equal((await request("POST", regular.cookie, brief)).status, 403);
const unauthorized = await regular.client.rpc("reserve_reach_ai_budget", { p_generation_id: "00000000-0000-0000-0000-000000000001", p_estimated_micros: 1, p_estimated_tokens: 1 });
assert.ok(unauthorized.error, "authenticated JWT must not execute financial RPC");
const created = await request("POST", administrator.cookie, brief);
assert.equal(created.status, 200, await created.clone().text());
const { generation } = await created.json(); assert.ok(generation.id);
const selection = { audience: "Toate categoriile", objective: "Informare", platforms: ["Facebook", "YouTube"], materials: ["Texte", "Calendar editorial"] };
assert.equal((await request("POST", administrator.cookie, { ...brief, selection: { ...selection, platforms: [] } })).status, 400);
const sessionId="00000000-0000-4000-8000-000000000428";
assert.equal((await request("POST",administrator.cookie,{...brief,selection,sessionId:"invalid"})).status,400);
const scoped = await request("POST", administrator.cookie, { ...brief, selection, sessionId });
assert.equal(scoped.status, 200);
const scopedDraft = (await scoped.json()).generation;
assert.deepEqual(scopedDraft.output.selection, selection);
assert.equal(scopedDraft.output.sessionId,sessionId);
const sameSession=await request("POST",administrator.cookie,{...brief,selection,sessionId});assert.equal(sameSession.status,200);
assert.equal((await sameSession.json()).generation.output.sessionId,sessionId);
for (const value of [...selection.platforms, ...selection.materials]) assert.ok(scopedDraft.output.content.includes(value));
assert.ok(!scopedDraft.output.content.includes("Instagram"));
assert.ok(!scopedDraft.output.content.includes("Scenarii video"));
assert.equal((await request("PUT", administrator.cookie, { id: generation.id, content: "Draft editat în test." })).status, 200);
const history = await request("GET", administrator.cookie); assert.equal(history.status, 200);
assert.ok((await history.json()).generations.some((draft) => draft.id === generation.id && draft.output.content === "Draft editat în test."));
const editorialUrl="http://127.0.0.1:3000/api/reach/editorial/";
const editorialRequest=(method,cookie,body)=>fetch(editorialUrl,{method,headers:{...(cookie?{Cookie:cookie}:{}),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
assert.equal((await editorialRequest("GET","")).status,401);
assert.equal((await editorialRequest("POST",regular.cookie,{generationId:generation.id})).status,403);
const approval=await editorialRequest("POST",administrator.cookie,{generationId:generation.id}); assert.equal(approval.status,200,await approval.clone().text());
const approved=(await approval.json()).draft; assert.equal(approved.body,"Draft editat în test.");
const reopenedEditorial=(await (await editorialRequest("GET",administrator.cookie)).json()).drafts.find(item=>item.id===approved.id); assert.equal(reopenedEditorial.body,"Draft editat în test."); assert.ok(reopenedEditorial.tags.includes(`generation:${generation.id}`));
assert.equal((await editorialRequest("POST",administrator.cookie,{generationId:generation.id,body:"falsificat"})).status,400);
const campaignResponse = await request("POST", administrator.cookie, { ...brief, task: "campaign" });
assert.equal(campaignResponse.status, 200, await campaignResponse.clone().text());
const campaign = (await campaignResponse.json()).generation;
assert.equal(campaign.output.provider, "simulated");
assert.ok(campaign.output.recommendations.length >= 2 && campaign.output.recommendations.length <= 5);
const postResponse = await request("POST", administrator.cookie, { ...brief, brief: `Platformă: Instagram; direcție: ${campaign.output.recommendations[0]}` });
assert.equal(postResponse.status, 200, await postResponse.clone().text());
const post = (await postResponse.json()).generation;
assert.notEqual(post.id, campaign.id);
assert.ok(post.output.recommendations.length >= 2 && post.output.recommendations.length <= 5);
const editedPost = `Postare individuală editată.\n\nDirecție vizuală aleasă: ${post.output.recommendations[0]}`;
assert.equal((await request("PUT", administrator.cookie, { id: post.id, content: editedPost })).status, 200);
assert.ok((await (await request("GET", administrator.cookie)).json()).generations.some((item) => item.id === post.id && item.output.content === editedPost));
if (process.env.TEST_MODE === "financial") {
  const reservations = await service.from("reach_ai_budget_reservations").select("status,actual_micros").eq("generation_id", generation.id);
  assert.ifError(reservations.error); assert.deepEqual(reservations.data, [{ status: "reconciled", actual_micros: 0 }]);
  // Only the disposable CI database is addressed by this test fixture.
  assert.equal(url, "http://127.0.0.1:54321");
  const sql = (statement) => execFileSync("psql", ["-h", "127.0.0.1", "-p", "54322", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-c", statement], { env: { ...process.env, PGPASSWORD: "postgres" }, stdio: "ignore" });
  sql(`do $$ declare rid uuid; begin
    perform set_config('request.jwt.claim.role','service_role',true);
    insert into public.reach_ai_generations(id,task_type,status,input_summary) values ('00000000-0000-0000-0000-000000000199','content','draft','CI interrupted generation');
    rid := public.reserve_reach_ai_budget('00000000-0000-0000-0000-000000000199',1,1);
    perform public.reconcile_reach_ai_budget(rid,null,null,false);
  end $$;`);
  const blockedHistory = await request("GET", administrator.cookie);
  assert.match((await blockedHistory.json()).financialBlock, /cost necunoscut/i);
  const blocked = await request("POST", administrator.cookie, brief);
  assert.equal(blocked.status, 503);
  assert.match((await blocked.json()).error, /cost necunoscut/i);
  const pending = await service.from("reach_ai_budget_reservations").select("id").eq("generation_id", "00000000-0000-0000-0000-000000000199").single();
  assert.ifError(pending.error);
  const recovered = await service.rpc("recover_reach_ai_budget", { p_reservation_id: pending.data.id, p_verified_micros: 0, p_verified_tokens: 0, p_evidence_ref: "resp_ci_fixture_123" });
  assert.ifError(recovered.error);
  const limit = await service.from("reach_ai_settings").update({ total_budget_micros: 0 }).eq("id", true); assert.ok(limit.error, "service role must not change financial limits");
  sql("update public.reach_ai_settings set total_budget_micros=0");
  assert.equal((await request("POST", administrator.cookie, brief)).status, 503);
}
console.log(`Reach Supabase HTTP integration passed (${process.env.TEST_MODE}).`);
