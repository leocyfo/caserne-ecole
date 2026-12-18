/* ---------- Justifier une absence ----------
   L’élève, depuis son espace (Accueil, ou une séance de l’Horaire), signale une absence ou un retard : les séances visées,
   le motif, une explication, et s’il remettra un billet. L’administration accepte ou refuse avec une note ; une absence
   acceptée met « M » (absence motivée) dans la feuille de présences de chaque séance visée, et dans la copie de l’élève
   (presences-eleves). Un retard accepté ne change pas la présence (le retard reste noté, justifié). Refuser une absence
   déjà acceptée remet « A » (séance passée) ou retire le statut (séance à venir), seulement si la feuille a encore « M ».
   L’enseignant voit, dans sa feuille de présences, qui a signalé une absence pour la séance.
   absences/<id> : { eleve, nom, groupe, type absence|retard, motif, explication, billet (bool : « je remettrai le billet »),
     seances [{ k : clé de la séance, d : date, h : heures, t : titre }], du, au, statut attente|acceptee|refusee|annulee,
     cree, maj ; l’administration : note, decideLe, decidePar, billetRemis (date) }
   Pas de dépôt de fichier : les documents demandent Firebase Blaze (Storage). Le billet se remet en main propre.
   EE_EXT : ce que d’autres parties ajoutent à l’espace élève (27-eleve.js) : css, donnees(élève), bandeau, accueil,
   seance(s), clic(d, bouton), maj(), reset(). Chaque fonction reçoit X, les outils de l’espace élève. */
const EE_EXT=[];
const eeExtCSS=()=>EE_EXT.map(x=>x.css||'').join('');
const eeExtDonnees=sid=>{const o={};for(const x of EE_EXT) if(x.donnees) o[x.k]=x.donnees(sid);return o;};

const AB_MOTIFS=[['maladie','Maladie'],['medical','Rendez-vous médical'],['deces','Décès dans la famille'],['transport','Transport'],['autre','Autre raison']];
const AB_MOTIF=Object.fromEntries(AB_MOTIFS);
const AB_ST={attente:['warn','En attente'],acceptee:['ok','Acceptée'],refusee:['bad','Refusée'],annulee:['off','Annulée']};
const AB_TYPE={absence:'Absence',retard:'Retard'};
const AB_MAX=1000, AB_NOTE=500, AB_PASSE=60, AB_AVENIR=120;
if(!S.data.absences) S.data.absences=[];

/* ---------- lecture : le personnel lit tout ; un compte élève, les siennes ---------- */
let abFor=null, abUnsub=null;
function abSub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  const a=locked()?myAcct():null;
  /* sans compte lié encore (il arrive après la page) : seulement si la page donne un accès du personnel */
  const who=a?(a.role==='teacher'?'staff':a.role==='student'&&S.student?'el:'+S.student:''):S.canAdmin!==false||S.canWrite!==false?'staff':'';
  if(who===abFor) return;
  if(abUnsub){try{abUnsub();}catch(e){}abUnsub=null;}
  abFor=who;S.data.absences=[];
  if(!who) return;
  const q=who==='staff'?col('absences'):col('absences').where('eleve','==',who.slice(3));
  abUnsub=q.onSnapshot(s=>{if(abFor!==who)return;S.data.absences=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{if(abFor===who){S.data.absences=[];schedule();}});
}
const abList=()=>S.data.absences||[];
const abOf=eid=>abList().filter(x=>x.eleve===eid).sort((a,b)=>String(b.cree||'').localeCompare(String(a.cree||'')));
const abEnAttente=()=>abList().filter(x=>x.statut==='attente');
/* les demandes encore valables (en attente ou acceptées) d’un élève pour une séance */
const abPour=(key,eid)=>abList().filter(x=>x.eleve===eid&&(x.statut==='attente'||x.statut==='acceptee')&&(x.seances||[]).some(z=>z.k===key));
const abChip=st=>{const x=AB_ST[st]||AB_ST.attente;return `<span class="chip ${x[0]}">${x[1]}</span>`;};
const abSeTxt=z=>`${dayLabel(parse(z.d))}${z.h?' · '+z.h:''}${z.t?' · '+z.t:''}`;
const abNomEl=x=>(byId(S.data.eleves,x.eleve)||{}).nom||x.nom||'Élève';

/* ---------- la feuille de présences (24-tiroir.js) : ce que l’élève a signalé pour cette séance ---------- */
function abAttChip(key,eid){
  const L=abPour(key,eid);if(!L.length) return '';
  const x=L[0], ok=x.statut==='acceptee', t=(AB_TYPE[x.type]||'Absence')+(ok?' justifiée':' signalée');
  return ` <span class="chip ${ok?'info':'warn'} ab-att" id="ab-att-${esc(eid)}" title="${esc(`${t} · ${AB_MOTIF[x.motif]||''}${x.explication?' : '+x.explication.slice(0,120):''}`)}">${esc(t)}</span>`;
}

/* ---------- page Absences (administration, avec Élèves et Personnel) ---------- */
function absencesPage(){
  const all=abList(), f=S.pg.abf!=null?S.pg.abf:'attente', g=S.pg.abg||'';
  const n=k=>all.filter(x=>(!g||x.groupe===g)&&(!k||x.statut===k)).length;
  const segs=[['attente','En attente'],['acceptee','Acceptées'],['refusee','Refusées'],['','Toutes']];
  const tb=`<div class="toolbar"><div class="seg" role="group" aria-label="Filtrer par statut">${segs.map(([k,l])=>`<button type="button" id="abf-${k||'all'}" data-ab="filtre" data-v="${k}" aria-pressed="${f===k}">${l} ${n(k)}</button>`).join('')}</div>
    <select id="ab-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${x.id===g?' selected':''}>${esc(x.nom)}</option>`).join('')}</select><span class="grow"></span></div>`;
  const L=all.filter(x=>(!f||x.statut===f)&&(!g||x.groupe===g)).sort((a,b)=>(a.statut==='attente'?0:1)-(b.statut==='attente'?0:1)||String(b.cree||'').localeCompare(String(a.cree||'')));
  const body=L.length?`<div class="ab-list" id="ab-list">${L.map(abCarte).join('')}</div>`
    :all.length?`<p class="help" id="ab-vide">Aucune demande ${f==='attente'?'en attente':f==='acceptee'?'acceptée':f==='refusee'?'refusée':''}${g?' pour '+esc(gName(g)):''}.</p>`
    :emptyBox('Aucune absence signalée','Les élèves signalent une absence ou un retard depuis leur espace (Accueil, ou une séance de leur horaire). Les demandes arrivent ici.');
  return tb+body+`<p class="help">Une absence acceptée devient une absence motivée (M) dans les présences de chaque séance visée${cfg().motivePresent===true?' ; selon les Paramètres, elle compte comme une présence':' ; selon les Paramètres, elle compte encore comme une absence dans le taux'}. Un retard accepté ne change pas la présence. Pas de dépôt de fichier : le billet se remet en main propre (le dépôt de documents demande Firebase Blaze).</p>`;
}
function abCarte(x){
  const id=esc(x.id), can=isAdmin(), past=(x.seances||[]).length;
  const se=(x.seances||[]).slice().sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h)).map(z=>`<li>${esc(abSeTxt(z))}</li>`).join('');
  const billet=x.billet?(x.billetRemis?`<span class="chip ok">Billet remis le ${esc(shortDate(parse(x.billetRemis)))}</span>`:'<span class="chip warn">Billet à remettre</span>'):'<span class="muted sm">Sans billet</span>';
  const dec=x.statut==='acceptee'||x.statut==='refusee'?`<p class="ab-dec"><b>${x.statut==='acceptee'?'Acceptée':'Refusée'}</b>${x.decidePar?' par '+esc(x.decidePar):''}${x.decideLe?' le '+esc(shortDate(parse(jourLocal(x.decideLe)))):''}${x.note?` : « ${esc(x.note)} »`:''}</p>`:'';
  const act=can&&x.statut!=='annulee'?`<div class="ab-act">
      <label class="field"><span>Note pour l’élève${x.statut==='attente'?'':' (nouvelle décision)'}</span><textarea id="ab-note-${id}" rows="2" maxlength="${AB_NOTE}" placeholder="Ex. billet reçu, absence motivée.">${esc(x.statut==='attente'?'':x.note||'')}</textarea></label>
      <div class="row">${x.statut!=='acceptee'?`<button class="btn primary" type="button" id="ab-ok-${id}" data-ab="accepter" data-id="${id}"${dis()}>${icon('check')}Accepter</button>`:''}${x.statut!=='refusee'?`<button class="btn${x.statut==='acceptee'?'':' danger'}" type="button" id="ab-ko-${id}" data-ab="refuser" data-id="${id}"${dis()}>Refuser</button>`:''}
      ${x.billet?`<span class="grow"></span><label class="ab-billet"><span>Billet remis le</span><input type="date" id="ab-remis-${id}" value="${esc(x.billetRemis||'')}"></label><button class="btn sm" type="button" id="ab-remis-ok-${id}" data-ab="billet" data-id="${id}"${dis()}>Enregistrer</button>`:''}</div></div>`:'';
  return `<article class="panel ab-card" id="ab-${id}" data-st="${esc(x.statut||'attente')}"><div class="ab-h"><span class="who">${avHTML(abNomEl(x),'')}<span><button class="link" type="button" data-act="student" data-id="${esc(x.eleve)}">${esc(abNomEl(x))}</button><small>${esc(gName(x.groupe))}${x.cree?' · signalée le '+esc(shortDate(parse(jourLocal(x.cree)))):''}${x.exemple?' · exemple':''}</small></span></span>
      <span class="ab-chips"><span class="chip ${x.type==='retard'?'warn':'info'}">${AB_TYPE[x.type]||'Absence'}</span>${abChip(x.statut)}</span></div>
    <div class="ab-b"><div><h3 class="ab-t">${esc(AB_MOTIF[x.motif]||'Motif non précisé')} · ${pl(past,'séance','séances')}</h3><ul class="ab-se">${se}</ul></div>
      <div>${x.explication?`<p class="ab-ex">${esc(x.explication)}</p>`:'<p class="muted sm">Aucune explication.</p>'}<p>${billet}</p></div></div>${dec}${act}</article>`;
}
/* Accepter ou refuser : la demande, puis la présence de chaque séance (feuille et copie de l’élève) */
async function abDecider(id,st){
  const x=byId(abList(),id);if(!x||S.busy||!isAdmin()) return;
  const ta=document.getElementById('ab-note-'+id), note=String(ta?ta.value:'').trim().slice(0,AB_NOTE), maj=new Date().toISOString(), eid=x.eleve;
  const fns=[()=>col('absences').doc(id).update({statut:st,note,decideLe:maj,decidePar:whoAmI()||'Administration',maj})];
  if(x.type!=='retard') for(const z of x.seances||[]){
    const s=findSess(z.d,z.k);if(!s) continue;
    const base={cours:s.c.id,creneau:s.sl.id,date:s.date,groupe:s.c.groupe||'',maj};
    if(st==='acceptee') fns.push(async()=>{await upsert(col('presences').doc(z.k),Object.assign({},base,{statuts:{[eid]:'M'}}),Object.assign({note:''},base,{statuts:{[eid]:'M'}}));eeCopiePres(z.k,{[eid]:'M'});});
    else if(x.statut==='acceptee') fns.push(async()=>{
      const d=await col('presences').doc(z.k).get(), v=d.exists?((d.data()||{}).statuts||{})[eid]:null;if(v!=='M') return;
      const nv=z.d<=todayISO()?'A':null;
      await col('presences').doc(z.k).update({statuts:{[eid]:nv},maj});eeCopiePres(z.k,{[eid]:nv},[eid]);
    });
  }
  await runAll(fns,st==='acceptee'?(x.type==='retard'?'Retard justifié':'Absence acceptée : absence motivée dans les présences'):'Demande refusée');
}
async function abBillet(id){
  const x=byId(abList(),id), i=document.getElementById('ab-remis-'+id);if(!x||!i||S.busy||!isAdmin()) return;
  const v=/^\d{4}-\d{2}-\d{2}$/.test(i.value)?i.value:'';
  S.busy=true;render();await write(()=>col('absences').doc(id).update({billetRemis:v,maj:new Date().toISOString()}),v?'Billet noté comme remis':'Date du billet retirée');S.busy=false;render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ab]');if(!b||b.disabled) return;
  const k=b.dataset.ab;
  if(k==='filtre'){S.pg.abf=b.dataset.v;render();}
  else if(k==='accepter') abDecider(b.dataset.id,'acceptee');
  else if(k==='refuser') abDecider(b.dataset.id,'refusee');
  else if(k==='billet') abBillet(b.dataset.id);
});
document.addEventListener('change',e=>{if(e.target.id==='ab-g'){S.pg.abg=e.target.value;render();}});

/* ---------- la cloche et le menu ---------- */
function abNotifs(){
  const out=[], day=todayISO();
  if(S.role==='admin'&&isAdmin()){
    const L=abEnAttente();
    if(L.length){const t=L.map(x=>String(x.cree||'')).sort().pop()||day;
      out.push({id:`ab:${L.length}:${t}`,t,tone:'warn',title:'Absences signalées',text:`${pl(L.length,'demande attend','demandes attendent')} une décision : ${L.slice(0,3).map(abNomEl).join(', ')}${L.length>3?'…':'.'}`,go:{k:'nav',page:'absences'}});}
  }else if(S.role==='teacher'&&S.teacher){
    /* ses séances d’aujourd’hui et des 7 prochains jours où un élève a signalé une absence */
    const fin=iso(addDays(new Date(),7));
    for(const x of abList()){
      if(x.statut!=='attente'&&x.statut!=='acceptee') continue;
      for(const z of x.seances||[]){
        if(z.d<day||z.d>fin) continue;
        const s=findSess(z.d,z.k);if(!s||s.cancelled||!(s.tch||[]).includes(S.teacher)) continue;
        out.push({id:`abt:${x.id}:${z.k}:${x.statut}`,t:x.maj||x.cree||'',tone:'info',title:(AB_TYPE[x.type]||'Absence')+' signalée',text:`${abNomEl(x)} · ${s.c.code?s.c.code+' ':''}${s.c.titre}, ${dayLabel(parse(s.date)).toLowerCase()}${x.statut==='acceptee'?' (justifiée)':''}.`,go:{k:'sess',key:s.key,date:s.date}});
      }
    }
  }
  return out.slice(0,8);
}

/* ---------- l’espace élève ---------- */
const AB_CSS=`
.x-ab .liste{margin-top:8px}
.x-ab .corps{display:flex;flex-wrap:wrap;gap:8px;padding-top:4px}
.x-form{display:flex;flex-direction:column;gap:14px}
.x-form fieldset{border:0;margin:0;padding:0;min-width:0}
.x-form legend{padding:0}
.x-seg{display:flex;gap:8px;flex-wrap:wrap}
.x-seg label{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--line-strong);border-radius:10px;font-weight:600;cursor:pointer}
.x-seg label:has(input:checked){border-color:var(--rouge);background:#FDF1F0}
.x-dates{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.x-dates label{display:flex;flex-direction:column;gap:4px;font-weight:600}
.x-dates input,.x-form select{width:100%}
.x-in{height:44px;padding:0 10px;border:1px solid var(--line-strong);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:1rem}
.x-zone{width:100%;min-height:96px;padding:10px 12px;border:1px solid var(--line-strong);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:1rem;resize:vertical}
.x-se{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:10px;max-height:260px;overflow-y:auto}
.x-se li+li{border-top:1px solid var(--line-2)}
.x-se label,.x-ck{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;cursor:pointer}
.x-se input,.x-ck input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:var(--rouge)}
.x-se small{display:block;color:var(--muted)}
.x-ck{padding:0}
.x-compte{color:var(--muted);font-size:.875rem;text-align:right}
.x-demande{padding:12px 0;border-top:1px solid var(--line-2)}
.x-demande:first-of-type{border-top:0}
.x-demande ul{margin:6px 0 0 18px;padding:0;color:var(--ink-2);font-size:.9375rem}
.x-demande .x-l{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
@media (max-width:760px){.x-dates{grid-template-columns:1fr}.x-form .actions .btn{flex:1 1 100%}}`;
/* L’état de la fenêtre « Signaler une absence » (gardé tant que l’élève ne change pas) */
let abEE={du:'',au:'',coches:null,type:'absence',motif:'maladie',expl:'',billet:false,err:'',ok:false};
const abEEReset=()=>{abEE={du:'',au:'',coches:null,type:'absence',motif:'maladie',expl:'',billet:false,err:'',ok:false};};
/* ce que l’espace élève reçoit : ses demandes (le JSON change quand elles changent : la page se redessine) */
function abEEDonnees(sid){
  return abOf(sid).map(x=>({id:x.id,type:x.type||'absence',motif:x.motif||'',expl:x.explication||'',billet:!!x.billet,remis:x.billetRemis||'',st:x.statut||'attente',note:x.note||'',cree:x.cree||'',
    se:(x.seances||[]).map(z=>({k:z.k,d:z.d,h:z.h||'',t:z.t||''}))}));
}
const abEEMes=X=>(X.D().ext||{}).ab||[];
const abEEPour=(X,k)=>abEEMes(X).filter(x=>(x.st==='attente'||x.st==='acceptee')&&x.se.some(z=>z.k===k));
const abEEPuce=st=>{const x=AB_ST[st]||AB_ST.attente;return `<span class="puce ${x[0]}">${x[1]}</span>`;};
function abEEAccueil(X){
  const L=abEEMes(X).filter(x=>x.st!=='annulee'), r=L.slice(0,3), esc_=X.esc;
  return `<section class="carte s6 x-ab" id="ee-absences"><div class="ent"><h2>Absences et retards</h2>${L.length?`<small>${pl(L.filter(x=>x.st==='attente').length,'en attente','en attente')}</small>`:''}</div>
    ${r.length?`<ul class="liste">${r.map(x=>`<li><button type="button" class="ligne" data-x="ab-mes"><span class="code neutre">${x.type==='retard'?X.ic('horloge'):X.ic('horaire')}</span><span><span class="t">${AB_TYPE[x.type]||'Absence'} · ${esc_(AB_MOTIF[x.motif]||'')}</span><span class="s">${esc_(x.se.length===1?X.cap(X.jourLong(x.se[0].d)):pl(x.se.length,'séance','séances')+', du '+X.jourCourt(x.se[0].d))}</span></span>${abEEPuce(x.st)}</button></li>`).join('')}</ul>`:'<p class="vide">Malade, en retard, un rendez-vous ? Prévenez l’école ici.</p>'}
    <div class="corps"><button type="button" class="btn primaire" id="ee-ab-signaler" data-x="ab-signaler">${X.ic('stylo')}Signaler une absence ou un retard</button>${L.length?'<button type="button" class="btn" data-x="ab-mes">Mes demandes</button>':''}</div></section>`;
}
/* dans la fenêtre d’une séance : sa demande, ou le bouton pour en faire une */
function abEESeance(X,s){
  if(s.id.startsWith('x_')&&!abEEPour(X,s.id).length) return '';
  const L=abEEPour(X,s.id);
  if(L.length){const x=L[0];return `<p class="remarque" id="ee-ab-seance">${AB_TYPE[x.type]||'Absence'} signalée (${X.esc(AB_MOTIF[x.motif]||'')}) : ${abEEPuce(x.st)}</p><div class="actions"><button type="button" class="btn" data-x="ab-mes">Mes demandes</button></div>`;}
  if(s.annule||s.date<X.iso(addDays(parse(X.AUJ()),-AB_PASSE))) return '';
  return `<div class="actions"><button type="button" class="btn" id="ee-ab-seance-btn" data-x="ab-signaler" data-xv="${X.esc(s.id)}">${X.ic('stylo')}Signaler une absence ou un retard</button></div>`;
}
/* les séances de la classe entre deux dates (sans les annulées) */
const abEESeances=(X,du,au)=>X.D().seances.filter(s=>!s.annule&&s.date>=du&&s.date<=au).slice(0,30);
function abEEListe(X){
  const L=abEESeances(X,abEE.du,abEE.au||abEE.du);
  if(abEE.coches==null) abEE.coches=L.map(s=>s.id);
  return L.length?`<ul class="x-se" id="ab-se">${L.map(s=>`<li><label><input type="checkbox" name="ab-se" value="${X.esc(s.id)}"${abEE.coches.includes(s.id)?' checked':''}><span><b>${X.esc((s.mod?'M'+s.mod+' · ':'')+s.titre)}</b><small>${X.esc(X.cap(X.jourLong(s.date)))} · ${X.h(s.debut)} à ${X.h(s.fin)}${s.ens?' · '+X.esc(s.ens):''}</small></span></label></li>`).join('')}</ul>`
    :'<p class="aide" id="ab-se">Aucune séance de votre classe à ces dates.</p>';
}
function abEEForm(X,cible){
  const D=X.D(), esc_=X.esc, min=X.iso(addDays(parse(X.AUJ()),-AB_PASSE)), max=X.iso(addDays(parse(X.AUJ()),AB_AVENIR));
  if(abEE.ok){X.ouvrirFeuille(X.haut('Demande envoyée',esc_(D.eleve.classe))+`<p class="confirm" id="ab-envoye" tabindex="-1">${X.ic('ok')}Votre demande est envoyée à l’administration.</p><p class="aide">Vous verrez sa réponse dans « Mes demandes ».${abEE.billet?' N’oubliez pas de remettre votre billet à l’administration.':''}</p><div class="actions"><button type="button" class="btn primaire" data-x="ab-mes">Mes demandes</button><button type="button" class="btn" data-fermer>Fermer</button></div>`,'#ab-envoye');return;}
  X.ouvrirFeuille(X.haut('Signaler une absence',esc_(D.eleve.classe))
    +`<form class="x-form" id="f-ab" data-x="ab" novalidate>
      <fieldset><legend class="lbl-champ">C’est</legend><div class="x-seg">${Object.entries(AB_TYPE).map(([k,l])=>`<label><input type="radio" name="ab-type" value="${k}"${abEE.type===k?' checked':''}>${k==='absence'?'Une absence':'Un retard'}</label>`).join('')}</div></fieldset>
      <div class="x-dates"><label for="ab-du">Du<input type="date" class="x-in" id="ab-du" min="${min}" max="${max}" value="${esc_(abEE.du)}"></label><label for="ab-au">Au<input type="date" class="x-in" id="ab-au" min="${min}" max="${max}" value="${esc_(abEE.au)}"></label></div>
      <fieldset><legend class="lbl-champ">Séances visées</legend><div id="ab-se-zone">${abEEListe(X)}</div></fieldset>
      <div><label class="lbl-champ" for="ab-motif">Motif</label><select id="ab-motif" class="sel x-in">${AB_MOTIFS.map(([k,l])=>`<option value="${k}"${abEE.motif===k?' selected':''}>${esc(l)}</option>`).join('')}</select></div>
      <div><label class="lbl-champ" for="ab-expl">Explication <small class="x-compte">(facultative, sauf pour « Autre raison »)</small></label><textarea id="ab-expl" class="x-zone" maxlength="${AB_MAX}" rows="4">${esc_(abEE.expl)}</textarea></div>
      <label class="x-ck"><input type="checkbox" id="ab-billet"${abEE.billet?' checked':''}><span>Je remettrai un billet (médical ou autre) à l’administration</span></label>
      <p class="aide mt0">Le billet se remet en main propre : le site ne reçoit pas de fichiers.</p>
      ${abEE.err?`<p class="erreur" id="ab-err" role="alert">${esc_(abEE.err)}</p>`:''}
      <div class="actions"><button type="submit" class="btn primaire" id="ab-envoyer">Envoyer la demande</button><button type="button" class="btn" data-fermer>Annuler</button></div></form>`,cible||'#ab-du');
  const f=X.$('#feuille');
  const garde=()=>{const g=s=>f.querySelector(s);if(!g('#f-ab'))return;const t=g('input[name=ab-type]:checked');abEE.type=t?t.value:'absence';abEE.motif=g('#ab-motif').value;abEE.expl=g('#ab-expl').value;abEE.billet=g('#ab-billet').checked;
    abEE.coches=[...f.querySelectorAll('input[name=ab-se]:checked')].map(i=>i.value);};
  const dates=()=>{garde();const du=f.querySelector('#ab-du').value, au=f.querySelector('#ab-au').value;abEE.du=du;abEE.au=au&&au>=du?au:du;if(au&&au<du)f.querySelector('#ab-au').value=du;abEE.coches=null;f.querySelector('#ab-se-zone').innerHTML=abEEListe(X);};
  f.querySelector('#ab-du').addEventListener('change',dates);f.querySelector('#ab-au').addEventListener('change',dates);
  f.querySelector('#f-ab').addEventListener('input',garde);f.querySelector('#f-ab').addEventListener('change',e=>{if(e.target.type!=='date')garde();});
  f.querySelector('#f-ab').addEventListener('submit',e=>{e.preventDefault();garde();abEEEnvoyer(X);});
}
async function abEEEnvoyer(X){
  const D=X.D(), sel=abEESeances(X,abEE.du,abEE.au||abEE.du).filter(s=>(abEE.coches||[]).includes(s.id)), expl=String(abEE.expl||'').trim().slice(0,AB_MAX);
  abEE.err=!abEE.du?'Choisissez la date.':!sel.length?'Cochez au moins une séance.':abEE.motif==='autre'&&!expl?'Expliquez la raison en quelques mots.':'';
  if(abEE.err){abEEForm(X,'#ab-err');return;}
  if(!X.peutAgir()){X.pasIci();return;}
  if(S.busy) return;
  const now=new Date().toISOString(), ds=sel.map(s=>s.date).sort();
  const doc={eleve:D.eleve.id,nom:D.eleve.nom||'',groupe:(foMe()||{}).groupe||S.group||'',type:abEE.type==='retard'?'retard':'absence',motif:AB_MOTIF[abEE.motif]?abEE.motif:'autre',
    explication:expl,billet:!!abEE.billet,seances:sel.map(s=>({k:s.id,d:s.date,h:`${X.h(s.debut)} à ${X.h(s.fin)}`,t:(s.mod?'M'+s.mod+' · ':'')+s.titre})),du:ds[0],au:ds[ds.length-1],statut:'attente',cree:now,maj:now};
  S.busy=true;
  const ok=await write(()=>col('absences').doc(foId('ab')).set(doc),'Demande envoyée à l’administration');
  S.busy=false;
  if(ok){const b=abEE.billet;abEEReset();abEE.ok=true;abEE.billet=b;abEEForm(X);}
}
function abEEMesDemandes(X,cible){
  const L=abEEMes(X), esc_=X.esc;
  X.ouvrirFeuille(X.haut('Mes demandes',esc_(pl(L.length,'demande','demandes')))
    +(L.length?L.map(x=>`<div class="x-demande" id="ee-ab-${esc_(x.id)}"><div class="x-l"><b>${AB_TYPE[x.type]||'Absence'} · ${esc_(AB_MOTIF[x.motif]||'')}</b>${abEEPuce(x.st)}</div>
      <ul>${x.se.map(z=>`<li>${esc_(X.cap(X.jourLong(z.d)))}${z.h?' · '+esc_(z.h):''}${z.t?' · '+esc_(z.t):''}</li>`).join('')}</ul>
      ${x.expl?`<p class="aide">${esc_(x.expl)}</p>`:''}${x.billet?`<p class="aide">${x.remis?'Billet remis le '+esc_(X.jourCourt(x.remis))+'.':'Billet à remettre à l’administration.'}</p>`:''}
      ${x.note?`<p class="remarque"><b>Réponse de l’école :</b> ${esc_(x.note)}</p>`:''}
      ${x.st==='attente'?`<div class="actions"><button type="button" class="btn" data-x="ab-annuler" data-xv="${esc_(x.id)}">Annuler cette demande</button></div>`:''}</div>`).join('')
      :'<p class="aide">Aucune demande pour l’instant.</p>')
    +`<div class="actions"><button type="button" class="btn primaire" data-x="ab-signaler">Signaler une absence ou un retard</button><button type="button" class="btn" data-fermer>Fermer</button></div>`,cible);
}
async function abEEAnnuler(X,id){
  if(!X.peutAgir()){X.pasIci();return;}
  if(S.busy) return;
  S.busy=true;const ok=await write(()=>col('absences').doc(id).update({statut:'annulee',maj:new Date().toISOString()}),'Demande annulée');S.busy=false;
  if(ok) setTimeout(()=>{if(X.ouverte()&&X.$('#feuille .x-demande'))abEEMesDemandes(X);},60);
}
EE_EXT.push({k:'ab',css:AB_CSS,donnees:abEEDonnees,accueil:abEEAccueil,seance:abEESeance,reset:abEEReset,
  clic(X,d){
    if(d.x==='ab-signaler'){
      const s=d.xv&&X.D().seances.find(z=>z.id===d.xv), t=X.AUJ();
      abEEReset();abEE.du=s?s.date:t;abEE.au=abEE.du;if(s)abEE.coches=[s.id];abEEForm(X);return true;}
    if(d.x==='ab-mes'){abEEMesDemandes(X);return true;}
    if(d.x==='ab-annuler'){abEEAnnuler(X,d.xv);return true;}
    return false;
  },
  maj(X){if(X.ouverte()&&X.$('#feuille .x-demande'))abEEMesDemandes(X,null);}});
