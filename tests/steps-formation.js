(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const navBtn=p=>{if(!$('#nav-'+p)&&$('#nav .nav-back'))click($('#nav .nav-back'));const b=$('#nav-'+p);if(b)return b;const g={personnel:'eleves',formation:'examens'}[p];if(g&&$('#nav-'+g))click($('#nav-'+g));return $('#tab-'+p)||$('#nav-'+p);};
const pick=(sel,v)=>{const x=$(sel);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}));};
const typeIn=(sel,v)=>{const i=$(sel);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));};
const key=(el,k,o)=>el.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{})));
const coll=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
const sub=async()=>{$('#drawer form').requestSubmit();await wait(400);};
const fo=async k=>{if(!$('#fo-'+k)){click(navBtn('formation'));await wait(250);}
  /* enseignant : la section est sous un des trois onglets */
  for(const t of ['examens','formation','suivi']) if(!$('#fo-'+k)&&$('#tab-'+t)){click($('#tab-'+t));await wait(250);}
  click($('#fo-'+k));await wait(250);};
try{
await wait(600);
/* ---------- menu de la formation et tableau de bord ---------- */
click(navBtn('formation'));await wait(300);
ok('formation side menu',$('#nav-formation').classList.contains('nav-back')&&$$('#nav [data-k=fo]').length===16&&$('#fo-dash').getAttribute('aria-current')==='page'&&!!$('#fo-prereq .nav-todo.bad')&&!!$('#fo-certs .nav-todo.bad'),$$('#nav [data-k=fo]').length);
ok('dashboard',$$('#main .xm-tile').length===4&&/11/.test($('#fod-grilles').textContent)&&/Préalables manquants/.test($('#fod-pre').textContent)&&$$('#fod-todo li').length>3&&$$('#fod-last li').length===8);
/* ---------- grilles pratiques ---------- */
await fo('grilles');
ok('grilles list',$$('#main .xm-row.xm-fg').length===11&&/ENPQ/.test($('#main .xm-list').textContent));
click($('#fo-g-new'));await wait(150);
$('#fg-nom').value='Monter une échelle';$('#fg-mod').value='5';$('#fg-pts').value='! Vérifier l’échelle\nMonter en gardant trois points d’appui\n! Se sécuriser en haut';$('#fg-seuil').value='80';$('#fg-temps').value='2';
await sub();
const ng=coll('grilles').find(g=>g.nom==='Monter une échelle');
ok('grille created',!!ng&&ng.points.length===3&&ng.points[0].crit&&!ng.points[1].crit&&ng.points[2].crit&&ng.module===5&&ng.temps===2&&ng.autre===true&&!$('#drawer form')&&$$('#main .xm-row.xm-fg').length===12,JSON.stringify(ng&&ng.points));
/* ---------- évaluer : chronomètre, points critiques, signature, deuxième essai avec un autre évaluateur ---------- */
await fo('eval');
pick('#fo-g','c119');await wait(150);pick('#fo-gr',ng.id);await wait(150);
ok('eval list',$$('.fo-er').length===12&&!!$('#fo-ev-el-119-04')&&$('#fo-grp').disabled);
click($('#fo-ev-el-119-04'));await wait(150);
ok('sheet opens',/Monter une échelle/.test($('#dr-title').textContent)&&$$('.fo-pt').length===3&&$$('.fo-pt.crit').length===2&&/essai 1 sur 2/.test($('#drawer').textContent));
click($('#fo-run'));await wait(1300);click($('#fo-run'));await wait(60);
ok('stopwatch',/^00:0[1-9]$/.test($('#fo-chrono').textContent)&&/Reprendre/.test($('#fo-run').textContent),$('#fo-chrono').textContent);
click($('[data-fo-pt="0"]'));await wait(40);click($('[data-fo-pt="1"]'));await wait(40);
ok('critical point missed',/Point critique manqué/.test($('#fo-score').textContent)&&/2 \/ 3/.test($('#fo-score').textContent));
const ev0=coll('evaluations').length;
await sub();
ok('evaluator must sign',coll('evaluations').length===ev0&&/confirmation de l’évaluateur/.test($('#drawer').textContent));
click($('#fo-sig-ev'));await wait(30);await sub();
const e1=coll('evaluations').filter(v=>v.grille===ng.id&&v.eleve==='el-119-04');
ok('failed attempt saved',e1.length===1&&e1[0].resultat==='echec'&&e1[0].motif==='Point critique manqué'&&e1[0].essai===1&&e1[0].temps>=1&&e1[0].sig.ev&&!e1[0].sig.el&&e1[0].score===67,JSON.stringify(e1[0]&&{r:e1[0].resultat,m:e1[0].motif,s:e1[0].score,t:e1[0].temps}));
ok('student marked to retake',/À reprendre/.test($$('.fo-er')[3].textContent)&&/Reprendre/.test($('#fo-ev-el-119-04').textContent));
click($('#fo-ev-el-119-04'));await wait(150);
ok('second attempt needs another evaluator',/essai 2 sur 2/.test($('#drawer').textContent)&&!!$('#fo-same'));
click($('[data-act=fo-allpts]'));await wait(40);click($('#fo-sig-ev'));await wait(30);await sub();
ok('same evaluator refused',coll('evaluations').filter(v=>v.grille===ng.id).length===1&&/autre évaluateur/.test($('#drawer .form-err').textContent));
const other=[...$('#fo-ens').options].map(o=>o.value).find(v=>v!==e1[0].ens);pick('#fo-ens',other);await wait(60);
ok('other evaluator accepted',!$('#fo-same'));
click($('#fo-sig-el'));await wait(30);await sub();
const e2=coll('evaluations').filter(v=>v.grille===ng.id&&v.eleve==='el-119-04'&&v.essai===2)[0];
ok('second attempt passed',!!e2&&e2.resultat==='reussi'&&e2.score===100&&e2.ens===other&&!!e2.sig.el&&/Réussie/.test($$('.fo-er')[3].textContent));
/* ---------- réussite en groupe ---------- */
click($('[data-act=fo-sel][data-id=el-119-05]'));await wait(80);click($('[data-act=fo-sel][data-id=el-119-06]'));await wait(80);
ok('group selection',!$('#fo-grp').disabled&&/\(2\)/.test($('#fo-grp').textContent));
click($('#fo-grp'));await wait(150);
ok('group drawer',/Réussite en groupe/.test($('#drawer').textContent)&&$$('#drawer .plist li').length===2);
click($('#fo-sig-ev'));await wait(30);$('#drawer form').requestSubmit();await wait(700);
const lot=coll('evaluations').filter(v=>v.grille===ng.id&&v.lot);
ok('group success saved',lot.length===2&&lot.every(v=>v.resultat==='reussi'&&v.score===100&&v.lot===lot[0].lot&&v.coches.every(Boolean))&&$$('.fo-er.done').length===3);
/* ---------- carnets ---------- */
await fo('carnet');
pick('#fo-g','c119');await wait(150);
ok('carnet matrix',$$('#fo-mat tbody tr').length===12&&$$('#fo-mat thead .fo-gh').length===12&&$$('#fo-mat .fo-c.ok').length>30&&$$('.fo-leg li').length===12);
click($('#fo-mat .fo-c.ok .fo-cb'));await wait(150);
ok('carnet cell opens the evaluation',/Évaluation pratique/.test($('#drawer').textContent)&&/Réussie/.test($('#drawer').textContent));
click($('#dr-close'));await wait(60);
/* ---------- préalables ---------- */
await fo('prereq');
ok('prerequisites',$$('#fo-pre-up .plist>li').length>3&&/M8/.test($('#fo-pre-up').textContent)&&/essai d’ajustement du masque|revêtir l’ari/i.test($('#fo-pre-up').textContent));
click($('#fo-pre-8'));await wait(150);
ok('prerequisite drawer',$$('#drawer input[name=pg]:checked').length===3&&$$('#drawer input[name=pc]:checked').length===1);
click($('#drawer input[name=pc]:checked'));await wait(20);await sub();
const pre8=window.__store.get('config/ecole').formation.prereq['8'];
ok('prerequisite saved',!!pre8&&pre8.grilles.length===3&&!pre8.certs.length);
/* ---------- certificats ---------- */
await fo('certs');
pick('#fo-g','c119');await wait(150);
ok('certificates table',$$('#fo-certs-t tbody tr').length===12&&$$('#fo-certs-t .chip.bad').length>=1);
click($$('#fo-certs-t [data-act=fo-certs]').find(b=>/William Deschamps/.test(b.textContent)));await wait(150);
$('#fc-o-ps').value='2026-10-01';$('#fc-e-ps').value='';await sub();
const cw=(window.__store.get('certificats/el-119-05')||{}).items||[];
ok('certificate renewed',(cw.find(x=>x.type==='ps')||{}).expire==='2029-10-01',JSON.stringify(cw));
/* ---------- dossier ENPQ : prêts, frais d’examen, inscription ---------- */
await fo('enpq');
pick('#fo-g','c122');await wait(150);pick('#fo-ef','pret');await wait(150);
const rows=$$('#fo-enpq-t tbody tr');
ok('ENPQ ready list',rows.length>=3&&rows.every(r=>/Prêt/.test(r.textContent)),rows.length);
const ids=$$('#fo-enpq-t [data-act=fo-esel]').slice(0,2).map(i=>i.dataset.id);
for(const id of ids){click($(`#fo-enpq-t [data-act=fo-esel][data-id="${id}"]`));await wait(60);}
const cp0=coll('compta').length;
click($('#fo-enpq-fees'));await wait(800);
const fees=coll('compta').filter(x=>x.type==='chg'&&x.note==='ENPQ');
ok('exam fees added',coll('compta').length===cp0+4&&fees.length===4&&fees.filter(x=>x.ttc===34430).length===2&&fees.filter(x=>x.ttc===46000).length===2);
for(const id of ids){click($(`#fo-enpq-t [data-act=fo-esel][data-id="${id}"]`));await wait(60);}
click($('#fo-enpq-sent'));await wait(800);
ok('marked registered',ids.every(id=>(window.__store.get('dossiers-enpq/'+id)||{}).envoye==='2026-10-09'));
click($('#fo-enpq-csv'));await wait(200);
ok('ENPQ export',$$('.toast').some(t=>/candidats-enpq\.csv/.test(t.textContent)));
/* ---------- relevé de formation ---------- */
await fo('releve');
ok('training record',!!$('#fo-rel')&&/Heures de formation suivies/.test($('#fo-rel').textContent)&&/Évaluations pratiques/.test($('#fo-rel').textContent)&&$$('#fo-rel table').length>=3&&!!$('#fo-print'));
/* ---------- banque de questions ---------- */
await fo('quest');
ok('question bank',$$('#main .xm-row.xm-qb').length===35&&!!$('#qb-hard')&&$$('#qb-hard li').length>=1);
click($('#qb-imp'));await wait(150);
typeIn('#qi-txt','Quelle couleur a un extincteur à eau ? ; Rouge ; Vert ; Bleu ; A\nLigne sans format\nCombien de pompiers dans une équipe de recherche ? ; Un ; Deux ; Trois ; B');await wait(40);
ok('import preview',/2 questions prêtes/.test($('#qi-sum').textContent)&&/lignes ignorées : 2/.test($('#qi-sum').textContent));
$('#drawer form').requestSubmit();await wait(700);
const qs=coll('questions');
const cle=id=>window.__store.get('questions-cles/'+id)||{};
ok('questions imported (answer kept apart)',qs.length===37&&qs.some(q=>/équipe de recherche/.test(q.texte)&&!('bonne' in q)&&cle(q.id).bonne===1&&q.choix.length===3));
click($('#qb-new'));await wait(150);
$('#qq-texte').value='Le monoxyde de carbone est :';$('#qq-c0').value='Inodore et toxique';$('#qq-c1').value='Bleu et sans danger';$('#qq-c2').value='Plus lourd que l’eau';
click($$('#drawer input[name=qq-bonne]')[0]);await sub();
ok('question added (answer kept apart)',coll('questions').some(q=>/monoxyde/.test(q.texte)&&!('bonne' in q)&&cle(q.id).bonne===0&&q.choix.length===3));
/* ---------- examens blancs ---------- */
await fo('blancs');
ok('practice exams',$$('#main .xm-row.xm-qe').length===2&&/Ouvert/.test($('#main .xm-list').textContent)&&/À venir/.test($('#main .xm-list').textContent));
click($('#qb-b-new'));await wait(150);
{const r=(e=>({left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth,height:e.offsetHeight}))($('#drawer')),k=$$('#drawer input[name=qe-m]').map(i=>i.closest('.ck').getBoundingClientRect());
 ok('practice exam: centered window, modules in 2 columns',$('#drawer').classList.contains('sh-center')&&Math.round(r.width)===840&&Math.abs(r.left+r.right-innerWidth)<2&&k[0].top===k[1].top&&k[1].left>k[0].right,Math.round(r.width));}
$('#qe-nom').value='Blanc · premiers soins';click($('#drawer input[name=qe-m][value="11"]'));$('#qe-nb').value='5';await sub();
ok('practice exam created',coll('ex-blancs').length===3&&coll('ex-blancs').some(x=>x.nom==='Blanc · premiers soins'&&x.modules.join()==='11'&&x.nb===5));
/* ---------- l’élève : son espace (27-eleve.js), dans une ombre. L’aperçu de l’administration se regarde seulement ;
   signer, faire un examen blanc ou signaler sa présence, c’est l’élève : compteEleve() relie un moment ce compte à Alexandre ---------- */
const EE=()=>$('#ee')&&$('#ee').shadowRoot, eq=s=>EE()?EE().querySelector(s):null, eqq=s=>EE()?[...EE().querySelectorAll(s)]:[];
const onglet=async k=>{click(eq('[data-vue='+k+']'));await wait(150);};
const carte=t=>eqq('#vue .carte').find(c=>{const h=c.querySelector('h2');return h&&t.test(h.textContent);});
const compteEleve=async on=>{if(on){S.isOwner=false;await col('comptes').doc('u1').set({role:'student',ref:'el-119-01',fiche:{nom:'Alexandre Beaulieu',groupe:'c119'}});}else{await col('comptes').doc('u1').delete();S.isOwner=true;}await wait(300);};
click($('[data-role=student]'));await wait(200);{const x=eq('#ap-eleve');x.value='el-119-01';x.dispatchEvent(new Event('change',{bubbles:true}));}await wait(200);
await onglet('formation');
const uns=coll('evaluations').find(v=>v.eleve==='el-119-01'&&!v.sig.el);
const signBtn=()=>eqq('#vue .avis [data-eval]').find(b=>b.dataset.eval===uns.id);
ok('student formation: to sign',!!eq('#vue .avis')&&!!signBtn()&&!!eq('[data-releve]'));
click(signBtn());await wait(150);click(eq('[data-signer]'));await wait(300);
ok('preview cannot sign',!(window.__store.get('evaluations/'+uns.id).sig||{}).el&&$$('.toast').some(t=>/Aperçu/.test(t.textContent)));
click(eq('[data-fermer]'));await wait(60);
await compteEleve(true);
ok('student account: own space, no preview bar',S.role==='student'&&locked()&&eq('#apercu').hidden);
await onglet('formation');
click(signBtn());await wait(150);click(eq('[data-signer]'));await wait(400);
ok('student signs',!!(window.__store.get('evaluations/'+uns.id).sig.el)&&!eq('[data-signer]')&&!!eq('#signe-ok'));
click(eq('[data-fermer]'));await wait(60);
ok('signed: nothing left to sign',!signBtn());
await onglet('examens');
ok('student practice exams',eqq('#vue .ta.blanc').length>=2&&!!eq('#vue .ta [data-blanc="b-s1"]'),eqq('#vue .ta.blanc').length);
click(eq('#vue .ta [data-blanc="b-s1"]'));await wait(150);click(eq('[data-demarrer]'));await wait(500);
const t1=coll('ex-tentatives').find(t=>t.eleve==='el-119-01'&&t.exam==='b-s1');
const entr=new Set(coll('questions').filter(q=>q.entr).map(q=>q.id));
ok('attempt started (no training questions, start time checked)',!!t1&&t1.q.length>=10&&t1.q.length<=20&&!t1.q.some(id=>entr.has(id))&&typeof t1.debutMs==='number'&&!t1.fin&&new RegExp('Question 1 sur '+t1.q.length).test(eq('#feuille').textContent),t1&&t1.q.length);
click(eq('#feuille input[name=qr][value="0"]'));await wait(200);click(eq('#feuille .q-nav [data-q="1"]'));await wait(100);click(eq('#feuille input[name=qr][value="1"]'));await wait(200);
ok('answers saved',(window.__store.get('ex-tentatives/'+t1.id).r||[]).filter(x=>x!=null).length===2&&eqq('#feuille .points .fait').length===2);
click(eq('[data-remettre=demander]'));await wait(80);
ok('hand in asks first',new RegExp((t1.q.length-2)+' questions sont sans réponse').test(eq('#q-conf').textContent));
click(eq('[data-remettre=oui]'));await wait(400);
const t2=window.__store.get('ex-tentatives/'+t1.id);
ok('attempt handed in',!!t2.fin&&!!eq('#score'));
click(eq('[data-fermer]'));await wait(80);
ok('done exam listed',eqq('#vue .fait-l').some(x=>x.querySelector('[data-blanc="b-s1"]')));
click(eq('#vue [data-entr]'));await wait(150);click(eq('#feuille [data-rep]'));await wait(100);
ok('training feedback',!!eq('#retour-q')&&/réponse/i.test(eq('#retour-q').textContent)&&!!eq('[data-suivante]'));
click(eq('[data-fermer]'));await wait(60);await onglet('formation');
{const c=carte(/^Certificats/);ok('my certificates',!!c&&c.querySelectorAll('.ligne').length===5&&/embarcation de plaisance/.test(c.textContent));}
{const c=carte(/Dossier pour l’ENPQ/);ok('my ENPQ file',!!c&&c.querySelectorAll('.ligne').length>=3);}
await compteEleve(false);await wait(300);
{const t3=window.__store.get('ex-tentatives/'+t1.id);
 ok('staff grades the handed-in attempt',t3.pct!=null&&t3.pct===Math.round(t3.score/t3.total*100)&&!!t3.corr&&t3.corr.b.length===t3.q.length&&t3.corr.b.every(b=>b!=null),JSON.stringify({pct:t3.pct,score:t3.score,total:t3.total}));}
/* ---------- présence par code QR ---------- */
click($('[data-role=admin]'));await wait(200);
click(navBtn('classes'));await wait(200);click($('#cl-c119'));await wait(200);click($('#fi-tab-rattraper'));await wait(150);
click($('[data-act=open-att]'));await wait(150);
click($('#qr-open'));await wait(1500);
const code=($('#qr-code')||{}).textContent||'';
ok('QR code shown',/^[A-Z2-9]{6}$/.test(code)&&!!$('#qr-img')&&/0<\/b> sur 12/.test($('#qr-n').innerHTML),code);
click($('#dr-close'));await wait(80);if($('[data-act=att-discard]')){click($('[data-act=att-discard]'));await wait(60);}
await compteEleve(true);history.replaceState(null,'',location.pathname+location.search+'#pres='+code);render();await wait(500);
ok('student signals presence',coll('presences-qr').some(x=>x.code===code&&x.eleve==='el-119-01')&&!/#pres=/.test(location.hash)&&$$('.toast').some(t=>/Présence signalée/.test(t.textContent)));
await compteEleve(false);
click($('[data-role=admin]'));await wait(200);
click(navBtn('classes'));await wait(200);click($('#cl-c119'));await wait(200);click($('#fi-tab-rattraper'));await wait(150);
click($('[data-act=open-att]'));await wait(300);
ok('teacher sees the scan',!!$('#qr-mark')&&/1<\/b> sur 12/.test($('#qr-n').innerHTML)&&/Alexandre Beaulieu/.test($('#qr-n').textContent));
click($('#qr-mark'));await wait(60);click($('[data-act=att-save]'));await wait(400);
ok('marked present',coll('presences').some(p=>p.statuts&&p.statuts['el-119-01']==='P'&&p.maj&&p.maj.startsWith('2026-10-09')));
click($('#dr-close'));await wait(60);
/* ---------- proposer des enseignants ---------- */
click(navBtn('affectations'));await wait(250);
ok('propose button',!!$('#af-auto'));
click($('#af-auto'));await wait(300);
const nPlan=$$('.af-plan input[data-afp]').length;
ok('proposals',nPlan>0&&$$('.af-plan>li').length>0,nPlan);
const ap0=coll('candidatures').filter(c=>c.statut==='approuve').length;
click($('#af-auto-go'));await wait(1500);
ok('proposals assigned',coll('candidatures').filter(c=>c.statut==='approuve').length===ap0+nPlan,coll('candidatures').filter(c=>c.statut==='approuve').length+' / '+(ap0+nPlan));
/* ---------- recherche Ctrl+K ---------- */
key(document,'k',{ctrlKey:true});await wait(100);
ok('search opens',!!$('#cmdk')&&!$('#cmdk').hidden&&document.activeElement===$('#cmdk-q')&&$$('.ck-it').length>3);
typeIn('#cmdk-q','beaulieu');await wait(60);
ok('search finds the student',/Alexandre Beaulieu/.test(($('.ck-it.on')||{}).textContent||''));
key($('#cmdk-q'),'Enter');await wait(250);
ok('search opens the file',$('#cmdk').hidden&&/Alexandre Beaulieu/.test(($('#fi-name')||{}).textContent||''));
key(document,'k',{ctrlKey:true});await wait(100);typeIn('#cmdk-q','proposer');await wait(60);key($('#cmdk-q'),'Enter');await wait(400);
ok('search runs an action',!!$('.af-plan')||/Enseignants proposés/.test(($('#drawer')||{}).textContent||''));
click($('#dr-close'));await wait(60);
key(document,'k',{ctrlKey:true});await wait(60);key($('#cmdk-q'),'Escape');await wait(60);
ok('search closes',$('#cmdk').hidden);
/* ---------- vues enregistrées ---------- */
click(navBtn('eleves'));await wait(250);
pick('#s-g','c120');await wait(150);
click($('#sv-save'));await wait(100);$('#sv-nom').value='Classe 120';$('[data-form=sv-save]').requestSubmit();await wait(150);
ok('view saved',!!$('#sv-0')&&$('#sv-0').getAttribute('aria-pressed')==='true'&&/Classe 120/.test($('#sv-bar').textContent));
click($('#sv-def'));await wait(150);
ok('base view',$('#s-g').value===''&&$('#sv-def').getAttribute('aria-pressed')==='true');
click($('#sv-0'));await wait(150);
ok('saved view restored',$('#s-g').value==='c120'&&$$('#main tbody tr[data-id]').length===10);
click($('#sv-bar .sv-x'));await wait(150);
ok('view removed',!$('#sv-bar'));
/* ---------- modification sur place ---------- */
pick('#s-g','');await wait(150);
const row=$('#main tbody tr[data-id]'), rid=row.dataset.id;
click(row.querySelector('.ie-btn'));await wait(60);
ok('inline field',!!$('#ie-in')&&!$('#fi-name'));
$('#ie-in').value='450 555 0199';key($('#ie-in'),'Enter');await wait(300);
ok('inline saved',window.__store.get('eleves/'+rid).telephone==='450 555 0199'&&!$('#ie-in')&&/450 555 0199/.test($(`#main tbody tr[data-id="${rid}"]`).textContent));
click($(`#main tbody tr[data-id="${rid}"] .ie-btn`));await wait(60);$('#ie-in').value='000';key($('#ie-in'),'Escape');await wait(200);
ok('inline cancel',window.__store.get('eleves/'+rid).telephone==='450 555 0199'&&!$('#ie-in'),window.__store.get('eleves/'+rid).telephone+' / '+!!$('#ie-in'));
click(navBtn('personnel'));await wait(250);
const sr=$$('#main tbody tr').find(r=>r.querySelector('[data-k=pe-st]')), sid=sr.querySelector('[data-k=pe-st]').dataset.id;
click(sr.querySelector('[data-k=pe-st]'));await wait(60);pick('#ie-in','En congé');await wait(300);
ok('inline status',window.__store.get('enseignants/'+sid).statut==='En congé');
/* ---------- hors ligne ---------- */
window.dispatchEvent(new Event('offline'));await wait(100);
ok('offline notice',$('#sync-bar').getAttribute('role')==='status'&&/Hors ligne/.test($('#sync-bar').textContent),$('#sync-bar').textContent);
click(navBtn('eleves'));await wait(200);
{const r2=$('#main tbody tr[data-id]'), i2=r2.dataset.id;click(r2.querySelector('.ie-btn'));await wait(60);$('#ie-in').value='819 555 0101';key($('#ie-in'),'Enter');await wait(300);
 ok('offline write kept',window.__store.get('eleves/'+i2).telephone==='819 555 0101'&&$$('.toast').some(t=>/envoyé au retour du réseau/.test(t.textContent)));}
/* une écriture qui attend le réseau : le bandeau la compte, puis dit « Tout est envoyé » au retour */
{const realCol=DB.collection;let release=null;const hold=new Promise(r=>{release=r;});
 DB.collection=n=>{const c=realCol(n);return Object.assign({},c,{doc:id=>{const r=c.doc(id);return Object.assign({},r,{update:async x=>{await hold;return r.update(x);},set:async x=>{await hold;return r.set(x);}});}});};
 const r3=$$('#main tbody tr[data-id]')[1];click(r3.querySelector('.ie-btn'));await wait(60);$('#ie-in').value='819 555 0102';key($('#ie-in'),'Enter');await wait(300);
 ok('offline: pending count',/Hors ligne : 1 changement sera envoyé au retour du réseau/.test($('#sync-bar').textContent)&&S.pend===1,$('#sync-bar').textContent);
 DB.collection=realCol;window.dispatchEvent(new Event('online'));release();await wait(200);
 ok('offline: all sent',/Tout est envoyé/.test($('#sync-bar').textContent)&&!S.pend&&window.__store.get('eleves/'+r3.dataset.id).telephone==='819 555 0102',$('#sync-bar').textContent);
 window.__back=$$('.toast').some(t=>/De retour en ligne/.test(t.textContent));await wait(4300);ok('offline: banner fades',$('#sync-bar').textContent==='');}
ok('back online',window.__back);
/* ---------- services incendie ---------- */
await fo('serv');await wait(300);
ok('fire departments',$$('#main .xm-row.xm-sv').length===3&&coll('rapports-service').length===3,coll('rapports-service').length);
const rep=window.__store.get('rapports-service/s-stjerome');
click($('[data-act=svc-edit][data-id=s-stjerome]'));await wait(150);
{const r=(e=>({left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth,height:e.offsetHeight}))($('#drawer'));ok('department: large sheet',$('#drawer').classList.contains('sh-sheet')&&Math.round(r.width)===980&&Math.round(r.top)===24&&Math.round(innerHeight-r.bottom)===24,Math.round(r.width));}
click($('#dr-close'));await wait(60);
ok('report content',!!rep&&rep.eleves.length===coll('eleves').filter(e=>e.service==='s-stjerome').length&&rep.factures.length===1&&rep.factures[0].num==='F-2026-001');
click($('[data-act=svc-view][data-id=s-stjerome]'));await wait(300);
ok('department view',/service incendie/i.test($('#ws-label').textContent)&&$$('#svc-t tbody tr').length===rep.eleves.length&&/F-2026-001/.test($('#svc-fact').textContent)&&$$('#nav button').length===1+$$('#nav-offres').length);
click($('[data-role=admin]'));await wait(200);
click(navBtn('comptes'));await wait(200);click($('#ac-new'));await wait(150);click($('#ac-role-service'));await wait(80);
ok('department account role',[...$('#ac-ref').options].some(o=>/Saint-Jérôme/.test(o.textContent)));
click($('#dr-close'));await wait(60);
/* ---------- la cloche ---------- */
click($('#nf-bell'));await wait(150);
{const r=(e=>({left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth,height:e.offsetHeight}))($('#drawer')),b=$('#nf-bell').getBoundingClientRect();
 ok('bell: bubble under the bell',$('#drawer').classList.contains('sh-pop')&&r.top>=b.bottom&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.right>=b.left,[Math.round(r.top),Math.round(b.bottom)].join(' '));}
ok('bell: certificates and prerequisites',$$('.nf-row').some(r=>/Certificats/.test(r.textContent))&&$$('.nf-row').some(r=>/préalables/.test(r.textContent)));
click($('#dr-close'));await wait(60);
/* ---------- qualifications des instructeurs : pastilles, cloche, modification, signature réservée ---------- */
click($('[data-role=admin]'));await wait(200);
openFiche('personnel','e-sgagnon');await wait(200);click($('#fi-tab-competences'));await wait(150);
ok('qualifs: expired chip',!!$('#ql-panel')&&/Évaluateur ENPQ/.test($('#ql-panel').textContent)&&!!$('#ql-panel .chip.bad')&&/Expirée/.test($('#ql-panel .chip.bad').textContent),$('#ql-panel')&&$('#ql-panel').textContent.slice(0,160));
openFiche('personnel','e-mleduc');await wait(200);click($('#fi-tab-competences'));await wait(150);
ok('qualifs: expires soon chip',!!$('#ql-panel .chip.warn')&&/Expire bientôt/.test($('#ql-panel .chip.warn').textContent)&&/Premiers soins/.test($('#ql-panel').textContent));
ok('qualifs: admin bell',notifs().some(n=>n.title==='Qualifications des instructeurs'&&/expirée/.test(n.text)&&/expire/.test(n.text)),JSON.stringify(notifs().filter(n=>/Qualif/.test(n.title))));
{const r0=S.role,t0=S.teacher;S.role='teacher';S.teacher='e-mleduc';const n=notifs().filter(x=>x.title==='Ma qualification');S.role=r0;S.teacher=t0;
 ok('qualifs: teacher bell',n.length===1&&/Premiers soins/.test(n[0].text)&&n[0].tone==='warn',JSON.stringify(n));}
click($('#ql-edit'));await wait(150);
ok('qualifs: drawer',/Qualifications/.test($('#drawer').textContent)&&$$('#drawer .ql-row').length===3);
click($('[data-act=ql-add]'));await wait(80);
{const i=$$('#drawer .ql-row').length-1;pick('#ql-t-'+i,'4a');$('#ql-n-'+i).value='4A-777';$('#ql-o-'+i).value='2020-01-10';$('#ql-e-'+i).value='2026-01-10';}
await sub();
{const q=window.__store.get('qualifs/e-mleduc');ok('qualifs: saved',!$('#drawer form')&&q.items.length===4&&q.items.some(x=>x.type==='4a'&&x.numero==='4A-777'&&x.echeance==='2026-01-10')&&q.exemple===true,JSON.stringify(q&&q.items.length));}
/* la signature réservée aux évaluateurs ENPQ */
await fo('regl');pick('#fr-qsign','eval-enpq');click($('#fr-save'));await wait(300);
ok('qualifs: sign option saved',foCfg().qualSign==='eval-enpq');
await fo('eval');pick('#fo-g','c119');await wait(150);
const grP=foG().find(g=>foState('el-119-01',g).k!=='ok');pick('#fo-gr',grP.id);await wait(150);
click($('#fo-ev-el-119-01'));await wait(150);
pick('#fo-ens','e-sgagnon');await wait(80);
ok('qualifs: sign blocked',!!$('#fo-qual')&&/Sophie Gagnon/.test($('#fo-qual').textContent)&&/expirée/.test($('#fo-qual').textContent)&&$('#fo-save').disabled&&$('#fo-sig-ev').disabled,$('#fo-qual')&&$('#fo-qual').textContent);
pick('#fo-ens','e-proy');await wait(80);
ok('qualifs: qualified evaluator',!$('#fo-qual')&&!$('#fo-save').disabled);
/* ---------- photos : réduites sous 200 Ko, gardées à part, visibles par l’élève ---------- */
{const c=document.createElement('canvas');c.width=3000;c.height=2000;const x=c.getContext('2d'),im=x.createImageData(3000,2000);for(let i=0;i<im.data.length;i++)im.data[i]=(i%4===3)?255:(Math.random()*255)|0;x.putImageData(im,0,0);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.95)), big=blob.size;
 const dt=new DataTransfer();dt.items.add(new File([blob],'manoeuvre.jpg',{type:'image/jpeg'}));const inp=$('#ep-file');inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));
 for(let i=0;i<40&&!(S.dr.photos||[]).length;i++)await wait(250);
 const p=(S.dr.photos||[])[0];
 ok('photo: reduced under 200 KB',!!p&&big>200*1024&&epBytes(p)<200*1024&&/^data:image\/jpeg/.test(p)&&$$('#drawer .ep-th').length===1,[big,p&&epBytes(p)].join(' → '));}
click($('.ep-open'));await wait(80);
ok('photo: enlarged',$('#ep-dlg').open&&!!$('#ep-dlg img[alt]')&&/Photo 1 sur 1/.test($('#ep-dlg h2').textContent)&&document.activeElement===$('#ep-dlg [data-ep-close]'));
key($('#ep-dlg'),'Escape');await wait(60);
ok('photo: closed with Escape',!$('#ep-dlg').open&&!!$('#drawer form'));
click($('[data-act=fo-allpts]'));await wait(40);click($('#fo-sig-ev'));await wait(30);await sub();
{const ev=coll('evaluations').filter(v=>v.eleve==='el-119-01'&&v.grille===grP.id).pop(), ph=coll('eval-photos').filter(x=>ev&&x.eval===ev.id);
 ok('photo: saved apart from the evaluation',!!ev&&ph.length===1&&ph[0].eleve==='el-119-01'&&ph[0].groupe==='c119'&&!!ph[0].par&&!('data' in ev)&&!JSON.stringify(ev).includes('data:image'),ph.length);
 click($('[data-role=student]'));await wait(300);{const x=eq('#ap-eleve');if(x){x.value='el-119-01';x.dispatchEvent(new Event('change',{bubbles:true}));}else{S.student='el-119-01';S.group='c119';render();}}await wait(300);
 await onglet('formation');await wait(200);
 const b=eqq('#vue [data-eval]').find(y=>y.dataset.eval===ev.id);click(b);await wait(150);
 ok('photo: seen by the student',eqq('#feuille .vign').length===1&&/^data:image\/jpeg/.test(eq('#feuille .vign img').getAttribute('src')));
 click(eq('#feuille .vign'));await wait(100);
 ok('photo: student enlarges it',!!eq('#feuille .photo-grande[alt]')&&/Photo 1 sur 1/.test(eq('#f-titre').textContent));
 click(eq('#feuille [data-fermer]'));await wait(60);
 {const D=eeDonnees();ok('photo: example photos',D.photos.filter(p=>p.eval==='v-0422').length===2,D.photos.length);}
 /* ---------- condition physique dans l’espace de l’élève ---------- */
 ok('physique: student card',!!eq('#ee-phys')&&/Test navette/.test(eq('#ee-phys').textContent)&&!!eq('#ee-phys svg.ph-spark[role=img] title')&&!!eq('#ee-phys details table'),eq('#ee-phys')&&eq('#ee-phys').textContent.slice(0,120));}
click(eq('[data-role=admin]')||$('[data-role=admin]'));await wait(200);
await fo('regl');pick('#fr-qsign','');click($('#fr-save'));await wait(300);
/* ---------- élèves à suivre ---------- */
await fo('suivi');await wait(300);
{const L=suList(), r=L.find(x=>x.e.id==='el-119-04');
 ok('at risk: list with reasons',$$('#su-page .su-row').length===L.length&&L.length>0&&L.every(x=>x.score>=SU_MIN&&x.score===x.R.reduce((n,y)=>n+y.pts,0))&&$$('#su-page .su-why .chip').length>=L.length&&/Comment le score/.test($('#su-page').textContent),L.length);
 ok('at risk: each reason shown',$$('#su-page .su-row').every(r=>r.querySelectorAll('.su-why .chip').length>0&&/\+\d/.test(r.querySelector('.su-why').textContent)));
 pick('#su-g','c120');await wait(150);
 ok('at risk: class filter',$$('#su-page .su-row').length===suList('c120').length&&$$('#su-page .su-row .su-nm small').every(s=>/120/.test(s.textContent)));
 const row=$$('#su-page .su-open')[0];if(row){const id=row.dataset.id;click(row);await wait(900);
  ok('at risk: row opens the file',S.page==='eleves'&&S.pg.fiche===id&&!!$('#fi-name'));
  click($('#fi-tab-suivi'));await wait(100);ok('at risk: file shows the reasons',!!$('#su-fiche .su-why .chip'));}
 click(navBtn('accueil'));await wait(250);
 ok('at risk: home card',!!$('#hm-suivi')&&($$('#hm-suivi .su-row').length===Math.min(5,suList().length)));
 ok('at risk: grouped in À faire',notifs().filter(n=>n.title==='Élèves à suivre').length===(suList().length?1:0));}
/* ---------- condition physique : saisie de la classe, protection avant de fermer, fiche et courbe ---------- */
await fo('physique');await wait(200);pick('#fo-g','c119');await wait(150);
ok('physique: class table',!!$('#ph-mat')&&$$('#ph-mat tbody tr').length===12&&$$('#ph-mat thead th').length===phEps().length+1&&/Test navette/.test($('.fo-leg').textContent));
pick('#ph-ep','navette');$('#ph-date').value='2026-10-09';$('#ph-date').dispatchEvent(new Event('change',{bubbles:true}));click($('#ph-open'));await wait(150);
ok('physique: entry grid',/Test navette/.test($('#dr-title').textContent)&&$$('#drawer .ph-n').length===12&&/7 paliers/.test($('#drawer').textContent));
typeIn('#phv-el-119-01','8.5');typeIn('#phv-el-119-02','6');
click($('#dr-close'));await wait(100);
ok('physique: ask before closing',!!$('#dr-save-close')&&/ne sont pas enregistrés/.test($('#drawer').textContent));
click($('#dr-save-close'));await wait(400);
{const a=window.__store.get('condition/el-119-01__navette__2026-10-09'), b=window.__store.get('condition/el-119-02__navette__2026-10-09');
 ok('physique: saved and closed',!$('#drawer form')&&!!a&&a.valeur===8.5&&a.groupe==='c119'&&a.epreuve==='navette'&&!!a.par&&!!b&&b.valeur===6,JSON.stringify(a));}
pick('#ph-ep','hauteur');click($('#ph-open'));await wait(150);
click($('#ph-el-119-03-0'));await wait(60);
ok('physique: pass or fail buttons',$('#ph-el-119-03-0').getAttribute('aria-pressed')==='true');
await sub();
ok('physique: fail saved',(window.__store.get('condition/el-119-03__hauteur__2026-10-09')||{}).valeur===0);
openFiche('eleves','el-119-01');await wait(200);click($('#fi-tab-physique'));await wait(150);
{const it=$('#ph-it-navette');
 ok('physique: file shows last result and gap',!!it&&/8,5 paliers/.test(it.textContent)&&/1,5 paliers au-dessus du seuil/.test(it.textContent)&&!!it.querySelector('.chip.ok'),it&&it.textContent.replace(/\s+/g,' ').slice(0,200));
 ok('physique: accessible curve',!!it.querySelector('svg.ph-spark[role=img][aria-labelledby]')&&it.querySelectorAll('svg circle').length===3&&/8,5 paliers/.test(it.querySelector('svg title').textContent)&&it.querySelectorAll('details table tbody tr').length===3);}
openFiche('eleves','el-119-02');await wait(200);click($('#fi-tab-physique'));await wait(150);
ok('physique: under the threshold',!!$('#ph-it-navette .chip.bad')&&/sous le seuil/.test($('#ph-it-navette').textContent));
/* ---------- tout se crée dans le site : listes (administration), grilles et épreuves (enseignant) ---------- */
closeDrawer(true);
{const C=()=>window.__store.get('config/ecole'), lieu0=lsNom(SST_LIEUX,'gym');
 goPage('params');S.pg.ps='listes';render();await wait(200);
 ok('lists: one card per list',$$('[data-ls]').length===LISTES.length&&/Gymnase/.test($('#ls-lieux').value));
 $('#ls-lieux').value='Caserne-école\nPiscine municipale <b>\n\npiscine municipale <b>';$('#ls-motifs').value='Maladie\nRendez-vous à la SAAQ\nAutre raison';$('#ls-corps').value='Tête\nOreille';
 click($('#ps-save'));await wait(500);
 const L=C().listes;
 ok('lists: saved, keys kept, duplicates dropped',L.lieux.length===2&&L.lieux[0].k==='caserne'&&L.motifs[0].k==='maladie'&&L.motifs[2].k==='autre'&&L.corps.join()==='Tête,Oreille'&&!L.stage,JSON.stringify(L).slice(0,300));
 ok('lists: used by the forms',SST_LIEUX.length===2&&AB_MOTIF[L.motifs[1].k]==='Rendez-vous à la SAAQ'&&/Piscine municipale &lt;b&gt;/.test(sstOpts(SST_LIEUX,'caserne')));
 ok('lists: a removed choice keeps its name',lieu0==='Gymnase'&&sstLbl(SST_LIEUX,'gym')==='Gymnase'&&/Gymnase/.test(sstOpts(SST_LIEUX,'gym'))&&!/Gymnase/.test(sstOpts(SST_LIEUX,'caserne')));
 $('#ls-stage').value='  ';click($('#ps-save'));await wait(300);
 ok('lists: an empty list is refused',!C().listes.stage&&ST_CRIT.length===5);
 S.pg.x=1;render();await wait(100);click($('#ls-reset-lieux'));await wait(500);
 ok('lists: back to the original',!C().listes.lieux&&SST_LIEUX.length===9&&AB_MOTIFS.length===3&&lsNom(SST_LIEUX,'piscine-municipale-b')==='Piscine municipale <b>',JSON.stringify(C().listes));}
{const C=()=>window.__store.get('config/ecole').listes, pose=async o=>{goPage('params');S.pg.ps='listes';render();await wait(150);for(const k in o) $('#ls-'+k).value=o[k];click($('#ps-save'));await wait(500);};
 await pose({activites:'Conférence\nCompétition <b>'});
 const k1=(C().activites[0]||{}).k, cp=ACT_PLUS.length;
 ok('session types: added before the last one',cp===2&&k1==='conference'&&ACTIVITES.some(x=>x.k===k1)&&ACTIVITES[ACTIVITES.length-1].k==='activite'&&COURS_TYPES.includes(k1)&&COURS_TYPES.length===COURS_BASE.length+2,JSON.stringify(C().activites));
 ok('session types: label, colour, type found again',withAct(['Sport','Théorie'],k1).join()==='Conférence,Sport'&&actOf(['Conférence','Sport'])===k1&&cardKind(['Conférence']).kind==='Conférence'&&/^k\d$/.test(TAGTONE['Conférence'])&&actOf(['Théorie'])==='theorie'&&actOf(['Sport'])==='activite');
 ok('session types: names are escaped',/Compétition &lt;b&gt;/.test(actSelect('x','theorie','')));
 await pose({activites:'Théorie'});
 ok('session types: a built-in name is refused',ACT_PLUS.length===2&&C().activites.length===2);
 await pose({activites:''});
 ok('session types: can be emptied, old sessions keep theirs',!ACT_PLUS.length&&!C().activites&&actOf(['Conférence'])===k1&&actLabel(k1)==='Conférence'&&withAct(['Conférence'],k1).join()==='Conférence'&&withAct(['Conférence'],'theorie').join()==='Théorie'&&/Conférence/.test(actSelect('x',k1,''))&&!/Conférence/.test(actSelect('x','theorie',''))&&COURS_TYPES.length===COURS_BASE.length);
 await pose({postes:'Pompier à temps plein\nPompier forestier\nAutre poste',appreciations:'Excellent\nCorrect'});
 const kf=(C().postes.find(x=>x.l==='Pompier forestier')||{}).k;
 ok('jobs: list changed, removed choices keep their name',DP_POSTE[kf]==='Pompier forestier'&&DP_POSTE.appel==='Pompier sur appel'&&ST_APPR.join()==='Excellent,Correct',JSON.stringify(C().postes));
 await pose({postes:DP_POSTES.map(x=>x[1]).filter(x=>x!==DP_POSTE.autre).join('\n')});
 ok('jobs: the required choice cannot be removed',DP_POSTES.some(x=>x[0]==='autre'));}
{const sub2=async()=>{$('#drawer form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await wait(500);};
 setRole('teacher');await wait(200);S.teacher='e-mleduc';goPage('formation');S.pg.fo='grilles';render();await wait(200);
 ok('teacher: can create a grid',!!$('#fo-g-new'));
 click($('#fo-g-new'));await wait(200);
 ok('teacher: ENPQ and delete stay with the administration',!!$('#fg-nom')&&!$('#fg-enpq')&&!$('#fg-del'));
 $('#fg-nom').value='Grille du prof';$('#fg-pts').value='! Étape un\nÉtape deux';await sub2();
 const g=()=>coll('grilles').find(x=>/^Grille du prof/.test(x.nom));
 ok('teacher: grid saved with its author',!!g()&&g().ens==='e-mleduc'&&g().enpq===false&&!S.dr,JSON.stringify(g()));
 openDrawer({kind:'fo',mode:'grille',id:g().id});await wait(200);
 ok('teacher: own grid opens as a sheet',!!$('.fo-etapes')&&!!$('#fo-g-edit'));
 click($('#fo-g-edit'));await wait(200);$('#fg-nom').value='Grille du prof 2';await sub2();
 ok('teacher: own grid edited',g().nom==='Grille du prof 2'&&g().ens==='e-mleduc');
 openDrawer({kind:'fo',mode:'grille',id:coll('grilles').find(x=>x.ens!=='e-mleduc').id});await wait(200);
 ok('teacher: other grids are read only',!!$('.fo-etapes')&&!$('#fo-g-edit')&&!$('#fg-nom'));closeDrawer(true);
 S.pg.fo='physique';render();await wait(200);const n0=phEps().length, p0=JSON.stringify(phEps());
 click($('#ph-new'));await wait(200);$('#phn-nom').value=phEps()[0].nom;await sub2();
 ok('teacher: a duplicate test is refused',!!$('#drawer .form-err')&&phEps().length===n0);
 $('#phn-nom').value='Corde ; à sauter';$('#phn-mes').value='autre';$('#phn-mes').dispatchEvent(new Event('change',{bubbles:true}));await wait(200);
 $('#phn-unite').value='sauts';$('#phn-seuil').value='40,5';await sub2();
 const p=phEps()[n0];
 ok('teacher: test added, the others unchanged',phEps().length===n0+1&&p.nom==='Corde à sauter'&&p.unite==='sauts'&&p.seuil===40.5&&JSON.stringify(phEps().slice(0,n0))===p0&&$('#ph-ep').value===p.id,JSON.stringify(p));
 const c=window.__store.get('config/ecole');window.__store.set('config/ecole',c);S.data.config=Object.assign({},S.data.config,{perms:Object.assign({},S.data.config.perms,{grilles:false})});S.pg.fo='grilles';render();await wait(200);
 ok('teacher: creation can be turned off',!$('#fo-g-new')&&!foPeutCreer());
 S.data.config.perms.grilles=true;setRole('admin');await wait(200);}
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
