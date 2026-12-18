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
/* la fenêtre d’impression : on garde la feuille préparée */
let got='';const p0=window.print;window.print=()=>{got=$('#print-root').innerHTML;window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));};
const pages=()=>(got.match(/class="pr-page"/g)||[]).length;
try{
await wait(900);
const U=window.__USER||{};
if(!U.id){
  /* ---------- Formation → Stages : la liste de suivi ---------- */
  await fo('stages');
  ok('stages: tab in the formation menu',!!$('#fo-stages')&&$('#fo-stages').getAttribute('aria-current')==='page'&&!!$('#fo-stages .nav-todo.bad'));
  ok('stages: list',$$('#stg-list .xm-row').length===5&&/Caserne 1, Saint-Jérôme/.test($('#stg-list').textContent)&&/48 h/.test($('#stg-list').textContent),$$('#stg-list .xm-row').length);
  ok('stages: late hours',!!$('#stg-late')&&/Thomas Bouchard/.test($('#stg-late').textContent)&&!/Alexandre/.test($('#stg-late').textContent)&&!/William/.test($('#stg-late').textContent),$('#stg-late')&&$('#stg-late').textContent);
  ok('stages: missing evaluation',!!$('#stg-evals')&&/Thomas Bouchard/.test($('#stg-evals').textContent)&&!/Camille/.test($('#stg-evals').textContent));
  ok('stages: hours to validate',!!$('#stg-prop')&&/Alexandre Beaulieu/.test($('#stg-prop').textContent));
  ok('stages: students without a stage',/47 élèves sans stage/.test($('#stg-sans summary').textContent),$('#stg-sans summary').textContent);
  ok('stages: tiles',$$('#main .xm-tile').length===4&&/Évaluations à remplir/.test($('#main').textContent));
  pick('#stg-g','c120');await wait(150);
  ok('stages: class filter',$$('#stg-list .xm-row').length===1&&/Antoine Bélair/.test($('#stg-list').textContent)&&/À planifier/.test($('#stg-list').textContent));
  pick('#stg-g','');await wait(150);
  /* ---------- un nouveau stage, ses heures ---------- */
  click($('#stg-new'));await wait(150);
  ok('stages: new stage form',!!$('#stg-el')&&!!$('#stg-svc')&&$('#stg-req').value==='100');
  $('#drawer form').requestSubmit();await wait(150);
  ok('stages: student required',/Choisissez l’élève/.test($('#drawer .form-err').textContent));
  pick('#stg-el','el-119-04');pick('#stg-svc','s-mirabel');await wait(50);
  ok('stages: service fills the workplace',$('#stg-mil').value==='Municipalité de Mirabel',$('#stg-mil').value);
  $('#stg-mil').value='Caserne 7, Mirabel';$('#stg-sn').value='Lieutenante Julie Roy';$('#stg-st').value='450 555-0199';$('#stg-du').value='2026-10-13';$('#stg-au').value='2026-12-11';$('#stg-req').value='110';pick('#stg-stat','cours');
  $('#drawer form').requestSubmit();await wait(500);
  const ns=coll('stages').find(s=>s.eleve==='el-119-04');
  ok('stages: stage saved',!!ns&&ns.service==='s-mirabel'&&ns.milieu==='Caserne 7, Mirabel'&&ns.requis===110&&ns.statut==='cours'&&ns.nom==='Émilie Côté'&&ns.groupe==='c119'&&ns.sup.nom==='Lieutenante Julie Roy'&&!!$('#stg-view'),JSON.stringify(ns));
  $('#stg-hd').value='2026-10-14';$('#stg-hh').value='30';click($('#stg-h-add'));await wait(150);
  ok('stages: hours checked',/entre 0,5 et 24/.test($('#drawer .form-err').textContent)&&!coll('stage-heures').some(h=>h.stage===ns.id));
  $('#stg-hh').value='7.5';$('#stg-ha').value='Garde de jour';click($('#stg-h-add'));await wait(400);
  {const h=coll('stage-heures').find(x=>x.stage===ns.id);
   ok('stages: hours added and validated',!!h&&h.heures===7.5&&h.valide===true&&h.service==='s-mirabel'&&h.eleve==='el-119-04'&&!!h.validePar&&$$('#stg-hl li').length===1&&/7,5 h/.test($('#stg-view').textContent),JSON.stringify(h));}
  click($('#dr-close'));await wait(150);
  /* ---------- valider les heures proposées par l’élève ---------- */
  click($('[data-act=stg-open][data-id=st-ex-01]'));await wait(150);
  ok('stages: drawer shows supervisor and hours',/Capitaine Luc Fortin/.test($('#stg-view').textContent)&&$$('#stg-hl li').length===7&&$$('#stg-hl li.prop').length===1&&!!$('a[href="tel:+14505550101"]'));
  click($('#stg-hl [data-act=stg-h-ok]'));await wait(400);
  ok('stages: proposed hours validated',window.__store.get('stage-heures/sh-ex-07').valide===true&&!!window.__store.get('stage-heures/sh-ex-07').validePar&&/56 h validées/.test($('#stg-view').textContent));
  click($('#dr-close'));await wait(150);
  ok('stages: nothing left to validate',!$('#stg-prop'));
  /* ---------- l’évaluation du superviseur ---------- */
  click($('[data-act=stg-open][data-id=st-ex-03]'));await wait(150);click($('#stg-ev'));await wait(150);
  ok('stages: evaluation grid',$$('#drawer .stg-crit').length===6&&$$('#drawer input[type=radio]').length===22&&$('#stg-evn').value==='Martin Roy');
  $('#drawer form').requestSubmit();await wait(150);
  ok('stages: every criterion needed',/cinq critères/.test($('#drawer .form-err').textContent));
  for(const k of ['ponct','equipe','secu','tech','attitude']) click($('#stg-c-'+k+'-2'));
  click($('#stg-res-ko'));pick('#stg-appr','Répond en partie aux attentes');$('#stg-comm').value='Heures à reprendre.';
  $('#drawer form').requestSubmit();await wait(400);
  {const s=window.__store.get('stages/st-ex-03');
   ok('stages: evaluation saved, status follows',!!s.eval&&s.eval.resultat==='echec'&&s.eval.crit.secu===2&&s.eval.appr==='Répond en partie aux attentes'&&s.statut==='reprendre'&&s.eval.role==='admin'&&!!$('#stg-view')&&/stage échoué/.test($('#stg-view').textContent),JSON.stringify(s.eval));}
  click($('#dr-close'));await wait(150);
  ok('stages: evaluation no longer missing',!$('#stg-evals'));
  /* ---------- l’attestation ---------- */
  click($('[data-act=stg-open][data-id=st-ex-02]'));await wait(150);got='';click($('#stg-att'));await wait(500);
  ok('stages: printable certificate',/Attestation de stage/.test(got)&&/Camille Bergeron/.test(got)&&/Caserne de Mirabel/.test(got)&&/104 h sur 100 h/.test(got)&&/Stage réussi/.test(got)&&/J7N 2X4/.test(got)&&/450 258-4460/.test(got)&&/Direction de l’école/.test(got)&&/Ponctualité/.test(got),got.length);
  click($('#dr-close'));await wait(150);
  /* ---------- la cloche ---------- */
  ok('stages: reminder for the administration',notifs().some(n=>n.title==='Stages'&&/retard/.test(n.text)));
  /* ---------- bulletin : un élève, puis la classe ---------- */
  await fo('releve');pick('#fo-g','c119');await wait(150);pick('#fo-re','el-119-02');await wait(150);
  got='';click($('#bul-one'));await wait(500);
  ok('bulletin: one student',pages()===1&&/Camille Bergeron/.test(got)&&/RELEVÉ NON OFFICIEL/.test(got)&&(got.match(/<td>M\d+<\/td>/g)||[]).length===25&&/sur 1[  ]?185 h|sur 1185 h/.test(got)&&/Signature de la direction/.test(got)&&/DEP 5322/.test(got),(got.match(/<td>M\d+<\/td>/g)||[]).length+' '+(/sur [^<]* h<\/b> au programme/.exec(got)||[''])[0]);
  ok('bulletin: results, stage and retakes',/Intégration au milieu de travail[\s\S]*?<b>Réussi<\/b>/.test(got)&&/Caserne de Mirabel/.test(got)&&/<b>(Réussi|Échec|À reprendre|En cours)<\/b>/.test(got)&&/Heures de formation suivies : <b>[1-9]/.test(got));
  got='';click($('#bul-lot'));await wait(800);
  ok('bulletin: whole class',pages()===studentsOf('c119').length&&/Alexandre Beaulieu/.test(got)&&/Thomas Bouchard/.test(got),pages());
  {const c=S.data.config.fin;S.data.config.fin='2026-10-01';got='';click($('#bul-one'));await wait(400);S.data.config.fin=c;
   ok('bulletin: official once the year is over',/Bulletin officiel/.test(got)&&!/NON OFFICIEL/.test(got));}
}else if(U.id==='u9'){
  /* ---------- l’élève : son stage dans Formation, il propose des heures, il imprime son bulletin ---------- */
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null;
  click(q('[data-vue=formation]'));await wait(250);
  const c=q('#ee-stage');
  ok('student: own stage card',!!c&&/Caserne 1, Saint-Jérôme/.test(c.textContent)&&/Capitaine Luc Fortin/.test(c.textContent)&&/48 h/.test(c.textContent)&&/En cours/.test(c.textContent)&&/1 entrée proposée/.test(c.textContent),c&&c.textContent.replace(/\s+/g,' ').slice(0,300));
  ok('student: reads only own stages',(window.__subs||[]).includes('stages?eleve==el-119-01')&&(window.__subs||[]).includes('stage-heures?eleve==el-119-01')&&!(window.__subs||[]).includes('stages')&&!(window.__subs||[]).includes('stage-heures'));
  q('#ee-stage details').open=true;
  q('#stg-pd-st-ex-01').value='2026-10-08';q('#stg-ph-st-ex-01').value='6';q('#stg-pa-st-ex-01').value='Exercice de désincarcération';
  click(q('[data-stg-prop="st-ex-01"]'));await wait(500);
  {const h=coll('stage-heures').find(x=>x.date==='2026-10-08'&&x.eleve==='el-119-01');
   ok('student: proposes hours (not validated)',!!h&&h.valide===false&&h.prop===true&&h.heures===6&&h.service==='s-stjerome'&&h.stage==='st-ex-01'&&Object.keys(h).every(k=>['stage','eleve','service','date','heures','activite','valide','prop','par','le','id'].includes(k))&&/2 entrées proposées/.test(q('#ee-stage').textContent),JSON.stringify(h));}
  got='';click(q('[data-bul]'));await wait(500);
  ok('student: prints own bulletin',pages()===1&&/Alexandre Beaulieu/.test(got)&&/NON OFFICIEL/.test(got)&&/Caserne 1, Saint-Jérôme/.test(got),got.length);
}else{
  /* ---------- le service incendie : ses stagiaires seulement ; il valide les heures et remplit l’évaluation ---------- */
  ok('service: own interns only',!!$('#stg-svc')&&$$('#stg-svc .stg-sv').length===2&&/Alexandre Beaulieu/.test($('#stg-svc').textContent)&&/Antoine Bélair/.test($('#stg-svc').textContent)&&!/Camille/.test($('#stg-svc').textContent),$('#main').textContent.replace(/\s+/g,' ').slice(0,300));
  ok('service: reads only its stages',(window.__subs||[]).includes('stages?service==s-stjerome')&&(window.__subs||[]).includes('stage-heures?service==s-stjerome')&&!(window.__subs||[]).includes('stages'));
  click($('#stg-svc [data-act=stg-h-ok]'));await wait(400);
  {const h=window.__store.get('stage-heures/sh-ex-07');ok('service: validates proposed hours',h.valide===true&&!!h.valideLe&&!$('#stg-svc [data-act=stg-h-ok]'));}
  click($('#stg-svc [data-act=stg-eval][data-id=st-ex-01]'));await wait(150);
  for(const k of ['ponct','equipe','secu','tech','attitude']) click($('#stg-c-'+k+'-4'));
  click($('#stg-res-ok'));$('#drawer form').requestSubmit();await wait(400);
  {const s=window.__store.get('stages/st-ex-01');ok('service: fills the evaluation only',!!s.eval&&s.eval.resultat==='reussi'&&s.eval.role==='service'&&s.statut==='cours'&&!$('#drawer form')&&/Réussi/.test($('#stg-svc').textContent),JSON.stringify(s.eval));}
}
ok('no errors on the page',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
window.print=p0;
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
