// Construit les pages de test des diplômés, des offres d’emploi et des sondages anonymes (22-emploi.js, 22-sondages.js) :
//   test-em-a.html  l’administration (sans compte : la page s’ouvre en administration)
//   test-em-e.html  le compte d’Alexandre Beaulieu (élève, el-119-01) : son emploi, les offres, un sondage ouvert
//   test-em-s.html  un compte « Service incendie » (s-stjerome) : ses offres
//   test-em-t.html  le compte de Marie Leduc (enseignante, e-mleduc) : le résumé partagé de son sondage
const fs=require('fs');const page=require('../outils/assembler.js').avecOptions();
const seed=JSON.parse(fs.readFileSync('seed-academy.json','utf8'));
const mk=(file,user,acct,deny,extra)=>{
  const sd=seed.concat(acct?[{path:'comptes/'+user.id,data:acct}]:[],extra||[]);
  fs.writeFileSync(file,'<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"></head><body><script>try{localStorage.clear()}catch(e){}'
    +(user?'window.__USER='+JSON.stringify(user)+';':'')+(deny||'')+'window.__SEED='+JSON.stringify(sd)+';</script><script>'+fs.readFileSync('mock.js','utf8')+'</script>'+page
    +'<script>'+fs.readFileSync('steps-emploi.js','utf8')+'</script></body></html>');
};
const fe=seed.find(d=>d.path==='eleves/el-119-01').data, fm=seed.find(d=>d.path==='enseignants/e-mleduc').data;
const pj={};for(const d of seed) if(d.path.startsWith('presences/')&&d.data.statuts&&d.data.statuts['el-119-01']) pj[d.path.slice(10)]=d.data.statuts['el-119-01'];
const deny="window.__DENY=['eleves','resultats','presences','candidatures','remplacements','disponibilites','dossiers-personnel','presences-personnel','comptes','certificats','dossiers-enpq','diplomes','sondages-reponses','sondages-resultats'];";
mk('test-em-a.html',null,null,'',[]);
/* l’élève : son suivi d’emploi (en recherche), un sondage ouvert de sa classe et un autre d’une autre classe */
const Q=[{id:'q1',type:'echelle',t:'L’instructeur explique clairement.'},{id:'q2',type:'choix',t:'Le rythme',choix:['Trop lent','Correct','Trop rapide']},{id:'q3',type:'texte',t:'Un commentaire'}];
mk('test-em-e.html',{id:'u9',isOwner:false,canEdit:false,can:false},{role:'student',ref:'el-119-01',fiche:{nom:fe.nom,groupe:fe.groupe,numero:fe.numero,fonction:fe.fonction,naissance:'',parent:'',courriel:fe.courriel,telephone:fe.telephone,docs:fe.docs||{},service:fe.service||''}},
  deny+"window.__SELF_REF='el-119-01';",
  [{path:'presences-eleves/el-119-01',data:{j:pj,maj:'2026-10-08T12:00:00.000Z'}},
   {path:'diplomes/el-119-01',data:{eleve:'el-119-01',nom:fe.nom,groupe:'c119',classe:'Classe 119',annee:'2026–2027',fin:'2027-06-15',statut:'recherche',employeur:'',employeurNom:'',poste:'',embauche:'',region:'',source:'',note:'',maj:'2026-10-01T12:00:00.000Z',par:'Direction'}},
   {path:'sondages/so-t1',data:{titre:'Instructeur · M8',modele:'instructeur',groupe:'c119',classe:'Classe 119',mod:8,ens:'e-mleduc',ensNom:'Marie Leduc',questions:Q,statut:'ouvert',seuil:5,partage:false,inscrits:12}},
   {path:'sondages/so-t2',data:{titre:'Autre classe',modele:'module',groupe:'c120',classe:'Classe 120',mod:3,ens:'',ensNom:'',questions:Q,statut:'ouvert',seuil:5,partage:false,inscrits:10}}]);
mk('test-em-s.html',{id:'u7',isOwner:false,canEdit:false,can:false},{role:'service',ref:'s-stjerome',fiche:{nom:'Luc Fortin'}},deny);
mk('test-em-t.html',{id:'u8',isOwner:false,canEdit:false,can:true},{role:'teacher',ref:'e-mleduc',fiche:{nom:fm.nom,fonction:fm.fonction||'Enseignant',statut:fm.statut||'Actif',courriel:fm.courriel||'',telephone:''}},
  "window.__DENY=['sondages-reponses','sondages-repondu','diplomes'];");
