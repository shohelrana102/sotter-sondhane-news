const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Pragma":"no-cache"}});
const clean=value=>typeof value==="string"?value.trim():"";
export async function onRequest({request,env}){
 if(!["GET","POST"].includes(request.method))return reply({error:"অনুরোধ গ্রহণযোগ্য নয়।"},405);
 const url=env.SUPABASE_URL,service=env.SUPABASE_SERVICE_ROLE_KEY,anon=env.SUPABASE_ANON_KEY;
 if(!url||!service||!anon)return reply({error:"সার্ভারের Supabase সেটিংস পাওয়া যায়নি।"},503);
 const serviceHeaders={apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"};
 const authorization=request.headers.get("Authorization")||"";
 const user=async()=>{if(!authorization.startsWith("Bearer "))return null;const r=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:authorization}});return r.ok?await r.json():null;};
 const admin=async()=>{if(!authorization.startsWith("Bearer "))return false;const r=await fetch(url+"/rest/v1/rpc/is_portal_admin",{method:"POST",headers:{apikey:anon,Authorization:authorization,"Content-Type":"application/json"},body:"{}"});return r.ok&&(await r.json())===true;};
 const read=async()=>{const r=await fetch(url+"/rest/v1/portal_contact_settings?id=eq.1&select=office_phone,office_phone_public",{headers:serviceHeaders});if(!r.ok)throw Error("সেটিংস পড়া যায়নি।");const rows=await r.json();return rows[0]||{office_phone:"",office_phone_public:false};};
 try{
  if(request.method==="GET"){
   const currentUser=await user();
   if(currentUser&&await admin()){const settings=await read();return reply({ok:true,settings});}
   const settings=await read();
   return reply({ok:true,office_phone:settings.office_phone_public?settings.office_phone:"",visible:!!settings.office_phone_public&&!!settings.office_phone});
  }
  const currentUser=await user();
  if(!currentUser)return reply({error:"অ্যাডমিন লগইন প্রয়োজন।"},401);
  if(!await admin())return reply({error:"এই সেটিংস পরিবর্তনের অনুমতি নেই।"},403);
  let input;try{input=await request.json();}catch{return reply({error:"তথ্য সঠিক JSON নয়।"},400);}
  const phone=clean(input.office_phone);
  const visible=input.office_phone_public===true;
  const digits=phone.replace(/\D/g,"");
  if(phone.length>25|| (phone && (!/^[+0-9()\-\s]+$/.test(phone)||digits.length<7||digits.length>15)))return reply({error:"ফোন নম্বরটি সঠিক নয়। দেশ কোডসহ ৭–১৫টি সংখ্যা দিন।"},400);
  const payload={office_phone:phone,office_phone_public:visible&&!!phone,updated_at:new Date().toISOString(),updated_by:currentUser.id};
  const r=await fetch(url+"/rest/v1/portal_contact_settings?id=eq.1",{method:"PATCH",headers:{...serviceHeaders,Prefer:"return=representation"},body:JSON.stringify(payload)});
  if(!r.ok)return reply({error:"অফিস নম্বর সংরক্ষণ হয়নি। প্রয়োজনীয় migration প্রয়োগ হয়েছে কি না যাচাই করুন।"},503);
  const rows=await r.json();if(!rows.length)return reply({error:"সেটিংসের রেকর্ড পাওয়া যায়নি।"},503);
  return reply({ok:true,settings:{office_phone:rows[0].office_phone,office_phone_public:rows[0].office_phone_public},message:"অফিসিয়াল যোগাযোগ সেটিংস সংরক্ষণ হয়েছে।"});
 }catch{return reply({error:"সার্ভারে সমস্যা হয়েছে।"},500);}
}
