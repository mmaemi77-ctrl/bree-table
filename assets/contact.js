/* Контакты Bree's Table: заявка в два шага.
   Куда уходит заявка, задаёт форма:
     <form id="rq" data-endpoint="" data-access-key="">
   data-endpoint   адрес сервиса приёма заявок, например https://formspree.io/f/xxxxxxx
   data-access-key только для сервисов, которым нужен ключ в теле запроса (Web3Forms: access_key)
   Пока data-endpoint пустой, форма работает в демо-режиме: проверяет поля и ничего не отправляет.
   Предпросмотр состояний без отправки: contact.html?preview=sending | success | error | demo */
(function(){
  var f=document.getElementById('rq');if(!f)return;
  var E=f.elements;
  var endpoint=(f.getAttribute('data-endpoint')||'').trim();
  var accessKey=(f.getAttribute('data-access-key')||'').trim();
  var demo=!endpoint;
  var $=function(id){return document.getElementById(id)};
  var card=$('cn-card'),prog=card.querySelector('.cn-prog');
  var steps=[].slice.call(f.querySelectorAll('.cn-step'));
  var sel=E.service,svcBox=sel.closest('.fld'),pre=$('f-pre');
  var done=$('rq-done'),dd=$('cn-dd'),err=$('cn-err'),errT=$('cn-err-t'),status=$('cn-status');
  var sendB=$('b-send'),sendL=sendB.querySelector('.lbl');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var busy=false;

  document.documentElement.classList.add('js');
  $('cn-demo').hidden=!demo;

  /* даты: с сегодняшнего дня и на два года вперёд */
  var today=new Date();today.setHours(0,0,0,0);
  function iso(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
  var maxD=new Date(today);maxD.setFullYear(maxD.getFullYear()+2);
  E.date.min=iso(today);E.date.max=iso(maxD);

  /* телефон: до 15 цифр, плюс только в начале, допустимы пробелы, скобки и дефис */
  E.phone.addEventListener('input',function(){
    var v=E.phone.value,out='',n=0;
    for(var i=0;i<v.length;i++){var ch=v[i];
      if(/\d/.test(ch)){if(n<15){out+=ch;n++}}
      else if(ch==='+'){if(!out.replace(/\s/g,''))out+=ch}
      else if(/[\s()\-]/.test(ch))out+=ch}
    out=out.replace(/\s{2,}/g,' ');
    if(out!==v){var pos=E.phone.selectionStart-(v.length-out.length);E.phone.value=out;try{E.phone.setSelectionRange(pos,pos)}catch(e){}}
  });

  /* гости: две цифры и кнопки − / + в пределах 6–20 */
  var nbs=[].slice.call(f.querySelectorAll('.cn-nb'));
  function syncNum(){var n=parseInt(E.guests.value,10);nbs[0].disabled=!(n>6);nbs[1].disabled=n>=20}
  E.guests.addEventListener('input',function(){var v=E.guests.value.replace(/\D/g,'').slice(0,2);if(v!==E.guests.value)E.guests.value=v;syncNum()});
  nbs.forEach(function(b){b.addEventListener('click',function(){
    var n=parseInt(E.guests.value,10),d=+b.getAttribute('data-d');
    n=isNaN(n)?6:Math.min(20,Math.max(6,n+d));
    E.guests.value=n;syncNum();check('guests');
  })});
  syncNum();

  /* формат из адреса: contact.html?service=chef */
  var params;try{params=new URLSearchParams(location.search)}catch(e){params={get:function(){return null}}}
  var q=params.get('service');
  var fromLink=!!q&&[].some.call(sel.options,function(o){return o.value&&o.value===q});
  function applyService(){sel.value=fromLink?q:'';svcBox.classList.toggle('pre',fromLink);pre.hidden=!fromLink}
  applyService();
  show(1,false);
  sel.addEventListener('change',function(){svcBox.classList.remove('pre');pre.hidden=true;check('service')});

  /* правила проверки */
  function phoneMsg(v){var d=v.replace(/\D/g,'').length;return d<10?'В номере не хватает цифр':(d>15?'В номере слишком много цифр':'')}
  function emailMsg(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Проверьте email: похоже, в нём опечатка'}
  var rules={
    name:function(){var v=E.name.value.trim();return v.length<2||!/[A-Za-zА-Яа-яЁё]/.test(v)?'Напишите, как к вам обращаться: имя и фамилию':''},
    phone:function(){var v=E.phone.value.trim();return v?phoneMsg(v):''},
    email:function(){var v=E.email.value.trim();return v?emailMsg(v):''},
    reach:function(){return E.phone.value.trim()||E.email.value.trim()?'':'Оставьте телефон или email, достаточно одного'},
    service:function(){return sel.value?'':'Выберите формат. Если ещё не решили, подойдёт «Пока не определились»'},
    date:function(){var v=E.date.value;if(!v)return '';var d=new Date(v+'T00:00:00');if(isNaN(d))return 'Проверьте дату';
      return d<today?'Эта дата уже прошла':(d>maxD?'Заявки принимаются на два года вперёд':'')},
    guests:function(){var v=E.guests.value;if(!v)return '';var n=+v;return n>=6&&n<=20?'':'Bree’s Table принимает от 6 до 20 гостей'},
    consent:function(){return E.consent.checked?'':'Без согласия я не смогу связаться с вами по заявке'}
  };
  var target={name:E.name,phone:E.phone,email:E.email,reach:E.phone,service:sel,date:E.date,guests:E.guests,consent:E.consent};
  var wrapOf={reach:$('g-reach'),consent:f.querySelector('.cn-ok')};
  function describe(el){
    var ids=[];
    if(el===E.phone||el===E.email){ids.push('h-reach');if($('m-reach').textContent)ids.push('m-reach')}
    var own=$('m-'+el.name);if(own&&own.textContent)ids.push(own.id);
    if(ids.length)el.setAttribute('aria-describedby',ids.join(' '));else el.removeAttribute('aria-describedby');
  }
  function check(k){
    var m=rules[k](),el=target[k],msg=$('m-'+k),wrap=wrapOf[k]||el.closest('.fld');
    msg.textContent=m;wrap.classList.toggle('bad',!!m);
    if(k==='reach'){[E.phone,E.email].forEach(function(x){
      if(m||rules[x.name]())x.setAttribute('aria-invalid','true');else x.removeAttribute('aria-invalid');describe(x)})}
    else{if(m)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');describe(el)}
    return !m;
  }
  var STEP1=['name','phone','email','reach','service'],STEP2=['date','guests','consent'];
  function checkAll(list){var first=null;list.forEach(function(k){if(!check(k)&&!first)first=target[k]});return first}

  /* проверка при уходе с поля и при исправлении */
  [['name',E.name],['phone',E.phone],['email',E.email],['date',E.date],['guests',E.guests]].forEach(function(p){
    var k=p[0],el=p[1],isReach=(k==='phone'||k==='email');
    el.addEventListener('blur',function(){if(el.value||el.hasAttribute('aria-invalid'))check(k);if(isReach&&$('m-reach').textContent)check('reach')});
    el.addEventListener('input',function(){if(el.hasAttribute('aria-invalid'))check(k);if(isReach&&$('m-reach').textContent)check('reach')});
  });
  E.consent.addEventListener('change',function(){if(wrapOf.consent.classList.contains('bad'))check('consent')});

  /* шаги */
  function label(){return sel.value?sel.options[sel.selectedIndex].text:''}
  function plain(t){return t.replace(/\u2011/g,'-')}
  function recap(){
    $('cn-recap').textContent=[E.name.value.trim(),label(),(E.phone.value.trim()||E.email.value.trim()).replace(/ /g,'\u00a0')].filter(Boolean).join(' · ');
  }
  function show(n,focus){
    steps.forEach(function(s){s.hidden=+s.getAttribute('data-step')!==n});
    [].forEach.call(prog.children,function(li){var p=+li.getAttribute('data-p');
      li.classList.toggle('on',p===n);li.classList.toggle('done',p<n);
      if(p===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
    if(n===2)recap();
    if(focus!==false){
      var r=card.getBoundingClientRect(),hh=76;
      if(r.top<hh||r.top>innerHeight*.5)scrollTo({top:scrollY+r.top-hh-16,behavior:reduce?'auto':'smooth'});
      steps[n-1].querySelector('.cn-leg').focus({preventScroll:true});
    }
  }
  $('b-next').addEventListener('click',function(){
    var first=checkAll(STEP1);
    if(first){first.focus();return}
    show(2);
  });
  $('b-back').addEventListener('click',function(){if(!busy)show(1)});
  $('b-edit').addEventListener('click',function(){if(!busy){show(1,false);E.name.focus()}});

  /* что уходит в сервис приёма заявок */
  function payload(){
    var nm=E.name.value.trim();
    var d={
      name:nm,
      phone:E.phone.value.trim(),
      email:E.email.value.trim(),
      format:plain(label()),
      format_code:sel.value,
      from_service_page:fromLink?'да':'нет',
      date:E.date.value,
      guests:E.guests.value,
      place:E.place.value.trim(),
      food:E.food.value.trim(),
      wishes:E.wish.value.trim(),
      consent:E.consent.checked?'да':'нет',
      page:location.origin+location.pathname,
      _subject:'Заявка Bree’s Table: '+plain(label())+(nm?' · '+nm:'')
    };
    if(accessKey){d.access_key=accessKey;d.subject=d._subject;d.from_name='Bree’s Table'}
    return d;
  }

  function setBusy(on){
    busy=on;f.classList.toggle('sending',on);f.setAttribute('aria-busy',on?'true':'false');
    sendB.disabled=on;$('b-back').disabled=on;$('b-edit').disabled=on;$('b-retry').disabled=on;
    sendL.textContent=on?'Отправляем…':'Отправить заявку';
    status.textContent=on?'Отправляем заявку, это займёт несколько секунд.':'';
    [].forEach.call(steps[1].querySelectorAll('input,textarea'),function(x){x.readOnly=on});
    E.consent.disabled=on;nbs.forEach(function(b){b.disabled=on});if(!on)syncNum();
  }
  function showError(msg){err.hidden=false;errT.textContent=msg}
  function summary(){
    var bits=[];if(label())bits.push('Формат: «'+label()+'»');
    if(E.date.value){var d=new Date(E.date.value+'T00:00:00');bits.push('дата: '+d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}))}
    if(E.guests.value)bits.push('гостей: '+E.guests.value);
    return bits.length?bits.join(', ')+'.':'';
  }
  function reveal(el){
    f.hidden=true;prog.hidden=true;el.hidden=false;
    var pe=el.querySelector('.ct-peony');
    if(pe){pe.classList.remove('bloom');void pe.getBoundingClientRect();requestAnimationFrame(function(){requestAnimationFrame(function(){pe.classList.add('bloom')})})}
    el.focus({preventScroll:true});
    var r=card.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.6)scrollTo({top:scrollY+r.top-100,behavior:reduce?'auto':'smooth'});
  }
  function success(){var s=summary();$('d-svc').textContent=s;$('d-svc').hidden=!s;reveal(done)}

  function send(){
    err.hidden=true;
    var data=payload();
    setBusy(true);
    var ctrl='AbortController' in window?new AbortController():null;
    var timer=setTimeout(function(){if(ctrl)ctrl.abort()},15000);
    var ok=false;
    fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),signal:ctrl?ctrl.signal:undefined})
      .then(function(res){
        return res.json().catch(function(){return {}}).then(function(j){
          if(res.ok&&j.success!==false){ok=true;return}
          var detail=j&&j.errors&&j.errors[0]&&j.errors[0].message?' ('+j.errors[0].message+')':(j&&j.message?' ('+j.message+')':'');
          showError('Сервис приёма заявок ответил ошибкой'+detail+'. Все данные остались в форме, попробуйте отправить ещё раз через минуту.');
        });
      })
      .catch(function(e){
        showError(e&&e.name==='AbortError'
          ?'Сервис приёма заявок долго не отвечает. Данные остались в форме, попробуйте ещё раз.'
          :'Похоже, пропало соединение с интернетом. Данные остались в форме, проверьте связь и отправьте ещё раз.');
      })
      .then(function(){
        clearTimeout(timer);setBusy(false);
        if(ok)success();else $('b-retry').focus();
      });
  }

  f.addEventListener('submit',function(e){
    e.preventDefault();if(busy)return;
    var first1=checkAll(STEP1);
    if(first1){show(1,false);first1.focus();return}
    var first2=checkAll(STEP2);
    if(first2){first2.focus();return}
    if(E._gotcha&&E._gotcha.value)return;   // ловушка для ботов
    if(demo){reveal(dd);return}
    send();
  });
  $('b-retry').addEventListener('click',function(){if(!busy)send()});

  function resetAll(){
    f.reset();applyService();syncNum();err.hidden=true;
    [].forEach.call(f.querySelectorAll('.bad'),function(x){x.classList.remove('bad')});
    [].forEach.call(f.querySelectorAll('.f-msg'),function(x){x.textContent=''});
    [].forEach.call(f.querySelectorAll('[aria-invalid]'),function(x){x.removeAttribute('aria-invalid')});
    [E.name,E.phone,E.email,sel,E.date,E.guests,E.consent].forEach(describe);
    done.hidden=true;dd.hidden=true;f.hidden=false;prog.hidden=false;show(1,false);E.name.focus();
  }
  $('d-again').addEventListener('click',resetAll);
  $('dd-clear').addEventListener('click',resetAll);
  $('dd-back').addEventListener('click',function(){dd.hidden=true;f.hidden=false;prog.hidden=false;show(2)});

  /* предпросмотр состояний без отправки: ?preview=sending|success|error|demo */
  var pv=params.get('preview');
  if(pv&&/^(sending|success|error|demo)$/.test(pv)){
    var chip=document.createElement('p');chip.className='cn-chip';chip.textContent='Предпросмотр состояния';
    if(pv==='success'){done.querySelector('[data-preview]').hidden=false;$('d-svc').hidden=true;f.hidden=true;prog.hidden=true;done.hidden=false;
      var pe=done.querySelector('.ct-peony');if(pe)requestAnimationFrame(function(){requestAnimationFrame(function(){pe.classList.add('bloom')})})}
    else if(pv==='demo'){dd.insertBefore(chip,dd.firstChild);f.hidden=true;prog.hidden=true;dd.hidden=false}
    else{steps[1].insertBefore(chip,steps[1].children[1]);show(2,false);
      if(pv==='sending'){f.classList.add('sending');sendB.disabled=true;sendL.textContent='Отправляем…';status.textContent='Отправляем заявку, это займёт несколько секунд.'}
      else showError('Похоже, пропало соединение с интернетом. Данные остались в форме, проверьте связь и отправьте ещё раз.')}
  }
})();
