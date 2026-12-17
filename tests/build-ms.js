// Construit les pages de test des absences signalées et de la messagerie (22-absences.js, 22-messagerie.js) :
//   test-ms-a.html  l’administration (sans compte : la page s’ouvre en administration)
//   test-ms-s.html  le compte d’Alexandre Beaulieu (élève, el-119-01), qui ne lit que ce qui le concerne
//   test-ms-t.html  le compte de Marie Leduc (enseignante, e-mleduc)
const fs=require('fs');const page=require('../outils/assembler.js').avecOptions();
const seed=JSON.parse(fs.readFileSync('seed-academy.json','utf8'));
const mk=(file,user,acct,deny,extra)=>{
  const sd=seed.concat(acct?[{path:'comptes/'+user.id,data:acct}]:[],extra||[]);
  fs.writeFileSync(file,'<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"></head><body><script>try{localStorage.clear()}catch(e){}'
    +(user?'window.__USER='+JSON.stringify(user)+';':'')+(deny||'')+'window.__SEED='+JSON.stringify(sd)+';</script><script>'+fs.readFileSync('mock.js','utf8')+'</script>'+page
    +'<script>'+fs.readFileSync('steps-messagerie.js','utf8')+'</script></body></html>');
};
const fe=seed.find(d=>d.path==='eleves/el-119-01').data, fm=seed.find(d=>d.path==='enseignants/e-mleduc').data;
const pj={};for(const d of seed) if(d.path.startsWith('presences/')&&d.data.statuts&&d.data.statuts['el-119-01']) pj[d.path.slice(10)]=d.data.statuts['el-119-01'];
mk('test-ms-a.html',null,null,'',[]);
mk('test-ms-s.html',{id:'u9',isOwner:false,canEdit:false,can:false},{role:'student',ref:'el-119-01',fiche:{nom:fe.nom,groupe:fe.groupe,numero:fe.numero,fonction:fe.fonction,naissance:'',parent:'',courriel:fe.courriel,telephone:fe.telephone,docs:fe.docs||{},service:fe.service||''}},
  "window.__DENY=['eleves','resultats','presences','candidatures','remplacements','disponibilites','dossiers-personnel','presences-personnel','comptes','certificats','dossiers-enpq'];window.__SELF_REF='el-119-01';",
  [{path:'presences-eleves/el-119-01',data:{j:pj,maj:'2026-10-08T12:00:00.000Z'}}]);
mk('test-ms-t.html',{id:'u8',isOwner:false,canEdit:false,can:true},{role:'teacher',ref:'e-mleduc',fiche:{nom:fm.nom,fonction:fm.fonction||'Enseignant',statut:fm.statut||'Actif',courriel:fm.courriel||'',telephone:''}});
