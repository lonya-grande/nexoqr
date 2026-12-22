import {createClient} from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";
const URL_PROJECT=Deno.env.get("SUPABASE_URL")!;
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin=createClient(URL_PROJECT,SERVICE,{auth:{persistSession:false,autoRefreshToken:false}});
const cors={"Access-Control-Allow-Origin":"https://lonya-grande.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
async function rpc(action:string,body:Record<string,unknown>={}){const r=await admin.rpc("nexo_push_admin",{p_action:action,p_body:body});if(r.error)throw new Error(r.error.message);return r.data}
function equal(a:string,b:string){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
function uuid(s:unknown):s is string{return typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)}
function endpoint(s:unknown):s is string{if(typeof s!=="string"||s.length>2000)return false;try{const u=new URL(s);const h=u.hostname;return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.hash&&u.pathname.length>1&&(["fcm.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com"].includes(h)||/^[a-z0-9.-]+\.notify\.windows\.com$/.test(h))}catch{return false}}
function subscription(s:any){return !!s&&endpoint(s.endpoint)&&typeof s.keys?.p256dh==="string"&&/^[A-Za-z0-9_-]{87}$/.test(s.keys.p256dh)&&typeof s.keys?.auth==="string"&&/^[A-Za-z0-9_-]{22}$/.test(s.keys.auth)}
async function material(init=false){let m=await rpc("material");if(init&&!m.publicKey){const k=webpush.generateVAPIDKeys();m=await rpc("init",k)}return m}
async function send(sub:any,payload:any,m:any){if(!subscription(sub)||!m.publicKey||!m.privateKey)return 400;try{const result=await webpush.sendNotification(sub,JSON.stringify(payload),{TTL:120,urgency:"high",timeout:8000,vapidDetails:{subject:"https://lonya-grande.github.io/nexoqr/",publicKey:m.publicKey,privateKey:m.privateKey}});return result.statusCode}catch(e:any){return Number.isInteger(e?.statusCode)?e.statusCode:0}}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try{
  const raw=await req.text();if(raw.length>16000)return reply({error:"Solicitud demasiado grande"},413);const body=JSON.parse(raw);if(!body||typeof body.action!=="string")return reply({error:"Acción inválida"},400);
  if(body.action==="dispatch"){
   const supplied=req.headers.get("x-nexo-dispatch")||"";if(!/^[a-f0-9]{64}$/.test(supplied))return reply({error:"No autorizado"},401);
   const m=await material();if(typeof m.dispatch!=="string"||!equal(supplied,m.dispatch))return reply({error:"No autorizado"},401);
   const items=await rpc("claim");const results=await Promise.all(items.map(async (item:any)=>{const code=await send(item.subscription,item.payload,m);await rpc("finish",{id:item.id,attempt:item.attempt,code});return code>=200&&code<300}));
   return reply({ok:true,claimed:items.length,sent:results.filter(Boolean).length});
  }
  const bearer=req.headers.get("Authorization");if(!bearer?.startsWith("Bearer "))return reply({error:"Inicia sesión"},401);
  const {data:{user},error}=await admin.auth.getUser(bearer.slice(7));if(error||!user)return reply({error:"Sesión inválida"},401);
  if(!uuid(body.business))return reply({error:"Negocio inválido"},400);
  const base={user:user.id,business:body.business,endpoint:body.endpoint??null};
  if(body.action==="key"){
   await rpc("status",base);const m=await material(true);return reply({publicKey:m.publicKey});
  }
  if(body.action==="status")return reply(await rpc("status",base));
  if(body.action==="register"){
   if(!subscription(body.subscription))return reply({error:"Servicio de notificaciones no compatible o suscripción inválida"},400);
   return reply(await rpc("register",{...base,endpoint:body.subscription.endpoint,subscription:{endpoint:body.subscription.endpoint,keys:{p256dh:body.subscription.keys.p256dh,auth:body.subscription.keys.auth}}}));
  }
  if(body.action==="unregister"){if(!endpoint(body.endpoint))return reply({error:"Dispositivo inválido"},400);return reply(await rpc("unregister",base))}
  if(body.action==="test"){
   if(!endpoint(body.endpoint))return reply({error:"Dispositivo inválido"},400);
   const sub=await rpc("test",base),m=await material();
   const code=await send(sub,{title:"PideGo Business",body:"Aviso de prueba de notificaciones",tag:"nexoqr-test"},m);
   return reply({ok:code>=200&&code<300,code});
  }
  return reply({error:"Acción inválida"},400);
 }catch(e:any){const msg=String(e?.message||"");if(/Negocio no autorizado|Push aún no habilitado|Máximo 10|Dispositivo no registrado|Suscripción inválida/.test(msg))return reply({error:msg},400);return reply({error:"No se pudo completar la operación"},500)}
});