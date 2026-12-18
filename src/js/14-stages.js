/* ---------- Stages en milieu de travail ----------
   stages/<id> : { eleve, nom, groupe, service, milieu, sup { nom, tel, courriel }, du, au, requis, statut, eval, note, maj, par }
     statut : planifier | cours | termine | reprendre ; requis : heures exigées (ST_REQ par défaut, réglable par stage) ;
     service : l’id d’un service incendie (config/ecole.formation.services), vide si le milieu n’en est pas un ;
     nom et groupe : copiés de la fiche de l’élève (le compte du service incendie ne lit pas les élèves) ;
     eval : { crit { ponct, equipe, secu, tech, attitude : 1 à 4 }, appr, comm, resultat reussi|echec, nom, par, role, le }
   stage-heures/<id> : { stage, eleve, service, date, heures, activite, valide, validePar, valideLe, prop, par, le }
     prop : heures proposées par l’élève (valide false tant que le personnel ou le service ne les a pas validées).
   Le personnel lit et écrit tout ; un compte élève lit ses stages et propose des heures ; un compte « Service incendie »
   lit les stages faits chez lui, valide leurs heures et remplit l’évaluation du superviseur (rien d’autre, voir firestore.rules). */
const ST_REQ=100;
const ST_STAT={planifier:['off','À planifier'],cours:['info','En cours'],termine:['ok','Terminé'],reprendre:['bad','À reprendre']};
const ST_CRIT=[['ponct','Ponctualité'],['equipe','Travail d’équipe'],['secu','Sécurité'],['tech','Techniques'],['attitude','Attitude']];
const ST_NIV=['','Insuffisant','À améliorer','Satisfaisant','Excellent'];
const ST_APPR=['Dépasse les attentes','Répond aux attentes','Répond en partie aux attentes','Ne répond pas aux attentes'];
/* Les coordonnées de l’école, si les réglages ne les donnent pas */
const ST_ECOLE={nom:'Académie des pompiers',adresse:'9401, Côte des Saints, Mirabel (Québec) J7N 2X4',tel:'450 258-4460',courriel:'info@academiedespompiers.ca',programme:'DEP 5322 – Intervention en sécurité incendie',heures:1185};
const stEcole=()=>{const c=cfg();return {nom:c.nom||ST_ECOLE.nom,adresse:c.adresse||ST_ECOLE.adresse,tel:c.tel||ST_ECOLE.tel,courriel:c.courriel||ST_ECOLE.courriel,programme:c.programme||ST_ECOLE.programme};};
const stL=()=>S.data.stages||[];
const stH=()=>S.data.stHeures||[];
const stById=id=>stL().find(s=>s.id===id)||null;
const stOf=eid=>stL().filter(s=>s.eleve===eid).sort((a,b)=>String(a.du||'9').localeCompare(String(b.du||'9')));
const stHrs=sid=>stH().filter(h=>h.stage===sid).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.le||'').localeCompare(String(b.le||'')));
const stReq=s=>+s.requis>0?+s.requis:ST_REQ;
const stDone=sid=>Math.round(stHrs(sid).filter(h=>h.valide).reduce((n,h)=>n+(+h.heures||0),0)*10)/10;
const stProp=sid=>stHrs(sid).filter(h=>!h.valide);
const stMilieu=s=>s.milieu||(typeof svcOf==='function'&&svcOf(s.service)||{}).nom||'Milieu à préciser';
const stGrp=s=>(byId(S.data.eleves,s.eleve)||{}).groupe||s.groupe||'';
const stNom=s=>(byId(S.data.eleves,s.eleve)||{}).nom||s.nom||'Élève';
const stSt=s=>ST_STAT[s.statut]||ST_STAT.planifier;
const stDates=s=>s.du&&s.au?`du ${shortDate(parse(s.du))} au ${shortDate(parse(s.au))} ${parse(s.au).getFullYear()}`:s.du?'à partir du '+shortDate(parse(s.du)):'Dates à fixer';
const stH1=n=>hrFmt(n)+' h';
const stCan=()=>S.conn==='shared'&&!S.archive&&(isAdmin()||S.role==='teacher');
const stSvcCan=()=>S.conn==='shared'&&!S.archive&&S.role==='service';
/* En retard d’heures : la fin est passée sans les heures requises, ou, pendant le stage (après une semaine), moins de 80 % des heures attendues à ce jour */
function stLate(s,t){
  t=t||todayISO();
  if(s.statut==='termine'||s.statut==='planifier'||!s.du||!s.au||t<s.du) return false;
  const req=stReq(s), done=stDone(s.id);if(done>=req) return false;
  if(t>s.au) return true;
  const tot=daysBetween(s.du,s.au)+1, el=daysBetween(s.du,t)+1;
  return el>=7&&done<req*el/tot*0.8;
}
/* Évaluation manquante : le stage est fini (terminé, ou sa date de fin est passée) et le superviseur ne l’a pas évalué */
const stEvalDue=(s,t)=>!s.eval&&s.statut!=='planifier'&&(s.statut==='termine'||(!!s.au&&s.au<(t||todayISO())));
/* La liste de suivi : élèves sans stage, stages en retard d’heures, évaluations manquantes, heures proposées à valider */
function stSuivi(gid){
  const t=todayISO(), els=gid?studentsOf(gid):sortElsByClass(S.data.eleves), L=stL().filter(s=>!gid||stGrp(s)===gid);
  return {sans:els.filter(e=>!stOf(e.id).length),late:L.filter(s=>stLate(s,t)),evals:L.filter(s=>stEvalDue(s,t)),prop:L.filter(s=>stProp(s.id).length)};
}
const stMeter=(done,req)=>{const p=Math.max(0,Math.min(100,Math.round(done/(req||1)*100)));return `<span class="meter stg-m${done>=req?'':' todo'}" role="img" aria-label="${esc(stH1(done)+' sur '+stH1(req)+' ('+p+' %)')}"><i style="width:${p}%"></i></span>`;};
const stEvChip=s=>s.eval?`<span class="chip ${s.eval.resultat==='reussi'?'ok':'bad'}">${s.eval.resultat==='reussi'?'Réussi':'Échec'}</span>`:stEvalDue(s)?'<span class="chip warn">À évaluer</span>':'<span class="chip off">Pas encore</span>';

/* ---------- Formation → Stages (administration et enseignants) ---------- */
function stPage(){
  const can=stCan(), gid=S.pg.stg||'', Q=stSuivi(gid), t=todayISO();
  const L=stL().filter(s=>!gid||stGrp(s)===gid).sort((a,b)=>collator.compare(gName(stGrp(a)),gName(stGrp(b)))||collator.compare(stNom(a),stNom(b)));
  const tb=`<div class="toolbar"><select id="stg-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(g=>`<option value="${esc(g.id)}"${g.id===gid?' selected':''}>${esc(g.nom)}</option>`).join('')}</select><span class="grow"></span>
    ${S.data.stages==null?'<span class="muted sm" role="status">Chargement des stages…</span>':''}${can?`<button class="btn primary" type="button" id="stg-new" data-act="stg-new">${icon('plus')}Nouveau stage</button>`:''}</div>`;
  const nCours=L.filter(s=>s.statut==='cours').length, hv=L.reduce((n,s)=>n+stDone(s.id),0), np=L.reduce((n,s)=>n+stProp(s.id).length,0);
  const tiles=`<div class="xm-tiles" role="group" aria-label="Les stages en chiffres"><div class="xm-tile"><span class="lbl">Stages en cours</span><b>${nCours}</b><small>sur ${pl(L.length,'stage','stages')}</small></div>
    <div class="xm-tile"><span class="lbl">Heures validées</span><b>${esc(hrFmt(hv))}</b><small>tous les stages</small></div>
    <div class="xm-tile"><span class="lbl">Heures à valider</span><b class="${np?'warn':''}">${np}</b><small>${np>1?'entrées proposées':'entrée proposée'}</small></div>
    <div class="xm-tile"><span class="lbl">Évaluations à remplir</span><b class="${Q.evals.length?'bad':''}">${Q.evals.length}</b><small>stages finis sans évaluation</small></div></div>`;
  const one=(s,why)=>`<li><button type="button" class="link" data-act="stg-open" data-id="${esc(s.id)}">${esc(stNom(s))}</button> <span class="muted sm">· ${esc(stMilieu(s))} · ${esc(why)}</span></li>`;
  const suivi=`<section class="panel" id="stg-suivi"><h2>À suivre</h2>
    ${Q.late.length||Q.evals.length||Q.prop.length?`<div class="stg-cols">
      ${Q.late.length?`<div id="stg-late"><h3 class="sb-h3">En retard d’heures <span class="chip bad">${Q.late.length}</span></h3><ul class="stg-ul">${Q.late.map(s=>one(s,`${stH1(stDone(s.id))} sur ${stH1(stReq(s))}${s.au&&s.au<t?', fin le '+shortDate(parse(s.au)):''}`)).join('')}</ul></div>`:''}
      ${Q.evals.length?`<div id="stg-evals"><h3 class="sb-h3">Évaluations manquantes <span class="chip warn">${Q.evals.length}</span></h3><ul class="stg-ul">${Q.evals.map(s=>one(s,s.sup&&s.sup.nom?'superviseur : '+s.sup.nom:'stage fini')).join('')}</ul></div>`:''}
      ${Q.prop.length?`<div id="stg-prop"><h3 class="sb-h3">Heures à valider <span class="chip info">${Q.prop.length}</span></h3><ul class="stg-ul">${Q.prop.map(s=>one(s,pl(stProp(s.id).length,'entrée proposée','entrées proposées'))).join('')}</ul></div>`:''}</div>`
      :'<p class="help">Aucun stage en retard, aucune évaluation manquante, aucune heure à valider.</p>'}
    <details class="stg-sans" id="stg-sans"${Q.sans.length&&Q.sans.length<=8?' open':''}><summary>${Q.sans.length?pl(Q.sans.length,'élève sans stage','élèves sans stage'):'Tous les élèves ont un stage'}</summary>
      ${Q.sans.length?`<ul class="stg-chips">${Q.sans.map(e=>`<li>${can?`<button type="button" class="btn sm ghost" data-act="stg-new" data-el="${esc(e.id)}" title="${esc('Planifier le stage '+deNom(e.nom))}">${esc(e.nom)}${gid?'':` <small class="muted">${esc(gName(e.groupe))}</small>`}</button>`:`<span class="chip off">${esc(e.nom)}</span>`}</li>`).join('')}</ul>`:''}</details></section>`;
  const rows=L.map(s=>{const st=stSt(s), done=stDone(s.id), req=stReq(s), np=stProp(s.id).length;
    return xRow('xm-st',`data-act="stg-open" data-id="${esc(s.id)}"`,`<div class="xm-t"><b>${esc(stNom(s))}</b><small>${esc(gName(stGrp(s)))}</small></div>
      <div class="xm-t"><span>${esc(stMilieu(s))}</span><small>${esc(s.sup&&s.sup.nom?'Superviseur : '+s.sup.nom:'Superviseur à préciser')}</small></div>
      <span class="xm-m">${esc(stDates(s))}</span>
      <div class="xm-t stg-hc"><span>${esc(stH1(done))} <small class="muted">sur ${esc(stH1(req))}</small>${np?` <span class="chip info" title="${esc(pl(np,'entrée à valider','entrées à valider'))}">+${np}</span>`:''}</span>${stMeter(done,req)}</div>
      <span><span class="chip ${st[0]}">${st[1]}</span>${stLate(s)?' <span class="chip bad">En retard</span>':''}</span><span>${stEvChip(s)}</span>`,'Stage '+deNom(stNom(s)));}).join('');
  return tb+tiles+suivi+`<section class="panel u-mt14" id="stg-list"><h2>Stages${gid?' · '+esc(gName(gid)):''} <small class="muted">· ${pl(L.length,'stage','stages')}</small></h2>
    ${L.length?xList('xm-st',[['Élève'],['Milieu'],['Dates'],['Heures'],['Statut'],['Évaluation']],rows):'<p class="help">Aucun stage. « Nouveau stage » en planifie un ; un élève peut en avoir plusieurs.</p>'}
    <p class="help u-mt8">Un stage demande ${ST_REQ} heures par défaut (réglable pour chaque stage). L’élève propose ses heures dans son espace ; le personnel ou le service incendie qui l’accueille les valide.</p></section>`;
}

/* ---------- La fenêtre d’un stage : la fiche, les heures, l’évaluation, l’attestation ---------- */
function stDrawer(d){
  const s=d.id?stById(d.id):null;if(d.id&&!s) return goneHTML('Stage');
  const can=stCan();
  if(!s||d.edit) return stForm(d,s);
  const st=stSt(s), done=stDone(s.id), req=stReq(s), H=stHrs(s.id), sup=s.sup||{};
  const hrow=h=>`<li class="stg-h${h.valide?'':' prop'}"><span class="stg-hd">${esc(shortDate(parse(h.date)))}</span><span class="stg-hn">${esc(stH1(+h.heures||0))}</span><span class="stg-ha">${esc(h.activite||'—')}<small class="muted">${h.valide?' · validé'+(h.validePar?' par '+esc(h.validePar):''):' · proposé'+(h.prop?' par l’élève':'')}</small></span>
    <span class="stg-hx">${h.valide?'<span class="chip ok">Validé</span>':`<span class="chip warn">À valider</span>${can?`<button class="btn sm" type="button" data-act="stg-h-ok" data-id="${esc(h.id)}"${dis()}>Valider</button>`:''}`}${can?`<button class="btn sm ghost" type="button" data-act="stg-h-del" data-id="${esc(h.id)}" aria-label="${esc('Retirer les heures du '+shortDate(parse(h.date)))}"${dis()}>Retirer</button>`:''}</span></li>`;
  const ev=s.eval;
  return dTop('Stage',esc(stNom(s)),esc(stMilieu(s)+' · '+gName(stGrp(s))))+`<div class="dr-body" id="stg-view">
    <div class="stg-top"><span class="chip ${st[0]}">${st[1]}</span>${stLate(s)?'<span class="chip bad">En retard d’heures</span>':''}${stEvChip(s)}</div>
    <dl class="stg-dl"><div><dt>Milieu</dt><dd>${esc(stMilieu(s))}</dd></div><div><dt>Dates</dt><dd>${esc(stDates(s))}</dd></div>
      <div><dt>Superviseur</dt><dd>${sup.nom?esc(sup.nom):'À préciser'}${sup.tel?`<br><a href="${esc(telHref(sup.tel))}">${esc(sup.tel)}</a>`:''}${sup.courriel?`<br><a href="mailto:${esc(sup.courriel)}">${esc(sup.courriel)}</a>`:''}</dd></div>
      <div><dt>Heures requises</dt><dd>${esc(stH1(req))}</dd></div></dl>
    ${s.note?`<p class="pre">${esc(s.note)}</p>`:''}
    <h3 class="sb-h3">Heures faites <small class="muted">· ${esc(stH1(done))} validées sur ${esc(stH1(req))}</small></h3>${stMeter(done,req)}
    ${H.length?`<ul class="stg-hl" id="stg-hl">${H.map(hrow).join('')}</ul>`:'<p class="help">Aucune heure inscrite.</p>'}
    ${can?`<fieldset class="stg-add" id="stg-add"><legend>Ajouter des heures (validées)</legend><label class="field"><span>Date</span><input type="date" id="stg-hd" value="${esc(todayISO())}"></label>
      <label class="field"><span>Heures</span><input type="number" id="stg-hh" min="0.5" max="24" step="0.5" inputmode="decimal"></label><label class="field stg-wide"><span>Activité</span><input id="stg-ha" maxlength="120" autocomplete="off" placeholder="Ex. garde de jour, entretien des appareils"></label>
      <button class="btn" type="button" id="stg-h-add" data-act="stg-h-add"${dis()}>${icon('plus')}Ajouter</button></fieldset>`:''}
    <h3 class="sb-h3">Évaluation du superviseur</h3>${ev?stEvalHTML(ev,false):'<p class="help">Pas encore évalué.</p>'}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</div>
    <div class="dr-foot">${can?`<button class="btn primary" type="button" id="stg-edit" data-act="stg-edit">${icon('pen')}Modifier</button>`:''}${can||stSvcCan()?`<button class="btn" type="button" id="stg-ev" data-act="stg-eval" data-id="${esc(s.id)}">${icon('check')}${ev?'Modifier l’évaluation':'Évaluer'}</button>`:''}
      <button class="btn" type="button" id="stg-att" data-act="stg-att" data-id="${esc(s.id)}">${icon('print')}Attestation</button>
      ${isAdmin()&&S.conn==='shared'&&!S.archive?(d.ask?`<button class="btn danger" type="button" id="stg-del-yes" data-act="stg-del-yes">Supprimer le stage et ses heures</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-act="fo-ask">Supprimer</button>'):''}</div>`;
}
const telHref=t=>{const x=String(t||'').replace(/\D/g,'');return 'tel:'+(x.length===10?'+1'+x:x);};
/* La grille remplie : chaque critère et sa cote, l’appréciation, le commentaire, le résultat */
function stEvalHTML(ev,pr){
  const T=pr?'pr-t':'tbl';
  return `<table class="${T} stg-evt"><thead><tr><th scope="col">Critère</th><th scope="col">Cote</th></tr></thead><tbody>${[...ST_CRIT,...Object.keys(ev.crit||{}).filter(k=>+ev.crit[k]&&!ST_CRIT.some(x=>x[0]===k)).map(k=>[k,lsNom(ST_CRIT,k)||k])].map(([k,l])=>{const v=+((ev.crit||{})[k])||0;return `<tr><th scope="row">${esc(l)}</th><td>${v?`${v} / 4 · ${esc(ST_NIV[v])}`:'—'}</td></tr>`;}).join('')}</tbody></table>
    <p>${ev.appr?`<b>Appréciation :</b> ${esc(ev.appr)}<br>`:''}<b>Résultat :</b> ${ev.resultat==='reussi'?'stage réussi':'stage échoué'}${ev.nom?` · évalué par ${esc(ev.nom)}`:''}${ev.le?' le '+esc(longDate(new Date(ev.le))):''}</p>${ev.comm?`<p class="pre">${esc(ev.comm)}</p>`:''}`;
}
/* La fiche à remplir (nouveau stage, ou « Modifier ») */
function stForm(d,s){
  const x=s||{}, sup=x.sup||{}, svcs=typeof svcList==='function'?svcList():[];
  const elSel=s?'':`<label class="field"><span>Élève</span><select id="stg-el"><option value="">Choisir…</option>${groups().map(g=>{const els=studentsOf(g.id);return els.length?`<optgroup label="${esc(g.nom)}">${els.map(e=>`<option value="${esc(e.id)}"${d.el===e.id?' selected':''}>${esc(e.nom)}</option>`).join('')}</optgroup>`:'';}).join('')}</select></label>`;
  const svc=s?x.service||'':d.el?((byId(S.data.eleves,d.el)||{}).service||''):'';
  return dTop('Stage',s?esc(stNom(s)):'Nouveau stage',s?'Modifier la fiche du stage':'Un élève peut avoir plusieurs stages')+`<form class="dr-body" data-form="stg" novalidate>${elSel}
    <div class="grid2"><label class="field"><span>Service incendie</span><select id="stg-svc"><option value="">Autre milieu</option>${svcs.map(v=>`<option value="${esc(v.id)}"${v.id===svc?' selected':''}>${esc(v.nom)}</option>`).join('')}</select></label>
      <label class="field"><span>Milieu (caserne)</span><input id="stg-mil" maxlength="100" value="${esc(x.milieu||'')}" placeholder="Ex. Caserne 2, Saint-Jérôme" autocomplete="off"></label></div>
    <p class="help">Avec un service de la liste, son compte « Service incendie » voit le stagiaire, valide ses heures et remplit l’évaluation.</p>
    <fieldset class="stg-fs"><legend>Superviseur</legend><div class="grid3"><label class="field"><span>Nom</span><input id="stg-sn" maxlength="80" value="${esc(sup.nom||'')}" autocomplete="off"></label>
      <label class="field"><span>Téléphone</span><input id="stg-st" type="tel" maxlength="30" value="${esc(sup.tel||'')}" autocomplete="off"></label><label class="field"><span>Courriel</span><input id="stg-sm" type="email" maxlength="80" value="${esc(sup.courriel||'')}" autocomplete="off"></label></div></fieldset>
    <div class="grid2"><label class="field"><span>Du</span><input type="date" id="stg-du" value="${esc(x.du||'')}"></label><label class="field"><span>Au</span><input type="date" id="stg-au" value="${esc(x.au||'')}"></label></div>
    <div class="grid2"><label class="field"><span>Heures requises</span><input type="number" id="stg-req" min="1" max="2000" step="1" inputmode="numeric" value="${esc(String(s?stReq(s):ST_REQ))}"></label>
      <label class="field"><span>Statut</span><select id="stg-stat">${Object.entries(ST_STAT).map(([k,v])=>`<option value="${k}"${(x.statut||'planifier')===k?' selected':''}>${v[1]}</option>`).join('')}</select></label></div>
    <label class="field"><span>Remarques</span><textarea id="stg-note" rows="2" maxlength="1000">${esc(x.note||'')}</textarea></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="stg-save"${dis()}>Enregistrer</button>${s?'<button class="btn ghost" type="button" data-act="stg-edit-no">Annuler</button>':''}</div></form>`;
}
async function stSave(){
  const d=S.dr;if(!d||d.mode!=='stage'||S.busy) return;
  const v=id=>String(($('#'+id)||{}).value||'').trim(), s=d.id?stById(d.id):null, err=m=>{d.err=m;renderDrawer();};
  const eid=s?s.eleve:v('stg-el'), e=byId(S.data.eleves,eid);
  if(!eid) return err('Choisissez l’élève.');
  const svc=v('stg-svc'), mil=v('stg-mil')||(typeof svcOf==='function'&&svcOf(svc)||{}).nom||'';
  if(!mil) return err('Indiquez le milieu de stage (un service de la liste ou le nom de la caserne).');
  const du=v('stg-du'), au=v('stg-au');if(du&&au&&au<du) return err('La fin du stage ne peut pas précéder son début.');
  const req=+v('stg-req').replace(',','.');if(!(req>0&&req<=2000)) return err('Heures requises : un nombre plus grand que 0.');
  const statut=ST_STAT[v('stg-stat')]?v('stg-stat'):'planifier', now=new Date().toISOString();
  const data={eleve:eid,nom:e?e.nom:(s&&s.nom)||'',groupe:e?e.groupe||'':(s&&s.groupe)||'',service:svc,milieu:mil,sup:{nom:v('stg-sn'),tel:v('stg-st'),courriel:v('stg-sm')},du,au,requis:req,statut,note:v('stg-note'),maj:now,par:whoAmI()};
  const id=d.id||foId('st'), fns=[s?()=>col('stages').doc(id).update(data):()=>col('stages').doc(id).set(data)];
  /* le service qui accueille l’élève lit aussi ses heures : elles suivent le stage quand il change de milieu */
  if(s&&(s.service||'')!==svc) for(const h of stHrs(id)) fns.push(()=>col('stage-heures').doc(h.id).update({service:svc}));
  d.err='';
  if(await runAll(fns,s?'Stage enregistré':'Stage ajouté')){logEv('formation',`${s?'a modifié':'a planifié'} le stage ${deNom(data.nom)} (${mil})`);if(S.dr===d){d.id=id;d.edit=false;}}
  render();
}
/* ---------- Les heures ---------- */
async function stHourAdd(){
  const d=S.dr, s=d&&stById(d.id);if(!s||S.busy) return;
  const date=String(($('#stg-hd')||{}).value||''), h=+String(($('#stg-hh')||{}).value||'').replace(',','.'), act=String(($('#stg-ha')||{}).value||'').trim();
  if(!date){d.err='Indiquez la date.';renderDrawer();return;}
  if(!(h>0&&h<=24)){d.err='Heures : un nombre entre 0,5 et 24.';renderDrawer();return;}
  const now=new Date().toISOString(), me=whoAmI();d.err='';
  const ok=await write(()=>col('stage-heures').doc(foId('h')).set({stage:s.id,eleve:s.eleve,service:s.service||'',date,heures:h,activite:act,valide:true,validePar:me,valideLe:now,prop:false,par:me,le:now}),pl(h,'heure ajoutée','heures ajoutées'));
  if(ok) logEv('formation',`a inscrit ${pl(h,'heure','heures')} au stage ${deNom(stNom(s))}`);
  render();
}
/* Valider des heures proposées : le personnel, ou le service incendie qui accueille le stagiaire (ces trois champs seulement) */
async function stHourOk(hid){
  const h=stH().find(x=>x.id===hid);if(!h||h.valide||S.busy) return;
  const s=stById(h.stage), ok=await write(()=>col('stage-heures').doc(hid).update({valide:true,validePar:whoAmI(),valideLe:new Date().toISOString()}),'Heures validées');
  if(ok) logEv('formation',`a validé ${pl(+h.heures||0,'heure','heures')} de stage ${deNom(s?stNom(s):'un élève')}`);
  render();
}
async function stHourDel(hid){
  const h=stH().find(x=>x.id===hid);if(!h||S.busy) return;
  if(await write(()=>col('stage-heures').doc(hid).delete(),'Heures retirées')) logEv('formation',`a retiré ${pl(+h.heures||0,'heure','heures')} de stage`);
  render();
}
async function stDel(){
  const d=S.dr, s=d&&stById(d.id);if(!s||S.busy) return;
  const fns=[()=>col('stages').doc(s.id).delete()].concat(stHrs(s.id).map(h=>()=>col('stage-heures').doc(h.id).delete()));
  S.dr=null;
  if(await runAll(fns,'Stage supprimé')) logEv('formation',`a supprimé le stage ${deNom(stNom(s))}`);
}
/* ---------- L’évaluation du superviseur (personnel, ou le service incendie qui accueille le stagiaire) ---------- */
function stEvalDrawer(d){
  const s=stById(d.id);if(!s) return goneHTML('Stage');
  const ev=s.eval||{}, c=ev.crit||{}, svc=S.role==='service';
  const crit=ST_CRIT.map(([k,l])=>`<fieldset class="stg-crit"><legend>${esc(l)}</legend><div class="stg-niv">${[1,2,3,4].map(n=>`<label class="stg-r"><input type="radio" name="stg-c-${k}" id="stg-c-${k}-${n}" value="${n}"${+c[k]===n?' checked':''}> <span>${n} · ${ST_NIV[n]}</span></label>`).join('')}</div></fieldset>`).join('');
  return dTop('Évaluation du stage',esc(stNom(s)),esc(stMilieu(s)+' · '+stDates(s)))+`<form class="dr-body" data-form="stg-ev" novalidate>
    <p class="help">Cotez chaque critère de 1 (insuffisant) à 4 (excellent).${svc?' Votre évaluation est transmise à l’école.':''}</p>${crit}
    <label class="field"><span>Appréciation générale</span><select id="stg-appr"><option value="">Choisir…</option>${(ev.appr&&!ST_APPR.includes(ev.appr)?ST_APPR.concat(ev.appr):ST_APPR).map(a=>`<option${ev.appr===a?' selected':''}>${esc(a)}</option>`).join('')}</select></label>
    <label class="field"><span>Commentaire</span><textarea id="stg-comm" rows="3" maxlength="2000">${esc(ev.comm||'')}</textarea></label>
    <fieldset class="stg-crit"><legend>Résultat du stage</legend><div class="stg-niv"><label class="stg-r"><input type="radio" name="stg-res" id="stg-res-ok" value="reussi"${ev.resultat==='reussi'?' checked':''}> <span>Réussi</span></label><label class="stg-r"><input type="radio" name="stg-res" id="stg-res-ko" value="echec"${ev.resultat==='echec'?' checked':''}> <span>Échec</span></label></div></fieldset>
    <label class="field"><span>Évalué par</span><input id="stg-evn" maxlength="80" value="${esc(ev.nom||(svc?whoAmI():(s.sup||{}).nom)||'')}" autocomplete="off"></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="stg-ev-save"${dis()}>Enregistrer l’évaluation</button></div></form>`;
}
async function stEvalSave(){
  const d=S.dr, s=d&&stById(d.id);if(!s||S.busy) return;
  const crit={};for(const [k] of ST_CRIT){const r=document.querySelector(`#drawer input[name="stg-c-${k}"]:checked`);crit[k]=r?+r.value:0;}
  const res=(document.querySelector('#drawer input[name="stg-res"]:checked')||{}).value||'';
  if(Object.values(crit).some(x=>!x)){d.err='Cotez chacun des cinq critères.';renderDrawer();return;}
  if(!res){d.err='Indiquez si le stage est réussi ou échoué.';renderDrawer();return;}
  const now=new Date().toISOString(), ev={crit,appr:String(($('#stg-appr')||{}).value||''),comm:String(($('#stg-comm')||{}).value||'').trim(),resultat:res,nom:String(($('#stg-evn')||{}).value||'').trim()||whoAmI(),par:whoAmI(),role:S.role,le:now};
  /* le service incendie n’écrit que l’évaluation ; le personnel met aussi le statut à jour */
  const patch={eval:ev,maj:now};if(S.role!=='service') patch.statut=res==='reussi'?'termine':'reprendre';
  d.err='';
  if(await write(()=>col('stages').doc(s.id).update(patch),'Évaluation enregistrée')){logEv('formation',`a évalué le stage ${deNom(stNom(s))} : ${res==='reussi'?'réussi':'échec'}`);if(S.dr===d)S.dr=S.role==='service'?null:{kind:'fo',mode:'stage',id:s.id};}
  render();
}
/* ---------- L’attestation de stage (imprimable) ---------- */
const ST_PR_CSS=`.stg-at{font-size:11pt;line-height:1.5;margin:14px 0}.stg-at-t th{width:42mm;background:#f3f3f3}.stg-co{margin-top:16px;padding-top:6px;border-top:1px solid #999;font-size:9.5pt;color:#333}
.bl-off{border:2px solid #111;padding:6px 10px;margin:0 0 10px;font-weight:700;text-align:center;letter-spacing:.02em}.bl-id th{width:38mm;background:#f3f3f3}.bl-id{margin-bottom:10px}.bl-t td,.bl-t th{font-size:9.5pt;padding:4px 6px}.bl-t .n{text-align:right;white-space:nowrap}`;
function stAttestHTML(s){
  const E=stEcole(), done=stDone(s.id), req=stReq(s), sup=s.sup||{}, ev=s.eval, e=byId(S.data.eleves,s.eleve);
  const per=s.du&&s.au?`du ${longDate(parse(s.du))} au ${longDate(parse(s.au))}`:'(dates à préciser)';
  return `<section class="pr-page">${prHead('Attestation de stage',esc(stNom(s))+(e&&e.numero!=null&&e.numero!==''?' · n° '+esc(e.numero):'')+' · '+esc(gName(stGrp(s))))}
    <p class="stg-at">${esc(E.nom)} atteste que <b>${esc(stNom(s))}</b>, ${e?accord(e,'élève inscrit','élève inscrite','élève inscrit(e)'):'élève inscrit(e)'} au programme <b>${esc(E.programme)}</b>, a effectué un stage en milieu de travail au <b>${esc(stMilieu(s))}</b>, ${esc(per)}.</p>
    <table class="pr-t stg-at-t"><tbody><tr><th>Milieu de stage</th><td>${esc(stMilieu(s))}</td></tr><tr><th>Superviseur</th><td>${esc([sup.nom,sup.tel,sup.courriel].filter(Boolean).join(' · ')||'—')}</td></tr>
      <tr><th>Période</th><td>${esc(per)}</td></tr><tr><th>Heures validées</th><td>${esc(stH1(done))} sur ${esc(stH1(req))} requises</td></tr>
      <tr><th>Résultat</th><td><b>${ev?(ev.resultat==='reussi'?'Stage réussi':'Stage échoué'):'Évaluation à venir'}</b>${ev&&ev.appr?' · '+esc(ev.appr):''}</td></tr></tbody></table>
    ${ev?`<h2 class="pr-h2">Évaluation du superviseur</h2>${stEvalHTML(ev,true)}`:''}
    <div class="pr-sign"><span>Superviseur du stage : ______________________________</span><span>Direction de l’école : ______________________________</span></div>
    <div class="pr-sign"><span>Remise le ${esc(longDate(new Date()))}</span><span></span></div>
    <p class="stg-co">${esc([E.nom,E.adresse,E.tel,E.courriel].filter(Boolean).join(' · '))}</p>${prFoot()}</section>`;
}
async function stAttest(id){
  const s=stById(id);if(!s) return;
  await printDoc('Attestation de stage · '+stNom(s),`<style>${ST_PR_CSS}</style>`+stAttestHTML(s),false,'attestation-stage-'+prSlug(stNom(s)));
}

/* ---------- Le compte « Service incendie » : ses stagiaires (sous « Mes recrues ») ---------- */
function stSvcSection(id){
  if(!id) return '';
  const L=stL().filter(s=>s.service===id).sort((a,b)=>String(a.du||'9').localeCompare(String(b.du||'9'))), can=stSvcCan();
  if(!L.length) return S.data.stages==null?'':'<section class="panel u-mt14" id="stg-svc"><h2>Stagiaires</h2><p class="help">Aucun stagiaire de l’école chez vous pour l’instant.</p></section>';
  const li=s=>{const st=stSt(s), done=stDone(s.id), req=stReq(s), P=stProp(s.id);
    return `<li class="stg-sv"><div class="stg-svh"><p><b>${esc(stNom(s))}</b> <small class="muted">· ${esc(stMilieu(s))} · ${esc(stDates(s))}</small></p><span class="chip ${st[0]}">${st[1]}</span>${stEvChip(s)}</div>
      <p class="stg-svm">${esc(stH1(done))} validées sur ${esc(stH1(req))}${stMeter(done,req)}</p>
      ${P.length?`<ul class="stg-hl">${P.map(h=>`<li class="stg-h prop"><span class="stg-hd">${esc(shortDate(parse(h.date)))}</span><span class="stg-hn">${esc(stH1(+h.heures||0))}</span><span class="stg-ha">${esc(h.activite||'—')}<small class="muted"> · proposé par l’élève</small></span><span class="stg-hx">${can?`<button class="btn sm" type="button" data-act="stg-h-ok" data-id="${esc(h.id)}"${dis()}>Valider</button>`:'<span class="chip warn">À valider</span>'}</span></li>`).join('')}</ul>`:''}
      <div class="row">${can?`<button class="btn sm${s.eval?'':' primary'}" type="button" data-act="stg-eval" data-id="${esc(s.id)}">${icon('check')}${s.eval?'Modifier l’évaluation':'Remplir l’évaluation'}</button>`:''}<button class="btn sm ghost" type="button" data-act="stg-att" data-id="${esc(s.id)}">${icon('print')}Attestation</button></div></li>`;};
  return `<section class="panel u-mt14" id="stg-svc"><h2>Stagiaires <small class="muted">· ${pl(L.length,'stage','stages')}</small></h2><ul class="stg-svl">${L.map(li).join('')}</ul>
    <p class="help u-mt8">Validez les heures que le stagiaire a faites chez vous, puis remplissez l’évaluation à la fin du stage.</p></section>`;
}

/* ---------- L’espace élève : son stage (onglet Formation) et les heures qu’il propose ---------- */
function stEleveData(sid){
  const L=stOf(sid);
  return L.map(s=>({id:s.id,milieu:stMilieu(s),sup:{nom:(s.sup||{}).nom||'',tel:(s.sup||{}).tel||'',courriel:(s.sup||{}).courriel||''},du:s.du||'',au:s.au||'',requis:stReq(s),statut:s.statut||'planifier',fait:stDone(s.id),
    heures:stHrs(s.id).map(h=>({id:h.id,date:h.date,h:+h.heures||0,act:h.activite||'',ok:!!h.valide})),eval:s.eval?{res:s.eval.resultat,appr:s.eval.appr||''}:null}));
}
/* La carte (dans l’ombre de l’espace élève : ses propres classes, et un petit style pour le formulaire) */
function stCarteEleve(L,auj){
  const sty=`<style>.stg-p{margin-top:10px}.stg-p summary{cursor:pointer;font-weight:600;padding:6px 0}.stg-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:6px}.stg-f label{display:flex;flex-direction:column;gap:4px;font-size:.85rem;font-weight:600}.stg-f .l2{grid-column:1/-1}.stg-f input{min-height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;font-size:16px;background:var(--surface)}.stg-f .btn{grid-column:1/-1;justify-self:start}.stg-e{margin:6px 0 0}</style>`;
  if(!L||!L.length) return `<section class="carte" id="ee-stage"><div class="ent"><h2>Mon stage</h2><small>DEP · plus de ${ST_REQ} heures</small></div><p class="vide">Aucun stage planifié pour l’instant. L’école vous le présentera.</p></section>`;
  const one=s=>{const st=ST_STAT[s.statut]||ST_STAT.planifier, p=Math.max(0,Math.min(100,Math.round(s.fait/(s.requis||1)*100))), prop=s.heures.filter(h=>!h.ok), last=s.heures.slice(-4).reverse();
    const dt=x=>x?esc(longDate(parse(x))):'';
    return `<div class="stg-e" data-stage="${esc(s.id)}"><ul class="liste mt8"><li><div class="ligne"><span class="code neutre" aria-hidden="true">S</span><span><span class="t">${esc(s.milieu)}</span><span class="s">${s.du&&s.au?`Du ${dt(s.du)} au ${dt(s.au)}`:'Dates à fixer'}${s.sup.nom?' · superviseur : '+esc(s.sup.nom):''}${s.sup.tel?` · <a href="${esc(telHref(s.sup.tel))}">${esc(s.sup.tel)}</a>`:''}${s.sup.courriel?` · <a href="mailto:${esc(s.sup.courriel)}">${esc(s.sup.courriel)}</a>`:''}</span></span><span class="puce ${st[0]==='off'?'':st[0]==='info'?'warn':st[0]}">${st[1]}</span></div></li></ul>
      <p class="corps-p"><b>${esc(hrFmt(s.fait))} h</b> validées sur ${esc(hrFmt(s.requis))} h${prop.length?` · ${pl(prop.length,'entrée proposée','entrées proposées')} en attente de validation`:''}${s.eval?` · évaluation : <b>${s.eval.res==='reussi'?'réussi':'échec'}</b>${s.eval.appr?' ('+esc(s.eval.appr.toLowerCase())+')':''}`:''}</p>
      <div class="jauge" role="img" aria-label="${esc(hrFmt(s.fait)+' heures sur '+hrFmt(s.requis)+' ('+p+' %)')}"><span style="width:${p}%"></span></div>
      ${last.length?`<ul class="liste mt8">${last.map(h=>`<li><div class="ligne"><span class="code neutre">${esc(hrFmt(h.h))} h</span><span><span class="t">${esc(h.act||'Heures de stage')}</span><span class="s">${esc(longDate(parse(h.date)))}</span></span>${h.ok?'<span class="puce ok">Validé</span>':'<span class="puce warn">À valider</span>'}</div></li>`).join('')}</ul>`:''}
      ${s.statut!=='termine'?`<details class="stg-p"><summary>Proposer des heures</summary><div class="stg-f"><label>Date<input type="date" id="stg-pd-${esc(s.id)}" value="${esc(auj||'')}"></label><label>Heures<input type="number" id="stg-ph-${esc(s.id)}" min="0.5" max="24" step="0.5" inputmode="decimal"></label>
        <label class="l2">Activité<input id="stg-pa-${esc(s.id)}" maxlength="120" autocomplete="off" placeholder="Ex. garde de jour avec l’équipe B"></label><button type="button" class="btn primaire" data-stg-prop="${esc(s.id)}">Envoyer pour validation</button></div><p class="aide">Votre superviseur ou l’école valide les heures proposées.</p></details>`:''}</div>`;};
  const tot=L.reduce((n,s)=>n+s.fait,0), req=L.reduce((n,s)=>n+s.requis,0);
  return sty+`<section class="carte" id="ee-stage"><div class="ent"><h2>Mon stage</h2><small>${esc(hrFmt(tot))} h sur ${esc(hrFmt(req))} h</small></div>${L.map(one).join('')}</section>`;
}
async function stPropose(sid){
  const s=stById(sid), R=EE&&EE.root;if(!s||!R) return;
  if(!(S.role==='student'&&locked()&&S.conn==='shared'&&!S.archive)){toast(S.conn!=='shared'?'Pas de connexion : réessayez dans un instant.':'Aperçu de l’espace élève : seul l’élève peut le faire.','bad');return;}
  if(S.busy) return;
  const g=k=>R.getElementById?R.getElementById(k):R.querySelector('#'+CSS.escape(k));
  const date=String((g('stg-pd-'+sid)||{}).value||''), h=+String((g('stg-ph-'+sid)||{}).value||'').replace(',','.'), act=String((g('stg-pa-'+sid)||{}).value||'').trim();
  if(!date){toast('Indiquez la date.','bad');return;}
  if(!(h>0&&h<=24)){toast('Heures : un nombre entre 0,5 et 24.','bad');return;}
  const ok=await write(()=>col('stage-heures').doc(foId('h')).set({stage:s.id,eleve:s.eleve,service:s.service||'',date,heures:h,activite:act,valide:false,prop:true,par:whoAmI(),le:new Date().toISOString()}),'Heures envoyées pour validation');
  if(ok) logEv('formation',`a proposé ${pl(h,'heure','heures')} de stage`);
  render();
}

/* ---------- La cloche et « À faire » (administration) : un élément groupé ---------- */
function stNotifs(){
  if(S.role!=='admin'||!nfOn('stages')||S.data.stages==null) return [];
  const Q=stSuivi(''), day=todayISO(), n=Q.late.length+Q.evals.length+Q.prop.length;
  if(!n) return [];
  return [{id:`stg:${Q.late.length}:${Q.evals.length}:${Q.prop.length}:${day}`,t:day+'T07:00',tone:Q.late.length||Q.evals.length?'warn':'info',title:'Stages',
    text:[Q.late.length?pl(Q.late.length,'stage en retard d’heures','stages en retard d’heures'):'',Q.evals.length?pl(Q.evals.length,'évaluation manquante','évaluations manquantes'):'',Q.prop.length?pl(Q.prop.length,'stage avec des heures à valider','stages avec des heures à valider'):''].filter(Boolean).join(' · ')+'.',go:{k:'fo',tab:'stages'}}];
}
const stAlerts=()=>{if(S.data.stages==null) return 0;const Q=stSuivi('');return Q.late.length+Q.evals.length+Q.prop.length;};

/* ---------- Données : le personnel lit tout ; un élève, ses stages ; un service incendie, ceux qu’il accueille ---------- */
let stUnsub=[];
function stMine(){
  if(!DB||S.archive) return;
  const full=S.canAdmin!==false||S.canWrite!==false||window.__DEMO_LOCAL, a=myAcct();
  const who=full?'*':a&&a.role==='service'?'s:'+(a.ref||''):a&&a.role==='student'?'e:'+(a.ref||S.student||''):'-';
  if(S._stFor===who) return;
  stUnsub.forEach(u=>{try{u();}catch(e){}});stUnsub=[];S._stFor=who;LIVE().stages=null;LIVE().stHeures=null;
  if(who==='-'||/^[se]:$/.test(who)){LIVE().stages=[];LIVE().stHeures=[];return;}
  const q=c=>who==='*'?col(c):col(c).where(who[0]==='s'?'service':'eleve','==',who.slice(2));
  for(const [c,k] of [['stages','stages'],['stage-heures','stHeures']]){
    try{stUnsub.push(q(c).onSnapshot(x=>{if(S._stFor!==who)return;LIVE()[k]=x.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{if(S._stFor===who){LIVE()[k]=[];schedule();}}));}catch(e){}
  }
}

/* ---------- Événements ---------- */
document.addEventListener('click',async e=>{
  /* l’espace élève est dans une ombre : le bouton se retrouve par le chemin de l’événement */
  const path=e.composedPath?e.composedPath():[], pb=path.find(x=>x&&x.dataset&&(x.dataset.stgProp!=null||x.dataset.bul!=null));
  if(pb&&!pb.disabled){if(pb.dataset.stgProp!=null)await stPropose(pb.dataset.stgProp);else{const me=foMe();if(me)await blPrint([me]);}return;}
  const b=e.target.closest&&e.target.closest('[data-act^="stg-"]');if(!b||b.disabled) return;
  const d=S.dr;
  switch(b.dataset.act){
    case 'stg-new':openDrawer({kind:'fo',mode:'stage',id:'',el:b.dataset.el||''});break;
    case 'stg-open':openDrawer({kind:'fo',mode:'stage',id:b.dataset.id});break;
    case 'stg-edit':if(d){d.edit=true;d.err='';renderDrawer();}break;
    case 'stg-edit-no':if(d){d.edit=false;d.err='';renderDrawer();}break;
    case 'stg-eval':openDrawer({kind:'fo',mode:'steval',id:b.dataset.id});break;
    case 'stg-att':await stAttest(b.dataset.id);break;
    case 'stg-h-add':await stHourAdd();break;
    case 'stg-h-ok':await stHourOk(b.dataset.id);break;
    case 'stg-h-del':await stHourDel(b.dataset.id);break;
    case 'stg-del-yes':await stDel();break;
  }
});
document.addEventListener('submit',e=>{
  const f=e.target.dataset&&e.target.dataset.form;if(f!=='stg'&&f!=='stg-ev') return;
  e.preventDefault();if(S.busy) return;
  if(f==='stg') stSave();else stEvalSave();
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='stg-g'){S.pg.stg=t.value;render();}
  /* un service choisi donne son nom au milieu, s’il est encore vide */
  else if(t.id==='stg-svc'){const m=$('#stg-mil');if(m&&!m.value.trim()&&t.value&&typeof svcOf==='function'&&svcOf(t.value))m.value=svcOf(t.value).nom;}
  else if(t.id==='stg-el'){const sv=$('#stg-svc'), el=byId(S.data.eleves,t.value);if(sv&&el&&el.service&&!sv.value)sv.value=el.service;}
});
