/* ---------- Coordonnées publiques, admission en ligne, consentement à la photo, portabilité ----------
   Une seule source pour l’école : config/ecole (nom, lieux [{ role, adresse }], tel, courriel, web, confidentialite,
   admission { ouverte, du, au, texte, frais, documents [{ k, nom, etr, rentree }] }). L’administration y écrit ; à chaque
   changement, sa page recopie ce qui est public dans config/public (pubFrom), que tout le monde lit, même avant la
   connexion (écran de connexion, page Confidentialité, demande d’admission).
   admissions/<uid> : le dossier d’un candidat (écrit par lui tant que le statut est brouillon, soumise ou incomplete) ;
   l’école y ajoute statut, messageEcole, dateTest, note, entrevue, rang, recus { <clé> : date }, eleve, traitee, par.
   consentements/<élève> : { photoOk, photoOkLe, par } ; sans consentement, la photo d’un élève ne paraît que dans
   son dossier administratif (avHTML, 22-comptes.js).
   « Exporter mon dossier » : tout ce que le site garde sur une personne, en JSON (droit à la portabilité, Loi 25). */

/* Les documents demandés par défaut (DEP 5322 de l’Académie). Les clés des six premiers sont celles du dossier d’un élève
   (eleves/<id>.docs, DOCS_ADM) : « reçu » passe à la fiche quand on la crée. etr : étudiants étrangers ; rentree : à la rentrée */
const AD_DOCS0=[{k:'naiss',nom:'Certificat de naissance (grand format)'},{k:'dip',nom:'Diplôme d’études secondaires, ou dernier bulletin, relevé de notes ou attestation de fréquentation'},
  {k:'cv',nom:'Curriculum vitæ'},{k:'permis',nom:'Permis de conduire valide (apprenti ou probatoire accepté)'},{k:'sante',nom:'Déclaration de bonne santé signée'},
  {k:'opto',nom:'Rapport d’optométriste de moins d’un an'},{k:'embarc',nom:'Carte de conducteur d’embarcation de plaisance (à la rentrée)',rentree:true},
  {k:'caq',nom:'Certificat d’acceptation du Québec (CAQ)',etr:true},{k:'etudes',nom:'Permis d’études',etr:true},
  {k:'compar',nom:'Évaluation comparative des études effectuées hors du Québec',etr:true},{k:'trad',nom:'Documents traduits en français',etr:true}];
const AD_ST={brouillon:['off','Brouillon'],soumise:['info','Soumise'],incomplete:['warn','Incomplète'],test:['info','Convoqué aux tests'],attente:['warn','Liste d’attente'],offre:['info','Offre de place'],acceptee:['ok','Acceptée'],refusee:['bad','Refusée'],desiste:['off','Désistement']};
const AD_PERMIS={oui:'Oui, permis valide',apprenti:'Permis d’apprenti ou probatoire',non:'Non'};
const adCfg=c=>{const a=(c||cfg()).admission||{};return {ouverte:a.ouverte===true,du:String(a.du||''),au:String(a.au||''),texte:String(a.texte||''),frais:String(a.frais||''),
  documents:Array.isArray(a.documents)&&a.documents.length?a.documents.filter(d=>d&&d.k&&d.nom):AD_DOCS0,
  /* liste d’attente (22-attente.js) : gardés tels quels */
  cohortes:Array.isArray(a.cohortes)?a.cohortes:[],ordre:a.ordre==='note'?'note':'date',delai:a.delai==null?5:+a.delai};};
/* Les lieux de l’école ; une école sans lieux garde son adresse seule */
const lieuxOf=c=>{c=c||{};const L=Array.isArray(c.lieux)?c.lieux.filter(l=>l&&String(l.adresse||'').trim()).map(l=>({role:String(l.role||'').trim(),adresse:String(l.adresse).trim()})):[];
  return L.length?L:(String(c.adresse||'').trim()?[{role:'',adresse:String(c.adresse).trim()}]:[]);};
const lieuxTxt=L=>L.map(l=>(l.role?l.role+' : ':'')+l.adresse).join(' · ');
/* Le document public : ce que l’écran de connexion montre */
function pubFrom(c){
  const r=confResp(c), a=adCfg(c);
  return {nom:c.nom||'',lieux:lieuxOf(c),telephone:c.tel||'',courriel:c.courriel||'',site:c.web||'',confidentialite:r,
    admission:{ouverte:a.ouverte,du:a.du,au:a.au,texte:a.texte,frais:a.frais,documents:a.documents.map(d=>Object.assign({k:d.k,nom:d.nom},d.etr?{etr:true}:{},d.rentree?{rentree:true}:{}))},
    /* le taux de placement, seulement si l’administration le publie (22-emploi.js) */
    ...(typeof dpPub==='function'?dpPub(c):{})};
}
let pubLu=false, pubEcrit='';
function pubSync(){
  if(!isAdmin()||!DB||S.conn!=='shared'||S.archive||!pubLu||!S.loaded.config||!S.data.config) return;
  const want=pubFrom(cfg()), k=JSON.stringify(want);
  if(k===JSON.stringify(S.data.pub||null)||k===pubEcrit) return;
  pubEcrit=k;
  Promise.resolve().then(()=>jrSys(()=>DB.doc('config/public').set(want))).catch(()=>{pubEcrit='';});
}

/* ---------- Lectures (une seule fois, selon le rôle) ---------- */
let adSubs=false, adConsFor=null;
function lo25Sub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  if(!adSubs){
    adSubs=true;
    if(S.canAdmin!==false){
      DB.doc('config/public').onSnapshot(s=>{S.data.pub=s.exists?s.data():null;pubLu=true;schedule();},()=>{pubLu=false;});
      col('admissions').onSnapshot(q=>{S.data.admissions=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{S.data.admissions=[];});
      col('incidents-confidentialite').onSnapshot(q=>{S.data.incidents=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{S.data.incidents=[];});
    }
  }
  /* les consentements : tout le personnel (les photos des listes) ; l’élève, le sien */
  const who=S.role==='student'?'el:'+(S.student||''):S.canWrite!==false||S.canAdmin!==false?'staff':'';
  if(who===adConsFor) return;
  adConsFor=who;
  if(who==='staff') col('consentements').onSnapshot(q=>{if(adConsFor!=='staff')return;const m={};for(const d of q.docs)m[d.id]=d.data();S.data.consent=m;schedule();},()=>{});
  else if(who.length>3) DB.doc('consentements/'+who.slice(3)).onSnapshot(s=>{if(adConsFor!==who)return;S.data.consent=Object.assign({},S.data.consent,{[who.slice(3)]:s.exists?s.data():{}});schedule();},()=>{});
}
const consentOf=id=>((S.data.consent||{})[id])||{};
/* Une photo d’élève sans consentement : seulement dans son dossier, pour l’administration (photo d’identité, « Modifier ») */
let _phE=null,_phC=null,_phS=new Set();
function photoCachee(url){
  if(!url) return false;
  const E=S.data.eleves, C=S.data.consent;
  if(_phE!==E||_phC!==C){_phE=E;_phC=C;_phS=new Set((E||[]).filter(e=>e.photo&&!consentOf(e.id).photoOk).map(e=>e.photo));}
  return _phS.has(url);
}
async function photoConsent(id,on,par){
  if(!id) return false;
  return write(()=>col('consentements').doc(id).set({photoOk:!!on,photoOkLe:new Date().toISOString(),par:par||'admin'}),on?'Consentement à la photo enregistré':'Consentement à la photo retiré');
}

/* ---------- Exporter le dossier d’une personne (portabilité) ---------- */
/* L’élève : ce qu’il peut lire lui-même. id : sa fiche, uid : son compte */
async function exportMine(){
  if(!DB) return false;
  const id=S.student, uid=S.me&&S.me.id, out={};
  const one=async(p)=>{try{const s=await DB.doc(p).get();if(s.exists)out[p]=s.data();}catch(e){}};
  const many=async(c,f)=>{try{const q=await col(c).where(f,'==',id).get();for(const d of q.docs)out[c+'/'+d.id]=d.data();}catch(e){}};
  await Promise.all([one('comptes/'+uid),one('profils/'+uid),one('demandes/'+uid),one('admissions/'+uid),one('presences-eleves/'+id),one('certificats/'+id),one('dossiers-enpq/'+id),one('consentements/'+id),
    many('resultats-eleves','eleve'),many('evaluations','eleve'),many('ex-tentatives','eleve'),one('diplomes/'+id),many('sondages-repondu','eleve')].concat(opt('compta')?[many('compta','eleve')]:[],opt('stock')?[many('stock','aId')]:[]));
  return exportSave(id,out,'mon-dossier');
}
/* L’administration : toutes les collections, chaque document qui touche l’élève (ou la partie qui le concerne) */
async function exportEleve(id){
  if(!DB||!isAdmin()||S.busy) return false;
  const e=byId(S.data.eleves,id);if(!e) return false;
  const uids=new Set((S.data.comptes||[]).filter(a=>a.ref===id).map(a=>a.id));
  for(const a of S.data.admissions||[]) if(a.eleve===id) uids.add(a.id);
  const out={}, mine=(k,v)=>k===id||uids.has(k)||k.startsWith(id+'__')||k.startsWith(id+'_');
  S.busy=true;render();
  try{
    await Promise.all(SG_COLS.filter(([k,,o])=>k!=='config'&&k!=='archives'&&k!=='archives-parts'&&(!o||opt(o))).map(async([k])=>{
      let q;try{q=await col(k).get();}catch(x){return;}
      for(const d of q.docs){
        const v=d.data()||{};
        if(mine(d.id)||v.eleve===id||v.aId===id||v.ref===id||(v.eleves&&Array.isArray(v.eleves)&&v.eleves.includes(id))){out[k+'/'+d.id]=v;continue;}
        /* une feuille de présences ou les résultats d’un examen : seulement la ligne de l’élève */
        const part={};
        if(v.statuts&&v.statuts[id]!=null) part.statut=v.statuts[id];
        if(v[id]!=null&&typeof v[id]!=='function') part.v=v[id];
        if(v.pct&&v.pct[id]!=null) part.pct=v.pct[id];
        if(v.reprises&&v.reprises[id]) part.reprise=v.reprises[id];
        if(Object.keys(part).length) out[k+'/'+d.id]=Object.assign({date:v.date||''},part);
      }
    }));
  }finally{S.busy=false;render();}
  return exportSave(id,out,'dossier-'+prSlug(e.nom));
}
async function exportSave(id,docs,nom){
  const e=byId(S.data.eleves,id)||foMe()||{}, c=cfg();
  const b={version:1,site:'PompierNote',type:'dossier personnel (Loi 25, droit à la portabilité)',date:new Date().toISOString(),ecole:c.nom||'',personne:{id,nom:e.nom||''},par:whoAmI(),documents:docs};
  return saveFile(`pompiernote-${nom}-${todayISO()}.json`,new Blob([JSON.stringify(b,null,1)],{type:'application/json'}));
}

/* ---------- Paramètres : lieux (section École) et admission (section Élèves) ---------- */
function adLieuxHTML(can){
  const L=lieuxOf(cfg()).concat([{role:'',adresse:''},{role:'',adresse:''}]).slice(0,Math.max(3,lieuxOf(cfg()).length+1)), off=can?'':' disabled';
  return `<form data-form="ad-lieux" class="ps-form u-mt12" novalidate><section class="panel ps-card ps-wide" id="ad-lieux"><h3>Lieux de l’école</h3>
    <p class="help">Chaque lieu avec son rôle (siège social, caserne-école…). Ils paraissent sur l’écran de connexion, dans l’espace élève et sur les feuilles imprimées.</p>
    <div class="ad-lieux">${L.map((l,i)=>`<div class="grid2"><label class="field"><span>Rôle du lieu ${i+1}</span><input id="ad-lr-${i}" data-lr="${i}" value="${esc(l.role)}" maxlength="80" autocomplete="off" placeholder="Ex. Caserne-école (formation pratique)"${off}></label>
      <label class="field"><span>Adresse du lieu ${i+1}</span><input id="ad-la-${i}" data-la="${i}" value="${esc(l.adresse)}" maxlength="140" autocomplete="off"${off}></label></div>`).join('')}</div>
    <div class="row u-mt10"><button class="btn primary" type="submit" id="ad-lieux-save"${dis()}${off}>Enregistrer les lieux</button></div></section></form>`;
}
function adParamsHTML(can){
  const a=adCfg(), off=can?'':' disabled', D=a.documents, docs=f=>D.filter(d=>!!d.etr===f).map(d=>d.nom).join('\n');
  return `<form data-form="ad-cfg" id="ad-cfg-form" class="ps-form u-mt12" novalidate><div class="ps-top"><h2 class="ps-h">Admission</h2><p class="help">La demande d’admission en ligne : la période, le texte et les frais affichés sur l’écran de connexion, et les documents à fournir. Les dossiers se traitent dans le menu Admissions.</p></div>
    <div class="ps-cards"><section class="panel ps-card"><h3>Période</h3>
      <label class="ps-chk"><input type="checkbox" id="ad-ouverte"${a.ouverte?' checked':''}${off}><span><b>Demandes d’admission ouvertes</b><small>Le lien « Faire une demande d’admission » paraît sur l’écran de connexion.</small></span></label>
      <div class="grid2"><label class="field"><span>Du</span><input type="date" id="ad-du" value="${esc(a.du)}"${off}></label><label class="field"><span>Au</span><input type="date" id="ad-au" value="${esc(a.au)}"${off}></label></div>
      <label class="field"><span>Texte affiché</span><textarea id="ad-texte" rows="4" maxlength="800"${off}>${esc(a.texte)}</textarea></label></section>
    <section class="panel ps-card"><h3>Frais affichés</h3><label class="field"><span>Un frais par ligne</span><textarea id="ad-frais" rows="6" maxlength="800"${off}>${esc(a.frais)}</textarea></label>
      <p class="help">Affichés aux candidats tels quels. Les frais facturés aux élèves se règlent dans la Compta.</p></section>
    <section class="panel ps-card ps-wide"><h3>Documents à fournir</h3><div class="grid2">
      <label class="field"><span>Pour tous (un par ligne)</span><textarea id="ad-docs" rows="8" maxlength="1500"${off}>${esc(docs(false))}</textarea></label>
      <label class="field"><span>En plus, pour les étudiants étrangers</span><textarea id="ad-docs-etr" rows="8" maxlength="1000"${off}>${esc(docs(true))}</textarea></label></div>
      <p class="help">Un document qui finit par « (à la rentrée) » n’est pas exigé pour soumettre la demande.</p></section>${typeof atParamsHTML==='function'?atParamsHTML(off):''}</div>
    <div class="ps-save"><button class="btn primary" type="submit" id="ad-cfg-save"${dis()}${off}>Enregistrer</button><span class="help">Le candidat coche chaque document qu’il a ; l’école indique ce qu’elle a reçu.</span></div></form>`;
}
const adSlug=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)||'doc';
async function adCfgSave(f){
  const c=configDoc(), a=adCfg(c), v=id=>String((f.querySelector('#'+id)||{}).value||'').trim();
  const du=v('ad-du'), au=v('ad-au');
  if(du&&au&&au<du){toast('La fin de la période précède son début.','bad');return;}
  const vieux=new Map(a.documents.map(d=>[d.nom.toLowerCase(),d.k])), pris=new Set(), docs=[];
  for(const [txt,etr] of [[v('ad-docs'),false],[v('ad-docs-etr'),true]]) for(const nom of txt.split('\n').map(x=>x.trim().replace(/\s+/g,' ').slice(0,160)).filter(Boolean)){
    let k=vieux.get(nom.toLowerCase())||adSlug(nom);while(pris.has(k))k+='2';pris.add(k);
    docs.push(Object.assign({k,nom},etr?{etr:true}:{},/\(à la rentrée\)$/i.test(nom)?{rentree:true}:{}));
  }
  if(!docs.length){toast('Gardez au moins un document.','bad');return;}
  c.admission={ouverte:!!(f.querySelector('#ad-ouverte')||{}).checked,du,au,texte:v('ad-texte'),frais:v('ad-frais'),documents:docs};
  /* cohortes, ordre de la liste d’attente et délai de réponse (22-attente.js) */
  {const at=typeof atCfgLire==='function'?atCfgLire(f):null;Object.assign(c.admission,at||{cohortes:a.cohortes,ordre:a.ordre,delai:a.delai});}
  await saveConfig(c,'Réglages de l’admission enregistrés');
}
async function adLieuxSave(f){
  const c=configDoc(), L=[];
  for(const i of f.querySelectorAll('[data-la]')){const adresse=i.value.trim().replace(/\s+/g,' '), role=String((f.querySelector(`[data-lr="${i.dataset.la}"]`)||{}).value||'').trim();if(adresse)L.push({role,adresse});}
  c.lieux=L;c.adresse=lieuxTxt(L);
  await saveConfig(c,'Lieux enregistrés');
}

/* ---------- Page Admissions (administration) ---------- */
const adList=()=>(S.data.admissions||[]);
const adNom=a=>[a.prenom,a.nom].filter(Boolean).join(' ')||a.courriel||'Sans nom';
const adDocsFor=a=>adCfg().documents.filter(d=>!d.etr||a.etranger);
const adChip=st=>{const x=AD_ST[st]||AD_ST.brouillon;return `<span class="chip ${x[0]}">${x[1]}</span>`;};
const adCount=()=>adList().filter(a=>a.statut==='soumise').length;
function admissionsPage(){
  const all=adList(), f=S.pg.adf||'', id=S.pg.ad;
  if(id) return adFiche(id);
  const n=k=>all.filter(a=>(a.statut||'brouillon')===k).length;
  const segs=[['','Toutes',all.length]].concat(Object.entries(AD_ST).map(([k,[,l]])=>[k,l,n(k)]).filter(x=>x[2]));
  const tb=`<div class="toolbar"><div class="seg" role="group" aria-label="Filtrer par statut">${segs.map(([k,l,c])=>`<button type="button" id="adf-${k||'all'}" data-ad="filtre" data-v="${k}" aria-pressed="${f===k}">${esc(l)} ${c}</button>`).join('')}</div><span class="grow"></span>
    <button class="btn" type="button" id="ad-reglages" data-ad="reglages">${icon('gear')}Réglages de l’admission</button></div>`;
  const a=adCfg();
  const etat=`<div class="notice${a.ouverte?'':' warn'}" id="ad-etat"><p>${a.ouverte?'<b>Demandes ouvertes.</b> Le lien « Faire une demande d’admission » paraît sur l’écran de connexion.':'<b>Demandes fermées.</b> Le lien n’est pas affiché sur l’écran de connexion.'}${a.du||a.au?` Période : ${a.du?'du '+esc(longDate(parse(a.du))):''}${a.au?' au '+esc(longDate(parse(a.au))):''}.`:''}</p></div>`;
  const ord=(x,y)=>(x.statut==='attente'&&y.statut==='attente'?(+x.rang||999)-(+y.rang||999):0)||String(y.soumise||y.maj||'').localeCompare(String(x.soumise||x.maj||''));
  const L=all.filter(x=>!f||(x.statut||'brouillon')===f).sort(ord);
  const rows=L.map(x=>{const D=adDocsFor(x), fo=D.filter(d=>((x.documents||{})[d.k]||{}).fourni).length, re=D.filter(d=>(x.recus||{})[d.k]).length;
    return `<tr><td><span class="who">${avHTML(adNom(x),'')}<span><button class="link" type="button" id="ad-open-${esc(x.id)}" data-ad="ouvrir" data-id="${esc(x.id)}">${esc(adNom(x))}</button><small>${esc(x.courriel||'')}${x.exemple?' · exemple':''}</small></span></span></td>
      <td data-l="Statut">${adChip(x.statut)}${x.statut==='attente'&&x.rang?` <span class="muted sm">rang ${esc(x.rang)}</span>`:''}</td><td data-l="Documents" class="num">${fo}/${D.length} fournis · ${re} reçus</td>
      <td data-l="Note" class="num">${x.note!=null&&x.note!==''?esc(x.note)+' / 100':'—'}</td><td data-l="Soumise">${x.soumise?esc(shortDate(parse(jourLocal(x.soumise)))):'<span class="muted">—</span>'}</td></tr>`;}).join('');
  const table=all.length?`<div class="tbl-wrap"><table class="tbl stack" id="ad-table"><caption class="vh">Demandes d’admission</caption><thead><tr><th>Candidat</th><th>Statut</th><th class="num">Documents</th><th class="num">Note des tests</th><th>Soumise le</th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="muted">Aucune demande avec ce statut.</td></tr>'}</tbody></table></div>`
    :emptyBox('Aucune demande d’admission','Quand les demandes sont ouvertes, les candidats créent leur compte sur l’écran de connexion et remplissent leur dossier ; il apparaît ici.');
  return tb+etat+(typeof atPanel==='function'?atPanel():'')+table+'<p class="help">La sélection se fait sur une note globale des tests d’admission (tests physiques et entrevue), pas selon l’ordre d’arrivée.</p>';
}
function adFiche(id){
  const a=byId(adList(),id);
  const back=`<div class="toolbar"><button class="btn ghost" type="button" id="ad-back" data-ad="retour">${icon('left')}Toutes les demandes</button></div>`;
  if(!a) return back+emptyBox('Demande introuvable','Cette demande a été supprimée.');
  const D=adDocsFor(a), docs=a.documents||{}, rec=a.recus||{}, x=esc(a.id);
  const facts=[['Prénom',a.prenom],['Nom',a.nom],['Date de naissance',a.naissance?longDate(parse(a.naissance)):''],['Courriel',a.courriel],['Téléphone',a.telephone],['Adresse',a.adresse],['Permis de conduire',AD_PERMIS[a.permis]||''],['Étudiant étranger',a.etranger?'Oui':'Non'],['Créée le',a.cree?longDate(parse(jourLocal(a.cree))):''],['Soumise le',a.soumise?longDate(parse(jourLocal(a.soumise))):'']];
  const info=`<section class="panel"><h2>Renseignements</h2><dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v?esc(v):'<span class="muted">—</span>'}</dd></div>`).join('')}<div class="wide"><dt>Scolarité</dt><dd class="ad-pre">${a.scolarite?esc(a.scolarite):'<span class="muted">—</span>'}</dd></div>${a.message?`<div class="wide"><dt>Message du candidat</dt><dd class="ad-pre">${esc(a.message)}</dd></div>`:''}</dl></section>`;
  const docH=`<section class="panel" id="ad-docs"><h2>Documents · ${D.filter(d=>rec[d.k]).length} reçus sur ${D.length}</h2><ul class="ad-doclist">${D.map(d=>{const o=docs[d.k]||{};return `<li><span class="ad-dn"><b>${esc(d.nom)}</b><small>${o.fourni?'Le candidat l’a':'Pas encore'}${o.note?' · « '+esc(o.note)+' »':''}${d.rentree?' · à la rentrée':''}</small></span>
    <label class="ck"><input type="checkbox" id="ad-recu-${x}-${esc(d.k)}" data-ad="recu" data-id="${x}" data-k="${esc(d.k)}"${rec[d.k]?' checked':''}${dis()}><span>Reçu${rec[d.k]?` <small>le ${esc(shortDate(parse(String(rec[d.k]).slice(0,10))))}</small>`:''}</span></label></li>`;}).join('')}</ul></section>`;
  const sel=Object.entries(AD_ST).map(([k,[,l]])=>`<option value="${k}"${(a.statut||'brouillon')===k?' selected':''}>${l}</option>`).join('');
  const dec=`<section class="panel" id="ad-dec"><h2>Décision et suivi</h2><form data-form="ad-dec" data-id="${x}" novalidate><div class="grid2">
      <label class="field"><span>Statut</span><select id="ad-st-${x}">${sel}</select></label>
      <label class="field"><span>Rang sur la liste d’attente</span><input type="number" id="ad-rang-${x}" min="1" step="1" inputmode="numeric" value="${esc(a.rang==null?'':a.rang)}"></label>${typeof atCohSelect==='function'?atCohSelect(a,x):''}
      <label class="field"><span>Date des tests d’admission</span><input type="date" id="ad-test-${x}" value="${esc(a.dateTest||'')}"></label>
      <label class="field"><span>Note globale des tests (sur 100)</span><input type="number" id="ad-note-${x}" min="0" max="100" step="0.5" inputmode="decimal" value="${esc(a.note==null?'':a.note)}"></label></div>
      <label class="field"><span>Entrevue</span><input id="ad-ent-${x}" maxlength="200" autocomplete="off" placeholder="Ex. Réussie, 18 / 20" value="${esc(a.entrevue||'')}"></label>
      <label class="field"><span>Message au candidat (il le voit en revenant sur le site)</span><textarea id="ad-msg-${x}" rows="3" maxlength="800">${esc(a.messageEcole||'')}</textarea></label>
      <div class="row u-mt10"><button class="btn primary" type="submit" id="ad-dec-save"${dis()}>Enregistrer</button></div></form></section>`;
  const el=a.eleve?byId(S.data.eleves,a.eleve):null;
  const fiche=`<section class="panel" id="ad-fiche"><h2>Fiche élève</h2>${el?`<p>Fiche créée : <b>${esc(el.nom)}</b>, ${esc(gName(el.groupe))}.</p><div class="row"><button class="btn sm" type="button" data-act="student" data-id="${esc(el.id)}">Ouvrir la fiche</button></div>`
    :`<p class="help">Crée la fiche de l’élève dans la classe choisie, avec les documents reçus, relie son compte (il entre dans son espace à sa prochaine visite) et passe la demande à « Acceptée ».</p>
      <div class="inline-add"><label class="field"><span>Classe</span><select id="ad-classe-${x}"><option value="">Choisir la classe</option>${groups().map(g=>`<option value="${esc(g.id)}">${esc(g.nom)}</option>`).join('')}</select></label>
      <button class="btn primary" type="button" id="ad-creer" data-ad="creer" data-id="${x}"${dis()}>Créer la fiche élève</button></div>`}</section>`;
  const head=`<section class="panel ad-head"><span class="who">${avHTML(adNom(a),'','lg')}<span><b class="ad-h">${esc(adNom(a))}</b><small>${adChip(a.statut)}${a.statut==='attente'&&a.rang?` rang ${esc(a.rang)}`:''}${a.exemple?' · demande d’exemple':''}</small></span></span></section>`;
  return back+head+`<div class="ad-cols"><div>${info}${docH}</div><div>${typeof atFiche==='function'?atFiche(a):''}${dec}${fiche}${opt('compta')&&opt('compta').admPanel?opt('compta').admPanel(a):''}</div></div>`;
}
async function adDecSave(f){
  const id=f.dataset.id, a=byId(adList(),id);if(!a) return;
  const v=k=>String((f.querySelector(`#ad-${k}-${CSS.escape(id)}`)||{}).value||'').trim();
  const st=v('st'), note=v('note'), rang=v('rang');
  if(note!==''&&!(+note>=0&&+note<=100)){toast('La note globale est sur 100.','bad');return;}
  if(rang!==''&&!(Math.round(+rang)>=1)){toast('Le rang est un nombre à partir de 1.','bad');return;}
  const patch={statut:AD_ST[st]?st:a.statut,messageEcole:v('msg'),dateTest:v('test'),note:note===''?null:+note,entrevue:v('ent'),rang:rang===''?null:Math.round(+rang),traitee:new Date().toISOString(),par:whoAmI()};
  S.busy=true;render();
  /* liste d’attente (22-attente.js) : cohorte, capacité, rangs sans trou, offre de place */
  {const ck=f.querySelector(`#ad-coh-${CSS.escape(id)}`);if(ck&&ck.value)patch.cohorte=ck.value;}
  const at=typeof atDecision==='function'?atDecision(a,patch):{fns:[],msg:''};
  await runAll([()=>col('admissions').doc(id).update(patch)].concat(at.fns),at.msg||'Demande enregistrée');
  S.busy=false;render();
}
async function adRecu(id,k,on){
  if(S.busy) return;
  await write(()=>col('admissions').doc(id).update({recus:{[k]:on?todayISO():null}}),on?'Document reçu':'Document retiré');
}
async function adCreer(id){
  const a=byId(adList(),id);if(!a||S.busy) return;
  const g=String(($('#ad-classe-'+CSS.escape(id))||{}).value||'');
  if(!g){toast('Choisissez la classe de l’élève.','bad');const s=$('#ad-classe-'+CSS.escape(id));if(s)s.focus();return;}
  if(typeof atPeutCreer==='function'&&!atPeutCreer(a)) return;
  const eid=genId('el'), docs={};
  for(const [k] of DOCS_ADM) if((a.recus||{})[k]) docs[k]=String(a.recus[k]).slice(0,10);
  const rec={nom:adNom(a),groupe:g,numero:null,fonction:'',naissance:a.naissance||'',parent:'',courriel:a.courriel||'',telephone:a.telephone||'',notes:'',docs};
  const now=new Date().toISOString(), compte=!a.exemple;
  S.busy=true;render();
  const ok=await write(async()=>{
    await col('eleves').doc(eid).set(rec);
    /* le compte du candidat devient celui de l’élève, comme l’approbation d’une demande de compte */
    if(compte) await col('comptes').doc(id).set({role:'student',ref:eid,fiche:ficheOf('student',eid,rec),maj:now});
    await col('admissions').doc(id).update({statut:'acceptee',eleve:eid,traitee:now,par:whoAmI()});
  },'Fiche élève créée'+(compte?' et compte relié':''));
  S.busy=false;render();
  if(ok) logEv('module',`a accepté la demande d’admission de ${adNom(a)}`,gName(g)).catch(()=>{});
}

/* ---------- Événements ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-ad]');if(!b||b.disabled||!isAdmin()) return;
  const a=b.dataset.ad;
  if(a==='recu') return; // la case à cocher : voir « change »
  if(a==='filtre'){S.pg.adf=b.dataset.v;render();}
  else if(a==='ouvrir'){S.pg.ad=b.dataset.id;render();window.scrollTo({top:0});const t=$('#ad-back');if(t)t.focus();}
  else if(a==='retour'){const id=S.pg.ad;S.pg.ad='';render();const t=document.getElementById('ad-open-'+id);if(t)t.focus();}
  else if(a==='reglages'){goPage('params');S.pg.ps='eleves';render();const f=$('#ad-cfg-form');if(f)f.scrollIntoView({block:'start'});}
  else if(a==='creer') adCreer(b.dataset.id);
  else if(a==='export') exportEleve(b.dataset.id);
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset||t.dataset.ad!=='recu'||!isAdmin()) return;
  adRecu(t.dataset.id,t.dataset.k,t.checked);
});
document.addEventListener('submit',e=>{
  const f=e.target, k=f&&f.dataset&&f.dataset.form;
  if(!k||!/^ad-/.test(k)) return;
  e.preventDefault();if(S.busy||!isAdmin()) return;
  if(k==='ad-dec') adDecSave(f);
  else if(k==='ad-cfg') adCfgSave(f);
  else if(k==='ad-lieux') adLieuxSave(f);
});
