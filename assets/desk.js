'use strict';
function setupDesk({data,esc,content,reduce,closeMenu}){
 const el=id=>document.getElementById(id);
 const studio=el('studio'),sheet=el('sheet'),plane=el('surface'),camera=el('camera'),art=el('art'),spots=el('spots');
 art.onclick=e=>{
  if(state?.room||studio.classList.contains('moving'))return;
  const rect=art.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  if(narrow.matches){
   if(y<.41)jump('desk/lake');
   else if(y<.683&&x>.18&&x<.81)jump('desk/tech');
   else if(y>=.683&&y<.9&&x>.09&&x<.98)jump('desk/diary');
  }else if(y<.53)jump('desk/lake');
  else if(y<.91&&x>.18&&x<.5)jump('desk/tech');
  else if(y>.64&&y<.93&&x>.51&&x<.92)jump('desk/diary');
 };
 const pins=[...spots.children],rooms={tech:'技术',diary:'日常',lake:'随笔'};
 const narrow=matchMedia('(max-aspect-ratio: 9/10)');
 // Corners in source texture coordinates, clockwise from the upper left.
 const maps={
   wide:{ratio:1672/941,maxW:1.58,maxH:1.28,pivot:[.5,.62],
    tech:[[.182,.453],[.405,.443],[.42,.7],[.197,.729]],
    diary:[[.525,.676],[.818,.666],[.895,.894],[.55,.9]],
    lake:[[.409,.088],[.92,.088],[.92,.48],[.409,.48]]},
   portrait:{ratio:911/1727,maxW:1.43,maxH:1.31,pivot:[.49,.62],
    tech:[[.22,.436],[.66,.434],[.69,.588],[.239,.598]],
    diary:[[.131,.716],[.764,.687],[.953,.822],[.216,.876]],
    lake:[[.16,.125],[.88,.125],[.88,.39],[.16,.39]]}
 };
 let state=null,frame=0,depth=0,points={},box,offsets=new Map(),oldTitle='';
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=t=>t*t*(3-2*t);
 function layout(){
  if(!studio.open)return;
  const map=narrow.matches?maps.portrait:maps.wide;
  const w=studio.clientWidth,h=studio.clientHeight;
  // Protect all three targets on tablets, foldables and ultrawide displays.
  const W=Math.max(w,Math.min(h*map.ratio,w*map.maxW)),H=Math.max(h,Math.min(w/map.ratio,h*map.maxH));
  const x=(w-W)*map.pivot[0],y=(h-H)*map.pivot[1];
  Object.assign(art.style,{width:W+'px',height:H+'px',left:x+'px',top:y+'px'});
  box=[w,h];
  for(const b of pins){
   const id=b.dataset.room;
   const pts=points[id]=map[id].map(([u,v])=>[u*W+x,v*H+y]);
   const cx=pts.reduce((a,p)=>a+p[0],0)/4, cy=pts.reduce((a,p)=>a+p[1],0)/4;
   const dx=Math.max(50,Math.min(w-50,cx)),dy=Math.max(75,Math.min(h-38,cy));
   const bw=Math.max(98,Math.max(...pts.map(p=>Math.abs(p[0]-cx)))*1.95);
   const bh=Math.max(58,Math.max(...pts.map(p=>Math.abs(p[1]-cy)))*1.85);
   Object.assign(b.style,{left:(dx-bw/2)+'px',top:(dy-bh/2)+'px',width:bw+'px',height:bh+'px'});
  }
  if(state?.room)draw(depth,state.room);
  progress();
 }
 // Project the live HTML reading plane onto the four corners of the physical object.
 function project(pts,w,h){
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=pts;
  const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3;
  const det=a*e-b*d, g=(c*e-b*f)/det, k=(a*f-c*d)/det;
  return 'matrix3d('+[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,
   (x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].join(',')+')';
 }
 function draw(t,id){
  const [w,h]=box,quad=points[id];
  const cx=quad.reduce((sum,p)=>sum+p[0],0)/4,cy=quad.reduce((sum,p)=>sum+p[1],0)/4;
  const amount=smooth(t), z=1+amount*(id==='lake'?2.5:2.05);
  const x=(w/2-cx)*amount+cx*(1-z), y=(h/2-cy)*amount+cy*(1-z);
  camera.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';
  const fit=smooth(clamp((t-.22)/.78));
  const dest=[[0,0],[w,0],[w,h],[0,h]];
  const corners=quad.map(([u,v],i)=>[(u*z+x)*(1-fit)+dest[i][0]*fit,(v*z+y)*(1-fit)+dest[i][1]*fit]);
  plane.style.transform=t===1?'none':project(corners,w,h);
  plane.style.opacity=smooth(clamp((t-.24)/.48));
  spots.style.opacity=1-clamp(t*5);
 }
 function fly(id,toward){
  cancelAnimationFrame(frame);
  const from=depth,to=toward?1:0,duration=reduce.matches?0:Math.abs(to-from)*(toward?980:780);
  let start;
  studio.classList.add('moving');
  spots.inert=true;plane.inert=true;
  plane.hidden=false;
  function run(now){
   start??=now;
   const t=duration?clamp((now-start)/duration):1;
   depth=from+(to-from)*t;
   draw(depth,id);
   if(t<1){frame=requestAnimationFrame(run);return}
   studio.classList.remove('moving');
   plane.hidden=!toward;plane.inert=!toward;spots.inert=toward;
   if(!toward){camera.style.transform='none';delete studio.dataset.room}
   (toward?sheet:pins.find(p=>p.dataset.room===id)).focus({preventScroll:true});
   progress()
  }
  run(performance.now())
 }
 function progress(){
  sheet.classList.toggle('scrolled',sheet.scrollTop>60);
  const max=sheet.scrollHeight-sheet.clientHeight;
  el('meter').style.transform='scaleX('+(max>0?clamp(sheet.scrollTop/max):0)+')'
 }
 sheet.onscroll=progress;
 const date=p=>p.date.split('-').join('.');
 const isSub=t=>/^[一二三四五六七八九十]+、/.test(t);
 function fill(s,old){
  const posts=data.filter(p=>p.category===rooms[s.room]);
  const post=posts.find(p=>p.id===s.post)||(posts.length===1?posts[0]:null);
  const tech=s.room==='tech',book=s.room==='diary';
  const markup=tech?'<div class="ide"><i></i><i></i><i></i><span>lan / tech / '+(post?esc(post.id):'index')+'.md</span></div>':book?'<div class="binding"></div>':'<div class="panorama"></div>';
  const heading=tech?'技术手记':book?'日常手记':'邕江随笔';
  let html=markup+'<div class="print">';
  if(post&&posts.length>1)html+='<button class="toc" data-toc>全部'+rooms[s.room]+'文章</button>';
  if(!post){
   html+='<h2>'+heading+'</h2>';
   html+=posts.map(p=>'<button class="entry" data-post="'+esc(p.id)+'"><time>'+date(p)+'</time><strong>'+esc(p.title)+'</strong></button>').join('')||'<p>还没有文章。</p>';
  }else{
   html+='<time>'+date(post)+'</time><h2>'+esc(post.title)+'</h2>';
   html+=post.body.map(t=>isSub(t)?'<h3>'+esc(t)+'</h3>':'<p>'+content(t)+'</p>').join('');
  }
  html+='</div>';
  if(tech)html+='<div class="statusline"><span>⑂ main</span><span>UTF-8　 Markdown</span></div>';
  sheet.innerHTML=html;
  const skyline=sheet.querySelector('.panorama');
  if(skyline)renderSky(skyline,document.documentElement.dataset.light);
  if(tech)sheet.querySelectorAll('.print > *').forEach((p,i)=>p.dataset.line=String(i+1).padStart(2,'0'));
  document.title=(post?.title||heading)+' · Lan';
  sheet.setAttribute('aria-label',post?.title||heading);
  sheet.scrollTop=offsets.get(s.path)||0;
  if(old===s.room&&!reduce.matches){
   const node=sheet.querySelector('.print');
   node.animate([{opacity:.1,transform:s.post?'translateY(20px)':'translateY(-16px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
  }
  progress()
 }
 function show(path){
  const [,part,slug]=path.split('/');
  const room=Object.prototype.hasOwnProperty.call(rooms,part)?part:'';
  const post=data.find(p=>encodeURIComponent(p.id)===slug&&p.category===rooms[room])?.id;
  const prev=state;
  if(prev?.room)offsets.set(prev.path,sheet.scrollTop);
  state={room,post,path};
  if(!studio.open){
   oldTitle=document.title;
   closeMenu();
   document.documentElement.classList.add('inStudio');
   studio.showModal();studio.focus({preventScroll:true});layout();
   if(!reduce.matches)studio.animate([{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
  }
  el('sign').hidden=!!room;
  el('toDesk').hidden=!room;
  if(room){
   studio.dataset.room=room;plane.hidden=false;fill(state,prev?.room);
   if(prev?.room!==room||depth!==1)fly(room,true);
   else sheet.focus({preventScroll:true})
  }else{
   document.title='南宁书桌 · Lan';
   if(prev?.room)fly(prev.room,false)
  }
 }
 function close(){
  if(!studio.open)return;
  cancelAnimationFrame(frame);depth=0;state=null;
  studio.classList.remove('moving');delete studio.dataset.room;
  studio.close();document.documentElement.classList.remove('inStudio');
  spots.inert=false;spots.style.opacity='1';plane.hidden=true;camera.style.transform='none';
  document.title=oldTitle;
  el('focusMode').focus({preventScroll:true});
 }
 function jump(path){
  if(state?.path===path)return;
  const step=state?(history.state?.deskDepth||0)+1:1;
  history.pushState({deskDepth:step},'','#'+path);
  show(path)
 }
 function retreat(n,path){
  if(n>0&&history.state?.deskDepth>=n){history.go(-n);return}
  history.replaceState({deskDepth:0},'','#'+path);
  if(path==='home')close();else show(path)
 }
 let exiting=false;
 const leave=()=>{
   const n=history.state?.deskDepth||0;
   exiting=n>0;
   retreat(n,'home')
 };
 const home=()=>retreat(state?.post?2:1,'desk');
 const toc=()=>retreat(1,'desk/'+state.room);
 studio.oncancel=e=>{e.preventDefault();if(state?.post)toc();else if(state?.room)home();else leave()};
 studio.onkeydown=e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='f'){e.stopPropagation();e.preventDefault();leave()}};
 el('leave').onclick=leave;el('toDesk').onclick=home;
 pins.forEach(b=>b.onclick=()=>jump('desk/'+b.dataset.room));
 sheet.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.post)jump('desk/'+state.room+'/'+encodeURIComponent(b.dataset.post));else if(b?.hasAttribute('data-toc'))toc()};
 new ResizeObserver(layout).observe(studio);narrow.addEventListener('change',layout);
 return {open:()=>jump('desk'),restore(key){
   const inside=key==='desk'||key.startsWith('desk/');
   if(exiting){
    exiting=false;
    if(inside){history.replaceState({},'','#home');close();return true}
   }
   if(inside){show(key);return true}
   close();return false
 }}
}
