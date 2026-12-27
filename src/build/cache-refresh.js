(async()=>{
  const root=document.documentElement;
  const previousVisibility=root.style.visibility;
  root.style.visibility="hidden";
  const show=()=>{root.style.visibility=previousVisibility;};
  try{
    const pageBase=new URL(".",location.href);
    const basePath=pageBase.pathname;
    const endpoint=new URL("version.json",pageBase);
    endpoint.searchParams.set("_",Date.now().toString());
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),3000);
    let response;
    try{response=await fetch(endpoint.href,{cache:"no-store",signal:controller.signal,credentials:"same-origin"});}
    finally{clearTimeout(timer);}
    if(!response.ok){show();return;}
    const payload=await response.json();
    const version=typeof payload.version==="string"?payload.version:"";
    if(!version){show();return;}

    let oldVersion=null;
    let storedRead=false;
    try{
      oldVersion=await new Promise((resolve,reject)=>{
        const request=indexedDB.open("study-hub-cache-state",1);
        request.onupgradeneeded=()=>request.result.createObjectStore("state");
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const db=request.result;
          const tx=db.transaction("state","readwrite");
          const store=tx.objectStore("state");
          const get=store.get("version");
          get.onsuccess=()=>{const previous=get.result??null;store.put(version,"version");oldVersion=previous;};
          get.onerror=()=>{try{db.close();}catch{}reject(get.error);};
          tx.oncomplete=()=>{db.close();resolve(oldVersion);};
          tx.onerror=()=>{db.close();reject(tx.error);};
          tx.onabort=()=>{db.close();reject(tx.error);};
        };
      });
      storedRead=true;
    }catch{}

    if("caches" in window){
      try{
        const names=await caches.keys();
        await Promise.all(names.map(async name=>{
          const cache=await caches.open(name);
          const requests=await cache.keys();
          await Promise.all(requests.filter(request=>{
            try{const url=new URL(request.url);return url.origin===location.origin&&url.pathname.startsWith(basePath);}
            catch{return false;}
          }).map(request=>cache.delete(request)));
          if((await cache.keys()).length===0)await caches.delete(name);
        }));
      }catch{}
    }

    let unregistered=false;
    if("serviceWorker" in navigator){
      try{
        const regs=await navigator.serviceWorker.getRegistrations();
        const targets=regs.filter(reg=>{
          try{const scope=new URL(reg.scope);return scope.origin===location.origin&&(basePath.startsWith(scope.pathname)||scope.pathname.startsWith(basePath));}
          catch{return false;}
        });
        await Promise.all(targets.map(reg=>reg.unregister()));
      }catch{}
    }

    const url=new URL(location.href);
    const guard=url.searchParams.get("__studyhub_refresh");
    if(storedRead&&oldVersion!==version&&guard!==version){
      url.searchParams.set("__studyhub_refresh",version);
      location.replace(url.href);
      return;
    }
    if(guard){
      url.searchParams.delete("__studyhub_refresh");
      history.replaceState(history.state,"",url.pathname+url.search+url.hash);
    }
    show();
  }catch{show();}
})();
