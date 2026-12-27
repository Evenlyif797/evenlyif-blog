'use strict';
function lightAt(date){
 const h=date.getHours();
 return h<7||h>=21?'night':h<17?'day':'dusk'
}
function setLight(v){
 const r=document.documentElement;
 r.dataset.light=v;r.classList.toggle('night',v==='night');r.classList.toggle('dusk',v==='dusk')
}
setLight(lightAt(new Date()));
function renderSky(el,v){
 if(el.dataset.scene===v)return;
 el.dataset.scene=v;
 const p=document.createElement('picture'),s=document.createElement('source'),img=new Image();
 s.media='(max-aspect-ratio: 9/10)';s.srcset='assets/desk/portrait-'+v+'.webp';
 img.alt='';img.decoding='async';p.style.opacity=0;p.append(s,img);el.append(p);
 img.onload=()=>{
  if(p!==el.lastElementChild){p.remove();return}
  const prev=[...el.children].filter(e=>e!==p),done=()=>prev.forEach(e=>e.remove());
  p.style.opacity=1;
  if(prev.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches)p.animate([{opacity:0},{opacity:1}],{duration:750,easing:'ease-in-out'}).finished.then(done,done);
  else done()
 };
 img.onerror=()=>{if(p===el.lastElementChild)delete el.dataset.scene;p.remove()};
 img.src='assets/desk/wide-'+v+'.webp'
}
function installLights(icon,closeMenu){
 const options={auto:['跟随时间','clock',''],day:['日间','sun','07:00 – 17:00'],dusk:['黄昏','sunset','17:00 – 21:00'],night:['夜间','moon','21:00 – 07:00']};
 let chosen='auto',opened,timer;
 const pairs=[];
 function close(focus=false){
  if(!opened)return;
  const [btn,menu]=opened;opened=null;
  btn.setAttribute('aria-expanded','false');menu.hidden=true;
  if(focus)btn.focus({preventScroll:true})
 }
 function refresh(){
  clearTimeout(timer);
  const now=new Date(),local=lightAt(now),v=chosen==='auto'?local:chosen;
  setLight(v);
  document.querySelectorAll('#art,.panorama').forEach(el=>renderSky(el,v));
  for(const [btn,menu] of pairs){
   if(btn.dataset.light!==v){btn.innerHTML=icon(options[v][1]);btn.dataset.light=v}
   btn.title='切换光线 · '+options[v][0]+(chosen==='auto'?'（自动）':'');
   btn.setAttribute('aria-label',btn.title);
   menu.querySelector('small').textContent='当前为'+options[local][0];
   for(const b of menu.children)b.setAttribute('aria-pressed',b.dataset.val===chosen)
  }
  timer=setTimeout(refresh,60015-now.getSeconds()*1000-now.getMilliseconds());
 }
 for(const id of ['mode','light']){
  const btn=document.getElementById(id),menu=document.createElement('div');
  menu.hidden=true;menu.id=id+'Options';menu.className='lighting';menu.role='group';menu.setAttribute('aria-label','选择光线');
  btn.setAttribute('aria-controls',menu.id);btn.setAttribute('aria-expanded','false');
  for(const [k,[label,sym,hours]] of Object.entries(options)){
   const b=document.createElement('button');b.type='button';b.dataset.val=k;
   b.innerHTML=icon(sym)+'<span>'+label+'</span><small>'+hours+'</small>';
   b.onclick=()=>{chosen=k;refresh();close(true)};menu.append(b)
  }
  btn.after(menu);pairs.push([btn,menu]);
  btn.onclick=()=>{
   const same=opened?.[0]===btn;
   close();closeMenu();if(same)return;
   refresh();menu.hidden=false;opened=[btn,menu];btn.setAttribute('aria-expanded','true');
   menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
 }
 for(const evt of ['pointerdown','focusin'])document.addEventListener(evt,e=>{if(opened&&!opened.some(el=>el.contains(e.target)))close()},true);
 document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}},true);
 addEventListener('popstate',()=>close());
 addEventListener('pageshow',e=>{if(e.persisted)chosen='auto';refresh()});
 addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh()
}
