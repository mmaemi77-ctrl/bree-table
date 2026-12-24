(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  // сезоны: по умолчанию тот, что сейчас в Коннектикуте
  var wheel=document.querySelector('.mp-wheel');
  if(wheel){
    var m=new Date().getMonth(),now=m<2||m===11?'winter':m<5?'spring':m<8?'summer':'autumn';
    var tabs=[].slice.call(document.querySelectorAll('.mp-sea .tab')),pans=[].slice.call(document.querySelectorAll('.mp-sea .pan'));
    function pick(s,focus){
      wheel.setAttribute('data-active',s);
      tabs.forEach(function(t){var on=t.dataset.s===s;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
      pans.forEach(function(p){p.classList.toggle('on',p.dataset.s===s)});
    }
    tabs.forEach(function(t,i){
      if(t.dataset.s===now)t.classList.add('now');
      t.addEventListener('click',function(){pick(t.dataset.s)});
      t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length].dataset.s,true)});
    });
    [].forEach.call(wheel.querySelectorAll('.q'),function(q){q.addEventListener('click',function(){pick(q.dataset.s)})});
    pick(now);
  }
  var els=[].slice.call(document.querySelectorAll('.mp .rv'));
  if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
  els.forEach(function(e){io.observe(e)});
})();
