/* Diplômés et emploi, offres d’emploi (22-emploi.js), sondages anonymes (22-sondages.js) :
   administration, élève (son espace), service incendie, enseignante */
(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const st=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
const doc=p=>window.__store.get(p);
const setVal=(el,v)=>{if(!el)throw new Error('missing field');el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
const submit=f=>{if(!f)throw new Error('missing form');f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));};
const txt=el=>(el&&el.textContent||'').replace(/\s+/g,' ');
/* les exports : on garde le fichier préparé */
let fichier=null;window.saveFile=async(name,data)=>{fichier={name,blob:data,text:typeof data==='string'?data:''};return true;};const lireFichier=async()=>{if(fichier&&fichier.blob&&fichier.blob.text)fichier.text=await fichier.blob.text();};
try{
await wait(900);
const U=window.__USER;
if(!U){
  /* ---------- administration : Diplômés et emploi ---------- */
  ok('menu: Diplômés et emploi, Sondages',!!$('#nav-diplomes')&&!!$('#nav-sondages'));
  goPage('diplomes');await wait(300);
  ok('page: title and tabs',/Diplômés et emploi/.test(txt($('#heading')))&&/Offres d’emploi/.test(txt($('#heading'))),txt($('#heading')).slice(0,200));
  ok('page: graduates listed',$$('#dp-list .xm-row').length===11,$$('#dp-list .xm-row').length);
  {const rows=$$('#dp-coh-t tbody tr').map(txt);
   ok('cohort table: 3, 6, 12 months',rows.length===2&&/Classe 117 · 2025–2026/.test(rows[0])&&/50 %/.test(rows[0])&&(rows[0].match(/—/g)||[]).length===2&&/Classe 113 · 2024–2025/.test(rows[1])&&/20 %[\s\S]*60 %[\s\S]*80 %/.test(rows[1]),rows.join(' | '));}
  ok('tiles: hired and to follow up',/Embauchés\s*8/.test(txt($('#main .xm-tiles')))&&/À relancer\s*3/.test(txt($('#main .xm-tiles'))),txt($('#main .xm-tiles')));
  ok('by employer and by job',/Ville de Saint-Jérôme, service de sécurité incendie\s*2/.test(txt($('#dp-emp')))&&/Pompier à temps partiel\s*3/.test(txt($('#dp-poste'))),txt($('#dp-emp')));
  setVal($('#dp-coh'),'Classe 113 · 2024–2025');await wait(200);
  ok('cohort filter',$$('#dp-list .xm-row').length===5&&$$('#dp-coh-t tbody tr').length===1);
  setVal($('#dp-coh'),'');await wait(200);
  /* le chiffre public : désactivé par défaut, puis publié */
  ok('public figure off by default',!(doc('config/ecole').placement||{}).publier&&!(doc('config/public')||{}).placement&&/Rien n’est publié/.test(txt($('#dp-pub'))));
  ok('public figure preview (6 months)',/60 %/.test(txt($('#dp-pub-apercu')))&&/5 diplômés/.test(txt($('#dp-pub-apercu')))&&/2024–2025/.test(txt($('#dp-pub-apercu'))),txt($('#dp-pub-apercu')));
  setVal($('#dp-pub-m'),'12');await wait(200);
  ok('public figure preview (12 months)',/80 %/.test(txt($('#dp-pub-apercu'))),txt($('#dp-pub-apercu')));
  click($('#dp-pub-on'));await wait(700);
  {const p=doc('config/ecole').placement||{}, q=(doc('config/public')||{}).placement||{};
   ok('published: config and public copy',p.publier===true&&p.taux===80&&p.mois===12&&q.taux===80&&q.n===5&&q.mois===12&&!('maj' in q),JSON.stringify(p)+' / '+JSON.stringify(q));}
  click($('#dp-pub-off'));await wait(700);
  ok('withdrawn from the sign-in page',doc('config/ecole').placement.publier===false&&!(doc('config/public')||{}).placement,JSON.stringify(doc('config/public')||{}).slice(0,120));
  /* les finissants d’une classe */
  click($('#dp-fin'));await wait(200);
  setVal($('#dpf-g'),'c120');submit($('#drawer form'));await wait(700);
  {const L=st('diplomes').filter(x=>x.groupe==='c120');
   ok('finishers added (in search)',L.length===10&&L.every(x=>x.statut==='recherche'&&x.classe==='Classe 120'&&x.annee==='2026–2027'&&x.fin==='2027-06-15'),L.length);}
  /* une mise à jour : l’embauche demande la date et l’employeur */
  click($('[data-dp=open][data-id="el-117-04"]'));await wait(200);
  click($('#dp-st-embauche'));submit($('#drawer form'));await wait(200);
  ok('hire needs a date',/date d’embauche/.test(txt($('#drawer .form-err'))));
  setVal($('#dp-emb'),'2026-10-05');setVal($('#dp-emp'),'s-mirabel');setVal($('#dp-poste'),'appel');setVal($('#dp-src'),'offre');
  submit($('#drawer form'));await wait(500);
  {const x=doc('diplomes/el-117-04');ok('graduate updated',x.statut==='embauche'&&x.employeur==='s-mirabel'&&x.embauche==='2026-10-05'&&x.poste==='appel'&&x.source==='offre'&&x.region==='Lanaudière'&&!$('#drawer form'),JSON.stringify(x).slice(0,200));}
  fichier=null;click($('#dp-csv'));for(let i=0;i<40&&!fichier;i++)await wait(150);await lireFichier();
  ok('CSV export',!!fichier&&/diplomes-emploi-/.test(fichier.name)&&/Audrey Lemieux;Classe 117;2025–2026;2026-06-12;Embauché;Municipalité de Mirabel;Pompier sur appel;2026-10-05/.test(fichier.text)&&/Placement à 6 mois/.test(fichier.text),fichier&&fichier.text.slice(0,300));

  /* ---------- offres d’emploi ---------- */
  goPage('offres');await wait(300);
  ok('offers: both examples',$$('#of-list .of-card').length===2&&/Saint-Jérôme/.test(txt($('#of-of-ex-1')))&&/Blainville/.test(txt($('#of-of-ex-2'))));
  click($('#of-new'));await wait(200);
  setVal($('#of-ti'),'Préventionniste');setVal($('#of-lim'),'2026-09-01');submit($('#drawer form'));await wait(200);
  ok('offer: past deadline refused',/déjà passée/.test(txt($('#drawer .form-err'))));
  setVal($('#of-lim'),'2026-12-01');setVal($('#of-svc'),'s-moulins');setVal($('#of-poste'),'prev');setVal($('#of-desc'),'Inspection et sensibilisation.');setVal($('#of-post'),'CV à rh@moulins.example');
  submit($('#drawer form'));await wait(500);
  {const o=st('offres').find(x=>x.titre==='Préventionniste');ok('offer published by the school',!!o&&o.service==='s-moulins'&&o.serviceNom==='Régie incendie des Moulins'&&o.role==='admin'&&o.limite==='2026-12-01'&&$$('#of-list .of-card').length===3,JSON.stringify(o).slice(0,200));}
  window.__store.set('offres/of-vieille',{titre:'Ancienne offre',service:'',serviceNom:'Ville X',lieu:'',poste:'plein',limite:'2026-09-30',description:'',postuler:'',role:'admin',cree:'2026-09-01T12:00:00.000Z'});
  S.data.offres=S.data.offres.concat([Object.assign({id:'of-vieille'},doc('offres/of-vieille'))]);render();await wait(200);
  ok('expired offer hidden from the active list',$$('#of-list > .of-card').length===3&&!!$('#of-old')&&/Ancienne offre/.test(txt($('#of-old'))));

  /* ---------- sondages ---------- */
  goPage('sondages');await wait(400);
  ok('surveys: example listed',$$('#so-list .xm-row').length===1&&/6 \/ 12/.test(txt($('#so-list'))),txt($('#so-list')));
  click($('[data-so=open][data-id="so-ex-1"]'));await wait(250);
  ok('results: averages, distribution, comments, rate',/6 réponses sur 12 élèves/.test(txt($('#so-taux')))&&/50 %/.test(txt($('#so-taux')))&&/4,3 \/ 5/.test(txt($('#so-resultats')))&&$$('#so-resultats .so-comm li').length===3&&/Correct\s*4/.test(txt($('#so-resultats [data-q=q4]'))),txt($('#so-resultats')).slice(0,300));
  ok('no answer is shown with an identity',!/Beaulieu|Bergeron|el-119/.test(txt($('#so-resultats'))));
  fichier=null;click($('#so-csv'));for(let i=0;i<40&&!fichier;i++)await wait(150);await lireFichier();
  ok('survey CSV export',!!fichier&&/Taux de réponse;50 %/.test(fichier.text)&&/Les objectifs du module étaient clairs\.;Échelle de 1 à 5;6;4,3/.test(fichier.text),fichier&&fichier.text.slice(0,300));
  ok('teacher summary already published (unchanged)',doc('sondages-resultats/so-ex-1').maj==='2026-09-28T20:05:00.000Z',doc('sondages-resultats/so-ex-1').maj);
  /* un nouveau sondage : modèle, questions, seuil */
  click($('#so-back'));await wait(150);click($('#so-new'));await wait(250);
  ok('form: module template',$$('#so-qed .so-qe').length===5);
  setVal($('#so-mod'),'instructeur');await wait(150);
  ok('form: instructor template',$$('#so-qed .so-qe').length===5&&/explique clairement/.test($('#so-qx-0').value));
  setVal($('#so-ti'),'Instructeur · M9');setVal($('#so-g'),'c120');setVal($('#so-m'),'9');setVal($('#so-ens'),'e-proy');
  click($('#so-q-add'));await wait(150);setVal($('#so-qt-5'),'choix');await wait(150);setVal($('#so-qx-5'),'Le niveau');setVal($('#so-qc-5'),'Facile');
  submit($('#drawer form'));await wait(200);
  ok('form: choice needs two options',/au moins deux choix/.test(txt($('#drawer .form-err'))));
  setVal($('#so-qc-5'),'Facile, Moyen, Difficile');submit($('#drawer form'));await wait(500);
  const ns=st('sondages').find(x=>x.titre==='Instructeur · M9');
  ok('survey created as draft',!!ns&&ns.statut==='brouillon'&&ns.questions.length===6&&ns.questions[5].choix.length===3&&ns.ens==='e-proy'&&ns.ensNom==='Philippe Roy'&&ns.seuil===5&&ns.mod===9,JSON.stringify(ns).slice(0,250));
  click($('#so-ouvrir'));await wait(500);
  ok('survey opened with class size',doc('sondages/'+ns.id).statut==='ouvert'&&doc('sondages/'+ns.id).inscrits===10);
  ok('results hidden under the threshold',/au moins 5 réponses/.test(txt($('#so-masque'))));
  click($('#so-fermer'));await wait(400);
  ok('survey closed',doc('sondages/'+ns.id).statut==='ferme');
  click($('#so-del'));await wait(150);click($('#so-del-yes'));await wait(600);
  ok('survey deleted',!doc('sondages/'+ns.id));
  ok('anonymity notice',!!$('#so-anon')&&/Limites/.test(txt($('#so-anon'))));
  /* l’historique n’inscrit rien des réponses ni des « a répondu » */
  ok('history: answers are private',JR_PRIVE.has('sondages-reponses')&&JR_PRIVE.has('sondages-repondu'));
  ok('backup lists the collections (not « a répondu »)',SG_COLS.some(c=>c[0]==='diplomes')&&SG_COLS.some(c=>c[0]==='sondages-reponses')&&!SG_COLS.some(c=>c[0]==='sondages-repondu'));
  ok('public copy has no figure unless published',!('placement' in pubFrom(Object.assign({},cfg(),{placement:{publier:false,taux:50}})))&&pubFrom(Object.assign({},cfg(),{placement:{publier:true,taux:50,n:4,mois:6}})).placement.taux===50);
}else if(U.id==='u9'){
  /* ---------- l’élève : son emploi, les offres, le sondage ---------- */
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null, qa=s=>E()?[...E().querySelectorAll(s)]:[];
  ok('student: own reads only',(window.__subs||[]).includes('sondages?groupe==c119&statut==ouvert')&&(window.__subs||[]).includes('sondages-repondu?eleve==el-119-01')&&!(window.__subs||[]).includes('sondages-reponses')&&!(window.__subs||[]).includes('diplomes'),(window.__subs||[]).filter(x=>/sond|dipl|offre/.test(x)).join(','));
  ok('student: job card',!!q('#ee-emploi')&&/En recherche/.test(txt(q('#ee-emploi'))));
  ok('student: offers card',!!q('#ee-offres')&&qa('#ee-offres [data-x=dp-offre]').length===2,txt(q('#ee-offres')));
  click(q('#ee-offres [data-x=dp-offre][data-xv="of-ex-1"]'));await wait(200);
  ok('student: offer details',/recrutement@sji\.example/.test(txt(q('#dp-offre-post'))));
  click(q('#feuille [data-fermer]'));await wait(150);
  ok('student: only own class surveys',!!q('#ee-sondages')&&qa('#ee-sondages li').length===1&&/Instructeur · M8/.test(txt(q('#ee-sondages')))&&/À remplir/.test(txt(q('#ee-sondages'))));
  /* mettre à jour son statut */
  click(q('#ee-emploi-maj'));await wait(200);
  click(q('#feuille input[name=dp-st][value=embauche]'));submit(q('#f-dp'));await wait(200);
  ok('student: hire needs a date',/date d’embauche/.test(txt(q('#dp-err'))));
  click(q('#feuille input[name=dp-st][value=embauche]'));
  q('#dpe-emb').value='2026-10-05';q('#dpe-emp').value='s-stjerome';q('#dpe-poste').value='partiel';q('#dpe-reg').value='Laurentides';q('#dpe-src').value='stage';
  submit(q('#f-dp'));await wait(500);
  {const x=doc('diplomes/el-119-01'), allowed=['eleve','nom','groupe','classe','annee','fin','statut','employeur','employeurNom','poste','embauche','region','source','note','maj','par'];
   ok('student: status saved (allowed fields, by the student)',x.statut==='embauche'&&x.employeur==='s-stjerome'&&x.embauche==='2026-10-05'&&x.poste==='partiel'&&x.par==='eleve'&&x.classe==='Classe 119'&&Object.keys(x).every(k=>allowed.includes(k)),JSON.stringify(x));}
  await wait(200);
  ok('student: card follows',/Ville de Saint-Jérôme/.test(txt(q('#ee-emploi'))));
  /* répondre au sondage */
  click(q('#ee-sondages [data-x=so-ouvrir]'));await wait(200);
  submit(q('#f-so'));await wait(200);
  ok('student: choices required',/Répondez/.test(txt(q('#so-err'))));
  click(q('#feuille input[name=so-q1][value="4"]'));click(q('#feuille input[name="so-q2"][value="Correct"]'));q('#so-q3').value='Très bon cours.';q('#so-q3').dispatchEvent(new Event('input',{bubbles:true}));
  submit(q('#f-so'));await wait(600);
  {const A=st('sondages-reponses').filter(x=>x.sondage==='so-t1'), D=doc('sondages-repondu/so-t1_el-119-01');
   ok('student: answer stored without identity',A.length===1&&Object.keys(A[0]).sort().join(',')==='id,jour,r,sondage'&&A[0].jour==='2026-10-09'&&A[0].r.q1===4&&A[0].r.q2==='Correct'&&A[0].r.q3==='Très bon cours.'&&!/el-119|Beaulieu/.test(JSON.stringify(A[0]))&&!/so-t1|el-/.test(A[0].id)&&A[0].id.length>=20,JSON.stringify(A));
   ok('student: « answered » stored without content',!!D&&Object.keys(D).sort().join(',')==='eleve,jour,sondage'&&D.eleve==='el-119-01',JSON.stringify(D));}
  ok('student: thanks shown',!!q('#so-envoye'));
  click(q('#feuille [data-fermer]'));await wait(300);
  ok('student: survey marked answered, no second answer',/Répondu/.test(txt(q('#ee-sondages')))&&!q('#ee-sondages [data-x=so-ouvrir]'));
  {const J=JSON.stringify([...window.__store.entries()].filter(([k])=>k.startsWith('journal/')));
   ok('history: nothing about the answer',!/sondages-reponses|sondages-repondu|so-t1/.test(J),J.slice(0,200));}
}else if(U.id==='u7'){
  /* ---------- le service incendie : ses offres seulement ---------- */
  ok('service: offers in the menu',!!$('#nav-offres'));
  goPage('offres');await wait(300);
  ok('service: only its offers',$$('#of-list .of-card').length===1&&!!$('#of-of-ex-1')&&!$('#of-of-ex-2'));
  ok('service: no access to graduates or surveys',!(window.__subs||[]).some(x=>/^diplomes|^sondages/.test(x)),(window.__subs||[]).join(','));
  click($('#of-new'));await wait(200);
  ok('service: no employer choice (its own)',!$('#of-svc'));
  setVal($('#of-ti'),'Pompier à temps plein');setVal($('#of-lim'),'2026-12-15');setVal($('#of-poste'),'plein');submit($('#drawer form'));await wait(500);
  {const o=st('offres').find(x=>x.titre==='Pompier à temps plein'), allowed=['titre','service','serviceNom','lieu','poste','limite','description','postuler','par','role','cree','maj'];
   ok('service: offer saved with its reference',!!o&&o.service==='s-stjerome'&&o.role==='service'&&Object.keys(o).every(k=>k==='id'||allowed.includes(k)),JSON.stringify(o));}
  click($('#of-of-ex-1 [data-of=edit]'));await wait(200);setVal($('#of-lieu'),'Saint-Jérôme, caserne 3');submit($('#drawer form'));await wait(500);
  ok('service: edits its own offer',doc('offres/of-ex-1').lieu==='Saint-Jérôme, caserne 3'&&doc('offres/of-ex-1').service==='s-stjerome');
}else{
  /* ---------- l’enseignante : le résumé partagé de son sondage ---------- */
  click($('#nav-signatures'));await wait(200);
  ok('teacher: Sondages is a tab of Documents et sondages',!!$('#tab-sondages')&&!$('#nav-sondages'));
  click($('#tab-sondages'));await wait(300);
  ok('teacher: shared summary only',!!$('#so-r-so-ex-1')&&/4,3 \/ 5/.test(txt($('#so-r-so-ex-1')))&&$$('#so-r-so-ex-1 .so-comm li').length===3);
  ok('teacher: never reads raw answers',(window.__subs||[]).includes('sondages-resultats?ens==e-mleduc')&&!(window.__subs||[]).some(x=>/^sondages-reponses|^sondages-repondu/.test(x)),(window.__subs||[]).filter(x=>/sond/.test(x)).join(','));
}
ok('no errors on the page',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
