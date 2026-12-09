const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
export async function onRequest({request,env}){
 if(!["GET","POST"].includes(request.method))return reply({error:"অনুরোধ গ্রহণযোগ্য নয়।"},405);
 const url=env.SUPABASE_URL,service=env.SUPABASE_SERVICE_ROLE_KEY,anon=env.SUPABASE_ANON_KEY;
 if(!url||!service||!anon)return reply({error:"Supabase server settings missing."},503);
 const sh={apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"};
 const cronSecret=env.AUTO_PUBLISH_CRON_SECRET||"";
 const supplied=request.headers.get("X-Auto-Publish-Secret")||"";
 const isCron=cronSecret.length>=32&&supplied.length===cronSecret.length&&(()=>{let x=0;for(let i=0;i<cronSecret.length;i++)x|=cronSecret.charCodeAt(i)^supplied.charCodeAt(i);return x===0;})();
 const admin=async()=>{const auth=request.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return false;const u=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:auth}});if(!u.ok)return false;const check=await fetch(url+"/rest/v1/rpc/is_portal_admin",{method:"POST",headers:{apikey:anon,Authorization:auth,"Content-Type":"application/json"},body:"{}"});return check.ok&&(await check.json())===true;};
 try{
  if(isCron&&request.method==="POST"){
   const run=await fetch(url+"/rest/v1/rpc/auto_publish_eligible_news",{method:"POST",headers:sh,body:JSON.stringify({p_now:new Date().toISOString()})});
   if(!run.ok)return reply({error:"Auto-publish routine failed safely."},503);
   const ids=await run.json();return reply({ok:true,published_count:Array.isArray(ids)?ids.length:0,published_ids:Array.isArray(ids)?ids:[]});
  }
  if(!(await admin()))return reply({error:"শুধু অনুমোদিত অ্যাডমিন এই সেটিংস দেখতে বা বদলাতে পারবেন।"},403);
  if(request.method==="GET"){
   const r=await fetch(url+"/rest/v1/news_auto_publish_settings?id=eq.1&select=enabled,delay_hours,updated_at",{headers:sh});
   if(!r.ok)return reply({error:"Auto-publish settings পাওয়া যায়নি।"},503);
   const rows=await r.json();return reply({ok:true,settings:rows[0]||{enabled:false,delay_hours:8}});
  }
  const input=await request.json();
  if(input.action!=="configure"||typeof input.enabled!=="boolean")return reply({error:"সঠিক সেটিংস দিন।"},400);
  const delay=Number(input.delay_hours??8);
  if(!Number.isInteger(delay)||delay<8||delay>72)return reply({error:"বিলম্ব ৮ থেকে ৭২ ঘণ্টার মধ্যে হতে হবে।"},400);
  const auth=request.headers.get("Authorization")||"";
  const u=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:auth}});
  const user=await u.json();
  const saved=await fetch(url+"/rest/v1/news_auto_publish_settings?id=eq.1",{method:"PATCH",headers:{...sh,Prefer:"return=representation"},body:JSON.stringify({enabled:input.enabled,delay_hours:delay,updated_at:new Date().toISOString(),updated_by:user.id})});
  if(!saved.ok)return reply({error:"Auto-publish settings সংরক্ষণ হয়নি।"},503);
  const rows=await saved.json();return reply({ok:true,settings:rows[0]||{enabled:input.enabled,delay_hours:delay},message:input.enabled?"৮ ঘণ্টার বেশি পুরোনো যোগ্য সাধারণ সংবাদ স্বয়ংক্রিয় প্রকাশের জন্য চালু হয়েছে।":"স্বয়ংক্রিয় প্রকাশ বন্ধ করা হয়েছে।"});
 }catch{return reply({error:"সার্ভারে সমস্যা হয়েছে।"},500);}
}