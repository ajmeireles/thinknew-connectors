// Agent Server v1.73.1 only. Approval records are provisioned by a trusted
// operator outside MCP. No creation, resume, retry, or model changes here.
const uuid=/^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i;
const compact=x=>x.replaceAll("-","").toLowerCase();
const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,"0")).join("");
export async function continueRuntime({a,selected,env,principal,c,path,status,key}){
  if(typeof a.task!=="string"||!a.task.trim()||a.task.length>8000||typeof a.approval_id!=="string"||!uuid.test(a.approval_id))throw Error("Invalid continuation request.");
  const cfg=selected.runtime;
  if(c.archived_at!==null||!["idle","finished"].includes(c.execution_status)||c.runtime_info?.runtime_status!=="available")throw Error("Runtime not eligible for continuation.");
  if(typeof c.leaf_event_id!=="string"||!uuid.test(c.leaf_event_id))throw Error("Missing runtime revision.");
  if(c.current_model_id!=null||typeof cfg.approved_model!=="string"||!cfg.approved_model||c.agent?.llm?.model!==cfg.approved_model)throw Error("Runtime model not approved.");
  if(!Number.isFinite(cfg.max_budget_usd)||cfg.max_budget_usd<=0||!Number.isFinite(c.max_budget_per_run)||c.max_budget_per_run<=0||c.max_budget_per_run>cfg.max_budget_usd)throw Error("Runtime budget not approved.");
  // One atomic durable mutation. The exact prompt, principal, runtime and leaf
  // are bound to this approval. A consumed approval is never put back.
  // SQLite's 'now' is stable within a statement; use the ledger clock for
  // both the expiry predicate and the consumption audit timestamp.
  const ledgerNow="(CAST(strftime('%s','now') AS INTEGER)*1000 + CAST(substr(strftime('%f','now'),4,3) AS INTEGER))";
  let result;
  try{result=await env.APPROVAL_DB.prepare(`UPDATE continuation_approvals
    SET used_at = ${ledgerNow}
    WHERE approval_id = ? AND principal = ? AND instance_id = ?
      AND origin = ? AND key_binding = ? AND conversation_id = ?
      AND leaf_event_id = ? AND task_sha256 = ? AND model = ?
      AND max_budget_usd >= ? AND expires_at > ${ledgerNow} AND used_at IS NULL`)
    .bind(compact(a.approval_id),principal.token_binding,selected.id,cfg.origin,cfg.key_binding,
      compact(a.conversation_id),compact(c.leaf_event_id),await hash(a.task),cfg.approved_model,c.max_budget_per_run).run();}
  catch{throw Error("Approval ledger unavailable; no submission attempted.");}
  if(result?.meta?.changes!==1)throw Error("Approval missing, stale, expired or already used.");
  let response;
  try{
    response=await fetch(cfg.origin+path+"/events",{method:"POST",headers:{"X-Session-API-Key":key,"Content-Type":"application/json",Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(20000),body:JSON.stringify({role:"user",content:[{type:"text",text:a.task}],run:true})});
  }catch{throw Error("Submission outcome unknown; inspect existing events. Do not retry.");}
  if(response.status===409)throw Error("Runtime conflict: message not saved; approval consumed. Do not retry automatically.");
  if(response.status===429)throw Error("Message saved but run not started; approval consumed. Do not resend.");
  if(!response.ok)throw Error("Submission HTTP "+response.status+"; inspect existing events. Do not retry.");
  let data;try{data=await response.json();}catch{throw Error("Submission outcome unknown; inspect existing events. Do not retry.");}
  if(data?.success!==true)throw Error("Unexpected submission response; inspect existing events. Do not retry.");
  return {conversation:status,submission:"accepted",note:"Message accepted, not execution completed. Use read-only status and events."};
}
