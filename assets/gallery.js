(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* появление при прокрутке */
  var els=[].slice.call(document.querySelectorAll('.gl .rv'));
  if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.08,rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(e){io.observe(e)});
  }

  /* лайтбокс */
  var lb=document.querySelector('.gl-lb');
  var btns=[].slice.call(document.querySelectorAll('.gl-open'));
  if(!lb||!btns.length)return;
  var img=lb.querySelector('.gl-lb-img'),cap=lb.querySelector('.gl-lb-cap'),sec=lb.querySelector('.gl-lb-sec'),cnt=lb.querySelector('.gl-lb-count');
  var items=btns.map(function(b){var i=b.querySelector('img');return{src:b.getAttribute('data-full'),w:b.getAttribute('data-w'),h:b.getAttribute('data-h'),alt:i?i.alt:'',cap:b.getAttribute('data-cap'),sec:b.getAttribute('data-sec')}});
  var cur=0,opener=null,native=typeof lb.showModal==='function';
  function pad(n){return(n<10?'0':'')+n}
  function preload(i){var it=items[(i+items.length)%items.length];var p=new Image();p.src=it.src}
  function show(i){
    cur=(i+items.length)%items.length;var it=items[cur];
    img.classList.add('ld');
    img.onload=function(){img.classList.remove('ld')};
    img.width=it.w;img.height=it.h;img.alt=it.alt;img.src=it.src;
    if(img.complete)img.classList.remove('ld');
    cap.textContent=it.cap||'';cap.hidden=!it.cap;
    sec.textContent=it.sec;
    cnt.textContent=pad(cur+1)+' / '+pad(items.length);
    preload(cur+1);preload(cur-1);
  }
  function open(i,from){
    opener=from||null;show(i);
    document.documentElement.classList.add('gl-lock');
    if(native)lb.showModal();else{lb.setAttribute('open','');lb.querySelector('.gl-lb-x').focus();}
  }
  function cleanup(){
    document.documentElement.classList.remove('gl-lock');
    if(opener)opener.focus({preventScroll:true});
  }
  function close(){if(native){if(lb.open)lb.close();}else{lb.removeAttribute('open');cleanup();}}
  lb.addEventListener('close',cleanup);
  btns.forEach(function(b,i){b.addEventListener('click',function(){open(i,b)})});
  lb.querySelector('.gl-lb-x').addEventListener('click',close);
  lb.querySelector('.gl-lb-prev').addEventListener('click',function(){show(cur-1)});
  lb.querySelector('.gl-lb-next').addEventListener('click',function(){show(cur+1)});
  lb.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}
    else if(e.key==='Escape'&&!native){close()}
  });
  /* клик по пустому полю вокруг фото закрывает просмотр */
  var moved=false;
  lb.addEventListener('click',function(e){
    if(moved){moved=false;return}
    var t=e.target;
    if(t===lb||t.classList.contains('gl-lb-stage')||t.classList.contains('gl-lb-fig'))close();
  });
  /* свайп на телефоне */
  var sx=0,sy=0,tracking=false;
  function swiped(){moved=true;setTimeout(function(){moved=false},450)}
  var stage=lb.querySelector('.gl-lb-stage');
  stage.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;tracking=true;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  stage.addEventListener('touchend',function(e){
    if(!tracking)return;tracking=false;
    var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){swiped();show(cur+(dx<0?1:-1))}
    else if(dy>90&&Math.abs(dy)>Math.abs(dx)*1.5){swiped();close()}
  },{passive:true});
})();
