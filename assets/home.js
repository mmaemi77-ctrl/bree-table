(function(){
  var stage=document.getElementById('stage'); if(!stage) return;
  var inner=stage.querySelector('.stage-in'), hdr=document.querySelector('.hdr');
  var w1=inner.querySelector('.w1'), w2=inner.querySelector('.w2'), mast=inner.querySelector('.mast'), sub=inner.querySelector('.mast-sub'), hint=inner.querySelector('.hint');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(pointer: fine)').matches;
  // [x %W, низ %H, ширина в U, поворот]; t — окно анимации по прокрутке; d — глубина для мышки
  var S={
    star1:{d:.9,float:1,t:[.06,.5],L:{s:[37,44,5,0],e:[39,22,4,-10]},P:{s:[30,48,8,0],e:[14,46,7,-10]}},
    cherries:{d:.9,float:1,t:[.07,.56],L:{s:[63,56,7,12],e:[59.5,26,7,-6]},P:{s:[70,52,12,12],e:[84,44,13,-8]}},
    candelabra:{d:.45,t:[.10,.6],L:{s:[31,94,23,0],e:[17,101,30,-2]},P:{s:[20,84,28,0],e:[13,100,30,-2]}},
    coupe:{d:.5,t:[.12,.62],L:{s:[67,93,10,0],e:[90,100,13.5,3]},P:{s:[74,84,13,0],e:[90,100,16,3]}},
    bree:{d:.22,t:[.08,.6],L:{h:88,s:[50,184],e:[50,102]},P:{h:61,s:[50,160],e:[50,101]}},
    cloche:{d:.35,t:[.03,.44],L:{s:[50,93,50,0],e:[50,-34,42,-10]},P:{s:[50,80,74,0],e:[50,-26,62,-10]}},
    wine:{d:.85,t:[.10,.6],L:{s:[38.5,95,14,0],e:[32,103,15,-3]},P:{s:[30,86,20,0],e:[28,102,21,-3]}},
    macatower:{d:.8,t:[.11,.62],L:{s:[74,95,18,0],e:[68.5,102,19,0]},P:{s:[78,86,22,0],e:[75,102,24,0]}},
    tartslice:{d:1,t:[.13,.64],L:{s:[60,99,14,0],e:[80,104,18,6]},P:{s:[64,90,18,0],e:[59,106,20,6]}},
    peony:{d:1.1,t:[.12,.63],L:{s:[24,93,14,0],e:[6,105,18,-12]},P:{s:[16,80,20,0],e:[40,107,20,-14]}}
  };
  var objs=[].map.call(inner.querySelectorAll('[data-k]'),function(el){return {el:el,k:el.dataset.k,a:parseFloat(el.dataset.a),sp:S[el.dataset.k],ph:Math.random()*6.28}});
  var W,H,land,U,top0,range,p=reduce?1:0,mx=0,my=0,tmx=0,tmy=0,first=true;
  function clamp(v){return v<0?0:v>1?1:v}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  var copyL=inner.querySelector('.copy-l');
  function measure(){
    W=inner.clientWidth;H=inner.clientHeight;land=W/H>1.05;U=land?H/100:Math.min(W,H*.55)/100;
    top0=stage.getBoundingClientRect().top+window.scrollY;range=Math.max(1,stage.offsetHeight-H);
    // на телефоне Бри встаёт ниже текста и кнопки: если экран короткий, она и стол уменьшаются
    var bh=S.bree[land?'L':'P'].h*H/100;
    if(!land){var room=(H*S.bree.P.e[1]/100-(copyL.offsetTop+copyL.offsetHeight)-14)/.975;if(room<bh){U*=Math.max(.6,room/bh);bh=Math.max(room,H*.3);}}
    objs.forEach(function(o){var sp=o.sp[land?'L':'P'];var w=o.k==='bree'?bh*o.a:sp.e[2]*U;o.w=w;o.h=w/o.a;o.el.style.width=w+'px';if(o.el.tagName==='DIV'){o.el.style.height=o.h+'px';o.el.style.fontSize=(w/100)+'px';}});
  }
  function frame(now){
    var y=window.scrollY,tp=reduce?1:clamp((y-top0)/range);
    p+=(tp-p)*.16; if(Math.abs(tp-p)<.0004)p=tp;
    mx+=(tmx-mx)*.07; my+=(tmy-my)*.07;
    var visible=y<top0+stage.offsetHeight;
    if(visible||first){
      objs.forEach(function(o){
        var sp=o.sp[land?'L':'P'],s=sp.s,e=sp.e,win=o.sp.t,t=ease(clamp((p-win[0])/(win[1]-win[0])));
        var x=(s[0]+(e[0]-s[0])*t)*W/100,b=(s[1]+(e[1]-s[1])*t)*H/100,sc=1,r=0;
        if(o.k!=='bree'){sc=(s[2]+(e[2]-s[2])*t)/e[2];r=s[3]+(e[3]-s[3])*t;}
        var fx=mx*o.sp.d*26,fy=my*o.sp.d*15;
        if(o.sp.float&&!reduce){fy+=Math.sin(now/950+o.ph)*5;r+=Math.sin(now/1400+o.ph)*3;}
        o.el.style.transform='translate3d('+(x-o.w/2+fx).toFixed(1)+'px,'+(b-o.h+fy).toFixed(1)+'px,0) rotate('+r.toFixed(2)+'deg) scale('+sc.toFixed(4)+')';
      });
      var tm=ease(clamp(p/.4));
      w1.style.transform='translate3d('+(-tm*.55*W+mx*9).toFixed(1)+'px,'+(my*6).toFixed(1)+'px,0)';
      w2.style.transform='translate3d('+(tm*.55*W+mx*9).toFixed(1)+'px,'+(my*6).toFixed(1)+'px,0)';
      mast.style.opacity=(1-tm*1.15).toFixed(3); sub.style.opacity=(1-clamp(p/.14)).toFixed(3);
      hint.style.opacity=(1-clamp(p/.06)).toFixed(3); hint.style.visibility=p>.06?'hidden':'visible';
      inner.classList.toggle('show1',p>.58); inner.classList.toggle('show2',p>.66);
      if(first){inner.classList.add('ready');first=false;}
    }
    hdr.classList.toggle('solid',document.documentElement.classList.contains('menu-open')||y>top0+range+2);
    requestAnimationFrame(frame);
  }
  if(fine&&!reduce)inner.addEventListener('pointermove',function(e){tmx=(e.clientX/W-.5)*2;tmy=(e.clientY/H-.5)*2});
  // блик на тиснении: на компьютере идёт за мышкой, на телефоне за пальцем и прокруткой
  var embs=[].slice.call(document.querySelectorAll('.emb'));
  function shine(x,y){embs.forEach(function(em){var r=em.getBoundingClientRect();if(!r.width)return;em.style.setProperty('--lx',((x-r.left)/r.width*100).toFixed(1)+'%');em.style.setProperty('--ly',((y-r.top)/r.height*100).toFixed(1)+'%');});}
  if(!reduce){
    document.addEventListener('pointermove',function(e){shine(e.clientX,e.clientY)},{passive:true});
    document.addEventListener('touchmove',function(e){var t=e.touches[0];if(t)shine(t.clientX,t.clientY)},{passive:true});
    if(!fine)window.addEventListener('scroll',function(){var k=(window.scrollY%900)/900;shine(innerWidth*(.15+.7*k),innerHeight*(.25+.5*k))},{passive:true});
  }
  hint.addEventListener('click',function(){window.scrollTo({top:top0+range,behavior:reduce?'auto':'smooth'})});
  window.addEventListener('resize',measure);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
  measure();requestAnimationFrame(frame);
})();

/* философия: стрелки-приборы идут к 19:00, пион рисуется линией */
(function(){
  var sec=document.getElementById('phil'); if(!sec) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var steps=[].slice.call(sec.querySelectorAll('.step')), knife=sec.querySelector('.knife'), fork=sec.querySelector('.fork');
  var cap=sec.querySelector('.clock-cap'), capB=cap.querySelector('b'), capS=cap.querySelector('span'), cur=-1, q=reduce?1:0;
  var line=sec.querySelector('.pline');
  [].forEach.call(line.querySelectorAll('path'),function(p,i){var l=Math.ceil(p.getTotalLength());p.style.setProperty('--l',l);p.style.setProperty('--d',(i*0.06).toFixed(2)+'s');});
  if(reduce||!('IntersectionObserver' in window)) line.classList.add('drawn');
  else new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){line.classList.add('drawn');o.disconnect();}})},{threshold:.35}).observe(line);
  function setStep(i){
    if(i===cur) return; cur=i;
    steps.forEach(function(s,k){s.classList.toggle('on',k===i)});
    var w=steps[i].dataset.when, last=i===steps.length-1;
    cap.classList.add('swap');
    setTimeout(function(){capB.textContent=last?w:w.toLowerCase();capS.textContent=last?'гости у двери':'до прихода гостей';cap.classList.remove('swap');},reduce?0:200);
  }
  function target(){
    // 0, когда первый шаг в центре экрана; 1, когда верх последнего шага поднялся до 55% высоты
    var mid=innerHeight*.55, a=steps[0].getBoundingClientRect(), z=steps[steps.length-1].getBoundingClientRect();
    var c0=a.top+a.height/2-mid*.0, c1=z.top+Math.min(z.height*.35,innerHeight*.12);
    var t=(mid-c0)/(c1-c0); return t<0?0:t>1?1:t;
  }
  function draw(){
    var t=reduce?1:target(); q+=(t-q)*.12; if(Math.abs(t-q)<.0005)q=t;
    var turns=7, mAng=360*turns*q, hAng=30*turns*q; // от 12:00 до 19:00
    knife.style.transform='rotate('+mAng.toFixed(2)+'deg)';
    fork.style.transform='rotate('+hAng.toFixed(2)+'deg)';
    var i=Math.round(q*(steps.length-1)); setStep(i);
    requestAnimationFrame(draw);
  }
  if(reduce){steps.forEach(function(s){s.classList.add('on')});}
  requestAnimationFrame(draw);
})();
