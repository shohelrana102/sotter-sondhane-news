export async function onRequest({request,env}){
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 if(!["GET","POST"].includes(request.method))return reply({error:"অনুরোধ গ্রহণযোগ্য নয়।"},405);
 try{
  const url=env.SUPABASE_URL,service=env.SUPABASE_SERVICE_ROLE_KEY,anon=env.SUPABASE_ANON_KEY;
  const auth=request.headers.get("Authorization")||"";
  if(!url||!service||!anon||!auth.startsWith("Bearer "))return reply({error:"সাংবাদিক হিসেবে লগইন করুন।"},401);
  const userRes=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:auth}});
  if(!userRes.ok)return reply({error:"লগইন যাচাই হয়নি।"},401);
  const user=await userRes.json();
  const headers={apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"};
  const profileRes=await fetch(url+"/rest/v1/portal_reporters?user_id=eq."+encodeURIComponent(user.id)+"&active=eq.true&select=user_id,full_name,email,phone,address,news_collection_area,reporter_post,photo_url,active,can_submit",{headers});
  if(!profileRes.ok)return reply({error:"সাংবাদিকের তথ্য পাওয়া যায়নি।"},500);
  const rows=await profileRes.json(),profile=rows[0];
  if(!profile)return reply({error:"আপনার সাংবাদিক অনুমোদন সক্রিয় নেই। অ্যাডমিনের সঙ্গে যোগাযোগ করুন।"},403);
  if(request.method==="POST" && !["update_profile"].includes((await request.clone().json().catch(()=>({}))).action) && profile.can_submit===false)return reply({error:"অ্যাডমিন সাময়িকভাবে আপনার সংবাদ জমা বন্ধ রেখেছেন।"},403);
  if(request.method==="GET"){
   const nr=await fetch(url+"/rest/v1/news?reporter_id=eq."+encodeURIComponent(user.id)+"&select=id,title,body,status,created_at&order=created_at.desc&limit=50",{headers});
   if(!nr.ok)return reply({error:"আপনার সংবাদ তালিকা লোড হয়নি।"},500);
   return reply({ok:true,profile,news:await nr.json()});
  }
  const input=await request.json();
  if(input.action==="update_profile"){
   const photo_url=typeof input.photo_url==="string"?input.photo_url.trim():"";
   if(!/^https:\/\//i.test(photo_url))return reply({error:"সঠিক ছবির লিংক দিন।"},400);
   const update=await fetch(url+"/rest/v1/portal_reporters?user_id=eq."+encodeURIComponent(user.id),{method:"PATCH",headers:{...headers,Prefer:"return=minimal"},body:JSON.stringify({photo_url})});
   if(!update.ok)return reply({error:"প্রোফাইল ছবি পরিবর্তন করা যায়নি।"},500);
   return reply({ok:true,message:"প্রোফাইল ছবি পরিবর্তন হয়েছে।"});
  }
  const allowedCategories=["খেলাধুলার খবর","রাজনৈতিক খবর","আন্তর্জাতিক খবর","সড়ক দুর্ঘটনা","আত্মহত্যা","জনদুর্ভোগ","সারাদেশে","গল্প","কবিতা","আইন-কানুন","সোশ্যাল মিডিয়া","অর্থনীতি"];
  const category=typeof input.category==="string"?input.category.trim():"";
  if(!allowedCategories.includes(category))return reply({error:"সংবাদ জমা দেওয়ার আগে সঠিক ক্যাটাগরি নির্বাচন করুন।"},400);
  const title=typeof input.title==="string"?input.title.trim():"";
  const body=typeof input.body==="string"?input.body.trim():"";
  const title_en=typeof input.title_en==="string"?input.title_en.trim().slice(0,180):"";
  const body_en=typeof input.body_en==="string"?input.body_en.trim().slice(0,12000):"";
  if((title_en&&!body_en)||(!title_en&&body_en)|| (title_en.length>0&&title_en.length<5) || (body_en.length>0&&body_en.length<20))return reply({error:"ইংরেজি অনুবাদ দিলে শিরোনাম ও বিস্তারিত দুটিই পূরণ করুন।"},400);
  const news_country=typeof input.news_country==="string"?input.news_country.trim().slice(0,100):"";
  const source_name=typeof input.source_name==="string"?input.source_name.trim().slice(0,180):"";
  const source_url=typeof input.source_url==="string"?input.source_url.trim().slice(0,500):"";
  const pasteDetected=input.paste_detected===true||input.paste_detected==="true";
  const isBangladesh=["বাংলাদেশ","bangladesh","bd"].includes(news_country.toLocaleLowerCase("bn"));
  if(!news_country)return reply({error:"সংবাদটি কোন দেশের, তা উল্লেখ করুন।"},400);
  if(!isBangladesh&&!source_name)return reply({error:"বাংলাদেশের বাইরের দেশের সংবাদে মূল সূত্র/উৎসের নাম বাধ্যতামূলক।"},400);
  if(source_url&&!/^https:\/\//i.test(source_url))return reply({error:"সূত্রের লিংক https:// দিয়ে শুরু হতে হবে।"},400);
  let image_url=typeof input.image_url==="string"?input.image_url.trim():"";
  const imageBase64=typeof input.image_base64==="string"?input.image_base64:"";
  const imageType=typeof input.image_type==="string"?input.image_type:"";
  const video_url=typeof input.video_url==="string"?input.video_url.trim():"";
  if(!image_url&&!imageBase64)return reply({error:"সংবাদ জমা দেওয়ার জন্য ছবি আপলোড করুন অথবা ছবির https:// লিংক দিন।"},400);
  if(image_url&&!/^https:\/\//i.test(image_url))return reply({error:"ছবির লিংক https:// দিয়ে শুরু হতে হবে।"},400);
  const imageTypes={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
  if(imageBase64||imageType){
   if(!imageTypes[imageType]||imageBase64.length>7_000_000)return reply({error:"ছবির ধরন সঠিক নয় অথবা ছবিটি ৫ MB-এর বেশি।"},400);
  }
  if(title.length<5||title.length>180||body.length<20||body.length>12000)return reply({error:"শিরোনাম ও বিস্তারিত সঠিকভাবে লিখুন।"},400);
  if(video_url&&!/^https:\/\//i.test(video_url))return reply({error:"ভিডিওর লিংক https:// দিয়ে শুরু হতে হবে।"},400);

  // শুধু হুবহু একই শিরোনাম ও সম্পূর্ণ লেখা আটকানো হবে; নতুন তথ্যসহ প্রতিবেদন জমা দেওয়া যাবে।
  const oldRes=await fetch(url+"/rest/v1/news?select=id,title,body,status&order=created_at.desc&limit=1000",{headers});
  if(!oldRes.ok)return reply({error:"আগের সংবাদ যাচাই করা যাচ্ছে না। পরে আবার চেষ্টা করুন।"},503);
  const oldNews=await oldRes.json();
  const normalizeExact=s=>String(s||"").replace(/\s+/g," ").trim().toLocaleLowerCase("bn");
  const incoming=normalizeExact(title+" "+body);
  let copyReviewRequired=pasteDetected,copyReviewReason=pasteDetected?"ফরমে পেস্ট/ড্রপ ইভেন্ট শনাক্ত হয়েছে; উৎস ও মৌলিকতা যাচাই প্রয়োজন।":"";
  const tokens=s=>new Set(normalizeExact(s).split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>2));
  for(const old of oldNews){
   if(String(old.status||"").toLowerCase()==="rejected")continue;
   const previous=normalizeExact((old.title||"")+" "+(old.body||""));
   if(!previous)continue;
   const a=tokens(incoming),b=tokens(previous),intersection=[...a].filter(w=>b.has(w)).length;
   const similarity=intersection/Math.max(1,new Set([...a,...b]).size);
   if(previous===incoming|| (a.size>=18&&b.size>=18&&similarity>=0.90)){
    copyReviewRequired=true;
    copyReviewReason="পোর্টালের পূর্বপ্রকাশিত/জমাকৃত সংবাদের সঙ্গে হুবহু বা অত্যন্ত বেশি মিল পাওয়া গেছে।";
    break;
   }
  }
  let uploadedImagePath="";
  if(imageBase64){
   let binary;
   try{binary=Uint8Array.from(atob(imageBase64),ch=>ch.charCodeAt(0));}catch{return reply({error:"ছবির তথ্য পড়া যায়নি। আবার ছবি নির্বাচন করুন।"},400);}
   if(!binary.length||binary.length>5*1024*1024)return reply({error:"ছবির আকার ৫ MB-এর বেশি।"},400);
   uploadedImagePath="reporter-news/"+crypto.randomUUID()+"."+imageTypes[imageType];
   const storage=await fetch(url+"/storage/v1/object/news-images/"+uploadedImagePath,{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":imageType,"x-upsert":"false"},body:binary});
   if(!storage.ok)return reply({error:"ছবি আপলোড হয়নি: "+(await storage.text()).slice(0,250)},400);
   image_url=url+"/storage/v1/object/public/news-images/"+uploadedImagePath;
  }
  // Build the byline only from the active, admin-approved reporter profile (never from form input).
  const authorByline=[profile.full_name,profile.reporter_post,profile.news_collection_area].filter(value=>typeof value==="string"&&value.trim()).map(value=>value.trim()).join(" · ");
  const insert=await fetch(url+"/rest/v1/news",{method:"POST",headers:{...headers,Prefer:"return=representation"},body:JSON.stringify({title,body,title_en,body_en,language_status:title_en&&body_en?"bilingual":"bn_only",category,author:authorByline,phone:profile.phone||"",image_url,video_url,news_country,source_name,source_url,copy_review_required:copyReviewRequired,copy_review_reason:copyReviewReason,status:"pending",reporter_id:user.id})});
  if(!insert.ok){
   const insertError=await insert.text();
   if(uploadedImagePath)await fetch(url+"/storage/v1/object/news-images/"+uploadedImagePath,{method:"DELETE",headers:{apikey:service,Authorization:"Bearer "+service}});
   if(insertError.includes("DUPLICATE_NEWS"))return reply({error:"হুবহু একই সংবাদ আগে জমা হয়েছে। নতুন তথ্য বা আপডেটসহ প্রতিবেদন জমা দিতে পারবেন।"},409);
   return reply({error:"সংবাদ জমা হয়নি। পরে আবার চেষ্টা করুন।"},400);
  }
  const savedRows=await insert.json();const saved=savedRows[0]||{};const needsReview=copyReviewRequired||saved.copy_review_required===true;return reply({ok:true,copy_review_required:needsReview,message:needsReview?"লাল সতর্কতা: সম্ভাব্য কপি/পেস্ট বা পূর্বের সংবাদের সঙ্গে বেশি মিল শনাক্ত হয়েছে। সংবাদটি প্রকাশ না করে অ্যাডমিনের বিশেষ যাচাইয়ের অপেক্ষমাণ তালিকায় রাখা হয়েছে।":"সংবাদ জমা হয়েছে। অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে।"});
 }catch(e){return reply({error:"সার্ভারে সমস্যা হয়েছে।"},500);}
}