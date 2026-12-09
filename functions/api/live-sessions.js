const HOUR=3600000;
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Pragma":"no-cache"}});
const clean=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
function youtubeUrl(value){try{const u=new URL(value),h=u.hostname.replace(/^www\./,"").toLowerCase();let id="";if(u.protocol!=="https:")return "";if(h==="youtu.be")id=u.pathname.split("/").filter(Boolean)[0]||"";else if(["youtube.com","m.youtube.com","youtube-nocookie.com"].includes(h)){if(u.pathname==="/watch")id=u.searchParams.get("v")||"";else if(/^\/(live|embed|shorts)\//.test(u.pathname))id=u.pathname.split("/")[2]||"";}return /^[A-Za-z0-9_-]{11}$/.test(id)?u.href:"";}catch{return "";}}
function facebookUrl(value){try{const u=new URL(value),h=u.hostname.replace(/^www\./,"").toLowerCase();if(u.protocol!=="https:"||!["facebook.com","m.facebook.com","fb.watch"].includes(h))return "";if(h==="fb.watch")return u.href;if(!/^\/(?:[^/]+\/videos\/\d+|watch|reel\/\d+|share\/v\/[^/]+)\/?$/.test(u.pathname))return "";return u.href;}catch{return "";}}
export async function onRequest({request,env}){
 if(!["GET","POST"].includes(request.method))return reply({error:"অনুরোধ গ্রহণযোগ্য নয়।"},405);
 const url=env.SUPABASE_URL,service=env.SUPABASE_SERVICE_ROLE_KEY,anon=env.SUPABASE_ANON_KEY;
 if(!url||!service||!anon)return reply({error:"সার্ভারের Supabase সেটিংস পাওয়া যায়নি।"},503);
 const serviceHeaders={apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"};
 const authorization=request.headers.get("Authorization")||"";
 const authenticate=async()=>{
  if(!authorization.startsWith("Bearer "))return null;
  const r=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:authorization}});
  if(!r.ok)return null;return await r.json();
 };
 const isAdmin=async()=>{
  if(!authorization.startsWith("Bearer "))return false;
  const r=await fetch(url+"/rest/v1/rpc/is_portal_admin",{method:"POST",headers:{apikey:anon,Authorization:authorization,"Content-Type":"application/json"},body:"{}"});
  return r.ok&&(await r.json())===true;
 };
 const audit=async(sessionId,actor,role,action,details={})=>{
  try{
   const r=await fetch(url+"/rest/v1/portal_live_audit",{method:"POST",headers:{...serviceHeaders,Prefer:"return=minimal"},body:JSON.stringify({session_id:sessionId||null,actor_id:actor.id,actor_role:role,action,details})});
   return r.ok;
  }catch{return false;}
 };
 try{
  if(request.method==="GET"){
   const user=await authenticate(),admin=user?await isAdmin():false;
   const sessionFields=admin
    ?"id,title,origin,description,started_by,started_by_role,started_by_name,youtube_url,facebook_url,is_live,lifecycle_state,paused_at,portal_visible,is_featured,started_at,ended_at,portal_expires_at"
    :"id,title,origin,description,started_by_name,youtube_url,facebook_url,is_live,portal_visible,is_featured,started_at,ended_at,portal_expires_at";
   let q="/rest/v1/portal_live_sessions?select="+sessionFields+"&order=is_featured.desc,started_at.desc";
   if(!admin)q+="&portal_visible=eq.true&lifecycle_state=neq.paused&lifecycle_state=neq.deleted&or=(is_live.eq.true,portal_expires_at.gt."+encodeURIComponent(new Date().toISOString())+")";
   const r=await fetch(url+q,{headers:serviceHeaders});
   if(!r.ok)return reply({error:"লাইভ তালিকা পাওয়া যায়নি। migration চালানো হয়েছে কি না যাচাই করুন।"},503);
   const sessions=await r.json();
   if(!admin)return reply({ok:true,sessions});
   const settingsRes=await fetch(url+"/rest/v1/portal_live_settings?id=eq.1&select=representative_live_enabled",{headers:serviceHeaders});
   const auditRes=await fetch(url+"/rest/v1/portal_live_audit?select=id,session_id,actor_id,actor_role,action,details,created_at&order=created_at.desc&limit=100",{headers:serviceHeaders});
   const settingsRows=settingsRes.ok?await settingsRes.json():[];
   const settings=settingsRows[0]||{representative_live_enabled:false,configuration_error:true};
   const logs=auditRes.ok?await auditRes.json():[];
   const repsRes=await fetch(url+"/rest/v1/portal_reporters?active=eq.true&select=user_id,full_name,reporter_post,live_enabled&order=full_name.asc",{headers:serviceHeaders});
   const representatives=repsRes.ok?await repsRes.json():[];
   return reply({ok:true,sessions,settings,audit:logs,representatives});
  }
  const user=await authenticate();if(!user)return reply({error:"প্রথমে লগইন করুন।"},401);
  const admin=await isAdmin(),input=await request.json();
  let profile=null;
  if(!admin){
   const p=await fetch(url+"/rest/v1/portal_reporters?user_id=eq."+encodeURIComponent(user.id)+"&active=eq.true&select=user_id,full_name,live_enabled",{headers:serviceHeaders});
   if(!p.ok)return reply({error:"প্রতিনিধির অনুমোদন যাচাই করা যায়নি।"},503);
   profile=(await p.json())[0]||null;
   if(!profile)return reply({error:"আপনার প্রতিনিধি অ্যাকাউন্ট সক্রিয় নেই।"},403);
  }
  const actor={id:user.id},role=admin?"admin":"representative";
  if(input.action==="start"){
   const title=clean(input.title,160),origin=clean(input.origin,180),description=clean(input.description,1200);
   const ytRaw=clean(input.youtube_url,500),fbRaw=clean(input.facebook_url,500);
   const policyVersion="live-policy-2026-12-08";
   if(input.policy_accepted!==true||input.policy_version!==policyVersion)return reply({error:"লাইভ সম্প্রচার নীতিমালা পড়ে সম্মতি দিন।"},400);
   const yt=ytRaw?youtubeUrl(ytRaw):"",fb=fbRaw?facebookUrl(fbRaw):"";
   if(title.length<5||origin.length<2||description.length<10)return reply({error:"লাইভের শিরোনাম, কোথা থেকে লাইভ করছেন এবং কমপক্ষে ১০ অক্ষরের সংক্ষিপ্ত বিবরণ বাধ্যতামূলক।"},400);
   if((ytRaw&&!yt)||(fbRaw&&!fb)||(!yt&&!fb))return reply({error:"অন্তত একটি বৈধ HTTPS YouTube অথবা Facebook Live লিংক দিন।"},400);
   if(!admin){
    if(profile.live_enabled===false)return reply({error:"অ্যাডমিন আপনার লাইভ করার অনুমতি সাময়িকভাবে বন্ধ রেখেছেন।"},403);
    const settingsRes=await fetch(url+"/rest/v1/portal_live_settings?id=eq.1&select=representative_live_enabled",{headers:serviceHeaders});
    if(!settingsRes.ok)return reply({error:"লাইভের বৈশ্বিক সেটিংস যাচাই করা যায়নি।"},503);
    const setting=(await settingsRes.json())[0];
    if(!setting)return reply({error:"লাইভের বৈশ্বিক সেটিংস পাওয়া যায়নি; নিরাপত্তার কারণে নতুন লাইভ বন্ধ রাখা হয়েছে।"},503);
    if(setting.representative_live_enabled===false)return reply({error:"অ্যাডমিন সাময়িকভাবে প্রতিনিধিদের নতুন লাইভ শুরু বন্ধ রেখেছেন।"},403);
   }
   const name=admin?clean(user.user_metadata?.full_name||user.email||"অ্যাডমিন",160):profile.full_name;
   const payload={title,origin,description,started_by:user.id,started_by_role:role,started_by_name:name,youtube_url:yt,facebook_url:fb,is_live:true,portal_visible:true,is_featured:false,started_at:new Date().toISOString(),ended_at:null,portal_expires_at:null,lifecycle_state:"live",policy_accepted_at:new Date().toISOString(),policy_version:policyVersion};
   const r=await fetch(url+"/rest/v1/portal_live_sessions",{method:"POST",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify(payload)});
   if(!r.ok){const detail=await r.text();if(detail.includes("portal_live_one_active_session_per_owner")||detail.includes("duplicate key"))return reply({error:"আপনার একটি লাইভ ইতিমধ্যে চলছে। আগে সেটি শেষ করুন।"},409);return reply({error:"নতুন লাইভ সেশন তৈরি হয়নি। প্রয়োজনীয় migration চালানো হয়েছে কি না যাচাই করুন।"},503);}
   const session=(await r.json())[0];
   const auditLogged=await audit(session.id,actor,role,"session_started",{title,origin,description,destinations:{youtube:!!yt,facebook:!!fb}});
   return reply({ok:true,session,audit_logged:auditLogged,audit_warning:!auditLogged,message:"লাইভ সেশন পোর্টালে যুক্ত হয়েছে। মনে রাখবেন, এই ফিচারটি আপনার দেওয়া Facebook/YouTube লাইভ লিংক প্রদর্শন করে; এটি নিজে থেকে ক্যামেরা চালু বা প্ল্যাটফর্মে সম্প্রচার শুরু করে না."+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  const sessionId=clean(input.session_id,64);
  if(input.action==="end"){
   if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(sessionId))return reply({error:"সঠিক লাইভ সেশন নির্বাচন করুন।"},400);
   const get=await fetch(url+"/rest/v1/portal_live_sessions?id=eq."+encodeURIComponent(sessionId)+"&select=id,started_by,started_by_role,is_live",{headers:serviceHeaders});
   if(!get.ok)return reply({error:"লাইভ সেশন যাচাই করা যায়নি।"},503);
   const session=(await get.json())[0];if(!session||!session.is_live)return reply({error:"এই লাইভটি সক্রিয় নেই অথবা আগেই শেষ হয়েছে।"},409);
   if(!admin&&session.started_by!==user.id){try{await audit(sessionId,actor,role,"unauthorized_stop_attempt",{session_owner:session.started_by});}catch{}return reply({error:"নিরাপত্তার কারণে অন্য প্রতিনিধির লাইভ আপনি বন্ধ করতে পারবেন না।"},403);}
   const now=new Date(),expires=new Date(now.getTime()+24*HOUR);
   const r=await fetch(url+"/rest/v1/portal_live_sessions?id=eq."+encodeURIComponent(sessionId)+"&is_live=eq.true&lifecycle_state=in.(live,paused)",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify({is_live:false,lifecycle_state:"ended",ended_at:now.toISOString(),portal_expires_at:expires.toISOString(),updated_at:now.toISOString()})});
   if(!r.ok)return reply({error:"লাইভ শেষের সময় সংরক্ষণ হয়নি।"},503);
   const rows=await r.json();if(!rows.length)return reply({error:"এই লাইভটি ইতিমধ্যে শেষ হয়েছে।"},409);
   const auditLogged=await audit(sessionId,actor,role,"session_ended",{ended_at:now.toISOString(),ended_by:role});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:"লাইভ শেষ হয়েছে। পোর্টালে আরও ২৪ ঘণ্টা থাকবে; এরপর স্বয়ংক্রিয়ভাবে লুকানো হবে। মূল Facebook/YouTube ভিডিও মুছবে না।"+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  if(!admin)return reply({error:"এই নিয়ন্ত্রণ শুধু অ্যাডমিনের জন্য।"},403);
  if(input.action==="pause"||input.action==="resume"||input.action==="delete"){
   if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(sessionId))return reply({error:"সঠিক লাইভ সেশন নির্বাচন করুন।"},400);
   if(input.action==="delete"&&input.confirm_delete!=="DELETE")return reply({error:"স্থায়ীভাবে মুছতে DELETE নিশ্চিতকরণ প্রয়োজন।"},400);
   const expected=input.action==="pause"?"live":input.action==="resume"?"paused":"in.(live,paused,ended)";
   const now=new Date(),expires=new Date(now.getTime()+24*HOUR);
   const patch=input.action==="pause"
    ?{lifecycle_state:"paused",paused_at:now.toISOString(),paused_by:user.id,updated_at:now.toISOString()}
    :input.action==="resume"
     ?{lifecycle_state:"live",resumed_at:now.toISOString(),resumed_by:user.id,updated_at:now.toISOString()}
     :{lifecycle_state:"deleted",is_live:false,portal_visible:false,is_featured:false,ended_at:now.toISOString(),portal_expires_at:now.toISOString(),retired_at:now.toISOString(),retired_by:user.id,updated_at:now.toISOString()};
   const r=await fetch(url+"/rest/v1/portal_live_sessions?id=eq."+encodeURIComponent(sessionId)+"&lifecycle_state="+expected,{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify(patch)});
   if(!r.ok)return reply({error:"লাইভের অবস্থা পরিবর্তন হয়নি। moderation migration প্রয়োগ করা হয়েছে কি না যাচাই করুন।"},503);
   const rows=await r.json();if(!rows.length)return reply({error:"লাইভটি এই অবস্থায় নেই; তালিকা রিফ্রেশ করে আবার চেষ্টা করুন।"},409);
   const action=input.action==="pause"?"session_paused":input.action==="resume"?"session_resumed":"session_deleted";
   const auditLogged=await audit(sessionId,actor,"admin",action,{lifecycle_state:patch.lifecycle_state,reason:clean(input.reason,300)});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:(input.action==="pause"?"অ্যাডমিন লাইভটি সাময়িক Pause করেছেন।":input.action==="resume"?"অ্যাডমিন লাইভটি Resume করেছেন।":"লাইভটি পোর্টাল থেকে স্থায়ীভাবে অপসারণ করা হয়েছে।")+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  if(input.action==="global_permission"){
   if(typeof input.enabled!=="boolean")return reply({error:"সঠিক চালু/বন্ধ অবস্থা দিন।"},400);
   const r=await fetch(url+"/rest/v1/portal_live_settings?id=eq.1",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify({representative_live_enabled:input.enabled,updated_at:new Date().toISOString(),updated_by:user.id})});
   if(!r.ok||!(await r.json()).length)return reply({error:"গ্লোবাল লাইভ সেটিংস পরিবর্তন হয়নি।"},503);
   const auditLogged=await audit(null,actor,"admin","global_permission_changed",{enabled:input.enabled});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:(input.enabled?"প্রতিনিধিদের নতুন লাইভ শুরু চালু করা হয়েছে।":"প্রতিনিধিদের নতুন লাইভ শুরু সাময়িক বন্ধ করা হয়েছে।")+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  if(input.action==="representative_permission"){
   const target=clean(input.user_id,64);if(!/^[0-9a-f-]{36}$/i.test(target)||typeof input.enabled!=="boolean")return reply({error:"প্রতিনিধি বা অনুমতির তথ্য সঠিক নয়।"},400);
   const r=await fetch(url+"/rest/v1/portal_reporters?user_id=eq."+encodeURIComponent(target)+"&active=eq.true",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify({live_enabled:input.enabled})});
   if(!r.ok)return reply({error:"প্রতিনিধির লাইভ অনুমতি পরিবর্তন হয়নি।"},503);
   const rows=await r.json();if(!rows.length)return reply({error:"সক্রিয় প্রতিনিধি পাওয়া যায়নি।"},404);
   const auditLogged=await audit(null,actor,"admin","representative_permission_changed",{user_id:target,enabled:input.enabled});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:(input.enabled?"প্রতিনিধির লাইভ অনুমতি চালু হয়েছে।":"প্রতিনিধির লাইভ অনুমতি বন্ধ হয়েছে।")+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  if(input.action==="feature"){
   if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(sessionId)||typeof input.featured!=="boolean")return reply({error:"সেশন বা featured তথ্য সঠিক নয়।"},400);
   const r=await fetch(url+"/rest/v1/portal_live_sessions?id=eq."+encodeURIComponent(sessionId)+"&or=(is_live.eq.true,portal_expires_at.gt."+encodeURIComponent(new Date().toISOString())+")",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify({is_featured:input.featured,updated_at:new Date().toISOString()})});
   if(!r.ok)return reply({error:"Featured অবস্থা পরিবর্তন হয়নি।"},503);
   const rows=await r.json();if(!rows.length)return reply({error:"সেশনটি পাওয়া যায়নি অথবা ২৪ ঘণ্টার মেয়াদ শেষ।"},404);
   const auditLogged=await audit(sessionId,actor,"admin","featured_status_changed",{featured:input.featured});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:(input.featured?"লাইভটি Featured করা হয়েছে।":"লাইভটি Featured থেকে সরানো হয়েছে।")+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  if(input.action==="visibility"){
   if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(sessionId)||typeof input.visible!=="boolean")return reply({error:"সেশন বা দৃশ্যমানতার তথ্য সঠিক নয়।"},400);
   const r=await fetch(url+"/rest/v1/portal_live_sessions?id=eq."+encodeURIComponent(sessionId)+"&or=(is_live.eq.true,portal_expires_at.gt."+encodeURIComponent(new Date().toISOString())+")",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify({portal_visible:input.visible,updated_at:new Date().toISOString()})});
   if(!r.ok)return reply({error:"লাইভের দৃশ্যমানতা পরিবর্তন হয়নি।"},503);
   const rows=await r.json();if(!rows.length)return reply({error:"সেশনটি পাওয়া যায়নি অথবা ২৪ ঘণ্টার মেয়াদ শেষ।"},404);
   const auditLogged=await audit(sessionId,actor,"admin","portal_visibility_changed",{visible:input.visible});
   return reply({ok:true,audit_logged:auditLogged,audit_warning:!auditLogged,message:(input.visible?"লাইভটি পোর্টালে দেখানো হবে।":"লাইভটি পোর্টাল থেকে লুকানো হয়েছে।")+(auditLogged?"":" সতর্কতা: Audit Log সংরক্ষণ হয়নি; অ্যাডমিনকে জানান।")});
  }
  return reply({error:"অনুরোধ সঠিক নয়।"},400);
 }catch(error){return reply({error:error?.message||"সার্ভারে সমস্যা হয়েছে।"},500);}
}
