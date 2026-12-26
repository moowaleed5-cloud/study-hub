function nbOfflineEscapeHtml(value){
  return String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");
}
function nbOfflineSafePart(value){
  return String(value||"").replace(/[\\/:*?\"<>|\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,80);
}
function nbOfflineBase64(buffer){
  const bytes=new Uint8Array(buffer);let binary="";
  for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode.apply(null,bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
  return btoa(binary);
}
async function nbOfflineFetchDataUrl(url,fallbackType){
  const controller=new AbortController();
  const timer=window.setTimeout(function(){controller.abort()},7000);
  try{
    const target=new URL(url,location.href);
    const response=await fetch(target.href,{mode:"cors",credentials:target.origin===location.origin?"same-origin":"omit",signal:controller.signal});
    if(!response.ok)throw new Error("resource unavailable");
    const blob=await response.blob();
    return "data:"+(blob.type||fallbackType||"application/octet-stream")+";base64,"+nbOfflineBase64(await blob.arrayBuffer());
  }finally{window.clearTimeout(timer)}
}
async function nbOfflineCss(extraStyles){
  const parts=Array.from(document.querySelectorAll("style")).map(function(style){return style.textContent||""}).concat(extraStyles||[]);
  const fontLinks=Array.from(document.querySelectorAll('link[rel="stylesheet"]')).filter(function(link){return /fonts\.googleapis\.com/i.test(link.href)});
  for(const link of fontLinks){
    try{
      const response=await fetch(link.href,{mode:"cors",credentials:"omit",signal:AbortSignal.timeout(7000)});
      if(!response.ok)continue;
      let fontCss=await response.text();
      const urls=Array.from(new Set(Array.from(fontCss.matchAll(/url\((['"]?)([^'")]+)\1\)/g),function(match){return match[2]})));
      const embedded=new Map();
      await Promise.all(urls.map(async function(url){
        if(!/^https?:\/\//i.test(url))return;
        try{embedded.set(url,await nbOfflineFetchDataUrl(url,"font/woff2"))}catch{}
      }));
      fontCss=fontCss.replace(/url\((['"]?)([^'")]+)\1\)/g,function(all,quote,url){const data=embedded.get(url);return data?"url('"+data+"')":"none"});
      parts.push(fontCss);
    }catch{}
  }
  let css=parts.join("\n").replace(/@import\s+[^;]*;/gi,"").replace(/@charset\s+[^;]*;/gi,"");
  css=css.replace(/url\(([^)]*)\)/gi,function(all,raw){const value=raw.trim().replace(/^['"]|['"]$/g,"");return value.startsWith("data:")||value.startsWith("#")?all:"none"});
  css=css.replace(/expression\s*\([^)]*\)/gi,"none");
  return css.replace(/<\/style/gi,"<\\/style");
}
function nbOfflineSyncFields(source,copy){
  const originals=Array.from(source.querySelectorAll("input,textarea,select"));
  const copies=Array.from(copy.querySelectorAll("input,textarea,select"));
  originals.forEach(function(field,index){
    const target=copies[index];if(!target||!target.isConnected)return;
    const tag=field.tagName.toLowerCase();
    if(tag==="textarea"){target.textContent=field.value;return}
    if(tag==="select"){
      Array.from(target.options).forEach(function(option,optionIndex){if(field.options[optionIndex]&&field.options[optionIndex].selected)option.setAttribute("selected","");else option.removeAttribute("selected")});
      return;
    }
    if(field.type==="checkbox"||field.type==="radio"){if(field.checked)target.setAttribute("checked","");else target.removeAttribute("checked")}
    if(field.value)target.setAttribute("value",field.value);else target.removeAttribute("value");
  });
}
function nbOfflineCleanClone(clone){
  clone.querySelectorAll(".topbar,.dock-bottom,.reader-tools,.reader-colors,.ai-sheet,.nb-back,[data-testid='download-current-page'],[data-testid='download-current-sheet'],script,iframe,object,embed,video,audio,source,track,link,style,meta[http-equiv]").forEach(function(node){node.remove()});
  clone.querySelectorAll("form").forEach(function(form){["action","method","target","enctype"].forEach(function(attr){form.removeAttribute(attr)})});
  clone.querySelectorAll("a[href]").forEach(function(anchor){const href=anchor.getAttribute("href")||"";if(!href.startsWith("#")&&!href.startsWith("data:"))anchor.removeAttribute("href");anchor.removeAttribute("target");anchor.removeAttribute("download")});
  clone.querySelectorAll("[srcset],[sizes],[poster]").forEach(function(node){node.removeAttribute("srcset");node.removeAttribute("sizes");node.removeAttribute("poster")});
  clone.querySelectorAll("*").forEach(function(node){
    Array.from(node.attributes).forEach(function(attr){
      const name=attr.name.toLowerCase();
      if(name.startsWith("on"))node.removeAttribute(attr.name);
      if(name==="href"||name==="xlink:href"){
        const value=attr.value||"";if(!value.startsWith("#")&&!value.startsWith("data:"))node.removeAttribute(attr.name);
      }
    });
    if(node.hasAttribute("style"))Array.from(node.style).forEach(function(property){const value=node.style.getPropertyValue(property);if(/url\(/i.test(value)&&!/^url\(\s*['\"]?(data:|#)/i.test(value))node.style.removeProperty(property)});
  });
}
async function nbOfflineEmbedImages(sourceImages,copyImages){
  await Promise.all(sourceImages.map(async function(image,index){
    const target=copyImages[index];if(!target||!target.isConnected)return;
    target.removeAttribute("srcset");target.removeAttribute("sizes");
    const src=image.currentSrc||image.getAttribute("src")||"";
    if(!src){target.removeAttribute("src");return}
    if(/^data:/i.test(src)){target.setAttribute("src",src);return}
    try{target.setAttribute("src",await nbOfflineFetchDataUrl(src,"image/png"))}catch{target.removeAttribute("src")}
  }));
}
function nbOfflineInlineCanvases(sourceCanvases,copyCanvases){
  sourceCanvases.forEach(function(canvas,index){
    const target=copyCanvases[index];if(!target||!target.isConnected)return;
    try{
      if(!canvas.width||!canvas.height){target.remove();return}
      const image=document.createElement("img");
      image.className=target.className||"";image.alt="صفحة من الملف";image.width=canvas.width;image.height=canvas.height;image.style.cssText=target.style.cssText;image.src=canvas.toDataURL("image/png");
      target.replaceWith(image);
    }catch{target.remove()}
  });
}
function nbOfflinePageName(state,subject,lecture,root){
  const currentSubject=subject||(lecture&&Ye.find(function(item){return item.id===lecture.subject}))||(state&&state.id&&Ye.find(function(item){return item.id===state.id}));
  const subjectName=currentSubject&&currentSubject.name||"";
  const heading=state&&state.key==="reader"?root.querySelector(".reader-content h1"):root.querySelector(".page-head h1")||root.querySelector("h1");
  const routeNames={home:"الرئيسية",subjects:"المواد",study:"الاختبارات",search:"البحث",summary:"فهرس الشيتات",questions:"الأسئلة المتوقعة",comprehensive:"الاختبار الشامل",lecq:"اختبار الأسئلة الجاهزة"};
  const pageName=state&&state.key==="home"?"الرئيسية":(heading&&heading.textContent.trim())||(state&&state.key==="pdf"?(state.doc==="lectures"?"المحاضرات":state.doc==="scans"?"الشيتات الأصلية":"الكتاب"):routeNames[state&&state.key])||"الصفحة";
  const parts=[];if(subjectName)parts.push(subjectName);else parts.push("نبراس");
  const safePage=nbOfflineSafePart(pageName);if(safePage&&!parts.includes(safePage))parts.push(safePage);
  return {title:parts.join(" - "),filename:parts.map(nbOfflineSafePart).filter(Boolean).join(" - ")+".html"};
}
async function nbDownloadCurrentPage(state,subject,lecture){
  const live=document.querySelector("#root .app-frame main.shell");
  if(!live)return;
  try{
    const clone=live.cloneNode(true);
    const sourceImages=Array.from(live.querySelectorAll("img")),copyImages=Array.from(clone.querySelectorAll("img"));
    const sourceCanvases=Array.from(live.querySelectorAll("canvas")),copyCanvases=Array.from(clone.querySelectorAll("canvas"));
    const extraStyles=Array.from(clone.querySelectorAll("style")).map(function(style){return style.textContent||""});
    nbOfflineSyncFields(live,clone);
    nbOfflineCleanClone(clone);
    await nbOfflineEmbedImages(sourceImages,copyImages);
    nbOfflineInlineCanvases(sourceCanvases,copyCanvases);
    clone.querySelectorAll(".nb-pdf-page").forEach(function(page){if(!page.querySelector("img")&&!page.textContent.trim())page.remove()});
    const css=await nbOfflineCss(extraStyles);
    const names=nbOfflinePageName(state,subject,lecture,live);
    const offline=document.implementation.createHTMLDocument(names.title);
    offline.documentElement.lang="ar";offline.documentElement.dir="rtl";
    if(document.documentElement.classList.contains("dark"))offline.documentElement.classList.add("dark");
    const charset=offline.createElement("meta");charset.setAttribute("charset","utf-8");offline.head.insertBefore(charset,offline.head.firstChild);
    const viewport=offline.createElement("meta");viewport.name="viewport";viewport.content="width=device-width,initial-scale=1,viewport-fit=cover";offline.head.appendChild(viewport);
    const style=offline.createElement("style");style.textContent=css;offline.head.appendChild(style);
    const frame=offline.createElement("div");frame.className="app-frame";frame.appendChild(clone);offline.body.appendChild(frame);
    const html="<!doctype html>"+offline.documentElement.outerHTML;
    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const anchor=document.createElement("a");anchor.href=url;anchor.download=names.filename;anchor.rel="noopener";anchor.style.display="none";document.body.appendChild(anchor);anchor.click();anchor.remove();
    window.setTimeout(function(){URL.revokeObjectURL(url)},60000);
  }catch(error){console.error("Offline page export failed",error);window.alert("تعذر تجهيز ملف الصفحة. جرّب مرة أخرى.")}
}
function nbSheetDownloadButton(g){
  if(!g||!g.content)return null;
  return i.jsxs("button",{type:"button",className:"button button-soft nb-reader-download nb-page-download","data-testid":"download-current-page","aria-label":"تنزيل الصفحة",onClick:function(){nbDownloadCurrentPage({key:"reader",id:g.id},null,g)},children:[nbIc("download"),"تنزيل الصفحة"]});
}
