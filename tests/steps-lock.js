(async()=>{
const R=[];const ok=(name,cond,info)=>R.push((cond?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+info:''));
const wait=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const click=el=>{if(!el)throw new Error('missing element');el.click();};
try{
await wait(900);
const U=window.__USER;
if(U.id==='u9'){
  /* son espace à lui (27-eleve.js), dans une ombre ; il ne lit que ses propres documents */
  const E=()=>$('#ee')&&$('#ee').shadowRoot, q=s=>E()?E().querySelector(s):null, qq=s=>E()?[...E().querySelectorAll(s)]:[];
  const onglet=async k=>{click(q('[data-vue='+k+']'));await wait(200);};
  const carte=t=>qq('#vue .carte').find(c=>{const h=c.querySelector('h2');return h&&t.test(h.textContent);});
  const st=p=>[...window.__store.entries()].filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>Object.assign({id:k.slice(p.length+1)},v));
  ok('locked student role',document.body.classList.contains('ee-on')&&!!q('.bandeau')&&q('#apercu').hidden&&/Bonjour Alexandre/.test(q('#vue h1').textContent)&&qq('#vue .cc').length>0,(q('#vue h1')||{}).textContent);
  ok('student name in header',/Alexandre Beaulieu/.test(q('#qui').textContent)&&!q('[data-role]')&&!!q('[data-sortir]')===!!window.__AUTH,q('#qui').textContent);
  ok('no admin nav',getComputedStyle($('.app')).display==='none'&&qq('#onglets button').length===5&&!q('#ap-eleve'));
  ok('student avatar photo',!!q('#qui img.av'));
  await onglet('moi');
  ok('student own profile',/Alexandre Beaulieu/.test(q('#vue .ident').textContent)&&/Capitaine/.test(q('#vue .ident').textContent)&&/Classe 119/.test(q('#vue').textContent)&&/Marie Leduc/.test(q('#vue .ident').textContent));
  ok('student own admission documents (from the account fiche)',/7 sur 7/.test(q('#moi-documents').textContent),q('#moi-documents').textContent.slice(0,60));
  ok('student presences from own copy',qq('#vue .cal i.P').length>20&&/\d+ %/.test(q('#moi-presences .tuile .val').textContent),qq('#vue .cal i.P').length);
  ok('student sees only own equipment and account',!!q('#moi-equipement')&&/Casque de pompier/.test(q('#moi-equipement').textContent)&&/Habit de combat/.test(q('#moi-equipement').textContent)&&!!q('#moi-frais')&&/\$/.test(q('#moi-frais').textContent));
  await onglet('examens');
  click(q('[data-tous-res]'));await wait(150);
  ok('student sees own results without the class list',/Mes résultats/.test(q('#feuille').textContent)&&qq('#feuille .puce.ok').length>=5,qq('#feuille .puce').length);
  click(q('[data-fermer]'));await wait(80);
  await onglet('formation');
  {const g=carte(/Grilles pratiques/);ok('student formation: own carnet',!!g&&g.querySelectorAll('.ligne').length===11&&/Réussie/.test(g.textContent)&&!!q('#vue .avis'),g&&g.querySelectorAll('.ligne').length);}
  ok('student reads only own formation documents',(window.__subs||[]).includes('evaluations?eleve==el-119-01')&&(window.__subs||[]).includes('ex-tentatives?eleve==el-119-01')&&!(window.__subs||[]).includes('evaluations')&&(window.__subs||[]).includes('questions-cles?entr==true')&&!(window.__subs||[]).includes('questions-cles'),(window.__subs||[]).filter(s=>/eval|tent/.test(s)).join(','));
  {const c=carte(/^Certificats/);ok('student own certificates',!!c&&c.querySelectorAll('.ligne').length===5&&/Valide/.test(c.textContent));}
  {const c=carte(/Dossier pour l’ENPQ/);ok('student own ENPQ file',!!c&&/3 sur 3/.test(c.textContent));}
  ok('student has no class data',!$('[data-act=x-rep]')&&!$('.xm-tile')&&!$('#nav-eleves'));
  /* ce que l’élève fait : signer une évaluation, faire un examen blanc */
  {const b=q('#vue .avis [data-eval]'), id=b&&b.dataset.eval;click(b);await wait(150);click(q('[data-signer]'));await wait(400);
   ok('student signs (only the signature changes)',!!id&&!!(window.__store.get('evaluations/'+id).sig||{}).el&&!!window.__store.get('evaluations/'+id).sig.ev&&!!q('#signe-ok'));
   click(q('[data-fermer]'));await wait(80);}
  await onglet('examens');
  {const b=q('#vue .ta [data-blanc]'), ex=b&&b.dataset.blanc;click(b);await wait(150);click(q('[data-demarrer]'));await wait(400);
   const t=st('ex-tentatives').find(x=>x.eleve==='el-119-01'&&x.exam===ex&&!x.fin);
   ok('student starts a practice exam',!!t&&t.groupe==='c119'&&/Question 1 sur/.test(q('#feuille').textContent),ex);
   click(q('#feuille input[name=qr][value="0"]'));await wait(200);click(q('[data-remettre=demander]'));await wait(80);click(q('[data-remettre=oui]'));await wait(400);
   const t2=t&&window.__store.get('ex-tentatives/'+t.id);
   ok('student hands it in, without writing a grade',!!t2&&!!t2.fin&&t2.pct==null&&t2.score==null&&!!q('#score')&&/attente de correction/i.test(q('#feuille').textContent));
   ok('student has only the training answers',Object.keys(S.data.cles||{}).length>0&&Object.values(S.data.cles||{}).every(k=>k.entr===true));
   click(q('[data-fermer]'));await wait(80);}
  ok('no errors in the student space',!(window.__errs||[]).length,JSON.stringify(window.__errs));
}else{
  ok('locked teacher role',/enseignant/i.test($('#ws-label').textContent)&&!$('#sel-teacher')&&$('.roles').hidden,$('#ws-label').textContent);
  ok('teacher name in menu',/Philippe Roy/.test($('#person').textContent));
  click($('#nav-profil'));await wait(150);
  ok('teacher own profile',/Philippe Roy/.test($('#pf-name').textContent)&&/Classe 120/.test($('#main').textContent)&&!$('#pf-who'),$('#main').textContent.replace(/\s+/g,' ').slice(0,200));
  ok('teacher pay panel',!!$('#pf-paie')&&/Ce mois-ci/.test($('#pf-paie').textContent)&&/Aucun relevé/.test($('#pf-paie').textContent));
}
}catch(e){R.push('ERROR '+e.message+' '+e.stack);}
R.push('ERRS '+JSON.stringify(window.__errs));
const pre=document.createElement('pre');pre.id='results';pre.textContent=R.join('\n');document.body.appendChild(pre);
})();
