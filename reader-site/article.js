(() => {
  const cfg=window.READER_CONFIG||{}, ready=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY?.length>30;
  const db=ready&&window.supabase?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
  const root=document.getElementById("article"), id=new URLSearchParams(location.search).get("id");
  let language="bn";
  document.getElementById("languageToggle")?.addEventListener("click",()=>{language=language==="bn"?"en":"bn";document.documentElement.lang=language;document.getElementById("languageToggle").textContent=language==="bn"?"English":"বাংলা";root.dataset.language=language;});
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  async function load(){
    if(!db||!id){root.textContent="সংবাদটি খুঁজে পাওয়া যায়নি।";return;}
    const {data,error}=await db.from("news").select("id,title,body,author,image_url,video_url,category,created_at").eq("id",id).eq("status","approved").maybeSingle();
    if(error||!data){root.textContent="সংবাদটি পাওয়া যায়নি বা প্রকাশিত নয়।";return;}
    root.replaceChildren();const back=node("a",language==="bn"?"← সব সংবাদ":"← All news","back");back.href="./#latest";root.append(back);
    root.append(node("h1",data.title||"শিরোনাম নেই"));
    root.append(node("div",(language==="bn"?"সাংবাদিক: ":"By: ")+(data.author||(language==="bn"?"নাম উল্লেখ নেই":"Not specified"))+" • "+new Date(data.created_at).toLocaleString(language==="bn"?"bn-BD":"en-GB"),"article-meta"));
    if(data.image_url){const img=node("img");img.src=data.image_url;img.alt=data.title||"সংবাদের ছবি";root.append(img);}
    if(data.video_url){const m=data.video_url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);if(m){const f=node("iframe");f.src="https://www.youtube-nocookie.com/embed/"+m[1];f.title=language==="bn"?"সংবাদের ভিডিও":"News video";f.allow="accelerometer; autoplay; encrypted-media; picture-in-picture";f.allowFullscreen=true;f.style.cssText="width:100%;aspect-ratio:16/9;border:0;border-radius:8px";root.append(f);}}
    root.append(node("div",data.body||"","article-body"));
    const share=node("div");share.style.cssText="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px";
    const url=location.href;for(const [label,href] of [["Facebook","https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url)],["WhatsApp","https://wa.me/?text="+encodeURIComponent((data.title||"")+" "+url)]]){const a=node("a",label);a.href=href;a.target="_blank";a.rel="noopener";a.className="fb-link";share.append(a);}root.append(share);
    const note=node("div",language==="bn"?"পাঠকদের মন্তব্যের ব্যবস্থা নিরাপদভাবে যুক্ত করার কাজ চলছে। মন্তব্য প্রকাশের আগে সম্পাদকের অনুমোদন থাকবে.":"Reader comments will be introduced after moderation and anti-spam controls are ready.","comment-note");root.append(note);
  }
  load();
})();