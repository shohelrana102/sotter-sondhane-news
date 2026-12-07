const HOUR=3600000;
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Pragma":"no-cache"}});
function youtubeId(value){try{const u=new URL(value),h=u.hostname.replace(/^www\./,"").toLowerCase();let id="";if(h==="youtu.be")id=u.pathname.split("/").filter(Boolean)[0]||"";else if(["youtube.com","m.youtube.com","youtube-nocookie.com"].includes(h)){if(u.pathname==="/watch")id=u.searchParams.get("v")||"";else if(/^\/(live|embed|shorts)\//.test(u.pathname))id=u.pathname.split("/")[2]||"";}return /^[A-Za-z0-9_-]{11}$/.test(id)?id:"";}catch{return "";}}
function facebookUrl(value){try{const u=new URL(value),h=u.hostname.replace(/^www\./,"").toLowerCase();if(u.protocol!=="https:"||!["facebook.com","m.facebook.com","fb.watch"].includes(h))return "";if(h==="fb.watch")return u.href;if(!/^\/(?:[^/]+\/videos\/\d+|watch|reel\/\d+|share\/v\/[^/]+)\/?$/.test(u.pathname))return "";return u.href;}catch{return "";}}
export async function onRequest({request,env}){
 if(!["GET","POST"].includes(request.method))return reply({error:"অনুরোধ গ্রহণযোগ্য নয়।"},405);
 const url=env.SUPABASE_URL,service=env.SUPABASE_SERVICE_ROLE_KEY,anon=env.SUPABASE_ANON_KEY;
 if(!url||!service||!anon)return reply({error:"সার্ভারের Supabase সেটিংস পাওয়া যায়নি।"},503);
 const headers={apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"};
 try{
  if(request.method==="GET"){
   const r=await fetch(url+"/rest/v1/portal_live_stream?id=eq.1&select=id,title,youtube_url,facebook_url,is_live,started_at,ended_at,portal_expires_at",{headers});
   if(!r.ok)return reply({error:"লাইভ তথ্য লোড করা যায়নি।"},500);
   const live=(await r.json())[0]||null;if(!live)return reply({ok:true,live:null});
   const expiry=Date.parse(live.portal_expires_at||"");
   if(!live.is_live&&(!Number.isFinite(expiry)||Date.now()>=expiry))return reply({ok:true,live:null});
   return reply({ok:true,live});
  }
  const authorization=request.headers.get("Authorization")||"";if(!authorization.startsWith("Bearer "))return reply({error:"অ্যাডমিন হিসেবে লগইন করুন।"},401);
  const auth=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:authorization}});if(!auth.ok)return reply({error:"লগইন যাচাই হয়নি।"},401);
  const role=await fetch(url+"/rest/v1/rpc/is_portal_admin",{method:"POST",headers:{apikey:anon,Authorization:authorization,"Content-Type":"application/json"},body:"{}"});
  if(!role.ok||await role.json()!==true)return reply({error:"শুধু অনুমোদিত অ্যাডমিন লাইভ নিয়ন্ত্রণ করতে পারবেন।"},403);
  const input=await request.json();
  if(input.action==="end"){
   const now=new Date(),expires=new Date(now.getTime()+24*HOUR);
   const r=await fetch(url+"/rest/v1/portal_live_stream?id=eq.1&is_live=eq.true",{method:"PATCH",headers:{...headers,Prefer:"return=representation"},body:JSON.stringify({is_live:false,ended_at:now.toISOString(),portal_expires_at:expires.toISOString()})});
   if(!r.ok)return reply({error:"লাইভ শেষের সময় সংরক্ষণ হয়নি।"},500);const endedRows=await r.json();if(!endedRows.length)return reply({error:"এই লাইভটি এখন সক্রিয় নেই অথবা আগেই শেষ হয়েছে।"},409);
   return reply({ok:true,message:"লাইভ শেষ হয়েছে। পোর্টালে আরও ২৪ ঘণ্টা দেখা যাবে; এরপর শুধু পোর্টাল থেকে লুকানো হবে। Facebook ও YouTube-এর মূল ভিডিও অক্ষত থাকবে।"});
  }
  if(input.action!=="start")return reply({error:"অনুরোধ সঠিক নয়।"},400);
  const title=typeof input.title==="string"?input.title.trim().slice(0,160):"",yt=typeof input.youtube_url==="string"?input.youtube_url.trim():"",fb=typeof input.facebook_url==="string"?input.facebook_url.trim():"",id=yt?youtubeId(yt):"",fbSafe=fb?facebookUrl(fb):"";
  if(!title||(!id&&!fbSafe))return reply({error:"শিরোনাম এবং অন্তত একটি বৈধ YouTube বা Facebook ভিডিও লিংক দিন।"},400);
  const currentRes=await fetch(url+"/rest/v1/portal_live_stream?id=eq.1&select=is_live",{headers});if(!currentRes.ok)return reply({error:"বর্তমান লাইভ অবস্থা যাচাই করা যায়নি।"},500);const currentRows=await currentRes.json();if(currentRows[0]?.is_live===true)return reply({error:"একটি লাইভ ইতিমধ্যে চলছে। সেটি শেষ না করে নতুন লাইভ শুরু করা যাবে না।"},409);const now=new Date().toISOString(),payload={id:1,title,youtube_url:id?yt:"",facebook_url:fbSafe,is_live:true,started_at:now,ended_at:null,portal_expires_at:null,video_id:id||""};
  const r=await fetch(url+"/rest/v1/portal_live_stream?on_conflict=id",{method:"POST",headers:{...headers,Prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify(payload)});
  if(!r.ok)return reply({error:"লাইভ সেটিংস সংরক্ষণ হয়নি। live-video.sql migration চালানো হয়েছে কি না যাচাই করুন।"},500);
  return reply({ok:true,message:"লাইভ লিংক পোর্টালে প্রকাশ করা হয়েছে।"});
 }catch{return reply({error:"সার্ভারে সমস্যা হয়েছে।"},500);}
}