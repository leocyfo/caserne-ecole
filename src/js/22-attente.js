/* ---------- Liste d’attente des admissions ----------
   config/ecole.admission (22-admissions.js) reçoit aussi :
     cohortes [{ k, nom, places }]  les cohortes à remplir et leur nombre de places (la première par défaut) ;
     ordre 'date' | 'note'          l’ordre d’arrivée sur la liste : date de la demande, ou note globale des tests (puis la date) ;
     delai                          le nombre de jours pour répondre à une offre de place (5 par défaut).
   admissions/<uid> reçoit, écrit par l’école : cohorte (clé), rang (1, 2, 3… dans sa cohorte, sans trou), offreLe,
   offreLimite (date), et par le candidat seulement (firestore.rules) : reponseOffre 'acceptee' | 'refusee', reponseLe.
   Les places prises : les demandes acceptées et les offres en cours (sans refus). Quand elles atteignent la capacité,
   une demande qu’on accepte passe en liste d’attente, à sa place selon l’ordre choisi. Quand une place se libère
   (désistement, refus, abandon), « Appeler le suivant » fait une offre au premier de la liste ; sans réponse à la date
   limite, « Passer au suivant ». Pas de courriel automatique (il faudrait un serveur) : un avis à copier. */
const AT_DELAI=5;
const atCfg=()=>{const a=(cfg().admission)||{};
  return {cohortes:(Array.isArray(a.cohortes)?a.cohortes:[]).filter(c=>c&&c.k&&c.nom).map(c=>({k:String(c.k),nom:String(c.nom),places:Math.max(0,Math.round(+c.places||0))})),
    ordre:a.ordre==='note'?'note':'date',delai:+a.delai>=1&&+a.delai<=60?Math.round(+a.delai):AT_DELAI};};
const atCohs=()=>atCfg().cohortes;
const atCohOf=a=>{const L=atCohs();return a&&a.cohorte&&L.some(c=>c.k===a.cohorte)?a.cohorte:(L[0]||{}).k||'';};
const atCohNom=k=>(atCohs().find(c=>c.k===k)||{}).nom||'Cohorte';
const atOrd=n=>+n===1?'1er':(+n)+'e';
const atOffreOuverte=a=>a.statut==='offre'&&a.reponseOffre!=='refusee';
const atExpiree=a=>a.statut==='offre'&&!a.reponseOffre&&a.offreLimite&&todayISO()>a.offreLimite;
/* l’ordre de la règle : date de la demande (la plus ancienne d’abord) ; ou la note (la plus haute), puis la date */
function atRegle(x,y){
  const d=String(x.soumise||x.cree||'').localeCompare(String(y.soumise||y.cree||''));
  if(atCfg().ordre==='note'){const nx=x.note==null||x.note===''?-1:+x.note, ny=y.note==null||y.note===''?-1:+y.note;return ny-nx||d;}
  return d;
}
/* la liste d’attente d’une cohorte : le rang que l’école a donné, puis la règle */
const atListe=k=>adList().filter(a=>a.statut==='attente'&&atCohOf(a)===k).sort((x,y)=>(+x.rang||9999)-(+y.rang||9999)||atRegle(x,y));
function atStats(k){
  const c=atCohs().find(x=>x.k===k), L=adList().filter(a=>atCohOf(a)===k);
  const acc=L.filter(a=>a.statut==='acceptee').length, off=L.filter(atOffreOuverte).length, places=c?c.places:0;
  return {places,acc,off,libres:c&&places?Math.max(0,places-acc-off):null,plein:!!(c&&places&&acc+off>=places)};
}
/* Renuméroter : les écritures pour que les rangs suivent l’ordre donné (1, 2, 3…) ; sauf l’id « sauf » (son rang est dans son patch) */
const atRenum=(ids,sauf)=>ids.map((id,i)=>[id,i+1]).filter(([id,r])=>id!==sauf&&(byId(adList(),id)||{}).rang!==r).map(([id,r])=>()=>col('admissions').doc(id).update({rang:r}));
/* La place qu’une demande prendrait dans la liste selon la règle (avant la première qui passe après elle) */
function atInsere(a,k){
  const L=atListe(k).filter(x=>x.id!==a.id).map(x=>x.id), i=atListe(k).filter(x=>x.id!==a.id).findIndex(x=>atRegle(a,x)<0);
  L.splice(i<0?L.length:i,0,a.id);return L;
}
/* L’enregistrement de la décision (adDecSave) : capacité, rang, offre. Retourne les écritures de plus et le message. */
function atDecision(a,patch){
  const k=patch.cohorte||atCohOf(a), out={fns:[],msg:''};
  const etait=a.statut, kAvant=atCohOf(a);
  if(patch.statut==='acceptee'&&etait!=='acceptee'&&etait!=='offre'&&atStats(k).plein){patch.statut='attente';patch.rang=null;out.plein=true;}
  if(patch.statut==='attente'){
    let ids;
    if(etait==='attente'&&kAvant===k){ids=atListe(k).map(x=>x.id).filter(x=>x!==a.id);const r=patch.rang&&patch.rang>=1?Math.min(patch.rang,ids.length+1):(+a.rang||ids.length+1);ids.splice(r-1,0,a.id);}
    else if(patch.rang&&patch.rang>=1){ids=atListe(k).map(x=>x.id).filter(x=>x!==a.id);ids.splice(Math.min(patch.rang,ids.length+1)-1,0,a.id);}
    else ids=atInsere(Object.assign({},a,patch),k);
    patch.rang=ids.indexOf(a.id)+1;
    out.fns.push(...atRenum(ids,a.id));
    if(etait==='attente'&&kAvant!==k) out.fns.push(...atRenum(atListe(kAvant).map(x=>x.id).filter(x=>x!==a.id)));
    out.msg=out.plein?`${atCohNom(k)} est complète : ${adNom(a)} passe ${atOrd(patch.rang)} sur la liste d’attente`:etait!=='attente'?`${adNom(a)} est ${atOrd(patch.rang)} sur la liste d’attente`:'';
  }else{
    patch.rang=null;
    if(etait==='attente') out.fns.push(...atRenum(atListe(kAvant).map(x=>x.id).filter(x=>x!==a.id)));
  }
  if(patch.statut==='offre'&&etait!=='offre') Object.assign(patch,{offreLe:new Date().toISOString(),offreLimite:iso(addDays(new Date(),atCfg().delai)),reponseOffre:null,reponseLe:null});
  return out;
}
/* « Créer la fiche élève » (adCreer) : c’est une décision explicite de l’administration ; si la cohorte est complète, on le signale (une place de plus) */
function atPeutCreer(a){
  if(a.statut==='acceptee'||a.statut==='offre') return true;
  const k=atCohOf(a), s=atStats(k);
  if(!s.plein) return true;
  setTimeout(()=>toast(`Attention : ${atCohNom(k)} était déjà complète (${pl(s.places,'place','places')}) ; cette fiche dépasse la capacité.`,'bad'),1200);
  return true;
}

/* ---------- Actions ---------- */
async function atBouge(id,dir){
  const a=byId(adList(),id);if(!a||S.busy) return;
  const k=atCohOf(a), ids=atListe(k).map(x=>x.id), i=ids.indexOf(id), j=i+dir;
  if(i<0||j<0||j>=ids.length) return;
  [ids[i],ids[j]]=[ids[j],ids[i]];
  await runAll(atRenum(ids),`${adNom(a)} : ${atOrd(j+1)} sur la liste`);
  const b=document.getElementById(`at-${dir<0?'up':'dn'}-${id}`)||document.getElementById(`at-${dir<0?'dn':'up'}-${id}`);if(b)b.focus();
}
async function atTrier(k){
  if(S.busy) return;
  const ids=atListe(k).slice().sort(atRegle).map(x=>x.id), fns=atRenum(ids);
  if(!fns.length){toast('La liste suit déjà la règle.');return;}
  await runAll(fns,'Liste d’attente remise dans l’ordre de la règle');
}
/* Offrir la place au premier de la liste */
async function atAppeler(k){
  if(S.busy) return;
  const L=atListe(k), a=L[0];if(!a){toast('La liste d’attente est vide.','bad');return;}
  const s=atStats(k);if(s.libres===0){toast('Aucune place libre dans cette cohorte : les places sont prises par les acceptés et les offres en cours.','bad');return;}
  const now=new Date().toISOString(), lim=iso(addDays(new Date(),atCfg().delai));
  const fns=[()=>col('admissions').doc(a.id).update({statut:'offre',rang:null,cohorte:k,offreLe:now,offreLimite:lim,reponseOffre:null,reponseLe:null,traitee:now,par:whoAmI()})].concat(atRenum(L.slice(1).map(x=>x.id)));
  if(await runAll(fns,`Place offerte à ${adNom(a)}, réponse attendue d’ici le ${shortDate(parse(lim))}`)){S.pg.atAvis=a.id;render();logEv('module',`a offert une place à ${adNom(a)} (liste d’attente)`,atCohNom(k)).catch(()=>{});}
}
/* L’offre est refusée ou son délai est passé : désistement, puis l’offre au suivant */
async function atSuivant(id){
  const a=byId(adList(),id);if(!a||S.busy) return;
  const k=atCohOf(a), now=new Date().toISOString(), L=atListe(k), b=L[0];
  const fns=[()=>col('admissions').doc(id).update({statut:'desiste',traitee:now,par:whoAmI()})];
  let lim='';
  if(b){lim=iso(addDays(new Date(),atCfg().delai));fns.push(()=>col('admissions').doc(b.id).update({statut:'offre',rang:null,cohorte:k,offreLe:now,offreLimite:lim,reponseOffre:null,reponseLe:null,traitee:now,par:whoAmI()}),...atRenum(L.slice(1).map(x=>x.id)));}
  if(await runAll(fns,b?`${adNom(a)} : désistement. Place offerte à ${adNom(b)}`:`${adNom(a)} : désistement. La liste d’attente est vide`)&&b){S.pg.atAvis=b.id;render();}
}
async function atConfirmer(id){
  const a=byId(adList(),id);if(!a||S.busy) return;
  await runAll([()=>col('admissions').doc(id).update({statut:'acceptee',traitee:new Date().toISOString(),par:whoAmI()})],`${adNom(a)} : place confirmée, demande acceptée`);
}

/* ---------- L’avis à copier (aucun courriel n’est envoyé par le site) ---------- */
function atAvisTexte(a){
  const c=cfg(), k=atCohOf(a), prog='DEP 5322 – Intervention en sécurité incendie', sig=[c.nom||'Académie des pompiers',[c.tel,c.courriel].filter(Boolean).join(' · ')].filter(Boolean).join('\n');
  const hi=`Bonjour ${a.prenom||adNom(a)},\n\n`, cx=`Connectez-vous à PompierNote avec votre courriel (${a.courriel||'celui de votre demande'}) : votre réponse se donne dans « Ma demande d’admission ».`;
  if(a.statut==='offre') return hi+`Une place s’est libérée dans la ${atCohNom(k).toLowerCase()} du ${prog}, et nous vous l’offrons.\n\n${cx} Merci de répondre au plus tard le ${a.offreLimite?longDate(parse(a.offreLimite)):'—'} : sans réponse à cette date, la place sera offerte au candidat suivant.\n\n${sig}`;
  if(a.statut==='attente') return hi+`Les places de la ${atCohNom(k).toLowerCase()} du ${prog} sont comblées pour le moment. Votre demande est retenue : vous êtes ${atOrd(a.rang||1)} sur la liste d’attente.\n\nSi une place se libère, nous vous l’offrirons et vous aurez ${pl(atCfg().delai,'jour','jours')} pour répondre. Vous pouvez suivre votre position en vous connectant à PompierNote.\n\n${sig}`;
  if(a.statut==='acceptee') return hi+`Nous avons le plaisir de confirmer votre place dans la ${atCohNom(k).toLowerCase()} du ${prog}.\n\nNous vous écrirons pour la suite de l’inscription.\n\n${sig}`;
  return hi+`Votre demande d’admission est à l’étape « ${(AD_ST[a.statut]||AD_ST.brouillon)[1]} ».\n\n${sig}`;
}
function atAvisHTML(a){
  return `<div class="at-avis" id="at-avis"><label class="field"><span>Avis à ${esc(adNom(a))} (${esc(a.courriel||'sans courriel')}) : à copier dans votre courriel</span><textarea id="at-avis-txt" rows="10" readonly>${esc(atAvisTexte(a))}</textarea></label>
    <div class="row"><button class="btn primary sm" type="button" id="at-avis-copy" data-at="copier">${icon('copy')}Copier l’avis</button><button class="btn ghost sm" type="button" data-at="avis" data-id="">Fermer</button></div>
    <p class="help">Le site n’envoie pas de courriel : collez cet avis dans votre messagerie. Le candidat voit aussi sa position ou son offre en se connectant.</p></div>`;
}
async function atCopier(){
  const t=$('#at-avis-txt');if(!t) return;
  let ok=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t.value);ok=true;}}catch(e){}
  if(!ok){try{t.focus();t.select();ok=document.execCommand('copy');}catch(e){}}
  toast(ok?'Avis copié : collez-le dans votre courriel.':'Sélectionnez le texte et copiez-le (Ctrl+C).',ok?'':'bad');
}

/* ---------- Page Admissions : la liste d’attente de chaque cohorte ---------- */
function atPanel(){
  const C=atCohs(), all=adList();
  if(!C.length&&!all.some(a=>a.statut==='attente'||a.statut==='offre')) return '';
  const ks=C.length?C.map(c=>c.k):[''];
  const avis=S.pg.atAvis&&byId(all,S.pg.atAvis);
  return ks.map(k=>{
    const s=atStats(k), L=atListe(k), O=all.filter(a=>a.statut==='offre'&&atCohOf(a)===k), x=v=>esc(v);
    const rows=L.map((a,i)=>`<li class="at-row" id="at-row-${x(a.id)}"><b class="at-rg" aria-hidden="true">${i+1}</b><span class="at-nm"><button class="link" type="button" data-ad="ouvrir" data-id="${x(a.id)}">${x(adNom(a))}</button>
      <small>${atOrd(i+1)} sur la liste${a.note!=null&&a.note!==''?' · note '+x(a.note)+' / 100':''}${a.soumise?' · demande du '+x(shortDate(parse(jourLocal(a.soumise)))):''}</small></span>
      <span class="at-act"><button class="btn sm ghost" type="button" id="at-up-${x(a.id)}" data-at="haut" data-id="${x(a.id)}" aria-label="Monter ${x(adNom(a))} d’un rang"${i===0?' disabled':dis()}>${icon('up')}</button><button class="btn sm ghost" type="button" id="at-dn-${x(a.id)}" data-at="bas" data-id="${x(a.id)}" aria-label="Descendre ${x(adNom(a))} d’un rang"${i===L.length-1?' disabled':dis()}>${icon('down')}</button>
      <button class="btn sm ghost" type="button" data-at="avis" data-id="${x(a.id)}">${icon('mail')}Avis</button></span></li>`).join('');
    const orows=O.map(a=>{const r=a.reponseOffre, exp=atExpiree(a);
      const ch=r==='acceptee'?'<span class="chip ok">Acceptée par le candidat</span>':r==='refusee'?'<span class="chip bad">Refusée par le candidat</span>':exp?'<span class="chip bad">Délai dépassé</span>':'<span class="chip info">En attente de réponse</span>';
      return `<li class="at-row" id="at-of-${x(a.id)}"><span class="at-nm"><button class="link" type="button" data-ad="ouvrir" data-id="${x(a.id)}">${x(adNom(a))}</button><small>Offre du ${x(a.offreLe?shortDate(new Date(a.offreLe)):'—')} · réponse au plus tard le ${x(a.offreLimite?shortDate(parse(a.offreLimite)):'—')}${a.reponseLe?' · répondu le '+x(shortDate(new Date(a.reponseLe))):''}</small></span>${ch}
        <span class="at-act">${r==='acceptee'?`<button class="btn sm primary" type="button" id="at-conf-${x(a.id)}" data-at="confirmer" data-id="${x(a.id)}"${dis()}>Confirmer la place</button>`:''}${r==='refusee'||exp?`<button class="btn sm" type="button" id="at-next-${x(a.id)}" data-at="suivant" data-id="${x(a.id)}"${dis()}>Passer au suivant</button>`:''}<button class="btn sm ghost" type="button" data-at="avis" data-id="${x(a.id)}">${icon('mail')}Avis</button></span></li>`;}).join('');
    const nom=k?atCohNom(k):'Liste d’attente';
    const res=s.places?`${pl(s.places,'place','places')} · ${pl(s.acc,'acceptée','acceptées')} · ${pl(s.off,'offre en cours','offres en cours')} · <b>${pl(s.libres,'place libre','places libres')}</b>`:'Aucune capacité réglée : la liste se gère à la main.';
    return `<section class="panel at-panel" id="at-${x(k||'tous')}"><div class="t-head"><h2>${x(nom)} · liste d’attente <span class="hm-n">${L.length}</span></h2>
        <div class="row"><button class="btn sm" type="button" id="at-trier-${x(k)}" data-at="trier" data-k="${x(k)}"${L.length>1?dis():' disabled'}>Trier par ${atCfg().ordre==='note'?'note':'date de demande'}</button>
        <button class="btn sm primary" type="button" id="at-appeler-${x(k)}" data-at="appeler" data-k="${x(k)}"${L.length&&s.libres!==0?dis():' disabled'}>Appeler le suivant</button></div></div>
      <p class="help" id="at-res-${x(k)}">${res}</p>
      ${O.length?`<h3 class="at-h">Offres de place</h3><ul class="at-list" id="at-offres-${x(k)}">${orows}</ul>`:''}
      ${L.length?`<ol class="at-list" id="at-liste-${x(k)}" aria-label="${x(nom)} : liste d’attente, dans l’ordre">${rows}</ol>`:'<p class="help">Personne sur la liste d’attente.</p>'}
      ${avis&&atCohOf(avis)===k?atAvisHTML(avis):''}</section>`;
  }).join('');
}
/* Dans la fiche d’une demande : la cohorte (formulaire de décision), l’offre et l’avis */
function atCohSelect(a,x){
  const C=atCohs();if(!C.length) return '';
  const k=atCohOf(a);
  return `<label class="field"><span>Cohorte</span><select id="ad-coh-${x}">${C.map(c=>`<option value="${esc(c.k)}"${c.k===k?' selected':''}>${esc(c.nom)}${c.places?' ('+pl(c.places,'place','places')+')':''}</option>`).join('')}</select></label>`;
}
function atFiche(a){
  const x=esc(a.id), k=atCohOf(a);
  let t='';
  if(a.statut==='attente') t=`<p><b>${atOrd(a.rang||1)} sur la liste d’attente</b>${atCohs().length?' de la '+esc(atCohNom(k).toLowerCase()):''}.</p>`;
  else if(a.statut==='offre') t=`<p><b>Offre de place</b> du ${esc(a.offreLe?longDate(new Date(a.offreLe)):'—')} : réponse attendue au plus tard le ${esc(a.offreLimite?longDate(parse(a.offreLimite)):'—')}.</p><p>${a.reponseOffre==='acceptee'?'<span class="chip ok">Le candidat accepte la place</span>':a.reponseOffre==='refusee'?'<span class="chip bad">Le candidat refuse la place</span>':atExpiree(a)?'<span class="chip bad">Délai dépassé, sans réponse</span>':'<span class="chip info">En attente de sa réponse</span>'}</p>
    <div class="row">${a.reponseOffre==='acceptee'?`<button class="btn sm primary" type="button" data-at="confirmer" data-id="${x}"${dis()}>Confirmer la place</button>`:''}${a.reponseOffre==='refusee'||atExpiree(a)?`<button class="btn sm" type="button" data-at="suivant" data-id="${x}"${dis()}>Passer au suivant</button>`:''}</div>`;
  else if(!['attente','offre','acceptee'].includes(a.statut)) return '';
  const avis=S.pg.atAvis===a.id;
  return `<section class="panel" id="at-fiche"><h2>Place dans la cohorte</h2>${t}${a.statut==='acceptee'&&atCohs().length?`<p>Place dans la ${esc(atCohNom(k).toLowerCase())}.</p>`:''}
    ${avis?atAvisHTML(a):`<div class="row"><button class="btn sm ghost" type="button" id="at-fiche-avis" data-at="avis" data-id="${x}">${icon('mail')}Avis à copier</button></div>`}</section>`;
}

/* ---------- Paramètres › Élèves › Admission : cohortes, ordre et délai ---------- */
function atParamsHTML(off){
  const c=atCfg(), txt=c.cohortes.map(x=>x.nom+' ; '+x.places).join('\n');
  return `<section class="panel ps-card ps-wide" id="at-params"><h3>Cohortes et liste d’attente</h3><div class="grid2">
      <label class="field"><span>Cohortes et nombre de places (une par ligne : nom ; places)</span><textarea id="at-cohortes" rows="4" maxlength="600" placeholder="Cohorte d’août 2027 ; 24"${off}>${esc(txt)}</textarea></label>
      <div><label class="field"><span>Ordre d’arrivée sur la liste d’attente</span><select id="at-ordre"${off}><option value="date"${c.ordre==='date'?' selected':''}>Date de la demande</option><option value="note"${c.ordre==='note'?' selected':''}>Note globale des tests, puis la date</option></select></label>
      <label class="field"><span>Jours pour répondre à une offre de place</span><input type="number" id="at-delai" min="1" max="60" step="1" inputmode="numeric" value="${c.delai}"${off}></label></div></div>
    <p class="help">Quand les demandes acceptées et les offres en cours atteignent le nombre de places, une demande acceptée passe en liste d’attente. L’ordre se change ensuite à la main, dans le menu Admissions.</p></section>`;
}
/* Lu par adCfgSave : les champs de plus de config/ecole.admission (null : formulaire sans ces champs) */
function atCfgLire(f){
  const t=f.querySelector('#at-cohortes');if(!t) return null;
  const vieux=new Map(atCohs().map(c=>[c.nom.toLowerCase(),c.k])), pris=new Set(), L=[];
  for(const ligne of String(t.value).split('\n').map(x=>x.trim()).filter(Boolean)){
    const m=/^(.*?)(?:\s*[;:|]\s*(\d+))?$/.exec(ligne), nom=String(m[1]||'').trim().replace(/\s+/g,' ').slice(0,80);if(!nom) continue;
    let k=vieux.get(nom.toLowerCase())||adSlug(nom);while(pris.has(k))k+='2';pris.add(k);
    L.push({k,nom,places:Math.max(0,Math.min(999,+m[2]||0))});
  }
  const d=Math.round(+(f.querySelector('#at-delai')||{}).value||AT_DELAI);
  return {cohortes:L,ordre:(f.querySelector('#at-ordre')||{}).value==='note'?'note':'date',delai:d>=1&&d<=60?d:AT_DELAI};
}

document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-at]');if(!b||b.disabled||!isAdmin()) return;
  const k=b.dataset.at, id=b.dataset.id;
  if(k==='haut') atBouge(id,-1);
  else if(k==='bas') atBouge(id,1);
  else if(k==='trier') atTrier(b.dataset.k);
  else if(k==='appeler') atAppeler(b.dataset.k);
  else if(k==='suivant') atSuivant(id);
  else if(k==='confirmer') atConfirmer(id);
  else if(k==='avis'){S.pg.atAvis=id||'';render();const t=$(id?'#at-avis-txt':'#ad-table');if(t&&id)t.focus();}
  else if(k==='copier') atCopier();
});
