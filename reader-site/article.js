(() => {
  const cfg=window.READER_CONFIG||{};
  const ready=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY?.length>30;
  const db=ready&&window.supabase?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
  const root=document.getElementById("article");
  const id=new URLSearchParams(location.search).get("id");
  let language="bn", story=null;
  try { language=localStorage.getItem("portal-language")==="en"?"en":"bn"; } catch {}
  const text={
    bn:{strapline:"জনগণের কণ্ঠস্বর • সত্যের পক্ষে নির্ভীক",brandTagline:"সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা",copyright:"সর্বস্বত্ব সংরক্ষিত।",loading:"সংবাদ লোড হচ্ছে…",notFound:"সংবাদটি খুঁজে পাওয়া যায়নি বা প্রকাশিত নয়।",back:"← সব সংবাদ",author:"সাংবাদিক: ",noAuthor:"নাম উল্লেখ নেই",noTitle:"শিরোনাম নেই",missing:"এই সংবাদের ইংরেজি সংস্করণ এখনো প্রকাশ করা হয়নি।",comments:"পাঠকদের মন্তব্যের ব্যবস্থা নিরাপদভাবে যুক্ত করার কাজ চলছে। মন্তব্য প্রকাশের আগে সম্পাদকের অনুমোদন থাকবে।",image:"সংবাদের ছবি",video:"সংবাদের ভিডিও"},
    en:{strapline:"The voice of the people • Fearless for truth",brandTagline:"Fearless in truth, always with the people",copyright:"All rights reserved.",loading:"Loading story…",notFound:"This story could not be found or has not been published.",back:"← All news",author:"By: ",noAuthor:"Not specified",noTitle:"Untitled",missing:"The English version of this story has not been published yet.",comments:"Reader comments will be introduced after moderation and anti-spam controls are ready.",image:"News image",video:"News video"}
  };
  const node=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined&&value!==null)e.textContent=value;if(cls)e.className=cls;return e;};
  function applyLanguage(){
    document.documentElement.lang=language;
    document.title=language==="bn"?"সংবাদ | সত্যের সন্ধানে সব সময়":"News | Sotter Sondhane Shob Somoy";
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(text[language][key]!==undefined)el.textContent=text[language][key];});
    const toggle=document.getElementById("languageToggle");
    if(toggle){toggle.textContent=language==="bn"?"English":"বাংলা";toggle.setAttribute("aria-label",language==="bn"?"Switch to English":"বাংলায় পরিবর্তন করুন");}
    try{localStorage.setItem("portal-language",language);}catch{}
    render();
  }
  document.getElementById("languageToggle")?.addEventListener("click",()=>{
    language=language==="bn"?"en":"bn";applyLanguage();
  });
  function render(){
    if(!story){root.textContent=text[language].loading;return;}
    const t=text[language], title=language==="en"?(story.title_en||""):(story.title||"");
    const body=language==="en"?(story.body_en||""):(story.body||"");
    root.replaceChildren();
    const back=node("a",t.back,"back");back.href="./#latest";root.append(back);
    root.append(node("h1",title||(language==="en"?"English headline not available yet":t.noTitle)));
    root.append(node("div",t.author+(story.author||t.noAuthor)+" • "+new Date(story.created_at).toLocaleString(language==="bn"?"bn-BD":"en-GB"),"article-meta"));
    if(story.image_url){const img=node("img");img.src=story.image_url;img.alt=t.image;root.append(img);}
    if(story.video_url){const m=story.video_url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);if(m){const f=node("iframe");f.src="https://www.youtube-nocookie.com/embed/"+m[1];f.title=t.video;f.allow="accelerometer; autoplay; encrypted-media; picture-in-picture";f.allowFullscreen=true;f.style.cssText="width:100%;aspect-ratio:16/9;border:0;border-radius:8px";root.append(f);}}
    root.append(node("div",body||(language==="en"?t.missing:""),"article-body"));
    const share=node("div");share.style.cssText="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px";
    const url=location.href, shareTitle=title||t.noTitle;
    for(const [label,href] of [["Facebook","https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url)],["WhatsApp","https://wa.me/?text="+encodeURIComponent(shareTitle+" "+url)]]){
      const a=node("a",label);a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.className="fb-link";share.append(a);
    }
    root.append(share);
    root.append(node("div",t.comments,"comment-note"));
  }
  async function load(){
    if(!db||!id){root.textContent=text[language].notFound;return;}
    root.textContent=text[language].loading;
    let result=await db.from("news").select("id,title,body,title_en,body_en,author,image_url,video_url,category,created_at").eq("id",id).eq("status","approved").maybeSingle();
    // Graceful compatibility until the additive English-fields migration is applied.
    if(result.error)result=await db.from("news").select("id,title,body,author,image_url,video_url,category,created_at").eq("id",id).eq("status","approved").maybeSingle();
    if(result.error||!result.data){root.textContent=text[language].notFound;return;}
    story=result.data;render();
  }
  applyLanguage();
  load();
})();