/* Keep legacy page links and bookmarks on the public clean URLs. */
(()=>{
 const url=new URL(window.location.href);
 const names=['home','research','about','onomy','showreel','viral','encounter','grain','invisible-ai','armanino'];
 let name=url.pathname.split('/').pop().replace(/\.html$/,'');
 if(!name||name==='index')name='home';else if(name==='galley')name='research';
 if(!names.includes(name))return;
 const folder=url.pathname.slice(0,url.pathname.lastIndexOf('/')+1);
 const target=folder+name;url.searchParams.delete('v');
 if(url.pathname!==target||url.search!==window.location.search){url.pathname=target;window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);}
})();
/* Gallery and navigation work independently of Webflow hosting. */
(()=>{
const dialog=document.createElement('dialog');dialog.className='portfolio-lightbox';dialog.setAttribute('aria-label','Project gallery');dialog.innerHTML='<div class="lightbox-top"><span class="lightbox-title"></span><button class="lightbox-close" aria-label="Close gallery">×</button></div><div class="lightbox-stage"></div><div class="lightbox-controls"><button class="lightbox-prev" aria-label="Previous image">←</button><span class="lightbox-count"></span><button class="lightbox-next" aria-label="Next image">→</button></div>';document.body.append(dialog);
let items=[],index=0,title='',opener=null,pointerOpened=false;const stage=dialog.querySelector('.lightbox-stage');
const mediaObserver=new ResizeObserver(entries=>{const media=entries[0]?.target;if(media)stage.style.setProperty('--current-media-width',media.getBoundingClientRect().width+'px')});
function watchMedia(media){mediaObserver.disconnect();mediaObserver.observe(media)}
function renderNextPreview(){const next=items[index+1];if(!next)return;const button=document.createElement('button');button.className='lightbox-next-preview';button.setAttribute('aria-label','View next artwork');const preview=document.createElement('img');preview.src=(next.type==='video'||next.type==='local-video')?next.thumbnailUrl:next.url;preview.alt='';preview.loading='eager';button.append(preview);if((next.type==='video'||next.type==='local-video')){const play=document.createElement('span');play.className='preview-play';play.textContent='▶';button.append(play)}button.addEventListener('click',()=>{index++;render()});stage.append(button)}
let backgroundPress=null;
dialog.addEventListener('pointerdown',event=>{backgroundPress={target:event.target,x:event.clientX,y:event.clientY}});
dialog.addEventListener('click',event=>{const target=event.target;const background=target===dialog||target===stage||target.classList.contains('lightbox-top')||target.classList.contains('lightbox-controls');if(background&&backgroundPress?.target===target&&Math.hypot(event.clientX-backgroundPress.x,event.clientY-backgroundPress.y)<8)dialog.close()});
function render(){mediaObserver.disconnect();stage.querySelectorAll('video').forEach(v=>v.pause());stage.replaceChildren();const item=items[index];if(!item)return;dialog.querySelector('.lightbox-title').textContent=title;dialog.querySelector('.lightbox-count').textContent=(index+1)+' / '+items.length;dialog.querySelector('.lightbox-prev').disabled=index===0;dialog.querySelector('.lightbox-next').disabled=index===items.length-1;
 if(item.type==='local-video'){const video=document.createElement('video');video.src=item.url;if(item.poster)video.poster=item.poster;video.controls=true;video.autoplay=true;video.loop=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label',item.caption||title);stage.append(video);watchMedia(video)}else if(item.type==='video'){let url=item.originalUrl||item.url;url=url.replace(/&amp;/g,'&');const match=url.match(/(?:video\/|vimeo\.com\/)(\d+)/);if(match){const u=new URL('https://player.vimeo.com/video/'+match[1]);try{const hash=new URL(url).searchParams.get('h');if(hash)u.searchParams.set('h',hash)}catch{}u.searchParams.set('autoplay','1');const frame=document.createElement('iframe');frame.src=u.href;frame.title=title+' video';frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;stage.append(frame);watchMedia(frame)}}else{const img=document.createElement('img');img.src=item.url;img.alt=item.caption||title||'Project artwork';img.addEventListener('error',()=>{stage.innerHTML='<p class="lightbox-error">This image could not be loaded. Please try again.</p>'},{once:true});stage.append(img);watchMedia(img)}renderNextPreview();
}
document.querySelectorAll('.w-lightbox').forEach(link=>{const data=link.querySelector('.w-json');if(!data)return;let content;try{content=JSON.parse(data.textContent)}catch{return}if(!content.items?.length)return;link.addEventListener('click',event=>{event.preventDefault();opener=link;pointerOpened=event.detail>0;dialog.classList.toggle('research-gallery',Boolean(link.closest('.grid-6')));items=content.items;index=0;title=link.getAttribute('data-title')||link.closest('.img')?.querySelector('.project-name')?.textContent.trim()||'Research';render();dialog.showModal()});link.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();link.click()}})});
dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{mediaObserver.disconnect();stage.querySelectorAll('video').forEach(v=>v.pause());stage.replaceChildren();if(pointerOpened&&opener===document.activeElement)opener.blur()});dialog.querySelector('.lightbox-prev').addEventListener('click',()=>{if(index>0){index--;render()}});dialog.querySelector('.lightbox-next').addEventListener('click',()=>{if(index<items.length-1){index++;render()}});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&index<items.length-1){index++;render()}if(e.key==='ArrowLeft'&&index>0){index--;render()}});let startX;stage.addEventListener('touchstart',e=>{startX=e.target.closest('video,iframe,button')?null:e.changedTouches[0].clientX},{passive:true});stage.addEventListener('touchend',e=>{if(startX==null)return;const delta=e.changedTouches[0].clientX-startX;if(Math.abs(delta)>60){index=Math.max(0,Math.min(items.length-1,index+(delta<0?1:-1)));render()}},{passive:true});
document.querySelectorAll('.menu-button').forEach((button,number)=>{
 const navigation=button.closest('.navigation'),menu=navigation?.querySelector('.w-nav-menu');if(!menu)return;
 const mobile=window.matchMedia('(max-width: 991px)');
 if(!menu.id)menu.id='portfolio-menu-'+number;
 button.setAttribute('aria-controls',menu.id);
 const setOpen=open=>{menu.classList.toggle('static-open',open);button.classList.toggle('w--open',open);button.setAttribute('aria-expanded',String(open))};
 const toggle=()=>setOpen(mobile.matches&&!menu.classList.contains('static-open'));
 setOpen(false);
 button.addEventListener('click',toggle);
 button.addEventListener('keydown',event=>{if(event.key===' '||event.key==='Enter'){event.preventDefault();toggle()}});
 menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setOpen(false)));
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.classList.contains('static-open')){setOpen(false);button.focus()}});
 document.addEventListener('pointerdown',event=>{if(!navigation.contains(event.target))setOpen(false)});
 mobile.addEventListener('change',()=>setOpen(false));
 window.addEventListener('pageshow',()=>setOpen(false));
});
})();






/* Cover internal page navigation with a quick background-colored curtain. */
(()=>{
 const html=document.documentElement,reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let navigating=false;
 const reset=()=>{html.classList.remove('page-entering','page-revealing','page-leaving');navigating=false};
 window.addEventListener('pageshow',event=>{if(event.persisted)reset()});
 if(html.classList.contains('page-entering')){
  const visible=Array.from(document.images).filter(img=>{const r=img.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
  const ready=Promise.allSettled(visible.map(img=>img.decode?img.decode():Promise.resolve()));
  Promise.race([ready,new Promise(resolve=>setTimeout(resolve,600))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!html.classList.contains('page-entering'))return;
   html.classList.replace('page-entering','page-revealing');setTimeout(reset,reduced.matches?0:240);
  })));
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
  const raw=link.getAttribute('href');if(!raw||raw.startsWith('#'))return;
  const url=new URL(link.href,location.href);if(url.origin!==location.origin||!/^https?:$/.test(url.protocol)||url.pathname===location.pathname&&url.search===location.search)return;
  event.preventDefault();if(navigating)return;navigating=true;
  try{sessionStorage.setItem('portfolio-transition',String(Date.now()))}catch{}
  html.classList.remove('page-revealing','page-entering');html.classList.add('page-leaving');
  setTimeout(()=>location.assign(url.href),reduced.matches?0:230);
 });
})();
