/* ---------- Espace élève ----------
   Un compte élève (et l’aperçu « Élève » de l’administration) a son propre espace, fait à part du reste du site :
   un bandeau marine et cinq onglets (Accueil, Horaire, Examens, Formation, Moi), une seule colonne sur téléphone.
   Ses styles (EE_CSS, 27-eleve-styles.js) vivent dans une ombre (Shadow DOM) : ceux du site ne s’y mêlent pas.
   Les données viennent du site (eeDonnees) ; ce que l’élève fait (signer une évaluation, signaler sa présence,
   faire un examen blanc) s’enregistre comme ailleurs sur le site. L’onglet ouvert est dans l’adresse (#accueil, #formation…).
   presences-eleves/<élève> : { j { <clé de la séance> : P|R|A|M }, maj } — la copie de ses présences que l’élève peut lire
   (presences/ ne se lit que par le personnel) ; écrite avec chaque feuille de présences (eeCopiePres). */
const EE={host:null,root:null,app:null,on:false};

/* Ce que voit l’élève affiché, à partir des données du site */
function eeDonnees(){
  const c=cfg(), sid=S.student, e=foMe();
  if(!sid||!e) return null;
  const gid=e.groupe||S.group, g=byId(S.data.groupes,gid)||{}, F=foCfg(), K=comps();
  const nomEns=id=>(byId(S.data.enseignants,id)||{}).nom||'';
  const mods={};
  for(const k of K) mods[+k.code]={nom:k.nom||'Module '+k.code,hT:+k.heuresT||0,hP:+k.heuresP||0,u:+k.unites||0,charge:nomEns(k.charge),k:null};
  const debut=c.debut||yearStart(), fin=c.fin||iso(addDays(parse(debut),330));
  /* les séances de la classe, une à une, comme l’horaire du site (créneaux de la semaine et séances datées) */
  const seances=[], kOf=code=>K.find(k=>+k.code===code)||null;
  const seance=(cr,sl,x,ds)=>{
    const key=`${cr.id}_${sl.id}_${ds}`, code=modKey(cr), m=code!=null?mods[code]:null, kx=code!=null?kOf(code):null;
    if(m&&m.k==null) m.k=(+cr.couleur||0)%8;
    const tags=x?(x.tags||[]):(sl.type?withAct([],sl.type):[]);
    const exNoms=((x&&x.examens)||[]).map(id=>{const z=kx&&(kx.examens||[]).find(y=>y.id===id);return z?(z.nom||(z.type==='p'?'Examen pratique':'Examen théorique')):'Examen';});
    const ress=[...new Set([].concat((x&&x.ress)||[],...((x&&x.cours)||[]).map(id=>((kx&&(kx.cours||[]).find(y=>y.id===id))||{}).ress||[])))].map(ressName).filter(Boolean);
    const salle=String((x&&x.salle)||sl.salle||cr.salle||'').trim();
    return {id:key,date:ds,debut:String(sl.debut).slice(0,5),fin:String(sl.fin).slice(0,5),min:x?sessMinutes(x):Math.max(0,toMin(sl.fin)-toMin(sl.debut)),
      mod:code||0,titre:m?m.nom:((x&&x.label)||cr.titre||''),tags,label:m?(x&&x.label)||'':'',
      ens:tchOf(cr,key).filter(t=>byId(S.data.enseignants,t)).map(tName).join(', '),examens:exNoms,
      lieux:(salle?['Local '+salle]:[]).concat(ress),annule:(cr.annulees||[]).includes(`${ds}@${sl.id}`)};
  };
  for(const cr of S.data.cours){
    if(cr.groupe!==gid) continue;
    for(const x of cr.extras||[]){
      if(!x.date||x.date<debut||x.date>fin||offDay(x.date)) continue;
      const j=(parse(x.date).getDay()+6)%7+1;if(j>5) continue;
      const a=toMin(x.debut), b=toMin(x.fin);if(isNaN(a)||isNaN(b)||b<=a) continue;
      seances.push(seance(cr,{id:x.id,debut:x.debut,fin:x.fin,salle:x.salle||''},x,x.date));
    }
    if((cr.creneaux||[]).length) for(let d=parse(debut);iso(d)<=fin;d=addDays(d,1)){
      const ds=iso(d), j=(d.getDay()+6)%7+1;
      if(j>5||(cr.du&&ds<cr.du)||(cr.au&&ds>cr.au)||offDay(ds)) continue;
      for(const sl of cr.creneaux){
        if(+sl.jour!==j||(sl.du&&ds<sl.du)||(sl.au&&ds>sl.au)) continue;
        const a=toMin(sl.debut), b=toMin(sl.fin);if(isNaN(a)||isNaN(b)||b<=a) continue;
        seances.push(seance(cr,sl,null,ds));
      }
    }
  }
  /* les examens inscrits à part (sans séance de l’horaire) */
  for(const x of S.data.examens){
    if(x.seance||!x.date) continue;
    const cr=byId(S.data.cours,x.cours);if((x.groupe||(cr&&cr.groupe))!==gid) continue;
    const code=cr?modKey(cr):null, m=code!=null?mods[code]:null;
    seances.push({id:'x_'+x.id,date:x.date,debut:String(x.debut||'08:00').slice(0,5),fin:String(x.fin||x.debut||'09:15').slice(0,5),min:0,mod:code||0,
      titre:m?m.nom:(cr?cr.titre:(x.titre||'Examen')),tags:['Examen'],label:'',ens:x.surveillant?tName(x.surveillant):'',examens:[x.titre||'Examen'],
      lieux:x.salle?['Local '+x.salle]:[],annule:false});
  }
  seances.sort((a,b)=>(a.date+a.debut).localeCompare(b.date+b.debut));
  for(const k of Object.keys(mods)) if(mods[k].k==null) mods[k].k=7;
  /* la corvée de ménage de la classe : notée dans la classe, ou par l’étiquette d’une séance du jour (comme choreDay) */
  const menage={};
  if(c.menage!==false){
    for(const s of seances) if(!s.annule&&!s.id.startsWith('x_')){if(s.tags.includes('Ménage'))menage[s.date]='oui';else if(s.tags.includes('Ménage ?')&&!menage[s.date])menage[s.date]='maybe';}
    for(const d of Array.isArray(g.menage)?g.menage:[]) menage[d]='oui';
  }
  /* présences : le personnel (et la démo) les lit toutes ; un compte élève lit sa copie */
  /* la copie de l’élève d’abord (presences-eleves), puis les feuilles elles-mêmes quand la page peut les lire : un compte élève
     qui ne lit pas presences/ garde sa copie, et des feuilles sans copie (données d’exemple, copie pas encore rattrapée) comptent aussi */
  const pm={}, tout=S.data.eleves.some(x=>x.id===sid);
  for(const [k,v] of Object.entries((S.data.mesPres||{}).j||{})) if(v) pm[k]=v;
  if(tout){
    ensureTerm(yearStart());
    for(const [k,d] of Object.entries(Object.assign({},S.data.presTerm,S.data.presences))){const v=d&&d.statuts&&d.statuts[sid];if(v)pm[k]=v;}
  }
  const t=todayISO(), pres=seances.filter(s=>pm[s.id]&&s.date<=t&&!s.annule).map(s=>({date:s.date,mod:s.mod,st:pm[s.id],key:s.id}));
  /* résultats d’examens (une note en % seulement si l’école les montre aux élèves) */
  const parId=new Map(seances.map(s=>[s.id,s])), res=[], attente=[];
  for(const x of allExamItems()){
    if(x.grp!==gid||x.rep||!isPast(x)) continue;
    const v=examResOf(x)[sid];
    /* un examen passé sans note : « En attente du résultat » */
    if(!v){const s=x.fromSess?parId.get(x.key):parId.get('x_'+x.e.id);attente.push({date:x.date,mod:(x.c&&modKey(x.c))||0,nom:(s&&s.examens[0])||(x.e&&x.e.titre)||'Examen'});continue;}
    const p=examPctOf(x)[sid], s=x.fromSess?parId.get(x.key):parId.get('x_'+x.e.id);
    res.push({date:x.date,mod:(x.c&&modKey(x.c))||0,v,pct:p==null?null:Math.round(+p),nom:(s&&s.examens[0])||(x.e&&x.e.titre)||'Examen'});
  }
  res.sort((a,b)=>a.date.localeCompare(b.date));attente.sort((a,b)=>b.date.localeCompare(a.date));
  /* préalables d’un module qui manquent pour une séance des FO_PRE_J prochains jours (comme la page Préalables de l’administration) */
  const PRQ=F.prereq||{}, prealables=[], vu=new Set(), tPre=iso(addDays(parse(t),FO_PRE_J));
  if(Object.keys(PRQ).length) for(const s of seances){
    if(s.annule||!s.mod||s.date<t||s.date>tPre||vu.has(s.mod)||!PRQ[String(s.mod)]) continue;
    vu.add(s.mod);const m=foMissing(e,s.mod,s.date);if(m.length) prealables.push({mod:s.mod,date:s.date,manque:m});
  }
  const grilles=foG().map(gr=>({id:gr.id,nom:gr.nom||'Grille',mod:+gr.module||0,enpq:!!gr.enpq,seuil:+gr.seuil||70,essais:+gr.essais||2,pts:(gr.points||[]).map(p=>({t:p.t||'',c:!!p.crit}))}));
  const evals=foEvOf(sid).map(x=>{const gr=byId(S.data.grilles||[],x.grille)||{}, s=x.sig||{};
    return {id:x.id,grille:x.grille,nom:x.nom||gr.nom||'Évaluation',mod:+(x.module||gr.module)||0,date:String(x.date||'').slice(0,10),essai:+x.essai||1,score:Math.round(+x.score||0),
      res:x.resultat==='reussi'?'reussi':'echec',par:x.evalNom||'',coches:x.coches||[],temps:+x.temps||0,motif:x.motif||'',note:x.note||'',
      sigEv:s.ev?{nom:s.ev.nom||'',le:String(s.ev.le||'')}:null,sigEl:s.el?{le:String(s.el.le||''),sur:s.el.sur||''}:null};});
  /* b : la bonne réponse, connue seulement pour les questions d’entraînement (questions-cles, voir 14-questions.js) */
  const CLES=S.data.cles||{};
  const questions=(S.data.questions||[]).filter(q=>(q.choix||[]).length>1).map(q=>{const k=CLES[q.id]||q;return {id:q.id,mod:+q.module||0,t:q.texte||'',c:q.choix||[],entr:!!q.entr,b:k.bonne==null?null:+k.bonne,x:k.expl||''};});
  const certs=F.certs.map(k=>{const it=foCertOf(sid,k.id);return it&&(it.obtenu||it.expire)?{nom:k.nom,obtenu:it.obtenu||'',expire:it.expire||''}:null;}).filter(Boolean);
  const enpq=(S.data.enpq||{})[sid]||{}, pieces=F.pieces.map(p=>({nom:p.nom,recu:(enpq.coches||{})[p.id]||''}));
  const stk=opt('stock')&&typeof myStk==='function'&&permOn('equipEl')?myStk(sid):null;
  const equip=stk?stk.map(a=>({nom:a.nom||'',code:a.code||a.num||'',taille:a.taille||''})):null;
  let frais=null;
  if(opt('compta')&&typeof cpFee==='function'&&permOn('compteEl')){
    const f=cpFee(Object.assign({},e,{id:sid,groupe:gid}),typeof myCpt==='function'?myCpt():[]), ech=[];
    for(const x of f.T){const m=+x.montant||0, L=(x.ech||[]).filter(y=>y.date&&+y.pct>0).sort((a,b)=>a.date.localeCompare(b.date));
      if(!L.length){ech.push({nom:x.nom||'Frais',date:'',montant:m});continue;}
      let acc=0;L.forEach((y,i)=>{const part=i===L.length-1?m-acc:Math.round(m*(+y.pct)/100);acc+=part;ech.push({nom:x.nom||'Frais',date:y.date,montant:part});});}
    ech.sort((a,b)=>a.date.localeCompare(b.date));
    frais={du:f.du,paye:f.paid+f.red,ech};
  }
  const blancs=qbB().filter(x=>qbFor(x,gid)).map(x=>({id:x.id,nom:x.nom||'Examen blanc',nb:+x.nb||30,duree:+x.duree||45,seuil:qbSeuil(x),du:x.du||'',au:x.au||'',mods:(x.modules||[]).map(Number)}));
  const tent=qbTen().filter(x=>x.eleve===sid).map(x=>({id:x.id,exam:x.exam,nom:x.nom||'Examen blanc',debut:+x.debutMs||Date.parse(x.debut)||Date.now(),fin:x.fin?Date.parse(x.fin)||Date.now():0,
    q:x.q||[],r:x.r||[],duree:+x.duree||45,score:x.score==null?null:+x.score,total:+x.total||(x.q||[]).length,pct:x.pct==null?null:+x.pct,auto:!!x.auto,corr:x.corr||null}));
  const ann=annList().filter(a=>annFor(a,true)).sort(annSort).map(a=>({id:annKey(a),niv:annNiv(a),titre:a.titre||'Annonce',texte:a.texte||'',par:a.par||'',le:jourLocal(a.maj||a.cree),
    lien:a.lien&&a.lien.url?{texte:a.lien.texte||a.lien.url,url:a.lien.url}:null}));
  const svc=(F.services||[]).find(v=>v.id===e.service);
  /* condition physique (14-physique.js) et photos de ses évaluations (14-photos.js, sans l’image : elle reste dans EP) */
  const physique=phEps().map(p=>({id:p.id,nom:p.nom,unite:p.unite,sens:p.sens,seuil:p.seuil,pts:phOf(sid,p.id).map(x=>({date:x.date,valeur:+x.valeur}))}));
  const photos=(epWatch('eleve',sid)||[]).map(p=>({id:p.id,eval:p.eval,le:String(p.le||''),par:p.par||''}));
  return {ecole:{nom:c.nom||'',programme:c.programme||g.description||'',annee:c.annee||'',debut,fin,conges:(c.conges||[]).filter(k=>k&&k.du).map(k=>({nom:k.nom||'Congé',du:k.du,au:k.au||k.du})),
      tel:c.tel||'',courriel:c.courriel||'',adresse:c.adresse||'',lieux:lieuxOf(c),seuil:seuil(),progH:progH(),presR:c.retardPresent!==false,presM:c.motivePresent===true},
    eleve:{id:sid,nom:e.nom||'Élève',numero:e.numero==null||e.numero===''?'':e.numero,grade:e.fonction||'',courriel:e.courriel||'',tel:e.telephone||'',
      /* Loi 25 : la photo gardée par l’école ne paraît qu’avec le consentement de l’élève (consentements/<élève>) */
      photo:(e.photo&&consentOf(sid).photoOk?e.photo:'')||(locked()&&S.me&&S.me.avatarUrl)||'',
      photoOk:!!consentOf(sid).photoOk,photoOkLe:String(consentOf(sid).photoOkLe||'').slice(0,10),photoEcole:!!e.photo,moi:locked(),
      classe:g.nom||gName(gid),programme:g.description||'',principal:principalOf(gid)?tName(principalOf(gid)):'',service:svc?svc.nom:'',
      docs:DOCS_ADM.map(([k,n])=>({nom:n,recu:(e.docs||{})[k]||''}))},
    modules:mods,seances,menage,pres,res,attente,prealables,grilles,evals,certs,pieces,equip,frais,blancs,tent,questions,ann,physique,photos,ext:eeExtDonnees(sid),stage:typeof stEleveData==='function'?stEleveData(sid):[],aujourdhui:t};
}

/* Une feuille de présences enregistrée : la copie de chaque élève touché suit. Seule cette séance s’écrit, sans relire la
   copie ({ j: { <séance>: v }, maj }, update qui fusionne ; null la retire) : deux feuilles enregistrées en même temps
   gardent chacune la sienne. La copie est créée si elle manque. Un échec (sans réseau) se rattrape (eeRattrapage). */
function eeCopiePres(key,statuts,ids){
  if(!DB||S.archive) return;
  const maj=new Date().toISOString();
  for(const id of new Set([].concat(Object.keys(statuts||{}),ids||[]))){
    const v=(statuts||{})[id]||null;
    Promise.resolve().then(()=>upsert(col('presences-eleves').doc(id),{j:{[key]:v},maj})).catch(()=>{});
  }
}
/* Un élève retiré : sa copie part avec lui */
function eeOubli(id){if(DB&&id&&!S.archive)Promise.resolve().then(()=>col('presences-eleves').doc(id).delete()).catch(()=>{});}
/* La copie d’un compte élève : ses présences (sa fiche vient de son compte) */
let eeUnsubPres=null;
function eeMine(){
  const who=S.role==='student'&&!S.data.eleves.some(x=>x.id===S.student)?S.student||'':'';
  if(!DB||S.archive||S._eePresFor===who) return;
  if(eeUnsubPres){try{eeUnsubPres();}catch(e){}eeUnsubPres=null;}
  S._eePresFor=who;S.data.mesPres={};
  if(!who) return;
  try{eeUnsubPres=DB.doc('presences-eleves/'+who).onSnapshot(s=>{if(S._eePresFor!==who)return;S.data.mesPres=s.exists?s.data():{};schedule();},()=>{});}catch(e){}
}
/* Au plus une fois par semaine, l’administration met à jour les copies des élèves (présences de l’année, fiche des comptes) :
   ce qui a été enregistré avant cette version, ou d’un appareil qui avait encore l’ancienne, les rejoint. Rien n’est lu
   pour cela : on attend qu’une page ait elle-même chargé les présences de l’année (« Depuis la rentrée », une fiche d’élève,
   l’aperçu de l’espace élève). */
let eeRattr=0;
async function eeRattrapage(){
  if(eeRattr||S.canAdmin!==true||!DB||S.archive||S.conn!=='shared'||window.__DEMO_LOCAL||!allLoaded()) return;
  if(!S.termLoaded||!S.termFrom||S.termFrom>yearStart()) return;
  let last=0;try{last=+localStorage.getItem('pn-ee-copie')||0;}catch(e){}
  if(Date.now()-last<7*864e5){eeRattr=2;return;}
  eeRattr=1;
  try{
    const have={};try{const q=await col('presences-eleves').get();for(const d of q.docs)have[d.id]=(d.data()||{}).j||{};}catch(e){}
    const want={};for(const el of S.data.eleves) want[el.id]={};
    for(const [k,d] of Object.entries(S.data.presTerm)) for(const [id,v] of Object.entries((d&&d.statuts)||{})) if(want[id]&&v) want[id][k]=v;
    const maj=new Date().toISOString(), same=(a,b)=>{const x=Object.entries(a||{}).filter(z=>z[1]), y=Object.entries(b||{}).filter(z=>z[1]);return x.length===y.length&&x.every(([k,v])=>b[k]===v);};
    for(const [id,j] of Object.entries(want)) if(!same(j,have[id])&&(Object.keys(j).length||have[id])) await col('presences-eleves').doc(id).set({j,maj});
    for(const a of S.data.comptes||[]) if(a.role==='student'&&a.ref&&byId(S.data.eleves,a.ref)){
      const f=ficheOf('student',a.ref);if(JSON.stringify(f)!==JSON.stringify(a.fiche||{})) await col('comptes').doc(a.id).update({fiche:f,maj});
    }
    try{localStorage.setItem('pn-ee-copie',String(Date.now()));}catch(e){}
  }catch(e){}
  eeRattr=2;
}

/* Appelé par render() : l’espace élève prend la page quand le rôle affiché est « élève » */
function eeRender(){
  eeMine();eeRattrapage();
  const on=S.role==='student';
  if(!on){
    if(EE.on){EE.on=false;document.body.classList.remove('ee-on');if(EE.host)EE.host.hidden=true;if(EE.app)EE.app.quitte();
      if(/^#(accueil|horaire|examens|formation|moi)$/.test(location.hash)){try{history.replaceState(null,'',location.href.split('#')[0]);}catch(e){}}}
    return false;
  }
  if(!EE.host){
    const h=document.createElement('div');h.id='ee';document.body.insertBefore(h,document.body.firstChild);
    EE.host=h;EE.root=h.attachShadow({mode:'open'});
    /* les touches tapées dans l’espace élève ne déclenchent pas les raccourcis du site */
    h.addEventListener('keydown',e=>e.stopPropagation());
  }
  if(!EE.app) EE.app=eeApp(EE.root);
  S.dr=null;
  if(!EE.on){EE.on=true;document.body.classList.add('ee-on');EE.host.hidden=false;}
  const D=allLoaded()?eeDonnees():null;
  EE.app.maj(D);
  if(!document.body.classList.contains('printing')&&!document.body.classList.contains('gate-open')){const t=(D?D.eleve.nom+' · ':'')+'Espace élève · PompierNote';if(document.title!==t)document.title=t;}
  return true;
}

/* L’application : reprise de la démo « PompierNote Élève » (Examens : mise en page A, comme l’accueil) */
function eeApp(R){
'use strict';
/* ---------- dates ---------- */
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d);};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const lundi=d=>addDays(d,-((d.getDay()+6)%7));
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MOIS_C=['janv.','févr.','mars','avr.','mai','juin','juill.','août','sept.','oct.','nov.','déc.'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const dn=d=>d.getDate()===1?'1er':String(d.getDate());
const jourLong=s=>{const d=parse(s);return JOURS[d.getDay()]+' '+dn(d)+' '+MOIS[d.getMonth()];};
const jourCourt=s=>{const d=parse(s);return JOURS[d.getDay()].slice(0,3)+'. '+dn(d)+' '+MOIS_C[d.getMonth()];};
const dateLongue=s=>{const d=parse(s);return dn(d)+' '+MOIS[d.getMonth()]+' '+d.getFullYear();};
const h=t=>{const [a,b]=String(t).split(':');return (+a)+' h'+(b&&b!=='00'?' '+b:'');};
const ecart=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const pl=(n,a,b)=>n+' '+(n>1?b:a);
const listeEt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const heureDe=d=>d.getHours()+' h '+pad(d.getMinutes());
const duree=s=>s<60?s+' s':Math.floor(s/60)+' min'+(s%60?' '+(s%60)+' s':'');
const horloge=s=>Math.floor(s/60)+':'+pad(s%60);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const argent=c=>(c/100).toLocaleString('fr-CA',{minimumFractionDigits:2,maximumFractionDigits:2})+' $';
const nombre=n=>n.toLocaleString('fr-CA');
const heures=min=>Math.round(min/60);
const telLien=t=>{const d=String(t||'').replace(/\D/g,'');return 'tel:'+(d.length===10?'+1'+d:d);};
const LET='ABCDEF';
const melanger=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const lire=(k,v)=>{try{const x=localStorage.getItem(k);return x==null?v:JSON.parse(x);}catch(e){return v;}};
const garder=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};

/* ---------- données (refaites à chaque changement sur le site) ---------- */
let D=null, cle='', AUJ='', FDS=false, LUNDI='', parJour={}, MODS=[], HTOT=0, HFAIT=0, QQ=new Map(), qui='';
let vue='accueil', semaine='', mode='semaine', moisVu='';
const nouvelEtat=()=>({signees:{},justeSigne:null,presence:null,entr:null,entrMod:null,passes:false,lues:new Set(),vueTent:null,loc:{},rep:{},fini:{},local:[]});
let ETAT=nouvelEtat();
const M=c=>D.modules[c]||null;
const ton=c=>'k'+((M(c)||{}).k==null?7:M(c).k);
const codeM=c=>c?'M'+c:'—';
const conge=dt=>D.ecole.conges.find(c=>dt>=c.du&&dt<=c.au);
const estExam=s=>s.tags.includes('Examen')||s.examens.length>0;
const genre=s=>estExam(s)?'Examen':(s.tags.find(t=>['Théorie','Pratique','Visite','Simulation','Stage','Reprise'].includes(t)||ACT_CLE.has(t))||'');
const extras=s=>{const m=!s.annule&&!s.id.startsWith('x_')&&D.menage[s.date];return (m?[m==='maybe'?'Corvée de ménage à confirmer':'Corvée de ménage']:[]).concat(s.tags.includes('Sport')?['Sport']:[]);};
const coursTxt=s=>s.label?'Cours '+s.label.replace('–',' à ').replace(/^(\d+)-(\d+)$/,'$1.$2'):'';
const examNom=s=>{const n=s.examens[0]||'';return /[a-zà-ü]{3}/i.test(n)?n:'Examen';};
let PM={};
const presence=s=>PM[s.id]||null;
const PRES={P:['ok','Présent'],R:['warn','En retard'],A:['bad','Absent'],M:['info','Absence motivée'],S:['info','Présence signalée']};
const RES={reussi:['ok','Réussi'],echec:['bad','Échec'],absent:['bad','Absent'],reprise:['ok','Réussi en reprise'],echecf:['bad','Échec du module']};
const prenom=()=>D.eleve.nom.split(' ')[0];
const initiales=()=>D.eleve.nom.split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2).toUpperCase();
const sem=()=>{const d0=iso(lundi(parse(D.ecole.debut))), n=Math.floor(ecart(d0,LUNDI)/7)+1, t=Math.ceil((ecart(d0,D.ecole.fin)+1)/7);return [Math.min(Math.max(n,1),t),t];};
function calc(nd){
  D=nd;AUJ=D.aujourdhui;
  FDS=[0,6].includes(parse(AUJ).getDay());LUNDI=iso(FDS?addDays(lundi(parse(AUJ)),7):lundi(parse(AUJ)));
  if(!semaine) semaine=LUNDI;if(!moisVu) moisVu=AUJ.slice(0,7);
  parJour={};for(const s of D.seances){(parJour[s.date]=parJour[s.date]||[]).push(s);}
  PM={};for(const p of D.pres) PM[p.key]=p.st;
  MODS=Object.keys(D.modules).map(Number).filter(c=>D.seances.some(s=>s.mod===c)).map(c=>{
    const ss=D.seances.filter(s=>s.mod===c&&!s.annule), tot=ss.reduce((a,s)=>a+s.min,0), fait=ss.filter(s=>s.date<AUJ).reduce((a,s)=>a+s.min,0);
    const etat=fait===0?'avenir':fait>=tot?'fini':'cours', prochaine=ss.find(s=>s.date>=AUJ);
    return {c,m:M(c),tot,fait,etat,prochaine,ss};
  }).sort((a,b)=>({cours:0,avenir:1,fini:2}[a.etat]-{cours:0,avenir:1,fini:2}[b.etat])||(a.prochaine&&b.prochaine?a.prochaine.date.localeCompare(b.prochaine.date):a.c-b.c));
  HTOT=D.seances.filter(s=>!s.annule).reduce((a,s)=>a+s.min,0);HFAIT=D.seances.filter(s=>!s.annule&&s.date<AUJ).reduce((a,s)=>a+s.min,0);
  QQ=new Map(D.questions.map(q=>[q.id,q]));
  /* ce qui est déjà arrivé de la base remplace ce qui était gardé en attendant */
  for(const id of Object.keys(ETAT.signees)) if((D.evals.find(e=>e.id===id)||{}).sigEl) delete ETAT.signees[id];
  ETAT.local=ETAT.local.filter(t=>!D.tent.some(x=>x.id===t.id));
  for(const t of D.tent) if(t.fin){delete ETAT.fini[t.id];delete ETAT.rep[t.id];}
}
function derniersEssais(){const der={};for(const e of D.evals){if(!der[e.grille]||e.date>der[e.grille].date||(e.date===der[e.grille].date&&e.essai>der[e.grille].essai))der[e.grille]=e;}return der;}
const aReprendre=()=>Object.values(derniersEssais()).filter(e=>e.res==='echec');
/* le taux se compte comme ailleurs sur le site (rateOf) : retards présents et absences motivées absentes, selon les réglages */
const statsPres=()=>{const st={P:0,R:0,A:0,M:0};for(const p of D.pres)st[p.st]=(st[p.st]||0)+1;const n=D.pres.length;return {st,n,taux:n?Math.round((st.P+(D.ecole.presR===false?0:st.R)+(D.ecole.presM?st.M:0))/n*100):null};};
const resultats=()=>{const r=D.res, ok=r.filter(x=>x.v==='reussi'||x.v==='reprise').length, nt=r.filter(x=>x.pct!=null);return {n:r.length,ok,moy:nt.length?Math.round(nt.reduce((a,x)=>a+x.pct,0)/nt.length):null};};

/* ---------- ce que l’élève fait ---------- */
/* L’aperçu de l’administration se regarde seulement : signer, signaler sa présence ou faire un examen blanc, c’est l’élève */
const peutAgir=()=>S.role==='student'&&locked()&&S.conn==='shared'&&!S.archive;
const pasIci=()=>{toast(S.conn!=='shared'?'Pas de connexion : réessayez dans un instant.':'Aperçu de l’espace élève : seul l’élève peut le faire.','bad');};
const Q=id=>QQ.get(id);
const G=id=>D.grilles.find(g=>g.id===id)||null;
const sigEleve=e=>e.sigEl||(ETAT.signees[e.id]?{le:ETAT.signees[e.id],sur:'compte de l’élève'}:null);
const aSigner=()=>D.evals.filter(e=>!sigEleve(e));
const certAlerte=()=>D.certs.filter(c=>c.expire&&c.expire<iso(addDays(parse(AUJ),60)));
const blancsOuverts=()=>D.blancs.filter(b=>(!b.du||AUJ>=b.du)&&(!b.au||AUJ<=b.au));
/* un examen blanc : jamais les questions d’entraînement (l’élève en connaît la réponse) ; s’entraîner : seulement elles */
const poolDe=b=>D.questions.filter(q=>!q.entr&&(!b.mods.length||b.mods.includes(q.mod)));
const poolEntr=()=>D.questions.filter(q=>q.entr&&q.b!=null);
/* corrigée : la note est inscrite par le personnel ; remise, elle attend sinon sa correction */
const notee=t=>!!t.fin&&t.pct!=null;
/* une tentative : ce que dit la base, plus ce qui vient d’être fait sur cet appareil (réponses, remise) */
const loc=t=>ETAT.loc[t.id]||(ETAT.loc[t.id]={i:0,ask:false,avert:0});
const tentVraie=t=>Object.assign({},t,ETAT.rep[t.id]?{r:ETAT.rep[t.id]}:{},!t.fin&&ETAT.fini[t.id]?ETAT.fini[t.id]:{});
const toutesTent=()=>D.tent.concat(ETAT.local).map(tentVraie);
const tentDe=id=>toutesTent().filter(t=>t.exam===id).sort((a,b)=>a.debut-b.debut);
const blancsAFaire=()=>blancsOuverts().filter(b=>!tentDe(b.id).some(t=>t.fin));
const examensARepr=()=>D.res.filter(r=>r.v==='echec'||r.v==='absent');
const jourReprise=apres=>D.seances.find(s=>s.tags.includes('Reprise')&&!s.tags.includes('Examen')&&!s.annule&&s.date>=AUJ&&s.date>apres);
const restant=t=>Math.max(0,Math.round((t.duree*60000-(Date.now()-t.debut))/1000));
const coursAujourdhui=()=>(parJour[AUJ]||[]).filter(s=>!s.annule);
const presenceSignalee=()=>!!(ETAT.presence&&ETAT.presence.date===AUJ);
const nonLues=()=>D.ann.filter(a=>!ETAT.lues.has(a.id));
/* Les avis du site (cloche) deviennent des pastilles sur l’onglet concerné */
function pastilles(){
  const b={}, n=nonLues().length, sg=aSigner().length, ct=certAlerte().length, bl=blancsAFaire().length, rp=examensARepr().length+aReprendre().length,
    an=D.seances.filter(s=>s.annule&&s.date>=AUJ&&s.date<=iso(addDays(parse(AUJ),14))).length;
  if(an) b.horaire=[an,pl(an,'cours annulé','cours annulés')];
  if(bl+rp) b.examens=[bl+rp,[bl?pl(bl,'examen blanc à faire','examens blancs à faire'):'',rp?pl(rp,'reprise','reprises'):''].filter(Boolean).join(', ')];
  if(sg+ct) b.formation=[sg+ct,[sg?pl(sg,'évaluation à signer','évaluations à signer'):'',ct?pl(ct,'certificat à renouveler','certificats à renouveler'):''].filter(Boolean).join(', ')];
  if(n) b.moi=[n,pl(n,'annonce non lue','annonces non lues')];
  return b;
}

/* ---------- icônes ---------- */
const IC={
  auj:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  horaire:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  examens:'<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M10 13h5.5M10 16.5h5.5"/>',
  formation:'<path d="m3 8.5 9-4.5 9 4.5-9 4.5z"/><path d="M7 10.5v5c0 1.3 2.2 2.5 5 2.5s5-1.2 5-2.5v-5M21 8.5v6"/>',
  moi:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
  g:'<path d="m15 6-6 6 6 6"/>', d:'<path d="m9 6 6 6-6 6"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
  ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  doc:'<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5"/>', casque:'<path d="M4 15.5a8 8 0 0 1 16 0v1.5H4z"/><path d="M12 7.5v5M2.5 19h19"/>',
  imprimer:'<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="7.5" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  present:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
  stylo:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', b:'<path d="m6 9 6 6 6-6"/>', h:'<path d="m6 15 6-6 6 6"/>',
  sortir:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'
};
const ic=(k,cls)=>`<svg class="ic${cls?' '+cls:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- la page ---------- */
R.innerHTML=`<style>${EE_CSS}${eeExtCSS()}</style><div class="ee" id="ee-app">
<section class="apercu" id="apercu" aria-label="Aperçu de l’administration" hidden></section>
<header class="bandeau">
  <div class="bandeau-in"><span class="marque"><img src="site/embleme-blanc.svg" alt="" width="34" height="34"><span><b>Pompier<i data-lang-non>Note</i></b><small id="marque-s">Espace élève</small></span></span>
    <span class="demo" id="pill-demo" hidden>Démo</span><span class="qui" id="qui"></span></div>
  <nav class="onglets" id="onglets" aria-label="Espace élève"></nav>
</header>
<main class="page" id="vue" tabindex="-1"></main>
<div class="voile" id="voile" hidden></div>
<div class="feuille" id="feuille" role="dialog" aria-modal="true" aria-labelledby="f-titre" hidden></div>
<div class="bulle" id="bulle" hidden></div>
<div class="sr" id="sr-direct" aria-live="polite"></div></div>`;
const $=s=>R.querySelector(s);
const actif=()=>R.activeElement;
const bulle=$('#bulle');
/* Les ajouts d’autres parties du site (EE_EXT, 22-absences.js et 22-messagerie.js) reçoivent ces outils */
const X={D:()=>D,AUJ:()=>AUJ,iso,cap,jourLong,jourCourt,h:t=>h(t),esc,ic:(k,c)=>ic(k,c),$,haut:(t,s)=>haut(t,s),ouvrirFeuille:(a,b,c)=>ouvrirFeuille(a,b,c),fermerFeuille:()=>fermerFeuille(),
  ouverte:()=>!$('#feuille').hidden,rendre:f=>rendre(f),peutAgir:()=>peutAgir(),pasIci:()=>pasIci()};
const eeExt=(k,...a)=>EE_EXT.map(x=>x[k]?x[k](X,...a)||'':'').join('');

/* ---------- bandeau et onglets ---------- */
const VUES=[['accueil','Accueil','auj'],['horaire','Horaire','horaire'],['examens','Examens','examens'],['formation','Formation','formation'],['moi','Moi','moi']];
function bandeau(){
  const nm=(cfg().nomCourt||cfg().nom||'').trim();$('#marque-s').innerHTML=nm?`<span class="marque-e">${esc(nm)} · </span>espace élève`:'Espace élève';
  $('#pill-demo').hidden=!window.__DEMO_LOCAL;
  const av=D.eleve.photo?`<img class="av photo" src="${esc(D.eleve.photo)}" alt="">`:`<span class="av" aria-hidden="true">${esc(initiales())}</span>`;
  $('#qui').innerHTML=`<span class="date">${esc(cap(jourLong(AUJ)))}</span><span class="nom">${esc(D.eleve.nom)}</span>${eeExt('bandeau')}${av}${locked()&&siteMode()?`<button type="button" class="sortir" data-sortir title="Se déconnecter">${ic('sortir')}<span class="sr">Se déconnecter</span></button>`:''}`;
  const P=pastilles();
  $('#onglets').innerHTML=VUES.map(([k,l,i])=>`<button type="button" data-vue="${k}"${vue===k?' aria-current="page"':''}>${ic(i)}<span>${l}</span>${P[k]?`<span class="pastille" aria-hidden="true">${P[k][0]}</span><span class="sr">, ${esc(P[k][1])}</span>`:''}</button>`).join('');
}
/* L’administration regarde l’espace d’un élève : elle choisit lequel, et revient à son espace d’un clic */
function barreApercu(){
  const a=$('#apercu');
  if(locked()){a.hidden=true;a.innerHTML='';return;}
  const els=S.data.eleves.slice().sort((x,y)=>collator.compare(gName(x.groupe),gName(y.groupe))||(+x.numero||999)-(+y.numero||999)||collator.compare(x.nom||'',y.nom||'')), gs=[...new Set(els.map(e=>e.groupe))];
  const opts=gs.map(g=>`<optgroup label="${esc(gName(g))}">${els.filter(e=>e.groupe===g).map(e=>`<option value="${esc(e.id)}"${e.id===S.student?' selected':''}>${esc(e.nom)}</option>`).join('')}</optgroup>`).join('');
  const roles=visibleRoles().filter(r=>r!=='student');
  const html=`<div class="apercu-in"><span class="apercu-t">Aperçu de l’espace élève</span>${els.length?`<label class="apercu-l"><span class="sr">Élève affiché</span><select class="sel" id="ap-eleve">${opts}</select></label>`:''}<span class="apercu-r">${roles.map(r=>`<button type="button" class="btn" data-role="${r}">${r==='admin'?'Revenir à l’administration':'Voir comme '+esc(ROLE_LBL[r].toLowerCase())}</button>`).join('')}</span></div>`;
  if(a._h!==html){a.innerHTML=html;a._h=html;}
  a.hidden=false;
}
/* les jours d’une semaine ; sur téléphone, les jours passés de la semaine se cachent derrière un bouton */
function joursSemaine(lun,court){
  const l=parse(lun), jours=[0,1,2,3,4].map(i=>iso(addDays(l,i))), passes=jours.filter(d=>d<AUJ);
  const cols=jours.map(d=>{const x=parse(d), ss=parJour[d]||[], cg=conge(d);
    return `<div class="sj${d===AUJ?' auj':d<AUJ?' passe':''}"><h3><span>${esc(cap(JOURS[x.getDay()]))}${d===AUJ?'<span class="sr"> (aujourd’hui)</span>':''}</span><span class="tnum">${court?x.getDate():dn(x)+' '+MOIS_C[x.getMonth()]}</span></h3>${ss.length?ss.map(carteSeance).join(''):cg?`<p class="conge">${esc(cg.nom)}</p>`:'<p class="rien">Aucun cours</p>'}</div>`;}).join('');
  const bouton=passes.length&&passes.length<5?`<button type="button" class="voir-passes" data-passes aria-expanded="${ETAT.passes}">${ic(ETAT.passes?'h':'b')}${ETAT.passes?'Cacher':'Voir'} ${esc(listeEt(passes.map(d=>JOURS[parse(d).getDay()])))}</button>`:'';
  return `<div class="sem${ETAT.passes?' montre':''}">${bouton}${cols}</div>`;
}
/* une séance en ligne de liste */
function ligneSeance(s,date){
  const ex=estExam(s), p=s.date<AUJ?presence(s):null;
  const droite=s.annule?'<span class="puce bad">Annulé</span>':p?`<span class="puce ${PRES[p][0]}">${PRES[p][1]}</span>`:ex?'<span class="puce bad">Examen</span>':(genre(s)?`<span class="puce">${esc(genre(s))}</span>`:'');
  return `<li><button type="button" class="ligne ${s.mod?ton(s.mod):''}" data-seance="${esc(s.id)}"><span class="code${ex?' exam':s.mod?'':' neutre'}">${codeM(s.mod)}</span>
    <span><span class="t">${esc(s.titre)}</span><span class="s">${date?esc(cap(jourLong(s.date)))+' · ':''}${h(s.debut)} à ${h(s.fin)}${s.ens?' · '+esc(s.ens):''}</span></span>${droite}</button></li>`;
}
/* une séance en carte de couleur (semaine) */
function carteSeance(s){
  const ex=estExam(s), p=s.date<AUJ?presence(s):s.date===AUJ&&presenceSignalee()&&!s.annule?'S':null;
  return `<button type="button" class="cc ${s.mod?ton(s.mod):'k7'}${ex?' exam':''}${s.annule?' annule':''}" data-seance="${esc(s.id)}"><span class="h">${h(s.debut)} à ${h(s.fin)}${ex?' · Examen':genre(s)?' · '+esc(genre(s)):''}</span>
    <span class="n">${s.mod?`<b>M${s.mod}</b> `:''}${esc(s.titre)}</span><span class="m">${esc([ex?examNom(s):coursTxt(s),s.ens].filter(Boolean).join(' · '))}</span>
    ${p||extras(s).length?`<span class="p">${p?`<span class="puce ${PRES[p][0]}">${PRES[p][1]}</span>`:''}${extras(s).length?`<span class="puce">${esc(extras(s).join(' · '))}</span>`:''}</span>`:''}</button>`;
}
const titre=(t,sous,droite)=>`<div class="titre"><div><h1>${t}</h1>${sous?`<p class="sous">${sous}</p>`:''}</div>${droite||''}</div>`;
const sousTitre=(...a)=>esc(a.filter(Boolean).join(' · '));

/* ---------- Accueil : la semaine et les modules en cours, sans plus ---------- */
function vueAccueil(){
  const [ns,ts]=sem(), modsEnCours=MODS.filter(x=>x.etat==='cours').slice(0,4);
  /* « Je suis là » : seulement un jour de cours ; le code est affiché par l’instructeur */
  const ici=coursAujourdhui().length?(presenceSignalee()?`<span class="puce ok">${ic('ok','petit')}Présence signalée</span>`:`<button type="button" class="btn primaire" data-present>${ic('present')}Je suis là</button>`):'';
  return titre('Bonjour '+esc(prenom()),sousTitre(D.eleve.classe,D.eleve.grade,`semaine ${ns} sur ${ts}`))
    +(D.prealables.length?`<section class="carte avis" id="ee-prereq"><div class="ent"><h2>Préalables à compléter</h2><small>${pl(D.prealables.length,'module','modules')}</small></div><ul class="liste mt8">${D.prealables.map(x=>{const m=M(x.mod)||{};return `<li><div class="ligne ${ton(x.mod)}"><span class="code">${codeM(x.mod)}</span><span><span class="t">${esc(m.nom||'Module '+x.mod)}</span><span class="s">Requis avant le ${esc(jourCourt(x.date))} · il manque : ${esc(x.manque.join(', '))}</span></span><span class="puce warn">À faire</span></div></li>`;}).join('')}</ul><p class="corps-p">Voyez votre enseignant ou l’administration pour les compléter avant ce cours.</p></section>`:'')
    +`<div class="grille"><section class="carte s12"><div class="ent"><h2>${FDS?'La semaine qui vient':'Cette semaine'}</h2><div class="ent-act">${ici}<button type="button" class="btn" data-vue-cible="horaire">Tout l’horaire</button></div></div><div class="corps">${joursSemaine(LUNDI,true)}</div></section>
      <section class="carte s12"><div class="ent"><h2>Modules en cours</h2><button type="button" class="btn" data-vue-cible="formation">Tous les modules</button></div>${modsEnCours.length?`<ul class="liste mt8">${modsEnCours.map(ligneModule).join('')}</ul>`:'<p class="vide">Aucun module en cours cette semaine.</p>'}</section>${eeExt('accueil')}</div>`;
}

/* ---------- Horaire ---------- */
function vueHoraire(){
  let ctl, corps;
  if(mode==='semaine'){
    const l=parse(semaine), v=addDays(l,4);
    const per=l.getMonth()===v.getMonth()?`${dn(l)} au ${dn(v)} ${MOIS[v.getMonth()]}`:`${dn(l)} ${MOIS_C[l.getMonth()]} au ${dn(v)} ${MOIS_C[v.getMonth()]}`;
    ctl=`<button type="button" class="nav" data-sem="-1" aria-label="Semaine précédente">${ic('g')}</button><h2 class="periode" tabindex="-1"><span class="sr">Semaine du </span>${per}</h2><button type="button" class="nav" data-sem="1" aria-label="Semaine suivante">${ic('d')}</button>${semaine===LUNDI?'':`<button type="button" class="btn" data-sem="0">${FDS?'Semaine qui vient':'Cette semaine'}</button>`}`;
    corps=joursSemaine(semaine,false);
  }else{
    const [y,m]=moisVu.split('-').map(Number), prem=new Date(y,m-1,1), dern=new Date(y,m,0);
    ctl=`<button type="button" class="nav" data-mois="-1" aria-label="Mois précédent">${ic('g')}</button><h2 class="periode" tabindex="-1">${cap(MOIS[m-1])} ${y}</h2><button type="button" class="nav" data-mois="1" aria-label="Mois suivant">${ic('d')}</button>${moisVu===AUJ.slice(0,7)?'':'<button type="button" class="btn" data-mois="0">Ce mois-ci</button>'}`;
    const cells=['Lun.','Mar.','Mer.','Jeu.','Ven.'].map(j=>`<div class="ent-j">${j}</div>`);
    let d=lundi(prem);
    while(d<=dern){for(let i=0;i<5;i++){const x=addDays(d,i), s=iso(x), dans_=x.getMonth()===m-1, ss=parJour[s]||[], cg=conge(s);
        cells.push(dans_?`<button type="button" class="mj${s===AUJ?' auj':''}" data-jour="${s}" aria-label="${esc(cap(jourLong(s)))} : ${ss.length?esc(ss.map(z=>(z.mod?'M'+z.mod+' ':'')+z.titre).join(', ')):cg?esc(cg.nom):'aucun cours'}"><span class="d tnum">${x.getDate()}</span><span class="mc">${ss.map(z=>`<span class="${z.mod?ton(z.mod):'k7'}${estExam(z)?' exam':''}">${z.mod?'M'+z.mod:'•'}</span>`).join('')}</span>${cg&&!ss.length?`<span class="cg">${esc(cg.nom)}</span>`:''}</button>`:'<div class="mj hors" aria-hidden="true"></div>');}
      d=addDays(d,7);}
    corps=`<div class="mois">${cells.join('')}</div><p class="pied gauche">Touchez un jour pour voir sa semaine.</p>`;
  }
  const [ns,ts]=sem(), prochainsCg=D.ecole.conges.filter(c=>c.au>=AUJ).slice(0,4);
  return titre('Horaire',sousTitre(D.eleve.classe,D.eleve.programme),`<div class="ctl"><div class="seg" role="group" aria-label="Affichage"><button type="button" data-mode="semaine" aria-pressed="${mode==='semaine'}">Semaine</button><button type="button" data-mode="mois" aria-pressed="${mode==='mois'}">Mois</button></div></div>`)
    +`<div class="grille"><section class="carte s12"><div class="ent"><div class="ctl">${ctl}</div><div class="ent-act">${mode==='semaine'?`<button type="button" class="btn" data-imprimer="horaire">${ic('imprimer')}Imprimer la semaine</button>`:''}<button type="button" class="btn" data-agenda title="Les cours à venir de votre classe, en fichier pour l’agenda du téléphone, Outlook ou Google Agenda">${ic('present')}Ajouter à mon agenda (.ics)</button></div></div><div class="corps">${corps}</div></section>
      <section class="carte s6"><div class="ent"><h2>L’année scolaire</h2><small>${esc(D.ecole.annee)}</small></div><div class="corps"><p class="mb8"><b>Semaine ${ns}</b> sur ${ts} · du ${esc(dateLongue(D.ecole.debut))} au ${esc(dateLongue(D.ecole.fin))}</p><div class="jauge" role="img" aria-label="Semaine ${ns} sur ${ts}"><span style="width:${Math.min(100,Math.round(ns/ts*100))}%"></span></div></div></section>
      <section class="carte s6"><div class="ent"><h2>Prochains congés</h2></div><ul class="liste mt8">${prochainsCg.map(c=>`<li><div class="ligne"><span class="code neutre">${ic('soleil')}</span><span><span class="t">${esc(c.nom)}</span><span class="s">${c.du===c.au?esc(cap(jourLong(c.du))):'Du '+esc(jourLong(c.du))+' au '+esc(jourLong(c.au))}</span></span><span class="puce">${dans(c.du)}</span></div></li>`).join('')||'<li class="vide">Aucun congé à venir.</li>'}</ul></section></div>`;
}
const dans=s=>{const n=ecart(AUJ,s);return n<0?'en cours':n===0?'aujourd’hui':n===1?'demain':n<14?'dans '+n+' jours':'dans '+Math.round(n/7)+' semaines';};

/* ---------- Examens ---------- */
/* Comme l’accueil : ce qu’il faut faire en cartes de couleur côte à côte, les quatre prochains examens en colonnes comme la semaine,
   puis les derniers résultats à côté de « S’entraîner ». Le reste s’ouvre dans une fenêtre (tous les examens, tous les résultats). */
const examensAVenir=()=>D.seances.filter(s=>s.date>=AUJ&&estExam(s)&&!s.annule);
const derniersRes=()=>[...D.res].reverse();
const resTxt=R=>`moyenne ${R.moy!=null?R.moy+' %':'—'} · ${R.ok} réussi${R.ok>1?'s':''} sur ${R.n}`;
const resTxtC=R=>R.moy!=null?resTxt(R):`${R.ok} réussi${R.ok>1?'s':''} sur ${R.n}`;
const pctTxt=x=>x.pct!=null?x.pct+' %':'—';
const ligneRes=(x,long)=>{const m=M(x.mod)||{}, t=RES[x.v]||['',x.v];
  return `<li><div class="re-l"><span class="re-t"><span class="t">${esc(m.nom||x.nom)}</span><span class="s">${x.mod?'M'+x.mod+' · ':''}${long?'examen '+esc(x.nom)+' · ':''}${esc(long?jourCourt(x.date):cap(jourLong(x.date)))}</span></span><span class="re-v">${x.pct!=null?`<b class="tnum">${pctTxt(x)}</b>`:''}<span class="puce ${t[0]}">${t[1]}</span></span></div></li>`;};
/* ce qu’il faut faire : examens blancs ouverts, reprises d’examen, grilles à reprendre */
function aFaire(){
  const out=[];
  for(const b of blancsAFaire()){const cur=tentDe(b.id).find(t=>!t.fin);
    out.push({k:'blanc',type:'Examen blanc',info:`${pl(b.nb,'question','questions')} · ${b.duree} min`,nom:cap(b.nom.replace(/^Examen blanc · /,'')),
      quand:cur?`En cours · il reste ${Math.ceil(restant(cur)/60)} min`:b.au?`À faire avant le ${jourLong(b.au)}`:'À faire',proche:!!cur||(!!b.au&&ecart(AUJ,b.au)<=7),
      btn:`<button type="button" class="btn primaire" data-blanc="${esc(b.id)}">${cur?'Reprendre':'Commencer'}<span class="sr"> : ${esc(b.nom)}</span></button>`});}
  for(const r of examensARepr()){const m=M(r.mod)||{}, j=jourReprise(r.date);
    out.push({k:'reprise',type:'Reprise d’examen',info:codeM(r.mod),nom:m.nom||r.nom,quand:j?'Le '+jourLong(j.date):'Date à venir',proche:!!j&&ecart(AUJ,j.date)<=7,
      btn:j?`<button type="button" class="btn" data-seance="${esc(j.id)}">Voir<span class="sr"> la journée de reprise</span></button>`:''});}
  for(const e of aReprendre().sort((a,b)=>a.date.localeCompare(b.date))){const g=G(e.grille)||{essais:2}, reste=Math.max(0,(g.essais||2)-D.evals.filter(x=>x.grille===e.grille).length);
    out.push({k:'grille',type:'Grille à reprendre',info:codeM(e.mod),nom:e.nom,quand:reste?pl(reste,'essai restant','essais restants')+', avec votre enseignant':'Plus d’essai : voyez votre enseignant',proche:false,
      btn:`<button type="button" class="btn" data-eval="${esc(e.id)}">Voir<span class="sr"> l’évaluation : ${esc(e.nom)}</span></button>`});}
  return out;
}
/* s’entraîner : le menu des modules et Commencer */
const modsQuestions=()=>[...new Set(poolEntr().map(q=>q.mod))].sort((a,b)=>a-b);
function champEntr(){
  const mods=modsQuestions(), choisi=mods.includes(ETAT.entrMod)?ETAT.entrMod:mods[0];
  if(!mods.length) return '<p class="txt">Aucune question d’entraînement pour l’instant.</p>';
  return `<div class="entr-champ"><label class="lbl-champ" for="entr-mod">Module</label><div class="entr-row"><select id="entr-mod" class="sel">${mods.map(c=>`<option value="${c}"${choisi===c?' selected':''}>${c?'M'+c+' · '+esc((M(c)||{}).nom||''):'Sans module'}</option>`).join('')}</select><button type="button" class="btn" data-entr>Commencer</button></div></div>`;
}
/* examens blancs déjà faits : meilleur résultat, refaire */
function faitsHtml(){
  const f=blancsOuverts().filter(b=>tentDe(b.id).some(t=>t.fin)).map(b=>{const T=tentDe(b.id), cur=T.find(t=>!t.fin), N=T.filter(notee), best=N.length?Math.max(...N.map(t=>+t.pct||0)):null;
    return `<li><div class="fait-l"><span class="fait-t"><span class="t">${esc(b.nom)}</span><span class="s">${best==null?'Remis · en attente de correction':`Meilleur résultat : <b class="${best>=b.seuil?'ok-t':'bad-t'}">${best} %</b>`}</span></span><button type="button" class="btn${cur?' primaire':''}" data-blanc="${esc(b.id)}">${cur?'Reprendre':'Refaire'}<span class="sr"> : ${esc(b.nom)}</span></button></div></li>`;}).join('');
  return f?`<div class="faits"><h3 class="sous-t">Examens blancs faits</h3><ul class="liste">${f}</ul></div>`:'';
}
function vueExamens(){
  const L=examensAVenir(), F=aFaire(), Rs=resultats(), res=derniersRes(), p=L[0], rev=p&&poolEntr().some(q=>q.mod===p.mod);
  const tuile=x=>`<div class="ta ${x.k}"><span class="h">${esc(x.type)} · ${esc(x.info)}</span><span class="n">${esc(x.nom)}</span><span class="m${x.proche?' proche':''}">${esc(x.quand)}</span>${x.btn?`<span class="b">${x.btn}</span>`:''}</div>`;
  const col=(s,i)=>{const d=parse(s.date);return `<div class="sj${i?'':' premier'}"><h3><span>${esc(cap(JOURS[d.getDay()]))} ${dn(d)} ${MOIS_C[d.getMonth()]}</span> <span class="dans-c">${esc(dans(s.date))}</span></h3>
    <button type="button" class="cc ${s.mod?ton(s.mod):'k7'}" data-seance="${esc(s.id)}"><span class="h">${h(s.debut)} à ${h(s.fin)}</span><span class="n">${s.mod?`<b>M${s.mod}</b> `:''}${esc(s.titre)}</span>${s.ens?`<span class="m">${esc(s.ens)}</span>`:''}</button></div>`;};
  const rl=x=>{const m=M(x.mod)||{}, t=RES[x.v]||['',x.v];
    return `<li><div class="ra-l ${x.mod?ton(x.mod):''}"><span class="code${x.mod?'':' neutre'}">${codeM(x.mod)}</span><span class="ra-t"><span class="t">${esc(m.nom||x.nom)}</span><span class="s">${esc(cap(jourLong(x.date)))}</span></span><span class="ra-v">${x.pct!=null?`<b class="tnum">${pctTxt(x)}</b>`:''}<span class="puce ${t[0]}">${t[1]}</span></span></div></li>`;};
  const rlA=x=>{const m=M(x.mod)||{};return `<li><div class="ra-l ${x.mod?ton(x.mod):''}"><span class="code${x.mod?'':' neutre'}">${codeM(x.mod)}</span><span class="ra-t"><span class="t">${esc(m.nom||x.nom)}</span><span class="s">${esc(cap(jourLong(x.date)))}</span></span><span class="ra-v"><span class="puce info">En attente du résultat</span></span></div></li>`;};
  return titre('Examens',sousTitre(D.eleve.classe,'seuil de réussite '+D.ecole.seuil+' %'))+`<div class="grille examens">
  <section class="carte s12" aria-labelledby="h-afaire"><div class="ent"><h2 id="h-afaire">À faire</h2>${F.length?`<small>${F.length} à faire</small>`:''}</div>
    <div class="corps">${F.length?`<div class="ta-g">${F.map(tuile).join('')}</div>`:'<p class="rien-a">Rien à faire pour l’instant.</p>'}</div></section>
  <section class="carte s12" aria-labelledby="h-avenir"><div class="ent"><h2 id="h-avenir">Prochains examens</h2>${L.length?`<div class="ent-act">${rev?`<button type="button" class="btn" data-reviser="${p.mod}">Réviser le module ${p.mod}</button>`:''}${L.length>1?`<button type="button" class="btn" data-tous-examens>Voir les ${L.length} examens</button>`:''}</div>`:''}</div>
    <div class="corps">${L.length?`<div class="sem ex4">${L.slice(0,4).map(col).join('')}</div>`:'<p class="rien-a">Aucun examen prévu.</p>'}</div></section>
  <section class="carte s8 resultats" aria-labelledby="h-res"><div class="ent"><h2 id="h-res">Mes derniers résultats</h2>${Rs.n?`<div class="ent-act"><small>${resTxtC(Rs)}</small>${res.length>3?`<button type="button" class="btn" data-tous-res>Tous mes résultats</button>`:''}</div>`:''}</div>
    ${Rs.n||D.attente.length?`<ul class="liste">${D.attente.slice(0,3).map(rlA).join('')}${res.slice(0,3).map(rl).join('')}</ul>`:'<p class="vide">Aucun résultat pour l’instant.</p>'}</section>
  <section class="carte s4 entr" aria-labelledby="h-entr"><div class="ent"><h2 id="h-entr">S’entraîner</h2></div><div class="corps"><p class="txt">Des questions au hasard d’un module, avec la réponse tout de suite. Rien n’est noté.</p>${champEntr()}</div>${faitsHtml()}</section>
</div>`;
}
/* Tous les examens à venir, par mois */
function feuilleExamens(){
  const L=examensAVenir(), parMois={};for(const s of L){(parMois[s.date.slice(0,7)]=parMois[s.date.slice(0,7)]||[]).push(s);}
  ouvrirFeuille(haut('Examens à venir',sousTitre(D.eleve.classe,pl(L.length,'examen','examens')+' d’ici la fin de l’année'))
    +Object.keys(parMois).map(k=>{const [y,m]=k.split('-').map(Number);
      return `<h3 class="sous-t">${cap(MOIS[m-1])} ${y}</h3><ul class="liste">${parMois[k].map(s=>`<li><button type="button" class="ligne ${s.mod?ton(s.mod):''}" data-seance="${esc(s.id)}"><span class="code${s.mod?'':' neutre'}">${codeM(s.mod)}</span><span><span class="t">${esc(s.titre)}</span><span class="s">${esc(cap(jourLong(s.date)))} · ${h(s.debut)} à ${h(s.fin)}${s.ens?' · '+esc(s.ens):''}</span></span><span class="puce">${dans(s.date)}</span></button></li>`).join('')}</ul>`;}).join(''));
}
/* Tous mes résultats */
function feuilleResultats(){
  const Rs=resultats(), L=derniersRes();
  ouvrirFeuille(haut('Mes résultats',sousTitre(D.eleve.classe,resTxtC(Rs)))+`<ul class="liste">${L.map(x=>ligneRes(x,true)).join('')}</ul>`);
}

/* ---------- Formation ---------- */
function ligneModule(x){
  const pct=x.tot?Math.round(x.fait/x.tot*100):0, et={fini:['ok','Terminé'],cours:['info','En cours'],avenir:['','À venir']}[x.etat];
  return `<li><button type="button" class="mod-l ${ton(x.c)}" data-module="${x.c}"><span class="code">M${x.c}</span><span class="mod-t"><span class="t">${esc(x.m.nom)}</span><span class="s">${esc(x.m.charge)}${x.prochaine&&x.etat!=='fini'?(x.m.charge?' · ':'')+'prochain cours '+esc(jourCourt(x.prochaine.date)):''}</span></span>
    <span class="mj2"><span class="jauge" role="img" aria-label="${heures(x.fait)} heures sur ${heures(x.tot)}"><span style="width:${pct}%"></span></span><span class="h tnum">${heures(x.fait)} h sur ${heures(x.tot)} h</span></span><span class="puce ${et[0]}">${et[1]}</span></button></li>`;
}
function vueFormation(){
  const der=derniersEssais(), gr=D.grilles.map(g=>({g,e:der[g.id]})), okG=gr.filter(x=>x.e&&x.e.res==='reussi').length, enpqG=gr.filter(x=>x.g.enpq), okE=enpqG.filter(x=>x.e&&x.e.res==='reussi').length;
  const fini=MODS.filter(x=>x.etat==='fini').length, cours=MODS.filter(x=>x.etat==='cours').length;
  const certOk=D.certs.filter(c=>!c.expire||c.expire>=AUJ).length, recus=D.pieces.filter(p=>p.recu).length, hp=HTOT?Math.round(HFAIT/HTOT*100):0;
  const signer=aSigner();
  return titre('Formation',esc(D.ecole.programme),`<button type="button" class="btn" data-releve>${ic('imprimer')}Mon relevé</button> <button type="button" class="btn" data-bul>${ic('imprimer')}Mon bulletin</button>`)
    +(signer.length?`<section class="carte avis"><div class="ent"><h2>À signer</h2><small>${pl(signer.length,'évaluation','évaluations')}</small></div><p class="corps-p">Ouvrez l’évaluation et signez pour confirmer que vous avez pris connaissance du résultat.</p>
      <ul class="liste mt8">${signer.map(e=>`<li><button type="button" class="ligne ${e.mod?ton(e.mod):''}" data-eval="${esc(e.id)}"><span class="code${e.mod?'':' neutre'}">${codeM(e.mod)}</span><span><span class="t">${esc(e.nom)}</span><span class="s">Essai ${e.essai} · ${esc(jourCourt(e.date))} · ${e.score} %${e.par?' · '+esc(e.par):''}</span></span><span class="puce warn">${ic('stylo','petit')}À signer</span></button></li>`).join('')}</ul></section>`:'')
    +`<div class="tuiles">
      <div class="carte tuile"><span class="lbl">Heures suivies</span><span class="val">${nombre(heures(HFAIT))} h<small>sur ${nombre(heures(HTOT))} h à l’horaire</small></span><div class="jauge" role="img" aria-label="${hp} %"><span style="width:${hp}%"></span></div>${D.ecole.progH?`<span class="det">Programme : ${nombre(D.ecole.progH)} h</span>`:''}</div>
      <div class="carte tuile"><span class="lbl">Modules</span><span class="val">${cours}<small>en cours</small></span><span class="det">${fini} terminé${fini>1?'s':''} · ${MODS.length-fini-cours} à venir</span></div>
      <div class="carte tuile"><span class="lbl">Grilles pratiques réussies</span><span class="val">${okG}<small>sur ${gr.length}</small></span><span class="det">${aReprendre().length} à reprendre</span></div>
      <div class="carte tuile"><span class="lbl">Dossier pour l’ENPQ</span><span class="val">${recus}<small>pièces sur ${D.pieces.length}</small></span><span class="det">${okE} grille${okE>1?'s':''} exigée${okE>1?'s':''} réussie${okE>1?'s':''} sur ${enpqG.length}</span></div></div>`
    +`<div class="grille"><section class="carte s7"><div class="ent"><h2>Mes modules</h2><small>${MODS.length} au programme</small></div>${MODS.length?`<ul class="liste mt8">${MODS.map(ligneModule).join('')}</ul>`:'<p class="vide">Aucun module à l’horaire de la classe.</p>'}</section>
      <div class="s5 pile">
      <section class="carte"><div class="ent"><h2>Grilles pratiques</h2><small>${okG} sur ${gr.length}</small></div>${gr.length?`<ul class="liste mt8">${gr.sort((a,b)=>(a.e?(a.e.res==='echec'?0:1):2)-(b.e?(b.e.res==='echec'?0:1):2)||a.g.mod-b.g.mod).map(({g,e})=>{const dedans=`<span class="code${g.mod?'':' neutre'}">${codeM(g.mod)}</span><span><span class="t">${esc(g.nom)}</span><span class="s">${e?`Essai ${e.essai} · ${esc(jourCourt(e.date))} · ${e.score} %${e.par?' · '+esc(e.par):''}`:'Pas encore évaluée'}${g.enpq?' · exigée pour l’ENPQ':''}${e&&!sigEleve(e)?' · <b>à signer</b>':''}</span></span>${e?(e.res==='reussi'?'<span class="puce ok">Réussie</span>':'<span class="puce warn">À reprendre</span>'):'<span class="puce">À venir</span>'}`;
        return e?`<li><button type="button" class="ligne ${g.mod?ton(g.mod):''}" data-eval="${esc(e.id)}">${dedans}</button></li>`:`<li><div class="ligne ${g.mod?ton(g.mod):''}">${dedans}</div></li>`;}).join('')}</ul>`:'<p class="vide">Aucune grille pratique.</p>'}</section>
      <section class="carte"><div class="ent"><h2>Certificats</h2><small>${certOk} valide${certOk>1?'s':''}</small></div>${D.certs.length?`<ul class="liste mt8">${D.certs.map(c=>`<li><div class="ligne"><span class="code neutre">${ic('ok')}</span><span><span class="t">${esc(c.nom)}</span><span class="s">${c.obtenu?'Obtenu le '+esc(dateLongue(c.obtenu)):''}${c.expire?(c.obtenu?' · ':'')+'jusqu’au '+esc(dateLongue(c.expire)):''}</span></span>${c.expire&&c.expire<AUJ?'<span class="puce bad">Expiré</span>':c.expire&&c.expire<iso(addDays(parse(AUJ),60))?'<span class="puce warn">À renouveler</span>':'<span class="puce ok">Valide</span>'}</div></li>`).join('')}</ul>`:'<p class="vide">Aucun certificat inscrit.</p>'}</section>
      ${typeof stCarteEleve==='function'?stCarteEleve(D.stage,AUJ):''}
      ${eeExt('formation')}
      ${carteCondition()}
      <section class="carte"><div class="ent"><h2>Dossier pour l’ENPQ</h2><small>${recus} sur ${D.pieces.length}</small></div><ul class="liste mt8">${D.pieces.map(p=>`<li><div class="ligne"><span class="code neutre">${p.recu?ic('ok'):ic('horloge')}</span><span><span class="t">${esc(p.nom)}</span><span class="s">${p.recu?'Reçue le '+esc(dateLongue(String(p.recu).slice(0,10))):'À remettre à l’administration'}</span></span>${p.recu?'<span class="puce ok">Reçue</span>':'<span class="puce warn">Manquante</span>'}</div></li>`).join('')}</ul></section></div></div>`;
}

/* ---------- Moi ---------- */
function calendrierPresences(){
  const pres={};for(const p of D.pres)(pres[p.date]=pres[p.date]||[]).push(p);
  const debut=lundi(parse(D.ecole.debut)), fin=parse(AUJ<D.ecole.fin?AUJ:D.ecole.fin);
  const cols=[];let d=debut;
  while(d<=fin){cols.push(new Date(d));d=addDays(d,7);}
  const out=[];
  ['L','M','M','J','V'].forEach((l,i)=>out.push(`<span class="jl" style="grid-column:1;grid-row:${i+2}">${l}</span>`));
  let moisPrec=-1;
  cols.forEach((w,ci)=>{
    if(w.getMonth()!==moisPrec){out.push(`<span class="mo" style="grid-column:${ci+2}">${MOIS_C[w.getMonth()]}</span>`);moisPrec=w.getMonth();}
    for(let i=0;i<5;i++){const x=addDays(w,i), s=iso(x), ss=(parJour[s]||[]).filter(z=>!z.annule), cg=conge(s), pp=pres[s];
      let cls='x', lab='';
      if(s<D.ecole.debut||s>AUJ){cls='x';}
      else if(cg&&!ss.length){cls='cg';lab=cap(jourLong(s))+' : '+cg.nom;}
      else if(ss.length&&s<AUJ){const st=pp?(pp.find(p=>p.st==='A')||pp.find(p=>p.st==='M')||pp.find(p=>p.st==='R')||pp[0]).st:null;cls=st||'n';lab=cap(jourLong(s))+' : '+(st?PRES[st][1]:'présence non prise');}
      else if(ss.length&&s===AUJ){cls='n';lab='Aujourd’hui : présence à venir';}
      out.push(`<i class="${cls}" style="grid-column:${ci+2};grid-row:${i+2}"${lab?`${cls==='P'?'':' tabindex="0"'} role="img" aria-label="${esc(lab)}" data-bulle="${esc(lab)}"`:''}></i>`);
    }
  });
  return `<div class="cal-wrap"><div class="cal">${out.join('')}</div></div>
    <p class="legende"><span><i class="P"></i>Présent</span><span><i class="R"></i>En retard</span><span><i class="M"></i>Absence motivée</span><span><i class="A"></i>Absent</span><span><i></i>Non prise</span><span><i class="cg"></i>Congé</span></p>`;
}
function carteAnnonces(){
  const nouv=new Set(nonLues().map(a=>a.id)), NIV={warn:['warn','Important'],urgent:['bad','Urgent']};
  return `<section class="carte s8" id="moi-annonces"><div class="ent"><h2 tabindex="-1">Annonces</h2><small>${D.ann.length?(nouv.size?pl(nouv.size,'nouvelle','nouvelles'):'tout est lu'):''}</small></div>
    ${D.ann.length?`<ul class="liste mt8">${D.ann.map(a=>`<li class="ann"><div class="tt"><b>${esc(a.titre)}</b>${NIV[a.niv]?`<span class="puce ${NIV[a.niv][0]}">${NIV[a.niv][1]}</span>`:''}${nouv.has(a.id)?'<span class="puce rouge">Nouvelle</span>':''}</div><p class="pre">${esc(a.texte)}</p>${a.lien&&/^https?:\/\//i.test(a.lien.url)?`<p><a href="${esc(a.lien.url)}" target="_blank" rel="noopener">${esc(a.lien.texte)}</a></p>`:''}${a.par||a.le?`<small>${esc([a.par,a.le?jourCourt(a.le):''].filter(Boolean).join(' · '))}</small>`:''}</li>`).join('')}</ul>`:'<p class="vide">Aucune annonce.</p>'}</section>`;
}
function vueMoi(){
  const E=D.eleve, P=statsPres(), absences=D.pres.filter(p=>p.st!=='P').slice().reverse(), docsOk=E.docs.filter(x=>x.recu).length, Fr=D.frais;
  const RAC=[['moi-annonces','Annonces'],['moi-presences','Présences'],Fr?['moi-frais','Frais']:null,['moi-documents','Documents'],D.equip?['moi-equipement','Équipement']:null,['moi-donnees','Mes données'],['moi-ecole','L’école']].filter(Boolean);
  const pp=Fr&&Fr.du?Math.min(100,Math.round(Fr.paye/Fr.du*100)):0;
  let cum=0;
  const ech=Fr?Fr.ech.map(e=>{cum+=e.montant;return Object.assign({},e,{paye:cum<=Fr.paye});}):[];
  return titre('Moi',sousTitre(E.classe,E.numero!==''?'n° '+E.numero:''))
    +`<nav class="raccourcis" aria-label="Aller à une section">${RAC.map(([id,l])=>`<button type="button" data-section="${id}">${l}</button>`).join('')}</nav>`
    +`<div class="grille"><section class="carte s4 ident"><div class="haut">${E.photo?`<img class="avatar photo" src="${esc(E.photo)}" alt="">`:`<span class="avatar" aria-hidden="true">${esc(initiales())}</span>`}<div><h2>${esc(E.nom)}</h2><p>${esc([E.grade,E.classe].filter(Boolean).join(' · '))}</p></div></div>
        <dl class="kv">${D.ecole.programme?`<dt>Programme</dt><dd>${esc(D.ecole.programme)}</dd>`:''}${E.principal?`<dt>Enseignant principal</dt><dd>${esc(E.principal)}</dd>`:''}${E.service?`<dt>Service parrain</dt><dd>${esc(E.service)}</dd>`:''}${E.courriel?`<dt>Courriel</dt><dd class="coord"><span>${esc(E.courriel)}</span></dd>`:''}${E.tel?`<dt>Téléphone</dt><dd class="coord tnum"><span>${esc(E.tel)}</span></dd>`:''}</dl>${locked()&&mdpPossible()?'<div class="actions"><button type="button" class="btn" data-cf="mdp">Changer mon mot de passe</button></div>':''}</section>
      ${carteAnnonces()}
      <section class="carte s8" id="moi-presences"><div class="ent"><h2 tabindex="-1">Mes présences</h2><small>depuis la rentrée</small></div><div class="corps">
        <div class="tuiles t3"><div class="tuile"><span class="lbl">Présence</span><span class="val">${P.taux!=null?P.taux+' %':'—'}</span></div><div class="tuile"><span class="lbl">Retards</span><span class="val">${P.st.R}</span></div><div class="tuile"><span class="lbl">Absences</span><span class="val">${P.st.A+P.st.M}</span><span class="det">${P.st.M?P.st.M+' motivée'+(P.st.M>1?'s':''):''}</span></div></div>
        ${calendrierPresences()}</div>
        ${absences.length?`<ul class="liste bord-h">${absences.map(p=>{const m=M(p.mod)||{};return `<li><div class="ligne ${p.mod?ton(p.mod):''}"><span class="code${p.mod?'':' neutre'}">${codeM(p.mod)}</span><span><span class="t">${esc(m.nom||((D.seances.find(s=>s.id===p.key)||{}).titre)||'')}</span><span class="s">${esc(cap(jourLong(p.date)))}</span></span><span class="puce ${PRES[p.st][0]}">${PRES[p.st][1]}</span></div></li>`;}).join('')}</ul>`:''}</section>
      ${Fr?`<section class="carte s4" id="moi-frais"><div class="ent"><h2 tabindex="-1">Mes frais</h2><small>${argent(Fr.paye)} payés</small></div><div class="corps"><p class="mb8"><b>${argent(Fr.paye)}</b> sur ${argent(Fr.du)}</p><div class="jauge ok" role="img" aria-label="${pp} % payé"><span style="width:${pp}%"></span></div></div>
        ${ech.length?`<ul class="liste bord-h">${ech.map(e=>`<li><div class="ligne"><span class="code neutre">${e.paye?ic('ok'):ic('horloge')}</span><span><span class="t">${argent(e.montant)}</span><span class="s">${esc(e.nom)}${e.date?' · '+esc(dateLongue(e.date)):''}</span></span>${e.paye?'<span class="puce ok">Payé</span>':e.date&&e.date<AUJ?'<span class="puce bad">En retard</span>':e.date?`<span class="puce">${dans(e.date)}</span>`:'<span class="puce warn">À payer</span>'}</div></li>`).join('')}</ul>`:''}</section>`:''}
      <section class="carte s4" id="moi-documents"><div class="ent"><h2 tabindex="-1">Documents d’admission</h2><small>${docsOk} sur ${E.docs.length}</small></div><ul class="liste mt8">${E.docs.map(x=>`<li><div class="ligne"><span class="code neutre">${x.recu?ic('ok'):ic('doc')}</span><span><span class="t">${esc(x.nom)}</span><span class="s">${x.recu?'Reçu le '+esc(dateLongue(String(x.recu).slice(0,10))):'À remettre'}</span></span>${x.recu?'<span class="puce ok">Reçu</span>':'<span class="puce warn">Manquant</span>'}</div></li>`).join('')}</ul></section>
      ${D.equip?`<section class="carte s4" id="moi-equipement"><div class="ent"><h2 tabindex="-1">Mon équipement</h2><small>${D.equip.length} prêté${D.equip.length>1?'s':''}</small></div>${D.equip.length?`<ul class="liste mt8">${D.equip.map(q=>`<li><div class="ligne"><span class="code neutre">${ic('casque')}</span><span><span class="t">${esc(q.nom)}</span><span class="s">${esc([q.code,q.taille?'taille '+q.taille:''].filter(Boolean).join(' · '))}</span></span><span class="puce">Prêté</span></div></li>`).join('')}</ul>`:'<p class="vide">Aucun équipement prêté.</p>'}</section>`:''}
      <section class="carte s4" id="moi-donnees"><div class="ent"><h2 tabindex="-1">Mes données</h2><small>Loi 25</small></div><div class="corps">
        <p class="mb8"><b>Photo de profil</b> : ${E.photoOk?`<span class="puce ok">J’y consens</span>${E.photoOkLe?' depuis le '+esc(dateLongue(E.photoOkLe)):''}`:'<span class="puce warn">Pas de consentement</span>'}</p>
        <p class="aide mt0" id="moi-photo-avis">${E.photoOk?'Votre photo peut paraître dans le site (listes, menu, votre espace).':'Sans votre consentement, votre photo ne paraît nulle part dans le site, sauf dans votre dossier à l’administration.'}</p>
        ${E.moi?`<div class="actions"><button type="button" class="btn" id="moi-photo-btn" data-cf="photo-ok" data-v="${E.photoOk?'0':'1'}">${E.photoOk?'Retirer mon consentement':'Je consens à l’affichage de ma photo'}</button></div>
        <p class="mt8"><b>Mon dossier</b> : téléchargez tout ce que le site garde sur vous (fichier JSON).</p><div class="actions"><button type="button" class="btn" id="moi-export" data-cf="export">${ic('doc')}Exporter mon dossier</button></div>`:'<p class="aide">Aperçu : l’élève fait ces choix depuis son propre compte.</p>'}</div></section>
      <section class="carte s4" id="moi-ecole"><div class="ent"><h2 tabindex="-1">L’école</h2></div><div class="corps"><dl class="kv"><dt>Nom</dt><dd>${esc(D.ecole.nom||'—')}</dd>${D.ecole.lieux.map(l=>`<dt>${esc(l.role||'Adresse')}</dt><dd>${esc(l.adresse)}</dd>`).join('')}${D.ecole.tel?`<dt>Téléphone</dt><dd class="tnum"><a href="${esc(telLien(D.ecole.tel))}">${esc(D.ecole.tel)}</a></dd>`:''}${D.ecole.courriel?`<dt>Courriel</dt><dd><a href="mailto:${esc(D.ecole.courriel)}">${esc(D.ecole.courriel)}</a></dd>`:''}</dl><p class="mt8"><a href="#confidentialite" data-cf="conf">Confidentialité et renseignements personnels</a></p></div></section></div>`;
}

/* ---------- feuilles de détail ---------- */
/* Pendant qu’une fenêtre est ouverte, le reste de la page est inerte : le focus et le lecteur d’écran restent dedans.
   À la fermeture, le focus revient au bouton qui l’a ouverte (retrouvé par sa clé si la page a été redessinée). */
let retour=null;
const FOND=['#apercu','.bandeau','#vue'];
const CLES=['data-seance','data-module','data-blanc','data-eval','data-sem','data-mois','data-mode','data-jour','data-passes','data-present','data-releve','data-imprimer','data-entr','data-section','data-vue-cible','data-reviser','data-tous-examens','data-tous-res'];
function cleDe(el){if(!el||!el.hasAttribute)return null;for(const a of CLES)if(el.hasAttribute(a)){const v=el.getAttribute(a);return v?`[${a}="${CSS.escape(v)}"]`:`[${a}]`;}return el.id?'#'+CSS.escape(el.id):null;}
function ouvrirFeuille(html,cible,large){
  const f=$('#feuille');
  if(f.hidden){const a=actif();retour={el:a,cle:cleDe(a)};}
  f.innerHTML=html;f.classList.toggle('large',!!large);f.hidden=false;$('#voile').hidden=false;document.body.style.overflow='hidden';bulle.hidden=true;
  for(const s of FOND)$(s).inert=true;
  f.scrollTop=0;
  const b=(cible&&f.querySelector(cible))||f.querySelector('.fermer');if(b)b.focus();
}
function fermerFeuille(){
  const f=$('#feuille');if(f.hidden)return;
  f.hidden=true;f.innerHTML='';f.classList.remove('large');$('#voile').hidden=true;document.body.style.overflow='';
  for(const s of FOND)$(s).inert=false;
  ETAT.entr=null;ETAT.justeSigne=null;ETAT.vueTent=null;
  const r=retour;retour=null;
  const el=r&&(r.el&&r.el.isConnected&&R.contains(r.el)?r.el:r.cle?$('#vue '+r.cle):null);
  (el||$('#vue')).focus({preventScroll:!el});
}
const haut=(t,s)=>`<div class="haut"><div><h2 id="f-titre">${t}</h2>${s?`<p>${s}</p>`:''}</div><button type="button" class="fermer" data-fermer aria-label="Fermer">${ic('x')}</button></div>`;
function feuilleSeance(id){
  const s=D.seances.find(x=>x.id===id);if(!s)return;const m=M(s.mod), ex=estExam(s), p=s.date<AUJ?presence(s):null;
  const rows=[['Date',cap(jourLong(s.date))],['Heures',h(s.debut)+' à '+h(s.fin)],ex?['Examen',examNom(s)]:['Cours',coursTxt(s).replace(/^Cours /,'')],['Genre',genre(s)],['Enseignant',s.ens],['Lieu',s.lieux.join(', ')],
    m?['Module',`M${s.mod} · ${m.hT+m.hP} h au programme${m.u?' · '+m.u+' unité'+(m.u>1?'s':''):''}`]:null,extras(s).length?['À noter',extras(s).join(', ')]:null,p?['Ma présence',PRES[p][1]]:null].filter(r=>r&&r[1]);
  ouvrirFeuille(haut(`${s.mod?'M'+s.mod+' · ':''}${esc(s.titre)}`,esc(D.eleve.classe))+`<dl class="kv">${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
    +(s.annule?'<p class="remarque">Cette séance est annulée.</p>':'')+(ex&&s.date>=AUJ?`<p class="remarque">Seuil de réussite : ${D.ecole.seuil} %. Les examens blancs et « S’entraîner », dans l’onglet Examens, aident à s’y préparer.</p>`:'')
    +eeExt('seance',s)
    +(s.mod&&MODS.some(x=>x.c===s.mod)?`<div class="actions"><button type="button" class="btn" data-module="${s.mod}">Voir le module M${s.mod}</button></div>`:''));
}
function feuilleModule(c){
  const x=MODS.find(z=>z.c===+c);if(!x)return;
  const res=D.res.filter(r=>r.mod===x.c), gr=D.grilles.filter(g=>g.mod===x.c), der=derniersEssais();
  ouvrirFeuille(haut(`M${x.c} · ${esc(x.m.nom)}`,sousTitre(x.m.charge,`${x.m.hT} h de théorie, ${x.m.hP} h de pratique`,x.m.u?`${x.m.u} unité${x.m.u>1?'s':''}`:''))
    +`<p class="mb8"><b>${heures(x.fait)} h</b> suivies sur ${heures(x.tot)} h</p><div class="jauge" role="img" aria-label="${heures(x.fait)} heures sur ${heures(x.tot)}"><span style="width:${x.tot?Math.round(x.fait/x.tot*100):0}%"></span></div>`
    +(res.length?`<ul class="liste">${res.map(r=>`<li><div class="ligne"><span class="code exam">${ic('examens')}</span><span><span class="t">Examen ${esc(r.nom)}</span><span class="s">${esc(cap(jourLong(r.date)))}</span></span><span class="puce ${(RES[r.v]||['',''])[0]}">${r.pct!=null?r.pct+' % · ':''}${(RES[r.v]||['',r.v])[1]}</span></div></li>`).join('')}</ul>`:'')
    +(gr.length?`<ul class="liste">${gr.map(g=>{const e=der[g.id], dedans=`<span class="code neutre">${ic('ok')}</span><span><span class="t">${esc(g.nom)}</span><span class="s">Grille pratique${e?' · essai '+e.essai+', '+esc(jourCourt(e.date)):''}</span></span>${e?(e.res==='reussi'?'<span class="puce ok">Réussie</span>':'<span class="puce warn">À reprendre</span>'):'<span class="puce">À venir</span>'}`;
      return e?`<li><button type="button" class="ligne" data-eval="${esc(e.id)}">${dedans}</button></li>`:`<li><div class="ligne">${dedans}</div></li>`;}).join('')}</ul>`:'')
    +`<ul class="liste">${x.ss.map(s=>ligneSeance(s,true)).join('')}</ul>`);
}
/* ---------- condition physique : chaque épreuve, son dernier résultat, l’écart au seuil, la courbe (14-physique.js) ---------- */
function carteCondition(){
  const L=D.physique.filter(p=>p.pts.length);
  return `<section class="carte" id="ee-phys"><div class="ent"><h2>Condition physique</h2><small>${pl(L.length,'épreuve faite','épreuves faites')} sur ${D.physique.length}</small></div>
    ${L.length?`<ul class="liste mt8">${L.map((p,i)=>{const x=p.pts[p.pts.length-1], ok=phOk(p,x.valeur);
      return `<li><div class="ligne ph-l"><span><span class="t">${esc(p.nom)}</span><span class="s">${esc(phFmt(p,x.valeur))} · ${esc(jourCourt(x.date))}${phSeuil(p)!=null&&p.unite!=='reussi'?' · seuil '+esc(phFmt(p,phSeuil(p))):''}</span></span>${ok==null?'':`<span class="puce ${ok?'ok':'bad'}">${esc(phEcart(p,x.valeur))}</span>`}
        <span class="ph-c">${phSpark(p,p.pts,'eeph-'+i)}${phTable(p,p.pts)}</span></div></li>`;}).join('')}</ul>`:'<p class="vide">Aucun résultat pour l’instant.</p>'}</section>`;
}
/* ---------- photos d’une évaluation : les vignettes s’agrandissent dans une feuille ---------- */
const photoData=id=>{for(const L of Object.values(EP.data)) for(const p of L||[]) if(p.id===id) return p.data;return '';};
function photosEval(id){
  const L=D.photos.filter(p=>p.eval===id);if(!L.length) return '';
  return `<h3 class="sous-t">Photos · ${L.length}</h3><ul class="ph-vign">${L.map((p,i)=>`<li><button type="button" class="vign" data-photo="${esc(p.id)}" data-pev="${esc(id)}" aria-label="${esc('Agrandir la photo '+(i+1)+' sur '+L.length)}"><img src="${esc(photoData(p.id))}" alt=""></button></li>`).join('')}</ul>`;
}
function feuillePhoto(id,ev){
  const L=D.photos.filter(p=>p.eval===ev), i=L.findIndex(p=>p.id===id), p=L[i];if(!p) return;
  ouvrirFeuille(haut(`Photo ${i+1} sur ${L.length}`,sousTitre(p.par?'Prise par '+p.par:'',p.le?jourCourt(jourLocal(p.le)):''))+`<img class="photo-grande" src="${esc(photoData(p.id))}" alt="${esc('Photo '+(i+1)+' de l’évaluation'+(p.par?', prise par '+p.par:''))}">
    <div class="actions"><button type="button" class="btn" data-eval="${esc(ev)}">Retour à l’évaluation</button></div>`,null,true);
}
/* ---------- évaluation pratique : les étapes, le commentaire, les signatures ; l’élève signe ici ---------- */
function feuilleEval(id,cible){
  const e=D.evals.find(x=>x.id===id);if(!e)return;
  const g=G(e.grille)||{pts:[],essais:2,seuil:0}, sEl=sigEleve(e), n=D.evals.filter(x=>x.grille===e.grille).length, reste=Math.max(0,(g.essais||2)-n), dernier=derniersEssais()[e.grille]===e;
  const manq=g.pts.filter((p,i)=>!e.coches[i]).length;
  const pts=g.pts.map((p,i)=>{const ok=!!e.coches[i];return `<li class="${ok?'fait':'manque'}">${ic(ok?'ok':'x','petit')}<span><span class="sr">${ok?'Réussie : ':'Manquée : '}</span>${esc(p.t)}${p.c?' <span class="puce bad">Critique</span>':''}</span></li>`;}).join('');
  /* le jour à l’heure locale : une signature du soir (après 20 h, déjà le lendemain en UTC) garde sa date */
  const le=jourLocal;
  ouvrirFeuille(haut(esc(e.nom),sousTitre('Évaluation pratique',codeM(e.mod),'essai '+e.essai,e.date?cap(jourLong(e.date)):''))
    +`<p class="resume"><span class="puce ${e.res==='reussi'?'ok':'bad'}">${e.res==='reussi'?'Réussie':'Échec'}</span><b>${e.score} %</b>${g.seuil?`<span>· réussite à ${g.seuil} %</span>`:''}${e.temps?`<span>· ${duree(e.temps)}</span>`:''}${e.motif?`<span>· ${esc(e.motif)}</span>`:''}</p>`
    +(pts?`<h3 class="sous-t">Les étapes${manq?' · '+pl(manq,'manquée','manquées'):''}</h3><ul class="etapes">${pts}</ul>`:'')
    +(e.note?`<p class="remarque"><b>Commentaire${e.par?' de '+esc(e.par):''} :</b> ${esc(e.note)}</p>`:'')
    +(e.res!=='reussi'&&dernier?`<p class="remarque">${reste?`Il vous reste ${pl(reste,'essai','essais')} pour cette grille.`:'Vous avez utilisé tous vos essais : voyez votre enseignant.'}</p>`:'')
    +`<h3 class="sous-t">Signatures</h3><dl class="kv"><dt>Évaluateur</dt><dd>${esc(e.sigEv?e.sigEv.nom:e.par||'—')}${e.sigEv&&e.sigEv.le?' · '+esc(jourCourt(le(e.sigEv.le))):''}</dd><dt>Élève</dt><dd>${sEl?`Signée le ${esc(jourCourt(le(sEl.le)))}${sEl.sur?' sur '+esc(sEl.sur):''}`:'<span class="puce warn">Pas encore signée</span>'}</dd></dl>`
    +photosEval(e.id)
    +(ETAT.justeSigne===id?`<p class="confirm" id="signe-ok" tabindex="-1">${ic('ok')}Votre signature est enregistrée.</p>`:'')
    +(sEl?'':`<div class="actions"><button type="button" class="btn primaire" data-signer="${esc(e.id)}">${ic('stylo')}Je signe : j’ai pris connaissance du résultat</button></div>`),cible||(ETAT.justeSigne===id?'#signe-ok':null));
}
async function signer(id){
  if(!peutAgir()){pasIci();return;}
  const e=D.evals.find(x=>x.id===id);if(!e||sigEleve(e)||S.busy)return;
  S.busy=true;
  const ok=await write(()=>col('evaluations').doc(id).update({sig:{el:{nom:D.eleve.nom||whoAmI(),le:new Date().toISOString(),sur:'compte de l’élève'}}}),'Évaluation signée');
  S.busy=false;
  if(ok){ETAT.signees[id]=new Date().toISOString();ETAT.justeSigne=id;if(!$('#feuille').hidden)feuilleEval(id);}
  rendre(false);
}

/* ---------- « Je suis là » : le code de la séance, affiché par l’instructeur ---------- */
const clePres=()=>'pn-ee-pres:'+D.eleve.id;
function feuillePresence(err,val){
  if(presenceSignalee()){const p=ETAT.presence;
    ouvrirFeuille(haut('Présence signalée',esc(cap(jourLong(AUJ))))+`<p class="confirm" id="pres-ok" tabindex="-1">${ic('ok')}Signalée à ${esc(p.heure)} avec le code ${esc(p.code)}.</p><p class="aide">Votre instructeur la confirme dans la feuille de présences de la séance.</p><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`,'#pres-ok');return;}
  const ss=coursAujourdhui();
  ouvrirFeuille(haut('Je suis là',esc(ss.map(s=>(s.mod?'M'+s.mod+' · ':'')+s.titre+' · '+h(s.debut)+' à '+h(s.fin)).join(' ; ')))
    +`<form id="f-pres" novalidate><label class="lbl-champ" for="code-pres">Code de la séance</label><input id="code-pres" class="code-in" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(val||'')}" aria-describedby="aide-pres${err?' err-pres':''}"${err?' aria-invalid="true"':''}>
      <p class="aide" id="aide-pres">Le code de 6 caractères est affiché par votre instructeur. Avec l’appareil photo du téléphone, vous pouvez aussi scanner son code QR.</p>${err?`<p class="erreur" id="err-pres" role="alert">${esc(err)}</p>`:''}
      <div class="actions"><button type="submit" class="btn primaire">Signaler ma présence</button></div></form>`,'#code-pres');
}
async function envoyerPresence(){
  const v=($('#code-pres')||{}).value||'', c=v.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(c.length!==6){feuillePresence('Le code a 6 caractères : des lettres et des chiffres.',v);return;}
  if(!peutAgir()){pasIci();return;}
  if(S.busy)return;
  const ok=await qrSend(c);
  if(!ok){feuillePresence('La présence n’a pas pu être signalée. Vérifiez le code et réessayez.',v);return;}
  ETAT.presence={date:AUJ,code:c,heure:heureDe(new Date())};garder(clePres(),ETAT.presence);
  feuillePresence();rendre(false);
}

/* ---------- examens blancs : les questions une à une, le temps qui reste, puis la correction ---------- */
const tentVue=()=>toutesTent().find(x=>x.id===ETAT.vueTent)||null;
const dire=m=>{const z=$('#sr-direct');z.textContent='';setTimeout(()=>{z.textContent=m;},60);};
function feuilleBlanc(id){
  const b=D.blancs.find(x=>x.id===id);if(!b)return;
  const T=tentDe(id), cur=T.find(t=>!t.fin);
  if(cur){afficherPassage(cur,'#qf');return;}
  const faites=T.filter(t=>t.fin).reverse(), nq=Math.min(b.nb,poolDe(b).length);
  ouvrirFeuille(haut(esc(b.nom),esc('Examen blanc en ligne · '+(b.mods.length?b.mods.map(m=>'M'+m).join(', '):'tous les modules')))
    +`<dl class="kv"><dt>Questions</dt><dd>${nq}, tirées au hasard</dd><dt>Durée</dt><dd>${b.duree} minutes</dd><dt>Réussi à</dt><dd>${b.seuil} %</dd>${b.au?`<dt>Ouvert jusqu’au</dt><dd>${esc(dateLongue(b.au))}</dd>`:''}</dl>
    <p class="remarque">Le temps part quand vous commencez. Vous pouvez fermer la fenêtre et revenir : le temps continue. Une fois l’examen remis, la note et la correction de chaque question paraissent dès qu’un membre du personnel ouvre PompierNote.</p>
    ${nq?`<div class="actions"><button type="button" class="btn primaire" data-demarrer="${esc(b.id)}">${faites.length?'Recommencer l’examen':'Commencer l’examen'}</button></div>`:'<p class="aide">Cet examen n’a pas encore de questions.</p>'}
    ${faites.length?`<h3 class="sous-t">Mes tentatives</h3><ul class="liste">${faites.map(t=>notee(t)?`<li><button type="button" class="ligne" data-tent="${esc(t.id)}"><span class="code ${t.pct>=b.seuil?'neutre':'exam'} tnum">${t.pct} %</span><span><span class="t">${t.pct>=b.seuil?'Réussi':'Sous le seuil'} · ${t.score} sur ${t.total}</span><span class="s">${esc(cap(jourLong(iso(new Date(t.fin)))))} · ${heureDe(new Date(t.fin))}${t.auto?' · remis à la fin du temps':''}</span></span><span class="puce">Correction</span></button></li>`
      :`<li><div class="ligne"><span class="code neutre tnum">…</span><span><span class="t">Remis · en attente de correction</span><span class="s">${esc(cap(jourLong(iso(new Date(t.fin)))))} · ${heureDe(new Date(t.fin))}${t.auto?' · remis à la fin du temps':''}</span></span></div></li>`).join('')}</ul>`:''}`);
}
async function commencerBlanc(id){
  const b=D.blancs.find(x=>x.id===id);if(!b)return;
  const deja=tentDe(id).find(t=>!t.fin);if(deja){afficherPassage(deja,'#qf');return;}
  if(!peutAgir()){pasIci();return;}
  if(S.busy)return;
  const qs=melanger(poolDe(b)).slice(0,b.nb);if(!qs.length)return;
  const tid=foId('t'), now=new Date();
  const doc={exam:b.id,nom:b.nom,eleve:D.eleve.id,groupe:(foMe()||{}).groupe||S.group||'',debut:now.toISOString(),debutMs:now.getTime(),fin:'',q:qs.map(q=>q.id),r:qs.map(()=>null),duree:b.duree,auto:false,score:null,total:qs.length,pct:null};
  S.busy=true;
  const ok=await write(()=>col('ex-tentatives').doc(tid).set(doc));
  S.busy=false;if(!ok)return;
  const t={id:tid,exam:b.id,nom:b.nom,debut:now.getTime(),fin:0,q:doc.q,r:doc.r.slice(),duree:b.duree,score:null,total:qs.length,pct:null,auto:false};
  if(!D.tent.some(x=>x.id===tid)) ETAT.local.push(t);
  lancerMinuterie();afficherPassage(t,'#qf');rendre(false);
}
function afficherPassage(t,cible){
  ETAT.vueTent=t.id;const L=loc(t);
  const n=t.q.length, i=L.i=Math.min(Math.max(0,L.i),n-1), q=Q(t.q[i])||{t:'Question retirée de la banque',c:[],mod:0}, rep=t.r.filter(v=>v!=null).length, s=restant(t);
  ouvrirFeuille(haut(esc(t.nom),'Examen blanc en cours')
    +`<div class="q-tete"><span>Question ${i+1} sur ${n}${q.mod?' · M'+q.mod:''}</span><span>Temps restant <b class="chrono tnum${s<60?' urgent':''}" id="chrono">${horloge(s)}</b></span></div>
    <fieldset class="qf" id="qf" tabindex="-1"><legend>${esc(q.t)}</legend>${q.c.map((c,k)=>`<label class="opt"><input type="radio" name="qr" value="${k}"${t.r[i]===k?' checked':''}><b>${LET[k]}</b><span>${esc(c)}</span></label>`).join('')}</fieldset>
    <div class="q-nav"><button type="button" class="btn" data-q="${i-1}"${i?'':' disabled'}>${ic('g')}Précédente</button>${i<n-1?`<button type="button" class="btn" data-q="${i+1}">Suivante${ic('d')}</button>`:''}</div>
    <div class="points" role="group" aria-label="Aller à une question">${t.q.map((_,k)=>`<button type="button" data-q="${k}" class="${t.r[k]!=null?'fait':''}"${k===i?' aria-current="step"':''} aria-label="Question ${k+1}${t.r[k]!=null?', répondue':''}">${k+1}</button>`).join('')}</div>
    <div class="q-fin">${L.ask?`<p id="q-conf" tabindex="-1"><b>${n-rep?pl(n-rep,'question est sans réponse','questions sont sans réponse')+'. ':''}Remettre l’examen ?</b> Vous ne pourrez plus changer vos réponses.</p><div class="actions"><button type="button" class="btn primaire" data-remettre="oui">Remettre</button><button type="button" class="btn" data-remettre="non">Continuer l’examen</button></div>`
      :`<span id="q-compte">${rep} sur ${n} répondues</span><button type="button" class="btn primaire" data-remettre="demander">Remettre l’examen</button>`}</div>`,cible);
}
/* une réponse : gardée tout de suite sur l’appareil, puis enregistrée */
function repondre(t,i,v){
  const r=(ETAT.rep[t.id]||t.r).slice();r[i]=v;ETAT.rep[t.id]=r;
  const x=ETAT.local.find(y=>y.id===t.id);if(x)x.r=r;
  write(()=>col('ex-tentatives').doc(t.id).update({r}));
}
async function remettre(t,auto){
  if(t.fin||ETAT.fini[t.id])return;
  const fin=Date.now();
  ETAT.fini[t.id]={fin,auto:!!auto};loc(t).ask=false;
  if(auto)dire('Temps écoulé : l’examen est remis.');
  const vu=tentVue();
  if(!$('#feuille').hidden&&ETAT.vueTent===t.id&&vu)afficherCorrection(vu);
  rendre(false);
  await write(()=>col('ex-tentatives').doc(t.id).update({fin:new Date(fin).toISOString(),auto:!!auto,r:t.r}),auto?'Temps écoulé : l’examen est remis.':'Examen remis');
}
function afficherCorrection(t){
  ETAT.vueTent=t.id;
  const b=D.blancs.find(x=>x.id===t.exam)||{seuil:D.ecole.seuil}, ok=t.pct>=b.seuil;
  if(!notee(t)){ouvrirFeuille(haut(esc(t.nom),'Examen remis')
    +`<p class="score" id="score" tabindex="-1"><b>En attente de correction</b></p><p class="remarque">Vos réponses sont enregistrées. La note et la correction de chaque question paraîtront ici dès qu’un membre du personnel ouvre PompierNote.</p><div class="actions"><button type="button" class="btn" data-blanc="${esc(t.exam)}">Retour à l’examen blanc</button><button type="button" class="btn" data-fermer>Fermer</button></div>`,'#score');return;}
  const c=t.corr||{b:[],x:[]};
  const items=t.q.map((id,i)=>{const q=Q(id), bq=(c.b||[])[i];if(!q||bq==null)return '';const r=t.r[i], bon=r!=null&&r===bq, ex=(c.x||[])[i];
    return `<li class="${bon?'bon':'mauvais'}">${ic(bon?'ok':'x','petit')}<div><p><span class="sr">${bon?'Bonne réponse. ':'Erreur. '}</span><b>${i+1}.</b> ${esc(q.t)}</p><p class="s">${r==null?'Sans réponse':'Votre réponse : '+esc(LET[r]+' · '+q.c[r])}${bon?'':` · Bonne réponse : <b>${esc(LET[bq]+' · '+q.c[bq])}</b>`}</p>${ex?`<p class="s">${esc(ex)}</p>`:''}</div></li>`;}).join('');
  ouvrirFeuille(haut(esc(t.nom),esc('Correction · '+cap(jourLong(iso(new Date(t.fin))))+' · '+heureDe(new Date(t.fin))))
    +`<p class="score" id="score" tabindex="-1"><b class="${ok?'ok-t':'bad-t'}">${t.pct} %</b> · ${t.score} sur ${t.total} · ${ok?'réussi':'sous le seuil de '+b.seuil+' %'}${t.auto?' · remis à la fin du temps':''}</p>
    <ol class="cor">${items}</ol><div class="actions"><button type="button" class="btn" data-blanc="${esc(t.exam)}">Retour à l’examen blanc</button><button type="button" class="btn" data-fermer>Fermer</button></div>`,'#score');
}
let minuterie=null;
function lancerMinuterie(){
  if(minuterie)return;
  minuterie=setInterval(()=>{
    if(!D||!EE.on){clearInterval(minuterie);minuterie=null;return;}
    const L=toutesTent().filter(t=>!t.fin);if(!L.length){clearInterval(minuterie);minuterie=null;return;}
    for(const t of L){const s=restant(t), l=loc(t);
      if(ETAT.vueTent===t.id&&!$('#feuille').hidden){const el=$('#chrono');if(el){el.textContent=horloge(s);el.classList.toggle('urgent',s<60);}}
      if(s<=300&&l.avert<1&&t.duree*60>300){l.avert=1;dire('Il reste 5 minutes à l’examen blanc.');}
      if(s<=60&&l.avert<2){l.avert=2;dire('Il reste 1 minute à l’examen blanc.');}
      if(s<=0&&peutAgir())remettre(t,true);}
  },1000);
}

/* ---------- s’entraîner : la réponse et l’explication tout de suite, rien n’est noté ---------- */
function demarrerEntr(mod){
  const pool=poolEntr().filter(q=>q.mod===+mod);if(!pool.length)return;
  ETAT.entrMod=+mod;ETAT.entr={mod:+mod,q:melanger(pool).slice(0,10).map(q=>q.id),i:0,r:[]};
  afficherEntr('#q-txt');
}
function afficherEntr(cible){
  const E=ETAT.entr;if(!E)return;
  const m=M(E.mod)||{}, tete=haut('S’entraîner'+(E.mod?' · M'+E.mod:''),esc(m.nom||''));
  if(E.i>=E.q.length){const bons=E.r.filter((r,i)=>r===Q(E.q[i]).b).length;
    ouvrirFeuille(tete+`<p class="score" id="score" tabindex="-1"><b>${bons} sur ${E.q.length}</b> ${bons>1?'bonnes réponses':'bonne réponse'}</p><p class="aide">Rien n’est noté : recommencez autant de fois que vous voulez.</p><div class="actions"><button type="button" class="btn primaire" data-entr="${E.mod}">Recommencer</button><button type="button" class="btn" data-fermer>Choisir un autre module</button></div>`,cible);return;}
  const q=Q(E.q[E.i]), r=E.r[E.i], fait=r!=null;
  const opts=q.c.map((c,k)=>{const bonne=fait&&k===q.b, mauvaise=fait&&k===r&&r!==q.b;
    return `<li><button type="button" class="rep${bonne?' bonne':mauvaise?' mauvaise':''}" data-rep="${k}"${fait?' disabled':''}><b>${LET[k]}</b><span>${esc(c)}</span>${bonne?ic('ok','petit')+'<span class="sr"> (bonne réponse)</span>':mauvaise?ic('x','petit')+'<span class="sr"> (votre réponse)</span>':''}</button></li>`;}).join('');
  ouvrirFeuille(tete+`<p class="q-tete"><span>Question ${E.i+1} sur ${E.q.length}</span></p><p class="q-txt" id="q-txt" tabindex="-1">${esc(q.t)}</p><ul class="reps">${opts}</ul>`
    +(fait?`<div class="retour-q ${r===q.b?'bon':'mauvais'}" id="retour-q" tabindex="-1"><p><b>${r===q.b?'Bonne réponse.':'Mauvaise réponse.'}</b>${r===q.b?'':' La bonne réponse est '+LET[q.b]+' : '+esc(q.c[q.b])+'.'}</p>${q.x?`<p>${esc(q.x)}</p>`:''}</div><div class="actions"><button type="button" class="btn primaire" data-suivante>${E.i<E.q.length-1?'Question suivante':'Voir le résultat'}</button></div>`:''),cible);
}

/* ---------- à imprimer : l’horaire de la semaine et le relevé de formation ---------- */
const actionsImpr=()=>`<div class="actions"><button type="button" class="btn primaire" data-print>${ic('imprimer')}Imprimer</button><button type="button" class="btn" data-fermer>Fermer</button></div>`;
const tabWrap=(l,t)=>`<div class="tab-wrap" tabindex="0" role="region" aria-label="${l}"><table class="tab">${t}</table></div>`;
function feuilleHoraire(){
  const l=parse(semaine), v=addDays(l,4), jours=[0,1,2,3,4].map(i=>iso(addDays(l,i))), lieux=jours.some(d=>(parJour[d]||[]).some(s=>s.lieux.length)), nc=lieux?4:3;
  const per=`du ${dn(l)} ${l.getMonth()===v.getMonth()?'':MOIS[l.getMonth()]+' '}au ${dn(v)} ${MOIS[v.getMonth()]} ${v.getFullYear()}`;
  const rows=jours.map(d=>{const ss=parJour[d]||[], cg=conge(d), j=`<th scope="row"${ss.length>1?` rowspan="${ss.length}"`:''}>${esc(cap(jourLong(d)))}</th>`;
    if(!ss.length)return `<tr>${j}<td colspan="${nc}">${cg?esc(cg.nom):'Aucun cours'}</td></tr>`;
    return ss.map((s,i)=>`<tr>${i?'':j}<td class="tnum nw">${h(s.debut)} à ${h(s.fin)}</td><td>${s.mod?`<b>M${s.mod}</b> `:''}${esc(s.titre)}${estExam(s)?' · <b>examen</b>':''}${s.annule?' · annulé':''}</td><td>${esc(s.ens||'')}</td>${lieux?`<td>${esc(s.lieux.join(', '))}</td>`:''}</tr>`).join('');}).join('');
  ouvrirFeuille(haut('Horaire de la semaine',sousTitre(D.eleve.nom,D.eleve.classe,per))
    +tabWrap('Horaire de la semaine',`<thead><tr><th scope="col">Jour</th><th scope="col">Heures</th><th scope="col">Séance</th><th scope="col">Enseignant</th>${lieux?'<th scope="col">Lieu</th>':''}</tr></thead><tbody>${rows}</tbody>`)+actionsImpr(),null,true);
}
function feuilleReleve(){
  const E=D.eleve, mods=[...MODS].sort((a,b)=>a.c-b.c), tp=mods.reduce((a,x)=>a+x.tot,0), tf=mods.reduce((a,x)=>a+x.fait,0);
  const evs=[...D.evals].sort((a,b)=>a.date.localeCompare(b.date)||a.essai-b.essai), der=derniersEssais(), enpqG=D.grilles.filter(g=>g.enpq), okE=enpqG.filter(g=>der[g.id]&&der[g.id].res==='reussi').length, recus=D.pieces.filter(p=>p.recu).length;
  const t1=tabWrap('Heures de formation',`<thead><tr><th scope="col">Module</th><th scope="col" class="num">Prévues</th><th scope="col" class="num">Suivies</th></tr></thead><tbody>${mods.map(x=>`<tr><td>M${x.c} ${esc(x.m.nom)}</td><td class="num">${heures(x.tot)} h</td><td class="num">${heures(x.fait)} h</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Total</th><td class="num"><b>${nombre(heures(tp))} h</b></td><td class="num"><b>${nombre(heures(tf))} h</b></td></tr></tfoot>`);
  const t2=evs.length?tabWrap('Évaluations pratiques',`<thead><tr><th scope="col">Date</th><th scope="col">Grille</th><th scope="col" class="num">Essai</th><th scope="col" class="num">Note</th><th scope="col">Résultat</th><th scope="col">Évaluateur</th><th scope="col">Signée</th></tr></thead><tbody>${evs.map(e=>{const s=sigEleve(e);return `<tr><td class="nw">${esc(jourCourt(e.date))}</td><td>${esc(e.nom)}</td><td class="num">${e.essai}</td><td class="num">${e.score} %</td><td>${e.res==='reussi'?'Réussie':'Échec'}${e.motif?' ('+esc(e.motif.toLowerCase())+')':''}</td><td>${esc(e.par)}</td><td class="nw">${s?esc(jourCourt(String(s.le).slice(0,10))):'—'}</td></tr>`;}).join('')}</tbody>`):'<p>Aucune évaluation pratique.</p>';
  const t3=D.res.length?tabWrap('Examens',`<thead><tr><th scope="col">Date</th><th scope="col">Module</th><th scope="col">Examen</th><th scope="col" class="num">Note</th><th scope="col">Résultat</th></tr></thead><tbody>${D.res.map(r=>`<tr><td class="nw">${esc(jourCourt(r.date))}</td><td>${r.mod?'M'+r.mod+' '+esc((M(r.mod)||{}).nom||''):'—'}</td><td>${esc(r.nom)}</td><td class="num">${r.pct!=null?r.pct+' %':'—'}</td><td>${esc((RES[r.v]||['',r.v])[1])}</td></tr>`).join('')}</tbody>`):'<p>Aucun résultat d’examen.</p>';
  const t4=D.certs.length?tabWrap('Certificats',`<thead><tr><th scope="col">Certificat</th><th scope="col">Obtenu</th><th scope="col">Valide jusqu’au</th></tr></thead><tbody>${D.certs.map(c=>`<tr><td>${esc(c.nom)}</td><td class="nw">${c.obtenu?esc(dateLongue(c.obtenu)):'—'}</td><td class="nw">${c.expire?esc(dateLongue(c.expire))+(c.expire<AUJ?' (expiré)':''):'—'}</td></tr>`).join('')}</tbody>`):'<p>Aucun certificat inscrit.</p>';
  ouvrirFeuille(haut('Relevé de formation',sousTitre(E.nom,E.numero!==''?'n° '+E.numero:'',E.classe))
    +`<p class="aide mt0">${sousTitre(D.ecole.nom,D.ecole.programme)} · heures selon l’horaire de la classe, au ${esc(dateLongue(AUJ))}.</p>
    <h3 class="sous-t">Heures de formation</h3>${t1}<h3 class="sous-t">Évaluations pratiques</h3>${t2}<h3 class="sous-t">Examens</h3>${t3}<h3 class="sous-t">Certificats</h3>${t4}
    <p class="remis">Dossier pour l’ENPQ : ${recus} pièce${recus>1?'s':''} sur ${D.pieces.length} reçue${recus>1?'s':''} · ${okE} grille${okE>1?'s':''} exigée${okE>1?'s':''} réussie${okE>1?'s':''} sur ${enpqG.length}.<br>Imprimé le ${esc(dateLongue(AUJ))}.</p>`+actionsImpr(),null,true);
}
function imprimer(){try{window.print();}catch(e){}}

/* ---------- bulle d’information (calendrier des présences) ---------- */
function montrerBulle(el,html){
  bulle.innerHTML=html;bulle.hidden=false;
  const r=el.getBoundingClientRect(), b=bulle.getBoundingClientRect();
  let x=r.left+r.width/2-b.width/2+window.scrollX, y=r.top-b.height-8+window.scrollY;
  x=Math.max(8+window.scrollX,Math.min(x,window.scrollX+document.documentElement.clientWidth-b.width-8));
  if(r.top-b.height-8<0) y=r.bottom+8+window.scrollY;
  bulle.style.left=x+'px';bulle.style.top=y+'px';
}
function bulleDe(el){
  if(el.dataset.bulle){const sp=document.createElement('span');sp.textContent=el.dataset.bulle;return sp.outerHTML;}
  return '';
}
R.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-bulle]');if(el){const x=bulleDe(el);if(x)montrerBulle(el,x);}});
R.addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest('[data-bulle]');if(el)bulle.hidden=true;});
R.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-bulle]');if(el){const x=bulleDe(el);if(x)montrerBulle(el,x);}else bulle.hidden=true;});

/* ---------- rendu et événements ---------- */
function rendre(focus){
  if(!D)return;
  /* garder le focus sur le même bouton quand la page se redessine (semaine suivante, Mois, jours passés…) */
  const a=actif(), garde=!focus&&$('#feuille').hidden&&a&&$('#vue').contains(a)?cleDe(a):null;
  bandeau();bulle.hidden=true;
  const v=$('#vue');
  v.innerHTML=vue==='horaire'?vueHoraire():vue==='examens'?vueExamens():vue==='formation'?vueFormation():vue==='moi'?vueMoi():vueAccueil();
  if(vue==='moi'&&nonLues().length){for(const x of nonLues())ETAT.lues.add(x.id);garder('pn-ee-lues:'+D.eleve.id,[...ETAT.lues].slice(-200));bandeau();}
  /* Mes présences : le calendrier de l’année s’ouvre au mois courant (à droite), pas sur août */
  if(vue==='moi'){const cw=$('#vue .cal-wrap');if(cw)cw.scrollLeft=cw.scrollWidth;}
  if(focus) v.focus({preventScroll:true});
  else if(garde){const el=$('#vue '+garde)||(/data-(sem|mois|jour)/.test(garde)?$('#vue .periode'):null);if(el)el.focus({preventScroll:true});}
}
function allerA(k,focus){vue=VUES.some(x=>x[0]===k)?k:'accueil';if(location.hash.slice(1)!==vue){try{history.replaceState(null,'','#'+vue);}catch(e){location.hash=vue;}}window.scrollTo(0,0);rendre(focus);}
R.addEventListener('click',e=>{
  if(e.target.id==='voile'){fermerFeuille();return;}
  const t=e.target.closest('button');if(!t||t.disabled||!D)return;
  const d=t.dataset;
  if('fermer' in d){fermerFeuille();return;}
  if(d.role){setRole(d.role);return;}
  if(d.x){for(const x of EE_EXT)if(x.clic&&x.clic(X,d,t))break;return;}
  if('sortir' in d){jrBye().then(()=>{if(window.__AUTH)window.__AUTH.signOut();});return;}
  if(d.vue){allerA(d.vue,true);return;}
  if(d.vueCible){fermerFeuille();allerA(d.vueCible,true);return;}
  if(d.seance){feuilleSeance(d.seance);return;}
  if(d.module){feuilleModule(d.module);return;}
  if(d.eval){feuilleEval(d.eval);return;}
  if(d.photo){feuillePhoto(d.photo,d.pev);return;}
  if(d.signer){signer(d.signer);return;}
  if(d.blanc){feuilleBlanc(d.blanc);return;}
  if(d.demarrer){commencerBlanc(d.demarrer);return;}
  if(d.q!=null){const x=tentVue();if(x&&!x.fin){const L=loc(x);L.i=+d.q;L.ask=false;afficherPassage(x,'#qf');}return;}
  if(d.remettre){const x=tentVue();if(!x||x.fin)return;if(d.remettre==='oui'){if(!peutAgir()){pasIci();return;}remettre(x,false);}else{loc(x).ask=d.remettre==='demander';afficherPassage(x,loc(x).ask?'#q-conf':'[data-remettre="demander"]');}return;}
  if(d.tent){const x=toutesTent().find(y=>y.id===d.tent);if(x)afficherCorrection(x);return;}
  if(d.entr!=null){demarrerEntr(d.entr||($('#entr-mod')||{}).value);return;}
  if(d.reviser){demarrerEntr(d.reviser);return;}
  if('tousExamens' in d){feuilleExamens();return;}
  if('tousRes' in d){feuilleResultats();return;}
  if(d.rep!=null){const E=ETAT.entr;if(E&&E.r[E.i]==null){E.r[E.i]=+d.rep;afficherEntr('#retour-q');}return;}
  if('suivante' in d){const E=ETAT.entr;if(E){E.i++;afficherEntr(E.i>=E.q.length?'#score':'#q-txt');}return;}
  if('present' in d){feuillePresence();return;}
  if('passes' in d){ETAT.passes=!ETAT.passes;rendre(false);return;}
  if(d.imprimer){feuilleHoraire();return;}
  if('agenda' in d){agEleve();return;}
  if('releve' in d){feuilleReleve();return;}
  if('print' in d){imprimer();return;}
  if(d.section){const s=$('#'+d.section);if(s){s.scrollIntoView({block:'start'});const hh=s.querySelector('h2');if(hh)hh.focus({preventScroll:true});}return;}
  if(d.mode){mode=d.mode;rendre(false);return;}
  if(d.sem!=null){const n=+d.sem;semaine=n===0?LUNDI:iso(addDays(parse(semaine),7*n));rendre(false);return;}
  if(d.mois!=null){const n=+d.mois;if(n===0)moisVu=AUJ.slice(0,7);else{const [y,m]=moisVu.split('-').map(Number);const x=new Date(y,m-1+n,1);moisVu=x.getFullYear()+'-'+pad(x.getMonth()+1);}rendre(false);return;}
  if(d.jour){semaine=iso(lundi(parse(d.jour)));mode='semaine';rendre(false);return;}
});
R.addEventListener('change',e=>{
  if(e.target.id==='ap-eleve'){const el=byId(S.data.eleves,e.target.value);if(el){S.student=el.id;if(el.groupe)S.group=el.groupe;savePrefs();render();}return;}
  if(e.target.name==='qr'){const t=tentVue();if(!t||t.fin)return;if(!peutAgir()){pasIci();afficherPassage(t,'#qf');return;}const i=loc(t).i;repondre(t,i,+e.target.value);
    const p=$(`#feuille .points [data-q="${i}"]`);if(p){p.classList.add('fait');p.setAttribute('aria-label',`Question ${i+1}, répondue`);}
    const c=$('#q-compte');if(c)c.textContent=`${(ETAT.rep[t.id]||t.r).filter(v=>v!=null).length} sur ${t.q.length} répondues`;return;}
  if(e.target.id==='entr-mod')ETAT.entrMod=+e.target.value;
});
R.addEventListener('submit',e=>{if(e.target.id==='f-pres'){e.preventDefault();envoyerPresence();}});
R.addEventListener('keydown',e=>{
  if(e.key==='Escape'){fermerFeuille();bulle.hidden=true;return;}
  /* Tab reste dans la fenêtre ouverte : du dernier élément au premier, et l’inverse avec Maj */
  if(e.key==='Tab'){const f=$('#feuille');if(f.hidden)return;
    const L=[...f.querySelectorAll('button,[href],input,select,textarea,[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length);if(!L.length)return;
    const a=actif(), dedans=f.contains(a);
    if(e.shiftKey&&(a===L[0]||!dedans)){e.preventDefault();L[L.length-1].focus();}
    else if(!e.shiftKey&&(a===L[L.length-1]||!dedans)){e.preventDefault();L[0].focus();}}
});
window.addEventListener('hashchange',()=>{if(!EE.on||!D)return;const k=location.hash.slice(1);if(k&&k!==vue&&VUES.some(x=>x[0]===k))allerA(k,false);});
let premiere=true;

return {
  /* les données du site ont changé (ou l’élève affiché) : on redessine seulement si ce que voit l’élève a changé */
  maj(nd){
    barreApercu();
    if(!nd){
      D=null;cle='';
      const v=$('#vue');
      const msg=!allLoaded()?'<div class="titre"><div><h1>Chargement…</h1><p class="sous">L’horaire et votre dossier arrivent.</p></div></div>'
        :'<div class="titre"><div><h1>Aucun élève</h1><p class="sous">'+(locked()?'Votre compte n’est relié à aucune fiche d’élève : écrivez à l’administration de l’école.':'Ajoutez des élèves (Élèves et personnel) pour voir leur espace.')+'</p></div></div>';
      if(v._m!==msg){v.innerHTML=msg;v._m=msg;$('#onglets').innerHTML='';$('#qui').innerHTML='';}
      return;
    }
    $('#vue')._m='';
    if(nd.eleve.id!==qui){qui=nd.eleve.id;fermerFeuille();ETAT=nouvelEtat();semaine='';moisVu='';for(const x of EE_EXT)if(x.reset)x.reset();
      ETAT.lues=new Set(lire('pn-ee-lues:'+qui,[]));ETAT.presence=lire('pn-ee-pres:'+qui,null);}
    const k=JSON.stringify(nd);
    if(k===cle&&!premiere) return;
    cle=k;calc(nd);
    if(premiere){premiere=false;const x=location.hash.slice(1);vue=VUES.some(y=>y[0]===x)?x:'accueil';}
    rendre(false);
    for(const x of EE_EXT) if(x.maj) x.maj(X);
    if(toutesTent().some(t=>!t.fin)) lancerMinuterie();
  },
  quitte(){fermerFeuille();premiere=true;cle='';}
};
}
