// Pages de test de la liste d’attente, du tableau de bord et des signatures (steps-cs.js) :
//   test-cs.html    l’administration (sans compte : la page s’ouvre en administration)
//   test-cs-e.html  le compte d’Alexandre Beaulieu (élève, el-119-01) : il signe le code de conduite dans son espace
//   test-cs-t.html  le compte de Marie Leduc (enseignante, e-mleduc) : elle signe l’engagement de confidentialité
//   test-cs-c.html  un candidat à qui une place est offerte (écran de connexion, site/connexion.js)
const fs=require('fs');const rd=f=>fs.readFileSync(f,'utf8');
const page=require('../outils/assembler.js').avecOptions(), steps=rd('steps-cs.js');
const seed=JSON.parse(rd('seed-academy.json'));
const mk=(file,user,acct,deny)=>{const sd=seed.concat(acct?[{path:'comptes/'+user.id,data:acct}]:[]);
  fs.writeFileSync(file,'<!doctype html><html lang="fr"><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"></head><body><script>try{localStorage.clear()}catch(e){}'
    +(user?'window.__USER='+JSON.stringify(user)+';':'')+(deny||'')+'window.__SEED='+JSON.stringify(sd)+';</script><script>'+rd('mock.js')+'</script>'+page+'<script>'+steps+'</script></body></html>');};
mk('test-cs.html',null,null);
const fe=seed.find(d=>d.path==='eleves/el-119-01').data, fm=seed.find(d=>d.path==='enseignants/e-mleduc').data;
mk('test-cs-e.html',{id:'u9',isOwner:false,canEdit:false,can:false},{role:'student',ref:'el-119-01',fiche:{nom:fe.nom,groupe:fe.groupe,numero:fe.numero,fonction:fe.fonction,naissance:'',parent:'',courriel:fe.courriel,telephone:fe.telephone,docs:fe.docs||{},service:fe.service||''}},
  "window.__DENY=['eleves','resultats','presences','candidatures','remplacements','disponibilites','dossiers-personnel','presences-personnel','comptes','certificats','dossiers-enpq','admissions'];window.__SELF_REF='el-119-01';");
mk('test-cs-t.html',{id:'u8',isOwner:false,canEdit:false,can:true},{role:'teacher',ref:'e-mleduc',fiche:{nom:fm.nom,fonction:fm.fonction||'Enseignant',statut:fm.statut||'Actif',courriel:fm.courriel||'',telephone:''}});
// le candidat : écran de connexion réel (site/connexion.js) et service de connexion simulé (mock-auth.js)
const RT=fs.existsSync('../site/connexion.js')?'../site/connexion.js':'site-connexion.js';
const pub=(seed.find(d=>d.path==='config/public')||{data:{}}).data;
const cand=Object.assign({},seed.find(d=>d.path==='admissions/adm-ex-7').data,{courriel:'sarah@academie.test'});delete cand.exemple;
const sc={users:[{uid:'u-sarah',email:'sarah@academie.test',pw:'sarah1'}],store:seed.filter(d=>!d.path.startsWith('comptes/')&&!d.path.startsWith('admissions/')).concat([{path:'config/public',data:pub},{path:'config/proprietaire',data:{uid:'u-own',cree:'2026-08-01T12:00:00Z'}},{path:'admissions/u-sarah',data:cand},{path:'profils/u-sarah',data:{nom:'Sarah Dubé',courriel:'sarah@academie.test'}}]),signedIn:'u-sarah',installEmail:''};
fs.writeFileSync('test-cs-c.html','<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caserne-École</title></head><body><script>try{localStorage.clear()}catch(e){}window.__SCENARIO="cs-cand";window.__AUTH_SEED='+JSON.stringify(sc)+';</script><script>'+rd(RT)+'</script><script>'+rd('mock-auth.js')+'</script>'+page+'<script>'+steps+'</script></body></html>');
