/* ---------- Condition physique ----------
   Les épreuves se règlent dans config/ecole.formation.physique : [{ id, nom, unite, sens, seuil }]
     unite : paliers, secondes, reussi (réussi ou échoué) ou un autre mot ; sens : haut (plus c’est haut, mieux c’est) ou bas
     (un temps) ; seuil : facultatif (réussi : toujours « réussi »).
   Par défaut, les épreuves du parcours d’admission de l’Académie ; seul le seuil du test navette (7 paliers, la moyenne visée
   par l’école) est donné, les autres se notent réussi ou échoué tant que l’administration n’a pas réglé autre chose.
   condition/<élève__épreuve__date> : { eleve, groupe, epreuve, date, valeur, par, le } — un résultat par élève, épreuve et date.
   Le personnel lit tout ; un compte élève, les siens (where eleve ==). */
const PH_DEF=[
  {id:'navette',nom:'Test navette',unite:'paliers',sens:'haut',seuil:7},
  {id:'escalier',nom:'Escalier sur bloc avec poids (20 fois)',unite:'reussi',sens:'haut',seuil:null},
  {id:'boyaux',nom:'Tirage de boyaux',unite:'reussi',sens:'haut',seuil:null},
  {id:'outils',nom:'Transport d’outils',unite:'reussi',sens:'haut',seuil:null},
  {id:'echelle',nom:'Dresser et déployer l’échelle (3 fois)',unite:'reussi',sens:'haut',seuil:null},
  {id:'masse',nom:'Travail à la masse',unite:'reussi',sens:'haut',seuil:null},
  {id:'tuyau',nom:'Rouler et dérouler un tuyau de 50 pi',unite:'reussi',sens:'haut',seuil:null},
  {id:'victime',nom:'Transport de victime',unite:'reussi',sens:'haut',seuil:null},
  {id:'gaffe',nom:'Travail à la gaffe (5 fois)',unite:'reussi',sens:'haut',seuil:null},
  {id:'hauteur',nom:'Confort en hauteur (échelle de 40 pi, harnais)',unite:'reussi',sens:'haut',seuil:null}
];
const phEps=()=>foCfg().physique;
const phRes=p=>p.unite==='reussi';
const phSeuil=p=>phRes(p)?1:(p.seuil==null||p.seuil===''||isNaN(+p.seuil)?null:+p.seuil);
/* Une ligne des réglages, et la lecture de ces lignes */
const phLine=p=>[p.nom,phRes(p)?'réussi':p.unite,phRes(p)?'':p.sens==='bas'?'bas':'haut',phRes(p)||phSeuil(p)==null?'':String(phSeuil(p)).replace('.',',')].join(' ; ').replace(/( ; )+$/,'');
function phParse(lines,old){
  const out=[], seen=new Set();
  for(const l of lines){
    const c=l.split(';').map(x=>x.trim()), nom=c[0];if(!nom) continue;
    const u0=(c[1]||'').toLowerCase(), unite=/r[ée]ussi|[ée]chou/.test(u0)?'reussi':/sec/.test(u0)?'secondes':/palier/.test(u0)||!u0?'paliers':c[1];
    const sens=/bas|moins/i.test(c[2]||'')?'bas':/haut|plus/i.test(c[2]||'')?'haut':unite==='secondes'?'bas':'haut';
    const s=String(c[3]||'').replace(',','.'), seuil=unite==='reussi'||s===''||isNaN(+s)?null:+s;
    const o=(old||[]).find(p=>p.nom.toLowerCase()===nom.toLowerCase());let id=o?o.id:foSlug(nom);while(seen.has(id))id+='-2';seen.add(id);
    out.push({id,nom,unite,sens,seuil});
  }
  return out.length?out:old;
}
const phData=()=>S.data.cond||[];
const phOf=(eid,pid)=>phData().filter(x=>x.eleve===eid&&x.epreuve===pid&&x.valeur!=null&&x.valeur!=='').sort((a,b)=>String(a.date).localeCompare(String(b.date)));
const phUnit=(p,n)=>p.unite==='paliers'?(n>1?'paliers':'palier'):p.unite==='secondes'?'s':p.unite;
const phFmt=(p,v)=>v==null||v===''?'—':phRes(p)?(+v?'Réussi':'Échoué'):p.unite==='secondes'&&+v>=60?`${Math.floor(+v/60)} min ${pad(Math.round(+v%60))} s`:`${String(+v).replace('.',',')} ${phUnit(p,Math.abs(+v))}`;
/* Atteint ou pas : null s’il n’y a pas de seuil */
const phOk=(p,v)=>{const s=phSeuil(p);if(s==null||v==null||v==='')return null;return phRes(p)?+v===1:p.sens==='bas'?+v<=s:+v>=s;};
/* L’écart au seuil, en mots : « 1 palier au-dessus du seuil », « 12 s de trop » */
function phEcart(p,v){
  const s=phSeuil(p), ok=phOk(p,v);if(ok==null) return '';
  if(phRes(p)) return ok?'Réussi':'À réussir';
  const d=Math.round(Math.abs(+v-s)*10)/10, n=String(d).replace('.',',');
  if(!d) return 'Au seuil';
  return p.sens==='bas'?(ok?`${n} ${phUnit(p,d)} sous la limite`:`${n} ${phUnit(p,d)} de trop`):(ok?`${n} ${phUnit(p,d)} au-dessus du seuil`:`${n} ${phUnit(p,d)} sous le seuil`);
}
/* La petite courbe : SVG décrit pour les lecteurs d’écran (le tableau de repli donne chaque valeur) */
function phSpark(p,pts,id){
  if(!pts.length) return '';
  const W=168,H=44,m=6, vals=pts.map(x=>+x.valeur), s=phSeuil(p), all=s==null||phRes(p)?vals:vals.concat(s);
  let lo=Math.min(...all), hi=Math.max(...all);if(phRes(p)){lo=0;hi=1;}if(hi===lo){hi+=1;lo-=1;}
  const X=i=>pts.length<2?W/2:m+i*(W-2*m)/(pts.length-1), Y=v=>H-m-(v-lo)*(H-2*m)/(hi-lo);
  const line=pts.map((x,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(+x.valeur).toFixed(1)}`).join(' ');
  const lbl=`${p.nom} : ${pts.map(x=>phFmt(p,x.valeur)+' le '+shortDate(parse(x.date))).join(', ')}${s!=null&&!phRes(p)?` ; seuil ${phFmt(p,s)}`:''}.`;
  return `<svg class="ph-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="${id}-t"><title id="${id}-t">${esc(lbl)}</title>
    ${s!=null&&!phRes(p)?`<line class="ph-seuil" x1="0" x2="${W}" y1="${Y(s).toFixed(1)}" y2="${Y(s).toFixed(1)}" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" opacity=".45"/>`:''}
    <path d="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((x,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(+x.valeur).toFixed(1)}" r="${i===pts.length-1?3.5:2.5}" fill="currentColor"/>`).join('')}</svg>`;
}
/* Le tableau de repli de la courbe */
const phTable=(p,pts)=>`<details class="ph-det"><summary>Voir les valeurs</summary><table class="tbl ph-tbl"><caption class="vh">${esc(p.nom)}</caption><thead><tr><th scope="col">Date</th><th scope="col">Résultat</th></tr></thead><tbody>${pts.map(x=>`<tr><td>${esc(shortDate(parse(x.date)))}</td><td>${esc(phFmt(p,x.valeur))}</td></tr>`).join('')}</tbody></table></details>`;
/* Chaque épreuve d’un élève : son dernier résultat, l’écart au seuil, la courbe (fiche de l’élève) */
function phEleve(e){
  const P=phEps(), rows=P.map((p,i)=>{
    const pts=phOf(e.id,p.id), last=pts[pts.length-1], ok=last?phOk(p,last.valeur):null, s=phSeuil(p);
    return `<li class="ph-it" id="ph-it-${esc(p.id)}"><div class="ph-h"><b>${esc(p.nom)}</b><small class="muted">${phRes(p)?'Réussi ou échoué':s!=null?`Seuil : ${esc(phFmt(p,s))}${p.sens==='bas'?' au plus':''}`:'Sans seuil'}</small></div>
      <div class="ph-v">${last?`<span class="ph-last">${esc(phFmt(p,last.valeur))}</span><small class="muted">le ${esc(shortDate(parse(last.date)))}</small>${ok!=null?`<span class="chip ${ok?'ok':'bad'}">${esc(phEcart(p,last.valeur))}</span>`:''}`:'<span class="muted">Pas encore évalué</span>'}</div>
      ${pts.length?`<div class="ph-c">${phSpark(p,pts,'phs-'+esc(e.id)+'-'+i)}${phTable(p,pts)}</div>`:''}</li>`;}).join('');
  return `<h4>Condition physique</h4><ul class="ph-list" id="ph-eleve">${rows}</ul>`;
}
/* ---------- Page Formation → Condition physique : la classe, et la saisie ---------- */
function phPage(){
  const P=phEps(), gid=foGroup(), els=studentsOf(gid), can=S.conn==='shared'&&!S.archive&&(isAdmin()||S.role==='teacher');
  const ep=P.find(p=>p.id===S.pg.phe)||P[0], date=S.pg.phd||todayISO();
  const tb=`<div class="toolbar">${foGroupSel('fo-g',gid)}<span class="grow"></span>${foPeutCreer()?`<button class="btn" type="button" id="ph-new" data-act="ph-new">${icon('plus')}Nouvelle épreuve</button>`:''}</div>`;
  if(!P.length) return tb+emptyBox('Aucune épreuve','L’administration règle les épreuves dans Formation → Réglages.');
  const form=can?`<section class="panel" id="ph-saisie"><h2>Saisir des résultats</h2><div class="row phy-saisie"><label class="field"><span>Épreuve</span><select id="ph-ep">${P.map(p=>`<option value="${esc(p.id)}"${p===ep?' selected':''}>${esc(p.nom)}</option>`).join('')}</select></label>
    <label class="field"><span>Date</span><input type="date" id="ph-date" value="${esc(date)}"></label><button class="btn primary" type="button" id="ph-open" data-act="ph-open"${els.length?'':' disabled'}>Saisir pour ${esc(gName(gid))}</button></div></section>`:'';
  const cell=(e,p)=>{const L=phOf(e.id,p.id), x=L[L.length-1];if(!x) return '<td class="ph-cell muted">—</td>';const ok=phOk(p,x.valeur);
    return `<td class="ph-cell"><span class="chip ${ok==null?'off':ok?'ok':'bad'}" title="${esc(p.nom+' · '+shortDate(parse(x.date)))}">${esc(phFmt(p,x.valeur))}${ok==null?'':`<span class="vh">${ok?', seuil atteint':', sous le seuil'}</span>`}</span></td>`;};
  const rows=els.map(e=>`<tr><th scope="row"><button class="link" type="button" data-act="student" data-id="${esc(e.id)}">${esc(e.nom)}</button></th>${P.map(p=>cell(e,p)).join('')}</tr>`).join('');
  return tb+form+`<section class="panel"><h2>Derniers résultats · ${esc(gName(gid))}</h2>${els.length?`<div class="tbl-wrap"><table class="tbl ph-mat" id="ph-mat"><thead><tr><th scope="col">Élève</th>${P.map((p,i)=>`<th scope="col" class="fo-gh" title="${esc(p.nom)}"><span aria-hidden="true">${i+1}</span><span class="vh">${esc(p.nom)}</span></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <ol class="fo-leg">${P.map(p=>`<li>${esc(p.nom)}${phSeuil(p)!=null&&!phRes(p)?` <span class="muted">· seuil ${esc(phFmt(p,phSeuil(p)))}</span>`:''}</li>`).join('')}</ol>`:'<p class="help">Aucun élève dans cette classe.</p>'}
    <p class="help u-mt8">Le nom d’un élève ouvre sa fiche (onglet Condition physique) : chaque épreuve, l’écart au seuil et la courbe d’évolution.</p></section>`;
}
const phKey=(eid,pid,date)=>`${eid}__${pid}__${date}`;
function phOpen(){
  const P=phEps(), ep=P.find(p=>p.id===(($('#ph-ep')||{}).value||S.pg.phe))||P[0], date=($('#ph-date')||{}).value||todayISO(), gid=foGroup();
  if(!ep) return;
  S.pg.phe=ep.id;S.pg.phd=date;
  const base={};for(const e of studentsOf(gid)){const x=phData().find(y=>y.id===phKey(e.id,ep.id,date));if(x&&x.valeur!=null&&x.valeur!=='')base[e.id]=String(x.valeur);}
  openDrawer({kind:'fo',mode:'phys',g:gid,ep:ep.id,date,base,vals:Object.assign({},base)});
}
/* Ajouter une épreuve (administration, ou enseignant si ses droits le permettent) : elle va à la fin de la liste,
   config/ecole.formation.physique. Changer ou retirer une épreuve : Formation › Réglages, par l’administration. */
const PH_MES=[['reussi','Réussi ou échoué'],['secondes','Un temps, en secondes'],['paliers','Un nombre de paliers'],['autre','Une autre mesure']];
function phNewDrawer(d){
  const v=d.v, num=v.mes!=='reussi';
  return dTop('Condition physique','Nouvelle épreuve','Elle s’ajoute à la liste de toutes les classes.')+`<form class="dr-body" id="phn-form" data-form="ph-new" novalidate>
    <label class="field"><span>Nom de l’épreuve</span><input id="phn-nom" maxlength="90" value="${esc(v.nom)}" placeholder="Ex. Transport de tuyaux sur 30 m" autocomplete="off"></label>
    <label class="field"><span>Ce qu’on note</span><select id="phn-mes">${PH_MES.map(([k,l])=>`<option value="${k}"${v.mes===k?' selected':''}>${l}</option>`).join('')}</select></label>
    ${v.mes==='autre'?`<label class="field"><span>Unité</span><input id="phn-unite" maxlength="20" value="${esc(v.unite)}" placeholder="Ex. répétitions, kg, mètres" autocomplete="off"></label>`:''}
    ${num?`<div class="grid2"><label class="field"><span>Le meilleur résultat est</span><select id="phn-sens"><option value="haut"${v.sens==='haut'?' selected':''}>Le plus haut</option><option value="bas"${v.sens==='bas'?' selected':''}>Le plus bas</option></select></label>
      <label class="field"><span>Seuil de réussite (facultatif)</span><input id="phn-seuil" inputmode="decimal" maxlength="8" value="${esc(v.seuil)}" autocomplete="off"></label></div>`:''}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="phn-save"${dis()}>Ajouter l’épreuve</button></div></form>`;
}
const phNewGrab=d=>{for(const k of ['nom','mes','unite','sens','seuil']){const e=$('#phn-'+k);if(e)d.v[k]=String(e.value||'').trim();}};
async function phNewSave(){
  const d=S.dr;if(!d||d.mode!=='phnew'||S.busy||!foPeutCreer()) return;
  phNewGrab(d);
  const v=d.v, P=phEps(), nom=v.nom.replace(/[;\s]+/g,' ').trim(), unite=v.mes==='autre'?v.unite.replace(/[;\s]+/g,' ').trim():v.mes, n=v.seuil===''?null:+v.seuil.replace(',','.');
  d.err=!nom?'Indiquez le nom de l’épreuve.':P.some(p=>p.nom.toLowerCase()===nom.toLowerCase())?'Cette épreuve existe déjà.':!unite?'Indiquez l’unité.':v.mes!=='reussi'&&n!=null&&(isNaN(n)||n<0)?'Le seuil doit être un nombre.':'';
  if(d.err){renderDrawer();return;}
  const pris=new Set(P.map(p=>p.id).concat(phData().map(x=>x.epreuve))), b=foSlug(nom);let id=b, i=2;while(pris.has(id)) id=b+'-'+i++;
  const p={id,nom,unite,sens:v.mes==='reussi'?'haut':v.sens==='bas'?'bas':'haut',seuil:v.mes==='reussi'?null:n};
  const c=configDoc();c.formation=Object.assign({},c.formation||{},{physique:[...P,p]});
  if(await saveConfig(c,'Épreuve ajoutée')){logEv('formation','a ajouté l’épreuve physique « '+nom+' »');S.pg.phe=id;if(S.dr===d)S.dr=null;render();}
}
document.addEventListener('submit',e=>{if(e.target.dataset.form!=='ph-new') return;e.preventDefault();phNewSave();});
document.addEventListener('change',e=>{const d=S.dr;if(e.target.id!=='phn-mes'||!d||d.mode!=='phnew') return;phNewGrab(d);d.v.sens=d.v.mes==='secondes'?'bas':'haut';d.err='';renderDrawer();const s=$('#phn-mes');if(s)s.focus();});
const phDirty=d=>xNorm(d.vals)!==xNorm(d.base);
function phDrawer(d){
  const p=phEps().find(x=>x.id===d.ep), els=studentsOf(d.g);
  if(!p) return goneHTML('Épreuve');
  const n=els.filter(e=>d.vals[e.id]!=null&&d.vals[e.id]!=='').length, s=phSeuil(p);
  const li=e=>{const v=d.vals[e.id];
    const inp=phRes(p)?`<span class="att-btns" role="group" aria-label="${esc('Résultat '+deNom(e.nom))}"><button type="button" class="ab ab-P" id="ph-${esc(e.id)}-1" data-act="ph-set" data-el="${esc(e.id)}" data-v="1" aria-pressed="${v==='1'}">Réussi</button><button type="button" class="ab ab-A" id="ph-${esc(e.id)}-0" data-act="ph-set" data-el="${esc(e.id)}" data-v="0" aria-pressed="${v==='0'}">Échoué</button></span>`
      :`<input class="xr-n ph-n" type="number" id="phv-${esc(e.id)}" data-phv="${esc(e.id)}" min="0" step="${p.unite==='paliers'?'0.5':'1'}" inputmode="decimal" aria-label="${esc(p.nom+' '+deNom(e.nom)+' ('+(p.unite==='secondes'?'secondes':p.unite)+')')}" value="${esc(v||'')}"><span class="muted sm">${esc(p.unite)}</span>`;
    return `<li><span class="st-num sm" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span><span class="nm">${esc(e.nom)}</span>${inp}</li>`;};
  return dTop('Condition physique',esc(p.nom),esc(`${gName(d.g)} · ${dayLabel(parse(d.date))}`))+`<form class="dr-body" id="ph-form" data-form="ph" novalidate>
    <p class="help">${phRes(p)?'Réussi ou échoué pour chaque élève.':s!=null?`Seuil : ${esc(phFmt(p,s))}${p.sens==='bas'?' au plus':''}. Laissez vide un élève qui n’a pas fait l’épreuve.`:'Laissez vide un élève qui n’a pas fait l’épreuve.'}</p>
    <ul class="att-list ph-in">${els.map(li).join('')}</ul><p class="help" id="ph-count">${pl(n,'résultat','résultats')} sur ${els.length}</p>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>
    <div class="dr-foot">${d.confirmClose?closeAsk('Les résultats entrés ne sont pas enregistrés.'):`<button class="btn primary" type="submit" form="ph-form" id="ph-save"${dis()}>Enregistrer les résultats</button>`}</div>`;
}
async function phSave(close){
  const d=S.dr;if(!d||d.mode!=='phys') return;
  d.confirmClose=false;
  const p=phEps().find(x=>x.id===d.ep);if(!p) return;
  const fns=[], now=new Date().toISOString();
  for(const e of studentsOf(d.g)){
    const v=d.vals[e.id], b=d.base[e.id];if(String(v==null?'':v)===String(b==null?'':b)) continue;
    const ref=col('condition').doc(phKey(e.id,p.id,d.date)), old=phData().find(y=>y.id===phKey(e.id,p.id,d.date));
    if(v==null||v===''){fns.push(()=>ref.delete());continue;}
    const n=+String(v).replace(',','.');if(isNaN(n)||n<0){d.err=`Valeur à corriger pour ${e.nom}.`;renderDrawer();return;}
    fns.push(()=>ref.set(Object.assign(old&&old.exemple?{exemple:true}:{},{eleve:e.id,groupe:e.groupe||'',epreuve:p.id,date:d.date,valeur:n,par:whoAmI(),le:now})));
  }
  if(!fns.length){if(S.dr===d)S.dr=null;render();return;}
  const ok=await runAll(fns,pl(fns.length,'résultat enregistré','résultats enregistrés'));
  if(ok){logEv('formation',`a inscrit la condition physique : ${p.nom}, ${gName(d.g)} (${pl(fns.length,'élève','élèves')})`);if(S.dr===d)S.dr=null;}
  render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="ph-"]');if(!b||b.disabled) return;
  const d=S.dr;
  if(b.dataset.act==='ph-open') phOpen();
  else if(b.dataset.act==='ph-new') openDrawer({kind:'fo',mode:'phnew',v:{nom:'',mes:'reussi',unite:'',sens:'haut',seuil:''}});
  else if(b.dataset.act==='ph-set'&&d&&d.mode==='phys'){const id=b.dataset.el;d.vals[id]=d.vals[id]===b.dataset.v?'':b.dataset.v;renderDrawer();}
});
document.addEventListener('input',e=>{const t=e.target, d=S.dr;if(!t.dataset||t.dataset.phv==null||!d||d.mode!=='phys') return;d.vals[t.dataset.phv]=String(t.value||'');const c=$('#ph-count');if(c){const els=studentsOf(d.g), n=els.filter(x=>d.vals[x.id]!=null&&d.vals[x.id]!=='').length;c.textContent=`${pl(n,'résultat','résultats')} sur ${els.length}`;}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ph-ep')S.pg.phe=t.value;else if(t.id==='ph-date')S.pg.phd=t.value;});
document.addEventListener('submit',e=>{if(e.target.dataset.form!=='ph') return;e.preventDefault();if(!S.busy) phSave();});
