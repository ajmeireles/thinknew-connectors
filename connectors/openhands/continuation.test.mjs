import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import worker from "./dist/server/index.js";
const cid="00000000000000000000000000000001", leaf="00000000000000000000000000000002", approval="00000000000000000000000000000003";
const prompt="Synthetic approved continuation", model="synthetic/model", origin="https://runtime.example.invalid", binding="OPENHANDS_SESSION_KEY_A", token="synthetic-client-token-123456789012345", key="synthetic-session-key";
const entry={id:"a",type:"remote",origin,key_binding:binding,conversation_ids:[cid],validation_conversation_id:cid,approved_model:model,max_budget_usd:0.01};
const conversation={id:cid,leaf_event_id:leaf,archived_at:null,execution_status:"finished",runtime_info:{runtime_status:"available"},agent:{llm:{model}},max_budget_per_run:0.01};
function setup(t,{row={},state={},reply=200,grant=true,enabled=true,record=true,instance=entry,beforePost=()=>{}}={}){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec(readFileSync(new URL("./migrations/0001_continuation_approvals.sql",import.meta.url),"utf8"));
 const values={approval_id:approval,principal:"MCP_CLIENT_TOKEN_A",instance_id:"a",origin,key_binding:binding,conversation_id:cid,leaf_event_id:leaf,task_sha256:createHash("sha256").update(prompt).digest("hex"),model,max_budget_usd:0.01,expires_at:Date.now()+60000,used_at:null,...row};
 if(record)db.prepare("INSERT INTO continuation_approvals VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").run(...Object.values(values));
 const env={MCP_PUBLIC_ORIGIN:"https://connector.example.invalid",CONTINUATION_ENABLED:enabled?"true":"false",APPROVAL_DB:{prepare(sql){return {bind(...args){return {async run(){return {meta:db.prepare(sql).run(...args)}}}}}}},INSTANCES_JSON:JSON.stringify([instance]),[binding]:key,MCP_CLIENT_TOKEN_A:token,CLIENTS_JSON:JSON.stringify([{token_binding:"MCP_CLIENT_TOKEN_A",grants:[{instance_id:"a",operations:grant?["continue_task"]:["get_task_status"]}]}])};
 let reads=0,posts=0;
 t.mock.method(globalThis,"fetch",async(url,opts)=>{
   assert.equal(opts.headers["X-Session-API-Key"],key);assert.equal(opts.redirect,"error");
   if(opts.method==="POST"){beforePost();posts++;assert.equal(url,origin+"/api/conversations/"+cid+"/events");assert.deepEqual(JSON.parse(opts.body),{role:"user",content:[{type:"text",text:prompt}],run:true});if(reply==="timeout")throw Error("network");if(reply==="invalid-json")return new Response("{invalid",{status:200,headers:{"Content-Type":"application/json"}});if(reply==="empty-body")return new Response(null,{status:204});if(reply==="false-success")return Response.json({success:false},{status:200});if(reply==="missing-success")return Response.json({},{status:200});if(reply==="wrong-success-type")return Response.json({success:"true"},{status:200});return Response.json({success:reply===200},{status:reply});}
   reads++;assert.equal(url,origin+"/api/conversations/"+cid);return Response.json({...conversation,...state});
 });
 return {db,env,counts:()=>[reads,posts],async call(args={}){
   const req=new Request("https://connector.example.invalid/mcp",{method:"POST",headers:{Authorization:"Bearer "+token},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"continue_task",arguments:{instance_id:"a",conversation_id:cid,approval_id:approval,task:prompt,...args}}})});
   const result=(await (await worker.fetch(req,env)).json()).result;return JSON.parse(result.content[0].text);
 }};
}
test("approved continuation submits exactly once, concurrent duplicate denied",async t=>{
 const x=setup(t);const results=await Promise.all([x.call(),x.call()]);assert.equal(results.filter(r=>r.submission==="accepted").length,1);assert.equal(results.filter(r=>/already used/.test(r.error??"")).length,1);assert.equal(x.counts()[1],1);assert.ok(x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at);
});
for(const [label,opts] of [
 ["no record",{record:false}],["expired",{row:{expires_at:0}}],["consumed",{row:{used_at:1}}],
 ["wrong principal",{row:{principal:"MCP_CLIENT_TOKEN_OTHER"}}],["wrong instance",{row:{instance_id:"b"}}],
 ["wrong origin",{row:{origin:"https://other.invalid"}}],["wrong binding",{row:{key_binding:"OPENHANDS_SESSION_KEY_B"}}],
 ["wrong conversation",{row:{conversation_id:leaf}}],["wrong leaf",{row:{leaf_event_id:cid}}],
 ["wrong hash",{row:{task_sha256:"0".repeat(64)}}],["wrong approved model",{row:{model:"other/model"}}],["budget ceiling exceeded",{row:{max_budget_usd:0.001}}],
 ["disabled",{enabled:false}],["no grant",{grant:false}],
 ["running",{state:{execution_status:"running"}}],["paused",{state:{execution_status:"paused"}}],
 ["archived",{state:{archived_at:"synthetic"}}],["unavailable",{state:{runtime_info:{runtime_status:"unavailable"}}}],
 ["missing revision",{state:{leaf_event_id:null}}],["wrong runtime model",{state:{agent:{llm:{model:"other/model"}}}}],
 ["uncapped",{state:{max_budget_per_run:null}}]
])test("continuation denies "+label,async t=>{const x=setup(t,opts);assert.ok((await x.call()).error);assert.equal(x.counts()[1],0);if(label==="disabled"||label==="no grant")assert.equal(x.counts()[0],0);});
test("caller cannot change approved prompt",async t=>{const x=setup(t);assert.match((await x.call({task:"Unapproved"})).error,/Approval missing/);assert.equal(x.counts()[1],0);});
for(const [reply,expected] of [[409,/not saved/],[429,/saved but run not started/],[500,/inspect existing events/],["timeout",/outcome unknown/]])test("continuation HTTP "+reply+" consumes approval without resend",async t=>{const x=setup(t,{reply});assert.match((await x.call()).error,expected);assert.match((await x.call()).error,/already used/);assert.equal(x.counts()[1],1);});
for(const [reply,expected] of [
 ["invalid-json",/outcome unknown/],["empty-body",/outcome unknown/],
 ["false-success",/Unexpected submission response/],["missing-success",/Unexpected submission response/],
 ["wrong-success-type",/Unexpected submission response/]
])test("continuation malformed 2xx "+reply+" consumes approval without resend",async t=>{
 const x=setup(t,{reply});
 assert.match((await x.call()).error,expected);
 assert.ok(x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at);
 assert.match((await x.call()).error,/already used/);
 assert.equal(x.counts()[1],1);
});
test("one approval per runtime conversation leaf",async t=>{const x=setup(t);assert.throws(()=>x.db.prepare("INSERT INTO continuation_approvals SELECT ?,principal,instance_id,origin,key_binding,conversation_id,leaf_event_id,task_sha256,model,max_budget_usd,expires_at,used_at FROM continuation_approvals").run(leaf),/UNIQUE/);});
test("missing ledger denies before runtime access",async t=>{const x=setup(t);delete x.env.APPROVAL_DB;assert.match((await x.call()).error,/disabled/);assert.deepEqual(x.counts(),[0,0]);});
test("Cloud continuation is not inferred from runtime contract",async t=>{const x=setup(t,{instance:{id:"a",type:"cloud",key_binding:"OPENHANDS_KEY_A",repository:"example/project",branch:"main",validation_conversation_id:cid}});assert.match((await x.call()).error,/unsupported/);assert.deepEqual(x.counts(),[0,0]);});
test("ledger failure never sends message or exposes raw error",async t=>{const x=setup(t);x.env.APPROVAL_DB={prepare(){throw Error("synthetic private database diagnostics");}};assert.equal((await x.call()).error,"Approval ledger unavailable; no submission attempted.");assert.equal(x.counts()[1],0);});

test("ledger denies expired approval despite stale application clock",async t=>{
 const realNow=Date.now();
 t.mock.method(Date,"now",()=>realNow-120000);
 const x=setup(t,{row:{expires_at:realNow-1000}});
 assert.match((await x.call()).error,/expired/);
 assert.equal(x.counts()[1],0);
 assert.equal(x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at,null);
});
test("ledger timestamps consumption using its own millisecond clock",async t=>{
 const realNow=Date.now();
 t.mock.method(Date,"now",()=>realNow-120000);
 const x=setup(t,{row:{expires_at:realNow+60000}});
 const ledgerTime=()=>x.db.prepare("SELECT CAST(strftime('%s','now') AS INTEGER)*1000 + CAST(substr(strftime('%f','now'),4,3) AS INTEGER) AS ms").get().ms;
 const before=ledgerTime();
 assert.equal((await x.call()).submission,"accepted");
 const after=ledgerTime();
 const used=x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at;
 assert.ok(used>=before&&used<=after,"consumption must use the ledger clock");
 assert.equal(x.counts()[1],1);
});


test("noncanonical approval conversation and leaf identifiers fail closed",async t=>{
 const dashed=id=>id.replace(/^(........)(....)(....)(....)(............)$/,"$1-$2-$3-$4-$5");
 const x=setup(t,{row:{conversation_id:dashed(cid),leaf_event_id:dashed(leaf)}});
 assert.match((await x.call()).error,/Approval missing/);
 assert.equal(x.counts()[1],0);
 assert.equal(x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at,null);
});

test("characterization: external leaf mutation after preflight is not guarded by direct POST",async t=>{
 let upstreamLeaf=leaf;
 const x=setup(t,{beforePost:()=>{upstreamLeaf="00000000000000000000000000000004";}});
 const result=await x.call();
 assert.notEqual(upstreamLeaf,leaf);
 assert.equal(result.submission,"accepted");
 assert.deepEqual(x.counts(),[1,1]);
 assert.ok(x.db.prepare("SELECT used_at FROM continuation_approvals").get().used_at);
});
