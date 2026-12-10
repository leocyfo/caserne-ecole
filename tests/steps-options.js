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
ok('student file tabs',$$('.dos-tab').length===(sk?6:5)&&!!$('#fi-tab-equipement')===sk&&!!$('#fi-tab-documents'));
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
 ok('stock page',!!$('#sk-dash')&&$$('#nav [data-k=sk]').length===13&&!!$('#skd-out'));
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
 ok('compta page',!!$('#cpt-dash')&&$$('#nav [data-k=cp]').length===9&&!!$('#main .kpi'));
 for(const t of $$('#nav [data-k=cp]').map(b=>b.id)){click($('#'+t));await wait(70);}
 noErr('every compta section opens');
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
}catch(err){R.push('ERROR '+(err&&err.stack||err));}
R.push('ERRS '+JSON.stringify(window.__errs||[]));
const p=document.createElement('pre');p.id='results';p.textContent=R.join('\n');document.body.appendChild(p);
})();
