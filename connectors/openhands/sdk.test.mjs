import test from "node:test";
import assert from "node:assert/strict";
import worker from "./dist/server/sdk.js";
const token="synthetic-client-token-123456789012345";
const env={MCP_CLIENT_TOKEN_A:token,CLIENTS_JSON:JSON.stringify([{token_binding:"MCP_CLIENT_TOKEN_A",grants:[]}])};
async function request(method,params={},headers={}){
 return worker.fetch(new Request("https://example.invalid/mcp",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",Accept:"application/json, text/event-stream",...headers},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})}),env);
}
test("SDK rejects unauthenticated requests",async()=>assert.equal((await request("tools/list",{}, {Authorization:"Bearer wrong"})).status,401));
test("SDK rejects foreign Origin",async()=>assert.equal((await request("tools/list",{}, {Origin:"https://other.invalid"})).status,403));
test("SDK legacy initialize",async()=>{const r=await request("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"synthetic",version:"1"}});assert.equal(r.status,200);assert.match(await r.text(),/thinknew-openhands/);});
test("SDK filters tool listing",async()=>{const r=await request("tools/list");assert.equal(r.status,200);const body=await r.text();assert.match(body,/list_instances/);assert.doesNotMatch(body,/get_task_result/);});
