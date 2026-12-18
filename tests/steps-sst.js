(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const pick=(sel,v)=>{const x=$(sel);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}));};
const coll=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
const navBtn=p=>{if(!$('#nav-'+p)&&$('#nav .nav-back'))click($('#nav .nav-back'));if(!$('#nav-'+p)&&p==='formation'&&$('#nav-examens')){click($('#nav-examens'));return $('#tab-formation');}return $('#nav-'+p);};
const fo=async k=>{if(!$('#fo-'+k)){click(navBtn('formation'));await wait(250);}
  /* enseignant : la section est sous un des trois onglets */
  for(const t of ['examens','formation','suivi']) if(!$('#fo-'+k)&&$('#tab-'+t)){click($('#tab-'+t));await wait(250);}
  click($('#fo-'+k));await wait(250);};
let got='';const p0=window.print;window.print=()=>{got=$('#print-root').innerHTML;window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));};
const subs=()=>window.__subs||[];
try{
await wait(900);
const U=window.__USER||{};
if(!U.id){
  /* ---------- l’administration : la liste, le suivi, la fiche imprimable ---------- */
  await fo('sst');
  ok('sst: tab in the formation menu',!!$('#fo-sst')&&$('#fo-sst').getAttribute('aria-current')==='page');
  ok('sst: admin reads everything',subs().includes('sst-evenements')&&subs().includes('sst-expositions'));
  ok('sst: list of events',$$('#sst-list .xm-row').length===6&&/Thomas Bouchard/.test($('#sst-list').textContent)&&/Marie Leduc/.test($('#sst-list').textContent),$$('#sst-list .xm-row').length);
  ok('sst: student report to complete',!!$('#sst-sig')&&/Alexandre Beaulieu/.test($('#sst-sig').textContent));
  ok('sst: overdue corrective measure',!!$('#sst-late')&&/Thomas Bouchard/.test($('#sst-late').textContent)&&/tapis antidérapant/.test($('#sst-late').textContent)&&!/Cédric/.test($('#sst-late').textContent));
  ok('sst: reminder in the bell',notifs().some(n=>n.title==='Santé et sécurité'&&/signalement/.test(n.text)&&/retard/.test(n.text)&&/décontamination/.test(n.text)),JSON.stringify(notifs().filter(n=>n.title==='Santé et sécurité')));
  click($('[data-act=sst-open][data-id=sst-ex-01]'));await wait(200);
  ok('sst: event drawer',!!$('#sst-view')&&/Cheville/.test($('#sst-view').textContent)&&/Entorse/.test($('#sst-view').textContent)&&/Marie Leduc/.test($('#sst-view').textContent)&&$$('#sst-cl li').length===2);
  got='';click($('#sst-fiche'));await wait(500);
  ok('sst: printable declaration (not the official form)',/Déclaration d’un événement/.test(got)&&/pas un formulaire officiel de la CNESST/.test(got)&&/Thomas Bouchard/.test(got)&&/Entorse ou foulure/.test(got)&&/Siège/.test(got)&&/Premiers secours/.test(got)&&/Témoins/.test(got),got.length);
  /* le suivi : fermer avec une mesure pas faite est refusé */
  click($('#sst-suivi-btn'));await wait(200);
  ok('sst: follow-up form',!!$('#sst-st')&&$$('#sst-crl .sst-cr').length===2&&$('#sst-j').value==='2');
  pick('#sst-st','ferme');$('#drawer form').requestSubmit();await wait(200);
  ok('sst: cannot close with a measure to do',/mesure corrective/.test($('#sst-err').textContent)&&window.__store.get('sst-evenements/sst-ex-01').statut==='enquete');
  $('#sst-c-0-f').value='2026-10-08';$('#sst-c-1-f').value='2026-10-09';click($('#sst-c-add'));await wait(150);
  ok('sst: measure added, values kept',$$('#sst-crl .sst-cr').length===3&&$('#sst-c-0-f').value==='2026-10-08'&&$('#sst-st').value==='ferme');
  $('#sst-c-2-t').value='Formation sur le raccordement à la borne';$('#sst-c-2-r').value='Marie Leduc';$('#sst-c-2-f').value='2026-10-09';$('#sst-j').value='3';
  $('#drawer form').requestSubmit();await wait(500);
  {const x=window.__store.get('sst-evenements/sst-ex-01');
   ok('sst: follow-up saved',x.statut==='ferme'&&x.suivi.jours===3&&x.suivi.correctifs.length===3&&x.suivi.correctifs.every(c=>c.fait)&&!!$('#sst-view'),JSON.stringify(x.suivi));}
  click($('#dr-close'));await wait(150);
  ok('sst: nothing overdue now',!$('#sst-late'));
  /* déclarer un événement */
  click($('#sst-new'));await wait(200);
  $('#drawer form').requestSubmit();await wait(150);
  ok('sst: person required',/personne touchée/.test($('#sst-err').textContent));
  pick('#sst-p','e:el-119-04');pick('#sst-date','2026-10-02');await wait(50);
  ok('sst: sessions of the day',$$('#sst-se option').length>1&&/Autopompe/.test($('#sst-se').textContent),$$('#sst-se option').length);
  pick('#sst-se','k119-m07_a20261002am_2026-10-02');pick('#sst-lieu','terrain');$('#sst-desc').value='Texte confidentiel de test : brûlure légère au poignet.';
  pick('#sst-corps','Poignet');pick('#sst-nat','Brûlure');$('#sst-sd').checked=true;$('#sst-sp').value='Philippe Roy';
  $('#drawer form').requestSubmit();await wait(500);
  {const x=coll('sst-evenements').find(z=>z.eleve==='el-119-04');
   ok('sst: event declared',!!x&&x.statut==='ouvert'&&x.type==='accident'&&x.auteur==='u1'&&x.seance&&x.seance.g==='c119'&&x.corps==='Poignet'&&x.soins.donnes===true&&x.personne.nom==='Émilie Côté'&&!!$('#sst-view'),JSON.stringify(x));}
  click($('#dr-close'));await wait(150);
  /* compléter le signalement de l’élève */
  click($('[data-act=sst-open][data-id=sst-ex-05]'));await wait(200);
  ok('sst: student report drawer',/Compléter/.test($('#sst-edit').textContent)&&!$('#sst-suivi-btn'));
  click($('#sst-edit'));await wait(200);$('#sst-act').value='Recherche en fumée froide';$('#drawer form').requestSubmit();await wait(500);
  {const x=window.__store.get('sst-evenements/sst-ex-05');ok('sst: report completed',x.statut==='ouvert'&&x.auteur==='u1'&&x.signalePar==='exemple-el-119-01'&&x.activite==='Recherche en fumée froide',JSON.stringify(x));}
  click($('#dr-close'));await wait(150);
  got='';click($('#sst-reg'));await wait(500);
  ok('sst: printable register',/Registre des accidents, incidents et premiers soins/.test(got)&&(got.match(/<tr>/g)||[]).length===8&&/Émilie Côté/.test(got),(got.match(/<tr>/g)||[]).length);
  await wait(400);
  {const J=JSON.stringify(coll('journal'));ok('sst: history never copies the description',!/Texte confidentiel/.test(J)&&!/chaussée mouillée/.test(J)&&/a déclaré un événement/.test(J));}
  /* ---------- les expositions ---------- */
  click($('#sst-v-ex'));await wait(250);
  ok('sst: exposures view',$$('#sst-noter li').length===3&&!!$('#sst-ex-list')&&/Marie Leduc/.test($('#sst-ex-list').textContent),$$('#sst-noter li').length);
  click($('#sst-noter [data-act=sst-dc][data-v=oui]'));await wait(400);
  ok('sst: decontamination noted in one click',$$('#sst-noter li').length===2&&coll('sst-expositions').filter(x=>x.date==='2026-10-05'&&x.decon==='').length===2);
  const h0=+(window.__store.get('stock/sk-hab01').expos||0), m0=coll('stock-mvt').filter(m=>m.type==='expo'&&m.art==='sk-hab01').length;
  click($('#sst-grp'));await wait(200);
  pick('#sst-gd','2026-10-02');await wait(50);pick('#sst-gs','k119-m07_a20261002am_2026-10-02');await wait(100);
  ok('sst: group entry lists the class',$('#sst-gc').value==='c119'&&$$('#sst-gl [data-sstg]').length===12);
  $('#sst-gm').value='40';pick('#sst-gt','conteneur');
  $('#sst-gl [data-sstg="el-119-12"]').checked=false;pick('#sst-gl [data-sstr="el-119-02"]','ventilation');$('#sst-gl [data-sstm="el-119-02"]').value='25';pick('#sst-gl [data-sstd="el-119-03"]','non');
  $('#drawer form').requestSubmit();await wait(900);
  {const L=coll('sst-expositions').filter(x=>x.date==='2026-10-02');const b=L.find(x=>x.eleve==='el-119-02'), c=L.find(x=>x.eleve==='el-119-03'), a=L.find(x=>x.eleve==='el-119-01');
   ok('sst: group exposures saved',L.length===11&&!L.some(x=>x.eleve==='el-119-12')&&b.role==='ventilation'&&b.duree===25&&c.decon==='non'&&a.duree===40&&a.type==='conteneur'&&a.decon==='oui'&&a.apria===true&&a.seance.k==='k119-m07_a20261002am_2026-10-02'&&a.uid==='u1',JSON.stringify(a));
   ok('sst: exposure on the turnout gear (Stock)',+window.__store.get('stock/sk-hab01').expos===h0+1&&coll('stock-mvt').filter(m=>m.type==='expo'&&m.art==='sk-hab01').length===m0+1&&a.habitArt.includes('sk-hab01'),window.__store.get('stock/sk-hab01').expos);}
  click($('[data-act=sst-pers][data-id=el-119-03]'));await wait(250);
  ok('sst: personal exposure file',!!$('#sst-pers')&&$$('#sst-xl li').length===3&&/3 expositions/.test($('#sst-pers').textContent)&&/2 décontaminations manquées/.test($('#sst-pers').textContent),$('#sst-pers')&&$('#sst-pers').textContent.slice(0,200));
  got='';click($('#sst-p-print'));await wait(500);
  ok('sst: printable exposure file',/Dossier d’exposition aux fumées/.test(got)&&/Thomas Bouchard/.test(got)&&/cancers/.test(got)&&/Fumée froide/.test(got),got.length);
  click($('#sst-xl [data-act=sst-x-open]'));await wait(200);
  ok('sst: exposure edit form',!!$('#sst-xm')&&$('#sst-xp').disabled);
  pick('#sst-xdo','non');$('#drawer form').requestSubmit();await wait(400);
  ok('sst: back to the file after saving',!!$('#sst-pers'));
  click($('#dr-close'));await wait(150);
  /* ---------- tableau de bord, fiche de l’élève ---------- */
  click($('#sst-v-tab'));await wait(250);
  ok('sst: dashboard',$$('#sst-mois tbody tr').length===12&&!!$('#sst-par-lieu')&&/Terrain d’exercice/.test($('#sst-par-lieu').textContent)&&$$('#main .xm-tile').length===4);
  openFiche('eleves','el-119-03');await wait(250);click($('#fi-tab-sst'));await wait(250);
  ok('sst: student record tab',!!$('#sst-fi-tot')&&/3 expositions/.test($('#sst-fi-tot').textContent.replace(/\s+/g,' '))&&$$('#sst-fi-ev li').length===1,$('#sst-fi-tot')&&$('#sst-fi-tot').textContent);
}else if(U.id==='u8'){
  /* ---------- l’enseignante : ce qu’elle a déclaré, ce qui la touche, les signalements à compléter ---------- */
  ok('sst teacher: limited reads',subs().includes('sst-evenements?statut==signale')&&subs().includes('sst-evenements?ens==e-mleduc')&&subs().includes('sst-evenements?auteur==u8')&&!subs().includes('sst-evenements'),JSON.stringify(subs().filter(s=>/sst/.test(s))));
  ok('sst teacher: reminder',notifs().some(n=>n.title==='Santé et sécurité'&&/signalement/.test(n.text)));
  await fo('sst');
  ok('sst teacher: sees only what concerns her',$$('#sst-list .xm-row').length===2&&/Alexandre Beaulieu/.test($('#sst-list').textContent)&&/Marie Leduc/.test($('#sst-list').textContent)&&!/Thomas Bouchard/.test($('#sst-list').textContent),$$('#sst-list .xm-row').length);
  ok('sst teacher: no dashboard',!$('#sst-v-tab'));
  click($('[data-act=sst-open][data-id=sst-ex-04]'));await wait(200);
  ok('sst teacher: reads her own event, no follow-up, no edit',!!$('#sst-view')&&!$('#sst-suivi-btn')&&!$('#sst-edit'));
  click($('#dr-close'));await wait(150);
  click($('[data-act=sst-open][data-id=sst-ex-05]'));await wait(200);click($('#sst-edit'));await wait(200);
  $('#sst-act').value='Recherche en fumée froide';pick('#sst-cons','');$('#drawer form').requestSubmit();await wait(500);
  {const x=window.__store.get('sst-evenements/sst-ex-05');ok('sst teacher: completes the student report',x.statut==='ouvert'&&x.auteur==='u8'&&!x.suivi,JSON.stringify(x));}
  click($('#dr-close'));await wait(300);
  ok('sst teacher: still sees it (now the author)',$$('#sst-list .xm-row').length===2&&!$('#sst-sig'));
  click($('#sst-v-ex'));await wait(250);
  ok('sst teacher: exposures',!!$('#sst-ex-list')&&!!$('#sst-grp'));
}else{
  /* ---------- l’élève : son dossier d’exposition, ce qui le concerne, il signale un incident ---------- */
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null;
  ok('sst student: reads only his own',subs().includes('sst-evenements?eleve==el-119-01')&&subs().includes('sst-expositions?eleve==el-119-01')&&!subs().includes('sst-evenements')&&!subs().includes('sst-expositions'));
  click(q('[data-vue=formation]'));await wait(250);
  const c=q('#ee-sst');
  ok('sst student: health and safety card',!!c&&/2 expositions aux fumées/.test(c.textContent)&&/Signalé, à compléter/.test(c.textContent)&&/cancers/.test(c.textContent),c&&c.textContent.replace(/\s+/g,' ').slice(0,300));
  click(q('#ee-sst [data-x=sst-ev]'));await wait(150);
  ok('sst student: reads the event (read only)',!!q('#ee-sst-det')&&/masque/.test(q('#ee-sst-det').textContent)&&!q('#feuille #sst-edit'));
  click(q('#feuille [data-fermer]'));await wait(100);
  click(q('#ee-sst-sig'));await wait(150);
  click(q('#sst-eenv'));await wait(200);
  ok('sst student: description required',!!q('#sst-eerr'));
  q('#sst-ex').value='Je me suis frappé le genou sur le marchepied du camion.';q('#sst-ec').value='Genou';q('#sst-et').value='soins';
  click(q('#sst-eenv'));await wait(500);
  {const x=coll('sst-evenements').find(z=>z.eleve==='el-119-01'&&z.corps==='Genou');
   ok('sst student: report sent (allowed fields only)',!!x&&x.statut==='signale'&&x.signalePar==='u9'&&x.type==='soins'&&x.personne.id==='el-119-01'&&Object.keys(x).every(k=>['type','date','heure','lieu','lieuPrec','description','corps','seance','personne','eleve','groupe','statut','signalePar','cree','maj','id'].includes(k))&&!!q('#sst-envoye'),JSON.stringify(x));}
  click(q('#feuille [data-fermer]'));await wait(200);
  got='';click(q('#ee-sst-print'));await wait(500);
  ok('sst student: prints his exposure file',/Dossier d’exposition aux fumées/.test(got)&&/Alexandre Beaulieu/.test(got)&&/Conteneur ou simulateur/.test(got),got.length);
}
ok('no errors on the page',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
window.print=p0;
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
