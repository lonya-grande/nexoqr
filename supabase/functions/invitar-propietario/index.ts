import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
Deno.serve(async req => {
 const cors={"Access-Control-Allow-Origin":"https://lonya-grande.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try {
 const url=Deno.env.get("SUPABASE_URL")!, anon=Deno.env.get("SUPABASE_ANON_KEY")!, secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const auth=req.headers.get("Authorization");if(!auth?.startsWith("Bearer "))return reply({error:"No autorizado"},401);
 const caller=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data:{user},error}=await caller.auth.getUser(auth.slice(7));if(error||!user)return reply({error:"No autorizado"},401);
 const role=await caller.rpc("es_administrador");if(role.error||role.data!==true)return reply({error:"Acceso reservado al administrador"},403);
 const {email,negocio_id}=await req.json();if(typeof email!=="string"||!email.includes("@")||typeof negocio_id!=="string"||!/^[0-9a-f-]{36}$/i.test(negocio_id))return reply({error:"Datos inválidos"},400);
 const admin=createClient(url,secret,{auth:{persistSession:false}});
 const b=await admin.from("negocios").select("id,propietario_id").eq("id",negocio_id).single();if(b.error||!b.data||b.data.propietario_id)return reply({error:"Negocio inexistente o ya asignado"},409);
 const invited=await admin.auth.admin.inviteUserByEmail(email.trim(),{redirectTo:"https://lonya-grande.github.io/nexoqr/conexion/"});if(invited.error)return reply({error:"No se pudo enviar la invitación: "+invited.error.message},400);
 const assigned=await admin.from("negocios").update({propietario_id:invited.data.user.id}).eq("id",negocio_id).is("propietario_id",null).select("id").single();
 if(assigned.error){return reply({error:"Invitación enviada, pero asignación pendiente. Revisa el usuario en Supabase."},409)}
 return reply({ok:true});
 }catch{return reply({error:"Error interno"},500)}
});