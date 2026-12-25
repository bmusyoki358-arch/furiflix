/* MAX 7.0: player source failover + optional external DRM license-server wiring. */
(() => {
  const loadScript = (src) => new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});
  async function sources(mediaId, initial){
    let urls=[initial];
    try{const r=await fetch(`/api/media/${mediaId}/sources`,{credentials:'same-origin'});if(r.ok){const d=await r.json();urls=urls.concat((d.sources||[]).map(x=>x.url));}}catch(e){}
    return [...new Set(urls.filter(Boolean))];
  }
  async function drmConfig(mediaId){try{const r=await fetch(`/api/drm/config/${mediaId}`,{credentials:'same-origin'});if(r.ok)return await r.json();}catch(e){}return null;}
  async function attach(video, mediaId, initial, qualitySelect){
    const urls=await sources(mediaId,initial); const drm=await drmConfig(mediaId); let index=0, player=null, hls=null;
    const fallback=async()=>{index++;if(index>=urls.length){video.insertAdjacentHTML('afterend','<p class="muted">All configured stream origins failed. Please try again later.</p>');return;} await start();};
    async function start(){
      const src=urls[index];
      if(drm && drm.enabled && window.shaka){
        try{if(player)await player.destroy();player=new shaka.Player(video);player.configure({drm:{servers:drm.licenseServers}});if(drm.fairplayCertificateUrl){const certResponse=await fetch(drm.fairplayCertificateUrl);if(!certResponse.ok)throw new Error('FairPlay certificate unavailable');const cert=new Uint8Array(await certResponse.arrayBuffer());player.configure({drm:{advanced:{"com.apple.fps.1_0":{serverCertificate:cert}}}});}player.addEventListener('error',fallback);await player.load(src);return;}catch(e){return fallback();}
      }
      if(src.toLowerCase().includes('.m3u8') && window.Hls && Hls.isSupported()){
        if(hls){hls.destroy();hls=null;} hls=new Hls({enableWorker:true,startLevel:-1});hls.attachMedia(video);hls.on(Hls.Events.MEDIA_ATTACHED,()=>hls.loadSource(src));
        hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(qualitySelect){const apply=()=>{if(!hls||!hls.levels.length)return;if(qualitySelect.value==='auto'){hls.currentLevel=-1;return;}const target=+qualitySelect.value;const levels=hls.levels.map((x,i)=>({i,h:x.height||0})).filter(x=>x.h);const pick=levels.filter(x=>x.h<=target).sort((a,b)=>b.h-a.h)[0]||levels.sort((a,b)=>a.h-b.h)[0];hls.currentLevel=pick?pick.i:-1;};qualitySelect.addEventListener('change',apply);apply();}});
        hls.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal)fallback();});
      } else {video.src=src;video.load();}
    }
    video.addEventListener('error',()=>{if(!hls && !player)fallback();});
    if(drm && drm.enabled && !window.shaka){try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/shaka-player/4.12.6/shaka-player.compiled.js');}catch(e){console.warn('Shaka player unavailable; protected playback cannot start.');}}
    if(drm && drm.enabled && !window.shaka){video.insertAdjacentHTML('afterend','<p class="muted">This encrypted title requires the configured DRM playback library. Playback is unavailable in this browser.</p>');return;}
    await start();
  }
  window.ZuriDelivery={attach};
})();