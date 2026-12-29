// The food label and actual quantity are the source of truth. Only round for display.
const bases = { g:'100 g', ml:'100 ml', portion:'1 portion' };
const validNumber = n => Number.isFinite(n) && n >= 0 && n <= 999999;
const goodDate = iso => typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso)
  && Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0,10) === iso;
export function validEntry(e) {
  if (!e || typeof e.id !== 'string' || !e.id || !goodDate(e.date) ||
      !Number.isFinite(Date.parse(e.createdAt)) || !Number.isFinite(Date.parse(e.updatedAt))) return false;
  if (e.kind === 'water') return validNumber(e.ml) && Number.isInteger(e.ml) && e.ml > 0;
  return e.kind === 'food' && typeof e.name === 'string' && e.name.trim().length > 0 &&
    e.name.length <= 80 && typeof e.unit==='string' && Object.hasOwn(bases,e.unit) && validNumber(e.amount) && e.amount > 0 &&
    validNumber(e.kcal) && validNumber(e.protein);
}
export function validJournal(list) {
  return Array.isArray(list) && list.every(validEntry) && new Set(list.map(e=>e.id)).size === list.length;
}
export function totals(entries) {
  let kcal=0, protein=0, ml=0;
  for (const e of entries) {
    if (e.kind === 'water') { ml+=e.ml; continue; }
    const factor=e.amount/(e.unit==='portion' ? 1 : 100);
    kcal+=e.kcal*factor;
    protein+=e.protein*factor;
  }
  return {kcal,protein,ml};
}
const formatters=[0,1,2,3].map(maximumFractionDigits=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits}));
const fmt=(n,d=1)=>formatters[d].format(n);
const liters=ml=>fmt(ml/1000,3)+' L';
const foodSummary=t=>fmt(t.kcal)+' kcal · '+fmt(t.protein)+' g de protéines';
const quantity=e=>fmt(e.amount,3)+' '+e.unit+(e.unit==='portion' && e.amount>=2 ? 's' : '');
const decimal=n=>Number.isFinite(n)?String(n).replace('.',','):'';
function readNumber(value) {
  const cleaned=value.trim().replace(',','.');
  return /^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(cleaned) ? Number(cleaned) : NaN;
}
const glyphs={
  flame:'<path d="M12 2c1 5-6 7-4 12 1-1 2-2 2-4 5 3 6 6 4 9 4-2 5-6 3-10 5 4 5 13-5 13C2 22 2 13 6 9c0 1 0 2 1 3C6 7 11 6 12 2Z" fill="currentColor" stroke="none"/>',
  protein:'<path d="M4 10V7l5-3 5 3v6l-5 3-5-3zm10-2 5 3v6l-5 3-5-3v-1m0-7v2"/>',
  drop:'<path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  meal:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-3 1-5 6-5 11h5"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  log:'<path d="M8 5h12M8 12h12M8 19h12M3 5h.2M3 12h.2M3 19h.2"/>',
  history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l3 2"/>',
  edit:'<path d="M4 16 17 3l4 4L8 20l-5 1 1-5Zm10-10 4 4"/>'
};
function icon(key) {
  return '<svg class="nj-icon nj-'+key+'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[key]+'</svg>';
}
function segments(name, values, active, label) {
  return '<div class="nj-segments" role="group" aria-label="'+label+'">'+Object.entries(values).map(([v,text])=>
    '<label><input type="radio" name="'+name+'" value="'+v+'" '+(active===v?'checked':'')+'><span>'+text+'</span></label>').join('')+'</div>';
}
const numberInput=(field,value,example)=>'<input class="field" name="'+field+'" inputmode="decimal" autocomplete="off" maxlength="10" placeholder="'+example+'" value="'+decimal(value)+'" required>';
const searchKey=text=>text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

export function createNutrition({getEntries, persist, today, localISO, formatDate, esc, openModal, closeModal, notify}) {
  let selected=null, expanded=false, lastDay=today();
  const day=()=>selected || today();
  const dayName=date=>date===today()?'Aujourd’hui':formatDate(date,{day:'numeric',month:'short',...(date.slice(0,4)!==today().slice(0,4)?{year:'2-digit'}:{})});
  const entriesOn=date=>getEntries().filter(e=>e.date===date).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  function metric(key,label,value,unit) {
    return `<div><span>${icon(key)}${label}</span><strong class="${value.length>6?'nj-small':''}">${value} <small>${unit}</small></strong></div>`;
  }
  function line(e) {
    const water=e.kind==='water';
    return `<button type="button" class="nj-row" data-nj="edit" data-id="${esc(e.id)}">
      ${icon(water?'drop':'meal')}<span><b>${water?'Eau':esc(e.name)}</b><small>${water?fmt(e.ml,0)+' ml · '+liters(e.ml):quantity(e)+' · '+foodSummary(totals([e]))}</small></span>${icon('edit')}</button>`;
  }
  function render() {
    const date=day(), entries=entriesOn(date), t=totals(entries), isToday=date===today();
    return `<section class="card nj-card" id="nutritionCard" aria-labelledby="njTitle">
      <div class="nj-head"><h2 id="njTitle">Nutrition</h2>
        <div class="nj-date">
          <button type="button" data-nj="prev" aria-label="Jour précédent">${icon('left')}</button>
          <button type="button" data-nj="dates" title="Choisir la date">${dayName(date)}</button>
          <button type="button" data-nj="next" aria-label="Jour suivant" ${isToday?'disabled':''}>${icon('right')}</button>
        </div>
      </div>
      <div class="nj-totals" role="status" aria-atomic="true">
        ${metric('flame','Calories',fmt(t.kcal),'kcal')}
        ${metric('protein','Protéines',fmt(t.protein),'g')}
        ${metric('drop','Eau',fmt(t.ml/1000,3),'L')}
      </div>
      <div class="nj-actions">
        <button type="button" class="btn btn-primary" data-nj="food">${icon('plus')}Aliment</button>
        <div class="nj-water">
          <button type="button" data-nj="quick" aria-label="Ajouter 250 ml d’eau">${icon('drop')}+ 250 ml</button>
          <button type="button" data-nj="water" aria-label="Autre quantité d’eau" title="Autre quantité d’eau">${icon('down')}</button>
        </div>
      </div>
      <div class="nj-foot">
        <button type="button" aria-expanded="${expanded}" aria-controls="njLog" data-nj="log">${icon('log')}Journal <span>${entries.length}</span>${icon('down')}</button>
        <button type="button" data-nj="${isToday?'dates':'today'}">${icon('history')}${isToday?'Historique':'Aujourd’hui'}</button>
      </div>
      <div id="njLog" ${expanded?'':'hidden'}>${expanded?entries.map(line).join('')||'<p>Ajoute un aliment ou de l’eau pour commencer.</p>':''}</div>
    </section>`;
  }
  function update(focus) {
    const card=document.getElementById('nutritionCard');
    if (!card) return;
    card.outerHTML=render();
    if (focus) document.querySelector('#nutritionCard [data-nj="'+focus+'"]')?.focus({preventScroll:true});
  }
  function choose(date,focus) {
    if (!goodDate(date) || date>today()) return;
    selected=date===today()?null:date;
    closeModal();
    update(focus);
  }
  function history() {
    const days=new Map();
    for (const e of getEntries()) {
      if (!days.has(e.date)) days.set(e.date,[]);
      days.get(e.date).push(e);
    }
    const dates=Array.from(days.keys()).sort().reverse();
    openModal('Historique nutrition',`
      <form id="njDates" class="nj-dates">
        <input type="date" aria-label="Date du journal" name="date" class="field" value="${day()}" min="1900-01-01" max="${today()}" required>
        <button class="btn btn-primary">Voir</button>
      </form>
      <button type="button" class="btn btn-quiet btn-full" data-nj="today">Aujourd’hui</button>
      <div id="njDays">${dates.length?'':'<p>Les journées enregistrées apparaîtront ici.</p>'}</div>
      <button type="button" class="btn btn-quiet btn-full" id="njMore" hidden>Voir plus</button>`);
    const host=document.getElementById('njDays'), more=document.getElementById('njMore');
    function nextPage() {
      host.insertAdjacentHTML('beforeend',dates.splice(0,30).map(date=>{
        const t=totals(days.get(date));
        return `<button type="button" class="nj-row" data-nj="day" data-date="${date}">
          <span><b>${formatDate(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b>
          <small>${foodSummary(t)} · ${liters(t.ml)}</small></span>${icon('right')}</button>`;
      }).join(''));
      more.hidden=!dates.length;
    }
    more.onclick=nextPage;
    nextPage();
    document.getElementById('njDates').onsubmit=event=>{
      event.preventDefault();
      choose(event.currentTarget.elements.date.value,'dates');
    };
  }
  function commit(data,date,old) {
    const current=getEntries();
    if (old && !current.some(e=>e.id===old.id && e.updatedAt===old.updatedAt)) {
      closeModal(); expanded=true; update('log'); notify('Le journal a changé. Vérifie la ligne avant de la modifier.'); return;
    }
    let next=current.filter(e=>!old || e.id!==old.id);
    if (data) {
      const now=new Date().toISOString();
      const entry={...data,date,id:old?.id||'n-'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),createdAt:old?.createdAt||now,updatedAt:now};
      if (!validEntry(entry)) { notify('Vérifie les valeurs saisies.'); return; }
      next.push(entry);
    }
    if (!persist(next)) return;
    choose(date,old?'log':data.kind==='food'?'food':'quick');
    notify(!data?'Entrée supprimée':old?'Entrée modifiée':data.kind==='water'?fmt(data.ml,0)+' ml d’eau ajoutés':'Aliment ajouté au journal');
  }
  function actions(old,label) {
    return `<p class="nj-error" role="alert" hidden></p>
      <button type="submit" class="btn btn-primary btn-full">${old?'Enregistrer':label}</button>
      ${old?'<button type="button" class="btn btn-danger btn-full nj-remove">Supprimer</button>':''}`;
  }
  function bindForm(form,old,date,read) {
    const error=form.querySelector('.nj-error');
    form.onsubmit=event=>{
      event.preventDefault();
      let values;
      try { values=read(); }
      catch (e) { error.textContent=e.message;error.hidden=false;return; }
      commit(values,date,old);
    };
    form.addEventListener('input',()=>{error.hidden=true;});
    if (old) form.querySelector('.nj-remove').onclick=()=>{
      if (confirm('Supprimer cette entrée du journal ?')) commit(null,date,old);
    };
  }
  function subtitle(date) {
    return '<p class="nj-sub">'+formatDate(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</p>';
  }
  function water(old) {
    const date=old?.date||day();
    openModal(old?'Modifier l’eau':'Ajouter de l’eau',`
      <form class="nj-form" id="njWater">
        ${subtitle(date)}
        <div class="nj-presets">${[250,500,750,1000].map(ml=>`<button type="button" data-ml="${ml}">${ml===1000?'1 L':ml+' ml'}</button>`).join('')}</div>
        <label>Quantité bue${numberInput('amount',old?.ml,'Ex. 500')}</label>
        ${segments('unit',{ml:'ml',cl:'cl',l:'L'},'ml','Unité du volume')}
        <output class="nj-preview" aria-live="polite"></output>
        ${actions(old,'Ajouter au journal')}
      </form>`);
    const form=document.getElementById('njWater'), f=form.elements;
    function read() {
      const ml=readNumber(f.amount.value)*({ml:1,cl:10,l:1000})[f.unit.value];
      if (!validNumber(ml) || ml<1 || Math.abs(ml-Math.round(ml))>0.00001) throw new Error('Indique un volume positif en millilitres entiers.');
      return {kind:'water',ml:Math.round(ml)};
    }
    function preview() {
      let text='Indique la quantité d’eau.';
      try { text=liters(read().ml)+' d’eau'; } catch {}
      form.querySelector('output').textContent=text;
    }
    form.querySelectorAll('[data-ml]').forEach(button=>button.onclick=()=>{
      f.amount.value=button.dataset.ml; f.unit.value='ml';
      form.querySelector('.nj-error').hidden=true; preview();
    });
    bindForm(form,old,date,read);
    form.oninput=preview;
    preview();
  }
  function food(old) {
    const date=old?.date||day();
    // Keep distinct foods from this user's journal only, with the most recent label first.
    const foods=new Map();
    if (!old) for (const e of getEntries().filter(e=>e.kind==='food').sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))) {
      const key=searchKey(e.name)+'|'+e.unit;
      if (!foods.has(key)) foods.set(key,e);
    }
    const recent=Array.from(foods.values());
    openModal(old?'Modifier l’aliment':'Ajouter un aliment',`
      <form class="nj-form" id="njFood">
        ${subtitle(date)}
        <label>Aliment ou repas<input class="field" name="foodName" placeholder="Ex. riz cru, yaourt, déjeuner…" value="${esc(old?.name)}" autocomplete="off" maxlength="80" required></label>
        ${recent.length?'<div class="nj-recent" hidden></div>':''}
        <div class="nj-basis"><span>Valeurs pour</span>${segments('unit',bases,old?.unit||'g','Base de calcul')}</div>
        <div class="nj-pair">
          <label>Calories (kcal)${numberInput('kcal',old?.kcal,'kcal')}</label>
          <label>Protéines (g)${numberInput('protein',old?.protein,'g')}</label>
        </div>
        <label><span id="njQtyLabel"></span>${numberInput('amount',old?.amount,'Quantité')}</label>
        <p class="nj-hint" id="njHint"></p>
        <output class="nj-preview" aria-live="polite"></output>
        ${actions(old,'Ajouter au journal')}
      </form>`);
    const form=document.getElementById('njFood'), f=form.elements, chips=form.querySelector('.nj-recent');
    let unit=f.unit.value;
    function read() {
      const name=f.foodName.value.trim();
      const kcal=readNumber(f.kcal.value), protein=readNumber(f.protein.value), amount=readNumber(f.amount.value);
      if (!validNumber(kcal)||!validNumber(protein)) throw new Error('Indique les calories et les protéines avec des nombres positifs ou zéro.');
      if (!validNumber(amount) || !amount) throw new Error('Indique une quantité supérieure à zéro.');
      return {kind:'food',name,unit:f.unit.value,kcal,protein,amount};
    }
    function preview() {
      const portion=unit==='portion';
      document.getElementById('njQtyLabel').textContent=portion?'Nombre de portions':'Quantité consommée ('+unit+')';
      f.amount.placeholder=portion?'Ex. 1 ou 1,5':unit==='g'?'Ex. 150':'Ex. 200';
      document.getElementById('njHint').textContent=portion?'Pour un repas entier, indique ses valeurs et saisis 1 portion.':unit==='g'?'Si les valeurs concernent le produit cru, indique son poids cru.':'Les boissons sont comptées ici pour leurs calories et protéines. Ajoute l’eau séparément.';
      let text='Le total s’affichera ici.';
      try { text=foodSummary(totals([read()])); } catch {}
      form.querySelector('output').textContent=text;
    }
    function suggest() {
      if (!chips) return;
      const key=searchKey(f.foodName.value);
      const matches=recent.filter(e=>searchKey(e.name).includes(key)).slice(0,6);
      chips.hidden=!matches.length;
      chips.innerHTML='<span>Récents</span>'+matches.map((e,i)=>`<button type="button" data-index="${i}">${esc(e.name)} · ${bases[e.unit]}</button>`).join('');
      chips.onclick=event=>{
        const button=event.target.closest('button');
        if (!button) return;
        const e=matches[Number(button.dataset.index)];
        f.foodName.value=e.name; f.unit.value=unit=e.unit;
        for (const k of ['kcal','protein','amount']) f[k].value=decimal(e[k]);
        chips.hidden=true; form.querySelector('.nj-error').hidden=true;
        preview(); f.amount.focus(); f.amount.select();
      };
    }
    bindForm(form,old,date,()=>{
      if (!f.foodName.value.trim()) throw new Error('Indique le nom de l’aliment ou du repas.');
      return read();
    });
    form.oninput=event=>{
      if (event.target===f.foodName) suggest();
      if (unit!==f.unit.value) {
        unit=f.unit.value;
        f.amount.value=unit==='portion'?'1':'';
      }
      preview();
    };
    suggest(); preview();
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-nj]');
    if (!button || button.disabled) return;
    const action=button.dataset.nj;
    if (action==='food') food();
    if (action==='water') water();
    if (action==='quick') commit({kind:'water',ml:250},day());
    if (action==='log') { expanded=!expanded; update('log'); }
    if (action==='dates') history();
    if (action==='today') choose(today(),'dates');
    if (action==='day') { expanded=true;choose(button.dataset.date,'log'); }
    if (action==='prev' || action==='next') {
      const d=new Date(day()+'T12:00:00');
      d.setDate(d.getDate()+(action==='prev'?-1:1));
      choose(localISO(d),action);
    }
    if (action==='edit') {
      const e=getEntries().find(item=>item.id===button.dataset.id);
      if (e) e.kind==='food'?food(e):water(e);
    }
  });
  // Track local midnight, including a return from sleep. Forms keep the displayed date.
  let timer;
  function refreshDate() {
    clearTimeout(timer);
    const now=new Date();
    if (today()!==lastDay) {
      lastDay=today(); selected=null; expanded=false; update();
      const title=document.querySelector('.dashboard-title .date-line');
      if (title) title.textContent=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    }
    timer=setTimeout(refreshDate,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+100);
  }
  document.addEventListener('visibilitychange',refreshDate);
  window.addEventListener('pageshow',refreshDate);
  refreshDate();
  return {render,reset(){selected=null;expanded=false;}};
}
