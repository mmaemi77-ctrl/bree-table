(function(){
  var f=document.getElementById('rq');if(!f)return;
  var E=f.elements,sel=E.service,box=sel.closest('.fld'),pre=document.getElementById('f-pre');
  var done=document.getElementById('rq-done'),sum=document.getElementById('f-sum');
  var today=new Date();today.setHours(0,0,0,0);
  function iso(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
  var maxD=new Date(today);maxD.setFullYear(maxD.getFullYear()+2);E.date.min=iso(today);E.date.max=iso(maxD);
  // телефон: не больше 15 цифр (международный максимум), только цифры, пробелы, +, скобки и дефис
  E.contact.addEventListener('input',function(){var v=E.contact.value;if(/[@A-Za-zА-Яа-яЁё]/.test(v))return;
    var out='',n=0;for(var i=0;i<v.length;i++){var ch=v[i];if(/\d/.test(ch)){if(n<15){out+=ch;n++}}else if(/[\s+()\-]/.test(ch)&&!(ch==='+'&&out.replace(/\s/g,'').length)){out+=ch}}
    out=out.replace(/\s{2,}/g,' ');if(out!==v){var pos=E.contact.selectionStart-(v.length-out.length);E.contact.value=out;try{E.contact.setSelectionRange(pos,pos)}catch(e){}}});
  // гости: только две цифры
  E.guests.addEventListener('input',function(){var v=E.guests.value.replace(/\D/g,'').slice(0,2);if(v!==E.guests.value)E.guests.value=v});

  // услуга из адреса: contact.html?service=chef
  var q=null;try{q=new URLSearchParams(location.search).get('service')}catch(e){}
  var ok=q&&[].some.call(sel.options,function(o){return o.value&&o.value===q});
  sel.value=ok?q:'';
  box.classList.toggle('pre',!!ok);pre.hidden=!ok;
  sel.addEventListener('change',function(){box.classList.remove('pre');pre.hidden=true;check(sel)});

  var rules={
    name:function(v){return v.trim().length<2?'Напишите, как к вам обращаться':''},
    contact:function(v){v=v.trim();if(!v)return 'Оставьте телефон или email, чтобы Бри могла связаться';
      if(v.indexOf('@')>-1)return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Проверьте email: похоже, в нём опечатка';
      var d=v.replace(/\D/g,'').length;return d<10?'В номере не хватает цифр':(d>15?'В номере слишком много цифр':'')},
    service:function(v){return v?'':'Выберите формат, так Бри поймёт, с чего начать'},
    date:function(v){if(!v)return '';var d=new Date(v+'T00:00:00');if(isNaN(d))return 'Проверьте дату';return d<today?'Эта дата уже прошла':(d>maxD?'Заявки принимаются на два года вперёд':'')},
    guests:function(v){if(!v)return '';var n=+v;return (n>=6&&n<=20&&n%1===0)?'':'Bree’s Table принимает от 6 до 20 гостей'}
  };
  function check(el){var r=rules[el.name];if(!r)return true;var m=r(el.value),msg=document.getElementById('m-'+el.name);
    msg.textContent=m;el.setAttribute('aria-invalid',m?'true':'false');if(m)el.setAttribute('aria-describedby','m-'+el.name);else el.removeAttribute('aria-describedby');
    el.closest('.fld').classList.toggle('bad',!!m);return !m}
  Object.keys(rules).forEach(function(k){var el=E[k];
    el.addEventListener('blur',function(){if(el.value||el.getAttribute('aria-invalid')==='true')check(el)});
    el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el)})});

  f.addEventListener('submit',function(e){e.preventDefault();var first=null;
    Object.keys(rules).forEach(function(k){if(!check(E[k])&&!first)first=E[k]});
    if(first){sum.textContent='Проверьте отмеченные поля';first.focus();return}
    sum.textContent='';
    document.getElementById('d-name').textContent=E.name.value.trim();
    document.getElementById('d-svc').textContent='Формат: «'+sel.options[sel.selectedIndex].text.replace(/-/g,'\u2011')+'»'+(E.guests.value?', гостей: '+E.guests.value:'')+'.';
    f.hidden=true;done.hidden=false;
    var pl=done.querySelector('.ct-pline');
    if(pl){[].forEach.call(pl.querySelectorAll('path'),function(p,i){p.style.setProperty('--l',Math.ceil(p.getTotalLength()));p.style.setProperty('--d',(i*.05).toFixed(2)+'s')});
      pl.classList.remove('drawn');void pl.getBoundingClientRect();requestAnimationFrame(function(){pl.classList.add('drawn')})}
    done.focus({preventScroll:true});
    var r=done.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.6)scrollTo({top:scrollY+r.top-100,behavior:'smooth'});
  });
  document.getElementById('d-again').addEventListener('click',function(){f.reset();sel.value=ok?q:'';box.classList.toggle('pre',!!ok);pre.hidden=!ok;
    [].forEach.call(f.querySelectorAll('.fld.bad'),function(x){x.classList.remove('bad')});[].forEach.call(f.querySelectorAll('.f-msg'),function(x){x.textContent=''});
    done.hidden=true;f.hidden=false;E.name.focus()});
})();
