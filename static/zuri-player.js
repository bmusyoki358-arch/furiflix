/* Persistent ZuriFlix audio engine. The single audio element survives in-app navigation. */
(() => {
  const audio = document.getElementById('zf-global-audio');
  const dock = document.getElementById('zf-audio-dock');
  if (!audio || !dock || window.ZuriPlayer) return;
  const titleEl = document.getElementById('zf-dock-title');
  const artistEl = document.getElementById('zf-dock-artist');
  const playBtn = document.getElementById('zf-dock-play');
  const seek = document.getElementById('zf-dock-seek');
  const elapsed = document.getElementById('zf-dock-elapsed');
  const duration = document.getElementById('zf-dock-duration');
  const cover = document.getElementById('zf-dock-cover');
  let track = null;
  let nextUrl = null;
  let autoNext = true;
  let queue = [];
  let queueIndex = -1;
  let shuffle = false;
  let repeatMode = 'off';
  const fmt = n => { if (!Number.isFinite(n)) return '0:00'; const m=Math.floor(n/60),s=Math.floor(n%60); return m+':'+String(s).padStart(2,'0'); };
  function visible(on){ dock.hidden=!on; document.body.classList.toggle('has-audio-dock',on); }
  function paint(){
    playBtn.textContent=audio.paused?'▶':'Ⅱ';
    seek.value=audio.duration?String((audio.currentTime/audio.duration)*100):'0';
    elapsed.textContent=fmt(audio.currentTime); duration.textContent=fmt(audio.duration);
  }
  async function play(){ try { await audio.play(); } catch(e) { const hint=document.getElementById('zf-play-hint'); if(hint) hint.textContent='Tap Play to start audio; your browser requires a user gesture.'; } }
  function setTrack(data, options={}){
    if(!data || !data.src) return;
    const changed=audio.src!==new URL(data.src,location.href).href;
    track=data; nextUrl=data.nextUrl||null; autoNext=data.autoNext!==false;
    titleEl.textContent=data.title||'Now playing'; artistEl.textContent=data.artist||'ZuriFlix Music';
    cover.src=data.cover||'/static/music-placeholder.svg'; cover.alt=(data.title||'Music')+' artwork';
    visible(true);
    if(changed){ audio.src=data.src; audio.load(); }
    if(options.autoplay) play();
    if('mediaSession' in navigator && 'MediaMetadata' in window){
      navigator.mediaSession.metadata=new MediaMetadata({title:data.title||'ZuriFlix',artist:data.artist||'ZuriFlix',album:'ZuriFlix',artwork:data.cover?[{src:data.cover,sizes:'512x512',type:'image/jpeg'}]:[]});
      try{navigator.mediaSession.setActionHandler('play',play);navigator.mediaSession.setActionHandler('pause',()=>audio.pause());navigator.mediaSession.setActionHandler('nexttrack',next);navigator.mediaSession.setActionHandler('seekbackward',()=>audio.currentTime=Math.max(0,audio.currentTime-10));navigator.mediaSession.setActionHandler('seekforward',()=>audio.currentTime=Math.min(audio.duration||Infinity,audio.currentTime+10));}catch(e){}
    }
    paint();
  }
  async function next(){
    if(repeatMode==='one' && track){audio.currentTime=0;play();return;}
    if(queue.length && autoNext){
      if(shuffle && queue.length>1){let pick=queueIndex;while(pick===queueIndex)pick=Math.floor(Math.random()*queue.length);queueIndex=pick;}
      else if(queueIndex+1<queue.length)queueIndex++;
      else if(repeatMode==='all')queueIndex=0;
      else {queue=[];queueIndex=-1;return;}
      if(queue.length && queue[queueIndex]){const item=queue[queueIndex];const url=(item.url||'')+'?autoplay=1';if(url!=='?autoplay=1'){if(window.ZuriNavigate)await window.ZuriNavigate(url);else location.href=url;return;}setTrack(item,{autoplay:true});return;}
    }
    if(!nextUrl || !autoNext) return;
    try { const response=await fetch(nextUrl); const payload=await response.json(); if(!payload.next || !payload.next.url) return;
      const url=payload.next.url+'?autoplay=1';
      if(window.ZuriNavigate) await window.ZuriNavigate(url); else location.href=url;
    } catch(e) { console.warn('Could not load next music title',e); }
  }
  function playQueue(tracks){
    queue=(tracks||[]).filter(x=>x&&x.src);queueIndex=0;
    if(!queue.length)return;
    const first=queue[0];setTrack({src:first.src,title:first.title,artist:first.artist,cover:first.cover,autoNext:true},{autoplay:true});
    if(first.url&&window.ZuriNavigate)window.ZuriNavigate(first.url+'?autoplay=1');
  }
  const shuffleBtn=document.getElementById('zf-dock-shuffle');
  const repeatBtn=document.getElementById('zf-dock-repeat');
  if(shuffleBtn)shuffleBtn.addEventListener('click',()=>{shuffle=!shuffle;shuffleBtn.style.color=shuffle?'#ed174c':'#fff';shuffleBtn.setAttribute('aria-pressed',String(shuffle));});
  if(repeatBtn)repeatBtn.addEventListener('click',()=>{repeatMode=repeatMode==='off'?'all':repeatMode==='all'?'one':'off';repeatBtn.textContent=repeatMode==='one'?'↻¹':'↻';repeatBtn.title='Repeat '+repeatMode;repeatBtn.style.color=repeatMode==='off'?'#fff':'#ed174c';});
  audio.addEventListener('play',paint); audio.addEventListener('pause',paint); audio.addEventListener('timeupdate',paint); audio.addEventListener('loadedmetadata',paint); audio.addEventListener('ended',next);
  playBtn.addEventListener('click',()=>audio.paused?play():audio.pause());
  seek.addEventListener('input',()=>{if(audio.duration)audio.currentTime=(Number(seek.value)/100)*audio.duration;});
  document.getElementById('zf-dock-close').addEventListener('click',()=>{audio.pause();audio.removeAttribute('src');audio.load();track=null;visible(false);});
  window.ZuriPlayer={audio,setTrack,play,pause:()=>audio.pause(),next,playQueue,getTrack:()=>track,setAutoNext:value=>{autoNext=!!value;}};
  window.addEventListener('zuriflix:page-ready',()=>{
    const cfg=document.getElementById('zf-track-config');
    if(cfg){try{const data=JSON.parse(cfg.textContent);setTrack(data,{autoplay:data.autoplay===true});}catch(e){console.warn('Invalid ZuriFlix track config',e);}}
    else if(document.getElementById('zuriflix-youtube-player') || document.querySelector('.zf-video-stage')){audio.pause();}
    const fullPlay=document.getElementById('zf-full-play');
    const nextToggle=document.getElementById('autoplay-next'); if(nextToggle){nextToggle.checked=autoNext;nextToggle.addEventListener('change',()=>{autoNext=nextToggle.checked;});}
    if(fullPlay){fullPlay.addEventListener('click',()=>audio.paused?play():audio.pause());const sync=()=>{fullPlay.textContent=audio.paused?'▶ Play':'Ⅱ Pause';const bar=document.getElementById('zf-full-progress');if(bar)bar.value=audio.duration?(audio.currentTime/audio.duration)*100:0;const t=document.getElementById('zf-full-time');if(t)t.textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);};audio.addEventListener('timeupdate',sync);audio.addEventListener('play',sync);audio.addEventListener('pause',sync);const bar=document.getElementById('zf-full-progress');if(bar)bar.addEventListener('input',()=>{if(audio.duration)audio.currentTime=(Number(bar.value)/100)*audio.duration;});sync();}
  });
  visible(false); window.dispatchEvent(new Event('zuriflix:page-ready'));
})();
