/* ---------- Diplômés et emploi, offres d’emploi ----------
   diplomes/<élève> : le suivi d’un élève qui a terminé (ou qui termine) le DEP. Le document garde son nom, sa classe et
     l’année (la cohorte) : il reste après la clôture de l’année, quand la fiche de l’élève et son compte sont retirés.
     { eleve, nom, groupe, classe, annee, fin (date de fin de la formation), statut recherche|embauche|etudes|autre,
       employeur (id d’un service incendie de la liste, ou ''), employeurNom (un autre employeur), poste plein|partiel|appel|prev|autre,
       embauche (date), region, source stage|offre|autre, note (administration), maj, par, exemple }
     L’administration lit et écrit tout. L’élève lit et met à jour SON statut depuis son espace (statut, employeur, poste,
     date d’embauche, région, source) tant que son compte existe : la règle member() demande que sa fiche existe encore.
     Après la clôture de l’année (fiche et compte retirés), c’est l’administration qui fait la mise à jour.
   offres/<id> : une offre d’emploi { titre, service, serviceNom, lieu, poste, limite (date), description, postuler, par, role, cree, maj, exemple }
     Publiée par l’administration ou par un compte « Service incendie » (service = sa référence ; il ne modifie que les
     siennes). Les élèves la voient dans leur espace ; passé la date limite, elle n’est plus montrée.
   config/ecole.placement { publier, mois, taux, n, cohortes, maj } : le chiffre résumé que l’administration choisit de
     publier sur la page de connexion (recopié dans config/public par pubFrom, 22-admissions.js). Désactivé par défaut. */
const DP_ST={recherche:['warn','En recherche'],embauche:['ok','Embauché'],etudes:['info','Aux études'],autre:['off','Autre']};
const DP_POSTE={plein:'Pompier à temps plein',partiel:'Pompier à temps partiel',appel:'Pompier sur appel',prev:'Préventionniste',autre:'Autre poste'};
const DP_SRC={stage:'Le stage',offre:'Une offre d’emploi',autre:'Autre'};
const DP_MOIS=[3,6,12];
/* une mise à jour de plus de six mois est à refaire */
const DP_VIEUX=183;
const dpL=()=>S.data.diplomes||[];
const ofL=()=>S.data.offres||[];
const dpCan=()=>isAdmin()&&S.conn==='shared'&&!S.archive;
const dpCoh=x=>[x.classe||'Classe ?',x.annee||''].filter(Boolean).join(' · ');
const dpEmp=x=>x.employeur?((typeof svcOf==='function'&&svcOf(x.employeur))||{}).nom||x.employeurNom||'Service incendie':x.employeurNom||'';
const dpPlus=(d,m)=>{const x=parse(d);x.setMonth(x.getMonth()+m);return iso(x);};
const dpJour=t=>t?String(t).slice(0,10):'';
const dpVieux=(x,t)=>!x.maj||daysBetween(dpJour(x.maj),t||todayISO())>DP_VIEUX;
/* Placé à m mois : embauché, avec une date d’embauche au plus m mois après la fin. Ne comptent que les diplômés dont la
   fin date d’au moins m mois (sinon : null, pas encore mesurable). */
function dpTaux(L,m,t){
  t=t||todayISO();
  const el=L.filter(x=>x.fin&&dpPlus(x.fin,m)<=t);if(!el.length) return null;
  const ok=el.filter(x=>x.statut==='embauche'&&x.embauche&&x.embauche<=dpPlus(x.fin,m)).length;
  return {n:el.length,ok,p:Math.round(ok/el.length*100)};
}
/* Les cohortes : une par classe et par année, la plus récente d’abord */
function dpCohortes(L){
  const m=new Map();
  for(const x of L){const k=dpCoh(x);if(!m.has(k))m.set(k,{k,annee:x.annee||'',classe:x.classe||'',fin:x.fin||'',L:[]});const c=m.get(k);c.L.push(x);if((x.fin||'')>c.fin)c.fin=x.fin||'';}
  return [...m.values()].sort((a,b)=>String(b.fin).localeCompare(String(a.fin))||collator.compare(a.k,b.k));
}
const dpPct=r=>r?`${r.p} %`:'—';
const dpPctT=(r,m)=>r?`${r.ok} sur ${r.n} placés à ${m} mois`:`Pas encore mesurable à ${m} mois`;
/* Le chiffre à publier : toutes les cohortes mesurables à m mois */
function dpResume(m){
  const L=dpL(), r=dpTaux(L,m);if(!r) return null;
  const C=dpCohortes(L.filter(x=>x.fin&&dpPlus(x.fin,m)<=todayISO())).map(c=>c.annee).filter((v,i,a)=>v&&a.indexOf(v)===i);
  return {taux:r.p,n:r.n,mois:m,cohortes:C.length?(C.length>1?'cohortes ':'cohorte ')+C.slice().sort().join(', '):''};
}
/* Ce que config/public reçoit (22-admissions.js, pubFrom) : rien tant que l’administration ne publie pas */
function dpPub(c){
  const p=(c||{}).placement;
  return p&&p.publier===true&&p.taux!=null?{placement:{taux:+p.taux,n:+p.n||0,mois:+p.mois||6,cohortes:String(p.cohortes||'')}}:{};
}

/* ---------- Lectures : selon le rôle ---------- */
let empFor=null, empU=[];
function empSub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  const a=locked()?myAcct():null;
  const who=a?(a.role==='student'&&S.student?'el:'+S.student:a.role==='service'&&a.ref?'sv:'+a.ref:a.role==='teacher'?'en':''):S.canAdmin!==false?'admin':S.canWrite!==false?'en':'';
  if(who===empFor) return;
  for(const u of empU){try{u();}catch(e){}}empU=[];empFor=who;
  const D=LIVE();D.diplomes=[];D.offres=[];
  if(!who||who==='en') return;
  const put=(k,q)=>empU.push(q.onSnapshot(x=>{if(empFor!==who)return;LIVE()[k]=x.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{if(empFor===who){LIVE()[k]=[];schedule();}}));
  try{
    put('offres',col('offres'));
    if(who==='admin') put('diplomes',col('diplomes'));
    else if(who.startsWith('el:')){const id=who.slice(3);empU.push(col('diplomes').doc(id).onSnapshot(s=>{if(empFor!==who)return;LIVE().diplomes=s.exists?[Object.assign({},s.data(),{id})]:[];schedule();},()=>{}));}
  }catch(e){}
}

/* ---------- Diplômés et emploi (administration) ---------- */
function dpPage(){
  const L=dpL(), t=todayISO(), coh=S.pg.dpc||'', can=dpCan(), C=dpCohortes(L);
  const V=L.filter(x=>!coh||dpCoh(x)===coh).sort((a,b)=>String(b.fin||'').localeCompare(String(a.fin||''))||collator.compare(a.nom||'',b.nom||''));
  const tb=`<div class="toolbar"><select id="dp-coh" aria-label="Cohorte"><option value="">Toutes les cohortes</option>${C.map(c=>`<option value="${esc(c.k)}"${c.k===coh?' selected':''}>${esc(c.k)}</option>`).join('')}</select><span class="grow"></span>
    ${L.length?`<button class="btn" type="button" id="dp-csv" data-dp="csv">${icon('down')}Exporter (CSV)</button>`:''}${can?`<button class="btn" type="button" id="dp-fin" data-dp="finissants">${icon('users')}Ajouter les finissants</button><button class="btn primary" type="button" id="dp-new" data-dp="new">${icon('plus')}Ajouter un diplômé</button>`:''}</div>`;
  if(!L.length) return tb+emptyBox('Aucun diplômé suivi','« Ajouter les finissants » crée le suivi de chaque élève d’une classe qui termine. L’élève met ensuite son statut d’emploi à jour depuis son espace, tant que son compte existe ; ensuite, l’administration le fait ici.');
  const emb=V.filter(x=>x.statut==='embauche').length, rech=V.filter(x=>x.statut==='recherche').length, vx=V.filter(x=>dpVieux(x,t)).length, r6=dpTaux(V,6,t);
  const tiles=`<div class="xm-tiles" role="group" aria-label="Les diplômés en chiffres"><div class="xm-tile"><span class="lbl">Diplômés suivis</span><b>${V.length}</b><small>${pl(dpCohortes(V).length,'cohorte','cohortes')}</small></div>
    <div class="xm-tile"><span class="lbl">Embauchés</span><b>${emb}</b><small>${V.length?Math.round(emb/V.length*100)+' % aujourd’hui':''}</small></div>
    <div class="xm-tile"><span class="lbl">Placement à 6 mois</span><b>${dpPct(r6)}</b><small>${esc(dpPctT(r6,6))}</small></div>
    <div class="xm-tile"><span class="lbl">À relancer</span><b class="${vx?'warn':''}">${vx}</b><small>${rech?pl(rech,'en recherche','en recherche')+' · ':''}mise à jour de plus de 6 mois</small></div></div>`;
  const cohT=`<section class="panel" id="dp-coh-t"><h2>Placement par cohorte</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Cohorte</th><th scope="col" class="num">Diplômés</th>${DP_MOIS.map(m=>`<th scope="col" class="num">${m} mois</th>`).join('')}<th scope="col" class="num">Embauchés aujourd’hui</th><th scope="col" class="num">En recherche</th></tr></thead>
    <tbody>${C.filter(c=>!coh||c.k===coh).map(c=>{const n=c.L.length, e=c.L.filter(x=>x.statut==='embauche').length;return `<tr><th scope="row">${esc(c.k)}${c.fin?`<small class="muted"> · fin ${esc(shortDate(parse(c.fin)))} ${parse(c.fin).getFullYear()}</small>`:''}</th><td class="num">${n}</td>${DP_MOIS.map(m=>{const r=dpTaux(c.L,m,t);return `<td class="num" title="${esc(dpPctT(r,m))}">${dpPct(r)}</td>`;}).join('')}<td class="num">${e} <small class="muted">(${n?Math.round(e/n*100):0} %)</small></td><td class="num">${c.L.filter(x=>x.statut==='recherche').length}</td></tr>`;}).join('')}</tbody></table></div>
    <p class="help u-mt8">Placé à 3, 6 ou 12 mois : embauché, avec une date d’embauche au plus 3, 6 ou 12 mois après la fin de la formation. « — » : la cohorte n’a pas encore atteint ce délai.</p></section>`;
  const cnt=(f)=>{const m=new Map();for(const x of V.filter(y=>y.statut==='embauche')){const k=f(x)||'Non précisé';m.set(k,(m.get(k)||0)+1);}return [...m.entries()].sort((a,b)=>b[1]-a[1]||collator.compare(a[0],b[0]));};
  const bars=(id,h,E)=>{const max=Math.max(1,...E.map(e=>e[1]));return `<div id="${id}"><h3 class="sb-h3">${h}</h3>${E.length?`<ul class="dp-bars">${E.map(([k,n])=>`<li><span class="dp-bl">${esc(k)}</span><span class="dp-bb" aria-hidden="true"><i style="width:${Math.round(n/max*100)}%"></i></span><b class="dp-bn">${n}</b></li>`).join('')}</ul>`:'<p class="help">Aucun diplômé embauché.</p>'}</div>`;};
  const rep=`<section class="panel u-mt14"><h2>Où travaillent les diplômés embauchés</h2><div class="dp-2">${bars('dp-emp','Par employeur',cnt(dpEmp))}${bars('dp-poste','Par type de poste',cnt(x=>DP_POSTE[x.poste]||''))}</div></section>`;
  const pubP=dpPubPanel();
  const rows=V.map(x=>{const s=DP_ST[x.statut]||DP_ST.recherche, old=dpVieux(x,t);
    return xRow('xm-dp',`data-dp="open" data-id="${esc(x.id)}"`,`<div class="xm-t"><b>${esc(x.nom||'Diplômé')}</b><small>${esc(dpCoh(x))}</small></div><span><span class="chip ${s[0]}">${s[1]}</span></span>
      <div class="xm-t"><span>${esc(dpEmp(x)||'—')}</span><small>${esc(x.statut==='embauche'?DP_POSTE[x.poste]||'':'')}${x.region?(x.statut==='embauche'&&x.poste?' · ':'')+esc(x.region):''}</small></div>
      <span class="xm-m">${x.embauche?esc(shortDate(parse(x.embauche))+' '+parse(x.embauche).getFullYear()):'—'}</span>
      <span class="xm-m${old?' warn-t':''}">${x.maj?esc(shortDate(parse(dpJour(x.maj)))+' '+dpJour(x.maj).slice(0,4)):'Jamais'}${x.par==='eleve'?' <small class="muted">par l’élève</small>':''}</span>`,'Diplômé '+(x.nom||''));}).join('');
  return tb+tiles+cohT+rep+pubP+`<section class="panel u-mt14" id="dp-list"><h2>Diplômés${coh?' · '+esc(coh):''} <small class="muted">· ${V.length}</small></h2>
    ${xList('xm-dp',[['Diplômé'],['Statut'],['Employeur'],['Embauche'],['Mise à jour']],rows)}
    <p class="help u-mt8">L’élève met son statut à jour depuis son espace tant que son compte existe (sa fiche d’élève doit exister). Après la clôture de l’année, l’administration le fait ici.</p></section>`;
}
/* Le chiffre de la page de connexion : désactivé par défaut ; l’administration choisit le délai, voit l’aperçu et publie */
function dpPubPanel(){
  const p=cfg().placement||{}, m=+(S.pg.dpm||p.mois||6), r=dpResume(m), on=p.publier===true, can=dpCan();
  const txt=x=>`${x.taux} % de nos diplômés avaient un emploi ${x.mois} mois après leur formation (${pl(x.n,'diplômé','diplômés')}${x.cohortes?', '+x.cohortes:''}).`;
  return `<section class="panel u-mt14" id="dp-pub"><h2>Sur la page de connexion</h2>
    <p class="help">Un chiffre résumé, pour le recrutement, que tout le monde voit avant de se connecter. ${on?`<b>Publié</b> : « ${esc(txt(p))} »`:'Rien n’est publié.'}</p>
    <div class="row u-mt8"><label class="field u-m0"><span>Délai</span><select id="dp-pub-m">${[6,12].map(k=>`<option value="${k}"${k===m?' selected':''}>${k} mois</option>`).join('')}</select></label>
      <p class="u-m0" id="dp-pub-apercu">${r?`Aperçu : « ${esc(txt(r))} »`:`<span class="muted">Aucune cohorte n’a encore atteint ${m} mois.</span>`}</p></div>
    ${can?`<div class="row u-mt8">${r?`<button class="btn primary" type="button" id="dp-pub-on" data-dp="pub"${dis()}>${on?'Mettre à jour le chiffre publié':'Publier ce chiffre'}</button>`:''}${on?`<button class="btn" type="button" id="dp-pub-off" data-dp="unpub"${dis()}>Retirer de la page de connexion</button>`:''}</div>`:''}</section>`;
}
async function dpPublier(on){
  if(!dpCan()||S.busy) return;
  const c=configDoc(), m=+(S.pg.dpm||(c.placement||{}).mois||6), r=dpResume(m);
  if(on&&!r) return;
  c.placement=on?Object.assign({publier:true},r,{maj:new Date().toISOString()}):Object.assign({},c.placement||{},{publier:false});
  if(await saveConfig(c,on?'Chiffre publié sur la page de connexion':'Chiffre retiré de la page de connexion')) logEv('params',on?`a publié le taux de placement (${r.taux} % à ${m} mois)`:'a retiré le taux de placement de la page de connexion');
}
/* La fiche d’un diplômé (administration) */
function dpDrawer(d){
  const x=d.id?byId(dpL(),d.id):null;if(d.id&&!x) return goneHTML('Diplômé');
  /* d.v : ce qui était tapé, quand un message d’erreur redessine la fenêtre */
  const v=Object.assign({},x||{statut:'recherche',fin:cfg().fin||'',annee:cfg().annee||''},d.v||{}), svcs=typeof svcList==='function'?svcList():[];
  const elSel=x?'':`<label class="field"><span>Élève (de la liste) ou nom</span><select id="dp-el"><option value="">Une personne qui n’est plus dans la liste…</option>${groups().map(g=>{const els=studentsOf(g.id).filter(e=>!byId(dpL(),e.id));return els.length?`<optgroup label="${esc(g.nom)}">${els.map(e=>`<option value="${esc(e.id)}">${esc(e.nom)}</option>`).join('')}</optgroup>`:'';}).join('')}</select></label>
    <label class="field"><span>Nom (si la personne n’est plus dans la liste)</span><input id="dp-nom" maxlength="80" autocomplete="off"></label>`;
  return dTop('Diplômé',x?esc(x.nom||''):'Ajouter un diplômé',x?esc(dpCoh(x)):'Le suivi d’emploi après le DEP')+`<form class="dr-body" data-form="dp" novalidate>${elSel}
    <div class="grid3"><label class="field"><span>Classe</span><input id="dp-cl" maxlength="40" value="${esc(v.classe||'')}" placeholder="Ex. Classe 117" autocomplete="off"></label><label class="field"><span>Année</span><input id="dp-an" maxlength="20" value="${esc(v.annee||'')}" placeholder="Ex. 2025–2026" autocomplete="off"></label><label class="field"><span>Fin de la formation</span><input type="date" id="dp-finf" value="${esc(v.fin||'')}"></label></div>
    ${dpChampsHTML(v,svcs,'')}
    <label class="field"><span>Note de l’école</span><textarea id="dp-note" rows="2" maxlength="600">${esc(v.note||'')}</textarea></label>
    ${x&&x.maj?`<p class="help">Mis à jour le ${esc(longDate(parse(dpJour(x.maj))))}${x.par==='eleve'?' par l’élève':x.par?' par '+esc(x.par):''}.</p>`:''}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="dp-save"${dis()}>Enregistrer</button>${x&&dpCan()?(d.ask?`<button class="btn danger" type="button" id="dp-del-yes" data-dp="del-yes">Retirer ce diplômé du suivi</button><button class="btn ghost" type="button" data-dp="ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-dp="ask">Retirer</button>'):''}</div></form>`;
}
/* Les champs de l’emploi (administration ; l’espace élève a les siens, dans son ombre) */
function dpChampsHTML(v,svcs,p){
  const emp=v.employeur||'', autre=!emp&&v.employeurNom;
  return `<fieldset class="stg-crit"><legend>Statut</legend><div class="stg-niv">${Object.entries(DP_ST).map(([k,s])=>`<label class="stg-r"><input type="radio" name="dp-st" id="dp-st-${k}" value="${k}"${(v.statut||'recherche')===k?' checked':''}> <span>${s[1]}</span></label>`).join('')}</div></fieldset>
    <div class="grid2"><label class="field"><span>Employeur</span><select id="dp-emp"><option value="">${autre?'Autre employeur':'Aucun ou autre employeur'}</option>${svcs.map(s=>`<option value="${esc(s.id)}"${s.id===emp?' selected':''}>${esc(s.nom)}</option>`).join('')}</select></label>
      <label class="field"><span>Autre employeur</span><input id="dp-empn" maxlength="120" value="${esc(emp?'':v.employeurNom||'')}" placeholder="Ex. Ville de Blainville" autocomplete="off"></label></div>
    <div class="grid3"><label class="field"><span>Poste</span><select id="dp-poste"><option value="">—</option>${Object.entries(DP_POSTE).map(([k,l])=>`<option value="${k}"${v.poste===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="field"><span>Date d’embauche</span><input type="date" id="dp-emb" value="${esc(v.embauche||'')}"></label>
      <label class="field"><span>Région</span><input id="dp-reg" maxlength="80" value="${esc(v.region||'')}" placeholder="Ex. Laurentides" autocomplete="off"></label></div>
    <label class="field"><span>L’emploi trouvé grâce à</span><select id="dp-src"><option value="">—</option>${Object.entries(DP_SRC).map(([k,l])=>`<option value="${k}"${v.source===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
}
/* Lire les champs de l’emploi : un objet, ou un message d’erreur */
function dpLire(g){
  const r=(document.querySelector('#drawer input[name="dp-st"]:checked')||{}).value||'recherche';
  const o={statut:DP_ST[r]?r:'recherche',employeur:g('dp-emp'),employeurNom:g('dp-emp')?'':g('dp-empn').slice(0,120),poste:DP_POSTE[g('dp-poste')]?g('dp-poste'):'',embauche:/^\d{4}-\d{2}-\d{2}$/.test(g('dp-emb'))?g('dp-emb'):'',region:g('dp-reg').slice(0,80),source:DP_SRC[g('dp-src')]?g('dp-src'):''};
  if(o.statut==='embauche'&&!o.embauche) return 'Indiquez la date d’embauche.';
  if(o.statut==='embauche'&&!o.employeur&&!o.employeurNom) return 'Indiquez l’employeur.';
  if(o.statut!=='embauche'){o.embauche=o.statut==='autre'?o.embauche:'';}
  return o;
}
async function dpSave(){
  const d=S.dr;if(!d||d.mode!=='dp'||S.busy||!dpCan()) return;
  const g=id=>String(($('#'+id)||{}).value||'').trim(), x=d.id?byId(dpL(),d.id):null, err=m=>{d.err=m;renderDrawer();};
  const o=dpLire(g);
  d.v={classe:g('dp-cl'),annee:g('dp-an'),fin:g('dp-finf'),note:g('dp-note'),statut:(document.querySelector('#drawer input[name="dp-st"]:checked')||{}).value||'recherche',employeur:g('dp-emp'),employeurNom:g('dp-empn'),poste:g('dp-poste'),embauche:g('dp-emb'),region:g('dp-reg'),source:g('dp-src')};
  if(typeof o==='string') return err(o);
  let id=d.id, base={};
  if(!x){
    const eid=g('dp-el'), e=eid?byId(S.data.eleves,eid):null, nom=e?e.nom:g('dp-nom');
    if(!nom) return err('Choisissez l’élève ou écrivez le nom.');
    id=e?e.id:foId('dp');if(byId(dpL(),id)) return err('Cet élève est déjà suivi.');
    base={eleve:e?e.id:'',nom,groupe:e?e.groupe||'':''};
  }
  const fin=g('dp-finf');if(fin&&!/^\d{4}-\d{2}-\d{2}$/.test(fin)) return err('Date de fin invalide.');
  const data=Object.assign(base,{classe:g('dp-cl')||(base.groupe?gName(base.groupe):x&&x.classe||''),annee:g('dp-an'),fin},o,{note:g('dp-note').slice(0,600),maj:new Date().toISOString(),par:whoAmI()||'Administration'});
  d.err='';
  const ok=await write(()=>x?col('diplomes').doc(id).update(data):col('diplomes').doc(id).set(data),x?'Suivi enregistré':'Diplômé ajouté');
  if(ok){logEv('eleves',`${x?'a mis à jour':'a ajouté'} le suivi d’emploi ${deNom(data.nom||x.nom)}`);S.dr=null;}
  render();
}
/* Les finissants d’une classe : un suivi pour chaque élève qui n’en a pas encore (statut « en recherche ») */
function dpFinDrawer(d){
  const gs=groups();
  return dTop('Diplômés','Ajouter les finissants','Un suivi pour chaque élève de la classe')+`<form class="dr-body" data-form="dp-fin" novalidate>
    <label class="field"><span>Classe</span><select id="dpf-g">${gs.map(g=>{const n=studentsOf(g.id).filter(e=>!byId(dpL(),e.id)).length;return `<option value="${esc(g.id)}"${d.g===g.id?' selected':''}>${esc(g.nom)} · ${pl(n,'élève à ajouter','élèves à ajouter')}</option>`;}).join('')}</select></label>
    <div class="grid2"><label class="field"><span>Année (cohorte)</span><input id="dpf-an" maxlength="20" value="${esc(cfg().annee||'')}" autocomplete="off"></label><label class="field"><span>Fin de la formation</span><input type="date" id="dpf-fin" value="${esc(cfg().fin||'')}"></label></div>
    <p class="help">Chaque élève voit ensuite « Mon emploi » dans son espace et met son statut à jour lui-même.</p>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="dpf-save"${dis()}>Ajouter</button></div></form>`;
}
async function dpFinSave(){
  const d=S.dr;if(!d||S.busy||!dpCan()) return;
  const g=String(($('#dpf-g')||{}).value||''), an=String(($('#dpf-an')||{}).value||'').trim(), fin=String(($('#dpf-fin')||{}).value||'');
  const els=studentsOf(g).filter(e=>!byId(dpL(),e.id));
  if(!els.length){d.err='Tous les élèves de cette classe sont déjà suivis.';renderDrawer();return;}
  const now=new Date().toISOString(), me=whoAmI()||'Administration';
  S.dr=null;
  if(await runAll(els.map(e=>()=>col('diplomes').doc(e.id).set({eleve:e.id,nom:e.nom,groupe:g,classe:gName(g),annee:an,fin,statut:'recherche',employeur:'',employeurNom:'',poste:'',embauche:'',region:'',source:'',note:'',maj:now,par:me})),pl(els.length,'finissant ajouté','finissants ajoutés')))
    logEv('eleves',`a ajouté ${pl(els.length,'finissant','finissants')} de ${gName(g)} au suivi d’emploi`);
}
async function dpDel(){
  const d=S.dr, x=d&&byId(dpL(),d.id);if(!x||S.busy||!dpCan()) return;
  S.dr=null;
  if(await write(()=>col('diplomes').doc(x.id).delete(),'Diplômé retiré du suivi')) logEv('eleves',`a retiré ${x.nom||'un diplômé'} du suivi d’emploi`);
  render();
}
function dpCSV(){
  const coh=S.pg.dpc||'', L=dpL().filter(x=>!coh||dpCoh(x)===coh).sort((a,b)=>collator.compare(dpCoh(a),dpCoh(b))||collator.compare(a.nom||'',b.nom||''));
  const t=todayISO(), C=dpCohortes(L);
  const lines=[['Nom','Classe','Année','Fin de la formation','Statut','Employeur','Poste','Date d’embauche','Région','Source','Mise à jour','Par']]
    .concat(L.map(x=>[x.nom||'',x.classe||'',x.annee||'',x.fin||'',(DP_ST[x.statut]||DP_ST.recherche)[1],dpEmp(x),DP_POSTE[x.poste]||'',x.embauche||'',x.region||'',DP_SRC[x.source]||'',dpJour(x.maj),x.par==='eleve'?'Élève':x.par||'']))
    .concat([[],['Cohorte','Diplômés','Placement à 3 mois','Placement à 6 mois','Placement à 12 mois','Embauchés aujourd’hui']])
    .concat(C.map(c=>[c.k,c.L.length].concat(DP_MOIS.map(m=>{const r=dpTaux(c.L,m,t);return r?r.p+' %':'';}),[c.L.filter(x=>x.statut==='embauche').length])));
  return saveFile(`diplomes-emploi-${t}.csv`,new Blob([csvText(lines)],{type:'text/csv'}));
}

/* ---------- Offres d’emploi : l’administration et les services incendie ---------- */
const ofActive=(o,t)=>!o.limite||o.limite>=(t||todayISO());
const ofMine=o=>{const a=myAcct();return S.role==='service'?!!a&&o.role==='service'&&o.service===a.ref:isAdmin();};
const ofCanNew=()=>S.conn==='shared'&&!S.archive&&(isAdmin()||(S.role==='service'&&!!(myAcct()||{}).ref));
const ofSvcNom=o=>o.serviceNom||((typeof svcOf==='function'&&svcOf(o.service))||{}).nom||'';
function ofPage(){
  const t=todayISO(), svc=S.role==='service', a=myAcct();
  const L=ofL().filter(o=>!svc||(a&&o.service===a.ref)).sort((x,y)=>String(x.limite||'9').localeCompare(String(y.limite||'9')));
  const act=L.filter(o=>ofActive(o,t)), old=L.filter(o=>!ofActive(o,t));
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${act.length}</b>${act.length>1?'offres actives':'offre active'}</span></p><span class="grow"></span>${ofCanNew()?`<button class="btn primary" type="button" id="of-new" data-of="new">${icon('plus')}Nouvelle offre</button>`:''}</div>`;
  const card=o=>`<article class="panel of-card${ofActive(o,t)?'':' of-old'}" id="of-${esc(o.id)}"><div class="of-h"><div><h3 class="of-t">${esc(o.titre||'Offre')}</h3><p class="muted sm u-m0">${esc([ofSvcNom(o),o.lieu].filter(Boolean).join(' · '))}</p></div>
      <span class="of-chips">${o.poste?`<span class="chip info">${esc(DP_POSTE[o.poste]||o.poste)}</span>`:''}${ofActive(o,t)?(o.limite?`<span class="chip ${daysBetween(t,o.limite)<=7?'warn':'off'}">Jusqu’au ${esc(shortDate(parse(o.limite)))}</span>`:''):'<span class="chip off">Expirée</span>'}${o.exemple?'<span class="chip off">Exemple</span>':''}</span></div>
    ${o.description?`<p class="pre of-d">${esc(o.description)}</p>`:''}${o.postuler?`<p class="of-p"><b>Pour postuler :</b> ${esc(o.postuler)}</p>`:''}
    <p class="help u-m0">Publiée ${o.role==='service'?'par le service incendie':'par l’école'}${o.cree?' le '+esc(shortDate(parse(dpJour(o.cree)))):''}.</p>
    ${ofMine(o)&&S.conn==='shared'&&!S.archive?`<div class="row u-mt8"><button class="btn sm" type="button" data-of="edit" data-id="${esc(o.id)}">${icon('pen')}Modifier</button></div>`:''}</article>`;
  if(!L.length) return tb+emptyBox('Aucune offre d’emploi',svc?'Publiez une offre : les élèves et les diplômés de l’école la voient dans leur espace jusqu’à la date limite.':'L’école et les services incendie publient ici leurs offres ; les élèves et les diplômés les voient dans leur espace jusqu’à la date limite.');
  return tb+`<div class="of-list" id="of-list">${act.map(card).join('')||'<p class="help">Aucune offre active.</p>'}</div>`
    +(old.length?`<details class="panel u-mt14" id="of-old"><summary>${pl(old.length,'offre expirée','offres expirées')} <small class="muted">· les élèves ne les voient plus</small></summary><div class="of-list u-mt8">${old.map(card).join('')}</div>${dpCan()?`<div class="row u-mt8"><button class="btn" type="button" id="of-purge" data-of="purge"${dis()}>Supprimer les offres expirées</button></div>`:''}</details>`:'');
}
function ofDrawer(d){
  const o=d.id?byId(ofL(),d.id):null;if(d.id&&!o) return goneHTML('Offre');
  const v=Object.assign({},o||{},d.v||{}), svc=S.role==='service', svcs=typeof svcList==='function'?svcList():[], a=myAcct();
  return dTop('Offre d’emploi',o?esc(o.titre||''):'Nouvelle offre',svc?esc(((typeof svcOf==='function'&&svcOf(a&&a.ref))||{}).nom||'Votre service'):'Visible par les élèves et les diplômés')+`<form class="dr-body" data-form="of" novalidate>
    <label class="field"><span>Titre</span><input id="of-ti" maxlength="120" value="${esc(v.titre||'')}" placeholder="Ex. Pompier à temps partiel" autocomplete="off"></label>
    ${svc?'':`<div class="grid2"><label class="field"><span>Service incendie</span><select id="of-svc"><option value="">Autre employeur</option>${svcs.map(s=>`<option value="${esc(s.id)}"${s.id===v.service?' selected':''}>${esc(s.nom)}</option>`).join('')}</select></label><label class="field"><span>Autre employeur</span><input id="of-svn" maxlength="120" value="${esc(v.service?'':v.serviceNom||'')}" autocomplete="off"></label></div>`}
    <div class="grid3"><label class="field"><span>Lieu</span><input id="of-lieu" maxlength="80" value="${esc(v.lieu||'')}" placeholder="Ex. Saint-Jérôme" autocomplete="off"></label>
      <label class="field"><span>Type de poste</span><select id="of-poste">${Object.entries(DP_POSTE).map(([k,l])=>`<option value="${k}"${(v.poste||'partiel')===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="field"><span>Date limite</span><input type="date" id="of-lim" value="${esc(v.limite||'')}"></label></div>
    <label class="field"><span>Description</span><textarea id="of-desc" rows="5" maxlength="4000">${esc(v.description||'')}</textarea></label>
    <label class="field"><span>Comment postuler</span><textarea id="of-post" rows="2" maxlength="600" placeholder="Ex. CV et lettre à rh@ville.example avant la date limite">${esc(v.postuler||'')}</textarea></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="of-save"${dis()}>${o?'Enregistrer':'Publier l’offre'}</button>${o?(d.ask?`<button class="btn danger" type="button" id="of-del-yes" data-of="del-yes">Supprimer l’offre</button><button class="btn ghost" type="button" data-of="ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-of="ask">Supprimer</button>'):''}</div></form>`;
}
async function ofSave(){
  const d=S.dr;if(!d||d.mode!=='of'||S.busy||!ofCanNew()) return;
  const g=id=>String(($('#'+id)||{}).value||'').trim(), o=d.id?byId(ofL(),d.id):null, err=m=>{d.err=m;renderDrawer();};
  d.v={titre:g('of-ti'),service:g('of-svc'),serviceNom:g('of-svn'),lieu:g('of-lieu'),poste:g('of-poste'),limite:g('of-lim'),description:g('of-desc'),postuler:g('of-post')};
  if(o&&!ofMine(o)) return err('Vous ne pouvez modifier que vos offres.');
  const titre=g('of-ti');if(!titre) return err('Indiquez le titre de l’offre.');
  const lim=g('of-lim');if(!/^\d{4}-\d{2}-\d{2}$/.test(lim)) return err('Indiquez la date limite.');
  if(!o&&lim<todayISO()) return err('La date limite est déjà passée.');
  const svc=S.role==='service', a=myAcct(), sid=svc?(a&&a.ref)||'':g('of-svc');
  const now=new Date().toISOString();
  const data={titre:titre.slice(0,120),service:sid,serviceNom:svc||sid?(((typeof svcOf==='function'&&svcOf(sid))||{}).nom||''):g('of-svn').slice(0,120),lieu:g('of-lieu').slice(0,80),poste:DP_POSTE[g('of-poste')]?g('of-poste'):'autre',limite:lim,
    description:g('of-desc').slice(0,4000),postuler:g('of-post').slice(0,600),par:whoAmI()||'',role:svc?'service':'admin',cree:o?o.cree||now:now,maj:now};
  d.err='';
  const id=d.id||foId('of');
  if(await write(()=>col('offres').doc(id).set(data),o?'Offre enregistrée':'Offre publiée')){logEv('eleves',`${o?'a modifié':'a publié'} l’offre d’emploi « ${data.titre} »`);S.dr=null;}
  render();
}
async function ofDel(){
  const d=S.dr, o=d&&byId(ofL(),d.id);if(!o||S.busy||!ofMine(o)) return;
  S.dr=null;
  if(await write(()=>col('offres').doc(o.id).delete(),'Offre supprimée')) logEv('eleves',`a supprimé l’offre d’emploi « ${o.titre||''} »`);
  render();
}
async function ofPurge(){
  if(!dpCan()||S.busy) return;
  const L=ofL().filter(o=>!ofActive(o));if(!L.length) return;
  await runAll(L.map(o=>()=>col('offres').doc(o.id).delete()),pl(L.length,'offre expirée supprimée','offres expirées supprimées'));
}

/* ---------- Les fenêtres (24-tiroir.js : kind « emp ») ---------- */
function empOpen(dr){
  if(typeof DR_SHAPES==='object') Object.assign(DR_SHAPES,{'emp:dp':['center',640],'emp:dpfin':['center',520],'emp:of':['center',640],'emp:so':['sheet',900]});
  openDrawer(Object.assign({kind:'emp',err:''},dr));
}
function empDrawer(){
  const d=S.dr;
  return d.mode==='dp'?dpDrawer(d):d.mode==='dpfin'?dpFinDrawer(d):d.mode==='of'?ofDrawer(d):d.mode==='so'&&typeof soDrawer==='function'?soDrawer(d):goneHTML('Fenêtre');
}

/* ---------- L’espace élève : mon emploi, les offres ---------- */
const DP_EE_CSS=`
.x-dp .liste{margin-top:8px}
.x-dp .corps{display:flex;flex-wrap:wrap;gap:8px;padding-top:4px}
.x-of-d{white-space:pre-wrap;margin:8px 0}
.x-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.x-grid2 label,.x-form>label{display:flex;flex-direction:column;gap:4px;font-weight:600}
@media (max-width:760px){.x-grid2{grid-template-columns:1fr}}`;
/* l’emploi se montre quand le suivi existe, ou dans les 60 derniers jours de la formation */
function dpEEDonnees(sid){
  const x=byId(dpL(),sid), t=todayISO(), fin=cfg().fin||'';
  const svcs=(typeof svcList==='function'?svcList():[]).map(s=>({id:s.id,nom:s.nom}));
  return {emploi:x?{statut:x.statut||'recherche',employeur:x.employeur||'',employeurNom:x.employeurNom||'',poste:x.poste||'',embauche:x.embauche||'',region:x.region||'',source:x.source||'',maj:dpJour(x.maj),emp:dpEmp(x)}:null,
    montrer:!!x||(!!fin&&daysBetween(t,fin)<=60),fin,svcs,
    offres:ofL().filter(o=>ofActive(o,t)).sort((a,b)=>String(a.limite||'9').localeCompare(String(b.limite||'9'))).map(o=>({id:o.id,titre:o.titre||'',emp:ofSvcNom(o),lieu:o.lieu||'',poste:DP_POSTE[o.poste]||'',limite:o.limite||'',desc:o.description||'',post:o.postuler||''}))};
}
const dpEE=X=>(X.D().ext||{}).dp||{offres:[],emploi:null,montrer:false,svcs:[]};
function dpEEAccueil(X){
  const E=dpEE(X), esc_=X.esc, out=[];
  if(E.montrer){const x=E.emploi, s=x?DP_ST[x.statut]||DP_ST.recherche:null;
    out.push(`<section class="carte s6 x-dp" id="ee-emploi"><div class="ent"><h2>Mon emploi</h2>${x&&x.maj?`<small>à jour le ${esc_(X.jourCourt(x.maj))}</small>`:''}</div>
      ${x?`<ul class="liste"><li><div class="ligne"><span class="code neutre">${X.ic('casque')}</span><span><span class="t">${esc_(x.statut==='embauche'?(x.emp||'Embauché'):s[1])}</span><span class="s">${esc_([x.statut==='embauche'?DP_POSTE[x.poste]||'':'',x.embauche?'depuis le '+X.jourCourt(x.embauche):'',x.region].filter(Boolean).join(' · ')||'Dites à l’école où vous en êtes.')}</span></span><span class="puce ${s[0]==='off'?'':s[0]==='info'?'warn':s[0]}">${s[1]}</span></div></li></ul>`
        :'<p class="corps-p">Après le DEP, dites à l’école où vous en êtes : en recherche, embauché, aux études. L’école s’en sert pour suivre ses diplômés.</p>'}
      <div class="corps"><button type="button" class="btn${x&&x.statut!=='recherche'?'':' primaire'}" id="ee-emploi-maj" data-x="dp-emploi">${X.ic('stylo')}Mettre à jour mon statut</button></div></section>`);}
  if(E.offres.length) out.push(`<section class="carte s6 x-dp" id="ee-offres"><div class="ent"><h2>Offres d’emploi</h2><small>${pl(E.offres.length,'offre','offres')}</small></div>
    <ul class="liste">${E.offres.slice(0,4).map(o=>`<li><button type="button" class="ligne" data-x="dp-offre" data-xv="${esc_(o.id)}"><span class="code neutre">${X.ic('casque')}</span><span><span class="t">${esc_(o.titre)}</span><span class="s">${esc_([o.emp,o.lieu,o.limite?'jusqu’au '+X.jourCourt(o.limite):''].filter(Boolean).join(' · '))}</span></span></button></li>`).join('')}</ul>
    ${E.offres.length>4?`<div class="corps"><button type="button" class="btn" data-x="dp-offres">Toutes les offres</button></div>`:''}</section>`);
  return out.join('');
}
function dpEEOffre(X,id){
  const o=dpEE(X).offres.find(z=>z.id===id), esc_=X.esc;if(!o) return;
  X.ouvrirFeuille(X.haut(esc_(o.titre),esc_([o.emp,o.lieu].filter(Boolean).join(' · ')))
    +`<dl class="kv">${o.poste?`<dt>Poste</dt><dd>${esc_(o.poste)}</dd>`:''}${o.limite?`<dt>Date limite</dt><dd>${esc_(X.cap(X.jourLong(o.limite)))}</dd>`:''}</dl>
      ${o.desc?`<p class="x-of-d">${esc_(o.desc)}</p>`:''}${o.post?`<p class="remarque" id="dp-offre-post"><b>Pour postuler :</b> ${esc_(o.post)}</p>`:''}
      <div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`);
}
function dpEEOffres(X){
  const L=dpEE(X).offres, esc_=X.esc;
  X.ouvrirFeuille(X.haut('Offres d’emploi',esc_(pl(L.length,'offre','offres')))+`<ul class="liste">${L.map(o=>`<li><button type="button" class="ligne" data-x="dp-offre" data-xv="${esc_(o.id)}"><span class="code neutre">${X.ic('casque')}</span><span><span class="t">${esc_(o.titre)}</span><span class="s">${esc_([o.emp,o.lieu,o.limite?'jusqu’au '+X.jourCourt(o.limite):''].filter(Boolean).join(' · '))}</span></span></button></li>`).join('')}</ul><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`);
}
let dpEEErr='';
function dpEEForm(X,cible){
  const E=dpEE(X), x=E.emploi||{statut:'recherche'}, esc_=X.esc, emp=x.employeur||'';
  X.ouvrirFeuille(X.haut('Mon emploi','Votre situation après le DEP')
    +`<form class="x-form" id="f-dp" novalidate>
      <fieldset><legend class="lbl-champ">Je suis</legend><div class="x-seg">${Object.entries(DP_ST).map(([k,s])=>`<label><input type="radio" name="dp-st" value="${k}"${(x.statut||'recherche')===k?' checked':''}>${k==='autre'?'Autre situation':s[1]}</label>`).join('')}</div></fieldset>
      <div class="x-grid2"><label for="dpe-emp">Employeur<select id="dpe-emp" class="sel x-in"><option value="">Autre employeur</option>${E.svcs.map(s=>`<option value="${esc_(s.id)}"${s.id===emp?' selected':''}>${esc_(s.nom)}</option>`).join('')}</select></label>
        <label for="dpe-empn">Autre employeur<input id="dpe-empn" class="x-in" maxlength="120" value="${esc_(emp?'':x.employeurNom||'')}" autocomplete="off"></label></div>
      <div class="x-grid2"><label for="dpe-poste">Poste<select id="dpe-poste" class="sel x-in"><option value="">—</option>${Object.entries(DP_POSTE).map(([k,l])=>`<option value="${k}"${x.poste===k?' selected':''}>${esc_(l)}</option>`).join('')}</select></label>
        <label for="dpe-emb">Date d’embauche<input type="date" id="dpe-emb" class="x-in" value="${esc_(x.embauche||'')}"></label></div>
      <div class="x-grid2"><label for="dpe-reg">Région<input id="dpe-reg" class="x-in" maxlength="80" value="${esc_(x.region||'')}" placeholder="Ex. Laurentides" autocomplete="off"></label>
        <label for="dpe-src">Trouvé grâce à<select id="dpe-src" class="sel x-in"><option value="">—</option>${Object.entries(DP_SRC).map(([k,l])=>`<option value="${k}"${x.source===k?' selected':''}>${esc_(l)}</option>`).join('')}</select></label></div>
      <p class="aide mt0">Seule l’école voit ces renseignements. Elle publie au plus un taux de placement global, jamais votre nom.</p>
      ${dpEEErr?`<p class="erreur" id="dp-err" role="alert">${esc_(dpEEErr)}</p>`:''}
      <div class="actions"><button type="submit" class="btn primaire" id="dp-envoyer">Enregistrer</button><button type="button" class="btn" data-fermer>Annuler</button></div></form>`,cible||'input[name=dp-st]:checked');
  const f=X.$('#feuille');
  f.querySelector('#f-dp').addEventListener('submit',e=>{e.preventDefault();dpEEEnvoyer(X);});
}
async function dpEEEnvoyer(X){
  const f=X.$('#feuille'), g=k=>String((f.querySelector('#'+k)||{}).value||'').trim(), D=X.D();
  const st=(f.querySelector('input[name=dp-st]:checked')||{}).value||'recherche';
  const o={statut:DP_ST[st]?st:'recherche',employeur:g('dpe-emp'),employeurNom:g('dpe-emp')?'':g('dpe-empn').slice(0,120),poste:DP_POSTE[g('dpe-poste')]?g('dpe-poste'):'',embauche:/^\d{4}-\d{2}-\d{2}$/.test(g('dpe-emb'))?g('dpe-emb'):'',region:g('dpe-reg').slice(0,80),source:DP_SRC[g('dpe-src')]?g('dpe-src'):''};
  dpEEErr=o.statut==='embauche'&&!o.embauche?'Indiquez la date d’embauche.':o.statut==='embauche'&&!o.employeur&&!o.employeurNom?'Indiquez l’employeur.':'';
  if(dpEEErr){dpEEForm(X,'#dp-err');return;}
  if(!X.peutAgir()){X.pasIci();return;}
  if(S.busy) return;
  const sid=D.eleve.id, x=byId(dpL(),sid), now=new Date().toISOString();
  const patch=Object.assign(o,{maj:now,par:'eleve'});
  /* sans suivi encore : l’élève le crée, avec sa classe et l’année (les champs que les règles permettent) */
  const me=foMe()||{}, full=Object.assign({eleve:sid,nom:D.eleve.nom||me.nom||'',groupe:me.groupe||S.group||'',classe:D.eleve.classe||'',annee:cfg().annee||'',fin:cfg().fin||''},patch);
  S.busy=true;
  const ok=await write(()=>x?col('diplomes').doc(sid).update(patch):col('diplomes').doc(sid).set(full),'Votre statut est enregistré');
  S.busy=false;
  if(ok){dpEEErr='';X.fermerFeuille();}
}
EE_EXT.push({k:'dp',css:DP_EE_CSS,donnees:dpEEDonnees,accueil:dpEEAccueil,reset(){dpEEErr='';},
  clic(X,d){
    if(d.x==='dp-emploi'){dpEEErr='';dpEEForm(X);return true;}
    if(d.x==='dp-offre'){dpEEOffre(X,d.xv);return true;}
    if(d.x==='dp-offres'){dpEEOffres(X);return true;}
    return false;
  }});

/* ---------- Événements ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-dp],[data-of]');if(!b||b.disabled) return;
  const k=b.dataset.dp, o=b.dataset.of, d=S.dr;
  if(k==='open') empOpen({mode:'dp',id:b.dataset.id});
  else if(k==='new') empOpen({mode:'dp',id:''});
  else if(k==='finissants') empOpen({mode:'dpfin',g:S.group||''});
  else if(k==='csv') await dpCSV();
  else if(k==='pub') await dpPublier(true);
  else if(k==='unpub') await dpPublier(false);
  else if(k==='ask'||o==='ask'){if(d){d.ask=true;renderDrawer();}}
  else if(k==='ask-no'||o==='ask-no'){if(d){d.ask=false;renderDrawer();}}
  else if(k==='del-yes') await dpDel();
  else if(o==='new') empOpen({mode:'of',id:''});
  else if(o==='edit') empOpen({mode:'of',id:b.dataset.id});
  else if(o==='del-yes') await ofDel();
  else if(o==='purge') await ofPurge();
});
document.addEventListener('submit',e=>{
  const f=e.target.dataset&&e.target.dataset.form;if(f!=='dp'&&f!=='dp-fin'&&f!=='of') return;
  e.preventDefault();if(S.busy) return;
  if(f==='dp') dpSave();else if(f==='dp-fin') dpFinSave();else ofSave();
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='dp-coh'){S.pg.dpc=t.value;render();}
  else if(t.id==='dp-pub-m'){S.pg.dpm=+t.value;render();}
  else if(t.id==='dp-el'){const el=byId(S.data.eleves,t.value), c=$('#dp-cl');if(el&&c&&!c.value.trim())c.value=gName(el.groupe);}
});
