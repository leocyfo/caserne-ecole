/* Liste d’attente (22-attente.js), tableau de bord (22-tableau-bord.js) et signatures (22-signatures.js) */
(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const until=async(fn,ms=4000)=>{const t=Date.now();while(Date.now()-t<ms){if(fn())return true;await wait(50);}return false;};
const doc=p=>window.__store.get(p);
const coll=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
const setVal=(el,v)=>{if(!el)throw new Error('missing field');el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
const submit=f=>{if(!f)throw new Error('missing form');f.requestSubmit();};
let got='';const p0=window.print;window.print=()=>{got=($('#print-root')||{}).innerHTML||'';window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));};
/* un tracé au doigt sur le canevas */
const trace=cv=>{const r=cv.getBoundingClientRect(), ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+x,clientY:r.top+y}));
  ev('pointerover',10,10);ev('pointerdown',20,20);for(let i=1;i<12;i++)ev('pointermove',20+i*15,20+(i%3)*12);ev('pointerup',200,40);};
const rang=id=>(doc('admissions/'+id)||{}).rang;
try{
const SC=window.__SCENARIO, U=window.__USER;
if(SC==='cs-cand'){
  /* ---------- le candidat : une place lui est offerte ; il ne change que sa réponse ---------- */
  await until(()=>!!$('#g-adm-offre'),5000);
  ok('candidate: offer shown with the deadline',!!$('#g-adm-offre')&&/14 octobre 2026/.test($('#g-adm-offre').textContent)&&/Offre de place/.test($('#g-adm-statut').textContent),($('#gate')||{}).textContent);
  click($('#g-offre-non'));await wait(100);
  ok('candidate: refusing asks for confirmation',/définitif/.test($('#g-offre-non').textContent)&&!doc('admissions/u-sarah').reponseOffre);
  click($('#g-offre-oui'));await until(()=>!!doc('admissions/u-sarah').reponseOffre);await wait(100);
  {const a=doc('admissions/u-sarah');ok('candidate: accepts the place (only the answer changes)',a.reponseOffre==='acceptee'&&!!a.reponseLe&&a.statut==='offre'&&/accepté la place/.test($('#g-adm-offre').textContent),JSON.stringify(a).slice(0,200));}
}else if(!U){
  await wait(900);
  /* ---------- Admissions : la liste d’attente ---------- */
  goPage('admissions');await wait(250);
  const L=()=>$$('#at-liste-aout-2027 .at-row').map(li=>li.id.replace('at-row-',''));
  ok('waiting list: panel and order (note)',!!$('#at-aout-2027')&&L().join(',')==='adm-ex-8,adm-ex-4,adm-ex-9',L().join(','));
  ok('waiting list: places count',/3 places · 2 acceptées · 1 offre en cours · 0 place libre/.test($('#at-res-aout-2027').textContent)&&$('#at-appeler-aout-2027').disabled,$('#at-res-aout-2027').textContent);
  ok('waiting list: current offer',/En attente de réponse/.test($('#at-of-adm-ex-7').textContent)&&/14 oct/.test($('#at-of-adm-ex-7').textContent),$('#at-of-adm-ex-7').textContent);
  click($('#at-up-adm-ex-9'));await until(()=>rang('adm-ex-9')===2);await wait(150);
  ok('waiting list: move up renumbers',rang('adm-ex-9')===2&&rang('adm-ex-4')===3&&rang('adm-ex-8')===1&&L().join(',')==='adm-ex-8,adm-ex-9,adm-ex-4',L().join(','));
  click($('#at-trier-aout-2027'));await until(()=>rang('adm-ex-4')===2);await wait(150);
  ok('waiting list: sort by the rule',L().join(',')==='adm-ex-8,adm-ex-4,adm-ex-9');
  /* accepter quand la cohorte est complète : la demande passe en liste d’attente, à sa place selon la note */
  S.pg.ad='adm-ex-3';render();await wait(150);
  ok('fiche: cohort select',!!$('#ad-coh-adm-ex-3')&&$('#ad-coh-adm-ex-3').value==='aout-2027');
  setVal($('#ad-st-adm-ex-3'),'acceptee');setVal($('#ad-note-adm-ex-3'),'90');submit($('#ad-dec form'));
  await until(()=>doc('admissions/adm-ex-3').statut!=='test');await wait(200);
  {const a=doc('admissions/adm-ex-3');ok('full cohort: accepted becomes waiting list, ranked by note',a.statut==='attente'&&a.rang===1&&rang('adm-ex-8')===2&&rang('adm-ex-4')===3&&rang('adm-ex-9')===4&&a.cohorte==='aout-2027',JSON.stringify([a.statut,a.rang,rang('adm-ex-8'),rang('adm-ex-4'),rang('adm-ex-9')]));}
  ok('fiche: waiting position',/1er sur la liste d’attente/.test(($('#at-fiche')||{}).textContent||''));
  S.pg.ad='';render();await wait(100);
  /* l’offre est refusée : désistement et offre au suivant, avec l’avis à copier */
  await col('admissions').doc('adm-ex-7').update({reponseOffre:'refusee',reponseLe:'2026-10-09T15:00:00.000Z'});await wait(200);
  ok('refused offer: next button',!!$('#at-next-adm-ex-7')&&/Refusée par le candidat/.test($('#at-of-adm-ex-7').textContent));
  click($('#at-next-adm-ex-7'));await until(()=>doc('admissions/adm-ex-3').statut==='offre');await wait(200);
  {const a=doc('admissions/adm-ex-3');ok('next candidate gets the offer',doc('admissions/adm-ex-7').statut==='desiste'&&a.offreLimite==='2026-10-14'&&a.rang==null&&!a.reponseOffre&&rang('adm-ex-8')===1&&rang('adm-ex-4')===2&&rang('adm-ex-9')===3,JSON.stringify(a).slice(0,160));}
  ok('notice to copy',!!$('#at-avis-txt')&&/Bonjour Karim/.test($('#at-avis-txt').value)&&/14 octobre 2026/.test($('#at-avis-txt').value)&&/cohorte d’août 2027/.test($('#at-avis-txt').value),($('#at-avis-txt')||{}).value);
  {const t=atAvisTexte(doc('admissions/adm-ex-9')&&Object.assign({id:'adm-ex-9'},doc('admissions/adm-ex-9')));ok('waiting notice gives the position',/3e sur la liste d’attente/.test(t),t);}
  await col('admissions').doc('adm-ex-3').update({reponseOffre:'acceptee',reponseLe:'2026-10-09T15:10:00.000Z'});await wait(200);
  click($('#at-conf-adm-ex-3'));await until(()=>doc('admissions/adm-ex-3').statut==='acceptee');
  ok('accepted offer confirmed',doc('admissions/adm-ex-3').statut==='acceptee');
  /* Paramètres : cohortes, ordre, délai */
  goPage('params');S.pg.ps='eleves';render();await wait(200);
  ok('settings: cohorts, order and delay',!!$('#at-cohortes')&&/Cohorte d’août 2027 ; 3/.test($('#at-cohortes').value)&&$('#at-ordre').value==='note'&&$('#at-delai').value==='5');
  setVal($('#at-cohortes'),'Cohorte d’août 2027 ; 4\nCohorte de janvier 2028 ; 20');submit($('#ad-cfg-form'));await until(()=>(doc('config/ecole').admission.cohortes||[]).length===2);
  {const c=doc('config/ecole').admission;ok('settings saved (key kept)',c.cohortes[0].k==='aout-2027'&&c.cohortes[0].places===4&&c.cohortes[1].places===20&&c.ordre==='note'&&c.delai===5&&c.documents.length>5,JSON.stringify(c.cohortes));}

  /* ---------- Tableau de bord ---------- */
  goPage('bord');await until(()=>S.termLoaded);await wait(300);
  ok('dashboard: menu and tiles',!!$('#nav-bord')&&!!$('#bd-tiles')&&$$('#bd-tiles .xm-tile').length===8);
  {const x=bdCalc('');ok('dashboard: values make sense',x.els.length===52&&x.p1!=null&&x.ok!=null&&x.p1<=x.ok&&x.ok<=100&&x.pres>0&&x.pres<=100&&x.hMoy>0&&x.prog>=1185&&x.ab.length===1,JSON.stringify({p1:x.p1,ok:x.ok,pres:x.pres,h:x.hMoy,prog:x.prog,ab:x.ab.length}));}
  ok('dashboard: bars and equivalent table',$$('#bd-bars li').length>0&&$$('#bd-bars li').length===$$('#bd-comp-t tbody tr').length&&$('#bd-bars').getAttribute('aria-hidden')==='true');
  ok('dashboard: monthly curve with a text title',!!$('#bd-courbe title')&&/octobre/.test($('#bd-courbe title').textContent)&&$$('#bd-mois-t tbody tr').length>=3);
  ok('dashboard: per class and per year',$$('#bd-classes-t tbody tr').length===5&&$$('#bd-annees-t tbody tr').length===1);
  setVal($('#bd-g'),'c119');await wait(200);
  ok('dashboard: one class',/Classe 119/.test($('#bd-portee').textContent)&&/12 élèves/.test($('#bd-portee').textContent)&&!$('#bd-classes'));
  {const r=bdCSV();ok('dashboard: CSV',/tableau-de-bord-classe-119/.test(r.name)&&/Compétence/.test(r.text)&&/Présence par mois/.test(r.text),r.name);}
  got='';click($('#bd-print'));await wait(500);
  ok('dashboard: print',/Tableau de bord/.test(got)&&/bd-courbe/.test(got)&&/Réussite par compétence/.test(got),got.length);

  /* ---------- Signatures (administration) ---------- */
  goPage('signatures');await wait(250);
  ok('signatures: tab in Élèves et personnel',!!$('#sg-table')&&$$('#sg-table tbody tr').length===2&&/3<\/b> \/ 12/.test($('#sg-table').innerHTML),$('#main').textContent.slice(0,200));
  click($('#sg-open-sd-ex-code'));await wait(150);
  ok('who signed',$$('#sg-qui tbody tr').length===12&&$$('#sg-qui .chip.ok').length===3&&/Camille Bergeron/.test($('#sg-qui').textContent));
  click($('#sgf-manque'));await wait(100);
  ok('filter: missing',$$('#sg-qui tbody tr').length===9&&/Alexandre Beaulieu/.test($('#sg-qui').textContent));
  click($('#sg-relance'));await wait(100);
  ok('reminder text to copy',/Code de conduite/.test($('#sg-relance-txt').value)&&/Alexandre Beaulieu/.test($('#sg-relance-txt').value)&&!/Camille Bergeron/.test($('#sg-relance-txt').value));
  ok('no delete when signed',!$('#sg-del'));
  click($('#sgf-ok'));await wait(100);
  got='';click($('#sg-qui [data-sg=preuve]'));await wait(600);
  ok('signed document printed with proof (same hash)',/Preuve de signature/.test(got)&&/même empreinte/.test(got)&&/Code de conduite/.test(got)&&new RegExp(doc('documents-signer/sd-ex-code').empreinte).test(got),got.slice(0,200));
  /* un nouveau document, puis une nouvelle version */
  click($('#sg-back'));await wait(100);click($('#sg-new'));await wait(150);
  submit($('#sg-edit-form'));await wait(100);
  ok('new document: title required',!$('#sg-edit-err').hidden);
  setVal($('#sg-titre'),'Consentement aux photos');setVal($('#sg-contenu'),'J’accepte d’être photographié.\n\nDeuxième <b>paragraphe</b><scr'+'ipt>window.__x=1</scr'+'ipt><img src=x onerror=window.__y=1>');
  click($('[data-sg-g="c120"]'));submit($('#sg-edit-form'));
  await until(()=>coll('documents-signer').some(d=>d.titre==='Consentement aux photos'));await wait(150);
  {const d=coll('documents-signer').find(x=>x.titre==='Consentement aux photos');
   ok('new document saved and cleaned',!!d&&d.version===1&&/^[0-9a-f]{64}$/.test(d.empreinte)&&!/script|img|onerror/.test(d.contenu)&&/<p>J’accepte/.test(d.contenu)&&/<b>paragraphe<\/b>/.test(d.contenu)&&d.groupes.join()==='c120'&&d.actif===true,d&&d.contenu);
   ok('hash matches the text',d&&d.empreinte===await sgHash(sgTexte(d.titre,d.version,d.contenu))&&sgSha256js('abc')==='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
   click($('#sg-edit'));await wait(150);setVal($('#sg-contenu'),'Texte changé.');submit($('#sg-edit-form'));await until(()=>doc('documents-signer/'+d.id).version===2);
   const d2=doc('documents-signer/'+d.id);ok('new text: new version, previous kept',d2.version===2&&d2.versions.length===1&&d2.versions[0].version===1&&d2.empreinte!==d.empreinte,JSON.stringify(d2.versions.map(v=>v.version)));
   ok('empty document can be deleted',!!$('#sg-del'));}
}else if(U.id==='u9'){
  /* ---------- l’élève signe dans son espace ---------- */
  await wait(900);
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null;
  await until(()=>!!q('#ee-signer'));
  ok('student: reads only own signatures',(window.__subs||[]).includes('signatures?ref==el-119-01&role==student')&&!(window.__subs||[]).includes('signatures'),(window.__subs||[]).filter(x=>/signa/.test(x)).join(' '));
  ok('student: reminder on the home page',!!q('#ee-signer')&&!!q('#ee-sg-rappel')&&/Code de conduite/.test(q('#ee-signer').textContent)&&!/confidentialité/.test(q('#ee-signer').textContent));
  click(q('#ee-signer [data-x="sg-ouvrir"]'));await wait(200);
  ok('student: document and form',!!q('#feuille #sg-form')&&/Sécurité/.test(q('#feuille').textContent)&&!!q('#feuille #sg-cv'));
  submit(q('#sg-form'));await wait(150);
  ok('student: name required',!q('#sg-err').hidden&&/nom/.test(q('#sg-err').textContent));
  q('#sg-nom').value='Alexandre Beaulieu';submit(q('#sg-form'));await wait(150);
  ok('student: box required',/Cochez/.test(q('#sg-err').textContent)&&!coll('signatures').some(s=>s.ref==='el-119-01'));
  q('#sg-lu').checked=true;trace(q('#sg-cv'));submit(q('#sg-form'));
  await until(()=>!!doc('signatures/sd-ex-code__v1__u9'));await wait(300);
  {const s=doc('signatures/sd-ex-code__v1__u9')||{}, d=doc('documents-signer/sd-ex-code');
   ok('student: signature created',s.ref==='el-119-01'&&s.role==='student'&&s.uid==='u9'&&s.lu===true&&s.version===1&&s.empreinte===d.empreinte&&s.nom==='Alexandre Beaulieu'&&/^data:image\/png/.test(s.trace)&&s.trace.length<40000&&!!s.appareil&&!!s.le
     &&Object.keys(s).every(k=>['doc','version','titre','empreinte','nom','uid','role','ref','lu','trace','le','appareil'].includes(k)),JSON.stringify(Object.assign({},s,{trace:(s.trace||'').length})));}
  await until(()=>!!q('#ee-sg-fait'));
  ok('student: signed view',!!q('#ee-sg-fait')&&/Alexandre Beaulieu/.test(q('#ee-sg-fait').textContent));
  click(q('#feuille [data-fermer]'));await wait(200);
  ok('student: reminder gone',!q('#ee-sg-rappel')&&/Tout est signé/.test(q('#ee-signer').textContent));
}else if(U.id==='u8'){
  /* ---------- l’enseignante signe l’engagement de confidentialité ---------- */
  await wait(900);
  ok('teacher: reminder in the bell',notifs().some(n=>n.title==='Document à signer'&&/confidentialité/.test(n.text)));
  click($('#nav-signatures'));await wait(250);
  ok('teacher: own documents only',$$('#sg-mine .sg-row').length===1&&/confidentialité/.test($('#sg-mine').textContent));
  click($('#sg-mine-sd-ex-conf'));await wait(200);
  ok('teacher: reads and gets the form',!!$('#sg-lecture')&&!!$('#sg-form'));
  $('#sg-nom').value='Marie Leduc';$('#sg-lu').checked=true;submit($('#sg-form'));
  await until(()=>!!doc('signatures/sd-ex-conf__v1__u8'));await wait(300);
  {const s=doc('signatures/sd-ex-conf__v1__u8')||{};ok('teacher: signature created',s.role==='teacher'&&s.ref==='e-mleduc'&&s.trace===''&&s.empreinte===doc('documents-signer/sd-ex-conf').empreinte,JSON.stringify(s).slice(0,200));}
  ok('teacher: signed and reminder gone',/Signé/.test($('#sg-signature').textContent)&&!notifs().some(n=>n.title==='Document à signer'));
}
ok('no errors on the page',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
window.print=p0;
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
