import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './dist/server/index.js';
const cid='00000000000000000000000000000001';
const env={MCP_PUBLIC_ORIGIN:"https://example.invalid",MCP_AUTH_TOKEN:'synthetic-token-not-for-production-12345',OPENHANDS_API_KEY:'synthetic-api-key',APPROVED_REPOSITORY:'example/project',APPROVED_BRANCH:'main',VALIDATION_CONVERSATION_ID:cid};
env.OPENHANDS_KEY_A=env.OPENHANDS_API_KEY;
env.OPENHANDS_KEY_B="synthetic-other-key";
const entries=[{id:"a",type:"cloud",key_binding:"OPENHANDS_KEY_A",repository:"example/project",branch:"main",validation_conversation_id:cid},{id:"b",type:"cloud",key_binding:"OPENHANDS_KEY_B",repository:"example/other",branch:"main",validation_conversation_id:cid}];
env.INSTANCES_JSON=JSON.stringify(entries);
env.MCP_CLIENT_TOKEN_OWNER=env.MCP_AUTH_TOKEN;
env.MCP_CLIENT_TOKEN_LIMITED="synthetic-limited-token-123456789012345";
const ops=["connection_status","get_task_status","get_task_result","get_task_events"];
const clients=[{token_binding:"MCP_CLIENT_TOKEN_OWNER",grants:entries.map(e=>({instance_id:e.id,operations:ops}))},{token_binding:"MCP_CLIENT_TOKEN_LIMITED",grants:[{instance_id:"a",operations:["get_task_status"]}]}];
env.CLIENTS_JSON=JSON.stringify(clients);
async function invoke(name,args={},overrides={},headers={Authorization:'Bearer '+env.MCP_AUTH_TOKEN}){
 const r=await worker.fetch(new Request('https://example.invalid/mcp',{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:{instance_id:"a",...args}}})}),{...env,...overrides});
 return {status:r.status,body:await r.json()};
}
const payload=r=>JSON.parse(r.body.result.content[0].text);
test('spoofed Sites headers rejected',async()=>assert.equal((await invoke('connection_status',{}, {},{'oai-authenticated-user-id':'owner'})).status,401));
test('wrong bearer rejected',async()=>assert.equal((await invoke('connection_status',{}, {},{Authorization:'Bearer wrong'})).status,401));
test('missing scope rejected',async()=>assert.match(payload(await invoke('connection_status',{}, {INSTANCES_JSON:JSON.stringify([{...entries[0],branch:''}])})).error,/Scope not configured/));
test('execution disabled even with caller authorization',async t=>{t.mock.method(globalThis,'fetch',()=>assert.fail('network forbidden'));assert.match(payload(await invoke('start_task',{user_authorized:true,task:'test'})).error,/disabled/);});
for(const [label,repo,branch,ok] of [['valid','example/project','main',true],['wrong repo','other/project','main',false],['wrong branch','example/project','other',false],['missing branch','example/project',undefined,false]])test(label,async t=>{t.mock.method(globalThis,'fetch',async()=>Response.json([{id:cid,selected_repository:repo,selected_branch:branch}]));const r=await invoke('get_task_status',{conversation_id:cid});assert.equal(!r.body.result.isError,ok);});
test('result redacts API key',async t=>{t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('/events/')?{items:[{kind:'MessageEvent',source:'agent',llm_message:{content:[{type:'text',text:env.OPENHANDS_API_KEY}]}}]}:[{id:cid,selected_repository:'example/project',selected_branch:'main'}]));assert.equal(payload(await invoke('get_task_result',{conversation_id:cid})).messages[0],'[REDACTED]');});

test('two instances use distinct credentials and scope',async t=>{t.mock.method(globalThis,'fetch',async(url,opts)=>{const a=opts.headers.Authorization==='Bearer '+env.OPENHANDS_KEY_A;assert.ok(a||opts.headers.Authorization==='Bearer '+env.OPENHANDS_KEY_B);return Response.json([{id:cid,selected_repository:a?'example/project':'example/other',selected_branch:'main'}]);});for(const id of ['a','b'])assert.equal(payload(await invoke('get_task_status',{instance_id:id,conversation_id:cid})).instance_id,id);});
test('unknown instance rejected without network',async t=>{t.mock.method(globalThis,'fetch',()=>assert.fail('network forbidden'));assert.match(payload(await invoke('get_task_status',{instance_id:'unknown',conversation_id:cid})).error,/Unknown instance/);});
test('cross instance repository rejected',async t=>{t.mock.method(globalThis,'fetch',async()=>Response.json([{id:cid,selected_repository:'example/project',selected_branch:'main'}]));assert.match(payload(await invoke('get_task_status',{instance_id:'b',conversation_id:cid})).error,/outside/);});
test('duplicate instance rejected',async()=>assert.match(payload(await invoke('connection_status',{}, {INSTANCES_JSON:JSON.stringify([entries[0],entries[0]])})).error,/Invalid instance/));
test('list instances exposes no secrets',async()=>assert.deepEqual(payload(await invoke('list_instances')).instances,[{instance_id:'a',type:'cloud'},{instance_id:'b',type:'cloud'}]));

const limited={Authorization:"Bearer "+env.MCP_CLIENT_TOKEN_LIMITED};
test("limited client lists only granted instance",async()=>assert.deepEqual(payload(await invoke("list_instances",{}, {},limited)).instances,[{instance_id:"a",type:"cloud"}]));
test("cross-client instance denied before upstream",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_status",{instance_id:"b",conversation_id:cid},{},limited)).error,/Unknown instance/);});
test("operation denied before upstream",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_result",{conversation_id:cid},{},limited)).error,/not authorized/);});
test("limited client can read granted status",async t=>{t.mock.method(globalThis,"fetch",async()=>Response.json([{id:cid,selected_repository:"example/project",selected_branch:"main"}]));assert.equal(payload(await invoke("get_task_status",{conversation_id:cid},{},limited)).instance_id,"a");});
test("legacy token alone fails closed",async()=>assert.equal((await invoke("list_instances",{},{CLIENTS_JSON:undefined})).status,401));
test("duplicate client secrets fail closed",async()=>assert.equal((await invoke("list_instances",{},{MCP_CLIENT_TOKEN_LIMITED:env.MCP_CLIENT_TOKEN_OWNER})).status,401));
test("caller cannot grant itself access",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_status",{instance_id:"b",conversation_id:cid,grants:clients[0].grants},{},limited)).error,/Unknown instance/);});
test("empty grants deny all instances",async()=>assert.deepEqual(payload(await invoke("list_instances",{},{CLIENTS_JSON:JSON.stringify([{...clients[0],grants:[]}])})).instances,[]));

const eventArgs={conversation_id:cid,limit:2};
test("event pagination forwards opaque cursor and strips raw payload",async t=>{
 let pages=0;t.mock.method(globalThis,"fetch",async url=>{
 if(!url.includes("/events/"))return Response.json([{id:cid,selected_repository:"example/project",selected_branch:"main"}]);
 const q=new URL(url).searchParams;assert.equal(q.get("limit"),"2");pages++;
 assert.equal(q.get("page_id"),pages===1?null:"opaque&cursor");
 return Response.json({items:[{id:cid,kind:"ActionEvent",source:"agent",action:{secret:"private output"}}],next_page_id:pages===1?"opaque&cursor":null});
 });
 const first=payload(await invoke("get_task_events",eventArgs));assert.equal(first.next_page_id,"opaque&cursor");assert.equal(first.events[0].action,undefined);
 const second=payload(await invoke("get_task_events",{...eventArgs,page_id:first.next_page_id}));assert.equal(second.next_page_id,null);assert.equal(pages,2);
});
test("event limit rejected before network",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_events",{...eventArgs,limit:51})).error,/limit/);});
test("event cursor rejected before network",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_events",{...eventArgs,page_id:"x".repeat(1025)})).error,/cursor/);});
test("event operation denied before network",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_events",eventArgs,{},limited)).error,/not authorized/);});
test("event scope checked before event request",async t=>{t.mock.method(globalThis,"fetch",async url=>{assert.ok(!url.includes("/events/"));return Response.json([{id:cid,selected_repository:"other/project",selected_branch:"main"}]);});assert.match(payload(await invoke("get_task_events",eventArgs)).error,/outside/);});
test("repeated event cursor rejected",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.includes("/events/")?{items:[],next_page_id:"repeat"}:[{id:cid,selected_repository:"example/project",selected_branch:"main"}]));assert.match(payload(await invoke("get_task_events",{...eventArgs,page_id:"repeat"})).error,/cursor/);});

test("finish report recovered on second page",async t=>{let page=0;t.mock.method(globalThis,"fetch",async url=>{if(!url.includes("/events/"))return Response.json([{id:cid,selected_repository:"example/project",selected_branch:"main"}]);page++;return Response.json(page===1?{items:[{kind:"ConversationStateUpdateEvent",source:"environment"}],next_page_id:"second"}:{items:[{kind:"ActionEvent",source:"agent",tool_name:"finish",action:{message:"synthetic final report",private:"omit"}}]});});const p=payload(await invoke("get_task_result",{conversation_id:cid}));assert.equal(p.final_report,"synthetic final report");assert.equal(p.scanned_events,2);assert.equal(p.scan_complete,true);});
test("non-agent finish ignored",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.includes("/events/")?{items:[{kind:"ActionEvent",source:"environment",tool_name:"finish",action:{message:"not agent"}}]}:[{id:cid,selected_repository:"example/project",selected_branch:"main"}]));assert.equal(payload(await invoke("get_task_result",{conversation_id:cid})).final_report,null);});
test("result scan bounded to five pages",async t=>{let page=0;t.mock.method(globalThis,"fetch",async url=>Response.json(url.includes("/events/")?{items:[],next_page_id:String(++page)}:[{id:cid,selected_repository:"example/project",selected_branch:"main"}]));const p=payload(await invoke("get_task_result",{conversation_id:cid}));assert.equal(page,5);assert.equal(p.scan_complete,false);assert.equal(p.next_page_id,"5");});
test("result scan rejects cursor cycle",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.includes("/events/")?{items:[],next_page_id:"repeat"}:[{id:cid,selected_repository:"example/project",selected_branch:"main"}]));assert.match(payload(await invoke("get_task_result",{conversation_id:cid})).error,/cursor/);});

env.OPENHANDS_SESSION_KEY_A="synthetic-runtime-key";
const runtimeEntry={id:"a",type:"local",origin:"http://127.0.0.1:8000",key_binding:"OPENHANDS_SESSION_KEY_A",conversation_ids:[cid],validation_conversation_id:cid};
const runtimeEnv={INSTANCES_JSON:JSON.stringify([runtimeEntry])};
test("local runtime uses session header not Cloud bearer",async t=>{t.mock.method(globalThis,"fetch",async(url,opts)=>{assert.equal(url,"http://127.0.0.1:8000/api/conversations/"+cid);assert.equal(opts.headers["X-Session-API-Key"],env.OPENHANDS_SESSION_KEY_A);assert.equal(opts.headers.Authorization,undefined);assert.equal(opts.redirect,"error");return Response.json({id:cid,execution_status:"finished",secret:"omit"});});const p=payload(await invoke("get_task_status",{conversation_id:cid},runtimeEnv));assert.equal(p.execution_status,"finished");assert.equal(p.secret,undefined);});
test("runtime unknown conversation rejected before network",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_status",{conversation_id:"00000000000000000000000000000002"},runtimeEnv)).error,/outside/);});
test("remote runtime rejects cleartext origin",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("connection_status",{},{INSTANCES_JSON:JSON.stringify([{...runtimeEntry,type:"remote",origin:"http://example.invalid"}])})).error,/origin/);});
test("remote runtime event read uses configured HTTPS origin",async t=>{t.mock.method(globalThis,"fetch",async(url,opts)=>{assert.ok(url.startsWith("https://example.invalid/api/conversations/"));assert.equal(opts.headers.Authorization,undefined);return Response.json(url.includes("/events/")?{items:[{id:cid,kind:"ActionEvent",action:{secret:"omit"}}]}:{id:cid});});const p=payload(await invoke("get_task_events",{conversation_id:cid},{INSTANCES_JSON:JSON.stringify([{...runtimeEntry,type:"remote",origin:"https://example.invalid"}])}));assert.equal(p.source,"runtime");assert.equal(p.events[0].action,undefined);});

test("runtime result recovers finish without raw payload",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.endsWith("/agent_final_response")?{response:"runtime report",private:"omit"}:{id:cid}));const p=payload(await invoke("get_task_result",{conversation_id:cid},runtimeEnv));assert.equal(p.final_report,"runtime report");assert.equal(p.source,"runtime");assert.equal(p.conversation.scope_basis,"configured conversation allowlist");});
test("runtime result rejects unapproved conversation before network",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_result",{conversation_id:"00000000000000000000000000000002"},runtimeEnv)).error,/outside/);});

test("runtime cannot use Cloud credential binding",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_status",{conversation_id:cid},{INSTANCES_JSON:JSON.stringify([{...runtimeEntry,key_binding:"OPENHANDS_KEY_A"}])})).error,/credential binding/);});
test("Cloud and runtime cannot share credential value",async t=>{t.mock.method(globalThis,"fetch",()=>assert.fail("network forbidden"));assert.match(payload(await invoke("get_task_status",{conversation_id:cid},{INSTANCES_JSON:JSON.stringify([entries[0],{...runtimeEntry,id:"r"}]),OPENHANDS_SESSION_KEY_A:env.OPENHANDS_KEY_A})).error,/credentials must differ/);});
test("native runtime result redacts session key",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.endsWith("/agent_final_response")?{response:env.OPENHANDS_SESSION_KEY_A}:{id:cid}));assert.equal(payload(await invoke("get_task_result",{conversation_id:cid},runtimeEnv)).final_report,"[REDACTED]");});
test("native runtime result rejects invalid shape",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.endsWith("/agent_final_response")?{response:{text:"bad"}}:{id:cid}));assert.match(payload(await invoke("get_task_result",{conversation_id:cid},runtimeEnv)).error,/Unexpected runtime result/);});
test("native runtime empty result is not completion",async t=>{t.mock.method(globalThis,"fetch",async url=>Response.json(url.endsWith("/agent_final_response")?{response:""}:{id:cid}));assert.equal(payload(await invoke("get_task_result",{conversation_id:cid},runtimeEnv)).final_report,null);});
test("legacy endpoint denies untrusted configured origin",async()=>assert.equal((await invoke("list_instances",{},{MCP_PUBLIC_ORIGIN:"https://other.invalid"})).status,403));
test("legacy endpoint rejects foreign Origin",async()=>assert.equal((await invoke("list_instances",{},{},{Authorization:"Bearer "+env.MCP_AUTH_TOKEN,Origin:"https://other.invalid"})).status,403));
