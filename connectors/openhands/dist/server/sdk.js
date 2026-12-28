import {Server,createMcpHandler} from "@modelcontextprotocol/server";
import {authenticated,dispatch,redact,content,toolList} from "./index.js";
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname!=="/mcp")return new Response(null,{status:404});
  const host=req.headers.get("Host");
  if(host&&host!==url.host)return new Response(null,{status:403});
  const origin=req.headers.get("Origin");
  if(origin&&origin!==url.origin)return new Response(null,{status:403});
  const principal=await authenticated(req,env);
  if(!principal)return new Response(null,{status:401,headers:{"Cache-Control":"no-store"}});
  const visible=toolList.filter(t=>t.name==="list_instances"||principal.grants.some(g=>g.operations.includes(t.name)));
  const handler=createMcpHandler(()=>{
    const server=new Server({name:"thinknew-openhands",version:"0.3.0"},{capabilities:{tools:{}}});
    server.setRequestHandler("tools/list",async()=>({tools:visible}));
    server.setRequestHandler("tools/call",async request=>{
      try{return content(redact(await dispatch(request.params.name,request.params.arguments??{},env,principal),env));}
      catch(e){return content(redact({error:String(e.message)},env),true);}
    });
    return server;
  },{maxRequestBodySize:32768,responseMode:"auto"});
  return handler.fetch(req);
}};
