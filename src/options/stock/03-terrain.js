/* ---------- Stock (terrain) : l’accueil « Aujourd’hui », l’écran Mon matériel de l’enseignant, la fenêtre d’un article,
   sortir / rentrer / signaler en quelques gestes, les vérifications du jour, le dossier NFPA 1851 des EPI,
   les réparations ouvertes d’office, le matériel en fin de vie et le coût de l’équipement par cohorte.
   stock/<id>.hist : le dossier d’un EPI, [{ id, type nettoyage|inspAv|expo|rep|bris, date, par, note, mvt }] ; .netDer : dernier nettoyage avancé
     Les entrées viennent des mouvements (stock-mvt) ; l’ordinateur de l’administration les recopie dans hist, qui reste
     quand les mouvements de l’année sont retirés à la clôture. Les compteurs nettoyages et expos sont gardés.
   config/ecole.stock.verifs : les listes de vérification [{ id, nom, items: [{ id, l, art }] }]
   stock-verif/<id> { liste, nom, date, par, items: [{ id, l, etat ok|rep|manq, note, article }], le, reps { <élément>: <réparation> } }
   stock-rep/<id>.auto : 'inspection', 'épreuve' ou 'vérification' quand la réparation s’est ouverte d’elle-même */

/* ---------- Dossier NFPA 1851 des EPI ---------- */
const SK_HT={inspAv:['ok','Inspection avancée'],nettoyage:['ok','Nettoyage avancé'],expo:['warn','Exposition ou contamination'],rep:['info','Réparation'],bris:['bad','Bris']};
const skHistLast=(a,t)=>(a.hist||[]).filter(h=>h.type===t).map(h=>h.date).sort().pop()||'';
/* Le type d’entrée du dossier pour un mouvement d’un EPI (vide : le mouvement n’y va pas) */
function skHType(a,m){
  if(a.cat!=='epi') return '';
  if(m.type==='insp') return 'inspAv';
  if(m.type==='nettoyage'||m.type==='expo'||m.type==='bris') return m.type;
  if((m.type==='maint'||m.type==='service')&&/^réparation/.test(m.note||'')) return 'rep';
  return '';
}
/* Le dossier : ce qui est gardé dans l’article, plus les mouvements pas encore recopiés */
function skHistOf(a){
  const H=(a.hist||[]).slice(), seen=new Set(H.map(h=>h.mvt).filter(Boolean));
  for(const m of S.data.stockMvt||[]) if(m.art===a.id&&!seen.has(m.id)){const t=skHType(a,m);if(t) H.push({id:m.id,type:t,date:m.date||String(m.le||'').slice(0,10),par:m.par||'',note:m.note||'',mvt:m.id});}
  return H.sort((x,y)=>String(y.date).localeCompare(String(x.date)));
}
/* L’ordinateur de l’administration recopie dans le dossier ce que le personnel a inscrit (au plus 20 articles à la fois) */
async function skHistSync(){
  const M=S.data.stockMvt||[];let n=0;
  for(const a of skArts()){
    if(a.cat!=='epi'||n>=20) continue;
    const seen=new Set((a.hist||[]).map(h=>h.mvt).filter(Boolean)), add=[];
    for(const m of M) if(m.art===a.id&&m.id&&!seen.has(m.id)){const t=skHType(a,m);if(t) add.push({id:m.id,type:t,date:m.date||String(m.le||'').slice(0,10),par:m.par||'',note:String(m.note||'').slice(0,300),mvt:m.id});}
    if(!add.length) continue;
    n++;await jrSys(()=>col('stock').doc(a.id).update({hist:(a.hist||[]).concat(add)})).catch(()=>{});
  }
}
async function skEpiPrint(id){
  const a=byId(skArts(),id);if(!a) return;
  const H=skHistOf(a).slice().reverse(), k=skCfg().cats.epi||{}, vie=+a.vie||+k.vie, net=a.netDer||H.filter(h=>h.type==='nettoyage').map(h=>h.date).pop()||'';
  const f=(l,v)=>`<tr><th>${l}</th><td>${v||'—'}</td></tr>`, dt=x=>x?esc(longDate(parse(x))):'';
  const body=`<section class="pr-page">${prHead('Dossier de l’EPI',esc(skName(a)))}
    <table class="pr-t pr-kv"><tbody>${f('Article',esc(a.nom))}${f('Code',esc(a.code||''))}${f('N° de série',esc(a.serie||''))}${f('Taille',esc(a.taille||''))}${f('Fabrication',dt(a.fab))}${f('Fin de vie',vie&&a.fab?dt(addMonths(a.fab,12*vie)):'')}${f('Attribué à',esc(skWho(a)))}${f('État',esc(skConf(a)[1]))}${f('Dernière inspection avancée',dt(a.inspDer))}${f('Dernier nettoyage avancé',dt(net))}${f('Nettoyages avancés',String(+a.nettoyages||H.filter(h=>h.type==='nettoyage').length))}${f('Expositions et contaminations',String(+a.expos||H.filter(h=>h.type==='expo').length))}</tbody></table>
    <h2 class="pr-h2">Échéances</h2><table class="pr-t"><thead><tr><th>Échéance</th><th>Date</th></tr></thead><tbody>${skDue(a).map(d=>`<tr><td>${esc(d.l)}</td><td>${dt(d.date)}${d.date<todayISO()?' (en retard)':''}</td></tr>`).join('')||'<tr><td colspan="2">Aucune.</td></tr>'}</tbody></table>
    <h2 class="pr-h2">Historique</h2><table class="pr-t"><thead><tr><th>Date</th><th>Type</th><th>Détail</th><th>Par</th></tr></thead><tbody>${H.map(h=>`<tr><td>${esc(shortDate(parse(h.date)))}</td><td>${esc((SK_HT[h.type]||['',h.type])[1])}</td><td>${esc(h.note||'')}</td><td>${esc(h.par||'')}</td></tr>`).join('')||'<tr><td colspan="4">Aucune entrée.</td></tr>'}</tbody></table>
    <p class="pr-note">Dossier tenu selon la norme NFPA 1851 : inspection avancée et nettoyage avancé au moins une fois par année, chaque exposition, chaque bris et chaque réparation ; retrait du service 10 ans après la fabrication.</p>${prFoot()}</section>`;
  await printDoc('Dossier de l’EPI · '+skName(a),body,false,'dossier-epi-'+prSlug(a.code||a.nom));
}

/* ---------- Une inspection ou une vérification ratée ouvre la réparation ----------
   Pas de doublon : s’il y a déjà une réparation ouverte pour l’article, on la garde. L’article passe en maintenance. */
const skRepNew=new Set();
async function skAutoRep(a,pb,src,o){
  o=o||{};
  if(a){const open=(S.data.stockRep||[]).find(r=>r.art===a.id&&r.statut==='ouverte');if(open) return open.id;if(skRepNew.has(a.id)) return '';}
  const id='rp'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), now=new Date().toISOString(), probleme=String(pb||'').slice(0,300);
  const doc={art:a?a.id:'',nom:a?skName(a):(o.nom||'Vérification'),probleme,reparateur:'',envoye:todayISO(),prevu:'',statut:'ouverte',note:`Ouverte d’office après une ${src} non conforme.`,auto:src,le:now,par:whoAmI()};
  if(a) skRepNew.add(a.id);
  const ok=await write(async()=>{
    await col('stock-rep').doc(id).set(doc);
    if(a&&a.statut!=='hs'){await col('stock').doc(a.id).update({statut:'maint',maj:now});if(o.mvt!==false) await col('stock-mvt').doc(skId()).set(skMv(a,'maint',{note:'réparation : '+probleme}));}
  },o.quiet?'':`Réparation ouverte : ${doc.nom}`);
  setTimeout(()=>{if(a)skRepNew.delete(a.id);},5000);
  return ok?id:'';
}

/* ---------- Vérifications du jour ---------- */
const SK_VL_DEF=[
  {nom:'Camion-école',items:['Niveaux : huile et liquide de refroidissement','Pression des pneus','Gyrophares et sirène','Pompe : essai d’amorçage','Réservoir d’eau plein','Tuyaux et lances en place','Radios portatives chargées']},
  {nom:'Appareils respiratoires',items:['Bouteilles pleines (4500 psi)','Masques propres et étanches','Alarme de fin de service','Harnais et sangles','Désinfection après usage']},
  {nom:'Outils de la caserne-école',items:['Outils de désincarcération','Échelles : barreaux et cordes','Haches et barres Halligan','Ventilateur à pression positive','Trousse de premiers soins complète']}];
const skVLists=()=>{const v=(cfg().stock||{}).verifs;return Array.isArray(v)?v.filter(l=>l&&l.id&&Array.isArray(l.items)):[];};
const skVerifDocs=()=>(S.data.stockVerif||[]).slice().sort((a,b)=>String(b.le||'').localeCompare(String(a.le||'')));
const skVBad=v=>(v.items||[]).filter(x=>x.etat!=='ok').length;
function skCourseDay(){try{return sessionsOn(todayISO()).some(s=>s.kind==='cours'&&!s.cancelled);}catch(e){return false;}}
/* Les listes pas encore faites aujourd’hui, un jour de cours */
function skVerifTodo(){
  const L=skVLists();if(!L.length||!skCourseDay()) return [];
  const t=todayISO(), V=S.data.stockVerif||[];
  return L.filter(l=>!V.some(v=>v.liste===l.id&&v.date===t));
}
const skHeure=t=>{try{return new Date(t).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'}).replace(':',' h ');}catch(e){return '';}};
function skVerifPage(){
  const L=skVLists(), V=skVerifDocs(), can=S.conn==='shared', adm=isAdmin()&&can, cd=skCourseDay(), t=todayISO();
  const tb=(adm&&L.length?`<div class="toolbar"><span class="grow"></span><button class="btn" type="button" id="stk-vl-edit" data-act="stk-vl">${icon('pen')}Modifier les listes</button></div>`:'')
    +`<p class="help u-mb8">${cd?'Jour de cours : vérifiez le matériel avant le premier cours. Chaque élément est OK, à réparer ou manquant.':'Pas de cours aujourd’hui : la vérification n’est pas attendue (on peut quand même la faire).'}</p>`;
  if(!L.length) return tb+emptyBox('Aucune liste de vérification',adm?'Une liste rassemble ce qu’on vérifie avant les cours : le camion-école, les appareils respiratoires, les outils de la caserne-école. Ce qui est à réparer ouvre une réparation ; ce qui manque est noté manquant.':'L’administration prépare les listes de vérification ; elles paraîtront ici.',adm?`<button class="btn primary" type="button" id="stk-vl-def" data-act="stk-vl-def"${dis()}>Créer les trois listes proposées</button><button class="btn" type="button" id="stk-vl-new" data-act="stk-vl">Créer une liste</button>`:'');
  const card=l=>{const done=V.filter(v=>v.liste===l.id&&v.date===t), last=done[0], bad=last?skVBad(last):0;
    return `<article class="stk-vcard${!last&&cd?' bad':''}" id="stk-vc-${esc(l.id)}"><h3>${esc(l.nom)}</h3><p class="help u-m0">${pl(l.items.length,'élément','éléments')}</p>
      <p class="u-m0">${last?`<span class="chip ${bad?'warn':'ok'}">Faite à ${esc(skHeure(last.le))} par ${esc(last.par||'—')}${bad?' · '+pl(bad,'élément à suivre','éléments à suivre'):''}</span>`:cd?'<span class="chip bad">À faire aujourd’hui</span>':'<span class="chip off">Pas de cours aujourd’hui</span>'}</p>
      ${can&&skCanDo('verif')?`<button class="btn${last?'':' primary'}" type="button" id="stk-vf-${esc(l.id)}" data-act="stk-vf" data-id="${esc(l.id)}">${last?'Refaire la vérification':'Faire la vérification'}</button>`:''}</article>`;};
  const hist=V.slice(0,40).map(v=>{const b=skVBad(v);return xRow('xm-skv xm-lite',`data-act="stk-vfv" data-id="${esc(v.id)}"`,`${xDate({date:v.date},'')}<div class="xm-t"><b>${esc(v.nom||(byId(L,v.liste)||{}).nom||'Vérification')}</b><small>par ${esc(v.par||'—')} · ${esc(skHeure(v.le))}</small></div><span><span class="chip ${b?'warn':'ok'}">${b?pl(b,'élément à suivre','éléments à suivre'):'Tout est OK'}</span></span>`,'Vérification '+(v.nom||'')+' du '+v.date);}).join('');
  return tb+`<div class="stk-vcards">${L.map(card).join('')}</div>
    <section class="panel u-mt12" id="stk-vhist"><h2>Historique des vérifications</h2>${hist?xList('xm-skv',[[''],['Liste'],['Résultat']],hist):'<p class="help">Aucune vérification pour l’instant. La première paraîtra ici, avec ce qui était à réparer ou manquant.</p>'}</section>`;
}
function skVerifDrawer(d){
  const L=byId(skVLists(),d.liste);if(!L) return goneHTML('Liste');
  const rows=L.items.map((it,i)=>{const a=it.art?byId(skArts(),it.art):null;
    return `<fieldset class="stk-vi" id="stk-vi-${i}"><legend>${esc(it.l)}${a?` <small class="muted">${esc(a.code||a.nom)}</small>`:''}</legend><div class="stk-tri">${[['ok','OK'],['rep','À réparer'],['manq','Manquant']].map(([k,l])=>`<label class="stk-r ${k}"><input type="radio" name="vf-${i}" value="${k}"><span>${l}</span></label>`).join('')}</div>
      <label class="field stk-vn"><span class="vh">Note pour ${esc(it.l)}</span><input id="vf-n-${i}" maxlength="200" autocomplete="off" placeholder="Note (facultatif)"></label></fieldset>`;}).join('');
  return dTop('Vérification du jour',esc(L.nom),esc(longDate(new Date())))
    +`<form class="dr-body" data-form="stk-verif" novalidate><p class="help">Pour chaque élément : OK, à réparer ou manquant. Ce qui est à réparer ouvre une réparation ; un article manquant est noté manquant.</p>
      <div class="row"><button class="btn sm" type="button" id="stk-vf-allok" data-act="stk-vf-allok">Tout le reste est OK</button></div>${rows}
      <div class="row u-mt12"><button class="btn primary" type="submit" id="stk-vf-save"${dis()}>Enregistrer la vérification</button><button class="btn ghost" type="button" data-act="close">Annuler</button></div></form>`;
}
async function skSaveVerif(f){
  const L=byId(skVLists(),S.dr.liste);if(!L) return;
  const items=[], miss=[];
  L.items.forEach((it,i)=>{const r=f.querySelector(`input[name="vf-${i}"]:checked`);if(!r){miss.push(it.l);return;}
    const x={id:it.id,l:it.l,etat:r.value,note:String((f.querySelector('#vf-n-'+i)||{}).value||'').trim().slice(0,200)};if(it.art)x.article=it.art;items.push(x);});
  if(miss.length){toast(`Il reste ${pl(miss.length,'élément','éléments')} à vérifier : ${miss.slice(0,3).join(', ')}${miss.length>3?'…':''}.`,'bad');return;}
  const id='vf'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), now=new Date().toISOString(), doc={liste:L.id,nom:L.nom,date:todayISO(),par:whoAmI(),items,le:now};
  const fns=[()=>col('stock-verif').doc(id).set(doc)];
  /* l’article relié : à réparer (maintenance) ou manquant ; un enseignant peut changer l’état et inscrire le mouvement */
  for(const x of items) if(x.etat!=='ok'&&x.article){const a=byId(skArts(),x.article), st=x.etat==='rep'?'maint':'manquant';
    if(!a||skQte(a)||a.statut===st||a.statut==='hs') continue;
    fns.push(async()=>{await col('stock').doc(a.id).update({statut:st,maj:now});await col('stock-mvt').doc(skId()).set(skMv(a,x.etat==='rep'?'maint':'ajust',{note:(x.etat==='rep'?'réparation demandée':'manquant')+' · vérification '+L.nom+(x.note?' · '+x.note:'')}));});}
  const bad=items.filter(x=>x.etat!=='ok').length;
  if(await runAll(fns,bad?`Vérification enregistrée : ${pl(bad,'élément à suivre','éléments à suivre')}`:'Vérification enregistrée : tout est OK')){
    closeDrawer(true);
    if(isAdmin()&&S.conn==='shared') await skVerifSync(Object.assign({id},doc));
  }
}
/* Les éléments « à réparer » deviennent des réparations : tout de suite pour l’administration, sinon dès qu’un
   ordinateur de l’administration ouvre le site (un enseignant ne lit pas les réparations) */
async function skVerifSync(only){
  const d0=iso(addDays(new Date(),-30)), V=only?[only]:(S.data.stockVerif||[]).filter(v=>String(v.date)>=d0);
  for(const v of V){
    const reps=Object.assign({},v.reps||{});let ch=false;
    for(const x of v.items||[]) if(x.etat==='rep'&&!reps[x.id]){
      const a=x.article?byId(skArts(),x.article):null;
      const id=await skAutoRep(a,`${x.l}${x.note?' : '+x.note:''} (vérification ${v.nom||''} du ${shortDate(parse(v.date))})`,'vérification',{nom:(v.nom||'Vérification')+' · '+x.l,mvt:false,quiet:!only});
      if(id){reps[x.id]=id;ch=true;}
    }
    if(ch) await col('stock-verif').doc(v.id).update({reps}).catch(()=>{});
  }
}
function skVerifView(d){
  const v=byId(skVerifDocs(),d.id);if(!v) return goneHTML('Vérification');
  const E={ok:['ok','OK'],rep:['warn','À réparer'],manq:['bad','Manquant']}, adm=isAdmin();
  return dTop('Vérification',esc(v.nom||'Vérification'),esc(longDate(parse(v.date)))+' · '+esc(skHeure(v.le))+(v.par?' · '+esc(v.par):''))
    +`<div class="dr-body"><ul class="plist">${(v.items||[]).map(x=>{const a=x.article?byId(skArts(),x.article):null, r=(v.reps||{})[x.id];
      return `<li><span><b>${esc(x.l||'')}</b>${a?` <button class="link" type="button" data-act="stk-open" data-id="${esc(a.id)}">${esc(a.code||a.nom)}</button>`:''}${x.note?`<span class="muted sm"> · ${esc(x.note)}</span>`:''}${r&&adm?` <button class="link sm" type="button" data-act="stk-rep" data-id="${esc(r)}">Voir la réparation</button>`:''}</span><span class="chip ${(E[x.etat]||E.ok)[0]}">${(E[x.etat]||E.ok)[1]}</span></li>`;}).join('')}</ul></div>`;
}
function skVlDrawer(){
  const L=skVLists(), code=id=>{const a=id&&byId(skArts(),id);return a&&a.code?' ; '+a.code:'';};
  const blk=(l,i)=>`<fieldset class="stk-vlb"><legend>${l?esc(l.nom):'Nouvelle liste (facultatif)'}</legend><label class="field"><span>Nom de la liste${l?' (vide : la retirer)':''}</span><input id="vl-nom-${i}" maxlength="60" autocomplete="off" value="${esc(l?l.nom:'')}" placeholder="Ex. Camion-école"></label>
    <label class="field"><span>Éléments, un par ligne ; « ; CODE » relie un article du stock</span><textarea id="vl-it-${i}" rows="6" maxlength="3000" placeholder="Pression des pneus&#10;Bouteille d’air ; BAR-001">${esc(l?l.items.map(it=>it.l+code(it.art)).join('\n'):'')}</textarea></label></fieldset>`;
  return dTop('Vérifications','Listes de vérification')
    +`<form class="dr-body" data-form="stk-vl" data-n="${L.length}" novalidate><p class="help">Un article relié passe en maintenance quand il est « à réparer », ou manquant ; sa réparation s’ouvre d’office.</p>${L.map(blk).join('')}${blk(null,L.length)}
      <div class="row u-mt12"><button class="btn primary" type="submit" id="stk-vl-save"${dis()}>Enregistrer</button><button class="btn ghost" type="button" data-act="close">Annuler</button></div></form>`;
}
async function skSaveVl(f){
  const L=skVLists(), n=+f.dataset.n, out=[], unknown=[];
  for(let i=0;i<=n;i++){
    const nom=String((f.querySelector('#vl-nom-'+i)||{}).value||'').trim().slice(0,60);if(!nom) continue;
    const old=L[i], lines=String(f.querySelector('#vl-it-'+i).value).split('\n').map(x=>x.trim()).filter(Boolean).slice(0,60);
    const items=lines.map(line=>{const p=line.split(/\s*;\s*/), l=p[0].slice(0,80), cd=p[1]||'', a=cd?skArts().find(x=>String(x.code||'').toLowerCase()===cd.toLowerCase()):null, prev=old&&old.items.find(y=>y.l===l);
      if(cd&&!a) unknown.push(cd);const it={id:prev?prev.id:'i'+Math.random().toString(36).slice(2,8),l};if(a)it.art=a.id;return it;});
    if(!items.length){toast(`La liste « ${nom} » n’a aucun élément.`,'bad');return;}
    out.push({id:old?old.id:'vl'+Date.now().toString(36)+i,nom,items});
  }
  const c=configDoc();c.stock=Object.assign({},cfg().stock||{},{verifs:out});
  await saveConfig(c,unknown.length?`Listes enregistrées ; code introuvable : ${unknown.slice(0,3).join(', ')}`:'Listes de vérification enregistrées');closeDrawer(true);
}
async function skVlDefaults(){
  const c=configDoc(), t=Date.now().toString(36);
  c.stock=Object.assign({},cfg().stock||{},{verifs:SK_VL_DEF.map((l,i)=>({id:'vl'+t+i,nom:l.nom,items:l.items.map((x,j)=>({id:'i'+t+i+'-'+j,l:x}))}))});
  await saveConfig(c,'Trois listes de vérification créées : modifiez-les à votre goût');
}

/* ---------- Les grosses actions : sortir, rentrer, scanner, signaler un bris, vérifier ---------- */
function skActTiles(){
  const out=skArts().filter(a=>a.sortie&&a.sortie.le), mine=S.role==='teacher'?out.filter(a=>a.sortie.instr===S.teacher):out, vt=skVerifTodo(), L=skVLists(), can=S.conn==='shared';
  const T=(id,act,v,ic,l,sub,cls)=>`<button type="button" class="stk-big${cls?' '+cls:''}" id="${id}" data-act="${act}"${v?` data-v="${v}"`:''}>${icon(ic)}<span><b>${l}</b><small>${sub}</small></span></button>`;
  if(!can) return '';
  return `<div class="stk-bigs" role="group" aria-label="Actions courantes">${skCanDo('sortie')?T('skd-a-out','stk-find','sortie','up','Sortir','du matériel pour une manœuvre'):''}${skCanDo('retour')?T('skd-a-in','stk-find','retour','down','Rentrer',mine.length?pl(mine.length,'article sorti','articles sortis'):'rien n’est sorti'):''}
    ${T('skd-a-scan','stk-scan','','eye','Scanner','le code QR d’une étiquette')}${skCanDo('bris')?T('skd-a-bris','stk-find','bris','x','Signaler un bris','un article abîmé ou brisé'):''}${L.length&&skCanDo('verif')?T('skd-a-verif','stk-vf-today','','calok','Vérification du jour',vt.length?pl(vt.length,'liste à faire','listes à faire'):'à jour',vt.length?'bad':''):''}</div>`;
}
/* « À faire » : chaque ligne ouvre ce qu’il faut faire */
function skTodo(){
  const A=skArts(), t=todayISO(), soon=iso(addDays(new Date(),skCfg().alerte)), out=[], adm=isAdmin();
  const li=(act,x,txt,sub,chip,cls)=>`<li><button type="button" class="stk-tl" data-act="${act}"${x}><span><b>${esc(txt)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${chip?`<span class="chip ${cls}">${esc(chip)}</span>`:''}</button></li>`;
  const grp=(l,xs)=>{if(xs.length) out.push(`<li class="stk-th">${l}</li>`,...xs);};
  grp('Vérification du jour',skVerifTodo().map(l=>li('stk-vf',` data-id="${esc(l.id)}"`,`Vérification « ${l.nom} »`,'avant le premier cours','Aujourd’hui','bad')));
  grp('Retours en retard',A.filter(skLate).map(a=>li('stk-open',` data-id="${esc(a.id)}"`,skName(a),skSortieTxt(a),'En retard','bad')));
  const late=[], near=[];
  for(const a of A) if(!skQte(a)&&a.statut!=='hs'&&a.statut!=='manquant'){const d=skDue(a)[0];if(d&&d.date<t)late.push({a,d});else if(d&&d.date<=soon)near.push({a,d});}
  late.sort((x,y)=>x.d.date.localeCompare(y.d.date));
  grp('Échéances dépassées',late.slice(0,6).map(({a,d})=>li('stk-open',` data-id="${esc(a.id)}"`,skName(a),`${d.l} : depuis le ${shortDate(parse(d.date))}`,'En retard','bad'))
    .concat(late.length>6?[li('pg-set',' data-k="sk" data-v="insp"',`Voir les ${late.length} échéances dépassées`,'Entretien › Inspections et nettoyages','','')]:[]));
  if(adm){
    const R=(S.data.stockRep||[]).filter(r=>r.statut==='ouverte');
    grp('Réparations ouvertes',R.slice(0,6).map(r=>{const lt=r.prevu&&r.prevu<t;return li('stk-rep',` data-id="${esc(r.id)}"`,r.nom||'Réparation',[r.probleme,r.reparateur?'chez '+r.reparateur:'à envoyer chez un réparateur'].filter(Boolean).join(' · '),lt?'En retard':r.reparateur?'En cours':'À envoyer',lt?'bad':'warn');}));
    const noRep=A.filter(a=>a.statut==='maint'&&!R.some(r=>r.art===a.id));
    grp('En maintenance sans réparation',noRep.slice(0,5).map(a=>li('stk-open',` data-id="${esc(a.id)}"`,skName(a),'ouvrez un bon de réparation ou remettez-le en service','À traiter','warn')));
    const nb=skNeeds().filter(x=>x.manque>0).length, ne=skEndOfLife().length;
    if(nb||ne) grp('À commander',[li('pg-set',' data-k="sk" data-v="buy"',[nb?pl(nb,'consommable sous le seuil','consommables sous le seuil'):'',ne?pl(ne,'article en fin de vie','articles en fin de vie'):''].filter(Boolean).join(' · '),'« Préparer les commandes » fait un brouillon par fournisseur','Commandes','warn')]);
  }
  grp('Péremptions',A.filter(a=>skQte(a)&&a.exp&&a.exp<=soon).map(a=>li('stk-open',` data-id="${esc(a.id)}"`,skName(a),`lot ${a.lot||'—'}`,a.exp<t?'Périmé':'Péremption le '+shortDate(parse(a.exp)),a.exp<t?'bad':'warn')));
  grp('Articles manquants',A.filter(a=>a.statut==='manquant').slice(0,5).map(a=>li('stk-open',` data-id="${esc(a.id)}"`,skName(a),a.empl||'','Manquant','bad')));
  if(near.length) grp('Bientôt',[li('pg-set',' data-k="sk" data-v="insp"',pl(near.length,'échéance','échéances')+` dans les ${skCfg().alerte} prochains jours`,'inspections, nettoyages, épreuves, fins de vie','Bientôt','warn')]);
  return out;
}
function skOutList(L,btn){
  return `<ul class="plist">${L.map(a=>`<li><span><button class="link" type="button" data-act="stk-open" data-id="${esc(a.id)}">${skNw(skName(a))}</button><span class="muted sm"> · ${esc(skSortieTxt(a))}</span>${skLate(a)?' <span class="chip bad">En retard</span>':''}</span>${btn&&skCanDo('retour')&&S.conn==='shared'?`<button class="btn sm" type="button" data-act="stk-go" data-id="${esc(a.id)}" data-v="retour">Rentrer</button>`:''}</li>`).join('')}</ul>`;
}
function skDash(){
  const A=skArts(), todo=skTodo(), out=A.filter(a=>a.sortie&&a.sortie.le).sort((a,b)=>String(a.sortie.le).localeCompare(String(b.sortie.le))), mv=(S.data.stockMvt||[]).slice(0,6);
  return skActTiles()+`<div class="two u-mt12">
    <section class="panel" id="skd-todo"><h2>À faire</h2>${todo.length?`<ul class="stk-todo">${todo.join('')}</ul>`:'<p class="help">Rien à faire aujourd’hui : le matériel est conforme, rien n’est en retard et les consommables suffisent.</p>'}</section>
    <div class="stackp"><section class="panel" id="skd-out"><h2>Sorties en cours</h2>${out.length?skOutList(out,true):'<p class="help">Aucun matériel sorti. « Sortir » inscrit ce qu’on prend pour une manœuvre.</p>'}</section>
    <section class="panel" id="skd-mvt"><h2>Derniers mouvements</h2>${mv.length?`<ul class="plist">${mv.map(m=>`<li><span>${esc(m.nom||'')}<span class="muted sm"> · ${esc(ago(m.le))}</span></span><span class="chip ${(SK_MV[m.type]||['off'])[0]}">${esc((SK_MV[m.type]||['',m.type])[1])}</span></li>`).join('')}</ul><div class="row u-mt8"><button class="btn sm ghost" type="button" data-act="pg-set" data-k="sk" data-v="mvt">Tout le journal</button></div>`:'<p class="help">Aucun mouvement pour l’instant.</p>'}</section>
    <p class="help" id="skd-sum">Inventaire : <button class="link" type="button" data-act="pg-set" data-k="sk" data-v="tout">${pl(A.length,'article','articles')}</button> (${A.filter(a=>!skQte(a)).length} à l’unité, ${A.filter(skQte).length} en quantité).</p></div></div>`;
}
/* L’écran de l’enseignant : ce que j’ai sorti, et les quatre gestes */
function skMinePage(){
  const me=S.teacher, out=skArts().filter(a=>a.sortie&&a.sortie.le), mine=out.filter(a=>a.sortie.instr===me), others=out.filter(a=>a.sortie.instr!==me), L=skVLists(), vt=skVerifTodo();
  return skActTiles()+`<div class="two u-mt12"><section class="panel" id="skm-mine"><h2>Ce que j’ai sorti</h2>${mine.length?skOutList(mine,true):'<p class="help">Vous n’avez rien de sorti. « Sortir » inscrit le matériel que vous prenez pour une manœuvre ; vous le rentrez ici après.</p>'}</section>
    <div class="stackp">${L.length?`<section class="panel" id="skm-verif"><h2>Vérification du jour</h2>${skCourseDay()?`<ul class="plist">${L.map(l=>{const todo=vt.includes(l);return `<li><span>${esc(l.nom)}</span>${todo&&skCanDo('verif')&&S.conn==='shared'?`<button class="btn sm primary" type="button" data-act="stk-vf" data-id="${esc(l.id)}">Faire</button>`:`<span class="chip ${todo?'bad':'ok'}">${todo?'À faire':'Faite'}</span>`}</li>`;}).join('')}</ul>`:'<p class="help">Pas de cours aujourd’hui.</p>'}</section>`:''}
      <section class="panel" id="skm-others"><h2>Autres sorties en cours</h2>${others.length?skOutList(others,false):'<p class="help">Personne d’autre n’a de matériel sorti.</p>'}</section></div></div>
    <p class="help u-mt12">Un article abîmé : « Signaler un bris ». L’administration s’occupe des inspections, des réparations et des commandes.</p>`;
}
/* Sortir, rentrer ou signaler un bris : chercher l’article, cocher, confirmer */
function skFindDrawer(d){
  const g=d.goal||'sortie', q=fold(String(d.q||'').trim()), sel=d.sel||(d.sel=[]), me=S.role==='teacher'?S.teacher:'';
  let A=skArts().filter(a=>!skQte(a));
  if(g==='sortie') A=A.filter(a=>!(a.sortie&&a.sortie.le)&&!(a.attrib&&a.attrib.id)&&(!a.statut||a.statut==='service'||a.statut==='reserve'));
  else if(g==='retour') A=A.filter(a=>a.sortie&&a.sortie.le);
  else A=A.filter(a=>a.statut!=='hs'&&a.statut!=='manquant');
  const all=A.length;
  if(q) A=A.filter(a=>fold([a.nom,a.code,a.serie,a.empl,a.taille,a.sous].join(' ')).includes(q));
  A=A.slice().sort(g==='retour'?(x,y)=>(x.sortie.instr===me?0:1)-(y.sortie.instr===me?0:1)||String(x.sortie.le).localeCompare(String(y.sortie.le))
    :(x,y)=>SK_CATS.findIndex(c=>c[0]===x.cat)-SK_CATS.findIndex(c=>c[0]===y.cat)||collator.compare(x.nom||'',y.nom||'')||collator.compare(x.code||'',y.code||''));
  const T={sortie:['Sortir du matériel','Cochez ce que vous prenez pour la manœuvre.'],retour:['Rentrer du matériel','Cochez ce qui revient, nettoyé et intact. Un article abîmé : « Avec contrôle… ».'],bris:['Signaler un bris','Choisissez l’article abîmé ou brisé.']}[g];
  const sub=a=>[a.code,a.taille?'taille '+a.taille:'',g==='retour'?skSortieTxt(a):a.empl].filter(Boolean).join(' · ');
  const rows=A.slice(0,60).map(a=>g==='bris'?`<li><button type="button" class="stk-pk" data-act="stk-go" data-id="${esc(a.id)}" data-v="bris"><span class="stk-fi">${icon(skCat(a.cat)[2])}</span><span><b>${esc(a.nom)}</b><small>${esc(sub(a))}</small></span>${icon('right')}</button></li>`
    :`<li class="stk-fdr"><label class="stk-fd"><input type="checkbox" data-act="stk-fd-ck" data-id="${esc(a.id)}"${sel.includes(a.id)?' checked':''}><span><b>${esc(a.nom)}</b><small>${esc(sub(a))}</small></span>${g==='retour'&&skLate(a)?'<span class="chip bad">En retard</span>':''}</label>${g==='retour'?`<button class="btn sm ghost" type="button" data-act="stk-go" data-id="${esc(a.id)}" data-v="retour">Avec contrôle…</button>`:''}</li>`).join('');
  const n=sel.length, ts=teachers();
  const foot=g==='sortie'?`<div class="cp-box u-mt10"><label class="field"><span>Séance</span><select id="sx-seance">${skSessOpts()}</select></label><label class="field"><span>Instructeur responsable</span><select id="sx-instr"><option value="">—</option>${ts.map(x=>`<option value="${esc(x.id)}"${me===x.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select></label>
      <div class="row"><button class="btn primary" type="button" id="stk-fd-go" data-act="stk-fd-go" data-v="sortie"${n?dis():' disabled'}>${n?'Sortir '+pl(n,'article','articles'):'Cochez au moins un article'}</button></div></div>`
    :g==='retour'?`<div class="cp-box u-mt10"><label class="ps-chk"><input type="checkbox" id="sx-fd-expo"><span><b>Des habits ou EPI ont été exposés à la fumée ou au feu réel</b><small>Chaque EPI coché reçoit une exposition dans son dossier ; un nettoyage avancé est à prévoir.</small></span></label>
      <div class="row"><button class="btn primary" type="button" id="stk-fd-go" data-act="stk-fd-go" data-v="retour"${n?dis():' disabled'}>${n?'Rentrer '+pl(n,'article','articles'):'Cochez au moins un article'}</button></div></div>`:'';
  const empty=!all?{sortie:'Aucun article libre : tout est sorti, attribué, en maintenance ou hors service.',retour:'Rien n’est sorti en ce moment.',bris:'Aucun article.'}[g]:'Aucun article ne correspond.';
  return dTop('Matériel',T[0],esc(T[1]))
    +`<div class="dr-body"><div class="row"><label class="field u-f1-200"><span>Rechercher</span><input id="stk-fd-q" type="search" autocomplete="off" value="${esc(d.q||'')}" placeholder="Nom, code, emplacement"></label><button class="btn" type="button" data-act="stk-scan">${icon('eye')}Scanner</button></div>
      ${n&&g!=='bris'?`<p class="help" id="stk-fd-n"><b>${pl(n,'article coché','articles cochés')}</b></p>`:''}
      ${rows?`<ul class="stk-pick stk-fdl" id="stk-fd-list">${rows}</ul>${A.length>60?`<p class="help">… et ${A.length-60} autres : précisez la recherche.</p>`:''}`:`<p class="help">${empty}</p>`}${foot}</div>`;
}
async function skFindGo(kind){
  const d=S.dr, A=(d.sel||[]).map(id=>byId(skArts(),id)).filter(Boolean);if(!A.length){toast('Cochez au moins un article.','bad');return;}
  const f=$('#drawer'), v=id=>{const x=f.querySelector('#'+id);return x?x.value:'';}, now=new Date().toISOString();
  let fns=[];
  if(kind==='sortie'){
    const se=(()=>{const s=v('sx-seance');if(!s)return null;const [key,date]=s.split('|'), x=findSess(date,key);return x?{key,date,titre:`${x.c.code?x.c.code+' ':''}${x.c.titre} · ${gName(x.grp)}`}:null;})(), instr=v('sx-instr');
    fns=A.filter(a=>!(a.sortie&&a.sortie.le)).map(a=>async()=>{await col('stock').doc(a.id).update({sortie:{le:now,instr,seance:se},maj:now});await col('stock-mvt').doc(skId()).set(skMv(a,'sortie',{seance:se,instr,note:'sortie groupée'}));});
  }else{
    const expo=!!(f.querySelector('#sx-fd-expo')||{}).checked;
    fns=A.filter(a=>a.sortie&&a.sortie.le).map(a=>async()=>{const ex=expo&&a.cat==='epi', ch={sortie:null,maj:now};if(ex)ch.expos=(+a.expos||0)+1;
      await col('stock').doc(a.id).update(ch);await col('stock-mvt').doc(skId()).set(skMv(a,'retour',{note:'nettoyé, intact'+(ex?', exposé au feu':'')+' · retour groupé',seance:a.sortie.seance||null}));
      if(ex) await col('stock-mvt').doc(skId()).set(skMv(a,'expo',{note:'fumée ou feu réel'+(a.sortie.seance?' · '+a.sortie.seance.titre:'')}));});
  }
  if(await runAll(fns,kind==='sortie'?pl(fns.length,'article sorti','articles sortis'):pl(fns.length,'article rentré','articles rentrés'))) closeDrawer(true);
}

/* ---------- La fenêtre d’un article : l’état et la prochaine action d’abord, les détails et l’historique ensuite ---------- */
function skView(d,a){
  const c=skConf(a), due=skDue(a), can=S.conn==='shared', adm=isAdmin()&&can, q=skQte(a), t=todayISO(), soon=iso(addDays(new Date(),skCfg().alerte));
  const mv=(S.data.stockMvt||[]).filter(m=>m.art===a.id).slice(0,12), mo=a.modele?byId(skModeles(),a.modele):null, rs=skResaSess(a);
  const out=!!(a.sortie&&a.sortie.le), off=a.statut==='maint'||a.statut==='hs'||a.statut==='manquant', attr=!!(a.attrib&&a.attrib.id), epi=a.cat==='epi';
  const openRep=(S.data.stockRep||[]).find(r=>r.art===a.id&&r.statut==='ouverte');
  const L={sortie:'Sortir pour une manœuvre',retour:'Rentrer (retour de manœuvre)',bris:'Signaler un bris',service:'Remettre en service',insp:epi?'Inspection avancée faite':'Inspection faite',epreuve:'Épreuve hydraulique faite',nettoyage:'Nettoyage avancé fait',remplissage:'Remplissage',expo:'Exposition ou contamination',transfert:'Transférer',hs:'Retirer du service',dotation:'Attribuer à un élève',retourDot:'Reprendre l’article',conso:'Consommer',reappro:'Réapprovisionner',ajust:'Ajuster la quantité'};
  const B=(act,cls,l)=>skCanDo(act)&&can?`<button class="btn sm${cls?' '+cls:''}" type="button" data-act="stk-do" data-v="${act}">${esc(l||L[act])}</button>`:'';
  const adb=(act,l,cls,x)=>adm?`<button class="btn sm${cls?' '+cls:''}" type="button" data-act="${act}"${x||''}>${l}</button>`:'';
  /* la prochaine action : ce qui presse le plus pour cet article */
  let nx=null;
  if(q){if(c[0]!=='ok') nx={txt:c[1]+' : il faut en recevoir ou en commander.',act:'reappro'};}
  else if(out) nx={txt:skLate(a)?'Ce matériel devait être rentré : il est en retard.':'Sorti pour une manœuvre : '+skSortieTxt(a)+'.',act:'retour'};
  else if(a.statut==='maint') nx=openRep?{txt:'En réparation'+(openRep.reparateur?' chez '+openRep.reparateur:'')+(openRep.probleme?' : '+openRep.probleme:'')+'.',rep:openRep.id,act:'service'}:{txt:'En maintenance : à réparer avant de resservir.',act:'service',more:'rep'};
  else if(a.statut==='manquant') nx={txt:'Noté manquant. Retrouvé ? Remettez-le en service.',act:'service'};
  else if(a.statut==='hs') nx={txt:'Retiré du service.',act:'service'};
  else{const d0=due.find(x=>x.date<=soon);
    if(d0) nx={txt:`${d0.l} ${d0.date<t?'en retard depuis le':'prévue le'} ${longDate(parse(d0.date))}.`,act:{insp:'insp',epreuve:'epreuve',nettoyage:'nettoyage',vie:'hs'}[d0.t],bad:d0.date<t};
    else if(!attr) nx={txt:attr?'':'Prêt à servir.',act:'sortie'};}
  const nxBtn=nx?[nx.rep&&adm?`<button class="btn primary" type="button" data-act="stk-rep" data-id="${esc(nx.rep)}">Voir la réparation</button>`:'',nx.act&&skCanDo(nx.act)&&can?`<button class="btn${nx.rep&&adm?'':' primary'}" type="button" data-act="stk-do" data-v="${nx.act}">${esc(L[nx.act])}</button>`:'',nx.more==='rep'?adb('stk-rep-new','Ouvrir un bon de réparation',''):''].join(''):'';
  const used=new Set(nx&&nx.act?[nx.act]:[]), B2=(act,cls)=>used.has(act)?'':B(act,cls);
  const common=q?[B2('conso'),B2('reappro')]:[out?B2('retour'):!off&&!attr?B2('sortie'):'',off?B2('service'):B2('bris'),B2('insp'),epi?B2('expo'):'',attr?B2('retourDot'):!off&&!out?B2('dotation'):''];
  const more=q?[B2('ajust','ghost'),B2('transfert','ghost')]:[skEp(a)?B2('epreuve','ghost'):'',skEp(a)?B2('remplissage','ghost'):'',epi?B2('nettoyage','ghost'):'',!off&&nx&&nx.more!=='rep'?adb('stk-rep-new','Envoyer en réparation','ghost'):'',B2('transfert','ghost'),a.statut!=='hs'?B2('hs','ghost'):''];
  const moreH=more.join('')+(adm?`<button class="btn sm ghost" type="button" data-act="stk-dup">${icon('copy')}Dupliquer</button><button class="btn sm ghost" type="button" data-act="stk-labels" data-v="one">${icon('print')}Étiquette</button>`:'');
  const fact=(l,v)=>`<div><dt>${l}</dt><dd>${v||'<span class="muted">—</span>'}</dd></div>`, opt2=(l,v)=>v?fact(l,v):'';
  const where=q?`<b>${esc(String(+a.qte||0))}</b> ${esc(a.unite||'')} · ${esc(a.empl||'sans emplacement')}`:out?'Sorti · '+esc(skSortieTxt(a)):attr?'Remis à '+esc(skWho(a)):'Rangé · '+esc(a.empl||'sans emplacement');
  const H=epi?skHistOf(a):[];
  return dTop(esc(skCat(a.cat)[1]+(a.sous?' · '+a.sous:'')),esc(a.nom),esc([a.code,a.serie?'n° '+a.serie:'',a.taille?'taille '+a.taille:''].filter(Boolean).join(' · ')))
    +`<div class="dr-body"><div class="stk-state ${c[0]}"><p class="u-m0"><span class="chip ${c[0]}">${esc(c[1])}</span>${q?'':` <span class="chip ${(SK_ST[a.statut]||SK_ST.service)[0]}">${esc((SK_ST[a.statut]||SK_ST.service)[1])}</span>`}${a.resa?' <span class="chip off">Réservable pour les séances</span>':''}${skLate(a)?' <span class="chip bad">Retour en retard</span>':''}</p><p class="stk-where">${where}</p></div>
      ${nx&&(nx.txt||nxBtn)?`<section class="stk-next${nx.bad?' bad':''}" id="stk-next" aria-label="Prochaine étape"><h3 class="sb-h3">Prochaine étape</h3>${nx.txt?`<p>${esc(nx.txt)}</p>`:''}${nxBtn?`<div class="row">${nxBtn}</div>`:''}</section>`:''}
      <div class="row stk-acts u-mt12">${common.join('')}${adm?`<button class="btn sm ghost" type="button" id="stk-edit" data-act="stk-edit">${icon('pen')}Modifier</button>`:''}</div>
      ${moreH?`<details class="stk-more u-mt8"><summary>Autres actions</summary><div class="row stk-acts u-mt8">${moreH}</div></details>`:''}
      ${due.length?`<h3 class="sb-h3 u-mt14">Échéances</h3><ul class="plist">${due.map(x=>`<li><span>${esc(x.l)}</span><span class="chip ${x.date<t?'bad':x.date<=soon?'warn':'off'}">${esc(longDate(parse(x.date)))}</span></li>`).join('')}</ul>`:''}
      ${epi?`<h3 class="sb-h3 u-mt16">Dossier NFPA 1851</h3><div class="row u-mb8"><span class="muted sm">${pl(+a.nettoyages||H.filter(h=>h.type==='nettoyage').length,'nettoyage avancé','nettoyages avancés')} · ${pl(+a.expos||H.filter(h=>h.type==='expo').length,'exposition','expositions')}</span><span class="grow"></span><button class="btn sm ghost" type="button" id="stk-epi-pr" data-act="stk-epi-pr" data-id="${esc(a.id)}">${icon('print')}Imprimer le dossier de l’EPI</button></div>
        ${H.length?`<ul class="plist" id="stk-epi-h">${H.slice(0,12).map(h=>`<li><span><span class="chip ${(SK_HT[h.type]||['off'])[0]}">${esc((SK_HT[h.type]||['',h.type])[1])}</span> <span class="muted sm">${esc(h.note||'')}</span></span><span class="muted sm">${esc(shortDate(parse(h.date)))}${h.par?' · '+esc(h.par):''}</span></li>`).join('')}</ul>`:'<p class="help">Aucune inspection avancée, aucun nettoyage, aucune exposition ni réparation inscrits pour l’instant.</p>'}`:''}
      <h3 class="sb-h3 u-mt16">Détails</h3><dl class="facts u-mt8">${q?fact('Seuil d’alerte',a.min?esc(String(a.min)):'')+opt2('Lot',esc(a.lot||''))+opt2('Péremption',a.exp?esc(longDate(parse(a.exp))):'')
        :fact('Attribué à',esc(skWho(a))+(a.attrib&&a.attrib.signe?' <span class="chip ok">Signée</span>':''))+fact('Fabrication',a.fab?esc(longDate(parse(a.fab))):'')+fact(epi?'Dernière inspection avancée':'Dernière inspection',a.inspDer?esc(longDate(parse(a.inspDer))):'')+(epi?opt2('Dernier nettoyage avancé',a.netDer?esc(longDate(parse(a.netDer))):''):'')+(skEp(a)?fact('Dernière épreuve',a.epDer?esc(longDate(parse(a.epDer))):'')+opt2('Remplissages',a.remplissages?esc(String(a.remplissages))+(a.pression?` · ${esc(String(a.pression))} psi`:''):''):'')+opt2('Garantie jusqu’au',a.garantie?esc(longDate(parse(a.garantie))):'')}
        ${fact('Emplacement',esc(a.empl||''))}${opt2('Fournisseur',esc(skFournOf(a)))}${a.prix?fact('Coût unitaire',esc(fmtM(a.prix))):''}${mo?fact('Fiche d’objet',`<button class="link" type="button" data-act="stk-fiche" data-id="${esc(mo.id)}">${esc(mo.nom)}</button>`):''}</dl>
      ${a.resa?`<h3 class="sb-h3 u-mt14">Réservé pour</h3>${rs.length?`<ul class="plist">${rs.slice(0,8).map(x=>`<li><span>${esc(dayLabel(parse(x.date)))} · ${esc(momentOf(x))}</span><span class="muted sm">${esc(gName(x.grp))} · ${esc((x.c.code?x.c.code+' ':'')+x.c.titre)}</span></li>`).join('')}</ul>`:'<p class="help">Aucune séance ne le demande dans les 30 prochains jours.</p>'}`:''}
      ${a.note?`<p class="help u-mt10"><span class="pre">${esc(a.note)}</span></p>`:''}
      <h3 class="sb-h3 u-mt16">Historique</h3>${mv.length?`<ul class="plist">${mv.map(m=>`<li><span><span class="chip ${(SK_MV[m.type]||['off'])[0]}">${esc((SK_MV[m.type]||['',m.type])[1])}</span> <span class="muted sm">${esc([m.eleve?(byId(S.data.eleves,m.eleve)||{}).nom:'',m.classe?gName(m.classe):'',m.seance&&m.seance.titre,m.note].filter(Boolean).join(' · '))}</span></span><span class="muted sm">${esc(shortDate(parse(m.date||String(m.le).slice(0,10))))}${m.par?' · '+esc(m.par):''}</span></li>`).join('')}</ul>`:'<p class="help">Aucun mouvement : les sorties, retours, bris et inspections de cet article paraîtront ici.</p>'}
      ${adm?`<div class="row u-mt16">${d.del?`<span class="help">Supprimer définitivement cet article ? Son historique reste dans le journal.</span><button class="btn sm danger" type="button" id="stk-del-go" data-act="stk-del"${dis()}>Supprimer</button><button class="btn sm ghost" type="button" data-act="stk-del-ask" data-v="">Annuler</button>`:'<button class="btn sm ghost" type="button" id="stk-del" data-act="stk-del-ask" data-v="1">Supprimer l’article</button>'}</div>`:''}</div>`;
}

/* ---------- Le matériel en fin de vie (90 jours), pour « Préparer les commandes » ---------- */
const skFournOf=a=>a.fourn||((a.modele&&byId(skModeles(),a.modele))||{}).fourn||'';
function skEndOfLife(){
  const far=iso(addDays(new Date(),90)), inCmd=new Set();
  for(const c of skCmds()) if(c.statut==='brouillon'||c.statut==='envoyee'||c.statut==='partielle') for(const l of c.lignes||[]) for(const id of l.remplace||[]) inCmd.add(id);
  return skArts().filter(a=>!skQte(a)&&a.statut!=='hs'&&a.statut!=='manquant'&&!inCmd.has(a.id)).map(a=>{const v=skDue(a).find(x=>x.t==='vie'), mo=a.modele?byId(skModeles(),a.modele):null;return v&&v.date<=far?{a,date:v.date,prix:+a.prix||+(mo&&mo.prix)||0}:null;}).filter(Boolean).sort((x,y)=>x.date.localeCompare(y.date));
}

/* ---------- Coût de l’équipement par cohorte : l’usure des dotations et les consommables ----------
   Usure : le prix d’achat (article ou fiche d’objet) réparti sur la durée de vie, pour le temps où l’article a été remis
   à un élève de la classe ou à la classe (d’après les dotations et reprises du journal, ou la dotation en cours).
   Consommables : ce qui a été utilisé dans les séances de la classe, au prix unitaire. */
function skCohortCosts(){
  const A=skArts(), M=(S.data.stockMvt||[]).slice().sort((x,y)=>String(x.le||'').localeCompare(String(y.le||''))), now=Date.now(), by={};
  const G=g=>by[g]||(by[g]={dot:0,conso:0}), grpOf=(t,id)=>t==='classe'?id:(byId(S.data.eleves,id)||{}).groupe||'';
  for(const a of A){
    if(skQte(a)) continue;
    const mo=a.modele?byId(skModeles(),a.modele):null, p=+a.prix||+(mo&&mo.prix)||0, vie=+a.vie||+(mo&&mo.vie)||+((skCfg().cats[a.cat]||{}).vie)||10;if(!p) continue;
    const r=p/(vie*365.25*864e5);let open=null;
    const close=end=>{if(open){G(open.g).dot+=r*Math.max(0,end-open.t);open=null;}};
    for(const m of M) if(m.art===a.id){const tm=new Date(m.le||m.date).getTime();if(isNaN(tm)) continue;
      if(m.type==='dotation'){close(tm);const g=m.classe||grpOf('eleve',m.eleve);if(g) open={g,t:tm};}
      else if(m.type==='retourDot'||m.type==='perte'||(m.type==='bris'&&m.eleve)) close(tm);}
    if(!open&&a.attrib&&a.attrib.id){const g=grpOf(a.attrib.t,a.attrib.id), tm=new Date(a.attrib.le||now).getTime();if(g&&!isNaN(tm)) open={g,t:tm};}
    close(now);
  }
  for(const m of M) if(m.type==='conso'){const a=byId(A,m.art);if(!a||!a.prix) continue;const s=m.seance?findSess(m.seance.date,m.seance.key):null, g=s?s.grp:m.classe;if(g) G(g).conso+=(+m.qte||0)*(+a.prix);}
  const rows=groups().map(g=>{const o=by[g.id]||{dot:0,conso:0}, n=S.data.eleves.filter(e=>e.groupe===g.id).length, dot=Math.round(o.dot), con=Math.round(o.conso), tot=dot+con;return {g,n,dot,con,tot,par:n?Math.round(tot/n):0};});
  const tot=sumC(rows.map(r=>r.tot)), n=sumC(rows.map(r=>r.n));
  return {rows,tot,dot:sumC(rows.map(r=>r.dot)),con:sumC(rows.map(r=>r.con)),n,par:n?Math.round(tot/n):0};
}
/* Le panneau des rapports du Stock ; court (compact) dans les rapports de la Compta */
function skCostPanel(compact){
  const C=skCohortCosts();
  if(compact) return `<section class="panel u-mt12" id="cpr-stock"><h2>Équipement des élèves (Stock)</h2><p class="u-m0"><b>${esc(fmtM(C.tot))}</b> depuis la rentrée, soit <b>${esc(fmtM(C.par))}</b> par élève : usure des habits et du matériel remis (${esc(fmtM(C.dot))}) et consommables des séances (${esc(fmtM(C.con))}).</p><div class="row u-mt8"><button class="btn sm ghost" type="button" data-act="stk-goto" data-v="rap">Le détail par cohorte</button></div></section>`;
  return `<section class="panel u-mt12" id="skr-cost"><h2>Coût de l’équipement par élève et par cohorte</h2><p class="help">Usure : le prix d’achat réparti sur la durée de vie, pour le temps où l’équipement a été remis aux élèves ou à la classe. Consommables : ce qui a été utilisé dans les séances de la classe.</p>
    <div class="tbl-wrap"><table class="tbl cp-tbl"><thead><tr><th>Classe</th><th class="num">Élèves</th><th class="num">Usure des dotations</th><th class="num">Consommables</th><th class="num">Total</th><th class="num">Par élève</th></tr></thead><tbody>${C.rows.map(r=>`<tr><td>${esc(r.g.nom)}</td><td class="num">${r.n}</td><td class="num">${esc(fmtM(r.dot))}</td><td class="num">${esc(fmtM(r.con))}</td><td class="num"><b>${esc(fmtM(r.tot))}</b></td><td class="num">${r.n?esc(fmtM(r.par)):'—'}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th>Toutes les classes</th><th class="num">${C.n}</th><th class="num">${esc(fmtM(C.dot))}</th><th class="num">${esc(fmtM(C.con))}</th><th class="num">${esc(fmtM(C.tot))}</th><th class="num">${C.n?esc(fmtM(C.par)):'—'}</th></tr></tfoot></table></div></section>`;
}

/* ---------- Ce que l’ordinateur de l’administration tient à jour (au plus toutes les 20 secondes) ---------- */
function skAdminSync(){
  if(S.role!=='admin'||!isAdmin()||S.conn!=='shared'||S.archive||!S.loaded.stock||!S.data.stockRep||Date.now()-(S._skSync||0)<20000) return;
  S._skSync=Date.now();
  setTimeout(async()=>{try{await skHistSync();await skVerifSync();}catch(e){}},0);
}
/* La sauvegarde complète prend aussi les vérifications */
if(typeof SG_COLS!=='undefined'&&!SG_COLS.some(x=>x[0]==='stock-verif')) SG_COLS.push(['stock-verif','Stock : vérifications','stock']);
