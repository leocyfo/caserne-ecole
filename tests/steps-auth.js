(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const type=(id,v)=>{const i=$(id);if(!i)throw new Error('missing '+id);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));};
const submit=id=>{const f=$(id);if(!f)throw new Error('missing '+id);f.requestSubmit();};
const gateOpen=()=>!$('#gate').hidden;
const until=async(fn,ms=3000)=>{const t=Date.now();while(Date.now()-t<ms){if(fn())return true;await wait(50);}return false;};
const store=()=>window.__store;
const mdp=async(px,a,n,c)=>{type('#'+px+'-actuel',a);type('#'+px+'-nouveau',n);type('#'+px+'-confirme',c);submit('#'+px+'-form');await wait(400);};
try{
await wait(300);
const SC=window.__SCENARIO;
if(SC==='setup'){
  ok('setup screen',!!$('#g-form-setup')&&/Première installation/.test($('#gate').textContent));
  type('#g-nom','Thierry Mayrand');type('#g-courriel','admin@academie.test');type('#g-mdp','123');
  submit('#g-form-setup');await wait(150);
  ok('short password refused',/6 caractères/.test($('#gate').textContent)&&$('#g-courriel').value==='admin@academie.test');
  type('#g-courriel','autre@academie.test');type('#g-mdp','secret123');submit('#g-form-setup');await wait(400);
  ok('setup wrong install email',/pas celui prévu pour l’installation/.test($('#gate').textContent)&&/courrielInstallation/.test($('#gate').textContent)&&!store().get('config/proprietaire'),$('#gate').textContent.slice(0,300));
  ok('setup resumes signed in',/autre@academie.test/.test($('#gate').textContent)&&!$('#g-courriel')&&!!$('#g-setup-out'));
  click($('#g-setup-out'));await until(()=>!!$('#g-courriel'));await wait(200);
  type('#g-nom','Thierry Mayrand');type('#g-courriel','admin@academie.test');type('#g-mdp','secret123');submit('#g-form-setup');
  await until(()=>!gateOpen());await wait(500);
  const own=store().get('config/proprietaire');
  ok('owner created',!!own&&store().get('comptes/'+own.uid).role==='admin'&&store().get('profils/'+own.uid).nom==='Thierry Mayrand');
  ok('admin app',!gateOpen()&&!!$('#nav-comptes')&&!$('#logout-btn').hidden&&/Thierry Mayrand/.test($('#person').textContent));
  ok('import button',!!$('#import-demo'));
  click($('#import-demo'));
  await until(()=>!!store().get('cours/k119-m08'),5000);await wait(300);click($('#nav-calendar'));
  await until(()=>$$('#main .week button.cc').length>20,5000);await wait(300);
  ok('demo imported',$$('#main .week button.cc').length>20&&!!store().get('cours/k119-m08')&&!store().get('comptes/exemple-e-mleduc'),$$('#main .week button.cc').length);
}
if(SC==='request'){
  ok('login screen',!!$('#g-form-login')&&gateOpen());
  {const g=($('#g-ecole')||{textContent:''}).textContent;
   ok('both school places before login (config/public)',/Bureaux administratifs/.test(g)&&/9401, Côte des Saints/.test(g)&&/Caserne-école/.test(g)&&/9577, rue Saint-Vincent/.test(g)&&/450 258-4460/.test(g)&&/info@academiedespompiers\.ca/.test(g)&&!!$('#g-ecole a[href^="tel:"]')&&!!$('#g-ecole a[href^="mailto:"]'),g);
   ok('admission link when open',!!$('#g-adm-new')&&/sélection se fait sur une note globale/.test($('#g-adm').textContent));}
  click($('#g-priv-link'));await until(()=>!!$('.conf-doc'));await wait(150);
  ok('privacy before login',/Confidentialité/.test($('#g-title').textContent)&&/Vos droits/.test($('#gate').textContent)&&/Loi 25/.test($('#gate').textContent)&&!!$('#conf-resp-vide')&&!$('#conf-edit')&&!$('#g-form-login'),$('#gate').textContent.slice(0,200));
  click($('#g-priv-back'));await wait(150);
  ok('privacy back to login',!!$('#g-form-login')&&!$('.conf-doc')&&location.hash!=='#confidentialite');
  type('#g-courriel','own@academie.test');type('#g-mdp','mauvais');submit('#g-form-login');await wait(200);
  ok('wrong password',/incorrect/.test($('#gate').textContent));
  click($('#g-forgot'));await wait(150);
  ok('reset email',window.__resetSent==='own@academie.test'&&/nouveau mot de passe/.test($('#gate').textContent));
  click($('#g-tab-request'));await wait(80);
  ok('request form',!!$('#g-form-request'));
  type('#g-nom','Léa Tremblay');type('#g-courriel','lea@academie.test');type('#g-mdp','abc123');
  ok('no role or class to choose',!$('#g-role')&&!$('#g-classe')&&/choisit votre rôle et votre classe/.test($('#gate').textContent));
  type('#g-message','Je commence cette semaine.');submit('#g-form-request');
  await until(()=>/En attente/.test($('#gate').textContent));
  const dem=[...store()].find(([k,v])=>k.startsWith('demandes/')&&v.nom==='Léa Tremblay');
  ok('pending screen',/En attente/.test($('#gate').textContent)&&/lea@academie.test/.test($('#gate').textContent));
  ok('request stored',!!dem&&dem[1].statut==='en attente'&&dem[1].message==='Je commence cette semaine.'&&!('role' in dem[1])&&!('classe' in dem[1])&&store().get('profils/'+dem[0].split('/')[1]).nom==='Léa Tremblay');
  // l’administration approuve : la personne entre sans recharger
  const uid=dem[0].split('/')[1];
  window.__mockSet('comptes/'+uid,{role:'student',ref:'el-119-12',fiche:{nom:'Léa Tremblay',groupe:'c119',numero:12,fonction:'',naissance:'',parent:'',courriel:'',telephone:''},maj:new Date().toISOString()});
  await until(()=>!gateOpen());await wait(600);
  {const E=$('#ee')&&$('#ee').shadowRoot;ok('enters when approved',!gateOpen()&&!!E&&document.body.classList.contains('ee-on')&&/Léa Tremblay/.test(E.querySelector('#qui').textContent)&&E.querySelector('#apercu').hidden&&!$('#nav-comptes'),E&&[E.querySelector('#vue').textContent.slice(0,90),E.querySelector('#qui').textContent,document.body.className,S.role,S.student].join(' / '));}
}
if(SC==='approve'){
  await until(()=>!gateOpen());await wait(600);
  ok('owner signed in',!gateOpen()&&!!$('#nav-comptes'));
  click($('#nav-comptes'));await wait(200);
  ok('requests panel',!!$('#dem-panel')&&/Léa Tremblay/.test($('#dem-panel').textContent)&&/Bob Martin/.test($('#dem-panel').textContent)&&!/Accès dans Partager/.test($('#main').textContent));
  click($('#dm-ok-u-lea'));await wait(200);
  ok('approve drawer',/Demande de Léa Tremblay/.test($('#drawer').textContent)&&$('#ac-ref').value==='el-119-12'&&$('#ac-role-student').getAttribute('aria-pressed')==='true'&&/Approuver et créer/.test($('#ac-save').textContent));
  {const fe=(S.data.eleves.find(e=>e.id==='el-119-12')||{}).courriel||'';ok('approve: no admin guess, email check',$('#ac-role-admin').getAttribute('aria-pressed')==='false'&&(!fe||fe==='lea@academie.test'?!$('#ac-warn'):/Courriel différent/.test($('#ac-warn').textContent)),fe+' / '+($('#ac-warn')||{textContent:''}).textContent);}
  {const sel=$('#ac-ref');const other=[...sel.options].find(o=>o.value&&o.value!=='el-119-12');sel.value=other.value;sel.dispatchEvent(new Event('change',{bubbles:true}));await wait(150);
   const el=S.data.eleves.find(e=>e.id===other.value);
   ok('approve warns on email mismatch',!el.courriel||/Courriel différent/.test(($('#ac-warn')||{textContent:''}).textContent),el.courriel);
   const s2=$('#ac-ref');s2.value='el-119-12';s2.dispatchEvent(new Event('change',{bubbles:true}));await wait(150);}
  click($('#ac-save'));await wait(300);
  ok('account created',(store().get('comptes/u-lea')||{}).ref==='el-119-12'&&store().get('demandes/u-lea').statut==='approuvée');
  ok('request leaves panel',!/Léa Tremblay/.test(($('#dem-panel')||{textContent:''}).textContent));
  click($('#dm-no-u-bob'));await wait(250);
  ok('request refused',store().get('demandes/u-bob').statut==='refusée'&&!$('#dem-panel'));
  click($('#person-btn'));await wait(150);
  ok('profile logout',!!$('#pf-logout')&&/own@academie.test/.test($('#main').textContent));
  ok('admin password block',!!$('#mdp-panel')&&!!$('#mdp-actuel'));
  click($('#foot-conf'));await wait(250);
  ok('privacy page admin notice',S.page==='confidentialite'&&!!$('#conf-texte')&&!!$('#conf-manque')&&!!$('#conf-note')&&/pas un avis juridique/.test($('#conf-note').textContent));
  click($('#conf-edit'));await wait(150);
  type('#conf-nom','');submit('#conf-form');await wait(150);
  ok('privacy edit validation',/Indiquez le nom/.test(($('#conf-err')||{textContent:''}).textContent));
  type('#conf-nom','Julie Gagnon');type('#conf-fonction','Directrice générale');type('#conf-courriel','prp@academie.test');type('#conf-tel','450 258-4460');type('#conf-maj','2026-12-01');
  submit('#conf-form');await until(()=>!$('#conf-form'));await wait(250);
  {const c=(store().get('config/ecole')||{}).confidentialite||{};
   ok('privacy saved by admin',c.nom==='Julie Gagnon'&&c.courriel==='prp@academie.test'&&c.maj==='2026-12-01'&&!!store().get('config/ecole').nom,JSON.stringify(c));
   ok('privacy shows responsible',/Julie Gagnon/.test($('#conf-resp').textContent)&&/1er décembre 2026|1 décembre 2026/.test($('#conf-maj-txt').textContent)&&!$('#conf-manque'),$('#conf-texte').textContent.slice(0,120));}
  // la copie publique (config/public) suit les réglages, pour l’écran de connexion
  await until(()=>((store().get('config/public')||{}).confidentialite||{}).nom==='Julie Gagnon');
  {const p=store().get('config/public')||{};ok('public copy of the settings',(p.confidentialite||{}).courriel==='prp@academie.test'&&p.nom===store().get('config/ecole').nom&&(p.lieux||[]).length===2&&p.telephone==='450 258-4460'&&p.admission.ouverte===true,JSON.stringify(p).slice(0,200));}
  // Paramètres › Admission : fermer les demandes ; la copie publique suit
  click($('#nav-params'));await wait(150);click($('#ps-eleves'));await wait(150);
  ok('admission settings',!!$('[data-form=ad-cfg]')&&$('#ad-ouverte').checked&&/Certificat de naissance/.test($('#ad-docs').value)&&/Permis d’études/.test($('#ad-docs-etr').value));
  $('#ad-ouverte').checked=false;$('[data-form=ad-cfg]').requestSubmit();
  await until(()=>(store().get('config/public')||{}).admission&&store().get('config/public').admission.ouverte===false);
  ok('admission closed and copied',store().get('config/ecole').admission.ouverte===false&&store().get('config/public').admission.ouverte===false&&store().get('config/ecole').admission.documents.some(d=>d.k==='naiss'));
  click($('#ps-ecole'));await wait(150);
  ok('places in settings',$('#ad-la-0').value.includes('9401')&&$('#ad-la-1').value.includes('9577')&&!$('#p-adresse'));
  click($('#nav-params'));await wait(150);
  // Admissions : liste, fiche, documents reçus, statut et note, puis la fiche élève
  click($('#nav-admissions'));await wait(250);
  ok('admissions page',!!$('#ad-table')&&/Zoé Lapointe/.test($('#ad-table').textContent)&&/Jade Fortin/.test($('#ad-table').textContent)&&/Liste d’attente/.test($('#ad-table').textContent),($('#main').textContent||'').slice(0,200));
  click($('#adf-attente'));await wait(100);
  ok('admissions filter',/Jade Fortin/.test($('#ad-table').textContent)&&!/Zoé Lapointe/.test($('#ad-table').textContent)&&/rang 2/.test($('#ad-table').textContent));
  click($('#adf-all'));await wait(100);click($('#ad-open-u-cand'));await wait(200);
  ok('candidate file',/Zoé Lapointe/.test($('#main').textContent)&&/DES 2024/.test($('#main').textContent)&&!!$('#ad-recu-u-cand-naiss')&&!!$('#ad-creer'));
  click($('#ad-recu-u-cand-naiss'));await until(()=>!!(store().get('admissions/u-cand').recus||{}).naiss);
  ok('document received',/^\d{4}-\d{2}-\d{2}$/.test(store().get('admissions/u-cand').recus.naiss));
  $('#ad-st-u-cand').value='test';$('#ad-test-u-cand').value='2026-10-24';$('#ad-note-u-cand').value='82';$('#ad-ent-u-cand').value='Réussie';$('#ad-msg-u-cand').value='Présentez-vous aux tests.';
  $('[data-form=ad-dec]').requestSubmit();await until(()=>store().get('admissions/u-cand').statut==='test');await wait(100);
  {const a=store().get('admissions/u-cand');ok('status, test date and score',a.statut==='test'&&a.note===82&&a.dateTest==='2026-10-24'&&a.entrevue==='Réussie'&&a.messageEcole==='Présentez-vous aux tests.'&&!!a.traitee,JSON.stringify(a).slice(0,200));}
  click($('#ad-creer'));await wait(150);
  ok('class required to create the student',!store().get('comptes/u-cand'));
  $('#ad-classe-u-cand').value='c119';click($('#ad-creer'));await until(()=>store().get('admissions/u-cand').statut==='acceptee');await wait(150);
  {const a=store().get('admissions/u-cand'), c=store().get('comptes/u-cand')||{}, e=store().get('eleves/'+a.eleve)||{};
   ok('student created from the application',c.role==='student'&&c.ref===a.eleve&&e.nom==='Zoé Lapointe'&&e.groupe==='c119'&&e.courriel==='zoe@academie.test'&&!!(e.docs||{}).naiss&&!(e.docs||{}).dip&&c.fiche.nom==='Zoé Lapointe'&&/Fiche créée/.test($('#ad-fiche').textContent),JSON.stringify([c,e]).slice(0,300));}
  click($('#pf-logout')||$('#logout-btn'));await wait(200);
  ok('sign out clears local data',window.__cleared===1);
}
if(SC==='refused'){
  await until(()=>/refusée/.test($('#gate').textContent));
  ok('refused screen',/n’a pas été acceptée/.test($('#gate').textContent));
  click($('#g-again'));await wait(100);
  ok('new request form',!!$('#g-form-request2')&&$('#g-nom').value==='Bob Martin');
  type('#g-message','Élève de la classe 121');submit('#g-form-request2');
  await until(()=>/En attente/.test($('#gate').textContent));
  ok('request resent',store().get('demandes/u-bob').statut==='en attente'&&store().get('demandes/u-bob').message==='Élève de la classe 121');
}
if(SC==='demo-login'){
  await until(()=>!!$('#g-demo'));
  ok('demo box',$$('#g-demo button[data-g=demo]').length===5&&/demo123/.test($('#g-demo').textContent));
  click($('#g-demo-2'));await until(()=>!gateOpen());await wait(700);
  {const E=$('#ee')&&$('#ee').shadowRoot;ok('student demo login',!gateOpen()&&!!E&&document.body.classList.contains('ee-on')&&/Alexandre Beaulieu/.test(E.querySelector('#qui').textContent)&&!!E.querySelector('[data-sortir]'));}
  ok('demo session kept',JSON.parse(localStorage.getItem('caserne-ecole-demo-v15')).cur==='demo-alexandre');
  {const saved=JSON.parse(localStorage.getItem('caserne-ecole-demo-v15'));ok('demo: no plain passwords',saved.users.every(u=>!('pw' in u)&&/^[0-9a-f]{64}$/.test(u.ph)));}
  {const E=$('#ee').shadowRoot;E.querySelector('[data-vue="moi"]').click();await wait(300);
   ok('moi links',!!E.querySelector('[data-cf="mdp"]')&&!!E.querySelector('a[data-cf="conf"]'));
   E.querySelector('a[data-cf="conf"]').click();await wait(200);
   ok('student privacy dialog',$('#conf-dlg').open&&/Vos droits/.test($('#conf-dlg').textContent)&&!$('#conf-edit'));
   click($('#conf-dlg [data-cf="fermer"]'));await wait(100);
   E.querySelector('[data-cf="mdp"]').click();await wait(200);
   ok('student password dialog',$('#conf-dlg').open&&!!$('#mdpd-actuel'));
   await mdp('mdpd','mauvais','tout-neuf','tout-neuf');
   await until(()=>/actuel est incorrect/.test($('#conf-dlg').textContent));ok('demo password: wrong current',/actuel est incorrect/.test($('#conf-dlg').textContent),$('#conf-dlg').textContent.slice(-200));
   await mdp('mdpd','demo123','tout-neuf','tout-neuf');await until(()=>/est changé/.test($('#conf-dlg').textContent));
   const saved=JSON.parse(localStorage.getItem('caserne-ecole-demo-v15')), u=saved.users.find(x=>x.uid==='demo-alexandre');
   ok('demo password changed',/est changé/.test($('#conf-dlg').textContent)&&!('pw' in u)&&!JSON.stringify(saved.users).includes('tout-neuf'));
   click($('#conf-dlg [data-cf="fermer"]'));
   // Loi 25 : consentement à la photo et export de son dossier, dans l’onglet Moi
   await wait(150);
   ok('my data card',!!E.querySelector('#moi-donnees')&&/Pas de consentement/.test(E.querySelector('#moi-donnees').textContent)&&!!E.querySelector('#moi-export'));
   E.querySelector('#moi-photo-btn').click();await wait(400);
   {const st=JSON.parse(localStorage.getItem('caserne-ecole-demo-v15')).store, k=(st.find(([p])=>p==='consentements/el-119-01')||[])[1]||{};
    ok('student gives photo consent',k.photoOk===true&&k.par==='eleve'&&/J’y consens/.test(E.querySelector('#moi-donnees').textContent),JSON.stringify(k));}
   const u0=window.claude.use;window.__saved=null;window.claude.use=async n=>n==='downloads'?{save:async o=>{window.__saved=o;}}:u0(n);
   E.querySelector('#moi-export').click();await until(()=>!!window.__saved,3000);
   {const d=(window.__saved||{}).data;let j=null;try{j=JSON.parse(d&&d.text?await d.text():d);}catch(e){}
    const ks=j?Object.keys(j.documents):[];
    ok('student exports own file',/^pompiernote-mon-dossier-/.test((window.__saved||{}).filename||'')&&ks.includes('comptes/demo-alexandre')&&ks.includes('consentements/el-119-01')&&ks.some(k=>k.startsWith('resultats-eleves/'))&&!ks.some(k=>k.startsWith('eleves/')),ks.join(',').slice(0,200));}
   window.claude.use=u0;}
}
if(SC==='demo-stale'){
  await until(()=>!gateOpen());await wait(700);
  const saved=JSON.parse(localStorage.getItem('caserne-ecole-demo-v15'));
  ok('old demo passwords hashed',saved.users.every(u=>!('pw' in u)&&u.ph));
  ok('old demo data replaced',!saved.store.some(([p])=>p==='stock/vieux')&&saved.store.some(([p])=>p==='stock-modeles/mo-cas')&&!!saved.sig);
  ok('still signed in after the refresh',saved.cur==='demo-admin'&&!gateOpen()&&/administr/i.test($('#ws-label').textContent),$('#ws-label').textContent);
}
if(SC==='demo-request'){
  await until(()=>!!$('#g-demo'));
  click($('#g-tab-request'));await wait(80);
  ok('demo request hint',/la demande reste dans ce navigateur/.test($('#gate').textContent));
  ok('demo shows both places',/9401, Côte des Saints/.test($('#g-ecole').textContent)&&/9577, rue Saint-Vincent/.test($('#g-ecole').textContent));
  type('#g-nom','Zoé Test');type('#g-courriel','zoe@exemple.ca');type('#g-mdp','abc123');
  submit('#g-form-request');
  await until(()=>/En attente/.test($('#gate').textContent));
  ok('demo pending hint',/compte Administration/.test($('#gate').textContent));
  const saved=JSON.parse(localStorage.getItem('caserne-ecole-demo-v15'));
  ok('demo request saved',saved.store.some(([p,v])=>p.startsWith('demandes/')&&v.nom==='Zoé Test'&&v.statut==='en attente')&&saved.users.some(u=>u.email==='zoe@exemple.ca'));
}
if(SC==='signin'){
  // config/public lu avant la connexion : le responsable de la protection des renseignements paraît pour tous
  click($('#g-priv-link'));await until(()=>!!$('.conf-doc'));await wait(150);
  ok('privacy officer before login',/Julie Gagnon/.test(($('#conf-resp')||{textContent:''}).textContent)&&/prp@academie\.test/.test($('#conf-resp').textContent)&&!$('#conf-resp-vide'),$('#gate').textContent.slice(0,300));
  click($('#g-priv-back'));await wait(150);
  // admission en ligne : le candidat crée son compte, enregistre un brouillon, voit ce qui manque, soumet, puis suit sa demande
  click($('#g-adm-new'));await wait(150);
  ok('admission account form',!!$('#g-form-adm')&&/Frais d’admission : 50 \$/.test($('#gate').textContent)&&/Demande d’admission/.test(document.title));
  type('#g-a-prenom','Zoé');type('#g-a-nom','Lapointe');type('#g-courriel','zoe@academie.test');type('#g-mdp','zoe123');submit('#g-form-adm');
  await until(()=>!!$('#g-form-dossier'));await wait(100);
  const cu=(__users.get('zoe@academie.test')||{}).uid, A=()=>store().get('admissions/'+cu)||{};
  ok('candidate draft created',A().statut==='brouillon'&&A().prenom==='Zoé'&&A().courriel==='zoe@academie.test'&&/Brouillon/.test($('#g-adm-statut').textContent)&&!!$('#g-manque')&&store().get('profils/'+cu).nom==='Zoé Lapointe'&&!store().get('demandes/'+cu),JSON.stringify(A()));
  type('#g-a-telephone','450 555-0199');click($('#g-adm-save'));await until(()=>/enregistré/.test($('#gate').textContent));
  ok('draft saved',A().telephone==='450 555-0199'&&A().statut==='brouillon'&&!A().soumise);
  submit('#g-form-dossier');await wait(200);
  ok('cannot submit while incomplete',/pas complet/.test($('#gate').textContent)&&A().statut==='brouillon'&&/Certificat de naissance/.test($('#g-manque').textContent));
  {const e=$('#g-a-etranger');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));await wait(100);}
  ok('foreign student documents',/Certificat d’acceptation du Québec/.test($('#g-adm-docs').textContent)&&/Permis d’études/.test($('#g-adm-docs').textContent));
  {const e=$('#g-a-etranger');e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}));await wait(100);}
  type('#g-a-naissance','2006-04-12');type('#g-a-adresse','Mirabel (Québec)');type('#g-a-scolarite','DES obtenu en 2024');$('#g-a-permis').value='oui';
  $$('#g-adm-docs input[type=checkbox]').forEach(c=>{c.checked=true;});type('#g-docn-dip','Relevé de 5e secondaire');
  submit('#g-form-dossier');await until(()=>A().statut==='soumise');await wait(150);
  ok('application submitted',A().statut==='soumise'&&!!A().soumise&&A().documents.naiss.fourni===true&&A().documents.dip.note==='Relevé de 5e secondaire'&&A().permis==='oui'&&!A().documents.caq&&/soumise/i.test($('#g-adm-statut').textContent)&&!$('#g-adm-submit'),JSON.stringify(A()).slice(0,300));
  click($('#g-adm-out'));await until(()=>!!$('#g-form-login'));await wait(100);
  // l’école répond : le candidat le voit en revenant
  window.__mockSet('admissions/'+cu,Object.assign(A(),{statut:'incomplete',messageEcole:'Il manque le rapport d’optométriste.',recus:{naiss:'2026-10-08'}}));
  type('#g-courriel','zoe@academie.test');type('#g-mdp','zoe123');submit('#g-form-login');
  await until(()=>!!$('#g-adm-msg'));await wait(100);
  ok('candidate follows the answer',/incomplet/i.test($('#g-adm-statut').textContent)&&/rapport d’optométriste/.test($('#g-adm-msg').textContent)&&/Reçu par l’école/.test($('#g-adm-docs').textContent)&&/Soumettre de nouveau/.test($('#g-adm-submit').textContent)&&$('#g-a-telephone').value==='450 555-0199'&&gateOpen());
  click($('#g-adm-out'));await until(()=>!!$('#g-form-login'));await wait(100);
  ok('login first',!!$('#g-form-login'));
  type('#g-courriel','philippe@academie.test');type('#g-mdp','prof123');submit('#g-form-login');
  await until(()=>!gateOpen());await wait(600);
  ok('teacher enters',!gateOpen()&&/enseignant/i.test($('#ws-label').textContent)&&/Philippe Roy/.test($('#person').textContent)&&!$('#sel-teacher'));
  click($('#person-btn'));await wait(200);
  ok('teacher password block',!!$('#mdp-form'));
  await mdp('mdp','mauvais','nouveau1','nouveau1');
  ok('password: wrong current',/actuel est incorrect/.test($('#mdp-form').textContent)&&__users.get('philippe@academie.test').pw==='prof123');
  await mdp('mdp','prof123','abc','abc');
  ok('password: too short',/au moins 6 caractères/.test($('#mdp-form').textContent));
  await mdp('mdp','prof123','nouveau1','nouveau2');
  ok('password: confirmation differs',/confirmation ne correspond pas/.test($('#mdp-form').textContent));
  window.__tooMany=true;await mdp('mdp','mauvais','nouveau1','nouveau1');window.__tooMany=false;
  ok('password: too many attempts',/Trop de tentatives/.test($('#mdp-form').textContent));
  await mdp('mdp','prof123','nouveau1','nouveau1');
  ok('password changed',__users.get('philippe@academie.test').pw==='nouveau1'&&/est changé/.test($('#mdp-form').textContent)&&$('#mdp-actuel').value==='');
  click($('#foot-conf'));await wait(250);
  ok('privacy page for teacher, no edit',S.page==='confidentialite'&&!!$('#conf-texte')&&!$('#conf-edit')&&!$('#conf-manque')&&!$('#conf-note'));
}
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
