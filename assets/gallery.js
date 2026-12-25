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

  /* журнал */
  var book=document.querySelector('.mg-book');
  var pages=book?[].slice.call(book.querySelectorAll('.mg-page')):[];
  var pf=null,total=pages.length;
  var lbOpen=false;
  var secEl=document.querySelector('.mg-sec'),pgEl=document.querySelector('.mg-pg');
  var prevB=document.querySelector('.mg-prev'),nextB=document.querySelector('.mg-next');
  var shift=document.querySelector('.mg-shift');

  function wake(i){
    for(var k=i-3;k<=i+4;k++){
      var p=pages[k];if(!p)continue;
      [].forEach.call(p.querySelectorAll('img[loading="lazy"]'),function(im){im.loading='eager'});
    }
  }
  function state(){
    if(!pf)return;
    var i=pf.getCurrentPageIndex(),land=pf.getOrientation()==='landscape';
    var a=i,b=i;
    if(land&&i>0&&i<total-1){a=(i%2===1)?i:i-1;b=a+1;}
    var la=pages[a].getAttribute('data-sec'),lb=pages[b].getAttribute('data-sec');
    secEl.textContent=(la===lb)?la:la+' · '+lb;
    pgEl.textContent=(a===b?(a+1):(a+1)+'–'+(b+1))+' / '+total;
    prevB.disabled=(i<=0);
    nextB.disabled=(land?b>=total-1:i>=total-1);
    if(shift){shift.classList.toggle('at-start',land&&i===0);shift.classList.toggle('at-end',land&&i>=total-1);}
    wake(i);
  }
  function go(p){if(!pf)return;wake(p);if(Math.abs(p-pf.getCurrentPageIndex())<=2&&!reduce)pf.flip(p);else pf.turnToPage(p);setTimeout(state,30);}

  if(book&&window.St&&St.PageFlip){
    pf=new St.PageFlip(book,{
      width:500,height:680,size:'stretch',minWidth:340,maxWidth:700,minHeight:300,maxHeight:952,
      showCover:true,usePortrait:true,autoSize:true,mobileScrollSupport:true,
      maxShadowOpacity:reduce?0:.45,drawShadow:!reduce,flippingTime:reduce?250:900,
      showPageCorners:!reduce,swipeDistance:30,clickEventForward:true,startZIndex:2
    });
    pf.loadFromHTML(pages);
    book.mgFlip=pf;
    document.documentElement.classList.add('mg-ready');
    pf.on('flip',state);pf.on('changeOrientation',state);pf.on('init',state);
    setTimeout(state,50);
    prevB.addEventListener('click',function(){pf.flipPrev()});
    nextB.addEventListener('click',function(){pf.flipNext()});
    /* библиотека листает копии страниц, поэтому клики ловим делегированием */
    document.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('.mg-go,.mg-link');
      if(b)go(+b.getAttribute('data-page'));
    });
    /* свайп, начатый на кнопке или ссылке страницы, библиотека не видит: листаем сами */
    var bx=0,by=0,bt=0,onBtn=false,eat=false;
    book.addEventListener('touchstart',function(e){
      var t=e.target.closest&&e.target.closest('button,a');
      onBtn=!!t&&e.touches.length===1;
      if(onBtn){bx=e.touches[0].clientX;by=e.touches[0].clientY;bt=Date.now();}
    },{passive:true});
    book.addEventListener('touchend',function(e){
      if(!onBtn)return;onBtn=false;
      var t=e.changedTouches[0],dx=t.clientX-bx,dy=t.clientY-by;
      if(Math.abs(dx)>30&&Math.abs(dy)<60&&Date.now()-bt<500){
        eat=true;setTimeout(function(){eat=false},400);
        if(dx<0)pf.flipNext();else pf.flipPrev();
      }
    },{passive:true});
    book.addEventListener('click',function(e){if(eat){e.preventDefault();e.stopPropagation();eat=false;}},true);
    /* стрелки клавиатуры листают журнал, когда он на экране */
    var inView=false;
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){inView=es[0].isIntersecting},{threshold:.35}).observe(book);}
    document.addEventListener('keydown',function(e){
      if(lbOpen||!inView||e.altKey||e.ctrlKey||e.metaKey)return;
      var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
      if(e.key==='ArrowRight'){e.preventDefault();pf.flipNext()}
      else if(e.key==='ArrowLeft'){e.preventDefault();pf.flipPrev()}
    });
  }else{
    document.documentElement.classList.add('mg-flat');
    [].forEach.call(document.querySelectorAll('.mg-ctrl,.mg-tools,.mg-hint'),function(e){e.hidden=true});
    [].forEach.call(document.querySelectorAll('.mg-go'),function(b){b.addEventListener('click',function(){var p=pages[+b.getAttribute('data-page')];if(p)p.scrollIntoView({behavior:reduce?'auto':'smooth'})})});
  }

  /* увеличенный просмотр */
  var lb=document.querySelector('.gl-lb');
  var btns=[].slice.call(document.querySelectorAll('.gl-open'));
  if(!lb||!btns.length)return;
  var img=lb.querySelector('.gl-lb-img'),cap=lb.querySelector('.gl-lb-cap'),sec=lb.querySelector('.gl-lb-sec'),cnt=lb.querySelector('.gl-lb-count');
  var items=btns.map(function(b){return{src:b.getAttribute('data-full'),w:b.getAttribute('data-w'),h:b.getAttribute('data-h'),alt:b.getAttribute('data-alt')||'',cap:b.getAttribute('data-cap'),sec:b.getAttribute('data-sec')}});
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
    opener=from||null;show(i);lbOpen=true;
    document.documentElement.classList.add('gl-lock');
    if(native)lb.showModal();else{lb.setAttribute('open','');lb.querySelector('.gl-lb-x').focus();}
  }
  function cleanup(){
    lbOpen=false;
    document.documentElement.classList.remove('gl-lock');
    if(opener)opener.focus({preventScroll:true});
  }
  function close(){if(native){if(lb.open)lb.close();}else{lb.removeAttribute('open');cleanup();}}
  lb.addEventListener('close',cleanup);
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.gl-open');
    if(!b||lb.contains(b))return;
    e.stopPropagation();open(+b.getAttribute('data-i')||0,b);
  });
  lb.querySelector('.gl-lb-x').addEventListener('click',close);
  lb.querySelector('.gl-lb-prev').addEventListener('click',function(){show(cur-1)});
  lb.querySelector('.gl-lb-next').addEventListener('click',function(){show(cur+1)});
  lb.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}
    else if(e.key==='Escape'&&!native){close()}
  });
  var moved=false;
  lb.addEventListener('click',function(e){
    if(moved){moved=false;return}
    var t=e.target;
    if(t===lb||t.classList.contains('gl-lb-stage')||t.classList.contains('gl-lb-fig'))close();
  });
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
