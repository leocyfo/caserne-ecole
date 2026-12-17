/* ---------- Élèves à suivre ----------
   Une liste calculée (rien n’est enregistré) des élèves qui décrochent, avec chaque raison et ses points :
     présence (depuis la rentrée, ou la période déjà chargée : l’accueil ne charge pas toute l’année) sous le seuil orange (3) ou sous le seuil vert (1) des Paramètres (cinq séances notées au moins) ;
     au moins 2 absences (2) ou 2 retards (1) dans les 14 derniers jours ;
     examen à reprendre, échoué ou manqué (2 chacun, 4 au plus) ; échec d’un module (3) ;
     grille pratique à reprendre (1 chacune, 3 au plus) ou aux essais épuisés (2 chacune) ;
     préalables manquants pour une séance des FO_PRE_J prochains jours (2) ;
     examen blanc sous 60 % (1 chacun, 2 au plus).
   Un élève paraît dans la liste à partir de SU_MIN points. Le personnel seulement (il lit présences, résultats et évaluations). */
const SU_MIN=3, SU_J=14, SU_BLANC=60;
let _su=null;
function suAll(){
  const D=S.data, t=todayISO(), y=yearStart(), presOn=!!(S.termLoaded&&S.termFrom), from=presOn&&S.termFrom>y?S.termFrom:y;
  if(_su&&_su.t===t&&_su.p===D.presTerm&&_su.po===presOn&&_su.f===from&&_su.r===D.resultats&&_su.ev===D.evals&&_su.tt===D.tentatives&&_su.g===D.config&&_su.el===D.eleves&&_su.c===D.cours&&_su.ce===D.certs&&_su.gr===D.grilles) return _su.out;
  const out=new Map(), add=(id,r)=>{const o=out.get(id);if(o)o.push(r);else out.set(id,[r]);};
  const els=D.eleves||[], ids=new Set(els.map(e=>e.id));
  if(presOn){
    const r0=iso(addDays(parse(t),-SU_J+1)), yr=studentStats(from,t), rc=studentStats(r0>from?r0:from,t), ok=presOk(), wn=presWarn();
    for(const e of els){
      const s=yr[e.id], r=rateOf(s);
      if(s&&s.n>=5&&r!=null&&r<ok) add(e.id,{k:'pres',pts:r<wn?3:1,tone:r<wn?'bad':'warn',t:`Présence ${r} % ${from===y?'depuis la rentrée':'depuis le '+shortDate(parse(from))} (seuil ${ok} %)`});
      const q=rc[e.id];
      if(q&&q.A>=2) add(e.id,{k:'abs',pts:2,tone:'bad',t:`${pl(q.A,'absence','absences')} en ${SU_J} jours`});
      if(q&&q.R>=2) add(e.id,{k:'ret',pts:1,tone:'warn',t:`${pl(q.R,'retard','retards')} en ${SU_J} jours`});
    }
  }
  const ko={}, fm={};
  for(const d of Object.values(D.resultats||{})) for(const [id,v] of Object.entries((d&&d.resultats)||{})){if(v==='echec'||v==='absent')ko[id]=(ko[id]||0)+1;else if(v==='echecf')fm[id]=(fm[id]||0)+1;}
  for(const [id,n] of Object.entries(ko)) if(ids.has(id)) add(id,{k:'exam',pts:Math.min(4,2*n),tone:'bad',t:pl(n,'examen à reprendre','examens à reprendre')});
  for(const [id,n] of Object.entries(fm)) if(ids.has(id)) add(id,{k:'mod',pts:3,tone:'bad',t:pl(n,'échec de module','échecs de module')});
  const G=foG();
  if(G.length) for(const e of els){
    let k=0,o=0;for(const g of G){const st=foState(e.id,g).k;if(st==='ko')k++;else if(st==='out')o++;}
    if(k) add(e.id,{k:'grille',pts:Math.min(3,k),tone:'warn',t:pl(k,'grille pratique à reprendre','grilles pratiques à reprendre')});
    if(o) add(e.id,{k:'out',pts:2*o,tone:'bad',t:pl(o,'grille aux essais épuisés','grilles aux essais épuisés')});
  }
  const pre={};for(const b of foBlocked(FO_PRE_J)) for(const x of b.miss) if(!pre[x.e.id]) pre[x.e.id]=b;
  for(const [id,b] of Object.entries(pre)) add(id,{k:'pre',pts:2,tone:'bad',t:`Préalables manquants : M${b.code}, ${dayLabel(parse(b.s.date)).toLowerCase()}`});
  const last={};for(const x of D.tentatives||[]){if(!x.fin||x.pct==null)continue;const k=x.eleve+'|'+x.exam;if(!last[k]||String(x.fin)>String(last[k].fin))last[k]=x;}
  const bl={};for(const x of Object.values(last)) if(+x.pct<SU_BLANC) bl[x.eleve]=(bl[x.eleve]||0)+1;
  for(const [id,n] of Object.entries(bl)) if(ids.has(id)) add(id,{k:'blanc',pts:Math.min(2,n),tone:'warn',t:pl(n,`examen blanc sous ${SU_BLANC} %`,`examens blancs sous ${SU_BLANC} %`)});
  const res=[];
  for(const e of els){const R=out.get(e.id);if(!R)continue;R.sort((a,b)=>b.pts-a.pts);const score=R.reduce((n,r)=>n+r.pts,0);res.push({e,score,R});}
  res.sort((a,b)=>b.score-a.score||collator.compare(gName(a.e.groupe),gName(b.e.groupe))||numOfEl(a.e)-numOfEl(b.e));
  _su={t,p:D.presTerm,po:presOn,f:from,r:D.resultats,ev:D.evals,tt:D.tentatives,g:D.config,el:D.eleves,c:D.cours,ce:D.certs,gr:D.grilles,out:res};
  return res;
}
const suOn=()=>S.role==='admin'||S.role==='teacher';
/* Les élèves à suivre (au moins SU_MIN points), d’une classe ou de toutes */
const suList=gid=>suOn()?suAll().filter(x=>x.score>=SU_MIN&&(!gid||x.e.groupe===gid)):[];
/* Ceux des classes dont l’enseignant est le principal */
const suMine=()=>{if(S.role!=='teacher'||!S.teacher) return [];const G=new Set(principalClasses(S.teacher).map(g=>g.id));return G.size?suList().filter(x=>G.has(x.e.groupe)):[];};
const suWho=()=>S.role==='admin'?suList():suMine();
const suReasons=R=>`<ul class="su-why">${R.map(r=>`<li class="chip ${r.tone}">${esc(r.t)} <b class="su-pts">+${r.pts}</b></li>`).join('')}</ul>`;
const suRow=x=>`<li class="su-row"><button type="button" class="su-open" data-act="student" data-id="${esc(x.e.id)}" aria-label="${esc(`Ouvrir la fiche ${deNom(x.e.nom)}, score ${x.score}`)}"><span class="su-score ${x.score>=6?'bad':'warn'}" aria-hidden="true">${x.score}</span><span class="su-nm"><b>${esc(x.e.nom)}</b><small class="muted">${esc(gName(x.e.groupe))}</small></span></button>${suReasons(x.R)}</li>`;
const suHelp=()=>`<details class="su-how"><summary>Comment le score est calculé</summary><ul class="help">
  <li>Présence depuis la rentrée (ailleurs que dans cette liste : sur la période déjà chargée, le mois en cours au moins) sous ${presWarn()} % : +3 ; sous ${presOk()} % : +1 (à partir de cinq séances notées).</li>
  <li>Dans les ${SU_J} derniers jours : 2 absences ou plus, +2 ; 2 retards ou plus, +1.</li>
  <li>Examen à reprendre (échoué ou manqué) : +2 chacun, 4 au plus ; échec d’un module : +3.</li>
  <li>Grille pratique à reprendre : +1 chacune, 3 au plus ; essais épuisés : +2 chacune.</li>
  <li>Préalables manquants pour une séance des ${FO_PRE_J} prochains jours : +2.</li>
  <li>Examen blanc sous ${SU_BLANC} % (dernière tentative) : +1 chacun, 2 au plus.</li>
  <li>Un élève paraît dans la liste à partir de ${SU_MIN} points. Rien n’est enregistré : la liste se recalcule avec les données.</li></ul></details>`;
/* Formation → Élèves à suivre : la vue complète, avec le filtre par classe */
function suPage(){
  ensureTerm(yearStart());
  const mine=S.role==='teacher'?principalClasses(S.teacher).map(g=>g.id):[];
  const g=S.pg.sug!=null?S.pg.sug:(mine[0]||''), L=suList(g);
  const tb=`<div class="toolbar"><select id="su-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${x.id===g?' selected':''}>${esc(x.nom)}</option>`).join('')}</select><span class="grow"></span>${S.termLoaded?'':'<span class="muted sm" role="status">Chargement des présences…</span>'}</div>`;
  return tb+`<section class="panel" id="su-page"><h2>Élèves à suivre <small class="muted">· ${esc(g?gName(g):'toutes les classes')} · ${pl(L.length,'élève','élèves')}</small></h2>
    ${L.length?`<ul class="su-list">${L.map(suRow).join('')}</ul>`:'<p class="help">Aucun élève à suivre : présences, examens, grilles et préalables vont bien.</p>'}${suHelp()}</section>`;
}
/* La carte de l’accueil (administration, enseignant principal) */
function suCard(){
  if(!(S.role==='admin'||(S.role==='teacher'&&principalClasses(S.teacher).length))) return '';
  const L=suWho(), mx=5;
  return `<section class="panel" id="hm-suivi"><h2>Élèves à suivre${L.length?` <span class="hm-n">${L.length}</span>`:''}</h2>
    ${L.length?`<ul class="su-list su-mini">${L.slice(0,mx).map(suRow).join('')}</ul>`:'<p class="help">Aucun élève à suivre pour l’instant.</p>'}
    <button class="btn sm ghost hm-more" type="button" id="hm-suivi-all" data-act="su-all">Voir la liste${L.length>mx?` (${L.length})`:''}</button></section>`;
}
/* Dans la fiche de l’élève (intercalaire Suivi) */
function suFiche(e){
  if(!suOn()) return '';
  const x=suAll().find(y=>y.e.id===e.id);
  return `<section class="su-fiche" id="su-fiche"><h4>Points à surveiller${x?` · score ${x.score}`:''}</h4>${x?suReasons(x.R):'<p class="help">Rien à signaler pour l’instant.</p>'}${x&&x.score<SU_MIN?`<p class="help">Sous ${SU_MIN} points : pas dans la liste des élèves à suivre.</p>`:''}</section>`;
}
/* La cloche et « À faire » : un élément groupé */
function suNotifs(){
  const day=todayISO();
  if(S.role==='admin'&&nfOn('suivi')){const L=suList();return L.length?[{id:`sv:${L.length}:${day}`,t:day+'T07:00',tone:'warn',title:'Élèves à suivre',text:`${pl(L.length,'élève décroche','élèves décrochent')} : ${L.slice(0,3).map(x=>x.e.nom).join(', ')}${L.length>3?'…':'.'}`,go:{k:'fo',tab:'suivi'}}]:[];}
  if(S.role==='teacher'&&nfOn('suiviT')){const L=suMine();return L.length?[{id:`sv:${S.teacher}:${L.length}:${day}`,t:day+'T07:00',tone:'warn',title:'Élèves à suivre',text:`${pl(L.length,'élève de votre classe décroche','élèves de votre classe décrochent')} : ${L.slice(0,3).map(x=>x.e.nom).join(', ')}${L.length>3?'…':'.'}`,go:{k:'fo',tab:'suivi'}}]:[];}
  return [];
}
document.addEventListener('change',e=>{if(e.target.id==='su-g'){S.pg.sug=e.target.value;render();}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="su-all"]');if(!b) return;goPage('formation');S.pg.fo='suivi';render();});
