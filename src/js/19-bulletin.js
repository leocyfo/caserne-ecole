/* ---------- Bulletin (relevé de notes) officiel ----------
   Une page par élève : l’en-tête de l’école, l’identité de l’élève, chaque compétence du programme et son résultat (réussi,
   échec, à reprendre, note en % s’il y en a, date, reprise), les heures suivies sur les heures du programme, le stage (heures
   et résultat), la signature de la direction. Tant que l’année n’est pas finie (config/ecole.fin), le bulletin porte la
   mention « relevé non officiel ». Rien n’est enregistré : tout se calcule avec les résultats, les présences et les stages.
   L’administration l’imprime pour un élève ou pour toute une classe ; l’élève imprime le sien depuis son espace. */
/* La compétence du stage : un cours de type « stage », ou son nom (Intégration au milieu de travail) */
const blIsStage=k=>(k.cours||[]).some(c=>c&&c.type==='stage')||/milieu de travail|stage/i.test(k.nom||'');
/* Heures suivies : les présences (P ou R) de l’élève, la durée de chaque séance ; un compte élève compte sa copie */
function blHours(e){
  const pm={};
  for(const [k,v] of Object.entries((S.data.mesPres&&S.data.mesPres.j)||{})) if(v) pm[k]=v;
  for(const [k,d] of Object.entries(Object.assign({},S.data.presTerm||{},S.data.presences||{}))){const v=d&&d.statuts&&d.statuts[e.id];if(v)pm[k]=v;}
  const day={};let tot=0;
  for(const [k,v] of Object.entries(pm)){
    if(v!=='P'&&v!=='R') continue;
    const date=String(k).slice(-10);if(!/^\d{4}-\d\d-\d\d$/.test(date)) continue;
    const L=day[date]||(day[date]=sessionsOn(date)), s=L.find(x=>x.key===k);if(!s) continue;
    tot+=sHours(s);
  }
  return Math.round(tot*10)/10;
}
/* Le résultat d’une compétence pour un élève : [ton, libellé], note moyenne, date, reprise */
function blComp(e,k,items){
  if(blIsStage(k)){
    const L=typeof stOf==='function'?stOf(e.id):[], s=L.find(x=>x.eval&&x.eval.resultat==='reussi')||L[L.length-1];
    if(!s) return {r:['off','À venir'],note:null,date:'',rep:'',det:'Stage à planifier'};
    const ev=s.eval, det=`${stMilieu(s)} · ${hrFmt(stDone(s.id))} h sur ${hrFmt(stReq(s))} h`;
    return {r:ev?(ev.resultat==='reussi'?['ok','Réussi']:['bad','Échec']):[stSt(s)[0],stSt(s)[1]],note:null,date:ev&&ev.le?String(ev.le).slice(0,10):'',rep:L.length>1&&ev&&ev.resultat==='reussi'&&L.some(x=>x!==s)?'Stage repris':'',det};
  }
  const code=+k.code, mine=items.filter(x=>x.c&&modKey(x.c)===code), R=mine.map(x=>({x,v:examResOf(x)[e.id],p:examPctOf(x)[e.id],past:isPast(x)}));
  const got=R.filter(y=>y.v), ps=got.map(y=>y.p).filter(n=>n!=null&&!isNaN(+n));
  const note=ps.length?ps.reduce((a,b)=>a+ +b,0)/ps.length:null;
  let date='', rep='';
  for(const y of got){
    if(y.x.date>date) date=y.x.date;
    if(y.v==='reprise'||y.v==='echecf'){const d=(S.data.resultats||{})[resKeyOf(y.x)], z=d&&d.reprises&&d.reprises[e.id];rep=z&&z.date?'Reprise le '+shortDate(parse(z.date))+' '+parse(z.date).getFullYear()+(y.v==='reprise'?' (réussie)':' (ratée)'):(y.v==='reprise'?'Réussi en reprise':'Reprise ratée');if(z&&z.date&&z.date>date)date=z.date;}
  }
  let r;
  if(!mine.length) r=['off','Sans examen'];
  else if(got.some(y=>y.v==='echecf')) r=['bad','Échec'];
  else if(got.some(y=>resKo(y.v))) r=['warn','À reprendre'];
  else if(got.length===mine.length) r=['ok',got.some(y=>y.v==='reprise')?'Réussi (reprise)':'Réussi'];
  else if(got.length) r=['info','En cours'];
  else r=['off',R.some(y=>y.past)?'En attente':'À venir'];
  return {r,note,date,rep,det:''};
}
function blHTML(e){
  const c=cfg(), E=typeof stEcole==='function'?stEcole():{nom:c.nom||'',adresse:c.adresse||'',tel:c.tel||'',courriel:c.courriel||'',programme:c.programme||''};
  const K=comps(), items=allExamItems().filter(x=>x.grp===e.groupe&&!x.rep), rows=K.map(k=>Object.assign({k},blComp(e,k,items)));
  const fin=c.fin||'', off=!!fin&&todayISO()>fin, H=blHours(e), prog=progH()||ST_ECOLE.heures;
  const St=typeof stOf==='function'?stOf(e.id):[], stH=St.reduce((n,s)=>n+stDone(s.id),0), stR=St.reduce((n,s)=>n+stReq(s),0);
  const ok=rows.filter(x=>x.r[0]==='ok').length, ns=rows.map(x=>x.note).filter(n=>n!=null), moy=ns.length?ns.reduce((a,b)=>a+b,0)/ns.length:null;
  const cp=e.codePermanent||e.codePerm||e.cp||'', svc=typeof svcOf==='function'&&e.service?svcOf(e.service):null, d0=c.debut||yearStart();
  const id=[['Élève',esc(e.nom||'')],e.numero!=null&&e.numero!==''?['Numéro',esc(e.numero)]:null,cp?['Code permanent',esc(cp)]:null,e.naissance?['Date de naissance',esc(longDate(parse(e.naissance)))]:null,
    ['Classe',esc(gName(e.groupe))],['Programme',esc(E.programme||'')],['Année scolaire',esc(c.annee||'')+(d0&&fin?` · du ${esc(longDate(parse(d0)))} au ${esc(longDate(parse(fin)))}`:'')],svc?['Service incendie',esc(svc.nom)]:null].filter(Boolean);
  const tr=x=>`<tr><td>${esc('M'+x.k.code)}</td><td>${esc(x.k.nom||'')}${x.det?`<br><small>${esc(x.det)}</small>`:''}</td><td class="n">${esc(hrFmt(modTot(x.k)))} h</td><td><b>${esc(x.r[1])}</b></td><td class="n">${x.note!=null?esc(noteTxt(x.note)):'—'}</td><td>${x.date?esc(shortDate(parse(x.date))+' '+parse(x.date).getFullYear()):'—'}</td><td>${esc(x.rep||'—')}</td></tr>`;
  return `<section class="pr-page">${prHead(off?'Bulletin officiel':'Bulletin · relevé de notes',esc(e.nom||'')+' · '+esc(gName(e.groupe)))}
    ${off?'':`<p class="bl-off" id="bl-off">RELEVÉ NON OFFICIEL · l’année scolaire n’est pas terminée${fin?` (fin le ${esc(longDate(parse(fin)))})`:''}.</p>`}
    <table class="pr-t bl-id"><tbody>${id.map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
    <table class="pr-t bl-t"><thead><tr><th style="width:11mm">Comp.</th><th>Compétence</th><th style="width:15mm">Heures</th><th style="width:27mm">Résultat</th><th style="width:15mm">Note</th><th style="width:23mm">Date</th><th style="width:34mm">Reprise</th></tr></thead><tbody>${rows.map(tr).join('')}</tbody></table>
    <p class="pr-sum">${ok} ${ok>1?'compétences réussies':'compétence réussie'} sur ${K.length}${moy!=null?` · moyenne des notes : ${esc(noteTxt(moy))}`:''} · seuil de réussite : ${seuil()} %</p>
    <p class="pr-sum">Heures de formation suivies : <b>${esc(hrFmt(H))} h</b>${St.length?` · stage : <b>${esc(hrFmt(stH))} h</b> validées sur ${esc(hrFmt(stR))} h`:''} · total : <b>${esc(hrFmt(H+stH))} h sur ${esc(hrFmt(prog))} h</b> au programme</p>
    <div class="pr-sign"><span>Signature de la direction : ______________________________</span><span>Date : ____________________</span></div>
    <p class="stg-co">${esc([E.nom,E.adresse,E.tel,E.courriel].filter(Boolean).join(' · '))}${off?'':' · Document produit le '+esc(longDate(new Date()))+' : non officiel.'}</p>${prFoot()}</section>`;
}
/* Imprimer : un élève, ou tous les élèves d’une classe (une page chacun) */
async function blPrint(els){
  els=(els||[]).filter(Boolean);if(!els.length) return false;
  if(S.role!=='student'&&!S.archive) ensureTerm(yearStart());
  const one=els.length===1, t=one?'Bulletin · '+els[0].nom:'Bulletins · '+gName(els[0].groupe);
  return printDoc(t,`<style>${ST_PR_CSS}</style>`+els.map(blHTML).join(''),false,one?'bulletin-'+prSlug(els[0].nom):'bulletins-'+prSlug(gName(els[0].groupe)));
}
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-act^="bul-"]');if(!b||b.disabled) return;
  if(b.dataset.act==='bul-one'){const el=byId(S.data.eleves,b.dataset.id)||(S.role==='student'?foMe():null);if(el)await blPrint([el]);}
  else if(b.dataset.act==='bul-lot'){const L=studentsOf(b.dataset.g);if(!L.length){toast('Aucun élève dans cette classe.','bad');return;}await blPrint(L);}
});
