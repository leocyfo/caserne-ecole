/* ---------- Sondages de satisfaction anonymes ----------
   sondages/<id> : { titre, modele module|instructeur|stage|programme, groupe, classe, mod (numéro du module, ou 0), ens (id de
     l’instructeur, ou ''), ensNom, questions [{ id, type echelle|choix|texte, t, choix [] }], statut brouillon|ouvert|ferme,
     seuil (réponses minimum avant d’afficher les résultats, 5 par défaut), partage (l’instructeur voit les résultats),
     inscrits (élèves de la classe à l’ouverture), ouvertLe, fermeLe, cree, maj, par, exemple }
   L’anonymat : deux documents séparés, écrits ensemble (un seul lot) par l’élève.
   sondages-repondu/<sondage>_<élève> : { sondage, eleve, jour } — QUI a répondu, sans le contenu. Il empêche de répondre
     deux fois. Seul l’élève le lit (l’administration ne le lit pas : les règles le refusent, sauf les exemples).
   sondages-reponses/<id au hasard> : { sondage, jour, r { <question> : réponse } } — le contenu, sans l’identité. L’id est
     tiré au hasard (crypto), sans l’heure ; « jour » est la date seule. Les règles n’acceptent la réponse que si le
     document « a répondu » de l’élève n’existait pas avant le lot et existe après (exists / existsAfter).
   sondages-resultats/<sondage> : le résumé (moyennes, répartitions, commentaires) que l’administration publie pour
     l’instructeur visé, seulement si elle le permet, une fois le sondage fermé et le seuil atteint. L’instructeur ne lit
     jamais les réponses une à une.
   L’historique (17-historique.js, JR_PRIVE) n’inscrit ni « a répondu » ni la réponse ; l’écriture en lot ne passe pas par
   le journal automatique. Limites (expliquées dans la page) : la base garde l’heure d’écriture de chaque document
   (visible dans la console Firebase par le propriétaire du projet, qui peut aussi changer les règles) ; dans une petite
   classe, un commentaire ou une réponse rare peut trahir son auteur ; suivre la page pendant que les réponses arrivent
   permet de les dater. Le seuil et le résumé publié après la fermeture réduisent ces risques sans les supprimer. */
const SO_MOD={module:'Fin de module',instructeur:'Instructeur',stage:'Stage',programme:'Fin de programme'};
const SO_ST={brouillon:['off','Brouillon'],ouvert:['ok','Ouvert'],ferme:['info','Fermé']};
const SO_TYPE={echelle:'Échelle de 1 à 5',choix:'Choix',texte:'Texte libre'};
const SO_ECH=['','Pas du tout d’accord','Plutôt en désaccord','Neutre','Plutôt d’accord','Tout à fait d’accord'];
const SO_SEUIL=5, SO_TXT=1000;
const soE=t=>({type:'echelle',t}), soC=(t,choix)=>({type:'choix',t,choix}), soT=t=>({type:'texte',t});
const SO_TPL={
  module:[soE('Les objectifs du module étaient clairs.'),soE('Les exercices pratiques m’ont bien préparé.'),soE('Le matériel et les équipements étaient adéquats.'),soC('Le rythme du module était…',['Trop lent','Correct','Trop rapide']),soT('Ce qu’il faudrait garder ou améliorer')],
  instructeur:[soE('L’instructeur explique clairement.'),soE('L’instructeur répond aux questions et se rend disponible.'),soE('L’instructeur fait respecter les règles de sécurité.'),soE('Ses rétroactions m’aident à progresser.'),soT('Un commentaire pour l’instructeur')],
  stage:[soE('Le milieu de stage m’a bien accueilli.'),soE('Mon superviseur m’a bien encadré.'),soE('J’ai pu mettre en pratique ce que j’ai appris.'),soC('Recommanderiez-vous ce milieu de stage ?',['Oui','Peut-être','Non']),soT('Un commentaire sur le stage')],
  programme:[soE('Je me sens prêt à travailler comme pompier.'),soE('La formation pratique m’a bien préparé.'),soE('La formation théorique m’a bien préparé.'),soE('Je recommanderais l’Académie.'),soC('Ma prochaine étape',['Un emploi','Des études','Je cherche encore','Autre']),soT('Ce que l’école devrait améliorer')]
};
const soTpl=m=>(SO_TPL[m]||SO_TPL.module).map((q,i)=>Object.assign({id:'q'+(i+1)},JSON.parse(JSON.stringify(q))));
const soL=()=>S.data.sondages||[];
const soRepOf=sid=>(S.data.soRep||[]).filter(r=>r.sondage===sid);
const soSeuil=s=>Math.max(1,+s.seuil||SO_SEUIL);
const soCan=()=>isAdmin()&&S.conn==='shared'&&!S.archive;
const soCible=s=>[s.classe||gName(s.groupe),s.mod?'M'+s.mod:'',s.ensNom||(s.ens?tName(s.ens):'')].filter(Boolean).join(' · ');
/* Un identifiant au hasard, sans l’heure (foId, lui, commence par l’heure) */
const soRid=()=>{const a=new Uint8Array(15);(window.crypto||{getRandomValues:x=>{for(let i=0;i<x.length;i++)x[i]=Math.floor(Math.random()*256);return x;}}).getRandomValues(a);return [...a].map(b=>b.toString(36).padStart(2,'0')).join('').slice(0,24);};

/* ---------- Lectures ---------- */
let soFor=null, soU=[];
function soSub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  const a=locked()?myAcct():null, g=(foMe()||{}).groupe||S.group||'';
  const who=a?(a.role==='student'&&S.student&&g?'el:'+S.student+':'+g:a.role==='teacher'&&a.ref?'en:'+a.ref:''):S.canAdmin!==false?'admin':'';
  if(who===soFor) return;
  for(const u of soU){try{u();}catch(e){}}soU=[];soFor=who;
  const D=LIVE();D.sondages=[];D.soRep=[];D.soRes=[];D.soFait=[];
  if(!who) return;
  const put=(k,q)=>soU.push(q.onSnapshot(x=>{if(soFor!==who)return;LIVE()[k]=x.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{if(soFor===who){LIVE()[k]=[];schedule();}}));
  try{
    if(who==='admin'){put('sondages',col('sondages'));put('soRep',col('sondages-reponses'));put('soRes',col('sondages-resultats'));}
    else if(who.startsWith('en:')) put('soRes',col('sondages-resultats').where('ens','==',who.slice(3)));
    else{const [,sid,gr]=who.split(':');put('sondages',col('sondages').where('groupe','==',gr).where('statut','==','ouvert'));put('soFait',col('sondages-repondu').where('eleve','==',sid));}
  }catch(e){}
}

/* ---------- Le résumé des réponses (jamais une réponse seule) ---------- */
function soAgg(s){
  const R=soRepOf(s.id), n=R.length;
  const Q=(s.questions||[]).map(q=>{
    const v=R.map(r=>(r.r||{})[q.id]).filter(x=>x!=null&&x!=='');
    if(q.type==='echelle'){const N=v.map(Number).filter(x=>x>=1&&x<=5);return {id:q.id,t:q.t,type:'echelle',n:N.length,moy:N.length?Math.round(N.reduce((a,b)=>a+b,0)/N.length*10)/10:null,dist:[1,2,3,4,5].map(k=>({c:String(k),n:N.filter(x=>x===k).length}))};}
    if(q.type==='choix'){const C=(q.choix||[]).slice();for(const x of v) if(!C.includes(String(x)))C.push(String(x));return {id:q.id,t:q.t,type:'choix',n:v.length,dist:C.map(c=>({c,n:v.filter(x=>String(x)===c).length}))};}
    return {id:q.id,t:q.t,type:'texte',n:v.length,comm:v.map(x=>String(x).trim()).filter(Boolean).sort(collator.compare)};
  });
  return {sondage:s.id,titre:s.titre||'',modele:s.modele||'',groupe:s.groupe||'',classe:s.classe||gName(s.groupe),mod:+s.mod||0,ens:s.ens||'',ensNom:s.ensNom||'',n,inscrits:+s.inscrits||0,seuil:soSeuil(s),questions:Q};
}
const soTaux=a=>a.inscrits?Math.round(a.n/a.inscrits*100):null;
function soResHTML(a){
  const taux=soTaux(a);
  const head=`<p class="so-taux" id="so-taux"><b>${pl(a.n,'réponse','réponses')}</b>${a.inscrits?` sur ${pl(a.inscrits,'élève','élèves')} · taux de réponse <b>${taux} %</b>`:''}</p>`;
  if(a.n<a.seuil) return head+`<p class="notice so-masque" id="so-masque">Résultats masqués pour protéger l’anonymat : il faut au moins ${pl(a.seuil,'réponse','réponses')} (il y en a ${a.n}).</p>`;
  const bar=(L,tot)=>{const max=Math.max(1,...L.map(x=>x.n));return `<ul class="dp-bars so-bars">${L.map(x=>`<li><span class="dp-bl">${esc(x.c)}</span><span class="dp-bb" aria-hidden="true"><i style="width:${Math.round(x.n/max*100)}%"></i></span><b class="dp-bn">${x.n}<small class="muted"> · ${tot?Math.round(x.n/tot*100):0} %</small></b></li>`).join('')}</ul>`;};
  return head+`<ol class="so-res">${a.questions.map(q=>`<li class="so-q" data-q="${esc(q.id)}"><h3 class="so-qt">${esc(q.t)}</h3>
    ${q.type==='echelle'?`<p class="so-moy"><b>${q.moy==null?'—':String(q.moy).replace('.',',')}</b> / 5 <small class="muted">· moyenne de ${pl(q.n,'réponse','réponses')}</small></p>${bar(q.dist.map(x=>({c:x.c+' · '+SO_ECH[+x.c],n:x.n})),q.n)}`
      :q.type==='choix'?bar(q.dist,q.n)
      :q.comm&&q.comm.length?`<ul class="so-comm">${q.comm.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:'<p class="help">Aucun commentaire.</p>'}</li>`).join('')}</ol>`;
}
function soCSV(s){
  const a=soAgg(s);if(a.n<a.seuil){toast('Pas assez de réponses : les résultats restent masqués.','bad');return;}
  const lines=[['Sondage',s.titre||''],['Cible',soCible(s)],['Réponses',a.n],['Élèves',a.inscrits||''],['Taux de réponse',soTaux(a)==null?'':soTaux(a)+' %'],[],['Question','Type','Réponses','Moyenne','Réponse','Nombre']];
  for(const q of a.questions){
    if(q.type==='texte'){lines.push([q.t,'Texte libre',q.n,'','','']);for(const c of q.comm||[])lines.push(['','','','',c,'']);continue;}
    lines.push([q.t,SO_TYPE[q.type],q.n,q.moy==null?'':String(q.moy).replace('.',','),'','']);
    for(const x of q.dist) lines.push(['','','','',q.type==='echelle'?x.c+' · '+SO_ECH[+x.c]:x.c,x.n]);
  }
  return saveFile(`sondage-${prSlug(s.titre||'resultats')}-${todayISO()}.csv`,new Blob([csvText(lines)],{type:'text/csv'}));
}
/* Le même texte quel que soit l’ordre des clés (la base les rend triées) */
const soStable=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((m,x)=>{m[x]=v[x];return m;},{}):v);
/* Publier le résumé pour l’instructeur : sondage fermé, partage permis, seuil atteint ; sinon on retire le résumé */
async function soPublish(){
  if(!soCan()||S.busy) return;
  const R=S.data.soRes||[], fns=[], want=new Map();
  for(const s of soL()){const a=soAgg(s);if(s.partage===true&&s.statut==='ferme'&&s.ens&&a.n>=a.seuil)want.set(s.id,s.exemple?Object.assign(a,{exemple:true}):a);}
  for(const [id,a] of want){const o=R.find(x=>x.id===id), old=o?Object.assign({},o):null;if(old){delete old.id;delete old.maj;}if(!old||soStable(old)!==soStable(a))fns.push(()=>col('sondages-resultats').doc(id).set(Object.assign({},a,{maj:new Date().toISOString()})));}
  for(const o of R) if(!want.has(o.id)) fns.push(()=>col('sondages-resultats').doc(o.id).delete());
  for(const f of fns){try{await f();}catch(e){}}
}

/* ---------- La page : l’administration (liste, fiche d’un sondage), l’instructeur (ses résultats partagés) ---------- */
function soPage(){
  if(S.role==='teacher') return soEnsPage();
  if(soCan()&&!S._soAuto&&S.data.sondages&&S.data.soRes){S._soAuto=true;setTimeout(soPublish,0);}
  const s=S.pg.so?byId(soL(),S.pg.so):null;
  if(s) return soDetail(s);
  const L=soL().slice().sort((a,b)=>(a.statut==='ouvert'?0:a.statut==='brouillon'?1:2)-(b.statut==='ouvert'?0:b.statut==='brouillon'?1:2)||String(b.maj||'').localeCompare(String(a.maj||'')));
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${L.filter(x=>x.statut==='ouvert').length}</b>ouverts</span><span><b>${L.length}</b>${L.length>1?'sondages':'sondage'}</span></p><span class="grow"></span>${soCan()?`<button class="btn primary" type="button" id="so-new" data-so="new">${icon('plus')}Nouveau sondage</button>`:''}</div>`;
  if(!L.length) return tb+emptyBox('Aucun sondage','Créez un sondage (fin de module, instructeur, stage ou fin de programme), visez une classe, puis ouvrez-le : chaque élève y répond une fois, depuis son espace, de façon anonyme.')+soAnonHTML();
  const rows=L.map(x=>{const st=SO_ST[x.statut]||SO_ST.brouillon, n=soRepOf(x.id).length, ins=+x.inscrits||studentsOf(x.groupe).length;
    return xRow('xm-so',`data-so="open" data-id="${esc(x.id)}"`,`<div class="xm-t"><b>${esc(x.titre||'Sondage')}</b><small>${esc(SO_MOD[x.modele]||'')}</small></div><span class="xm-m">${esc(soCible(x))}</span>
      <span><span class="chip ${st[0]}">${st[1]}</span>${x.partage?' <span class="chip off" title="L’instructeur voit les résultats, une fois le sondage fermé">Partagé</span>':''}</span>
      <span class="xm-m">${x.statut==='brouillon'?'—':`${n} / ${ins}${ins?` <small class="muted">(${Math.round(n/ins*100)} %)</small>`:''}`}</span>`,'Sondage '+(x.titre||''));}).join('');
  return tb+`<section class="panel" id="so-list"><h2>Sondages</h2>${xList('xm-so',[['Sondage'],['Cible'],['Statut'],['Réponses']],rows)}</section>`+soAnonHTML();
}
const soAnonHTML=()=>`<details class="panel u-mt14" id="so-anon"><summary>Comment l’anonymat est protégé, et ses limites</summary><ul class="so-ul">
  <li>Quand l’élève répond, deux documents séparés s’écrivent ensemble : « a répondu » (qui, sans le contenu) et la réponse (le contenu, sans le nom, avec un identifiant tiré au hasard et la date seule, sans l’heure).</li>
  <li>Les règles de la base refusent à l’administration la lecture des « a répondu » : elle voit combien d’élèves ont répondu, pas lesquels. Chaque élève ne peut répondre qu’une fois.</li>
  <li>L’historique n’inscrit ni la réponse ni le fait d’avoir répondu.</li>
  <li>Les résultats restent masqués sous le seuil (5 réponses par défaut). L’instructeur ne voit qu’un résumé, et seulement si l’administration le permet, une fois le sondage fermé.</li>
  <li>Limites : la base garde l’heure d’écriture de chaque document ; le propriétaire du projet Firebase la voit dans la console et peut changer les règles. Dans une petite classe, un commentaire ou une réponse rare peut trahir son auteur. Regarder les résultats au fur et à mesure (ou comparer avant et après une réponse) permet de deviner qui vient de répondre : attendez la fermeture.</li></ul></details>`;
function soDetail(s){
  const st=SO_ST[s.statut]||SO_ST.brouillon, can=soCan(), a=soAgg(s), Q=s.questions||[];
  const tb=`<div class="toolbar"><button class="btn ghost" type="button" id="so-back" data-so="back">${icon('left')}Tous les sondages</button><span class="grow"></span>
    ${a.n>=a.seuil?`<button class="btn" type="button" id="so-csv" data-so="csv" data-id="${esc(s.id)}">${icon('down')}Exporter (CSV)</button>`:''}
    ${can&&s.statut!=='ouvert'&&!a.n?`<button class="btn" type="button" id="so-edit" data-so="edit" data-id="${esc(s.id)}">${icon('pen')}Modifier</button>`:''}
    ${can&&s.statut!=='ouvert'?`<button class="btn primary" type="button" id="so-ouvrir" data-so="ouvrir" data-id="${esc(s.id)}"${dis()}>${s.statut==='ferme'?'Rouvrir':'Ouvrir le sondage'}</button>`:''}
    ${can&&s.statut==='ouvert'?`<button class="btn primary" type="button" id="so-fermer" data-so="fermer" data-id="${esc(s.id)}"${dis()}>Fermer le sondage</button>`:''}</div>`;
  const info=`<section class="panel" id="so-detail"><h2>${esc(s.titre||'Sondage')} <span class="chip ${st[0]}">${st[1]}</span></h2>
    <p class="muted u-m0">${esc(SO_MOD[s.modele]||'')} · ${esc(soCible(s))}${s.ouvertLe?' · ouvert le '+esc(shortDate(parse(dpJour(s.ouvertLe)))):''}${s.fermeLe&&s.statut==='ferme'?' · fermé le '+esc(shortDate(parse(dpJour(s.fermeLe)))):''}</p>
    <p class="help">Seuil d’affichage : ${pl(a.seuil,'réponse','réponses')}. ${s.ens?(s.partage?`${esc(s.ensNom||tName(s.ens))} voit le résumé des résultats une fois le sondage fermé (et le seuil atteint).`:`${esc(s.ensNom||tName(s.ens))} ne voit pas les résultats.`):''}</p>
    ${s.statut==='brouillon'?`<h3 class="sb-h3">Questions</h3><ol class="so-qlist">${Q.map(q=>`<li>${esc(q.t)} <small class="muted">· ${esc(SO_TYPE[q.type]||'')}${q.type==='choix'?' : '+esc((q.choix||[]).join(', ')):''}</small></li>`).join('')}</ol>`:''}
    ${can?`<div class="row u-mt8">${s.ens?`<button class="btn sm" type="button" id="so-partage" data-so="partage" data-id="${esc(s.id)}"${dis()}>${s.partage?'Ne plus partager avec l’instructeur':'Partager le résumé avec l’instructeur'}</button>`:''}${S.dr==null&&S.pg.soDel===s.id?`<button class="btn danger sm" type="button" id="so-del-yes" data-so="del-yes" data-id="${esc(s.id)}"${dis()}>Supprimer le sondage et ses réponses</button><button class="btn ghost sm" type="button" data-so="del-no">Annuler</button>`:`<button class="btn ghost sm" type="button" id="so-del" data-so="del" data-id="${esc(s.id)}">Supprimer</button>`}</div>`:''}</section>`;
  return tb+info+(s.statut==='brouillon'?'':`<section class="panel u-mt14" id="so-resultats"><h2>Résultats</h2>${soResHTML(a)}</section>`);
}
function soEnsPage(){
  const L=(S.data.soRes||[]).slice().sort((a,b)=>String(b.maj||'').localeCompare(String(a.maj||'')));
  if(!L.length) return emptyBox('Aucun résultat partagé','Quand l’administration partage avec vous le résumé d’un sondage qui vous concerne, il paraît ici une fois le sondage fermé. Les réponses restent anonymes : vous ne voyez jamais une réponse seule.');
  return `<div class="so-ens" id="so-ens">${L.map(a=>`<section class="panel u-mt14" id="so-r-${esc(a.sondage||a.id)}"><h2>${esc(a.titre||'Sondage')}</h2><p class="muted u-m0">${esc([SO_MOD[a.modele]||'',a.classe,a.mod?'M'+a.mod:''].filter(Boolean).join(' · '))}</p>${soResHTML(a)}</section>`).join('')}</div>`;
}

/* ---------- Le formulaire (nouveau sondage, ou Modifier tant qu’il n’y a aucune réponse) ---------- */
function soDrawer(d){
  const s=d.id?byId(soL(),d.id):null;if(d.id&&!s) return goneHTML('Sondage');
  if(!d.f){const v=s||{};d.f={titre:v.titre||'',modele:v.modele||'module',groupe:v.groupe||S.group||'',mod:+v.mod||0,ens:v.ens||'',seuil:soSeuil(v),partage:v.partage===true};d.qs=s?JSON.parse(JSON.stringify(s.questions||[])):soTpl(d.f.modele);}
  const f=d.f;
  const qrow=(q,i)=>`<li class="so-qe" data-i="${i}"><div class="so-qh"><b>Question ${i+1}</b><select id="so-qt-${i}" aria-label="Type de la question ${i+1}">${Object.entries(SO_TYPE).map(([k,l])=>`<option value="${k}"${q.type===k?' selected':''}>${l}</option>`).join('')}</select><button class="btn sm ghost" type="button" data-so="q-del" data-i="${i}" aria-label="Retirer la question ${i+1}">Retirer</button></div>
    <input id="so-qx-${i}" data-f="1" maxlength="200" value="${esc(q.t||'')}" aria-label="Texte de la question ${i+1}" autocomplete="off">
    ${q.type==='choix'?`<input id="so-qc-${i}" data-f="1" maxlength="300" value="${esc((q.choix||[]).join(', '))}" aria-label="Choix de la question ${i+1}, séparés par des virgules" placeholder="Choix séparés par des virgules" autocomplete="off">`:''}</li>`;
  return dTop('Sondage',s?'Modifier le sondage':'Nouveau sondage','Anonyme : l’élève répond une fois, depuis son espace')+`<form class="dr-body" data-form="so" novalidate>
    <div class="grid2"><label class="field"><span>Titre</span><input id="so-ti" maxlength="120" value="${esc(f.titre)}" placeholder="Ex. Fin du module 8" autocomplete="off"></label>
      <label class="field"><span>Modèle</span><select id="so-mod">${Object.entries(SO_MOD).map(([k,l])=>`<option value="${k}"${f.modele===k?' selected':''}>${l}</option>`).join('')}</select></label></div>
    <div class="grid3"><label class="field"><span>Classe</span><select id="so-g">${groups().map(g=>`<option value="${esc(g.id)}"${g.id===f.groupe?' selected':''}>${esc(g.nom)}</option>`).join('')}</select></label>
      <label class="field"><span>Module</span><select id="so-m"><option value="0">Aucun</option>${comps().map(c=>`<option value="${+c.code}"${+c.code===f.mod?' selected':''}>M${+c.code} · ${esc(c.nom)}</option>`).join('')}</select></label>
      <label class="field"><span>Instructeur</span><select id="so-ens"><option value="">Aucun</option>${teachers().map(t=>`<option value="${esc(t.id)}"${t.id===f.ens?' selected':''}>${esc(t.nom)}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="field"><span>Seuil d’affichage (réponses)</span><input type="number" id="so-seuil" min="1" max="50" step="1" value="${esc(String(f.seuil))}"></label>
      <label class="ck so-ck"><input type="checkbox" id="so-part"${f.partage?' checked':''}> <span>L’instructeur voit le résumé des résultats (une fois fermé et le seuil atteint)</span></label></div>
    <p class="help">Changer de modèle remplace les questions par celles du modèle.</p>
    <ol class="so-qed" id="so-qed">${d.qs.map(qrow).join('')}</ol>
    <div class="row"><button class="btn sm" type="button" id="so-q-add" data-so="q-add">${icon('plus')}Ajouter une question</button></div>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="so-save"${dis()}>Enregistrer</button></div></form>`;
}
/* Garder ce qui est tapé avant de redessiner la fenêtre */
function soGrab(d){
  const g=id=>{const x=$('#'+id);return x?x.value:null;};
  if(g('so-ti')==null) return;
  Object.assign(d.f,{titre:g('so-ti'),groupe:g('so-g')||'',mod:+g('so-m')||0,ens:g('so-ens')||'',seuil:+g('so-seuil')||SO_SEUIL,partage:!!($('#so-part')||{}).checked});
  d.qs.forEach((q,i)=>{const t=g('so-qt-'+i), x=g('so-qx-'+i), c=g('so-qc-'+i);if(t)q.type=t;if(x!=null)q.t=x;if(c!=null)q.choix=c.split(',').map(z=>z.trim()).filter(Boolean);if(q.type==='choix'&&!q.choix)q.choix=[];});
}
async function soSave(){
  const d=S.dr;if(!d||d.mode!=='so'||S.busy||!soCan()) return;
  soGrab(d);const f=d.f, err=m=>{d.err=m;renderDrawer();};
  if(!f.titre.trim()) return err('Indiquez le titre du sondage.');
  if(!f.groupe) return err('Choisissez la classe.');
  const qs=d.qs.map((q,i)=>({id:'q'+(i+1),type:SO_TYPE[q.type]?q.type:'echelle',t:String(q.t||'').trim().slice(0,200),...(q.type==='choix'?{choix:(q.choix||[]).slice(0,10)}:{})}));
  if(!qs.length) return err('Ajoutez au moins une question.');
  if(qs.some(q=>!q.t)) return err('Chaque question a besoin d’un texte.');
  if(qs.some(q=>q.type==='choix'&&q.choix.length<2)) return err('Une question à choix demande au moins deux choix, séparés par des virgules.');
  const s=d.id?byId(soL(),d.id):null;if(s&&soRepOf(s.id).length) return err('Ce sondage a déjà des réponses : ses questions ne changent plus.');
  const now=new Date().toISOString(), id=d.id||foId('so');
  const data={titre:f.titre.trim().slice(0,120),modele:SO_MOD[f.modele]?f.modele:'module',groupe:f.groupe,classe:gName(f.groupe),mod:+f.mod||0,ens:f.ens,ensNom:f.ens?tName(f.ens):'',questions:qs,seuil:Math.min(50,Math.max(1,Math.round(+f.seuil)||SO_SEUIL)),partage:!!f.partage,statut:s?s.statut:'brouillon',maj:now,par:whoAmI()||''};
  if(!s) data.cree=now;
  d.err='';
  if(await write(()=>s?col('sondages').doc(id).update(data):col('sondages').doc(id).set(data),s?'Sondage enregistré':'Sondage créé : ouvrez-le quand il est prêt')){logEv('formation',`${s?'a modifié':'a créé'} le sondage « ${data.titre} »`);S.dr=null;S.pg.so=id;}
  render();
}
async function soStatut(id,st){
  const s=byId(soL(),id);if(!s||S.busy||!soCan()) return;
  const now=new Date().toISOString(), p=st==='ouvert'?{statut:'ouvert',ouvertLe:now,inscrits:studentsOf(s.groupe).length,maj:now}:{statut:'ferme',fermeLe:now,maj:now};
  if(await write(()=>col('sondages').doc(id).update(p),st==='ouvert'?'Sondage ouvert : les élèves de la classe le voient dans leur espace':'Sondage fermé')){logEv('formation',`${st==='ouvert'?'a ouvert':'a fermé'} le sondage « ${s.titre||''} »`);setTimeout(soPublish,50);}
  render();
}
async function soPartage(id){
  const s=byId(soL(),id);if(!s||S.busy||!soCan()) return;
  if(await write(()=>col('sondages').doc(id).update({partage:!s.partage,maj:new Date().toISOString()}),s.partage?'Résumé retiré de la vue de l’instructeur':'L’instructeur verra le résumé une fois le sondage fermé')) setTimeout(soPublish,50);
  render();
}
async function soDel(id){
  const s=byId(soL(),id);if(!s||S.busy||!soCan()) return;
  /* les « a répondu » se suppriment par leur nom (sondage_élève) : l’administration ne peut pas les lire */
  const els=new Set(studentsOf(s.groupe).map(e=>e.id));
  const fns=[()=>col('sondages').doc(id).delete(),()=>col('sondages-resultats').doc(id).delete()].concat(soRepOf(id).map(r=>()=>col('sondages-reponses').doc(r.id).delete()),[...els].map(e=>()=>col('sondages-repondu').doc(id+'_'+e).delete()));
  if(s.exemple){try{const q=await col('sondages-repondu').where('exemple','==',true).get();for(const x of q.docs) if(String(x.id).startsWith(id+'_')&&!els.has(x.id.slice(id.length+1)))fns.push(()=>col('sondages-repondu').doc(x.id).delete());}catch(e){}}
  S.pg.so='';S.pg.soDel='';
  if(await runAll(fns,'Sondage supprimé')) logEv('formation',`a supprimé le sondage « ${s.titre||''} »`);
}

/* ---------- L’espace élève : les sondages ouverts de sa classe ---------- */
const SO_EE_CSS=`
.x-so .liste{margin-top:8px}
.x-so-q{border:0;margin:0;padding:0;min-width:0}
.x-so-q legend{font-weight:600;padding:0;margin-bottom:6px}
.x-ech{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.x-ech label{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:52px;padding:6px 2px;border:1px solid var(--line-strong);border-radius:10px;font-weight:700;cursor:pointer;text-align:center}
.x-ech label small{font-weight:400;font-size:.7rem;color:var(--muted);line-height:1.1}
.x-ech label:has(input:checked){border-color:var(--rouge);background:#FDF1F0}
.x-ech input{position:absolute;opacity:0;width:1px;height:1px}
.x-ech label:focus-within{outline:2px solid var(--rouge);outline-offset:2px}
@media (max-width:520px){.x-ech label small{display:none}}`;
function soEEDonnees(sid){
  const fait=new Set((S.data.soFait||[]).filter(x=>x.eleve===sid).map(x=>x.sondage)), g=(byId(S.data.eleves,sid)||{}).groupe||(foMe()||{}).groupe||S.group;
  return soL().filter(s=>s.statut==='ouvert'&&s.groupe===g).map(s=>({id:s.id,titre:s.titre||'',modele:SO_MOD[s.modele]||'',cible:[s.mod?'M'+s.mod:'',s.ensNom||''].filter(Boolean).join(' · '),q:(s.questions||[]).map(q=>({id:q.id,type:q.type,t:q.t,choix:q.choix||[]})),fait:fait.has(s.id)}));
}
const soEE=X=>(X.D().ext||{}).so||[];
function soEEAccueil(X){
  const L=soEE(X), esc_=X.esc;if(!L.length) return '';
  const af=L.filter(s=>!s.fait).length;
  return `<section class="carte s6 x-so" id="ee-sondages"><div class="ent"><h2>Sondages</h2><small>${af?pl(af,'à remplir','à remplir'):'merci !'}</small></div>
    <ul class="liste">${L.map(s=>`<li>${s.fait?`<div class="ligne"><span class="code neutre">${X.ic('ok')}</span><span><span class="t">${esc_(s.titre)}</span><span class="s">${esc_([s.modele,s.cible].filter(Boolean).join(' · '))}</span></span><span class="puce ok">Répondu</span></div>`
      :`<button type="button" class="ligne" data-x="so-ouvrir" data-xv="${esc_(s.id)}"><span class="code neutre">${X.ic('stylo')}</span><span><span class="t">${esc_(s.titre)}</span><span class="s">${esc_([s.modele,s.cible].filter(Boolean).join(' · '))}</span></span><span class="puce warn">À remplir</span></button>`}</li>`).join('')}</ul>
    <p class="aide">Vos réponses sont anonymes : l’école sait que vous avez répondu, pas ce que vous avez répondu.</p></section>`;
}
let soEEEtat={id:'',r:{},err:'',ok:false};
function soEEForm(X,cible){
  const s=soEE(X).find(z=>z.id===soEEEtat.id), esc_=X.esc;
  if(soEEEtat.ok){X.ouvrirFeuille(X.haut('Merci !',esc_(s?s.titre:'Sondage'))+`<p class="confirm" id="so-envoye" tabindex="-1">${X.ic('ok')}Votre réponse anonyme est envoyée.</p><p class="aide">Elle est enregistrée sans votre nom. Vous ne pouvez répondre qu’une fois.</p><div class="actions"><button type="button" class="btn primaire" data-fermer>Fermer</button></div>`,'#so-envoye');return;}
  if(!s){X.fermerFeuille();return;}
  if(s.fait){X.ouvrirFeuille(X.haut(esc_(s.titre),'Déjà répondu')+'<p class="aide">Vous avez déjà répondu à ce sondage. Merci !</p><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>');return;}
  const R=soEEEtat.r;
  const champ=(q,i)=>q.type==='echelle'?`<fieldset class="x-so-q"><legend>${i+1}. ${esc_(q.t)}</legend><div class="x-ech" role="radiogroup">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="so-${esc_(q.id)}" value="${n}"${+R[q.id]===n?' checked':''}><span>${n}</span><small>${esc_(SO_ECH[n])}</small></label>`).join('')}</div></fieldset>`
    :q.type==='choix'?`<fieldset class="x-so-q"><legend>${i+1}. ${esc_(q.t)}</legend><div class="x-seg">${q.choix.map(c=>`<label><input type="radio" name="so-${esc_(q.id)}" value="${esc_(c)}"${R[q.id]===c?' checked':''}>${esc_(c)}</label>`).join('')}</div></fieldset>`
    :`<div><label class="lbl-champ" for="so-${esc_(q.id)}">${i+1}. ${esc_(q.t)} <small class="x-compte">(facultatif)</small></label><textarea id="so-${esc_(q.id)}" class="x-zone" maxlength="${SO_TXT}" rows="3">${esc_(R[q.id]||'')}</textarea></div>`;
  X.ouvrirFeuille(X.haut(esc_(s.titre),esc_([s.modele,s.cible].filter(Boolean).join(' · ')))
    +`<p class="aide mt0">Anonyme : votre nom n’est pas enregistré avec vos réponses. Évitez d’écrire des détails qui vous identifient.</p>
    <form class="x-form" id="f-so" novalidate>${s.q.map(champ).join('')}
      ${soEEEtat.err?`<p class="erreur" id="so-err" role="alert">${esc_(soEEEtat.err)}</p>`:''}
      <div class="actions"><button type="submit" class="btn primaire" id="so-envoyer">Envoyer mes réponses</button><button type="button" class="btn" data-fermer>Annuler</button></div></form>`,cible||'#f-so input,#f-so textarea');
  const f=X.$('#feuille'), garde=()=>{for(const q of s.q){if(q.type==='texte'){const t=f.querySelector('#so-'+CSS.escape(q.id));if(t)R[q.id]=t.value;}else{const c=f.querySelector(`input[name="so-${CSS.escape(q.id)}"]:checked`);if(c)R[q.id]=q.type==='echelle'?+c.value:c.value;}}};
  f.querySelector('#f-so').addEventListener('change',garde);f.querySelector('#f-so').addEventListener('input',garde);
  f.querySelector('#f-so').addEventListener('submit',e=>{e.preventDefault();garde();soEEEnvoyer(X,s);});
}
async function soEEEnvoyer(X,s){
  const R=soEEEtat.r, manque=s.q.filter(q=>q.type!=='texte'&&(R[q.id]==null||R[q.id]===''));
  soEEEtat.err=manque.length?`Répondez à ${manque.length>1?'toutes les questions à choix (il en manque '+manque.length+')':'la question '+(s.q.indexOf(manque[0])+1)}.`:'';
  if(soEEEtat.err){soEEForm(X,'#so-err');return;}
  if(!X.peutAgir()){X.pasIci();return;}
  if(S.busy||S.offline){if(S.offline)toast('Pas de connexion : réessayez dans un instant.','bad');return;}
  const sid=X.D().eleve.id, jour=todayISO(), r={};
  for(const q of s.q){const v=R[q.id];if(v==null||v==='')continue;r[q.id]=q.type==='echelle'?Math.max(1,Math.min(5,Math.round(+v))):String(v).trim().slice(0,SO_TXT);if(r[q.id]==='')delete r[q.id];}
  /* deux documents, un seul lot : « a répondu » (qui) et la réponse (quoi), sans lien entre eux */
  const L=[['sondages-repondu/'+s.id+'_'+sid,{sondage:s.id,eleve:sid,jour}],['sondages-reponses/'+soRid(),{sondage:s.id,jour,r}]];
  S.busy=true;
  const ok=await write(async()=>{if(typeof DB.batchSet==='function') await DB.batchSet(L);else{const B=DB.raw||DB;for(const [p,d] of L) await B.doc(p).set(d);}},'Merci : votre réponse anonyme est envoyée');
  S.busy=false;
  if(ok){LIVE().soFait=(S.data.soFait||[]).concat([{id:s.id+'_'+sid,sondage:s.id,eleve:sid}]);soEEEtat={id:s.id,r:{},err:'',ok:true};soEEForm(X);schedule();}
}
EE_EXT.push({k:'so',css:SO_EE_CSS,donnees:soEEDonnees,accueil:soEEAccueil,reset(){soEEEtat={id:'',r:{},err:'',ok:false};},
  clic(X,d){
    if(d.x==='so-ouvrir'){soEEEtat={id:d.xv,r:{},err:'',ok:false};soEEForm(X);return true;}
    return false;
  }});

/* ---------- Événements ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-so]');if(!b||b.disabled) return;
  const k=b.dataset.so, id=b.dataset.id, d=S.dr;
  switch(k){
    case 'new':empOpen({mode:'so',id:''});break;
    case 'edit':empOpen({mode:'so',id});break;
    case 'open':S.pg.so=id;S.pg.soDel='';render();window.scrollTo({top:0});break;
    case 'back':S.pg.so='';S.pg.soDel='';render();break;
    case 'ouvrir':await soStatut(id,'ouvert');break;
    case 'fermer':await soStatut(id,'ferme');break;
    case 'partage':await soPartage(id);break;
    case 'csv':{const s=byId(soL(),id);if(s)await soCSV(s);break;}
    case 'del':S.pg.soDel=id;render();break;
    case 'del-no':S.pg.soDel='';render();break;
    case 'del-yes':await soDel(id);break;
    case 'q-add':if(d&&d.mode==='so'){soGrab(d);d.qs.push({type:'echelle',t:''});renderDrawer();const i=$('#so-qx-'+(d.qs.length-1));if(i)i.focus();}break;
    case 'q-del':if(d&&d.mode==='so'){soGrab(d);d.qs.splice(+b.dataset.i,1);renderDrawer();}break;
  }
});
document.addEventListener('submit',e=>{if(!e.target.dataset||e.target.dataset.form!=='so')return;e.preventDefault();if(!S.busy)soSave();});
document.addEventListener('change',e=>{
  const t=e.target, d=S.dr;if(!d||d.mode!=='so') return;
  if(t.id==='so-mod'){soGrab(d);d.f.modele=t.value;d.qs=soTpl(t.value);renderDrawer();}
  else if(/^so-qt-\d+$/.test(t.id)){soGrab(d);renderDrawer();}
});
