(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const icons={
expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
shrink:'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',
search:'M18 18l4 4 M19 10.5A8.5 8.5 0 1 1 2 10.5a8.5 8.5 0 1 1 17 0',
moon:'M21 14A9.3 9.3 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
down:'M12 4v16m-7-7 7 7 7-7',next:'M3 12h18m-7-7 7 7-7 7',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4',
menu:'M3 6h18M3 12h18M3 18h18',pine:'M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4',
leaf:'M4 18C-1 1 14 7 21 2c1 15-5 20-14 17M2 22c3-6 8-7 13-12'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[k]+'"/></svg>';
all('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards=$('#cards'),search=$('#search'),root=document.documentElement,mode=$('#mode'),reader=$('#reader'),main=$('main'),hero=$('.hero'),posts=$('#posts');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let cat='全部',current='',lastY=0,comments,turn=0;
const data=window.POSTS.slice().sort((a,b)=>b.date.localeCompare(a.date));
function enter(el,delay=0){
 if(!reduce.matches)el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:250,delay,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})
}
function render(stagger=true){
 const words=search.value.toLowerCase().trim().split(/\s+/);
 const results=data.filter(p=>(cat==='全部'||cat===p.category)&&words.every(w=>[p.category,p.title,p.summary,...p.body].join(' ').toLowerCase().includes(w)));
 $('#heading').textContent=search.value.trim()?'搜索结果 · '+results.length:'最新文章';
 all('.cats button').forEach(b=>{b.classList.toggle('on',cat===b.textContent);b.setAttribute('aria-pressed',cat===b.textContent)});
 cards.innerHTML=results.map(p=>'<a class="tile" href="#read/'+encodeURIComponent(p.id)+'"><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p></div><div class="info"><time>'+esc(p.date.replaceAll("-","."))+'</time><span>'+esc(p.category)+'</span></div></a>').join('');
 $('#empty').hidden=!!results.length;
 if(stagger)all('.tile').forEach((el,i)=>enter(el,Math.min(i,6)*22))
}
const go=y=>window.scrollTo({top:y,behavior:reduce.matches?'instant':'smooth'});
const reading=()=>current.startsWith('read/');
const scrollPosts=()=>go(posts.offsetTop-$('header').offsetHeight+1);
function closeMenu(){$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
function syncMode(){let n=root.classList.contains('night');$('#light').innerHTML=icon(n?'sun':'moon');mode.setAttribute('aria-label',n?'切换日光模式':'切换夜间模式');mode.title=mode.ariaLabel;mode.setAttribute('aria-pressed',n)}
mode.onclick=()=>{root.classList.toggle('night');syncMode();try{localStorage.lanMode=root.classList.contains('night')?'night':'day'}catch{}};
syncMode();
all('.cats button').forEach(b=>b.onclick=()=>{cat=b.textContent;render()});
$('#clear').onclick=()=>{search.value='';cat='全部';render();search.focus({preventScroll:true})};
function change(key,replace=false){
 if(current!==key)history[replace?'replaceState':'pushState']({},'','#'+key);
 route(key)
}
search.oninput=()=>{if(!['home','posts'].includes(current)){change('posts',true)}else{render();if(scrollY<posts.offsetTop-100||scrollY>posts.offsetTop+10)scrollPosts()}};
search.onkeydown=e=>{if(e.key==='Enter'){search.blur();scrollPosts()}};
document.addEventListener('keydown',e=>{if(zoom.open||studioDialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key==='Escape'){closeMenu();return}
 if(e.target.closest('input,textarea,[contenteditable]'))return;
 if(e.key.toLowerCase()==='f'){e.preventDefault();desk.open();return}

 if(e.key==='/'&&!e.target.closest('input,textarea,[contenteditable]')&&!$('#zoom').open){e.preventDefault();search.focus();search.select()}});
$('#topBtn').onclick=()=>go(0);
function content(s){return esc(s).replace(/https?:\/\/[^\s，。；）”“]+/g,u=>'<a href="'+u+'" target="_blank" rel="noopener">'+u+'</a>')}
const live=['evenlyif.cn','www.evenlyif.cn'].includes(location.hostname);
function read(p){
 reader.innerHTML='<a href="#posts">← 返回文章列表</a><h2>'+esc(p.title)+'</h2><div class="meta">'+esc(p.category)+'　·　'+esc(p.date)+'</div>'+p.body.map(s=>/^[一二三四五六七八九十]+、/.test(s)?'<h3>'+esc(s)+'</h3>':'<p>'+content(s)+'</p>').join('')+'<div id="comments"></div>';
 let el=$('#comments');
 if(!live){el.textContent='预览模式下不发布评论。';return}
 import('./waline.js').then(m=>{if(el.isConnected)comments=m.init({el,serverURL:'https://comments.evenlyif.cn',path:'/posts/'+p.id,lang:'zh-CN',dark:'.night',meta:['nick','mail','link'],requiredMeta:['nick'],login:'disable',commentSorting:'latest',pageSize:20})}).catch(()=>el.textContent='暂时无法加载评论。')
}
function paint(key,back=false){
 closeMenu();let p=data.find(p=>'read/'+encodeURIComponent(p.id)===key);
 if(!p&&!['home','posts','about','feed','tree'].includes(key))key='home';
 let old=current,wasListing=old==='home'||old==='posts',listing=key==='posts'||key==='home';
 if(wasListing&&p)lastY=scrollY;
 current=key;
 if(comments){comments.destroy?.();comments=null}
 $('#tree').replaceChildren();
 for(const el of main.children)el.hidden=!(listing&&(el===hero||el===posts)||el.id===key||p&&el===reader);
 $('footer').hidden=key==='tree';
 if(p)read(p);
 if(key==='tree'){
  const frame=document.createElement('iframe');
  frame.title='圣诞心愿树';
  frame.src='christmas.html';
  frame.onload=()=>{
   const doc=frame.contentDocument;
   doc?.querySelector('a[href="index.html#home"]')?.addEventListener('click',e=>{e.preventDefault();change('home')});
  };
  $('#tree').append(frame)
 }
 if(listing){if(key==='home'&&!back&&old){search.value='';cat='全部'}render(!old)}
 let active=p||listing?'home':key;
 all('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+active));
 document.title=p?p.title+' · Lan':'Lan 的个人博客';


 if(old.startsWith('read/')&&(key==='posts'||(back&&listing)))scrollTo(0,lastY);
 else if(listing&&key==='posts')scrollTo(0,Math.max(0,posts.offsetTop-$('header').offsetHeight));
 else scrollTo(0,0);
}
let activeMotion;
const effects={next:['translateX(50px)','translateX(-25px)'],prev:['translateX(-50px)','translateX(25px)'],
 open:['translateY(50px)','translateY(-18px) scale(.98)'],close:['translateY(-24px)','translateY(36px)'],
 focus:['scale(.978)','scale(1.025)'],normal:['scale(1.024)','scale(.98)']};
function move(kind,update){
 const token=++turn;
 activeMotion?.skipTransition();
 main.getAnimations().forEach(a=>a.cancel());
 if(reduce.matches){update();return}
 const [from,to]=effects[kind];
 root.style.setProperty('--in',from);
 root.style.setProperty('--out',to);
 if(document.startViewTransition){
   const vt=document.startViewTransition(()=>{if(token===turn)update()});
   activeMotion=vt;
   vt.finished.finally(()=>{if(activeMotion===vt)activeMotion=null});
 }else{
   main.animate([{opacity:1,transform:'none'},{opacity:0,transform:to}],{duration:160,easing:'ease-in'}).finished.then(()=>{
     if(token!==turn)return;
     update();
     main.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.75,.22,1)'});
   }).catch(()=>{});
 }
}
const studioDialog=$('#studio');
const desk=setupDesk({data,esc,content,reduce,mode,closeMenu});
$('#focusMode').onclick=desk.open;
function route(key,back=false){
 closeMenu();
 const old=current,listing=['home','posts'].includes(key);
 if(!old){paint(key,back);return}

 if(key===old&&!activeMotion){go(0);return}
 const order=['home','posts','feed','tree','about'];
 const kind=key.startsWith('read/')?'open':reading()&&listing?'close':order.indexOf(key)<order.indexOf(old)?'prev':'next';
 move(kind,()=>{
   paint(key,back);
   if(document.activeElement!==search){
     main.tabIndex=-1;
     main.focus({preventScroll:true})
   }
 })
}

const zoom=$('#zoom');
document.addEventListener('click',e=>{
 if(e.target.closest('#studio'))return;
 if(!e.target.closest('header'))closeMenu();
 const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(a.closest('.fb-photos')){e.preventDefault();zoom.querySelector('img').src=a.href;zoom.showModal();enter(zoom);return}
 if(!a.getAttribute('href').startsWith('#'))return;
 e.preventDefault();change(a.hash.slice(1))
});
zoom.onclick=()=>zoom.close();
history.scrollRestoration='manual';
window.onpopstate=()=>{
 const key=location.hash.slice(1);
 if(!desk.restore(key)&&current!==(key||'home'))route(key,true);
};
const first=location.hash.slice(1);
paint(first.startsWith('desk')?'home':first);
desk.restore(first)
})();
