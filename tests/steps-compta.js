/* Compta : les outils (retards et rappels, frais de retard, abandons, attestations fiscales, rapprochement bancaire, export
   pour le comptable) et les frais des admissions. Appelé à la fin de steps-options.js quand la Compta est là (date du mock : 2026-10-09). */
window.__cpSteps=async({ok,wait,$,$$,click,menu})=>{
 const st=window.__store, e0=(window.__errs||[]).length;
 const ALL=pre=>[...st.entries()].filter(([k])=>k.startsWith(pre+'/')).map(([k,v])=>Object.assign({_id:k.slice(pre.length+1)},v));
 const act=async(a,ds)=>{const b=document.createElement('button');b.dataset.act=a;Object.assign(b.dataset,ds||{});document.body.appendChild(b);click(b);b.remove();await wait(250);};
 const closeDr=async()=>{const c=$('#dr-close');if(c){click(c);await wait(80);}};
 const printed=async fn=>{const p0=window.print;let got='';window.print=()=>{got=$('#print-root').innerHTML;window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));};await fn();await wait(500);window.print=p0;return got;};
 const saved=async fn=>{const C=window.claude||(window.claude={}), u0=C.use;let sv=null;C.use=async n=>n==='downloads'?{save:async o=>{sv=o;}}:u0?u0(n):null;await fn();await wait(350);C.use=u0;return sv?{name:sv.filename,txt:sv.data&&sv.data.text?await sv.data.text():String(sv.data)}:null;};
 const sub=async sel=>{$(sel).requestSubmit();await wait(450);};
 const El=id=>byId(S.data.eleves,id);
 {const r=$('[data-role=admin]');if(r){click(r);await wait(150);}}
 await menu();click($('#nav-compta'));await wait(250);
 ok('compta home: late payments counter',!!$('#cpd-retards')&&/retards de paiement/.test($('#cpd-retards').textContent)&&!!$('#cpd-retards [data-act=cpo-go]'));
 click($('#cpt-outils'));await wait(200);
 ok('tools page: five tools, late payments first',$$('#main [data-act=cpo-go], #heading [data-act=cpo-go]').length===5&&!!$('#cpo-retards')&&$$('#cpo-ret-el tbody tr').length>3&&!!$('#cpo-ret-f'));
 ok('late list: missed due date, last reminder, the student who left is not late',/2026/.test(($('#cpo-l-el-121-10')||{}).textContent||'')&&/25 sept/.test($('#cpo-l-el-121-10').textContent)&&!$('#cpo-l-el-123-04'));
 /* un rappel : copié, puis noté */
 {const n0=ALL('compta-rappels').length;let copied='';
  try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{copied=t;}},configurable:true});}catch(e){}
  await act('cpo-rp',{t:'el',id:'el-121-10'});
  ok('reminder text',/Rappel de paiement/.test($('#cpo-rp-txt').value)&&/Alexis Drouin/.test($('#cpo-rp-txt').value)&&/en retard/.test($('#cpo-rp-txt').value));
  click($('#cpo-rp-copy'));await wait(400);
  ok('reminder copied and noted',/Alexis Drouin/.test(copied)&&ALL('compta-rappels').length===n0+1&&ALL('compta-rappels').some(r=>r.eleve==='el-121-10'&&r.date==='2026-10-09'&&r.via==='copie'));
  const got=await printed(async()=>{click($('#cpo-rp-pr'));await wait(300);});
  ok('reminder printed and noted',/Rappel de paiement/.test(got)&&/Alexis Drouin/.test(got)&&ALL('compta-rappels').length===n0+2);
  await closeDr();}
 /* frais de retard : désactivés par défaut, puis une fois par échéance */
 ok('late fees off by default',!$('[id^=cpo-fee-]'));
 $('#cpo-rt-on').checked=true;$('#cpo-rt-m').value='25,00';await sub('[data-form=cpo-retard]');
 ok('late fees settings',(st.get('compta-reglages/ecole').retard||{}).on===true&&st.get('compta-reglages/ecole').retard.montant===2500&&!!$('#cpo-fee-el-121-10'));
 click($('#cpo-fee-el-121-10'));await wait(400);
 ok('late fee added once',ALL('compta').filter(x=>x.eleve==='el-121-10'&&x.type==='chg'&&x.retard&&x.ech==='2026-08-10'&&x.ttc===2500).length===1&&!$('#cpo-fee-el-121-10')&&/Frais de retard ajoutés/.test($('#cpo-l-el-121-10').textContent));
 /* abandon : la règle (mois commencés, pénalité), l’exemple, puis un abandon enregistré et annulé */
 {const c=cpRembCalc(El('el-119-01'),'2026-10-02');
  ok('refund rule: 3 months of 10, non-refundable fees, penalty',c.mois===3&&c.pen===5000&&c.retenu===727500&&c.credit===2350000-727500&&c.rembourse===1187500-727500,JSON.stringify([c.mois,c.pen,c.retenu,c.credit,c.rembourse]));
  const b=cpRembCalc(El('el-119-01'),'2026-08-01');ok('refund rule before the start: only the penalty',b.avant&&b.retenu===25000+5000,b.retenu);}
 ok('example dropout: account settled',cpFee(El('el-123-04')).solde===0&&cpFee(El('el-123-04')).etat==='paye'&&!!cpAb('el-123-04'));
 click($('#cpo-s-abandons'));await wait(200);
 ok('dropouts list',/Océane Blais/.test($('#cpo-ab-t').textContent)&&/à vérifier/i.test($('#cpo-ab-n').textContent));
 {const got=await printed(()=>act('cpo-ab-pr',{id:'el-123-04'}));ok('credit note printed',/Note de crédit et remboursement/.test(got)&&/Océane Blais/.test(got));}
 $('#cpo-ab-el').value='el-122-07';click($('#cpo-ab-go'));await wait(250);
 {const d=$('#cab-date');d.value='2026-10-02';d.dispatchEvent(new Event('change',{bubbles:true}));await wait(200);}
 ok('dropout window: proposed calculation',!!$('#cab-calc')&&$('#cab-ret').value==='7275,00'&&$('#cab-rmb').value==='4350,00',[$('#cab-ret')&&$('#cab-ret').value,$('#cab-rmb')&&$('#cab-rmb').value].join(' · '));
 await sub('[data-form=ca-abandon]');
 {const a=st.get('compta-abandons/el-122-07'), E=ALL('compta').filter(x=>x.eleve==='el-122-07'&&x.abandon);
  ok('dropout saved: credit note and refund',!!a&&a.retenu===727500&&a.credit===1622500&&a.rembourse===435000&&E.some(x=>x.type==='red'&&x.ttc===1622500)&&E.some(x=>x.type==='rmb'&&x.ttc===435000)&&cpFee(El('el-122-07')).solde===0&&!!$('#cp-ab-box'));
  await act('cpo-ab-undo',{id:'el-122-07'});
  ok('dropout cancelled',!st.get('compta-abandons/el-122-07')&&!ALL('compta').some(x=>x.eleve==='el-122-07'&&x.abandon)&&cpFee(El('el-122-07')).solde>0);}
 await closeDr();
 /* attestations fiscales : T2202 et Relevé 8 */
 {const a=cpFisc(El('el-119-01'),2026), b=cpFisc(El('el-119-01'),2027), o=cpFisc(El('el-123-04'),2026);
  ok('tax slips: months, sessions, eligible fees',a.mois===5&&a.sessions===1&&a.elig===1182500&&b.mois===6&&b.sessions===2&&b.elig===0&&o.mois===3&&o.elig===722500,JSON.stringify([a,b,o].map(x=>[x.mois,x.sessions,x.elig])));}
 click($('#cpo-s-fisc'));await wait(250);
 ok('tax slips page',$$('#cpo-fi-t tbody tr').length>40&&/pas la transmission officielle/.test($('#cpo-fi-n').textContent)&&$('#cpo-fi-y').value==='2026');
 $('#cpo-fi-fed').value='123456789RZ0001';$('#cpo-fi-qc').value='1234567890';await sub('[data-form=cpo-fisc]');
 ok('school numbers saved',(st.get('compta-reglages/ecole').fisc||{}).numFed==='123456789RZ0001'&&st.get('compta-reglages/ecole').fisc.tarifs.length===2);
 {const n=$$('#cpo-fi-t tbody tr').length, got=await printed(async()=>{click($('#cpo-fi-all'));await wait(300);});
  ok('tax slips printed in a batch',(got.match(/class="pr-page"/g)||[]).length===2*n&&/T2202/.test(got)&&/Relevé 8/.test(got)&&/pas le feuillet officiel/.test(got)&&/assurance sociale/.test(got)&&/123456789RZ0001/.test(got),(got.match(/class="pr-page"/g)||[]).length+' / '+n);}
 /* rapprochement bancaire */
 click($('#cpo-s-banque'));await wait(250);
 {const L=byId(S.data.cpBanque,'bk-ex3'), p=cpoProp(L,cpoBkUsed());
  ok('bank: example statement and proposal by name',$$('#cpo-bk-t tbody tr').length===3&&!!p&&p.x.eleve==='el-120-02'&&!!$('#cpo-bk-auto'));}
 click($('#cpo-bk-auto'));await wait(450);
 ok('bank: sure proposals matched',st.get('compta-banque/bk-ex3').statut==='rapproche'&&st.get('compta/'+st.get('compta-banque/bk-ex3').ecriture).eleve==='el-120-02'&&st.get('compta-banque/bk-ex4').ecriture==='ce097'&&st.get('compta-banque/bk-ex5').statut==='ouvert'&&/FRAIS DE SERVICE/.test($('#cpo-bk-t').textContent));
 {const t=$('#cpo-bk-txt');t.value='Date;Description;Débit;Crédit\n2026-09-30;FRAIS DE SERVICE MENSUELS;12,95;\n2026-10-05;VIREMENT RECU A DROUIN;;250,00\n06/10/2026;"CHEQUE 104; GARAGE";1 234,50;\n';t.dispatchEvent(new Event('input',{bubbles:true}));
  click($('#cpo-bk-read'));await wait(250);
  ok('bank: CSV read, columns found, duplicate skipped',!!$('#cpo-bk-prev')&&$('#cpo-bk-c-deb').value==='2'&&$('#cpo-bk-c-cre').value==='3'&&/2 lignes à importer/.test($('#cpo-bk-prev').textContent)&&/1 déjà importée/.test($('#cpo-bk-prev').textContent));
  const n0=ALL('compta-banque').length;click($('#cpo-bk-go'));await wait(500);
  const B=ALL('compta-banque');ok('bank: lines imported',B.length===n0+2&&B.some(l=>l.date==='2026-10-06'&&l.montant===-123450&&/CHEQUE 104; GARAGE/.test(l.libelle))&&B.some(l=>l.date==='2026-10-05'&&l.montant===25000)&&!$('#cpo-bk-prev'));
  const c=B.find(l=>l.montant===-123450);await act('cpo-bk-ign',{id:c._id});ok('bank: line ignored',st.get('compta-banque/'+c._id).statut==='ignore');
  await act('cpo-bk-undo',{id:'bk-ex1'});ok('bank: match undone',st.get('compta-banque/bk-ex1').statut==='ouvert'&&!st.get('compta-banque/bk-ex1').ecriture);
  const s=$('#cpo-bk-sel-bk-ex1');ok('bank: the entry is offered again',!!s&&[...s.options].some(o=>o.value==='ce093'));
  s.value='ce093';await act('cpo-bk-ok',{id:'bk-ex1'});ok('bank: matched by hand',st.get('compta-banque/bk-ex1').ecriture==='ce093');
  ok('bank: what is left',!!$('#cpo-bk-rest')&&/Ce qui reste/.test($('#cpo-bk-rest').textContent));}
 /* export pour le comptable */
 click($('#cpo-s-export'));await wait(200);
 {const L=cpoJournal('2026-08-10','2026-10-09'), d=sumC(L.map(l=>Math.round(+l[4]*100||0))), c=sumC(L.map(l=>Math.round(+l[5]*100||0)));
  ok('journal is balanced',L.length>100&&d===c&&L.some(l=>/4920/.test(l[2])&&/Océane/.test(l[3])),d+' / '+c);
  const j=await saved(()=>click($('#cpo-x-jrn')));
  ok('journal export',!!j&&/pompiernote-journal-general-2026-08-10-au-2026-10-09\.csv/.test(j.name)&&/Pièce;Compte;Libellé;Débit;Crédit/.test(j.txt)&&/1010 Banque/.test(j.txt),j&&j.name);
  const f=await saved(()=>click($('#cpo-x-fact'))), p=await saved(()=>click($('#cpo-x-pay')));
  ok('invoices and payments export',!!f&&/F-2026-001/.test(f.txt)&&/Notes de crédit/.test(f.txt)&&!!p&&/Remboursement/.test(p.txt)&&/-4350\.00/.test(p.txt));}
 /* frais d’une admission : facture d’admission, puis inscription et plan de scolarité ; le paiement suit l’élève */
 {const F=()=>ALL('compta-factures').filter(f=>f.admission==='adm-ex-4');
  goPage('admissions');S.pg.ad='adm-ex-4';render();await wait(250);
  ok('admission: fees panel',!!$('#cpa-panel')&&!!$('#cpa-adm')&&!$('#cpa-plan'));
  click($('#cpa-adm'));await wait(250);await sub('[data-form=ca-adm-frais]');
  const a1=F()[0];ok('admission invoice',F().length===1&&a1.frais==='admission'&&a1.lignes[0].p===5000&&a1.statut==='envoyee'&&a1.client==='Jade Fortin');
  await db.collection('admissions').doc('adm-ex-4').update({statut:'acceptee'});await wait(250);render();await wait(100);
  ok('admission accepted: plan offered',!!$('#cpa-plan')&&!$('#cpa-adm'));
  click($('#cpa-plan'));await wait(250);
  ok('plan: amounts from the settings',$('#cpa-m-inscription').value==='200,00'&&$('#cpa-m-scol1').value==='11625,00'&&$('#cpa-m-scol2').value==='11625,00');
  await sub('[data-form=ca-adm-frais]');
  const N=F().map(f=>+String(f.num).split('-').pop()).sort((x,y)=>x-y);
  ok('plan: three invoices, numbers in a row',F().length===4&&['inscription','scol1','scol2'].every(k=>F().some(f=>f.frais===k))&&N.every((n,i)=>!i||n===N[i-1]+1)&&+(((st.get('compta-reglages/ecole')||{}).numeros||{})['2026'])===N[3],N.join(','));
  await act('ca-fact',{id:a1._id});$('[data-form=ca-fact-pay]').requestSubmit();await wait(400);await closeDr();
  ok('admission invoice paid',ALL('compta').some(x=>x.facture===a1._id&&x.admission==='adm-ex-4'&&x.ttc===5000&&x.poste==='frais'));
  S.pg.ad='adm-ex-4';render();await wait(100);const g=$('#ad-classe-adm-ex-4');g.value='c120';click($('#ad-creer'));await wait(500);
  const eid=st.get('admissions/adm-ex-4').eleve;
  ok('the payment follows the new student',!!eid&&cpFee(El(eid)).paid===5000&&cpFEl(byId(S.data.factures,a1._id))===eid,eid);}
 await menu();
 const ne=(window.__errs||[]).slice(e0);ok('no page error in the compta tools',!ne.length,ne.slice(0,2).join(' | '));
};
