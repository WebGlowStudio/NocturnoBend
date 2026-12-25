document.documentElement.classList.add('js');
(function(){
  var d=document, reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var burger=d.getElementById('burger'), nav=d.getElementById('nav');
  if(burger&&nav){
    burger.addEventListener('click',function(){var o=burger.getAttribute('aria-expanded')==='true';burger.setAttribute('aria-expanded',String(!o));nav.classList.toggle('open',!o);burger.setAttribute('aria-label',o?'Otvori meni':'Zatvori meni')});
    nav.addEventListener('click',function(e){if(e.target.closest('a')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')}});
  }
  var items=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    items.forEach(function(el){io.observe(el)});
  }else{items.forEach(function(el){el.classList.add('in')})}

  /* Kalendar slobodnih termina (demo prikaz) */
  var MES=['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'];
  var MES_G=['januara','februara','marta','aprila','maja','juna','jula','avgusta','septembra','oktobra','novembra','decembra'];
  var DANI=['nedelja','ponedeljak','utorak','sreda','četvrtak','petak','subota'];
  function pad(x){return x<10?'0'+x:''+x}
  function key(y,m,dd){return y+'-'+pad(m+1)+'-'+pad(dd)}
  var today=new Date(); today.setHours(0,0,0,0);
  var MIN={y:2026,m:11}, MAX={y:2027,m:11};
  var view={y:today.getFullYear(),m:today.getMonth()};
  if(view.y<MIN.y||(view.y===MIN.y&&view.m<MIN.m)) view={y:MIN.y,m:MIN.m};
  var selected=null;

  /* primeri zauzetih termina: vikendi i praznici, deterministički */
  function busy(y,m,dd){
    var dt=new Date(y,m,dd), wd=dt.getDay();
    var fixed={'2026-12-31':1,'2027-01-01':1,'2027-01-02':1,'2027-01-07':1,'2027-01-13':1,'2027-01-14':1,'2027-05-02':1};
    if(fixed[key(y,m,dd)]) return true;
    var h=(y*7+m*13+dd*5)%10;
    if(wd===6) return h<6;
    if(wd===0||wd===5) return h<3;
    return h<1;
  }
  function fmt(k){var p=k.split('-').map(Number);var dt=new Date(p[0],p[1]-1,p[2]);return DANI[dt.getDay()]+', '+p[2]+'. '+MES_G[p[1]-1]+' '+p[0]+'.'}

  var daysEl=d.getElementById('calDays'), monthEl=d.getElementById('calMonth'), prev=d.getElementById('calPrev'), next=d.getElementById('calNext'), pick=d.getElementById('calPick');
  var fDatum=d.getElementById('fDatum');
  if(fDatum) fDatum.min=key(today.getFullYear(),today.getMonth(),today.getDate());

  function render(){
    if(!daysEl) return;
    monthEl.textContent=MES[view.m]+' '+view.y+'.';
    prev.disabled=(view.y===MIN.y&&view.m===MIN.m)||(view.y===today.getFullYear()&&view.m===today.getMonth()&&false);
    if(view.y<today.getFullYear()||(view.y===today.getFullYear()&&view.m<=today.getMonth())) { if(!(view.y===MIN.y&&view.m===MIN.m)) {} }
    next.disabled=(view.y===MAX.y&&view.m===MAX.m);
    daysEl.innerHTML='';
    var first=(new Date(view.y,view.m,1).getDay()+6)%7;
    var n=new Date(view.y,view.m+1,0).getDate();
    for(var i=0;i<first;i++){var s=d.createElement('span');s.className='cd-empty';s.setAttribute('aria-hidden','true');daysEl.appendChild(s)}
    for(var dd=1;dd<=n;dd++){
      var k=key(view.y,view.m,dd), dt=new Date(view.y,view.m,dd);
      var b=d.createElement('button'); b.type='button'; b.dataset.date=k;
      var past=dt<today, bz=busy(view.y,view.m,dd);
      var lab;
      if(past){b.className='cd-past';b.disabled=true;lab='prošao';}
      else if(bz){b.className='cd-busy';b.disabled=true;b.innerHTML=dd+'<small>Zauzeto</small>';lab='zauzeto';}
      else {b.className='cd-free';b.innerHTML=dd+'<small>Slobodno</small>';lab='slobodno';}
      if(past) b.textContent=dd;
      if(selected===k&&!past&&!bz){b.classList.add('cd-sel');b.setAttribute('aria-pressed','true')}
      b.setAttribute('aria-label',dd+'. '+MES_G[view.m]+' '+view.y+'. – '+lab);
      daysEl.appendChild(b);
    }
  }
  function selectDate(k, scroll){
    selected=k;
    var p=k.split('-').map(Number);
    view={y:p[0],m:p[1]-1};
    render();
    if(fDatum){fDatum.value=k}
    if(pick) pick.textContent='Izabrani datum: '+fmt(k)+' (slobodno)';
    if(scroll){
      var f=d.getElementById('bookform');
      if(window.innerWidth<=900&&f){f.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
      var v=d.getElementById('fVrsta'); if(v&&!v.value) { if(window.innerWidth>900) v.focus({preventScroll:true}); }
    }
  }
  if(daysEl){
    daysEl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;selectDate(b.dataset.date,true)});
    prev.addEventListener('click',function(){view.m--;if(view.m<0){view.m=11;view.y--}render()});
    next.addEventListener('click',function(){view.m++;if(view.m>11){view.m=0;view.y++}render()});
    if(fDatum) fDatum.addEventListener('change',function(){
      var k=fDatum.value; if(!k) return;
      var p=k.split('-').map(Number);
      if(busy(p[0],p[1]-1,p[2])){ if(pick) pick.textContent='Datum '+fmt(k)+' je u primeru označen kao zauzet. Izaberite drugi datum ili nas pozovite.'; selected=null; view={y:p[0],m:p[1]-1}; render(); return; }
      selectDate(k,false);
    });
    render();
  }

  /* linkovi "Zakaži svadbu" itd. biraju vrstu proslave */
  [].slice.call(d.querySelectorAll('[data-tip]')).forEach(function(a){
    a.addEventListener('click',function(){var v=d.getElementById('fVrsta'); if(v) v.value=a.getAttribute('data-tip')});
  });

  var f=d.getElementById('bookform'), lastText='';
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var err=d.getElementById('bookerr');
      var req=[].slice.call(f.querySelectorAll('[required]'));
      var bad=req.filter(function(i){return !String(i.value).trim()});
      if(bad.length){err.hidden=false;bad[0].focus();return}
      err.hidden=true;
      var g=function(id){return String(d.getElementById(id).value).trim()};
      lastText='Upit za Nocturno Bend\nDatum: '+fmt(g('fDatum'))+'\nVrsta proslave: '+g('fVrsta')+(g('fMesto')?'\nMesto: '+g('fMesto'):'')+'\nIme: '+g('fIme')+'\nTelefon: '+g('fTel')+(g('fPoruka')?'\nNapomena: '+g('fPoruka'):'');
      var ok=d.getElementById('bookok');
      d.getElementById('bookokT').textContent='Hvala, '+g('fIme')+'! Vaš upit za '+g('fVrsta').charAt(0).toLowerCase()+g('fVrsta').slice(1)+' ('+fmt(g('fDatum'))+') je pripremljen. Pozovite nas na 060 000 0000 i potvrdite termin, ili kopirajte tekst upita i pošaljite ga u Instagram poruci.';
      ok.classList.add('show');
    });
    var cb=d.getElementById('copyBtn');
    if(cb) cb.addEventListener('click',function(){
      if(navigator.clipboard&&lastText){navigator.clipboard.writeText(lastText).then(function(){cb.textContent='Kopirano!'},function(){cb.textContent='Kopiranje nije uspelo'})}
    });
  }
})();
