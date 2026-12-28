import {Server,createMcpHandler} from "@modelcontextprotocol/server";
import {authenticated,dispatch,redact,content,visibleTools} from "./index.js";
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname!=="/mcp")return new Response(null,{status:404});
  if(typeof env.MCP_PUBLIC_ORIGIN!=="string"||url.origin!==env.MCP_PUBLIC_ORIGIN)return new Response(null,{status:403});
  const host=req.headers.get("Host");
  if(host&&host!==url.host)return new Response(null,{status:403});
  const origin=req.headers.get("Origin");
  if(origin&&origin!==url.origin)return new Response(null,{status:403});
  const principal=await authenticated(req,env);
  if(!principal)return new Response(null,{status:401,headers:{"Cache-Control":"no-store"}});
  const visible=visibleTools(env,principal);
  const handler=createMcpHandler(()=>{
    const server=new Server({name:"thinknew-openhands",version:"0.3.0"},{capabilities:{tools:{}}});
    server.setRequestHandler("tools/list",async()=>({tools:visible}));
    server.setRequestHandler("tools/call",async request=>{
      try{return content(redact(await dispatch(request.params.name,request.params.arguments??{},env,principal),env));}
      catch(e){return content(redact({error:String(e.message)},env),true);}
    });
    return server;
  },{maxRequestBodySize:32768,responseMode:"auto"});
  const response=await handler.fetch(req);
  const headers=new Headers(response.headers);headers.set("Cache-Control","no-store");
  return new Response(response.body,{status:response.status,headers});
}};

