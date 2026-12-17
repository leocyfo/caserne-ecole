/* ---------- Tableau de bord par cohorte (administration) ----------
   Rien n’est enregistré : tout se calcule avec ce que le site a déjà, en réutilisant les calculs existants :
     réussite par compétence : blComp (19-bulletin.js), comme le bulletin : « Réussi » (premier essai), « Réussi (reprise) »,
       « À reprendre » ou « Échec » ; les compétences sans résultat (à venir, en cours) ne comptent pas ;
     présence : studentStats et rateOf (04-stats-presence.js), avec les réglages de l’école (retard, absence motivée) ;
     heures suivies : blHours (19-bulletin.js), sur les heures du programme (progH, 1185 h) ;
     élèves à suivre : suList (14-suivi.js) ; abandons : compta-abandons (option Compta), s’il y en a.
   Une année archivée (21-archives.js) s’ouvre en entier avec « Consulter » : ce tableau se calcule alors sur elle.
   La comparaison d’une année à l’autre lit chaque archive une fois (loadArchive), et n’en garde que les indicateurs
   principaux : élèves, présence, absences motivées, réussite des examens (premier essai et après reprise). */
const BD_ARCH={};let _bd=null;
const bdPct=(a,b)=>b?Math.round(a/b*1000)/10:null;
const bdTxt=v=>v==null?'—':String(v).replace('.',',')+' %';
/* les mois de l’année scolaire, jusqu’à aujourd’hui (ou la fin de l’année) */
function bdMois(){
  const c=cfg(), d0=parse(yearStart()), t=todayISO(), fin=c.fin&&c.fin<t?c.fin:t, out=[];
  for(let d=new Date(d0.getFullYear(),d0.getMonth(),1);iso(d)<=fin&&out.length<14;d=new Date(d.getFullYear(),d.getMonth()+1,1)){
    const a=iso(d), b=iso(new Date(d.getFullYear(),d.getMonth()+1,0));
    out.push({k:a.slice(0,7),from:a<yearStart()?yearStart():a,to:b>fin?fin:b,lbl:fMonthS.format(d).replace('.',''),nom:fMonth.format(d)+' '+d.getFullYear()});
  }
  return out;
}
const bdSum=(stats,ids)=>{const t={P:0,A:0,R:0,M:0,n:0};for(const id of ids){const s=stats[id];if(!s)continue;for(const k of ['P','A','R','M','n'])t[k]+=s[k];}return t;};
/* Tous les calculs d’une portée (une classe, ou toutes) */
function bdCalc(gid){
  const D=S.data, k=[gid,todayISO(),S.termLoaded,S.termFrom].join('|');
  if(_bd&&_bd.k===k&&_bd.p===D.presTerm&&_bd.r===D.resultats&&_bd.e===D.eleves&&_bd.c===D.cours&&_bd.g===D.config&&_bd.x===D.examens&&_bd.s===D.stages&&_bd.h===D.stHeures&&_bd.a===D.cpAbandons) return _bd.out;
  const els=gid?studentsOf(gid):sortElsByClass(D.eleves||[]), ids=els.map(e=>e.id), K=comps();
  /* réussite par compétence */
  const items={}, it=g=>items[g]||(items[g]=allExamItems().filter(x=>x.grp===g&&!x.rep));
  const parC=K.map(c=>({c,ev:0,p1:0,ok:0}));
  for(const e of els){const I=it(e.groupe);K.forEach((c,i)=>{const r=blComp(e,c,I), l=r.r[1], z=parC[i];
    if(r.r[0]==='ok'){z.ev++;z.ok++;if(l==='Réussi'&&!r.rep)z.p1++;}
    else if(l==='À reprendre'||l==='Échec') z.ev++;});}
  const ev=parC.reduce((n,z)=>n+z.ev,0), p1=parC.reduce((n,z)=>n+z.p1,0), ok=parC.reduce((n,z)=>n+z.ok,0);
  /* présence de l’année, et par mois */
  const y0=yearStart(), t=todayISO(), all=bdSum(studentStats(y0,t),ids);
  const mois=bdMois().map(m=>{const s=bdSum(studentStats(m.from,m.to),ids);return Object.assign({},m,{n:s.n,M:s.M,A:s.A,taux:rateOf(s)});});
  /* heures suivies */
  const H=els.map(e=>blHours(e)), hMoy=H.length?Math.round(H.reduce((a,b)=>a+b,0)/H.length*10)/10:0, prog=progH()||1185;
  /* abandons (Compta) et élèves à suivre */
  const ab=(D.cpAbandons||[]).filter(a=>{if(!gid)return true;const e=byId(D.eleves,a.eleve);return e?e.groupe===gid:(a.groupe===gid);});
  const out={els,ids,parC,p1:bdPct(p1,ev),ok:bdPct(ok,ev),ev,pres:rateOf(all),abs:all,mois,hMoy,hMin:H.length?Math.min(...H):0,prog,ab,suivi:suList(gid).length};
  _bd={k,p:D.presTerm,r:D.resultats,e:D.eleves,c:D.cours,g:D.config,x:D.examens,s:D.stages,h:D.stHeures,a:D.cpAbandons,out};
  return out;
}
/* Les indicateurs principaux d’une année (en cours, ou archive) : à partir des feuilles de présence et des résultats d’examens */
function bdAnnee(presDocs,resultats,eleves,conf){
  const t={P:0,A:0,R:0,M:0,n:0};
  for(const p of presDocs) for(const v of Object.values((p&&p.statuts)||{})) if(t[v]!=null){t[v]++;t.n++;}
  const c=conf||{}, pres=t.n?Math.round((t.P+(c.retardPresent===false?0:t.R)+(c.motivePresent===true?t.M:0))/t.n*100):null;
  let n=0,p1=0,ok=0;
  for(const d of Object.values(resultats||{})) for(const v of Object.values((d&&d.resultats)||{})){if(!RES[v])continue;n++;if(v==='reussi')p1++;if(resOk(v))ok++;}
  return {eleves:(eleves||[]).length,pres,M:t.M,p1:bdPct(p1,n),ok:bdPct(ok,n),nRes:n};
}
async function bdComparer(){
  if(S.busy) return;
  const L=archList();if(!L.length){toast('Aucune année archivée : la comparaison viendra après la première clôture.','bad');return;}
  S.pg.bdCmp=true;S.busy=true;render();
  for(const a of L){if(BD_ARCH[a.id])continue;
    try{const x=await loadArchive(a.id), sn=x.sn;BD_ARCH[a.id]=Object.assign({nom:a.nom||sn.nom||'Année archivée',debut:sn.debut||a.debut||''},bdAnnee(sn.presences||[],sn.resultats||{},sn.eleves||[],sn.config||{}));}
    catch(e){BD_ARCH[a.id]={nom:a.nom||'Année archivée',err:true};}}
  S.busy=false;render();
}

/* ---------- Graphiques : HTML et SVG simples, avec leur tableau équivalent ---------- */
function bdBarres(parC){
  const L=parC.filter(z=>z.ev);
  if(!L.length) return '<p class="help">Aucun résultat de compétence pour l’instant.</p>';
  const rows=L.map(z=>{const a=bdPct(z.p1,z.ev), b=bdPct(z.ok,z.ev);
    return `<li class="bd-bar"><span class="bd-bl" title="${esc(z.c.nom||'')}">M${esc(z.c.code)} <small>${esc(z.c.nom||'')}</small></span>
      <span class="bd-bt"><span class="bd-b1" style="width:${a||0}%"></span><span class="bd-b2" style="width:${Math.max(0,(b||0)-(a||0))}%"></span></span><span class="bd-bv">${bdTxt(a)} · ${bdTxt(b)}</span></li>`;}).join('');
  const tbl=`<table class="tbl bd-t" id="bd-comp-t"><caption class="vh">Réussite par compétence</caption><thead><tr><th>Compétence</th><th class="num">Élèves évalués</th><th class="num">Premier essai</th><th class="num">Après reprise</th></tr></thead><tbody>${L.map(z=>`<tr><td>M${esc(z.c.code)} ${esc(z.c.nom||'')}</td><td class="num">${z.ev}</td><td class="num">${bdTxt(bdPct(z.p1,z.ev))}</td><td class="num">${bdTxt(bdPct(z.ok,z.ev))}</td></tr>`).join('')}</tbody></table>`;
  return `<p class="bd-leg" aria-hidden="true"><span><i class="bd-b1"></i>Premier essai</span><span><i class="bd-b2"></i>Après reprise</span></p>
    <ul class="bd-bars" id="bd-bars" aria-hidden="true">${rows}</ul><details class="bd-eq"><summary>Voir le tableau (réussite par compétence)</summary>${tbl}</details>`;
}
function bdCourbe(mois){
  const P=mois.filter(m=>m.taux!=null);
  if(!P.length) return `<p class="help">${S.termLoaded?'Aucune présence prise cette année.':'Chargement des présences…'}</p>`;
  const W=640, H=220, l=40, r=14, top=14, b=34, n=mois.length, lo=Math.max(0,Math.min(80,Math.floor((Math.min(...P.map(m=>m.taux),presWarn())-5)/10)*10)), ok=presOk();
  const X=i=>l+(n>1?i*(W-l-r)/(n-1):(W-l-r)/2), Y=v=>top+(100-v)*(H-top-b)/(100-lo);
  const pts=mois.map((m,i)=>m.taux==null?null:[X(i),Y(m.taux),m]).filter(Boolean);
  const grid=[lo,(lo+100)/2,100].map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" class="bd-g"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" class="bd-ax">${v} %</text>`).join('');
  const seuil=ok>lo?`<line x1="${l}" x2="${W-r}" y1="${Y(ok)}" y2="${Y(ok)}" class="bd-seuil"/><text x="${W-r}" y="${Y(ok)-4}" text-anchor="end" class="bd-ax">seuil ${ok} %</text>`:'';
  const svg=`<svg class="bd-svg" id="bd-courbe" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="bd-courbe-t"><title id="bd-courbe-t">Présence par mois : ${esc(P.map(m=>m.nom+' '+m.taux+' %').join(', '))}</title>
    ${grid}${seuil}<polyline class="bd-ln" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/>
    ${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" class="bd-pt"/><text x="${p[0].toFixed(1)}" y="${(p[1]-9).toFixed(1)}" text-anchor="middle" class="bd-v">${p[2].taux}</text>`).join('')}
    ${mois.map((m,i)=>`<text x="${X(i).toFixed(1)}" y="${H-12}" text-anchor="middle" class="bd-ax">${esc(m.lbl)}</text>`).join('')}</svg>`;
  const tbl=`<table class="tbl bd-t" id="bd-mois-t"><caption class="vh">Présence par mois</caption><thead><tr><th>Mois</th><th class="num">Présences notées</th><th class="num">Présence</th><th class="num">Absences</th><th class="num">Motivées</th></tr></thead><tbody>${mois.map(m=>`<tr><td>${esc(m.nom)}</td><td class="num">${m.n}</td><td class="num">${m.taux==null?'—':m.taux+' %'}</td><td class="num">${m.A}</td><td class="num">${m.M}</td></tr>`).join('')}</tbody></table>`;
  return svg+`<details class="bd-eq"><summary>Voir le tableau (présence par mois)</summary>${tbl}</details>`;
}
const bdTile=(id,l,v,s,tone)=>`<div class="xm-tile bd-tile" id="${id}"><span class="lbl">${l}</span><b${tone?` class="${tone}"`:''}>${v}</b>${s?`<small class="muted">${s}</small>`:''}</div>`;
function bdTiles(x){
  const ok=presOk(), wn=presWarn();
  return `<div class="xm-tiles bd-tiles" id="bd-tiles">${bdTile('bd-k-p1','Réussite, premier essai',bdTxt(x.p1),x.ev?pl(x.ev,'compétence évaluée','compétences évaluées'):'aucun résultat')}
    ${bdTile('bd-k-ok','Réussite après reprise',bdTxt(x.ok),'',x.ok!=null&&x.ok<80?'warn':'')}
    ${bdTile('bd-k-pres','Présence moyenne',x.pres==null?'—':x.pres+' %',pl(x.abs.A,'absence','absences')+' · '+pl(x.abs.M,'motivée','motivées'),x.pres==null?'':x.pres<wn?'bad':x.pres<ok?'warn':'ok')}
    ${bdTile('bd-k-mot','Absences motivées',String(x.abs.M),x.abs.A+x.abs.M?bdTxt(bdPct(x.abs.M,x.abs.A+x.abs.M))+' des absences':'')}
    ${bdTile('bd-k-ab','Abandons',String(x.ab.length),opt('compta')?'inscrits dans la Compta':'option Compta absente',x.ab.length?'warn':'')}
    ${bdTile('bd-k-su','Élèves à suivre',String(x.suivi),pl(x.els.length,'élève','élèves'),x.suivi?'warn':'')}
    ${bdTile('bd-k-h','Heures suivies (moyenne)',hrFmt(x.hMoy)+' h',`sur ${hrFmt(x.prog)} h · ${bdTxt(bdPct(x.hMoy,x.prog))}`)}
    ${bdTile('bd-k-el','Élèves',String(x.els.length),x.hMin!=null&&x.els.length?`le moins d’heures : ${hrFmt(x.hMin)} h`:'')}</div>`;
}
/* Toutes les classes, côte à côte */
function bdClasses(){
  const G=groups();if(G.length<2) return '';
  const rows=G.map(g=>{const x=bdCalc(g.id);return `<tr><td><button class="link" type="button" data-bd="classe" data-g="${esc(g.id)}">${esc(g.nom)}</button></td><td class="num">${x.els.length}</td><td class="num">${bdTxt(x.p1)}</td><td class="num">${bdTxt(x.ok)}</td><td class="num">${x.pres==null?'—':x.pres+' %'}</td><td class="num">${x.abs.M}</td><td class="num">${x.ab.length}</td><td class="num">${x.suivi}</td><td class="num">${hrFmt(x.hMoy)} h</td></tr>`;}).join('');
  return `<section class="panel" id="bd-classes"><h2>Par classe</h2><div class="tbl-wrap"><table class="tbl stack" id="bd-classes-t"><caption class="vh">Indicateurs par classe</caption><thead><tr><th>Classe</th><th class="num">Élèves</th><th class="num">1er essai</th><th class="num">Après reprise</th><th class="num">Présence</th><th class="num">Motivées</th><th class="num">Abandons</th><th class="num">À suivre</th><th class="num">Heures (moy.)</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
function bdComparaison(){
  const L=archList(), c=cfg(), cur=bdAnnee(Object.values(S.data.presTerm||{}),S.data.resultats,S.data.eleves,c);
  const lignes=[Object.assign({nom:(S.archive?S.archive.nom:c.annee||'Année en cours')+(S.archive?' (consultée)':' (en cours)')},cur)].concat(S.pg.bdCmp?L.filter(a=>!S.archive||a.id!==S.archive.id).map(a=>BD_ARCH[a.id]||{nom:a.nom,att:true}):[]);
  const rows=lignes.map(x=>`<tr><td>${esc(x.nom)}</td>${x.err?'<td colspan="5" class="muted">Archive illisible</td>':x.att?'<td colspan="5" class="muted">Lecture…</td>':`<td class="num">${x.eleves}</td><td class="num">${x.pres==null?'—':x.pres+' %'}</td><td class="num">${x.M}</td><td class="num">${bdTxt(x.p1)}</td><td class="num">${bdTxt(x.ok)}</td>`}</tr>`).join('');
  return `<section class="panel" id="bd-annees"><div class="t-head"><h2>D’une année à l’autre</h2>${L.length&&!S.pg.bdCmp?`<button class="btn sm" type="button" id="bd-cmp" data-bd="comparer"${dis()}>Comparer avec ${pl(L.length,'année archivée','années archivées')}</button>`:''}</div>
    <div class="tbl-wrap"><table class="tbl stack" id="bd-annees-t"><caption class="vh">Indicateurs principaux par année</caption><thead><tr><th>Année</th><th class="num">Élèves</th><th class="num">Présence</th><th class="num">Absences motivées</th><th class="num">Examens réussis au 1er essai</th><th class="num">Après reprise</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="help">${L.length?'Toute l’école, sur les examens (pas par compétence) : les classes changent d’une année à l’autre. Pour le détail d’une année archivée, ouvrez-la (Paramètres › Année scolaire › Consulter) puis revenez ici.':'Aucune année archivée : la comparaison sera possible après la première clôture d’année (Paramètres › Année scolaire).'}${S.termLoaded?'':' Présences de l’année en cours : chargement…'}</p></section>`;
}
function bordPage(){
  if(!isAdmin()&&!S.archive) return emptyBox('Tableau de bord','Cette page est réservée à l’administration.');
  ensureTerm(yearStart());
  const g=S.pg.bdg&&byId(S.data.groupes,S.pg.bdg)?S.pg.bdg:'', x=bdCalc(g), an=S.archive?S.archive.nom:cfg().annee||'';
  const tb=`<div class="toolbar"><label class="vh" for="bd-g">Classe</label><select id="bd-g"><option value="">Toutes les classes</option>${groups().map(c=>`<option value="${esc(c.id)}"${c.id===g?' selected':''}>${esc(c.nom)}</option>`).join('')}</select>
    <span class="muted sm">${esc(an)}${S.archive?' · archive':''}</span><span class="grow"></span>
    <button class="btn" type="button" id="bd-csv" data-bd="csv">${icon('down')}Exporter (CSV)</button><button class="btn" type="button" id="bd-print" data-bd="imprimer">${icon('print')}Imprimer</button></div>`;
  return tb+`<p class="help" id="bd-portee">${esc(g?gName(g):'Toutes les classes')} · ${pl(x.els.length,'élève','élèves')} · depuis le ${esc(longDate(parse(yearStart())))}${S.termLoaded?'':' · <span role="status">chargement des présences…</span>'}</p>
    ${bdTiles(x)}
    <div class="bd-cols"><section class="panel" id="bd-comp"><h2>Réussite par compétence</h2>${bdBarres(x.parC)}</section>
    <section class="panel" id="bd-pres"><h2>Présence par mois</h2>${bdCourbe(x.mois)}</section></div>
    ${g?'':bdClasses()}${bdComparaison()}
    <details class="su-how"><summary>Comment ces chiffres sont calculés</summary><ul class="help">
      <li>Réussite par compétence : le résultat du bulletin de chaque élève. Premier essai : « Réussi » sans reprise ; après reprise : réussi, avec ou sans reprise. Seules les compétences avec un résultat (réussi, à reprendre ou échec) comptent.</li>
      <li>Présence : les séances notées, selon les réglages de l’école (retard compté présent${cfg().motivePresent===true?', absence motivée comptée présente':''}).</li>
      <li>Heures suivies : la durée des séances où l’élève était présent ou en retard, sur les ${hrFmt(x.prog)} h du programme (le stage est au bulletin).</li>
      <li>Abandons : ceux inscrits dans la Compta (Outils › Abandons). Un élève retiré de la liste n’y paraît pas s’il n’y a pas été inscrit.</li></ul></details>`;
}
function bdCSV(){
  const g=S.pg.bdg||'', x=bdCalc(g), L=[['Section','Élément','Valeur','Détail']], nm=g?gName(g):'Toutes les classes';
  L.push(['Portée',nm,cfg().annee||'',pl(x.els.length,'élève','élèves')]);
  L.push(['Indicateur','Réussite au premier essai',x.p1==null?'':x.p1,'%'],['Indicateur','Réussite après reprise',x.ok==null?'':x.ok,'%'],['Indicateur','Présence moyenne',x.pres==null?'':x.pres,'%'],
    ['Indicateur','Absences',x.abs.A,''],['Indicateur','Absences motivées',x.abs.M,''],['Indicateur','Abandons',x.ab.length,''],['Indicateur','Élèves à suivre',x.suivi,''],['Indicateur','Heures suivies (moyenne)',x.hMoy,'sur '+x.prog+' h']);
  for(const z of x.parC) L.push(['Compétence','M'+z.c.code+' '+(z.c.nom||''),z.ev?bdPct(z.p1,z.ev):'',z.ev?`après reprise ${bdPct(z.ok,z.ev)} % · ${z.ev} évalués`:'aucun résultat']);
  for(const m of x.mois) L.push(['Présence par mois',m.nom,m.taux==null?'':m.taux,`${m.n} notées · ${m.A} absences · ${m.M} motivées`]);
  if(!g) for(const c of groups()){const y=bdCalc(c.id);L.push(['Classe',c.nom,y.pres==null?'':y.pres,`1er essai ${bdTxt(y.p1)} · après reprise ${bdTxt(y.ok)} · ${y.abs.M} motivées · ${y.ab.length} abandons · ${y.suivi} à suivre · ${y.hMoy} h`]);}
  for(const a of archList()){const z=BD_ARCH[a.id];if(z&&!z.err)L.push(['Année archivée',z.nom,z.pres==null?'':z.pres,`${z.eleves} élèves · ${z.M} motivées · 1er essai ${bdTxt(z.p1)} · après reprise ${bdTxt(z.ok)}`]);}
  return {name:`tableau-de-bord-${prSlug(nm)}-${todayISO()}.csv`,text:csvText(L)};
}
async function bdImprimer(){
  const g=S.pg.bdg||'', x=bdCalc(g), nm=g?gName(g):'Toutes les classes', main=$('#main');
  const pick=s=>{const e=main&&main.querySelector(s);return e?e.outerHTML:'';};
  const tiles=`<table class="pr-t"><tbody>${[['Réussite au premier essai',bdTxt(x.p1)],['Réussite après reprise',bdTxt(x.ok)],['Présence moyenne',x.pres==null?'—':x.pres+' %'],['Absences / motivées',x.abs.A+' / '+x.abs.M],['Abandons',x.ab.length],['Élèves à suivre',x.suivi],['Heures suivies (moyenne)',hrFmt(x.hMoy)+' h sur '+hrFmt(x.prog)+' h']].map(([a,b])=>`<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
  const css=`.bd-svg{width:100%;max-width:170mm;height:auto}.bd-g{stroke:#ccc}.bd-seuil{stroke:#999;stroke-dasharray:4 3}.bd-ln{fill:none;stroke:#1F4E8C;stroke-width:2}.bd-pt{fill:#1F4E8C}.bd-ax{font-size:10px;fill:#333}.bd-v{font-size:10px;font-weight:700}.pr-page h2{font-size:12pt;margin:12px 0 4px}.pr-page caption{display:none}`;
  const body=`<section class="pr-page">${prHead('Tableau de bord',esc(nm)+' · '+esc(cfg().annee||'')+' · '+esc(longDate(new Date())))}${tiles}
    <h2>Réussite par compétence</h2>${pick('#bd-comp-t')||'<p>Aucun résultat.</p>'}<h2>Présence par mois</h2>${pick('#bd-courbe')}${pick('#bd-mois-t')}
    ${g?'':'<h2>Par classe</h2>'+pick('#bd-classes-t')}<h2>D’une année à l’autre</h2>${pick('#bd-annees-t')}${prFoot()}</section>`;
  return printDoc('Tableau de bord · '+nm,`<style>${css}</style>`+body,false,'tableau-de-bord-'+prSlug(nm));
}
document.addEventListener('change',e=>{if(e.target.id==='bd-g'){S.pg.bdg=e.target.value;render();const s=$('#bd-g');if(s)s.focus();}});
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-bd]');if(!b||b.disabled) return;
  const k=b.dataset.bd;
  if(k==='classe'){S.pg.bdg=b.dataset.g;render();window.scrollTo({top:0});const s=$('#bd-g');if(s)s.focus();}
  else if(k==='comparer') bdComparer();
  else if(k==='csv'){const r=bdCSV();await saveFile(r.name,r.text);}
  else if(k==='imprimer') bdImprimer();
});
