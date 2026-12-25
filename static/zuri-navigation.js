/* Partial navigation keeps the global music element alive between ZuriFlix pages. */
(() => {
  if (window.ZuriNavigate) return;
  let busy=false;
  async function navigate(url, push=true){
    if(busy)return; busy=true;
    try{
      const response=await fetch(url,{headers:{'X-Zuri-Navigation':'1'}});
      if(!response.ok || !response.headers.get('content-type')?.includes('text/html')){location.href=url;return;}
      const html=await response.text(); const parsed=new DOMParser().parseFromString(html,'text/html');
      const oldMain=document.getElementById('app-main'), newMain=parsed.getElementById('app-main');
      if(!oldMain||!newMain){location.href=url;return;}
      oldMain.innerHTML=newMain.innerHTML;
      document.title=parsed.title||'ZuriFlix';
      if(push)history.pushState({zuri:true},'',url);
      const scripts=Array.from(oldMain.querySelectorAll('script'));
      for(const old of scripts){const s=document.createElement('script');for(const a of old.attributes)s.setAttribute(a.name,a.value);if(old.src){s.src=old.src;s.async=false;await new Promise(resolve=>{s.onload=resolve;s.onerror=resolve;});}else{s.textContent=old.textContent;old.replaceWith(s);}}
      window.scrollTo(0,0);
      window.dispatchEvent(new Event('zuriflix:page-ready'));
    }catch(e){location.href=url;}finally{busy=false;}
  }
  window.ZuriNavigate=navigate;
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]'); if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(a.target||a.hasAttribute('download')||a.dataset.noPjax!==undefined)return;
    const u=new URL(a.href,location.href); if(u.origin!==location.origin||u.pathname.startsWith('/webhooks/'))return;
    if(u.hash && u.pathname===location.pathname && u.search===location.search)return;
    e.preventDefault(); navigate(u.href,true);
  });
  window.addEventListener('popstate',()=>navigate(location.href,false));
})();
