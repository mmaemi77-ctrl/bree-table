(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  var els=[].slice.call(document.querySelectorAll('.svp .rv, .flow-steps, .anno'));
  var line=document.querySelector('.sv-pline');
  if(line)[].forEach.call(line.querySelectorAll('path'),function(p,i){p.style.setProperty('--l',Math.ceil(p.getTotalLength()));p.style.setProperty('--d',(i*.06).toFixed(2)+'s');});
  if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});if(line)line.classList.add('drawn');return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){io.observe(e)});
  if(line)new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){line.classList.add('drawn');o.disconnect();}})},{threshold:.3}).observe(line);
})();
