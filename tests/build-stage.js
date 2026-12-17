// Pages de test des stages et du bulletin (steps-stages.js) : l’administration (test-stage.html), un compte élève
// (test-stage-e.html) et un compte « Service incendie » (test-stage-s.html)
const fs=require('fs');const page=require('../outils/assembler.js').avecOptions();
const seed=JSON.parse(fs.readFileSync('seed-academy.json','utf8'));
const mk=(file,user,acct,deny)=>{const sd=acct?seed.concat([{path:'comptes/'+user.id,data:acct}]):seed;
fs.writeFileSync(file,'<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"></head><body><script>try{localStorage.clear()}catch(e){}'+(user?'window.__USER='+JSON.stringify(user)+';':'')+(deny||'')+'window.__SEED='+JSON.stringify(sd)+';</script><script>'+fs.readFileSync('mock.js','utf8')+'</script>'+page+'<script>'+fs.readFileSync('steps-stages.js','utf8')+'</script></body></html>');};
mk('test-stage.html',null,null);
const fe=seed.find(d=>d.path==='eleves/el-119-01').data;
const pj={};for(const d of seed) if(d.path.startsWith('presences/')&&d.data.statuts&&d.data.statuts['el-119-01']) pj[d.path.slice(10)]=d.data.statuts['el-119-01'];
seed.push({path:'presences-eleves/el-119-01',data:{j:pj,maj:'2026-10-08T12:00:00.000Z'}});
const deny="window.__DENY=['eleves','resultats','presences','candidatures','remplacements','disponibilites','dossiers-personnel','presences-personnel','comptes','certificats','dossiers-enpq'];";
mk('test-stage-e.html',{id:'u9',isOwner:false,canEdit:false,can:false},{role:'student',ref:'el-119-01',fiche:{nom:fe.nom,groupe:fe.groupe,numero:fe.numero,fonction:fe.fonction,naissance:'',parent:'',courriel:fe.courriel,telephone:fe.telephone,docs:fe.docs||{},service:fe.service||''}},deny+"window.__SELF_REF='el-119-01';");
mk('test-stage-s.html',{id:'u7',isOwner:false,canEdit:false,can:false},{role:'service',ref:'s-stjerome',fiche:{nom:'Luc Fortin'}},deny);
