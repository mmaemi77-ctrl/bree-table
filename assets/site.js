(function(){
  var hdr=document.querySelector('.hdr');
  function onScroll(){hdr.classList.toggle('stuck',window.scrollY>6)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var b=document.querySelector('.burger'),root=document.documentElement;
  function setMenu(open){root.classList.toggle('menu-open',open);b.setAttribute('aria-expanded',open?'true':'false');document.body.style.overflow=open?'hidden':''}
  b.addEventListener('click',function(){setMenu(!root.classList.contains('menu-open'))});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  document.querySelectorAll('.mnav a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  window.addEventListener('resize',function(){if(window.innerWidth>1000)setMenu(false)});
})();
