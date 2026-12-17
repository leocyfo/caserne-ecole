(async()=>{
/* Le site avec ses vrais fichiers d’options, ou sans eux (voir build-opt.js) : le fichier décide de ce qui s’affiche */
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
const C=()=>window.__store.get('config/ecole');
const SANS=window.__SANS, sk=!SANS.includes('stock'), cp=!SANS.includes('compta');
const menu=async()=>{const b=$('.nav-back');if(b){click(b);await wait(120);}};
const go=async p=>{await menu();click($(`#nav [data-page="${p}"]`));await wait(150);};
const para=async t=>{await go('params');click($('#ps-'+t));await wait(100);};
const role=async r=>{click($(`[data-role=${r}]`));await wait(150);};
const noErr=(name)=>ok(name,!(window.__errs||[]).length,(window.__errs||[]).slice(0,2).join(' | '));
const nCompta=()=>[...window.__store.keys()].filter(k=>k.startsWith('compta/')).length;
/* le formulaire de réapprovisionnement d’un consommable */
const conso=([...window.__store.entries()].find(([k,v])=>k.startsWith('stock/')&&v.suivi==='qte')||[''])[0].slice(6);
const restock=async()=>{const a=document.createElement('button');a.dataset.act='stk-go';a.dataset.id=conso;a.dataset.v='reappro';document.body.appendChild(a);click(a);a.remove();await wait(120);};
try{
await wait(500);

/* Le menu suit les fichiers */
ok('stock in the menu only with its file',!!$('#nav-stock')===sk);
ok('compta in the menu only with its file',!!$('#nav-compta')===cp);
ok('stock styles only with its file',[...document.querySelectorAll('style')].some(x=>/\.stk-seg/.test(x.textContent))===sk);
{const pages=$$('#nav button[data-page]').map(b=>b.dataset.page);
 for(const p of pages) await go(p);
 ok('every page opens',pages.length>=10,pages.length);noErr('no error on any page');}

/* Paramètres : seulement ce qui existe */
const db=await window.claude.use('db');
await para('menu');
ok('no options section in the settings',!$('#ps-options'));
ok('menu settings follow the files',!!$('#p-menu-stock')===sk&&!!$('#p-menu-compta')===cp&&!!$('#p-menu-classes'));
click($('#ps-notifs'));await wait(100);
ok('notification settings follow the files',!!$('#p-nf-stock')===sk&&!!$('#p-nf-compta')===cp&&!!$('#p-nf-cand'));
click($('#ps-acces'));await wait(100);
ok('rights follow the files',!!$('#p-perm-equipEl')===sk&&!!$('#p-perm-compteEl')===cp&&!!$('#p-perm-paieEns')===cp&&!!$('#p-perm-cand'));

/* Dossier d’un élève, frais, recherche */
await go('eleves');
click($('[data-act=student]'));await wait(450);
ok('student file tabs',$$('.dos-tab').length===(sk?8:7)&&!!$('#fi-tab-sst')&&!!$('#fi-tab-equipement')===sk&&!!$('#fi-tab-documents'));
if(sk){click($('#fi-tab-equipement'));await wait(100);ok('equipment tab works',!!$('#fi-equip'));}
await go('formation');
click($('#fo-enpq'));await wait(120);
ok('ENPQ fees follow compta',!!$('#fo-enpq-fees')===cp&&!!$('#fo-enpq-csv'));
ok('fees requirement follows compta',/Frais à jour/.test($('#main').textContent)===cp||!cp&&!/Frais à jour/.test($('#main').textContent));
click($('#fo-regl'));await wait(120);
ok('formation settings follow compta',!!$('#fr-frais')===cp&&!!$('#fr-pieces'));
click($('[data-act=cmdk]'));await wait(100);
{const q=$('#cmdk-q');q.value='stock';q.dispatchEvent(new Event('input',{bubbles:true}));await wait(100);
 ok('search follows stock',/Stock/.test($('#cmdk-l').textContent)===sk,$('#cmdk-l').textContent.slice(0,80));
 q.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await wait(60);}

/* Ce qui n’est pas à l’écran n’est pas perdu en enregistrant */
if(!sk&&!cp){
 await db.doc('config/ecole').set(Object.assign({},C(),{perms:Object.assign({},C().perms,{paieEns:false}),notifs:Object.assign({},C().notifs,{stock:false}),menuMasque:['compta'],menuNoms:{compta:'Argent'}}));await wait(60);
 await para('menu');$('#p-menu-classes').closest('form').requestSubmit();await wait(300);
 click($('#ps-notifs'));await wait(100);$('#p-nf-cand').closest('form').requestSubmit();await wait(300);
 click($('#ps-acces'));await wait(100);$('#p-perm-cand').closest('form').requestSubmit();await wait(300);
 ok('hidden settings kept',C().perms.paieEns===false&&C().perms.cand!==undefined&&C().notifs.stock===false&&C().notifs.cand!==undefined&&C().menuMasque.includes('compta')&&C().menuNoms.compta==='Argent',JSON.stringify([C().perms,C().notifs,C().menuMasque,C().menuNoms]));
 await db.doc('config/ecole').set(Object.assign({},C(),{perms:Object.assign({},C().perms,{paieEns:true}),notifs:Object.assign({},C().notifs,{stock:true}),menuMasque:[],menuNoms:{}}));await wait(60);
 await go('formation');click($('#fo-regl'));await wait(120);
 $('#fr-save').closest('form').requestSubmit();await wait(300);
 ok('exam fees kept when their field is hidden',C().formation.frais.length>0,JSON.stringify(C().formation.frais));
}

/* Les pages de l’option, et le lien entre le Stock et la Compta */
if(sk){
 await menu();click($('#nav-stock'));await wait(200);
 ok('stock page',!!$('#sk-dash')&&$$('#nav [data-k=sk]').length===9&&!!$('#skd-out')&&!!$('#skd-todo'));
 for(const t of $$('#nav [data-k=sk]').map(b=>b.id)){click($('#'+t));await wait(70);}
 noErr('every stock section opens');
 const n=nCompta();
 await restock();
 ok('expense note follows compta',!!$('#sx-qte')&&/Compta/.test($('#drawer').textContent)===cp);
 $('#sx-qte').value='2';$('#sx-cout').value='25,00';$('#sx-qte').closest('form').requestSubmit();await wait(350);
 ok('a cost becomes an expense only with compta',nCompta()===n+(cp?1:0),n+' → '+nCompta());
 const cl=$('#dr-close');if(cl){click(cl);await wait(60);}
}
if(cp){
 await menu();click($('#nav-compta'));await wait(200);
 ok('compta page',!!$('#cpt-dash')&&$$('#nav [data-k=cp]').length===10&&!!$('#main .kpi'));
 for(const t of $$('#nav [data-k=cp]').map(b=>b.id)){click($('#'+t));await wait(70);}
 noErr('every compta section opens');
}

/* Le Stock refait : l’accueil, les gestes courants, la fenêtre d’un article, le dossier NFPA 1851, les réparations
   ouvertes d’office, les vérifications du jour, les commandes proposées, le coût par cohorte, l’écran de l’enseignant */
if(sk){
 const st=window.__store, e0=(window.__errs||[]).length, ALL=pre=>[...st.entries()].filter(([k])=>k.startsWith(pre+'/')).map(([k,v])=>Object.assign({_id:k.split('/')[1]},v)), ST=id=>st.get('stock/'+id);
 const closeDr=async()=>{const c=$('#dr-close');if(c){click(c);await wait(80);}};
 const sub=async()=>{$('#drawer form').requestSubmit();await wait(450);};
 const act=async(a,ds)=>{const b=document.createElement('button');b.dataset.act=a;Object.assign(b.dataset,ds||{});document.body.appendChild(b);click(b);b.remove();await wait(160);};
 const typeIn=async(sel,v)=>{const x=$(sel);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));await wait(150);};
 const printed=async fn=>{const p0=window.print;let got='';window.print=()=>{got=$('#print-root').innerHTML;window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));};await fn();await wait(500);window.print=p0;return got;};
 const stock=async k=>{await menu();click($('#nav-stock'));await wait(200);if(k){const b=$('#sk-'+k);if(b){click(b);await wait(150);}}};
 const sync=async()=>{S._skSync=0;render();await wait(900);};
 const cd=skCourseDay();
 /* l’accueil : les gestes courants, puis « À faire », groupé, chaque ligne cliquable */
 await stock('');
 const heads=$$('#skd-todo .stk-th').map(h=>h.textContent);
 ok('stock home: big actions',['#skd-a-out','#skd-a-in','#skd-a-scan','#skd-a-bris','#skd-a-verif'].every(s=>!!$(s)),$$('#main .stk-big').length);
 ok('stock home: to-do groups',heads.includes('Échéances dépassées')&&heads.includes('Réparations ouvertes')&&heads.includes('À commander')&&heads.includes('Vérification du jour')===cd&&/Inspection avancée/.test($('#skd-todo').textContent)&&$$('#skd-todo .stk-tl').length>4&&$$('#skd-todo .stk-tl').every(b=>!!b.dataset.act),heads.join('|'));
 click($('#skd-todo .stk-tl[data-act=stk-open]'));await wait(200);
 ok('a to-do line opens the item and its next step',!$('#drawer').hidden&&!!$('#stk-next')&&!!$('#stk-next .btn'));
 await closeDr();
 /* la fenêtre d’un EPI : la prochaine étape d’abord, son dossier NFPA 1851, l’impression */
 await act('stk-open',{id:'sk-hab08'});
 ok('item window: state and next step first',/Nettoyage avancé en retard/.test($('#stk-next').textContent)&&!!$('#stk-next [data-v=nettoyage]')&&!!$('#drawer .stk-acts [data-v=insp]')&&/Inspection avancée/.test($('#drawer').textContent)&&!!$('#drawer details.stk-more')&&!!$('#stk-edit')&&$('#drawer').innerHTML.indexOf('stk-next')<$('#drawer').innerHTML.indexOf('Historique'));
 ok('EPI record (NFPA 1851)',$$('#stk-epi-h li').length===2&&/Nettoyage avancé/.test($('#stk-epi-h').textContent)&&/Inspection avancée/.test($('#stk-epi-h').textContent));
 {const got=await printed(async()=>click($('#stk-epi-pr')));ok('print the EPI record',/Dossier de l’EPI/.test(got)&&/HAB-008/.test(got)&&/NFPA 1851/.test(got)&&/Inspection avancée/.test(got)&&/pr-head/.test(got));}
 await closeDr();
 ok('advanced cleaning and end of life due dates',skDue(ST('sk-hab01')).some(d=>d.t==='nettoyage'&&d.date==='2027-02-05')&&skDue(ST('sk-hab01')).some(d=>d.t==='vie'&&d.date==='2029-05-01')&&skDue(ST('sk-hab08')).some(d=>d.t==='insp'&&d.l==='Inspection avancée'&&d.date==='2026-08-28'));
 /* sortir et rentrer en deux gestes ; l’exposition au feu va au dossier, et le dossier se recopie dans l’article une seule fois */
 click($('#skd-a-out'));await wait(150);await typeIn('#stk-fd-q','HAB-007');
 ok('take out: search',$$('#stk-fd-list li').length===1&&$('#stk-fd-go').disabled);
 click($('#stk-fd-list input'));await wait(120);click($('#stk-fd-go'));await wait(500);
 ok('take out in two gestures',!!(ST('sk-hab07').sortie&&ST('sk-hab07').sortie.le)&&ALL('stock-mvt').some(m=>m.art==='sk-hab07'&&m.type==='sortie')&&$('#drawer').hidden);
 await stock('');click($('#skd-a-in'));await wait(150);await typeIn('#stk-fd-q','HAB-007');click($('#stk-fd-list input'));await wait(120);$('#sx-fd-expo').checked=true;click($('#stk-fd-go'));await wait(600);
 ok('bring back with an exposure',!ST('sk-hab07').sortie&&ST('sk-hab07').expos===1&&ALL('stock-mvt').some(m=>m.art==='sk-hab07'&&m.type==='expo'));
 await sync();
 {const h=(ST('sk-hab07').hist||[]).filter(x=>x.type==='expo');await sync();
  ok('exposure copied once into the EPI record',h.length===1&&!!h[0].mvt&&(ST('sk-hab07').hist||[]).filter(x=>x.type==='expo').length===1,JSON.stringify(ST('sk-hab07').hist));}
 /* signaler un bris : chercher, choisir, décrire */
 click($('#skd-a-bris'));await wait(150);await typeIn('#stk-fd-q','LAN-001');click($('#drawer .stk-pk[data-v=bris]'));await wait(150);
 $('#sx-note').value='Raccord fendu';await sub();
 ok('report a break',ST('sk-lan01').statut==='maint'&&ALL('stock-mvt').some(m=>m.art==='sk-lan01'&&m.type==='bris'&&/Raccord/.test(m.note)));
 await closeDr();
 /* une inspection ratée ouvre la réparation, sans doublon */
 const reps=id=>ALL('stock-rep').filter(r=>r.art===id&&r.statut==='ouverte');
 for(let i=0;i<2;i++){await act('stk-go',{id:'sk-tuy02',v:'insp'});const p=$('#drawer [data-pt]');if(p)p.checked=false;await sub();await closeDr();}
 ok('failed inspection opens one repair',ST('sk-tuy02').statut==='maint'&&reps('sk-tuy02').length===1&&reps('sk-tuy02')[0].auto==='inspection',reps('sk-tuy02').length);
 /* vérifications du jour */
 await stock('verif');
 ok('daily checks page',!!$('#stk-vc-vl-camion')&&!!$('#stk-vc-vl-ari')&&$$('#stk-vhist .xm-row').length===3&&(!cd||!!$('#stk-vc-vl-ari.bad')),$$('#stk-vhist .xm-row').length);
 click($('#stk-vf-vl-ari'));await wait(150);
 $('#drawer form').requestSubmit();await wait(200);
 ok('a check needs every item',!ALL('stock-verif').some(v=>v.liste==='vl-ari'&&v.date===todayISO())&&$$('.toast').some(t=>/Il reste 4 éléments/.test(t.textContent)));
 $('#drawer input[name="vf-0"][value=rep]').checked=true;$('#vf-n-0').value='robinet qui fuit';$('#drawer input[name="vf-1"][value=manq]').checked=true;click($('#stk-vf-allok'));await wait(60);
 ok('everything else OK in one click',$('#drawer input[name="vf-2"][value=ok]').checked&&$('#drawer input[name="vf-0"][value=rep]').checked);
 await sub();await wait(400);
 {const v=ALL('stock-verif').find(x=>x.liste==='vl-ari'&&x.date===todayISO()), r=reps('sk-bar01');
  ok('daily check saved',!!v&&v.items.length===4&&v.items[0].etat==='rep'&&v.items[0].article==='sk-bar01'&&v.items[1].etat==='manq'&&v.par&&v.le,JSON.stringify(v));
  ok('a failed check opens the repair and flags the items',ST('sk-bar01').statut==='maint'&&ST('sk-bar02').statut==='manquant'&&r.length===1&&r[0].auto==='vérification'&&v.reps&&v.reps['i-a1']===r[0]._id,JSON.stringify([ST('sk-bar01').statut,ST('sk-bar02').statut,r.length,v&&v.reps]));
  ok('done today, off the to-do list',!skVerifTodo().some(l=>l.id==='vl-ari')&&$$('#stk-vhist .xm-row').length===4);}
 /* une vérification faite par un enseignant : l’ordinateur de l’administration ouvre la réparation, une seule fois */
 await db.collection('stock-verif').doc('vf-t1').set({liste:'vl-camion',nom:'Camion-école',date:todayISO(),par:'Marie Leduc',items:[{id:'i-c3',l:'Gyrophares et sirène',etat:'rep',note:'gyrophare arrière éteint'}],le:new Date().toISOString()});await wait(150);
 const nRep=()=>ALL('stock-rep').length, n0=nRep();
 await sync();await sync();
 ok('teacher check becomes one repair',nRep()===n0+1&&ALL('stock-rep').some(r=>/Gyrophares/.test(r.nom)&&r.auto==='vérification')&&!!(st.get('stock-verif/vf-t1').reps||{})['i-c3'],nRep()-n0);
 /* les listes se règlent ; « ; CODE » relie un article */
 click($('#stk-vl-edit'));await wait(150);
 $('#vl-nom-2').value='Outils de la caserne-école';$('#vl-it-2').value='Échelle ; '+(ST('sk-ech01').code||'')+'\nTrousse de premiers soins';await sub();
 {const L=C().stock.verifs;ok('check lists are editable',L.length===3&&L[2].nom==='Outils de la caserne-école'&&L[2].items[0].art==='sk-ech01'&&!L[2].items[1].art&&L[0].items[0].id==='i-c1',JSON.stringify(L[2]));}
 /* « Préparer les commandes » : un brouillon par fournisseur, avec le matériel en fin de vie ; pas deux fois */
 await stock('buy');
 ok('end of life in what to order',!!$('#stk-buy-eol')&&/HAB-009/.test($('#stk-buy-eol').textContent));
 {const n1=ALL('stock-cmd').length;click($('#stk-buy'));await wait(700);
  const D=ALL('stock-cmd').filter(c=>c.statut==='brouillon'&&c.auto), L=D.flatMap(c=>c.lignes);
  ok('prepare orders: drafts by supplier',ALL('stock-cmd').length>n1&&L.some(l=>(l.remplace||[]).includes('sk-hab09')&&l.qte>=2)&&new Set(D.map(c=>c.fourn)).size===D.length&&$('#skt-cmd').getAttribute('aria-pressed')==='true',JSON.stringify(L).slice(0,300));
  click($('#sk-buy'));await wait(150);const n2=ALL('stock-cmd').length;if($('#stk-buy')){click($('#stk-buy'));await wait(500);}
  ok('prepare orders twice does not order twice',ALL('stock-cmd').length===n2&&!$('#stk-buy-eol'),[n2,ALL('stock-cmd').length,!!$('#stk-buy-eol'),S.pg.sk,$('#main').textContent.slice(0,300)].join(' | '));
  click($('#skt-cmd'));await wait(150);const c=D.find(x=>x.lignes.some(l=>l.remplace));click($(`#main [data-act=stk-cmd][data-id="${c._id}"]`));await wait(150);$('#drawer form').requestSubmit();await wait(400);
  ok('a draft keeps its replacement lines when saved',st.get('stock-cmd/'+c._id).lignes.some(l=>(l.remplace||[]).includes('sk-hab09')));await closeDr();}
 /* coût de l’équipement par cohorte ; dans les rapports de la Compta aussi */
 await stock('rap');
 {const t=$('#skr-cost');ok('equipment cost per cohort',!!t&&$$('#skr-cost tbody tr').length===groups().length&&skCohortCosts().tot>0&&skCohortCosts().rows.some(r=>r.dot>0&&r.par>0),t&&t.textContent.slice(0,120));}
 if(cp){await menu();click($('#nav-compta'));await wait(200);click($('#cpt-rap'));await wait(150);ok('equipment cost in the compta reports',!!$('#cpr-stock')&&new RegExp(fmtM(skCohortCosts().tot).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test($('#cpr-stock').textContent));}
 /* le nettoyage avancé se règle */
 await stock('cat');click($('#skt-regl'));await wait(150);$('#sr-epi-net').value='6';$('[data-form=stk-regl]').requestSubmit();await wait(350);
 ok('advanced cleaning interval setting',C().stock.cats.epi.net===6&&skDue(ST('sk-hab01')).some(d=>d.t==='nettoyage'&&d.date==='2026-08-05')&&C().stock.verifs.length===3);
 click($('#skt-regl'));await wait(150);$('#sr-epi-net').value='12';$('[data-form=stk-regl]').requestSubmit();await wait(350);
 /* l’enseignant : Mon matériel, très simple */
 await menu();await role('teacher');click($('#nav-stock'));await wait(200);
 ok('teacher: my equipment screen',$('#sk-moi').getAttribute('aria-current')==='page'&&$$('#nav [data-k=sk]').length===4&&!!$('#skm-mine')&&!!$('#skd-a-out')&&!!$('#skd-a-in')&&!!$('#skd-a-bris')&&!!$('#skd-a-verif')&&!$('#sk-dash')&&!$('#sk-buy'));
 click($('#skd-a-out'));await wait(150);await typeIn('#stk-fd-q','CAS-012');click($('#stk-fd-list input'));await wait(100);click($('#stk-fd-go'));await wait(500);
 ok('teacher takes out, sees it under « mine »',!!ST('sk-cas12').sortie&&ST('sk-cas12').sortie.instr===S.teacher&&/CAS-012/.test($('#skm-mine').textContent));
 click($('#skm-mine [data-act=stk-go][data-v=retour]'));await wait(150);await sub();
 ok('teacher brings it back',!ST('sk-cas12').sortie);await closeDr();
 click($('#sk-verif'));await wait(150);
 ok('teacher sees the checks, not the list settings',!!$('#stk-vc-vl-camion')&&!$('#stk-vl-edit')&&!!$('#stk-vf-vl-camion'));
 await menu();await role('admin');
 const ne=(window.__errs||[]).slice(e0);ok('no page error in the new stock',!ne.length,ne.slice(0,2).join(' | '));
}

/* Les autres rôles */
await role('teacher');
ok('teacher material follows stock',!!$('#nav-stock')===sk&&!!$('#nav-mescours'));
click($('#nav-profil'));await wait(120);
ok('teacher pay follows compta',!!$('#pf-paie')===cp&&/Mes informations/.test($('#main').textContent));
await role('student');
{const E=$('#ee')&&$('#ee').shadowRoot;click(E.querySelector('[data-vue=moi]'));await wait(150);
 ok('student panels follow the files',!!E.querySelector('#moi-equipement')===sk&&!!E.querySelector('#moi-frais')===cp&&!!E.querySelector('#vue .ident'));}
await role('service');
ok('service invoices follow compta',!!$('#svc-fact')===cp&&/Factures à payer/.test($('#main').textContent)===cp);
await role('admin');
noErr('no page error at the end');

/* Corrections : le chargé de cours daté (heures, paie), les quantités du stock, les numéros de factures */
{const e0=(window.__errs||[]).length, st=window.__store, D=db, today=todayISO(), soon=iso(addDays(parse(today),30)), tomorrow=iso(addDays(parse(today),1));
 const futOf=f=>sessionsBetween(tomorrow,soon).find(s=>s.kind==='cours'&&!s.cancelled&&f(s));
 /* Changer le chargé de cours ne change ni les heures des séances passées ni la paie d’un mois déjà donné */
 const hrs=f=>JSON.stringify(taughtRows().filter(r=>f(r.s)).map(r=>r.s.key+'|'+r.t+'|'+r.h).sort());
 const k=comps().find(m=>m.charge&&byId(S.data.enseignants,m.charge)&&taughtRows().some(r=>modKey(r.s.c)===+m.code&&r.t===m.charge)&&futOf(s=>modKey(s.c)===+m.code));
 ok('a module whose chargé de cours can change',!!k);
 if(k){
  const code=+k.code, inM=s=>modKey(s.c)===code, t1=k.charge, t2=teachers().find(t=>t.id!==t1).id, m0=taughtRows().find(r=>inM(r.s)&&r.t===t1).s.date.slice(0,7);
  const pay=()=>cp?JSON.stringify(cpPayRows(m0).map(r=>[r.t,r.h,r.mt,r.lignes.length])):'', h0=hrs(inM), p0=pay();
  await saveModule(code,{nom:k.nom,heuresT:modT(k),heuresP:modP(k),charge:t2},false);await wait(300);
  const k1=comps().find(m=>+m.code===code), H=k1.chargeHist||[];
  ok('a new chargé de cours is dated',k1.charge===t2&&H.length===2&&H[0].ens===t1&&H[0].du===''&&H[1].ens===t2&&H[1].du.startsWith(today+'T'),JSON.stringify(H));
  ok('changing the chargé keeps the hours of past sessions',hrs(inM)===h0);
  if(cp) ok('changing the chargé keeps the pay of a past month',pay()===p0,m0);
  const fu=futOf(inM);
  ok('future sessions go to the new chargé',!!fu&&fu.tch.includes(t2)&&!fu.tch.includes(t1),fu&&fu.tch.join(','));
  await saveModule(code,{nom:k.nom,heuresT:modT(k),heuresP:modP(k),charge:t1},false);await wait(300);
  const k2=comps().find(m=>+m.code===code);
  ok('changing it back right away leaves no history',k2.charge===t1&&!k2.chargeHist&&hrs(inM)===h0,JSON.stringify(k2.chargeHist));
 }
 /* Le responsable d’une activité (sélecteur de la classe) : ses séances passées ne changent pas non plus */
 const ac=S.data.cours.find(c=>!modOf(c)&&c.enseignant&&taughtRows().some(r=>r.s.c.id===c.id&&r.t===c.enseignant));
 if(ac){
  const a1=ac.enseignant, a2=teachers().find(t=>t.id!==a1).id, inA=s=>s.c.id===ac.id, h0=hrs(inA);
  const pick=async v=>{const x=document.createElement('select');x.dataset.assign=ac.id;x.innerHTML=`<option value="${v}" selected>x</option>`;document.body.appendChild(x);x.dispatchEvent(new Event('change',{bubbles:true}));await wait(300);x.remove();};
  await pick(a2);
  const c1=byId(S.data.cours,ac.id);
  ok('the teacher of an activity is dated',c1.enseignant===a2&&(c1.ensHist||[]).length===2&&hrs(inA)===h0,JSON.stringify(c1.ensHist));
  await pick(a1);
  ok('the activity is back to its teacher',byId(S.data.cours,ac.id).enseignant===a1&&!(byId(S.data.cours,ac.id).ensHist||[]).length&&hrs(inA)===h0);
  /* le « Responsable » de la fenêtre du cours passe aussi par l’historique daté (ensHistAdd) */
  openCourse(ac.id);await wait(150);
  if(S.dr&&S.dr.kind==='course'){S.dr.draft.enseignant=a2;await saveCourse(true);await wait(300);}
  const c2=byId(S.data.cours,ac.id);
  ok('the course window dates its new teacher',c2.enseignant===a2&&(c2.ensHist||[]).length===2&&hrs(inA)===h0,JSON.stringify(c2.ensHist));
  await pick(a1);S.dr=null;renderDrawer();
 }
 /* Deux sorties de stock enlèvent les deux quantités */
 const sid=(([...st.entries()].find(([p,v])=>p.startsWith('stock/')&&v.suivi==='qte'&&+v.qte>=10)||[''])[0]).slice(6), qte=()=>+(st.get('stock/'+sid)||{}).qte;
 const out=async n=>{const b=document.createElement('button');b.dataset.act='stk-go';b.dataset.id=sid;b.dataset.v='conso';document.body.appendChild(b);click(b);b.remove();await wait(150);
  const q=$('#sx-qte');if(!q)return;q.value=String(n);q.closest('form').requestSubmit();await wait(300);};
 const closeDr=async()=>{const cl=$('#dr-close');if(cl){click(cl);await wait(60);}};
 if(sk&&sid){const q0=qte();await out(2);await out(3);await closeDr();ok('two stock outputs remove both quantities',qte()===q0-5,q0+' → '+qte());}
 /* Factures : un numéro n’est jamais repris, même quand la dernière facture a été retirée (clôture de l’année) */
 const yr=today.slice(0,4), cnt=()=>+(((st.get('compta-reglages/ecole')||{}).numeros||{})[yr])||0, nOf=f=>f?+String(f.num).split('-').pop():0;
 const fact=async client=>{const b=document.createElement('button');b.dataset.act='ca-fact-new';document.body.appendChild(b);click(b);b.remove();await wait(150);
  const c=$('#cf-client');if(!c)return null;const f=c.closest('form');c.value=client;f.querySelector('[data-fl="0"][data-k="d"]').value='Formation';f.querySelector('[data-fl="0"][data-k="p"]').value='100,00';f.requestSubmit();await wait(400);await closeDr();
  const e=[...st.entries()].find(([p,v])=>p.startsWith('compta-factures/')&&v.client===client);return e?{id:e[0].slice(16),num:e[1].num}:null;};
 const drop=async f=>{if(f){await D.collection('compta-factures').doc(f.id).delete();await wait(200);}};
 let f2=null;
 if(cp){const f1=await fact('Test numéro 1');await drop(f1);f2=await fact('Test numéro 2');
  ok('an invoice created after the last one was removed gets a new number',!!f1&&!!f2&&nOf(f2)===nOf(f1)+1&&cnt()===nOf(f2),[f1&&f1.num,f2&&f2.num,cnt()].join(' · '));}
 /* La même chose avec l’incrément de la base (DB.inc) : celui du backend, sinon une imitation appliquée au moment de l’écriture */
 const own=typeof D.inc!=='function', col0=D.collection, doc0=D.doc, INC='__inc__';
 if(own){
  const has=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&(INC in v||Object.values(v).some(has));
  const apply=(t,s)=>{for(const k of Object.keys(s)){const v=s[k];if(!has(v))continue;if(INC in v){t[k]=(+t[k]||0)+v[INC];delete s[k];}else{if(!t[k]||typeof t[k]!=='object')t[k]={};apply(t[k],v);}}};
  const wrap=r=>Object.assign({},r,{update:async d=>{await wait(3);const cur=st.get(r.path);if(!cur)return r.update(d);const c=JSON.parse(JSON.stringify(d));apply(cur,c);return r.update(c);}});
  D.inc=n=>({[INC]:n});D.collection=p=>{const c=col0(p);return Object.assign({},c,{doc:id=>wrap(c.doc(id))});};D.doc=p=>wrap(doc0(p));
 }
 try{
  if(sk&&sid){const a=byId(skArts(),sid), q1=qte();
   await Promise.all([skApply(a,{qte:skQteBy(a,-1)},null,''),skApply(a,{qte:skQteBy(a,-2)},null,'')]);await wait(250);
   ok('two simultaneous stock outputs remove both quantities',qte()===q1-3,q1+' → '+qte());
   const q2=qte();await out(4);await closeDr();ok('a stock output with the database increment',qte()===q2-4,q2+' → '+qte());}
  if(cp){const f3=await fact('Test numéro 3');await drop(f3);const f4=await fact('Test numéro 4');
   ok('the invoice counter goes up with the database increment',!!f3&&!!f4&&nOf(f3)===nOf(f2)+1&&nOf(f4)===nOf(f3)+1&&cnt()===nOf(f4),[f3&&f3.num,f4&&f4.num,cnt()].join(' · '));
   await drop(f2);await drop(f4);}
 }finally{if(own){delete D.inc;D.collection=col0;D.doc=doc0;}}
 const ne=(window.__errs||[]).slice(e0);ok('no page error in the corrections',!ne.length,ne.slice(0,2).join(' | '));
}
/* Les outils de la Compta : tests/steps-compta.js */
if(cp&&window.__cpSteps) await window.__cpSteps({ok,wait,$,$$,click,menu,noErr});
}catch(err){R.push('ERROR '+(err&&err.stack||err));}
R.push('ERRS '+JSON.stringify(window.__errs||[]));
const p=document.createElement('pre');p.id='results';p.textContent=R.join('\n');document.body.appendChild(p);
})();
