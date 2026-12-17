/* Absences signalées (22-absences.js) et messagerie (22-messagerie.js) : administration, élève (son espace), enseignante */
(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
const st=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
const doc=p=>window.__store.get(p);
const setVal=(el,v)=>{if(!el)throw new Error('missing field');el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
const submit=f=>{if(!f)throw new Error('missing form');f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));};
const K6='k119-m08_a20261006am_2026-10-06';
try{
await wait(900);
const U=window.__USER;
if(!U){
  /* ---------- administration ---------- */
  ok('menu: Messages with unread count',!!$('#nav-messages')&&($('#nav-messages .nav-todo')||{}).textContent==='2',($('#nav-messages')||{}).textContent);
  ok('menu: pending absences on Élèves',/2 absences/.test(($('#nav-eleves .nav-todo')||{}).textContent||''),($('#nav-eleves')||{}).textContent);
  ok('only own conversations are read (not el ↔ en)',S.data.convs.length===3&&!S.data.convs.some(c=>c.id==='el:el-119-01__en:e-mleduc'),S.data.convs.map(c=>c.id).join(','));
  {const N=notifs();ok('bell: absences and messages',N.some(n=>n.title==='Absences signalées'&&/2 demandes/.test(n.text))&&N.filter(n=>/^ms:/.test(n.id)).length===2,N.map(n=>n.title).join(' | '));}
  ok('pairs allowed',msPaire('admin','el:x')&&msPaire('admin','en:y')&&msPaire('el:x','en:y')&&!msPaire('el:x','el:z')&&!msPaire('en:x','en:y')&&!msPaire('admin','admin')&&!msPaire('admin','svc:x'));

  /* la page Absences, onglet d’Élèves et personnel */
  goPage('absences');await wait(250);
  ok('absences page in the Élèves tabs',/Absences/.test($('#heading').textContent)&&$$('.ab-card').length===2&&!!$('#ab-ab-ex-2')&&!!$('#ab-ab-ex-3'),$$('.ab-card').length);
  ok('request details shown',/Gastro/.test($('#ab-ab-ex-2').textContent)&&/Maladie/.test($('#ab-ab-ex-2').textContent)&&/Billet à remettre/.test($('#ab-ab-ex-2').textContent)&&/Retard/.test($('#ab-ab-ex-3').textContent));
  setVal($('#ab-note-ab-ex-2'),'Billet du médecin attendu lundi.');
  click($('#ab-ok-ab-ex-2'));await wait(500);
  {const a=doc('absences/ab-ex-2'), p=doc('presences/'+K6), c=doc('presences-eleves/el-119-03');
   ok('accept: request accepted with the note',a.statut==='acceptee'&&a.note==='Billet du médecin attendu lundi.'&&!!a.decideLe&&!!a.decidePar,JSON.stringify(a).slice(0,200));
   ok('accept: attendance becomes M (excused), others unchanged',p.statuts['el-119-03']==='M'&&p.statuts['el-119-01']==='P'&&p.statuts['el-119-06']==='R',JSON.stringify(p.statuts));
   ok('accept: the student copy follows',!!c&&c.j&&c.j[K6]==='M',JSON.stringify(c||{}).slice(0,120));}
  ok('accepted request leaves the pending list',!$('#ab-ab-ex-2')&&$$('.ab-card').length===1);
  click($('#ab-ko-ab-ex-3'));await wait(400);
  ok('refuse a late arrival: no attendance written',doc('absences/ab-ex-3').statut==='refusee'&&!doc('presences/k119-m04_a20261014am_2026-10-14'));
  click($('#abf-refusee'));await wait(150);
  ok('filter: refused',$$('.ab-card').length===2&&!!$('#ab-ab-ex-4')&&/règlement/.test($('#ab-ab-ex-4').textContent));
  click($('#abf-acceptee'));await wait(150);
  ok('filter: accepted',$$('.ab-card').length===2&&!!$('#ab-ab-ex-1')&&/Billet remis le/.test($('#ab-ab-ex-1').textContent));
  setVal($('#ab-remis-ab-ex-2'),'2026-10-09');click($('#ab-remis-ok-ab-ex-2'));await wait(300);
  ok('note the doctor’s note handed in',doc('absences/ab-ex-2').billetRemis==='2026-10-09');
  ok('rate still counts M as set in Paramètres',rateOf({P:1,A:0,R:0,M:1,n:2})===(cfg().motivePresent===true?100:50));

  /* l’enseignante de la séance voit la justification dans sa feuille de présences */
  {const s=findSess('2026-10-06',K6), t=s&&s.tch[0];
   if(t){setRole('teacher');S.teacher=t;render();await wait(150);openSession(K6,'2026-10-06');await wait(300);
     ok('teacher sheet shows the excused absence',!!$('#ab-att-el-119-03')&&/justifiée/.test($('#ab-att-el-119-03').textContent),($('#drawer')||{}).textContent&&$('#drawer').textContent.slice(0,80));
     ok('teacher sheet: M is selected',$('#ab-el-119-03-M')&&$('#ab-el-119-03-M').getAttribute('aria-pressed')==='true');
     closeDrawer(true);ok('teacher in preview cannot write messages',msMoi()==='en:'+t&&!msPeut());
     setRole('admin');await wait(200);}
   else ok('session has a teacher',false,JSON.stringify(s&&s.tch));}

  /* Messages */
  goPage('messages');await wait(250);
  ok('messages page: three conversations, two unread',$$('#ms-convs .ms-conv').length===3&&$$('#ms-convs .ms-conv.nonlu').length===2);
  click($('[data-id="admin__el:el-119-03"]'));await wait(400);
  ok('thread shows the message',$$('#ms-ms .ms-m').length===1&&/billet du médecin/.test($('#ms-ms').textContent));
  ok('opening marks it read',!!(doc('conversations/admin__el:el-119-03').lu||{}).admin&&($('#nav-messages .nav-todo')||{}).textContent==='1',JSON.stringify(doc('conversations/admin__el:el-119-03').lu));
  const txt='Merci Thomas, bon rétablissement. Gardez le billet pour lundi.';
  $('#ms-texte').value=txt;submit($('[data-form="ms-rep"]'));await wait(500);
  {const m=st('messages').find(x=>x.texte===txt), c=doc('conversations/admin__el:el-119-03');
   ok('reply sent',!!m&&m.de==='admin'&&m.conv==='admin__el:el-119-03'&&m.a==='admin'&&m.b==='el:el-119-03'&&typeof m.ms==='number'&&!!m.deNom,JSON.stringify(m||{}).slice(0,200));
   ok('conversation updated',c.dernier.de==='admin'&&c.dernier.apercu===txt&&$('#ms-texte').value==='');
   ok('reply in the thread',$$('#ms-ms .ms-m.moi').length===1&&!!$('#ms-ms [data-ms="retirer"]'));
   ok('history keeps no message text',!JSON.stringify(window.__store.get('journal')||'').includes(txt)&&!JSON.stringify([...window.__store.entries()].filter(([k])=>k.startsWith('journal/'))).includes(txt)&&!JSON.stringify(JR.out||{}).includes(txt));
   click($('#ms-ms [data-ms="retirer"]'));await wait(400);
   ok('withdraw within 5 minutes',doc('messages/'+m.id).retire===true&&doc('messages/'+m.id).texte===''&&/Message retiré/.test($('#ms-ms').textContent));}
  ok('a too long message is refused',await msEnvoyer('el:el-119-03','x'.repeat(2001))==='');
  click($('#ms-nouveau'));await wait(150);
  ok('new message: staff and students, no admin',!!$('#ms-dest option[value="en:e-proy"]')&&!!$('#ms-dest option[value="el:el-120-01"]')&&!$('#ms-dest option[value="admin"]'));
  $('#ms-dest').value='en:e-proy';$('#ms-new-t').value='Bonjour Philippe, pouvez-vous me confirmer vos disponibilités de novembre ?';submit($('[data-form="ms-new"]'));await wait(500);
  {const c=doc('conversations/admin__en:e-proy');
   ok('new conversation created',!!c&&c.a==='admin'&&c.b==='en:e-proy'&&c.noms['en:e-proy']==='Philippe Roy'&&S.pg.cv==='admin__en:e-proy'&&$$('#ms-ms .ms-m').length===1);}

  /* l’aperçu de l’espace élève : les cartes sont là, rien ne s’écrit */
  setRole('student');S.student='el-119-01';render();await wait(400);
  {const r=$('#ee').shadowRoot, q=s=>r.querySelector(s);
   ok('student preview: cards and messages button',!!q('#ee-absences')&&!!q('#ee-msg-carte')&&!!q('#ee-messages'));
   click(q('#ee-ab-signaler'));await wait(150);
   ok('student preview: form opens',!!q('#f-ab')&&q('#ab-se').querySelectorAll('input').length>=0);
   const n=st('absences').length;submit(q('#f-ab'));await wait(300);
   ok('student preview: nothing written',st('absences').length===n);
   click(q('[data-fermer]'));await wait(80);}
  setRole('service');await wait(200);
  ok('fire department: no messaging',!$('#nav-messages')&&msMoi()===''||S.role!=='service');
  setRole('admin');await wait(150);
}else if(U.id==='u9'){
  /* ---------- l’élève, son compte ---------- */
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null, qq=s=>E()?[...E().querySelectorAll(s)]:[];
  ok('student reads only own requests',(window.__subs||[]).includes('absences?eleve==el-119-01')&&!(window.__subs||[]).includes('absences'),(window.__subs||[]).filter(s=>/abs|conv|mess/.test(s)).join(','));
  ok('student reads only own conversations',(window.__subs||[]).includes('conversations?a==el:el-119-01')&&(window.__subs||[]).includes('conversations?b==el:el-119-01')&&!(window.__subs||[]).includes('conversations'));
  ok('home: absences card with the late arrival',!!q('#ee-absences')&&/Retard/.test(q('#ee-absences').textContent)&&/En attente/.test(q('#ee-absences').textContent));
  ok('header: messages button with 1 unread',!!q('#ee-messages')&&(q('#ee-messages .pastille')||{}).textContent==='1'&&qq('#onglets button').length===5);
  /* signaler une absence */
  click(q('#ee-ab-signaler'));await wait(150);
  setVal(q('#ab-du'),'2026-10-13');await wait(80);setVal(q('#ab-au'),'2026-10-13');await wait(80);
  ok('form lists the day’s sessions',qq('#ab-se input[name=ab-se]').length===2&&qq('#ab-se input:checked').length===2,qq('#ab-se input').length);
  q('#ab-motif').value='autre';q('#ab-motif').dispatchEvent(new Event('change',{bubbles:true}));submit(q('#f-ab'));await wait(200);
  ok('“Other” needs an explanation',!!q('#ab-err')&&/Expliquez/.test(q('#ab-err').textContent));
  q('#ab-motif').value='medical';q('#ab-motif').dispatchEvent(new Event('change',{bubbles:true}));
  setVal(q('#ab-expl'),'Rendez-vous chez le dentiste.');q('#ab-billet').checked=true;q('#ab-billet').dispatchEvent(new Event('change',{bubbles:true}));
  submit(q('#f-ab'));await wait(500);
  {const a=st('absences').find(x=>x.eleve==='el-119-01'&&x.du==='2026-10-13');
   const keys=['eleve','nom','groupe','type','motif','explication','billet','seances','du','au','statut','cree','maj'];
   ok('request written',!!a&&a.statut==='attente'&&a.motif==='medical'&&a.billet===true&&a.seances.length===2&&a.groupe==='c119'&&a.type==='absence',JSON.stringify(a||{}).slice(0,300));
   ok('only the fields the rules allow',!!a&&Object.keys(a).filter(k=>k!=='id').every(k=>keys.includes(k)));
   ok('confirmation shown',!!q('#ab-envoye'));
   click(q('#feuille [data-x="ab-mes"]'));await wait(200);
   ok('my requests list',qq('#feuille .x-demande').length===2&&/dentiste/.test(q('#feuille').textContent));
   click(q('#feuille [data-x="ab-annuler"][data-xv="'+a.id+'"]'));await wait(500);
   ok('cancel a pending request',doc('absences/'+a.id).statut==='annulee');}
  click(q('[data-fermer]'));await wait(100);
  /* une séance de l’horaire : le bouton, ou la demande déjà faite */
  {const b=qq('#vue .cc[data-seance]').find(x=>x.dataset.seance==='k119-m04_a20261014am_2026-10-14')||qq('#vue .cc[data-seance]')[0];click(b);await wait(150);
   ok('session sheet: signal or see the request',!!q('#ee-ab-seance')||!!q('#ee-ab-seance-btn'));
   click(q('[data-fermer]'));await wait(80);}
  /* messages */
  click(q('#ee-messages'));await wait(200);
  ok('messages: two conversations',qq('#ee-convs .x-conv').length===2&&qq('#ee-convs .x-conv.nonlu').length===1);
  ok('can write to the administration and own teachers only',!!q('#ee-ms-admin')&&!!q('#ee-ms-ens option[value="en:e-mleduc"]')&&!qq('#ee-ms-ens option').some(o=>/^el:/.test(o.value)));
  click(q('#ee-convs [data-xv="admin__el:el-119-01"]'));await wait(500);
  ok('thread: two messages',qq('#ee-fil .x-m').length===2&&/embarcation/.test(q('#ee-fil').textContent),qq('#ee-fil .x-m').length);
  ok('opening marks it read',!!(doc('conversations/admin__el:el-119-01').lu||{})['el:el-119-01']&&doc('conversations/admin__el:el-119-01').lu['el:el-119-01']>='2026-10-08T13:20:00.000Z');
  q('#ee-ms-t').value='Merci, je l’apporte vendredi.';submit(q('#f-ms'));await wait(600);
  {const m=st('messages').find(x=>x.texte==='Merci, je l’apporte vendredi.');
   ok('student reply sent',!!m&&m.de==='el:el-119-01'&&m.conv==='admin__el:el-119-01'&&Object.keys(m).filter(k=>k!=='id').every(k=>['conv','a','b','de','deNom','texte','le','ms'].includes(k)),JSON.stringify(m||{}).slice(0,200));
   ok('thread updated live',qq('#ee-fil .x-m').length===3&&q('#ee-ms-t').value==='');}
  ok('student cannot write to another student',await msEnvoyer('el:el-119-02','Salut')===''&&!doc('conversations/el:el-119-01__el:el-119-02'));
  click(q('[data-x="ms-liste"]'));await wait(150);
  /* écrire à un enseignant : la conversation naît avec le premier message */
  q('#ee-ms-ens').value='en:e-mleduc';click(q('[data-x="ms-ecrire"][data-xv=""]'));await wait(300);
  ok('teacher thread opens',qqLen(qq('#ee-fil .x-m'))===2);
  click(q('[data-fermer]'));await wait(80);
  ok('no errors in the student space',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}else{
  /* ---------- l’enseignante ---------- */
  ok('teacher menu: Messages with 1 unread',!!$('#nav-messages')&&($('#nav-messages .nav-todo')||{}).textContent==='1',($('#nav-messages')||{}).textContent);
  ok('teacher bell: the message',notifs().some(n=>/^ms:el:el-119-01__en:e-mleduc/.test(n.id)));
  click($('#nav-messages'));await wait(250);
  ok('teacher conversations',$$('#ms-convs .ms-conv').length===2&&!$('#ms-apercu'));
  click($('[data-id="el:el-119-01__en:e-mleduc"]'));await wait(400);
  ok('teacher thread',$$('#ms-ms .ms-m').length===2);
  $('#ms-texte').value='Très bien, à mercredi.';submit($('[data-form="ms-rep"]'));await wait(500);
  ok('teacher reply',st('messages').some(x=>x.texte==='Très bien, à mercredi.'&&x.de==='en:e-mleduc'));
  click($('#ms-nouveau'));await wait(150);
  ok('teacher writes to the administration and students, not to teachers',!!$('#ms-dest option[value="admin"]')&&!!$('#ms-dest option[value="el:el-119-01"]')&&!$('#ms-dest option[value^="en:"]'));
  ok('no errors for the teacher',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
function qqLen(a){return a.length;}
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
