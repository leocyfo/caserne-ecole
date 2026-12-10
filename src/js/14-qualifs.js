/* ---------- Qualifications des instructeurs ----------
   qualifs/<enseignant> : { items [{ id, type, numero, obtenu, echeance }], maj, par } — écrit par l’administration, lu par le
   personnel (l’évaluateur choisi dans une grille doit pouvoir être vérifié). Les types se règlent dans
   config/ecole.formation.qualifs ([{ id, nom }]) ; config/ecole.formation.qualSign : le type exigé pour signer une grille
   (vide : tout enseignant signe). Une qualification expire bientôt dans les 60 jours (QL_J), puis elle est expirée. */
const QL_DEF=[{id:'instr-enpq',nom:'Instructeur ENPQ'},{id:'ps-rcr',nom:'Premiers soins / RCR'},{id:'4a',nom:'Permis de conduire classe 4A'},{id:'eval-enpq',nom:'Évaluateur ENPQ'}];
const QL_J=60;
const qlItems=tid=>(((S.data.qualifs||{})[tid]||{}).items||[]).filter(x=>x&&x.type);
const qlType=id=>foCfg().qualifs.find(q=>q.id===id)||null;
const qlNom=id=>(qlType(id)||{}).nom||'Qualification retirée des réglages';
/* L’état d’une qualification : [ton, texte court, texte long] */
function qlSt(it,at){
  const t=at||todayISO(), soon=iso(addDays(parse(t),QL_J));
  if(!it||(!it.obtenu&&!it.echeance)) return ['off','À compléter','Dates à compléter'];
  if(it.echeance&&it.echeance<t) return ['bad','Expirée','Expirée depuis le '+shortDate(parse(it.echeance))];
  if(it.echeance&&it.echeance<=soon) return ['warn','Expire bientôt','Expire le '+shortDate(parse(it.echeance))];
  return ['ok','Valide',it.echeance?'Valide jusqu’au '+shortDate(parse(it.echeance)):'Sans échéance'];
}
const qlBest=(tid,type)=>{const L=qlItems(tid).filter(x=>x.type===type);return L.find(x=>['ok','warn'].includes(qlSt(x)[0]))||L[0]||null;};
const qlValid=(tid,type)=>{const it=qlBest(tid,type);return !!it&&['ok','warn'].includes(qlSt(it)[0]);};
/* Pourquoi cet évaluateur ne peut pas signer une grille (vide : il peut) */
function qlBlock(tid){
  const need=foCfg().qualSign, T=need&&qlType(need);
  if(!T||!tid||S.data.qualifs==null||qlValid(tid,need)) return '';
  const it=qlBest(tid,need), st=qlSt(it);
  const why=!it?`n’a pas de qualification « ${T.nom} » inscrite`:st[0]==='bad'?`a une qualification « ${T.nom} » ${st[2].toLowerCase()}`:`a une qualification « ${T.nom} » sans date`;
  return `${tName(tid)} ${why} : une grille ne peut être signée que par un évaluateur qualifié. Choisissez un autre évaluateur, ou demandez à l’administration de mettre la qualification à jour dans la fiche du personnel.`;
}
/* Les qualifications à surveiller (expirées ou qui expirent bientôt) de chaque enseignant actif */
function qlAlerts(tid){
  const out=[];
  for(const p of teachers()){
    if(tid&&p.id!==tid) continue;
    for(const it of qlItems(p.id)){const s=qlSt(it);if(s[0]==='bad'||s[0]==='warn')out.push({p,it,s});}
  }
  return out;
}
/* Dans la fiche d’un enseignant (onglet Compétences) */
function qlPanel(p){
  const L=qlItems(p.id).slice().sort((a,b)=>collator.compare(qlNom(a.type),qlNom(b.type))), can=isAdmin()&&S.conn==='shared'&&!S.archive;
  const rows=L.map(it=>{const s=qlSt(it);return `<li><span><b>${esc(qlNom(it.type))}</b><span class="muted sm">${it.numero?' · n° '+esc(it.numero):''}${it.obtenu?' · obtenue le '+esc(shortDate(parse(it.obtenu))):''} · ${esc(s[2])}</span></span><span class="chip ${s[0]}">${esc(s[1])}</span></li>`;}).join('');
  return `<section class="panel u-mt14" id="ql-panel"><div class="t-head"><h2>Qualifications</h2>${can?`<button class="btn sm" type="button" id="ql-edit" data-act="ql-edit" data-id="${esc(p.id)}">${icon('pen')}Modifier</button>`:''}</div>
    ${S.data.qualifs==null?'<p class="help">Chargement…</p>':L.length?`<ul class="plist">${rows}</ul>`:'<p class="help">Aucune qualification inscrite.</p>'}
    <p class="help u-mt8">Une qualification est signalée ${QL_J} jours avant son échéance.${foCfg().qualSign&&qlType(foCfg().qualSign)?` Pour signer une grille pratique, il faut « ${esc(qlType(foCfg().qualSign).nom)} » valide.`:''}</p></section>`;
}
/* La fenêtre de modification (administration) */
function qlDrawer(d){
  const p=byId(S.data.enseignants,d.id);if(!p) return goneHTML('Qualifications');
  if(!d.items) d.items=qlItems(p.id).map(x=>Object.assign({},x));
  const T=foCfg().qualifs;
  const row=(it,i)=>`<fieldset class="ql-row"><legend class="vh">Qualification ${i+1}</legend>
    <label class="field"><span>Type</span><select id="ql-t-${i}" data-ql="${i}" data-f="type">${T.map(q=>`<option value="${esc(q.id)}"${q.id===it.type?' selected':''}>${esc(q.nom)}</option>`).join('')}${it.type&&!qlType(it.type)?`<option value="${esc(it.type)}" selected>${esc(it.type)}</option>`:''}</select></label>
    <label class="field"><span>Numéro</span><input id="ql-n-${i}" data-ql="${i}" data-f="numero" value="${esc(it.numero||'')}" autocomplete="off"></label>
    <label class="field"><span>Obtenue le</span><input type="date" id="ql-o-${i}" data-ql="${i}" data-f="obtenu" value="${esc(it.obtenu||'')}"></label>
    <label class="field"><span>Échéance</span><input type="date" id="ql-e-${i}" data-ql="${i}" data-f="echeance" value="${esc(it.echeance||'')}"></label>
    <button class="btn sm ghost ql-x" type="button" data-act="ql-del" data-i="${i}" aria-label="${esc('Retirer la qualification '+(i+1))}">Retirer</button></fieldset>`;
  return dTop('Qualifications',esc(p.nom),'Instructeur')+`<form class="dr-body" data-form="ql" novalidate>
    ${d.items.length?d.items.map(row).join(''):'<p class="help">Aucune qualification. Ajoutez-en une.</p>'}
    <div class="row"><button class="btn sm" type="button" data-act="ql-add">${icon('plus')}Ajouter une qualification</button></div>
    <p class="help">Échéance vide : la qualification n’expire pas.</p>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="ql-save"${dis()}>Enregistrer</button></div></form>`;
}
const qlGrab=d=>{for(const el of document.querySelectorAll('#drawer [data-ql]')){const it=d.items[+el.dataset.ql];if(it)it[el.dataset.f]=String(el.value||'').trim();}};
async function qlSave(){
  const d=S.dr;if(!d||d.mode!=='qual') return;qlGrab(d);
  const items=d.items.filter(x=>x.type).map(x=>({id:x.id||foId('q'),type:x.type,numero:x.numero||'',obtenu:x.obtenu||'',echeance:x.echeance||''}));
  if(items.some(x=>x.obtenu&&x.echeance&&x.echeance<x.obtenu)){d.err='L’échéance ne peut pas précéder la date d’obtention.';renderDrawer();return;}
  const old=(S.data.qualifs||{})[d.id]||{}, p=byId(S.data.enseignants,d.id);
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('qualifs').doc(d.id).set(Object.assign(old.exemple?{exemple:true}:{},{items,maj:new Date().toISOString(),par:whoAmI()})),'Qualifications enregistrées');
  S.busy=false;if(ok){logEv('formation','a mis à jour les qualifications de '+(p?p.nom:'un enseignant'));if(S.dr===d)S.dr=null;}render();
}
/* La cloche et « À faire » : l’administration (un élément groupé) et l’enseignant concerné (une par qualification) */
function qlNotifs(){
  const out=[], day=todayISO();
  if(S.data.qualifs==null) return out;
  if(S.role==='admin'&&nfOn('qualifs')){
    const A=qlAlerts(), ex=A.filter(x=>x.s[0]==='bad').length, so=A.length-ex;
    if(A.length) out.push({id:`ql:${ex}:${so}:${day}`,t:day+'T07:00',tone:ex?'bad':'warn',title:'Qualifications des instructeurs',
      text:[ex?pl(ex,'qualification expirée','qualifications expirées'):'',so?pl(so,'qualification expire','qualifications expirent')+` d’ici ${QL_J} jours`:''].filter(Boolean).join(' · ')+' : '+[...new Set(A.map(x=>x.p.nom))].slice(0,3).join(', ')+'.',
      go:A.length&&new Set(A.map(x=>x.p.id)).size===1?{k:'fiche',page:'personnel',id:A[0].p.id,tab:'competences'}:{k:'nav',page:'personnel'}});
  }else if(S.role==='teacher'&&S.teacher&&nfOn('qualifsT')){
    for(const x of qlAlerts(S.teacher)) out.push({id:`ql:${x.it.id||x.it.type}:${x.it.echeance}:${x.s[0]}`,t:day+'T07:00',tone:x.s[0],title:'Ma qualification',text:`${qlNom(x.it.type)} : ${x.s[2].toLowerCase()}`.replace(/\.?$/,'.'),go:{k:'fiche',page:'personnel',id:S.teacher,tab:'competences'}});
  }
  return out;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="ql-"]');if(!b||b.disabled) return;
  const a=b.dataset.act, d=S.dr;
  if(a==='ql-edit') openDrawer({kind:'fo',mode:'qual',id:b.dataset.id});
  else if(a==='ql-add'&&d){qlGrab(d);d.items.push({id:foId('q'),type:(foCfg().qualifs[0]||{}).id||'',numero:'',obtenu:'',echeance:''});renderDrawer();const s=document.getElementById('ql-t-'+(d.items.length-1));if(s)s.focus();}
  else if(a==='ql-del'&&d){qlGrab(d);d.items.splice(+b.dataset.i,1);renderDrawer();}
});
document.addEventListener('submit',e=>{if(e.target.dataset.form!=='ql') return;e.preventDefault();if(!S.busy) qlSave();});
