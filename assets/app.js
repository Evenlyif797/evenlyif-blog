(function(){
  var list=document.getElementById('post-list'),empty=document.getElementById('empty'),
      reader=document.getElementById('reader'),search=document.getElementById('search'),
      currentCat='全部';
  function render(){
    var q=(search.value||'').trim().toLowerCase();
    var items=window.POSTS.slice().sort(function(x,y){return y.date<x.date?-1:1;}).filter(function(p){
      var okCat=currentCat==='全部'||p.category===currentCat;
      var okQ=!q||(p.title+p.summary+p.category+p.body.join('')).toLowerCase().indexOf(q)>-1;
      return okCat&&okQ;
    });
    list.innerHTML='';empty.hidden=items.length>0;
    items.forEach(function(p){
      var el=document.createElement('article');el.className='post-card';
      el.innerHTML='<span class="tag"></span><h3></h3><p class="meta"></p><p class="sum"></p>';
      el.querySelector('.tag').textContent=p.category;
      el.querySelector('h3').textContent=p.title;
      el.querySelector('.meta').textContent=p.date;
      el.querySelector('.sum').textContent=p.summary;
      el.addEventListener('click',function(){openPost(p);});
      list.appendChild(el);
    });
  }
  function openPost(p){
    document.getElementById('reader-title').textContent=p.title;
    document.getElementById('reader-meta').textContent=p.date+' · '+p.category;
    var body=document.getElementById('reader-body');body.innerHTML='';
    p.body.forEach(function(line){var par=document.createElement('p');line.split(/(https?:\/\/[^\s]+)/g).forEach(function(part){if(/^https?:\/\//.test(part)){var a=document.createElement('a');a.href=part;a.target='_blank';a.rel='noopener';a.textContent=part;par.appendChild(a);}else{par.appendChild(document.createTextNode(part));}});body.appendChild(par);});
    reader.hidden=false;reader.scrollIntoView({behavior:'smooth'});
    initComments(p);
  }
  document.querySelectorAll('.chip').forEach(function(c){
    c.addEventListener('click',function(){
      document.querySelectorAll('.chip').forEach(function(x){x.classList.remove('active');});
      c.classList.add('active');currentCat=c.dataset.cat;render();
    });
  });
  document.querySelectorAll('[data-nav-cat]').forEach(function(a){
    a.addEventListener('click',function(){
      var cat=a.dataset.navCat;
      document.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('active',x.dataset.cat===cat);});
      currentCat=cat;render();
    });
  });
  search.addEventListener('input',render);
  document.getElementById('back').addEventListener('click',function(){reader.hidden=true;document.getElementById('posts').scrollIntoView({behavior:'smooth'});});
  var walineInstance=null;
  function initComments(p){
    var el=document.getElementById('comments');el.innerHTML='';
    import('https://unpkg.com/@waline/client@v3/dist/waline.js').then(function(m){
      if(walineInstance&&walineInstance.destroy)walineInstance.destroy();
      walineInstance=m.init({el:'#comments',serverURL:'https://evenlyif-comments.vercel.app',path:'/posts/'+p.id,lang:'zh-CN',dark:'auto',meta:['nick','mail','link'],requiredMeta:['nick'],login:'disable',commentSorting:'latest',pageSize:20});
    }).catch(function(){el.textContent='评论加载失败，刷新试试。';});
  }
  render();
})();
