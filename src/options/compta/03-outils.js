/* ---------- Compta : les outils (retards et rappels, abandons et remboursements, attestations fiscales, rapprochement
   bancaire, export pour le comptable) et les frais des admissions ----------
   compta-rappels/<id>        un rappel de paiement noté (copié ou imprimé) { eleve | facture, date, montant, via, par, le }
   compta-abandons/<élève>    un abandon { eleve, date, mois, frac, du, paye, retenu, credit, rembourse, facture, regle, ecritures [ids], note, par, le }
   compta-banque/<id>         une ligne d’un relevé bancaire importé { lot, date, libelle, montant (+ entrée, − sortie), cle, statut ouvert|rapproche|ignore, ecriture, par, le }
   compta-reglages/ecole      fisc { numFed, numQc, adresse, signataire, tarifs [ids] }, remb { base mois|jours, duree, penMax, penPct, nonRemb [ids] },
                              retard { on, montant, pct, grace }, adm { admission, inscription, v1, v2, d1, d2 }, comptes { clé: « numéro nom » }
   Une écriture de plus : rmb (remboursement) : de l’argent rendu à un élève ou à un client ; il diminue ce qu’il a payé.
   Une facture peut venir d’une admission : { admission, eleve, frais admission|inscription|scol1|scol2 }. Elle ne s’ajoute pas
   à ce que l’élève doit (ses tarifs le disent déjà) : c’est la demande de paiement, et ses paiements vont à son compte. */
const cpoC=()=>S.data.cptCfg||{};
const cpoX=k=>S.data[k]||[];
const cpoDays=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const cpoYM=s=>String(s||'').slice(0,7).replace('-','/');
/* l’élève d’une admission acceptée, et celui d’une facture (directement ou par son admission) */
const cpAdmEl=id=>id?((byId(S.data.admissions||[],id)||{}).eleve||''):'';
const cpFEl=f=>f.eleve||cpAdmEl(f.admission);
const cpFCred=f=>sumC(cpE().filter(x=>x.type==='red'&&x.facture===f.id).map(x=>x.ttc));
const cpFDue=f=>cpFTot(f).ttc-cpFPaid(f)-cpFCred(f);
const cpAb=id=>byId(cpoX('cpAbandons'),id);
const cpoSaveCfg=async(k,v,msg)=>{const c=Object.assign({},cpoC(),{[k]:v});delete c.id;S.busy=true;render();const ok=await write(()=>DB.doc('compta-reglages/ecole').set(c),msg);S.busy=false;render();return ok;};
const cpoMoney=v=>{const t=String(v==null?'':v).trim();return t?money(t):0;};

/* ---------- Réglages des outils ---------- */
function cpoRet(){const r=cpoC().retard||{};return {on:!!r.on,montant:r.montant!=null?+r.montant:2500,pct:+r.pct||0,grace:r.grace!=null?+r.grace:10};}
function cpoRemb(){const r=cpoC().remb||{}, T=cpCfg().tarifs;
  return {base:r.base==='jours'?'jours':'mois',duree:+r.duree||10,penMax:r.penMax!=null?+r.penMax:5000,penPct:r.penPct!=null?+r.penPct:10,
    nonRemb:Array.isArray(r.nonRemb)?r.nonRemb:T.filter(t=>/non[\s-]?rembours/i.test(t.nom)).map(t=>t.id)};}
function cpoFiscC(){const f=cpoC().fisc||{}, T=cpCfg().tarifs, a=String(cfg().adresse||'').split('·')[0].replace(/^[^:]*:\s*/,'').trim();
  return {numFed:f.numFed||'',numQc:f.numQc||'',adresse:f.adresse!=null&&f.adresse!==''?f.adresse:a,signataire:f.signataire||'',
    tarifs:Array.isArray(f.tarifs)?f.tarifs:T.filter(t=>/scolarit|inscri|s[ée]lection/i.test(t.nom)&&!/admission/i.test(t.nom)).map(t=>t.id)};}
function cpoAdmC(){const a=cpoC().adm||{}, sc=cpCfg().tarifs.find(t=>/scolarit/i.test(t.nom)), E=sc?(sc.ech||[]).filter(y=>y.date).sort((x,y)=>x.date.localeCompare(y.date)):[];
  const half=sc?Math.round(+sc.montant/2):1162500;
  return {admission:a.admission!=null?+a.admission:5000,inscription:a.inscription!=null?+a.inscription:20000,v1:a.v1!=null?+a.v1:half,v2:a.v2!=null?+a.v2:half,
    d1:a.d1||(E[0]||{}).date||cfg().debut||'',d2:a.d2||(E[1]||{}).date||''};}
const CP_CPT=[['banque','1010 Banque'],['clients','1200 Comptes clients (élèves et clients)'],['tpsR','1191 TPS à recevoir'],['tvqR','1192 TVQ à recevoir'],['tps','2310 TPS à payer'],['tvq','2320 TVQ à payer'],
  ['rev:frais','4010 Frais des élèves'],['rev:factures','4020 Contrats de formation'],['rev:subv','4030 Subventions'],['rev:autres','4090 Autres revenus'],
  ['red','4910 Réductions et notes de crédit'],['rmb','4920 Remboursements'],
  ['dep:salaires','5010 Salaires des instructeurs'],['dep:materiel','5020 Matériel et équipement'],['dep:conso','5030 Consommables'],['dep:entretien','5040 Entretien et réparations'],
  ['dep:examens','5050 Frais d’examens'],['dep:admin','5060 Administration'],['dep:autres','5090 Autres dépenses']];
/* Les comptes de l’export : ceux de départ, puis les postes ajoutés par l’école (leur nom, en attendant un numéro) */
const cpoCpts=()=>{const L=CP_CPT.slice();for(const [p,t] of [['rev:','rev'],['dep:','dep']]) for(const [k,l] of cpPostes(t)) if(!L.some(x=>x[0]===p+k)) L.push([p+k,l]);return L;};
const cpoCpt=k=>{const o=cpoC().comptes||{}, b=CP_CPT.find(x=>x[0]===k);return o[k]||(b?b[1]:/^(rev|dep):/.test(k)?cpPoste(k.slice(0,3),k.slice(4)):k);};

/* ---------- Parts dues d’un élève : chaque échéance des tarifs et chaque frais ajouté, par date ---------- */
function cpoParts(e,f){
  const deb=cfg().debut||todayISO(), P=[];
  f.T.forEach((t,i)=>{const m=+t.montant||0, ech=(t.ech||[]).filter(y=>y.date&&+y.pct>0).sort((a,b)=>a.date.localeCompare(b.date));
    if(!ech.length){P.push({date:deb,m,t:t.id,nom:t.nom,o:i});return;}
    let acc=0;ech.forEach((y,j)=>{const part=j===ech.length-1?m-acc:Math.round(m*(+y.pct)/100);acc+=part;P.push({date:y.date,m:part,t:t.id,nom:t.nom,o:i});});});
  f.E.filter(x=>x.type==='chg').forEach(x=>P.push({date:x.date,m:+x.ttc||0,t:'',nom:x.libelle||'Frais ajouté',o:99}));
  return P.sort((a,b)=>a.date.localeCompare(b.date)||a.o-b.o);
}

/* ---------- 3. Retards et rappels ---------- */
function cpoLateEl(e){
  const f=cpFee(e);if(f.etat!=='retard') return null;
  let cover=f.paid+f.red, first=null;
  for(const p of cpoParts(e,f)){if(cover>=p.m){cover-=p.m;continue;}first=p;break;}
  const ech=first?first.date:'', jours=ech?Math.max(0,cpoDays(ech,todayISO())):0;
  const rp=cpoX('cpRappels').filter(r=>r.eleve===e.id).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0]||null;
  const frais=cpE().some(x=>x.eleve===e.id&&x.type==='chg'&&x.retard&&x.ech===ech);
  return {k:'el',id:e.id,nom:e.nom,sous:gName(e.groupe),montant:f.retard,solde:f.solde,ech,jours,rappel:rp,frais,e,f};
}
function cpoLateF(f){
  if(cpFState(f)!=='retard') return null;
  const rp=cpoX('cpRappels').filter(r=>r.facture===f.id).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0]||null, du=cpFDue(f);
  return {k:'fact',id:f.id,nom:f.client||'',sous:'Facture '+(f.num||''),montant:du,solde:du,ech:f.echeance||'',jours:f.echeance?Math.max(0,cpoDays(f.echeance,todayISO())):0,rappel:rp,f};
}
const cpoLates=()=>S.data.eleves.map(cpoLateEl).filter(Boolean).sort((a,b)=>b.jours-a.jours||b.montant-a.montant);
const cpoLatesF=()=>cpFacts().map(cpoLateF).filter(Boolean);
const cpoFeeAmt=L=>{const r=cpoRet();return r.montant+Math.round(L.montant*r.pct/100);};
function cpoRetards(){
  const L=cpoLates(), F=cpoLatesF(), R=cpoRet(), lastRp=x=>x.rappel?`${esc(shortDate(parse(x.rappel.date)))} ${parse(x.rappel.date).getFullYear()}`:'<span class="muted">Aucun</span>';
  const rows=L.map(x=>`<tr id="cpo-l-${esc(x.id)}"><td><button class="link" type="button" data-act="ca-el" data-id="${esc(x.id)}">${esc(x.nom)}</button><small class="tb-sub">${esc(x.sous)}</small></td><td class="num"><b>${esc(fmtM(x.montant))}</b></td><td>${x.ech?esc(shortDate(parse(x.ech)))+' '+parse(x.ech).getFullYear():'—'}</td><td class="num">${x.jours}</td><td>${lastRp(x)}</td>
    <td class="r"><button class="btn sm" type="button" data-act="cpo-rp" data-t="el" data-id="${esc(x.id)}">Rappel</button>${R.on&&x.jours>R.grace&&!x.frais?` <button class="btn sm ghost" type="button" id="cpo-fee-${esc(x.id)}" data-act="cpo-fee" data-id="${esc(x.id)}"${dis()}>Frais de retard ${esc(fmtM(cpoFeeAmt(x)))}</button>`:x.frais?' <span class="chip off">Frais de retard ajoutés</span>':''}</td></tr>`).join('');
  const frows=F.map(x=>`<tr><td><button class="link" type="button" data-act="ca-fact" data-id="${esc(x.id)}">${esc(x.sous)}</button><small class="tb-sub">${esc(x.nom)}</small></td><td class="num"><b>${esc(fmtM(x.montant))}</b></td><td>${x.ech?esc(shortDate(parse(x.ech)))+' '+parse(x.ech).getFullYear():'—'}</td><td class="num">${x.jours}</td><td>${lastRp(x)}</td><td class="r"><button class="btn sm" type="button" data-act="cpo-rp" data-t="fact" data-id="${esc(x.id)}">Rappel</button></td></tr>`).join('');
  const head='<thead><tr><th>Élève</th><th class="num">En retard</th><th>Échéance manquée</th><th class="num">Jours</th><th>Dernier rappel</th><th class="r"><span class="vh">Actions</span></th></tr></thead>';
  return `<div class="notice${L.length+F.length?' warn':''}" id="cpo-ret-n"><p><b>${pl(L.length,'élève','élèves')} et ${pl(F.length,'facture','factures')} en retard</b> · ${esc(fmtM(sumC(L.map(x=>x.montant))+sumC(F.map(x=>x.montant))))} à recevoir. Un rappel se copie (courriel, texto) ou s’imprime ; il est noté avec sa date.</p>${L.length+F.length?`<button class="btn sm" type="button" id="cpo-rp-all" data-act="cpo-rp-all"${dis()}>${icon('print')}Imprimer tous les rappels</button>`:''}</div>
    <section class="panel u-mt12"><h2>Élèves</h2>${L.length?`<div class="tbl-wrap"><table class="tbl stack cp-tbl" id="cpo-ret-el">${head}<tbody>${rows}</tbody></table></div>`:'<p class="help">Aucun élève en retard de paiement.</p>'}</section>
    <section class="panel u-mt12"><h2>Factures</h2>${F.length?`<div class="tbl-wrap"><table class="tbl stack cp-tbl" id="cpo-ret-f">${head.replace('Élève','Facture')}<tbody>${frows}</tbody></table></div>`:'<p class="help">Aucune facture en retard.</p>'}</section>
    <details class="panel u-mt12 cp-det"${R.on?' open':''}><summary>Frais de retard (${R.on?'activés':'désactivés'})</summary><form data-form="cpo-retard" novalidate>
      <label class="ps-chk"><input type="checkbox" id="cpo-rt-on"${R.on?' checked':''}><span><b>Proposer des frais de retard</b><small>Ajoutés à la main, élève par élève, une fois par échéance manquée, après le délai de grâce. Vérifiez qu’ils sont prévus au contrat de l’élève.</small></span></label>
      <div class="grid2"><label class="field"><span>Montant fixe ($)</span><input id="cpo-rt-m" inputmode="decimal" value="${esc(moneyIn(R.montant))}"></label><label class="field"><span>Plus un pourcentage du retard (%)</span><input id="cpo-rt-p" inputmode="decimal" value="${esc(String(R.pct).replace('.',','))}"></label>
      <label class="field"><span>Délai de grâce (jours)</span><input id="cpo-rt-g" type="number" min="0" step="1" inputmode="numeric" value="${esc(R.grace)}"></label></div>
      <div class="row"><button class="btn primary" type="submit" id="cpo-rt-save"${dis()}>Enregistrer</button></div></form></details>`;
}
function cpoRpText(t,id){
  const c=cfg(), sig=[c.nom,c.tel,c.courriel].filter(Boolean).join(' · '), modes=cpCfg().modes.join(', ');
  if(t==='fact'){const f=byId(S.data.factures||[],id), x=f&&cpoLateF(f);if(!x) return null;
    return {x,titre:'Rappel · facture '+(f.num||''),txt:`Objet : Rappel de paiement · facture ${f.num||''}\n\nBonjour,\n\nSelon nos registres, la facture ${f.num||''} du ${f.date?longDate(parse(f.date)):''} était payable le ${x.ech?longDate(parse(x.ech)):''}. Le solde de ${fmtM(x.montant)} n’a pas encore été reçu (${pl(x.jours,'jour','jours')} de retard).\n\nMerci d’effectuer le paiement dès que possible (${modes}). Si le paiement a déjà été fait, merci de ne pas tenir compte de ce rappel.\n\n${sig}`};}
  const e=byId(S.data.eleves,id), x=e&&cpoLateEl(e);if(!x) return null;
  return {x,titre:'Rappel · '+e.nom,txt:`Objet : Rappel de paiement · ${c.nom||''}\n\nBonjour ${e.nom},\n\nSelon nos registres, un montant de ${fmtM(x.montant)} est en retard sur votre compte${x.ech?` depuis le ${longDate(parse(x.ech))} (${pl(x.jours,'jour','jours')})`:''}. Le solde total de votre compte est de ${fmtM(x.solde)}.${cpoRet().on?` Des frais de retard de ${fmtM(cpoFeeAmt(x))} peuvent s’ajouter après ${pl(cpoRet().grace,'jour','jours')}.`:''}\n\nMerci d’effectuer votre paiement dès que possible (${modes}) ou de communiquer avec l’administration pour une entente. Si vous avez déjà payé, merci de ne pas tenir compte de ce rappel.\n\n${sig}`};
}
function cpoRpDrawer(d){
  const r=cpoRpText(d.t,d.id);if(!r) return goneHTML('Retard');
  return dTop('Rappel de paiement',esc(r.x.nom),esc(r.x.sous))+`<div class="dr-body"><label class="field"><span>Texte du rappel (modifiable avant de le copier)</span><textarea id="cpo-rp-txt" rows="14" class="cpo-txt">${esc(r.txt)}</textarea></label>
    <div class="row"><button class="btn primary" type="button" id="cpo-rp-copy" data-act="cpo-rp-copy"${dis()}>${icon('copy')}Copier et noter le rappel</button><button class="btn" type="button" id="cpo-rp-pr" data-act="cpo-rp-pr"${dis()}>${icon('print')}Imprimer et noter</button><button class="btn ghost" type="button" data-act="close">Fermer</button></div>
    <p class="help u-mt8">${r.x.rappel?`Dernier rappel le ${esc(longDate(parse(r.x.rappel.date)))}.`:'Aucun rappel encore.'} Le site n’envoie rien lui-même : collez le texte dans votre courriel.</p></div>`;
}
const cpoRpLog=(x,via)=>col('compta-rappels').doc(cpId('r')).set({[x.k==='fact'?'facture':'eleve']:x.id,date:todayISO(),montant:x.montant,via,par:whoAmI(),le:new Date().toISOString()});
const cpoRpPage=(titre,txt)=>`<section class="pr-page">${prHead('Rappel de paiement',esc(titre)+' · '+esc(longDate(new Date())))}<div class="cpo-pr-txt">${esc(txt).replace(/\n/g,'<br>')}</div>${prFoot()}</section>`;
async function cpoCopy(txt){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(txt);return true;}}catch(e){}
  try{const t=$('#cpo-rp-txt');if(t){t.select();return document.execCommand('copy');}}catch(e){}
  return false;
}

/* ---------- 2. Abandons et remboursements ----------
   Règle proposée, réglable, À VÉRIFIER : les tarifs non remboursables sont retenus en entier ; les autres au prorata de la
   formation donnée (mois commencés sur la durée, ou jours), plus une pénalité égale au moindre de penMax et de penPct % des
   services non fournis. Avant le début de la formation, seule la pénalité est retenue. */
function cpRembCalc(e,date){
  const R=cpoRemb(), f=cpFee(e), c=cfg(), deb=c.debut||'', fin=c.fin||'';
  let frac=0, mois=0;
  if(deb&&date>=deb){
    if(R.base==='jours'&&fin>deb) frac=Math.min(1,(cpoDays(deb,date)+1)/(cpoDays(deb,fin)+1));
    else{const a=parse(deb), b=parse(date);mois=Math.min(R.duree,(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()+1);frac=Math.min(1,mois/R.duree);}
  }
  const lignes=f.T.map(t=>{const nr=R.nonRemb.includes(t.id), m=+t.montant||0;return {nom:t.nom,m,nr,fourni:nr?m:Math.round(m*frac)};});
  const chg=sumC(f.E.filter(x=>x.type==='chg').map(x=>x.ttc)), nonFourni=sumC(lignes.filter(l=>!l.nr).map(l=>l.m-l.fourni));
  const pen=Math.min(R.penMax,Math.round(nonFourni*R.penPct/100)), net=f.du-f.red;
  const retenu=Math.max(0,Math.min(net,sumC(lignes.map(l=>l.fourni))+chg+pen));
  return {R,f,frac,mois,lignes,chg,pen,nonFourni,net,retenu,credit:Math.max(0,net-retenu),rembourse:Math.max(0,f.paid-retenu),reste:Math.max(0,retenu-f.paid),avant:!deb||date<deb};
}
function cpoAbandons(){
  const A=cpoX('cpAbandons').slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))), R=cpoRemb(), T=cpCfg().tarifs;
  const pick=`<div class="inline-add"><label class="field"><span>Un élève quitte la formation</span><select id="cpo-ab-el"><option value="">Choisir l’élève</option>${sortElsByClass(S.data.eleves).filter(e=>!cpAb(e.id)).map(e=>`<option value="${esc(e.id)}">${esc(e.nom)} · ${esc(gName(e.groupe))}</option>`).join('')}</select></label><button class="btn primary" type="button" id="cpo-ab-go" data-act="cpo-ab-go">Calculer le remboursement</button></div>`;
  const rows=A.map(a=>{const e=byId(S.data.eleves,a.eleve);return `<tr><td>${e?`<button class="link" type="button" data-act="ca-el" data-id="${esc(e.id)}">${esc(e.nom)}</button>`:esc(a.nom||a.eleve)}</td><td>${esc(longDate(parse(a.date)))}</td><td class="num">${esc(fmtM(a.retenu))}</td><td class="num">${esc(fmtM(a.credit))}</td><td class="num"><b>${esc(fmtM(a.rembourse))}</b></td>
    <td class="r"><button class="btn sm ghost" type="button" data-act="cpo-ab-pr" data-id="${esc(a.id)}">${icon('print')}Note de crédit</button><button class="btn sm ghost" type="button" data-act="cpo-ab-undo" data-id="${esc(a.id)}"${dis()}>Annuler l’abandon</button></td></tr>`;}).join('');
  return `<div class="notice warn" id="cpo-ab-n"><p><b>Règle à vérifier.</b> Le calcul proposé est une règle simple et réglable : les frais non remboursables sont retenus, le reste au prorata de la formation donnée, plus une pénalité (le moindre de ${esc(fmtM(R.penMax))} et de ${esc(String(R.penPct).replace('.',','))} % des services non fournis). Vérifiez-la avec la Loi sur l’enseignement privé, le contrat de l’élève et votre comptable ; chaque montant reste modifiable avant d’enregistrer.</p></div>
    <section class="panel u-mt12">${pick}</section>
    <section class="panel u-mt12"><h2>Abandons</h2>${A.length?`<div class="tbl-wrap"><table class="tbl stack cp-tbl" id="cpo-ab-t"><thead><tr><th>Élève</th><th>Date</th><th class="num">Retenu</th><th class="num">Note de crédit</th><th class="num">Remboursé</th><th class="r"><span class="vh">Actions</span></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="help">Aucun abandon.</p>'}</section>
    <details class="panel u-mt12 cp-det"><summary>Règle de calcul</summary><form data-form="cpo-remb" novalidate><div class="grid2">
      <label class="field"><span>Prorata selon</span><select id="cpo-rb-base"><option value="mois"${R.base==='mois'?' selected':''}>Les mois commencés</option><option value="jours"${R.base==='jours'?' selected':''}>Les jours écoulés</option></select></label>
      <label class="field"><span>Durée de la formation (mois)</span><input id="cpo-rb-d" type="number" min="1" max="36" step="1" inputmode="numeric" value="${esc(R.duree)}"></label>
      <label class="field"><span>Pénalité : au plus ($)</span><input id="cpo-rb-m" inputmode="decimal" value="${esc(moneyIn(R.penMax))}"></label>
      <label class="field"><span>ou ce % des services non fournis</span><input id="cpo-rb-p" inputmode="decimal" value="${esc(String(R.penPct).replace('.',','))}"></label></div>
      <fieldset><legend>Tarifs non remboursables</legend>${T.length?T.map(t=>`<label class="ck"><input type="checkbox" data-cpo-nr="${esc(t.id)}"${R.nonRemb.includes(t.id)?' checked':''}><span>${esc(t.nom)} · ${esc(fmtM(t.montant))}</span></label>`).join(''):'<p class="help">Aucun tarif.</p>'}</fieldset>
      <div class="row u-mt8"><button class="btn primary" type="submit" id="cpo-rb-save"${dis()}>Enregistrer la règle</button></div></form></details>`;
}
function cpoAbDrawer(d){
  const e=byId(S.data.eleves,d.id);if(!e) return goneHTML('Élève');
  const date=d.date||todayISO(), c=cpRembCalc(e,date), fs=cpFacts().filter(f=>cpFEl(f)===e.id&&f.statut!=='annulee'), ret=d.ret!=null?d.ret:c.retenu;
  const tr=(l,v,cls)=>`<tr><th colspan="2">${l}</th><td class="num ${cls||''}">${v}</td></tr>`;
  return dTop('Abandon et remboursement',esc(e.nom),esc(gName(e.groupe)))
    +`<form class="dr-body" data-form="ca-abandon" novalidate><div class="notice warn"><p>Calcul proposé selon la règle des réglages : <b>à vérifier</b> avant d’enregistrer.</p></div>
      <div class="grid2">${cpField('cab-date','Date de l’abandon',date,'type="date"')}<p class="help">${c.avant?'Avant le début de la formation : seule la pénalité est retenue.':c.R.base==='mois'?`${pl(c.mois,'mois commencé','mois commencés')} sur ${c.R.duree} (${Math.round(c.frac*100)} %)`:`${Math.round(c.frac*100)} % de la formation donnée`}</p></div>
      <table class="tbl cp-lines" id="cab-calc"><thead><tr><th>Tarif</th><th class="num">Montant</th><th class="num">Retenu</th></tr></thead><tbody>${c.lignes.map(l=>`<tr><td>${esc(l.nom)}${l.nr?' <span class="chip off">non remboursable</span>':''}</td><td class="num">${esc(fmtM(l.m))}</td><td class="num">${esc(fmtM(l.fourni))}</td></tr>`).join('')}
        ${c.chg?`<tr><td>Frais ajoutés au compte</td><td class="num">${esc(fmtM(c.chg))}</td><td class="num">${esc(fmtM(c.chg))}</td></tr>`:''}<tr><td>Pénalité (services non fournis : ${esc(fmtM(c.nonFourni))})</td><td></td><td class="num">${esc(fmtM(c.pen))}</td></tr></tbody>
        <tfoot>${tr('Total dû (après réductions)',esc(fmtM(c.net)))}${tr('Retenu par l’école',`<b>${esc(fmtM(c.retenu))}</b>`)}${tr('Déjà payé',esc(fmtM(c.f.paid)))}${tr('Note de crédit (ce qui n’est plus dû)',esc(fmtM(c.credit)))}${tr('À rembourser',`<b>${esc(fmtM(c.rembourse))}</b>`)}${c.reste?tr('Encore dû par l’élève',esc(fmtM(c.reste)),'bad-t'):''}</tfoot></table>
      <div class="grid2">${cpField('cab-ret','Montant retenu ($)',moneyIn(ret),'inputmode="decimal" autocomplete="off"')}${cpField('cab-rmb','Remboursement ($)',moneyIn(d.rmb!=null?d.rmb:Math.max(0,c.f.paid-ret)),'inputmode="decimal" autocomplete="off"')}</div>
      <div class="grid2">${cpModes('cab-mode',(cpCfg().modes.includes('Virement')?'Virement':''))}<label class="field"><span>Facture liée (facultatif)</span><select id="cab-fact"><option value="">Aucune</option>${fs.map(f=>`<option value="${esc(f.id)}">${esc(f.num)} · ${esc(fmtM(cpFTot(f).ttc))}</option>`).join('')}</select></label></div>
      ${cpField('cab-note','Note (facultatif)','','maxlength="160" autocomplete="off" placeholder="Ex. raison de l’abandon, entente"')}
      <div class="row"><button class="btn primary" type="submit" id="cab-save"${dis()}>Enregistrer l’abandon</button><button class="btn ghost" type="button" data-act="ca-el" data-id="${esc(e.id)}">Annuler</button></div>
      <p class="help">Enregistrer inscrit une note de crédit (ce qui n’est plus dû) et, s’il y a lieu, le remboursement (de l’argent qui sort), liés à l’élève${fs.length?' et à la facture choisie':''}. Le remboursement lui-même (chèque, virement) se fait à la banque.</p></form>`;
}
async function cpoAbSave(f){
  const d=S.dr, e=byId(S.data.eleves,d.id);if(!e) return;
  const q=id=>f.querySelector('#'+id), date=q('cab-date').value||todayISO(), c=cpRembCalc(e,date), ret=money(q('cab-ret').value.trim()||'0'), rmb=money(q('cab-rmb').value.trim()||'0');
  if(ret==null||rmb==null){toast('Indiquez des montants valides.','bad');return;}
  if(ret>c.net){toast('Le montant retenu dépasse ce que l’élève doit.','bad');return;}
  if(rmb>c.f.paid){toast('Le remboursement dépasse ce que l’élève a payé.','bad');return;}
  const credit=Math.max(0,c.net-ret), fact=q('cab-fact').value, note=q('cab-note').value.trim(), ids=[], fns=[];
  if(credit){const id=cpId('e');ids.push(id);fns.push(()=>col('compta').doc(id).set(cpEntry({date,type:'red',poste:'frais',ht:credit,ttc:credit,eleve:e.id,facture:fact,abandon:true,libelle:'Note de crédit · abandon · '+e.nom,note:note||'Abandon le '+date})));}
  if(rmb){const id=cpId('e');ids.push(id);fns.push(()=>col('compta').doc(id).set(cpEntry({date:todayISO()<date?date:todayISO(),type:'rmb',poste:'frais',ht:rmb,ttc:rmb,eleve:e.id,facture:fact,mode:q('cab-mode').value,abandon:true,libelle:'Remboursement · '+e.nom,note})));}
  fns.push(()=>col('compta-abandons').doc(e.id).set({eleve:e.id,nom:e.nom,date,mois:c.mois,frac:Math.round(c.frac*1000)/1000,du:c.net,paye:c.f.paid,retenu:ret,credit,rembourse:rmb,facture:fact,note,ecritures:ids,regle:{base:c.R.base,duree:c.R.duree,penMax:c.R.penMax,penPct:c.R.penPct},par:whoAmI(),le:new Date().toISOString()}));
  if(await runAll(fns,'Abandon enregistré')){S.dr={kind:'cpt',mode:'eleve',id:e.id,uid:S.dr.uid};render();}
}
async function cpoAbUndo(id){
  const a=cpAb(id);if(!a) return;
  await runAll((a.ecritures||[]).filter(x=>byId(cpE(),x)).map(x=>()=>col('compta').doc(x).delete()).concat([()=>col('compta-abandons').doc(id).delete()]),'Abandon annulé');
}
async function cpoAbPrint(id){
  const a=cpAb(id);if(!a) return;
  const e=byId(S.data.eleves,a.eleve)||{nom:a.nom||'',groupe:''}, f=a.facture?byId(S.data.factures||[],a.facture):null, tr=(l,v)=>`<tr><th>${l}</th><td>${v}</td></tr>`;
  const body=`<section class="pr-page">${prHead('Note de crédit et remboursement',esc(e.nom)+(e.groupe?' · '+esc(gName(e.groupe)):''))}<table class="pr-t"><tbody>${tr('Date de l’abandon',esc(longDate(parse(a.date))))}${f?tr('Facture liée',esc(f.num||'')):''}${tr('Total dû (après réductions)',esc(fmtM(a.du)))}${tr('Retenu par l’école',esc(fmtM(a.retenu)))}${tr('Déjà payé',esc(fmtM(a.paye)))}${tr('Note de crédit',esc(fmtM(a.credit)))}${tr('Remboursement',`<b>${esc(fmtM(a.rembourse))}</b>`)}${Math.max(0,a.retenu-a.paye)?tr('Encore dû',esc(fmtM(a.retenu-a.paye))):''}</tbody></table>
    <p class="pr-note">Calcul : ${a.regle&&a.regle.base==='jours'?'prorata des jours de formation donnés':`${pl(+a.mois||0,'mois commencé','mois commencés')} sur ${a.regle?a.regle.duree:10}`}, frais non remboursables retenus, pénalité au plus ${esc(fmtM(a.regle?a.regle.penMax:5000))} ou ${esc(String(a.regle?a.regle.penPct:10).replace('.',','))} % des services non fournis.${a.note?' '+esc(a.note):''}</p>
    <div class="pr-sign"><span>Le ${esc(longDate(new Date()))}</span><span>Signature : ______________________________</span></div>${prFoot()}</section>`;
  await printDoc('Note de crédit · '+e.nom,body,false,'note-credit-'+prSlug(e.nom));
}

/* ---------- 1. Attestations fiscales : T2202 (fédéral) et Relevé 8 (Québec) ----------
   Mois et sessions : la période de la formation (début et fin de l’année scolaire, ou la date d’abandon) dans l’année civile.
   Frais admissibles payés pour l’année : les paiements (moins les remboursements) couvrent les parts dues dans l’ordre des
   échéances, après les réductions (retirées des dernières parts) ; on additionne les parts admissibles couvertes dont
   l’échéance tombe dans l’année. */
function cpFisc(e,yr){
  const F=cpoFiscC(), f=cpFee(e), ab=cpAb(e.id), c=cfg(), deb=c.debut||'', fin=ab&&ab.date?ab.date:(c.fin||'');
  const d0=deb>yr+'-01-01'?deb:yr+'-01-01', d1=fin&&fin<yr+'-12-31'?fin:yr+'-12-31';
  let mois=0, sessions=0;
  if(deb&&fin&&d0<=d1){const a=parse(d0), b=parse(d1);mois=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()+1;
    sessions=[['01','04'],['05','07'],['08','12']].filter(([m0,m1])=>d0.slice(5,7)<=m1&&d1.slice(5,7)>=m0).length;}
  const P=cpoParts(e,f).map(p=>Object.assign({},p));
  let r=f.red;for(let i=P.length-1;i>=0&&r>0;i--){const t=Math.min(r,P[i].m);P[i].m-=t;r-=t;}
  let cover=Math.max(0,f.paid), elig=0, tot=0;
  for(const p of P){const t=Math.min(cover,p.m);cover-=t;if(F.tarifs.includes(p.t)&&p.date.slice(0,4)===String(yr)){elig+=t;tot+=p.m;}}
  return {mois:mois>0?mois:0,sessions,du:mois>0?d0:'',au:mois>0?d1:'',elig,tot,ab};
}
const cpoFiscYears=()=>{const c=cfg(), s=new Set();if(c.debut)s.add(+c.debut.slice(0,4));if(c.fin)s.add(+c.fin.slice(0,4));for(const x of cpE())if(x.eleve&&x.date)s.add(+String(x.date).slice(0,4));return [...s].filter(Boolean).sort((a,b)=>b-a);};
const cpoFiscY=()=>{const Y=cpoFiscYears(), d=new Date(), def=d.getMonth()<3?d.getFullYear()-1:d.getFullYear();return Y.includes(+S.pg.cfy)?+S.pg.cfy:Y.includes(def)?def:(Y[0]||def);};
const cpoFiscRows=yr=>sortElsByClass(S.data.eleves).map(e=>({e,x:cpFisc(e,yr)})).filter(r=>r.x.mois||r.x.elig);
function cpoFiscPage(){
  const yr=cpoFiscY(), F=cpoFiscC(), T=cpCfg().tarifs, L=cpoFiscRows(yr), miss=!F.numFed||!F.numQc;
  const rows=L.map(({e,x})=>`<tr><td><button class="link" type="button" data-act="ca-el" data-id="${esc(e.id)}">${esc(e.nom)}</button>${x.ab?' <span class="chip off">Abandon</span>':''}<small class="tb-sub">${esc(gName(e.groupe))}</small></td><td>${x.du?esc(cpoYM(x.du)+' à '+cpoYM(x.au)):'—'}</td><td class="num">${x.mois}</td><td class="num">${x.sessions}</td><td class="num"><b>${esc(fmtM(x.elig))}</b></td><td class="r"><button class="btn sm ghost" type="button" data-act="cpo-fi-pr" data-id="${esc(e.id)}">${icon('print')}T2202 et Relevé 8</button></td></tr>`).join('');
  return `<div class="notice warn" id="cpo-fi-n"><p><b>Document de préparation, pas la transmission officielle.</b> Les feuillets T2202 (Agence du revenu du Canada) et Relevé 8 (Revenu Québec) doivent être produits et transmis par l’école par les services électroniques de l’ARC et de Revenu Québec. Cette page prépare les montants et imprime une copie pour l’élève. Le numéro d’assurance sociale n’est jamais conservé : une ligne est laissée pour l’écrire à la main.</p></div>
    <div class="toolbar u-mt12"><label class="field"><span>Année civile</span><select id="cpo-fi-y">${cpoFiscYears().map(y=>`<option value="${y}"${y===yr?' selected':''}>${y}</option>`).join('')}</select></label><span class="grow"></span><button class="btn" type="button" id="cpo-fi-csv" data-act="cpo-fi-csv">${icon('down')}Exporter</button><button class="btn primary" type="button" id="cpo-fi-all" data-act="cpo-fi-all"${L.length?'':' disabled'}>${icon('print')}Tout imprimer (${L.length})</button></div>
    ${miss?`<p class="help bad-t">Indiquez les numéros d’établissement (ARC et Revenu Québec) dans « Établissement » plus bas.</p>`:''}
    <div class="tbl-wrap"><table class="tbl stack cp-tbl" id="cpo-fi-t"><thead><tr><th>Élève</th><th>Période</th><th class="num">Mois à temps plein</th><th class="num">Sessions</th><th class="num">Frais admissibles payés</th><th class="r"><span class="vh">Actions</span></th></tr></thead><tbody>${rows||`<tr><td colspan="6" class="muted">Aucun élève en formation en ${yr}.</td></tr>`}</tbody>
      <tfoot><tr><th colspan="4">${pl(L.length,'élève','élèves')}</th><th class="num">${esc(fmtM(sumC(L.map(r=>r.x.elig))))}</th><td class="tf-empty"></td></tr></tfoot></table></div>
    <p class="help u-mt8">Frais admissibles : les tarifs cochés plus bas (scolarité et inscription), pas l’uniforme, l’équipement ni les autres frais. Chaque part compte pour l’année de son échéance, une fois payée ; les remboursements et les notes de crédit la diminuent. Formation à temps plein ; à vérifier avec votre comptable.</p>
    <details class="panel u-mt12 cp-det"${miss?' open':''}><summary>Établissement</summary><form data-form="cpo-fisc" novalidate><div class="grid2">
      ${cpField('cpo-fi-fed','Numéro de compte de l’établissement (ARC, T2202)',F.numFed,'maxlength="30" autocomplete="off"')}${cpField('cpo-fi-qc','Numéro d’identification de l’établissement (Revenu Québec, Relevé 8)',F.numQc,'maxlength="30" autocomplete="off"')}</div>
      ${cpField('cpo-fi-adr','Adresse de l’établissement',F.adresse,'maxlength="160" autocomplete="off"')}${cpField('cpo-fi-sig','Personne autorisée (nom et titre)',F.signataire,'maxlength="80" autocomplete="off"')}
      <fieldset><legend>Tarifs admissibles</legend>${T.length?T.map(t=>`<label class="ck"><input type="checkbox" data-cpo-fi="${esc(t.id)}"${F.tarifs.includes(t.id)?' checked':''}><span>${esc(t.nom)} · ${esc(fmtM(t.montant))}</span></label>`).join(''):'<p class="help">Aucun tarif.</p>'}</fieldset>
      <div class="row u-mt8"><button class="btn primary" type="submit" id="cpo-fi-save"${dis()}>Enregistrer</button></div></form></details>`;
}
function cpoFiscHTML(e,yr){
  const x=cpFisc(e,yr), F=cpoFiscC(), c=cfg(), sig=`<div class="pr-sign"><span>${F.signataire?esc(F.signataire):'Personne autorisée : ______________________'}</span><span>Signature : ______________________ · Date : ____________</span></div>`;
  const warn=org=>`<p class="cpf-warn">Document de préparation et copie pour l’élève : ce n’est pas le feuillet officiel. L’école transmet la déclaration par voie électronique à ${org}.</p>`;
  const etab=num=>`<h3 class="cpf-h">Établissement d’enseignement</h3><table class="pr-t"><tbody><tr><th>Nom</th><td>${esc(c.nom||'')}</td></tr><tr><th>Adresse</th><td>${esc(F.adresse||'')}</td></tr><tr><th>${num[0]}</th><td>${num[1]?esc(num[1]):'______________________'}</td></tr><tr><th>Programme</th><td>${esc(c.programme||'')}</td></tr></tbody></table>`;
  const el=`<h3 class="cpf-h">Élève</h3><table class="pr-t"><tbody><tr><th>Nom</th><td>${esc(e.nom)}</td></tr><tr><th>Adresse</th><td>${e.adresse?esc(e.adresse):'<span class="cpf-line"></span>'}</td></tr><tr><th>Numéro d’assurance sociale</th><td><span class="cpf-line">à écrire à la main (non conservé)</span></td></tr>${e.numero!=null&&e.numero!==''?`<tr><th>Numéro d’élève</th><td>${esc(e.numero)}</td></tr>`:''}</tbody></table>`;
  const t2202=`<section class="pr-page">${prHead('T2202 · Certificat pour frais de scolarité et d’inscription',`Année ${yr} · copie de préparation`)}${warn('l’Agence du revenu du Canada (ARC)')}${etab(['Numéro de compte (ARC)',F.numFed])}${el}
    <h3 class="cpf-h">Sessions</h3><table class="pr-t"><thead><tr><th>Période (de AAAA/MM à AAAA/MM)</th><th>Mois à temps partiel</th><th>Mois à temps plein</th><th>Frais de scolarité admissibles</th></tr></thead><tbody><tr><td>${x.du?esc(cpoYM(x.du)+' à '+cpoYM(x.au)):'—'}</td><td>0</td><td>${x.mois}</td><td>${esc(fmtM(x.elig))}</td></tr></tbody>
      <tfoot><tr><th>Totaux</th><td>0</td><td>${x.mois}</td><td><b>${esc(fmtM(x.elig))}</b></td></tr></tfoot></table>
    <p class="pr-note">Frais admissibles payés pour l’année ${yr} : scolarité et inscription. L’uniforme, l’équipement et les autres frais n’y sont pas.${x.ab?' Abandon le '+esc(longDate(parse(x.ab.date)))+'.':''}</p>${sig}${prFoot()}</section>`;
  const rl8=`<section class="pr-page">${prHead('Relevé 8 · Montant pour études postsecondaires',`Année ${yr} · copie de préparation`)}${warn('Revenu Québec')}${etab(['Numéro d’identification (Revenu Québec)',F.numQc])}${el}
    <h3 class="cpf-h">Études</h3><table class="pr-t"><tbody><tr><th>Période d’études dans l’année</th><td>${x.du?esc(cpoYM(x.du)+' à '+cpoYM(x.au)):'—'}</td></tr><tr><th>Nombre de sessions à temps plein</th><td>${x.sessions}</td></tr><tr><th>Nombre de mois à temps plein</th><td>${x.mois}</td></tr><tr><th>Frais de scolarité ou d’examen admissibles payés pour l’année</th><td><b>${esc(fmtM(x.elig))}</b></td></tr></tbody></table>
    <p class="pr-note">Sessions comptées : hiver (janvier à avril), été (mai à juillet) et automne (août à décembre), dès que la formation y touche. À vérifier avec le guide du Relevé 8 de Revenu Québec.</p>${sig}${prFoot()}</section>`;
  return t2202+rl8;
}
const CPF_CSS='<style>.cpf-warn{border:1.5px solid #111;padding:6px 8px;margin:0 0 8px;font-size:9.5pt}.cpf-h{font-size:11pt;margin:12px 0 4px}.cpf-line{display:inline-block;min-width:70mm;border-bottom:1px solid #111;color:#666;font-size:8.5pt}.cpo-pr-txt{font-size:11pt;line-height:1.5;margin-top:14px}.pr-note{margin:10px 0 0;font-size:9.5pt}</style>';

/* ---------- 6. Rapprochement bancaire : un relevé CSV, lu dans le navigateur (rien n’est envoyé ailleurs que dans la base) ---------- */
function cpoCsv(t){
  t=String(t||'').replace(/^﻿/,'');
  const first=t.split(/\r?\n/).find(l=>l.trim())||'', sep=[';','\t',','].map(s=>[s,first.split(s).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],cell='',q=false;
  const end=()=>{row.push(cell);cell='';if(row.some(x=>x.trim()))rows.push(row.map(x=>x.trim()));row=[];};
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=ch;continue;}
    if(ch==='"'){q=true;continue;}
    if(ch===sep){row.push(cell);cell='';continue;}
    if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;end();continue;}
    cell+=ch;}
  if(cell||row.length) end();
  return rows;
}
function cpoDate(s,dmy){
  s=String(s||'').trim();let m, y, mo, d;
  if((m=/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s))){y=m[1];mo=m[2];d=m[3];}
  else if((m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/.exec(s))){y=m[3];if(dmy){d=m[1];mo=m[2];}else{mo=m[1];d=m[2];}}
  else if((m=/^(\d{4})(\d{2})(\d{2})$/.exec(s))){y=m[1];mo=m[2];d=m[3];}
  else return '';
  if(+mo<1||+mo>12||+d<1||+d>31) return '';
  return `${y}-${String(+mo).padStart(2,'0')}-${String(+d).padStart(2,'0')}`;
}
function cpoAmt(s){
  s=String(s==null?'':s).trim();if(!/\d/.test(s)) return null;
  const neg=/^\(.*\)$/.test(s)||/^[-−]/.test(s)||/-$/.test(s);
  s=s.replace(/[^\d.,]/g,'');
  const lc=s.lastIndexOf(','), ld=s.lastIndexOf('.');
  const dec=lc>=0&&ld>=0?(lc>ld?',':'.'):lc>=0?(/,\d{1,2}$/.test(s)?',':''):ld>=0?(/\.\d{1,2}$/.test(s)?'.':''):'';
  let ip=s, fp='';if(dec){const k=s.lastIndexOf(dec);ip=s.slice(0,k);fp=s.slice(k+1);}
  const v=(+ip.replace(/[.,]/g,'')||0)*100+(+(fp+'00').slice(0,2));
  return neg?-v:v;
}
/* les colonnes : d’après les titres, sinon d’après le contenu */
function cpoGuess(rows){
  const h=rows[0]||[], head=!h.some(c=>cpoDate(c,true)), data=head?rows.slice(1):rows, n=Math.max(0,...rows.map(r=>r.length));
  const map={date:'',lib:'',mt:'',deb:'',cre:''}, find=re=>{const i=h.findIndex(c=>re.test(fold(c)));return i<0?'':String(i);};
  if(head){map.date=find(/date/);map.deb=find(/debit|retrait|withdraw|sortie/);map.cre=find(/credit|depot|deposit|entree/);map.mt=map.deb||map.cre?'':find(/montant|amount|valeur/);map.lib=find(/descr|libell|detail|transaction|nom|memo|operation|beneficiaire/);}
  const share=(i,fn)=>{const v=data.map(r=>r[i]).filter(x=>x!=null&&x!=='');return v.length?v.filter(fn).length/v.length:0;};
  if(map.date===''){for(let i=0;i<n;i++)if(share(i,x=>cpoDate(x,true))>.6){map.date=String(i);break;}}
  if(map.mt===''&&map.deb===''&&map.cre===''){const num=[];for(let i=0;i<n;i++)if(String(i)!==map.date&&share(i,x=>cpoAmt(x)!=null&&!/[a-z]{3}/i.test(x))>.6&&!(head&&/solde|balance/.test(fold(h[i]))))num.push(String(i));
    if(num.length===1)map.mt=num[0];else if(num.length>=2){map.deb=num[0];map.cre=num[1];}}
  if(map.lib===''){let best=-1;for(let i=0;i<n;i++){const s=String(i);if([map.date,map.mt,map.deb,map.cre].includes(s))continue;const l=sumC(data.map(r=>String(r[i]||'').length));if(l>best){best=l;map.lib=s;}}}
  const D=data.map(r=>r[+map.date]).filter(Boolean);
  const dmy=D.some(x=>{const m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.]\d{4}/.exec(x);return m&&+m[1]>12;})?true:D.some(x=>{const m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.]\d{4}/.exec(x);return m&&+m[2]>12;})?false:true;
  return {head,map,dmy};
}
function cpoBkLines(p){
  const data=p.head?p.rows.slice(1):p.rows, m=p.map, cell=(r,k)=>m[k]===''?'':r[+m[k]];
  const seen={};
  return data.map(r=>{const date=cpoDate(cell(r,'date'),p.dmy), lib=String(cell(r,'lib')||'').trim();
    const mt=m.mt!==''?cpoAmt(cell(r,'mt')):(Math.abs(cpoAmt(cell(r,'cre'))||0)-Math.abs(cpoAmt(cell(r,'deb'))||0));
    /* la clé d’une ligne : date, montant, libellé, et son rang parmi les lignes identiques (deux dépôts pareils le même jour) */
    const base=date+'|'+mt+'|'+fold(lib).replace(/\s+/g,' ').slice(0,40);seen[base]=(seen[base]||0)+1;
    return {date,libelle:lib,montant:mt||0,ok:!!date&&!!mt,cle:base+'#'+seen[base]};});
}
const cpoBk=()=>cpoX('cpBanque').slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(a.libelle).localeCompare(String(b.libelle)));
const cpoBkOpen=()=>cpoX('cpBanque').filter(l=>(l.statut||'ouvert')==='ouvert');
const cpoBkUsed=()=>new Set(cpoX('cpBanque').filter(l=>l.statut==='rapproche'&&l.ecriture).map(l=>l.ecriture));
const cpoWho=x=>[x.eleve?(byId(S.data.eleves,x.eleve)||{}).nom:'',x.tiers,x.libelle].filter(Boolean).join(' · ');
function cpoMatches(L,used){
  const toks=fold(L.libelle).split(/[^a-z0-9]+/).filter(w=>w.length>=4), out=[];
  for(const x of cpE()){
    if(used.has(x.id)) continue;
    const sg=x.type==='rev'?1:x.type==='dep'||x.type==='rmb'?-1:0;if(!sg||sg!==Math.sign(L.montant)) continue;
    const d=Math.abs(cpoDays(L.date,x.date));if(d>60) continue;
    const same=+x.ttc===Math.abs(L.montant), nm=fold(cpoWho(x)), hits=toks.filter(w=>nm.includes(w)).length;
    out.push({x,d,same,hits,score:(same?100:0)-Math.min(d,30)*2+Math.min(hits,2)*15});
  }
  return out.sort((a,b)=>b.score-a.score);
}
const cpoProp=(L,used)=>{const M=cpoMatches(L,used), b=M[0];return b&&b.same&&(b.d<=10||b.hits)?b:null;};
const cpoSure=(L,used)=>{const M=cpoMatches(L,used).filter(m=>m.same&&m.d<=5);return M.length&&(M.length===1||M[0].hits>M[1].hits)?M[0]:null;};
function cpoBanque(){
  const B=cpoBk(), used=cpoBkUsed(), f=S.pg.cbf||'ouvert', p=S.pg.bkPrev, L=B.filter(l=>f==='tout'||(l.statut||'ouvert')===f);
  const n=k=>B.filter(l=>(l.statut||'ouvert')===k).length;
  const D=B.map(l=>l.date).filter(Boolean).sort(), d0=D[0]||'', d1=D[D.length-1]||'';
  const rest=d0?cpE().filter(x=>(x.type==='rev'||x.type==='dep'||x.type==='rmb')&&x.date>=d0&&x.date<=d1&&!used.has(x.id)&&!/comptant/i.test(x.mode||'')).sort((a,b)=>String(a.date).localeCompare(String(b.date))):[];
  const imp=`<section class="panel" id="cpo-bk-imp"><h2>Importer un relevé</h2><p class="help">Exportez le relevé de votre compte en CSV depuis le site de la banque, puis collez-le ici ou choisissez le fichier : il est lu dans ce navigateur. Les lignes déjà importées ne sont pas reprises.</p>
    <label class="field"><span>Relevé CSV</span><textarea id="cpo-bk-txt" rows="5" class="cpo-txt" placeholder="Date;Description;Montant">${esc(S.pg.bkTxt||'')}</textarea></label>
    <div class="row"><label class="btn"><input type="file" id="cpo-bk-file" accept=".csv,.txt,text/csv" class="vh">${icon('down')}Choisir un fichier</label><button class="btn primary" type="button" id="cpo-bk-read" data-act="cpo-bk-read">Lire le relevé</button></div>
    ${p?cpoBkPreview(p):''}</section>`;
  const rows=L.map(l=>{const st=l.statut||'ouvert', x=l.ecriture?byId(cpE(),l.ecriture):null, pr=st==='ouvert'?cpoProp(l,used):null, M=st==='ouvert'?cpoMatches(l,used).slice(0,25):[];
    const match=st==='rapproche'?`<span class="chip ok">Rapprochée</span> ${x?esc(cpoWho(x))+' · '+esc(shortDate(parse(x.date))):'<span class="muted">écriture retirée</span>'}`
      :st==='ignore'?'<span class="chip off">Ignorée</span>'
      :`${pr?`<span class="cpo-prop">Proposé : <b>${esc(cpoWho(pr.x))}</b> · ${esc(shortDate(parse(pr.x.date)))}</span>`:''}<select id="cpo-bk-sel-${esc(l.id)}" aria-label="Écriture à associer"><option value="">${M.length?'Choisir une écriture':'Aucune écriture proche'}</option>${M.map(m=>`<option value="${esc(m.x.id)}"${pr&&pr.x.id===m.x.id?' selected':''}>${esc(shortDate(parse(m.x.date)))} · ${esc(fmtM(m.x.ttc))} · ${esc(cpoWho(m.x).slice(0,60))}</option>`).join('')}</select>`;
    const act=st==='ouvert'?`<button class="btn sm" type="button" data-act="cpo-bk-ok" data-id="${esc(l.id)}"${dis()}>Associer</button><button class="btn sm ghost" type="button" data-act="cpo-bk-ign" data-id="${esc(l.id)}"${dis()}>Ignorer</button>`:`<button class="btn sm ghost" type="button" data-act="cpo-bk-undo" data-id="${esc(l.id)}"${dis()}>Défaire</button>`;
    return `<tr id="cpo-bk-${esc(l.id)}"><td>${esc(shortDate(parse(l.date)))} ${parse(l.date).getFullYear()}</td><td>${esc(l.libelle||'')}</td><td class="num"><b class="cp-amt ${l.montant<0?'dep':'rev'}">${l.montant<0?'−':'+'}${esc(fmtM(Math.abs(l.montant)))}</b></td><td>${match}</td><td class="r">${act}</td></tr>`;}).join('');
  const seg=`<div class="seg" role="group" aria-label="Lignes du relevé">${[['ouvert','À rapprocher'],['rapproche','Rapprochées'],['ignore','Ignorées'],['tout','Toutes']].map(([k,l])=>`<button type="button" id="cpo-bkf-${k}" data-act="pg-set" data-k="cbf" data-v="${k}" aria-pressed="${f===k}">${l} ${k==='tout'?B.length:n(k)}</button>`).join('')}</div>`;
  const auto=cpoBkOpen().filter(l=>cpoSure(l,used)).length, lots=[...new Set(B.map(l=>l.lot).filter(Boolean))];
  return `<div class="kpis">${kpiBox('cpo-bk-k1','Lignes importées',String(B.length),'',d0?`du ${esc(shortDate(parse(d0)))} au ${esc(shortDate(parse(d1)))}`:'aucun relevé')}${kpiBox('cpo-bk-k2','Rapprochées',String(n('rapproche')),'ok','')}${kpiBox('cpo-bk-k3','À rapprocher',String(n('ouvert')),n('ouvert')?'warn':'','lignes du relevé')}${kpiBox('cpo-bk-k4','Écritures non rapprochées',String(rest.length),rest.length?'warn':'','sur la période du relevé')}</div>
    <div class="u-mt12">${imp}</div>
    ${B.length?`<section class="panel u-mt12"><div class="row">${seg}<span class="grow"></span>${auto?`<button class="btn sm primary" type="button" id="cpo-bk-auto" data-act="cpo-bk-auto"${dis()}>Associer les ${pl(auto,'proposition sûre','propositions sûres')}</button>`:''}</div>
      <div class="tbl-wrap u-mt8"><table class="tbl stack cp-tbl" id="cpo-bk-t"><thead><tr><th>Date</th><th>Libellé de la banque</th><th class="num">Montant</th><th>Écriture</th><th class="r"><span class="vh">Actions</span></th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="muted">Aucune ligne dans cette liste.</td></tr>'}</tbody></table></div>
      <p class="help u-mt8">Proposition : même montant, date proche (moins de 10 jours) ou nom trouvé dans le libellé. « Sûre » : une seule écriture du même montant à 5 jours près.</p></section>`:''}
    ${d0?`<section class="panel u-mt12" id="cpo-bk-rest"><h2>Ce qui reste : écritures sans ligne du relevé</h2>${rest.length?`<ul class="plist">${rest.slice(0,60).map(x=>`<li><span>${esc(shortDate(parse(x.date)))} · ${esc(cpoWho(x))}${x.mode?` <span class="muted sm">· ${esc(x.mode)}</span>`:''}</span><b class="cp-amt ${x.type==='rev'?'rev':'dep'}">${x.type==='rev'?'+':'−'}${esc(fmtM(x.ttc))}</b></li>`).join('')}</ul>`:'<p class="help">Toutes les écritures de la période (sauf le comptant) ont leur ligne du relevé.</p>'}</section>`:''}
    ${lots.length?`<details class="panel u-mt12 cp-det"><summary>Relevés importés</summary><ul class="plist">${lots.map(k=>{const X=B.filter(l=>l.lot===k);return `<li><span>${esc(k)} · ${pl(X.length,'ligne','lignes')} · ${X.filter(l=>l.statut==='rapproche').length} rapprochées</span><button class="btn sm ghost" type="button" data-act="cpo-bk-lot-del" data-v="${esc(k)}"${dis()}>Retirer ce relevé</button></li>`;}).join('')}</ul></details>`:''}`;
}
function cpoBkPreview(p){
  const L=cpoBkLines(p), have=new Set(cpoX('cpBanque').map(l=>l.cle)), ok=L.filter(l=>l.ok&&!have.has(l.cle)), dup=L.filter(l=>l.ok&&have.has(l.cle)).length, bad=L.filter(l=>!l.ok).length;
  const h=p.head?p.rows[0]:(p.rows[0]||[]).map((_,i)=>'Colonne '+(i+1)), opts=k=>`<option value="">—</option>${h.map((c,i)=>`<option value="${i}"${p.map[k]===String(i)?' selected':''}>${esc(c||'Colonne '+(i+1))}</option>`).join('')}`;
  return `<div class="cp-box u-mt12" id="cpo-bk-prev"><h3 class="sb-h3">Colonnes du relevé</h3><div class="cpo-cols">${[['date','Date'],['lib','Libellé'],['mt','Montant (signé)'],['deb','Ou débit (sortie)'],['cre','et crédit (entrée)']].map(([k,l])=>`<label class="field"><span>${l}</span><select id="cpo-bk-c-${k}" data-cpo-col="${k}">${opts(k)}</select></label>`).join('')}
      <label class="field"><span>Dates</span><select id="cpo-bk-dmy"><option value="1"${p.dmy?' selected':''}>jour/mois/année</option><option value="0"${p.dmy?'':' selected'}>mois/jour/année</option></select></label></div>
    <table class="tbl cp-lines u-mt8"><thead><tr><th>Date</th><th>Libellé</th><th class="num">Montant</th></tr></thead><tbody>${L.slice(0,5).map(l=>`<tr${l.ok?'':' class="muted"'}><td>${l.date?esc(l.date):'?'}</td><td>${esc(l.libelle)}</td><td class="num">${l.ok?esc((l.montant<0?'−':'+')+fmtM(Math.abs(l.montant))):'?'}</td></tr>`).join('')}</tbody></table>
    <p class="help">${pl(ok.length,'ligne à importer','lignes à importer')}${dup?` · ${pl(dup,'déjà importée','déjà importées')}`:''}${bad?` · ${pl(bad,'ligne illisible','lignes illisibles')} (sans date ou sans montant)`:''}</p>
    <div class="row"><button class="btn primary" type="button" id="cpo-bk-go" data-act="cpo-bk-imp"${ok.length?'':' disabled'}${dis()}>Importer ${pl(ok.length,'ligne','lignes')}</button><button class="btn ghost" type="button" data-act="cpo-bk-cancel">Annuler</button></div></div>`;
}
function cpoBkRead(txt){
  const rows=cpoCsv(txt);if(!rows.length){toast('Le relevé est vide.','bad');return;}
  const g=cpoGuess(rows);S.pg.bkPrev={rows,head:g.head,map:g.map,dmy:g.dmy};render();
}
async function cpoBkImport(){
  const p=S.pg.bkPrev;if(!p) return;
  const have=new Set(cpoX('cpBanque').map(l=>l.cle)), L=cpoBkLines(p).filter(l=>l.ok&&!have.has(l.cle)), lot='Relevé du '+todayISO()+' '+new Date().toTimeString().slice(0,5), le=new Date().toISOString();
  if(!L.length) return;
  if(await runAll(L.map(l=>()=>col('compta-banque').doc(cpId('b')).set({lot,date:l.date,libelle:l.libelle,montant:l.montant,cle:l.cle,statut:'ouvert',ecriture:'',par:whoAmI(),le})),pl(L.length,'ligne importée','lignes importées'))){S.pg.bkPrev=null;S.pg.bkTxt='';S.pg.cbf='ouvert';render();}
}
const cpoBkSet=(id,patch,msg)=>write(()=>col('compta-banque').doc(id).update(patch),msg);

/* ---------- 5. Export pour le comptable : journal général, factures, paiements, sur une période ---------- */
function cpoJournal(du,au){
  const L=[], num=c=>((+c||0)/100).toFixed(2), E=cpE().filter(x=>x.date>=du&&x.date<=au).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.le||'').localeCompare(String(b.le||'')));
  for(const x of E){
    const f=x.facture?byId(S.data.factures||[],x.facture):null, pc=f&&f.num?f.num:x.paie?'PAIE-'+x.paie:'E-'+x.id.slice(-8), who=x.eleve?(byId(S.data.eleves,x.eleve)||{}).nom||'':x.tiers||'', lib=x.libelle||cpPoste(x.type==='dep'?'dep':'rev',x.poste);
    const add=(k,d,c)=>{if(d||c)L.push([x.date,pc,cpoCpt(k),lib,d?num(d):'',c?num(c):'',who,x.id]);};
    const tps=+x.tps||0, tvq=+x.tvq||0, ttc=+x.ttc||0;
    if(x.type==='rev'){add('banque',ttc,0);add('rev:'+(x.poste||'autres'),0,ttc-tps-tvq);add('tps',0,tps);add('tvq',0,tvq);}
    else if(x.type==='dep'){add('dep:'+(x.poste||'autres'),ttc-tps-tvq,0);add('tpsR',tps,0);add('tvqR',tvq,0);add('banque',0,ttc);}
    else if(x.type==='red'){add('red',ttc,0);add('clients',0,ttc);}
    else if(x.type==='chg'){add('clients',ttc,0);add('rev:'+(x.poste||'autres'),0,ttc);}
    else if(x.type==='rmb'){add('rmb',ttc,0);add('banque',0,ttc);}
  }
  return L;
}
const cpoPer=()=>{const y=todayISO().slice(0,4);return {du:S.pg.cxd||(cfg().debut||y+'-01-01'),au:S.pg.cxa||todayISO()};};
async function cpoExport(k){
  const {du,au}=cpoPer(), num=c=>((+c||0)/100).toFixed(2), n=`${du}-au-${au}`, csv=(nm,rows)=>saveFile(`pompiernote-${nm}-${n}.csv`,new Blob([csvText(rows)],{type:'text/csv'}));
  if(du>au){toast('La période commence après sa fin.','bad');return;}
  if(k==='jrn'){const L=cpoJournal(du,au);return csv('journal-general',[['Date','Pièce','Compte','Libellé','Débit','Crédit','Élève ou fournisseur','Écriture']].concat(L));}
  if(k==='fact') return csv('factures',[['Numéro','Date','Échéance','Client','Élève','Avant taxes','TPS','TVQ','Total','Payé','Notes de crédit','Solde','État']].concat(cpFacts().filter(f=>f.date>=du&&f.date<=au).sort((a,b)=>String(a.num).localeCompare(String(b.num))).map(f=>{const t=cpFTot(f), el=cpFEl(f);return [f.num,f.date,f.echeance,f.client,el?(byId(S.data.eleves,el)||{}).nom||'':'',num(t.ht),num(t.tps),num(t.tvq),num(t.ttc),num(cpFPaid(f)),num(cpFCred(f)),num(cpFDue(f)),CP_FS[cpFState(f)][1]];})));
  const bk=new Map(cpoX('cpBanque').filter(l=>l.statut==='rapproche').map(l=>[l.ecriture,l.date]));
  return csv('paiements',[['Date','Pièce','Payeur','Facture','Mode','Montant','Type','Rapproché le']].concat(cpE().filter(x=>(x.type==='rev'||x.type==='rmb')&&x.date>=du&&x.date<=au).sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(x=>{const f=x.facture?byId(S.data.factures||[],x.facture):null;return [x.date,f&&f.num?f.num:'E-'+x.id.slice(-8),x.eleve?(byId(S.data.eleves,x.eleve)||{}).nom||'':x.tiers||'',f?f.num:'',x.mode||'',num(x.type==='rmb'?-x.ttc:x.ttc),x.type==='rmb'?'Remboursement':'Paiement',bk.get(x.id)||''];})));
}
function cpoExportPage(){
  const {du,au}=cpoPer(), L=cpoJournal(du,au), d=sumC(L.map(l=>Math.round(+l[4]*100||0))), c=sumC(L.map(l=>Math.round(+l[5]*100||0)));
  return `<section class="panel"><h2>Période</h2><div class="grid2">${cpField('cpo-x-du','Du',du,'type="date"')}${cpField('cpo-x-au','Au',au,'type="date"')}</div>
      <p class="help">${pl(L.length,'ligne de journal','lignes de journal')} · débits ${esc(fmtM(d))} · crédits ${esc(fmtM(c))}${d===c?' · équilibré':''}</p>
      <div class="row u-mt8"><button class="btn primary" type="button" id="cpo-x-jrn" data-act="cpo-x" data-v="jrn">${icon('down')}Journal général</button><button class="btn" type="button" id="cpo-x-fact" data-act="cpo-x" data-v="fact">${icon('down')}Factures</button><button class="btn" type="button" id="cpo-x-pay" data-act="cpo-x" data-v="pay">${icon('down')}Paiements et remboursements</button></div>
      <p class="help u-mt8">Fichiers CSV (point-virgule, montants avec un point) qui s’ouvrent dans Excel ou LibreOffice et s’importent dans la plupart des logiciels comptables. Le journal donne, pour chaque écriture, ses lignes au débit et au crédit : banque, revenus ou dépenses par poste, taxes, comptes clients pour les réductions et les frais ajoutés. Un paiement est compté à sa réception (comptabilité de caisse) : votre comptable ajustera au besoin.</p></section>
    <details class="panel u-mt12 cp-det"><summary>Plan comptable de l’export</summary><form data-form="cpo-cptes" novalidate><div class="cpo-cpt">${cpoCpts().map(([k,v])=>`<label class="field"><span>${esc(k.startsWith('rev:')?'Revenus · '+cpPoste('rev',k.slice(4)):k.startsWith('dep:')?'Dépenses · '+cpPoste('dep',k.slice(4)):v.replace(/^\d+\s*/,''))}</span><input data-cpo-cpt="${esc(k)}" maxlength="60" autocomplete="off" value="${esc(cpoCpt(k))}"></label>`).join('')}</div>
      <div class="row u-mt8"><button class="btn primary" type="submit" id="cpo-cpt-save"${dis()}>Enregistrer</button></div></form></details>`;
}

/* ---------- 4. Les frais d’une admission : facture d’admission, puis inscription et plan de scolarité (sur demande) ---------- */
const CPA_K={admission:'Frais d’admission',inscription:'Frais d’inscription',scol1:'Frais de scolarité · versement 1 de 2',scol2:'Frais de scolarité · versement 2 de 2'};
function cpAdmPanel(a){
  if(!isAdmin()||!S.loaded.compta) return '';
  const F=cpFacts().filter(f=>f.admission===a.id&&f.statut!=='annulee'), has=k=>F.some(f=>f.frais===k), acc=a.statut==='acceptee'||!!a.eleve, A=cpoAdmC();
  const list=F.length?`<ul class="plist">${F.slice().sort((x,y)=>String(x.num).localeCompare(String(y.num))).map(f=>{const s=cpFState(f);return `<li><span><button class="link" type="button" data-act="ca-fact" data-id="${esc(f.id)}">${esc(f.num)}</button> · ${esc(CPA_K[f.frais]||'Facture')}</span><span class="row"><b>${esc(fmtM(cpFTot(f).ttc))}</b><span class="chip ${CP_FS[s][0]}">${CP_FS[s][1]}</span></span></li>`;}).join('')}</ul>`:'<p class="help">Aucune facture pour cette demande.</p>';
  const b1=!has('admission')?`<button class="btn sm" type="button" id="cpa-adm" data-act="cpa-frais" data-id="${esc(a.id)}" data-v="admission">Facture d’admission (${esc(fmtM(A.admission))})</button>`:'';
  const b2=!has('inscription')&&!has('scol1')?(acc?`<button class="btn sm primary" type="button" id="cpa-plan" data-act="cpa-frais" data-id="${esc(a.id)}" data-v="plan">Inscription et plan de scolarité</button>`:'<p class="help">Une fois la demande acceptée : la facture d’inscription et le plan de scolarité.</p>'):'';
  return `<section class="panel" id="cpa-panel"><h2>Frais (Compta)</h2>${list}<div class="row u-mt8">${b1}${b2}</div><p class="help u-mt6">Rien n’est créé tout seul : chaque bouton propose les factures, aux montants des réglages, modifiables. Les paiements de ces factures vont au compte de l’élève une fois la fiche créée.</p></section>`;
}
function cpoAdmDrawer(d){
  const a=byId(S.data.admissions||[],d.id);if(!a) return goneHTML('Demande');
  const A=cpoAdmC(), plan=d.v==='plan', t=todayISO(), soon=iso(addDays(new Date(),14));
  const ln=(k,l,m,dt)=>`<div class="grid2">${cpField('cpa-m-'+k,l+' ($)',moneyIn(m),'inputmode="decimal" autocomplete="off"')}${cpField('cpa-d-'+k,'Payable le',dt,'type="date"')}</div>`;
  return dTop(plan?'Inscription et plan de scolarité':'Facture d’admission',esc(adNom(a)),esc((AD_ST[a.statut]||['',''])[1]))
    +`<form class="dr-body" data-form="ca-adm-frais" data-id="${esc(a.id)}" data-v="${plan?'plan':'admission'}" novalidate>
      ${plan?ln('inscription','Inscription',A.inscription,soon)+ln('scol1','Scolarité, versement 1',A.v1,A.d1&&A.d1>t?A.d1:soon)+ln('scol2','Scolarité, versement 2',A.v2,A.d2||''):ln('admission','Admission',A.admission,soon)}
      <label class="ps-chk"><input type="checkbox" id="cpa-sent" checked><span><b>Marquer les factures envoyées</b><small>Sinon elles restent en brouillon.</small></span></label>
      <label class="ps-chk"><input type="checkbox" id="cpa-def"><span><b>Retenir ces montants pour les prochaines admissions</b></span></label>
      <div class="row"><button class="btn primary" type="submit" id="cpa-go"${dis()}>Créer ${plan?'les 3 factures':'la facture'}</button><button class="btn ghost" type="button" data-act="close">Annuler</button></div>
      <p class="help">Facturé à ${esc(adNom(a))}${a.courriel?' ('+esc(a.courriel)+')':''}, sans taxes. Les frais que l’élève doit restent ceux des tarifs (Réglages de la compta) ; ces factures sont les demandes de paiement.</p></form>`;
}
async function cpoAdmSave(f){
  const a=byId(S.data.admissions||[],f.dataset.id);if(!a) return;
  const plan=f.dataset.v==='plan', K=plan?['inscription','scol1','scol2']:['admission'], c=cpCfg(), yr=todayISO().slice(0,4), L=[];
  for(const k of K){const m=money(String(f.querySelector('#cpa-m-'+k).value).trim()), dt=f.querySelector('#cpa-d-'+k).value;if(m==null||m<0){toast('Un montant n’est pas valide.','bad');return;}if(m)L.push({k,m,dt});}
  if(!L.length){toast('Indiquez au moins un montant.','bad');return;}
  let nn=cpNextNum(yr);const now=new Date().toISOString(), prog=cfg().programme?' · '+cfg().programme:'', fns=[];
  for(const l of L){const num=c.prefixe+yr+'-'+String(nn).padStart(3,'0'), id=cpId('f');nn++;
    fns.push(()=>col('compta-factures').doc(id).set({num,client:adNom(a),adresse:a.adresse||'',courriel:a.courriel||'',date:todayISO(),echeance:l.dt||'',lignes:[{d:CPA_K[l.k]+prog,q:1,p:l.m}],tx:null,statut:f.querySelector('#cpa-sent').checked?'envoyee':'brouillon',note:'',admission:a.id,eleve:a.eleve||'',frais:l.k,cree:now,par:whoAmI()}));}
  if(f.querySelector('#cpa-def').checked){const A=Object.assign({},cpoAdmC());for(const l of L){if(l.k==='scol1'){A.v1=l.m;A.d1=l.dt;}else if(l.k==='scol2'){A.v2=l.m;A.d2=l.dt;}else A[l.k]=l.m;}const cc=Object.assign({},cpoC(),{adm:A});delete cc.id;fns.push(()=>DB.doc('compta-reglages/ecole').set(cc));}
  S.busy=true;renderDrawer();
  const ok=await write(async()=>{for(const fn of fns) await fn();await cpBumpNum(yr,nn-1);},L.length>1?`${L.length} factures créées`:'Facture créée');
  S.busy=false;if(ok) closeDrawer(true);render();
}

/* ---------- La page Outils ---------- */
const CPO=[['retards','Retards et rappels'],['abandons','Abandons'],['fisc','Attestations fiscales'],['banque','Rapprochement bancaire'],['export','Export comptable']];
function cpOutilsPage(){
  const k=CPO.some(x=>x[0]===S.pg.cpo)?S.pg.cpo:'retards', cnt={retards:cpoLates().length+cpoLatesF().length,banque:cpoBkOpen().length,abandons:cpoX('cpAbandons').length};
  const seg=`<div class="toolbar"><div class="seg" role="group" aria-label="Outils de la compta">${CPO.map(([v,l])=>`<button type="button" id="cpo-s-${v}" data-act="cpo-go" data-v="${v}" aria-pressed="${k===v}">${l}${cnt[v]?' '+cnt[v]:''}</button>`).join('')}</div></div>`;
  return seg+`<div id="cpo-${k}">${k==='abandons'?cpoAbandons():k==='fisc'?cpoFiscPage():k==='banque'?cpoBanque():k==='export'?cpoExportPage():cpoRetards()}</div>`;
}
/* L’abandon dans la fenêtre du compte de l’élève */
function cpAbBox(e){
  const a=cpAb(e.id);
  return a?`<div class="cp-box u-mt12" id="cp-ab-box"><p><span class="chip off">Abandon</span> le ${esc(longDate(parse(a.date)))} · retenu ${esc(fmtM(a.retenu))} · remboursé ${esc(fmtM(a.rembourse))}</p><div class="row"><button class="btn sm ghost" type="button" data-act="cpo-ab-pr" data-id="${esc(a.id)}">${icon('print')}Note de crédit</button><button class="btn sm ghost" type="button" data-act="cpo-ab-undo" data-id="${esc(a.id)}"${dis()}>Annuler l’abandon</button></div></div>`
    :`<button class="btn sm ghost" type="button" id="cp-ab-open" data-act="cpo-ab" data-id="${esc(e.id)}">Abandon et remboursement</button>`;
}

/* ---------- Événements des outils ---------- */
async function cpoClick(a,b){
  switch(a){
    case 'cpo-go':S.pg.cpo=b.dataset.v;if(S.page!=='compta'){goPage('compta');S.pg.cpo=b.dataset.v;}S.pg.cp='outils';render();break;
    case 'cpo-rp':openDrawer({kind:'cpt',mode:'rappel',t:b.dataset.t,id:b.dataset.id});break;
    case 'cpo-rp-copy':case 'cpo-rp-pr':{const d=S.dr, r=d&&cpoRpText(d.t,d.id);if(!r) break;const txt=($('#cpo-rp-txt')||{}).value||r.txt;
      if(a==='cpo-rp-copy'){const ok=await cpoCopy(txt);if(!ok){toast('Copie impossible : sélectionnez le texte et copiez-le (Ctrl+C).','bad');break;}await write(()=>cpoRpLog(r.x,'copie'),'Rappel copié et noté');}
      else{await printDoc(r.titre,CPF_CSS+cpoRpPage(r.x.nom,txt),false,'rappel-'+prSlug(r.x.nom));await write(()=>cpoRpLog(r.x,'impression'),'Rappel noté');}
      renderDrawer();break;}
    case 'cpo-rp-all':{const X=cpoLates().concat(cpoLatesF()), P=X.map(x=>cpoRpText(x.k,x.id)).filter(Boolean);if(!P.length) break;
      await printDoc('Rappels de paiement',CPF_CSS+P.map(r=>cpoRpPage(r.x.nom,r.txt)).join(''),false,'rappels-'+todayISO());
      await runAll(P.map(r=>()=>cpoRpLog(r.x,'impression')),pl(P.length,'rappel noté','rappels notés'));break;}
    case 'cpo-fee':{const e=byId(S.data.eleves,b.dataset.id), x=e&&cpoLateEl(e);if(!x||x.frais) break;const m=cpoFeeAmt(x);
      await write(()=>col('compta').doc(cpId('e')).set(cpEntry({date:todayISO(),type:'chg',poste:'frais',ht:m,ttc:m,eleve:e.id,retard:true,ech:x.ech,libelle:'Frais de retard · échéance du '+shortDate(parse(x.ech))})),'Frais de retard ajoutés');break;}
    case 'cpo-ab':openDrawer({kind:'cpt',mode:'abandon',id:b.dataset.id});break;
    case 'cpo-ab-go':{const v=($('#cpo-ab-el')||{}).value;if(!v){toast('Choisissez l’élève.','bad');break;}openDrawer({kind:'cpt',mode:'abandon',id:v});break;}
    case 'cpo-ab-pr':await cpoAbPrint(b.dataset.id);break;
    case 'cpo-ab-undo':await cpoAbUndo(b.dataset.id);break;
    case 'cpo-fi-pr':{const e=byId(S.data.eleves,b.dataset.id), yr=cpoFiscY();if(e)await printDoc(`T2202 et Relevé 8 · ${e.nom} · ${yr}`,CPF_CSS+cpoFiscHTML(e,yr),false,`attestations-${yr}-`+prSlug(e.nom));break;}
    case 'cpo-fi-all':{const yr=cpoFiscY(), L=cpoFiscRows(yr);if(L.length)await printDoc(`T2202 et Relevé 8 · ${yr}`,CPF_CSS+L.map(r=>cpoFiscHTML(r.e,yr)).join(''),false,'attestations-'+yr);break;}
    case 'cpo-fi-csv':{const yr=cpoFiscY(), num=c=>((+c||0)/100).toFixed(2);await saveFile(`pompiernote-attestations-${yr}.csv`,new Blob([csvText([['Année','Élève','Classe','Numéro','Période du','au','Mois à temps plein','Sessions à temps plein','Frais admissibles payés']].concat(cpoFiscRows(yr).map(({e,x})=>[yr,e.nom,gName(e.groupe),e.numero==null?'':e.numero,x.du,x.au,x.mois,x.sessions,num(x.elig)])))],{type:'text/csv'}));break;}
    case 'cpo-bk-read':{const t=$('#cpo-bk-txt');S.pg.bkTxt=t?t.value:'';cpoBkRead(S.pg.bkTxt);break;}
    case 'cpo-bk-cancel':S.pg.bkPrev=null;render();break;
    case 'cpo-bk-imp':await cpoBkImport();break;
    case 'cpo-bk-ok':{const id=b.dataset.id, s=$('#cpo-bk-sel-'+CSS.escape(id)), e=b.dataset.e||(s&&s.value);if(!e){toast('Choisissez l’écriture à associer.','bad');break;}
      if(cpoBkUsed().has(e)){toast('Cette écriture est déjà rapprochée.','bad');break;}
      await cpoBkSet(id,{statut:'rapproche',ecriture:e,rapproLe:new Date().toISOString(),par:whoAmI()},'Ligne rapprochée');break;}
    case 'cpo-bk-ign':await cpoBkSet(b.dataset.id,{statut:'ignore',ecriture:''},'Ligne ignorée');break;
    case 'cpo-bk-undo':await cpoBkSet(b.dataset.id,{statut:'ouvert',ecriture:''},'Rapprochement défait');break;
    case 'cpo-bk-auto':{const used=cpoBkUsed(), fns=[];for(const l of cpoBkOpen()){const m=cpoSure(l,used);if(m){used.add(m.x.id);fns.push(()=>col('compta-banque').doc(l.id).update({statut:'rapproche',ecriture:m.x.id,rapproLe:new Date().toISOString(),par:whoAmI()}));}}
      if(fns.length)await runAll(fns,pl(fns.length,'ligne rapprochée','lignes rapprochées'));break;}
    case 'cpo-bk-lot-del':{const k=b.dataset.v, X=cpoX('cpBanque').filter(l=>l.lot===k);if(X.length)await runAll(X.map(l=>()=>col('compta-banque').doc(l.id).delete()),'Relevé retiré');break;}
    case 'cpo-x':await cpoExport(b.dataset.v);break;
    case 'cpa-frais':openDrawer({kind:'cpt',mode:'admFrais',id:b.dataset.id,v:b.dataset.v});break;
    default:return false;
  }
  return true;
}
async function cpoSubmit(k,f){
  const q=id=>f.querySelector('#'+id);
  if(k==='ca-abandon'){await cpoAbSave(f);return true;}
  if(k==='ca-adm-frais'){await cpoAdmSave(f);return true;}
  if(k==='cpo-retard'){const m=cpoMoney(q('cpo-rt-m').value), p=+String(q('cpo-rt-p').value||'0').replace(',','.'), g=Math.round(+q('cpo-rt-g').value);
    if(m==null||!(p>=0&&p<=25)||!(g>=0)){toast('Vérifiez le montant, le pourcentage (0 à 25 %) et le délai.','bad');return true;}
    await cpoSaveCfg('retard',{on:q('cpo-rt-on').checked,montant:m,pct:p,grace:g},'Frais de retard enregistrés');return true;}
  if(k==='cpo-remb'){const d=Math.round(+q('cpo-rb-d').value), m=cpoMoney(q('cpo-rb-m').value), p=+String(q('cpo-rb-p').value||'0').replace(',','.');
    if(!(d>=1&&d<=36)||m==null||!(p>=0&&p<=100)){toast('Vérifiez la durée et la pénalité.','bad');return true;}
    await cpoSaveCfg('remb',{base:q('cpo-rb-base').value,duree:d,penMax:m,penPct:p,nonRemb:[...f.querySelectorAll('[data-cpo-nr]')].filter(x=>x.checked).map(x=>x.dataset.cpoNr)},'Règle enregistrée');return true;}
  if(k==='cpo-fisc'){await cpoSaveCfg('fisc',{numFed:q('cpo-fi-fed').value.trim(),numQc:q('cpo-fi-qc').value.trim(),adresse:q('cpo-fi-adr').value.trim(),signataire:q('cpo-fi-sig').value.trim(),tarifs:[...f.querySelectorAll('[data-cpo-fi]')].filter(x=>x.checked).map(x=>x.dataset.cpoFi)},'Établissement enregistré');return true;}
  if(k==='cpo-cptes'){const o={};for(const x of f.querySelectorAll('[data-cpo-cpt]')){const v=x.value.trim(), d=(cpoCpts().find(y=>y[0]===x.dataset.cpoCpt)||[])[1];if(v&&v!==d)o[x.dataset.cpoCpt]=v;}await cpoSaveCfg('comptes',o,'Plan comptable enregistré');return true;}
  return false;
}
function cpoInput(t){
  if(t.id==='cpo-bk-txt'){S.pg.bkTxt=t.value;return true;}
  return false;
}
function cpoChange(t){
  if(t.id==='cab-date'&&S.dr&&S.dr.mode==='abandon'){S.dr.date=t.value||todayISO();S.dr.ret=null;S.dr.rmb=null;renderDrawer();return true;}
  if(t.id==='cab-ret'&&S.dr&&S.dr.mode==='abandon'){const m=money(t.value.trim()||'0');if(m!=null){const e=byId(S.data.eleves,S.dr.id), c=e&&cpRembCalc(e,S.dr.date||todayISO());S.dr.ret=m;S.dr.rmb=c?Math.max(0,c.f.paid-m):0;renderDrawer();}return true;}
  if(t.id==='cpo-fi-y'){S.pg.cfy=t.value;render();return true;}
  if(t.id==='cpo-x-du'){S.pg.cxd=t.value;render();return true;}
  if(t.id==='cpo-x-au'){S.pg.cxa=t.value;render();return true;}
  if(t.id==='cpo-bk-dmy'&&S.pg.bkPrev){S.pg.bkPrev.dmy=t.value==='1';render();return true;}
  if(t.dataset&&t.dataset.cpoCol&&S.pg.bkPrev){S.pg.bkPrev.map[t.dataset.cpoCol]=t.value;render();return true;}
  if(t.id==='cpo-bk-file'&&t.files&&t.files[0]){const fr=new FileReader();fr.onload=()=>{S.pg.bkTxt=String(fr.result||'');cpoBkRead(S.pg.bkTxt);};fr.onerror=()=>toast('Le fichier n’a pas pu être lu.','bad');fr.readAsText(t.files[0]);return true;}
  return false;
}
