const cfg=window.PORTAL_CONFIG||{};
const ready=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY?.length>30;
const db=ready&&window.supabase?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const root=document.querySelector("#article"),id=new URLSearchParams(location.search).get("id");root?.setAttribute("data-language-skip","");
const categoryEnglish={"খেলাধুলার খবর":"Sports","রাজনৈতিক খবর":"Politics","আন্তর্জাতিক খবর":"International","সড়ক দুর্ঘটনা":"Road Accident","আত্মহত্যা":"Suicide","জনদুর্ভোগ":"Public Hardship","সারাদেশে":"Across the Country","গল্প":"Story","কবিতা":"Poetry","আইন-কানুন":"Law","সোশ্যাল মিডিয়া":"Social Media","অর্থনীতি":"Economy"};
let story=null;
function lang(){return window.PortalLanguage?.get()||"bn";}
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined&&txt!==null)e.textContent=txt;if(cls)e.className=cls;return e;}
function render(){
 if(!story)return;
 const en=lang()==="en",title=en?(story.title_en||"English headline not available yet"):(story.title||"শিরোনাম নেই");
 const body=en?(story.body_en||"The English version of this story has not been published yet."):(story.body||"");
 root.replaceChildren();root.append(el("a",en?"← All news":"← সব সংবাদ","article-back"));
 root.append(el("h1",title));
 root.append(el("div",(en?"By: ":"সাংবাদিক: ")+(story.author||(en?"Not specified":"নাম উল্লেখ নেই"))+" • "+new Date(story.created_at).toLocaleString(en?"en-GB":"bn-BD"),"article-meta"));
 if(story.category)root.append(el("span",en?(categoryEnglish[story.category]||story.category):story.category,"news-category"));
 if(story.image_url){const img=el("img");img.src=story.image_url;img.alt=en?"News image":(story.title||"সংবাদের ছবি");img.onerror=()=>img.remove();root.append(img);}
 if(story.video_url){const vId=(function(v){try{const u=new URL(v),h=u.hostname.replace(/^www\\./,"");let x=h==="youtu.be"?u.pathname.split("/").filter(Boolean)[0]:(u.pathname==="/watch"?u.searchParams.get("v"):u.pathname.split("/")[2]);return /^[A-Za-z0-9_-]{11}$/.test(x||"")?x:"";}catch{return"";}})(story.video_url);if(vId){const f=el("iframe");f.src="https://www.youtube-nocookie.com/embed/"+vId;f.title=en?"News video":"সংবাদের ভিডিও";f.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";f.allowFullscreen=true;f.style.cssText="width:100%;aspect-ratio:16/9;border:0;border-radius:12px";root.append(f);}}
 root.append(el("div",body,"article-body"));
 const box=el("div",null,"article-share"),url=location.href;
 for(const [label,href] of [["Facebook","https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url)],["WhatsApp","https://wa.me/?text="+encodeURIComponent(title+" "+url)],["X","https://twitter.com/intent/tweet?text="+encodeURIComponent(title)+"&url="+encodeURIComponent(url)]]){const a=el("a",label);a.href=href;a.target="_blank";a.rel="noopener noreferrer";box.append(a);}
 root.append(box);
}
async function load(){
 if(!db||!id){root.textContent=lang()==="en"?"This story could not be found.":"সংবাদটি খুঁজে পাওয়া যায়নি।";return;}
 let result=await db.from("news").select("id,title,body,title_en,body_en,author,image_url,video_url,category,created_at,status").eq("id",id).eq("status","approved").maybeSingle();
 if(result.error)result=await db.from("news").select("id,title,body,author,image_url,video_url,category,created_at,status").eq("id",id).eq("status","approved").maybeSingle();
 if(result.error||!result.data){root.textContent=lang()==="en"?"This story was not found or is not published.":"সংবাদটি পাওয়া যায়নি বা প্রকাশিত নয়।";return;}
 story=result.data;render();
}
document.addEventListener("portal-language-change",()=>{if(story)render();else load();});
load();