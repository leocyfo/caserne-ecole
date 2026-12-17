/* ---------- Signature électronique des documents ----------
   documents-signer/<id> : écrit par l’administration { titre, contenu (HTML simple, nettoyé), version (1, 2…), date (date
     d’effet), cible 'eleves' | 'personnel', groupes [classes], eleves [élèves], personnel [enseignants] (vides : tous),
     actif, empreinte (SHA-256 du texte de la version), versions [les versions précédentes { version, titre, contenu,
     empreinte, date }], cree, maj, par }. Changer le titre ou le texte crée une nouvelle version : chacun doit signer de nouveau.
   signatures/<doc>__v<version>__<uid> : créée par la personne elle-même seulement (firestore.rules), jamais modifiée ni
     effacée { doc, version, titre, empreinte, nom (tapé), uid, role 'student' | 'teacher', ref (sa fiche), lu (case
     « J’ai lu et j’accepte »), trace (tracé au doigt, petite image PNG, facultatif), le (date et heure), appareil }.
   L’empreinte est celle du texte affiché à la personne : titre, version et contenu (sgTexte). La base refuse une
   signature dont l’empreinte n’est pas celle de la version en cours.
   Valeur : signature électronique simple (nom tapé, case cochée, compte authentifié, empreinte du texte) ; ce n’est pas une
   signature certifiée par un tiers. */
const SG_TAGS=new Set(['P','BR','B','STRONG','I','EM','U','UL','OL','LI','H3','H4','BLOCKQUOTE','HR']);
const SG_MAX=40000, SG_TRACE=40000;
if(!S.data.sgDocs) S.data.sgDocs=[];
if(!S.data.sgSigs) S.data.sgSigs=[];
/* Le HTML simple : seulement les balises de SG_TAGS, sans attributs ; un texte sans balises devient des paragraphes */
function sgClean(html){
  let s=String(html||'').trim();
  /* sans paragraphes ni listes : chaque bloc séparé par une ligne vide devient un paragraphe (le gras et l’italique restent) */
  if(!/<\/?(p|ul|ol|li|h3|h4|blockquote|br)\b/i.test(s)) s=s.split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>'<p>'+(/<[a-z!/]/i.test(p)?p:esc(p)).replace(/\n/g,'<br>')+'</p>').join('');
  const t=document.createElement('template');t.innerHTML=s;
  const walk=n=>{let out='';for(const c of n.childNodes){
    if(c.nodeType===3) out+=esc(c.nodeValue);
    else if(c.nodeType===1){const tg=c.tagName, l=tg.toLowerCase();
      if(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','TEMPLATE','SVG','MATH'].includes(tg)) continue;
      if(tg==='BR'||tg==='HR') out+=`<${l}>`;else if(SG_TAGS.has(tg)) out+=`<${l}>${walk(c)}</${l}>`;else out+=walk(c);}}
    return out;};
  return walk(t.content).trim();
}
/* Le texte signé : ce que l’empreinte couvre */
const sgTexte=(titre,version,contenu)=>`${titre}\nVersion ${version}\n${contenu}`;
/* SHA-256 : crypto.subtle quand le navigateur l’offre, sinon le même calcul en JavaScript */
function sgSha256js(s){
  const K=[], H0=[], f=x=>(x-Math.floor(x))*4294967296|0;
  for(let n=2;K.length<64;n++){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break;}if(p){if(H0.length<8)H0.push(f(Math.sqrt(n)));K.push(f(Math.cbrt(n)));}}
  const b=new TextEncoder().encode(s), l=b.length, m=new Uint8Array((l+72)>>6<<6);
  m.set(b);m[l]=128;const v=new DataView(m.buffer);v.setUint32(m.length-4,l*8);
  const H=H0.slice(), w=new Int32Array(64), r=(x,n)=>x>>>n|x<<32-n;
  for(let i=0;i<m.length;i+=64){
    for(let j=0;j<64;j++)w[j]=j<16?v.getInt32(i+j*4):(r(w[j-2],17)^r(w[j-2],19)^w[j-2]>>>10)+w[j-7]+(r(w[j-15],7)^r(w[j-15],18)^w[j-15]>>>3)+w[j-16];
    let [a,b2,c,d,e,f2,g,h]=H;
    for(let j=0;j<64;j++){const t1=h+(r(e,6)^r(e,11)^r(e,25))+(e&f2^~e&g)+K[j]+w[j]|0, t2=(r(a,2)^r(a,13)^r(a,22))+(a&b2^a&c^b2&c)|0;h=g;g=f2;f2=e;e=d+t1|0;d=c;c=b2;b2=a;a=t1+t2|0;}
    [a,b2,c,d,e,f2,g,h].forEach((x,k)=>{H[k]=H[k]+x|0;});
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
async function sgHash(s){
  try{const C=window.crypto;if(C&&C.subtle){const d=await C.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('');}}catch(e){}
  return sgSha256js(s);
}

/* ---------- Lecture : l’administration lit tout ; chaque personne, les documents et ses propres signatures ---------- */
let sgFor=null, sgUns=[];
function sgSub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  const a=locked()?myAcct():null;
  const who=a?(a.role==='teacher'&&a.ref?'teacher:'+a.ref:a.role==='student'&&S.student?'student:'+S.student:''):S.canAdmin!==false?'admin':'';
  if(who===sgFor) return;
  for(const u of sgUns){try{u();}catch(e){}}
  sgUns=[];sgFor=who;S.data.sgDocs=[];S.data.sgSigs=[];
  if(!who) return;
  const vu=()=>{if(typeof _nf!=='undefined')_nf=null;schedule();};
  sgUns.push(col('documents-signer').onSnapshot(q=>{if(sgFor!==who)return;S.data.sgDocs=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));vu();},()=>{if(sgFor===who){S.data.sgDocs=[];vu();}}));
  const [r,ref]=who.split(':'), q=r==='admin'?col('signatures'):col('signatures').where('ref','==',ref).where('role','==',r);
  sgUns.push(q.onSnapshot(s=>{if(sgFor!==who)return;S.data.sgSigs=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));vu();},()=>{if(sgFor===who){S.data.sgSigs=[];vu();}}));
}
const sgDocs=()=>(S.data.sgDocs||[]).slice().sort((a,b)=>String(b.date||b.cree||'').localeCompare(String(a.date||a.cree||''))||collator.compare(a.titre||'',b.titre||''));
const sgSigsOf=(docId,role,ref)=>(S.data.sgSigs||[]).filter(s=>s.doc===docId&&s.role===role&&s.ref===ref).sort((a,b)=>(+b.version||0)-(+a.version||0));
/* La signature de la version en cours (ou null) ; et la dernière, peut-être d’une version précédente */
const sgSigCur=(d,role,ref)=>sgSigsOf(d.id,role,ref).find(s=>+s.version===+d.version)||null;
/* Les personnes visées par un document */
function sgCibles(d){
  if(d.cible==='personnel'){const P=d.personnel||[];return sortByName((S.data.enseignants||[]).filter(t=>!P.length||P.includes(t.id))).map(t=>({role:'teacher',ref:t.id,nom:t.nom||'',groupe:'',courriel:t.courriel||''}));}
  const G=d.groupes||[], E=d.eleves||[], tous=!G.length&&!E.length;
  return sortElsByClass((S.data.eleves||[]).filter(e=>tous||G.includes(e.groupe)||E.includes(e.id))).map(e=>({role:'student',ref:e.id,nom:e.nom||'',groupe:e.groupe||'',courriel:e.courriel||''}));
}
/* Un document me vise-t-il ? (un élève ne lit pas la liste des élèves : sa classe vient de sa fiche) */
function sgPourMoi(d,role,ref,groupe){
  if(d.actif===false) return false;
  if(role==='teacher') return d.cible==='personnel'&&(!(d.personnel||[]).length||d.personnel.includes(ref));
  if(role==='student') return d.cible!=='personnel'&&((!(d.groupes||[]).length&&!(d.eleves||[]).length)||(d.groupes||[]).includes(groupe)||(d.eleves||[]).includes(ref));
  return false;
}
const sgCibleTxt=d=>d.cible==='personnel'?((d.personnel||[]).length?pl(d.personnel.length,'membre du personnel','membres du personnel'):'Tout le personnel')
  :[(d.groupes||[]).map(gName).join(', '),(d.eleves||[]).length?pl(d.eleves.length,'élève choisi','élèves choisis'):''].filter(Boolean).join(' · ')||'Tous les élèves';
/* La version signée d’un document : l’actuelle, ou une précédente */
const sgVersion=(d,v)=>+v===+d.version?{version:d.version,titre:d.titre,contenu:d.contenu,empreinte:d.empreinte,date:d.date}:((d.versions||[]).find(x=>+x.version===+v)||null);
const sgMes=(role,ref,groupe)=>sgDocs().filter(d=>sgPourMoi(d,role,ref,groupe));
const sgAsigner=(role,ref,groupe)=>sgMes(role,ref,groupe).filter(d=>!sgSigCur(d,role,ref));
const sgLe=t=>{const d=new Date(t);return isNaN(d)?'—':`${longDate(d)} à ${d.getHours()} h ${pad(d.getMinutes())}`;};

/* ---------- Le tracé au doigt (facultatif) : un canevas, gardé en petite image ---------- */
function sgCanvas(cv){
  if(!cv||cv._sg) return;cv._sg=true;cv._trace=false;
  const ctx=cv.getContext('2d');let on=false;
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
  ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#0E1A2B';
  cv.addEventListener('pointerdown',e=>{on=true;try{cv.setPointerCapture(e.pointerId);}catch(x){}const [x,y]=pt(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();cv._trace=true;e.preventDefault();});
  cv.addEventListener('pointermove',e=>{if(!on)return;const [x,y]=pt(e);ctx.lineTo(x,y);ctx.stroke();e.preventDefault();});
  const fin=()=>{on=false;};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);cv.addEventListener('pointerleave',fin);
}
const sgEffacer=cv=>{if(!cv)return;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv._trace=false;};
function sgTraceData(cv){
  if(!cv||!cv._trace) return '';
  const o=document.createElement('canvas');o.width=300;o.height=90;
  const c=o.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,300,90);c.drawImage(cv,0,0,300,90);
  const u=o.toDataURL('image/png');return u.length<SG_TRACE?u:'';
}
/* Le formulaire de signature (même texte pour l’élève et l’enseignant) ; les noms de classe de l’espace élève en plus */
const sgFormHTML=(d,nom,ee)=>`<form class="sg-form${ee?' x-form':''}" id="sg-form" data-sg-doc="${esc(d.id)}" novalidate>
    <label class="${ee?'lbl-champ':'field'}" for="sg-nom">${ee?'Votre nom complet':'<span>Votre nom complet</span>'}<input id="sg-nom" class="${ee?'x-in':''}" maxlength="120" autocomplete="name" placeholder="${esc(nom||'Prénom Nom')}"></label>
    <label class="${ee?'x-ck':'ck'} sg-ck"><input type="checkbox" id="sg-lu"><span>J’ai lu le document « ${esc(d.titre)} » (version ${esc(d.version)}) et j’accepte son contenu.</span></label>
    <div class="sg-trace"><span class="${ee?'lbl-champ':'sg-lbl'}" id="sg-cv-l">Votre signature au doigt ou à la souris (facultatif)</span><canvas id="sg-cv" width="600" height="180" role="img" aria-labelledby="sg-cv-l"></canvas>
      <button type="button" class="btn${ee?'':' sm ghost'}" id="sg-cv-x" data-sg-effacer="1"${ee?' data-x="sg-effacer"':''}>Effacer le tracé</button></div>
    <p class="${ee?'aide':'help'}">En signant, vous confirmez votre identité (votre compte) et votre accord. On garde la date et l’heure, votre nom, la version et l’empreinte du texte, et l’appareil utilisé. Une signature ne se modifie pas et ne s’efface pas.</p>
    <p class="${ee?'erreur':'form-err'}" id="sg-err" role="alert" hidden></p>
    <div class="${ee?'actions':'row'}"><button type="submit" class="btn ${ee?'primaire':'primary'}" id="sg-signer">Signer le document</button></div></form>`;
/* Signer : vérifie, calcule l’empreinte du texte affiché, crée la signature (une seule fois) */
async function sgSigner(root,role,ref,docs){
  const f=root.querySelector('#sg-form');if(!f) return false;
  const d=(docs||sgDocs()).find(x=>x.id===f.dataset.sgDoc), err=root.querySelector('#sg-err'), nom=String(root.querySelector('#sg-nom').value||'').trim().replace(/\s+/g,' ');
  const say=m=>{if(err){err.textContent=m;err.hidden=!m;}};
  if(!d){say('Ce document n’existe plus.');return false;}
  if(nom.length<3){say('Tapez votre nom complet.');root.querySelector('#sg-nom').focus();return false;}
  if(!root.querySelector('#sg-lu').checked){say('Cochez « J’ai lu et j’accepte » pour signer.');root.querySelector('#sg-lu').focus();return false;}
  const uid=S.me&&S.me.id;if(!uid||!ref){say('Connectez-vous avec votre propre compte pour signer.');return false;}
  if(S.busy) return false;
  say('');
  const emp=await sgHash(sgTexte(d.titre,d.version,d.contenu));
  if(d.empreinte&&emp!==d.empreinte){say('Le texte a changé pendant votre lecture : rouvrez le document.');return false;}
  const rec={doc:d.id,version:+d.version,titre:d.titre,empreinte:emp,nom:nom.slice(0,120),uid,role,ref,lu:true,trace:sgTraceData(root.querySelector('#sg-cv')),
    le:new Date().toISOString(),appareil:String(navigator.userAgent||'').slice(0,180)+(window.screen?` · écran ${screen.width}×${screen.height}`:'')};
  S.busy=true;
  const ok=await write(()=>col('signatures').doc(`${d.id}__v${d.version}__${uid}`).set(rec),`« ${d.titre} » est signé`);
  S.busy=false;
  return ok;
}

/* ---------- Administration : Élèves et personnel › Signatures ---------- */
function sgPage(){
  if(S.role==='teacher') return sgPageEnseignant();
  if(!isAdmin()) return emptyBox('Documents à signer','Cette page est réservée à l’administration.');
  const id=S.pg.sgd||'';
  if(id==='new'||S.pg.sge) return sgEditHTML(id==='new'?null:byId(S.data.sgDocs,id));
  if(id) return sgDocHTML(byId(S.data.sgDocs,id));
  const L=sgDocs();
  const tb=`<div class="toolbar"><span class="grow"></span><button class="btn primary" type="button" id="sg-new" data-sg="nouveau">${icon('plus')}Nouveau document à signer</button></div>`;
  const rows=L.map(d=>{const C=sgCibles(d), n=C.filter(c=>sgSigCur(d,c.role,c.ref)).length;
    return `<tr><td><button class="link" type="button" id="sg-open-${esc(d.id)}" data-sg="ouvrir" data-id="${esc(d.id)}">${esc(d.titre)}</button><small class="muted"> · version ${esc(d.version)}${d.exemple?' · exemple':''}</small></td>
      <td data-l="Pour">${esc(sgCibleTxt(d))}</td><td data-l="Signé" class="num"><b>${n}</b> / ${C.length}</td>
      <td data-l="État">${d.actif===false?'<span class="chip off">Retiré</span>':n===C.length&&C.length?'<span class="chip ok">Complet</span>':`<span class="chip warn">${pl(C.length-n,'manque','manquent')}</span>`}</td></tr>`;}).join('');
  return tb+(L.length?`<div class="tbl-wrap"><table class="tbl stack" id="sg-table"><caption class="vh">Documents à signer</caption><thead><tr><th>Document</th><th>Pour</th><th class="num">Signé</th><th>État</th></tr></thead><tbody>${rows}</tbody></table></div>`
    :emptyBox('Aucun document à signer','Contrat d’inscription, règlements, consentements, code de conduite : créez le document, choisissez qui doit le signer ; chacun le signe dans son espace.'))
    +`<p class="help">Signature électronique simple : nom tapé, case « J’ai lu et j’accepte », tracé facultatif, avec le compte de la personne et l’empreinte SHA-256 du texte. Une nouvelle version du texte demande une nouvelle signature.</p>`;
}
function sgDocHTML(d){
  const back=`<div class="toolbar"><button class="btn ghost" type="button" id="sg-back" data-sg="retour">${icon('left')}Tous les documents</button></div>`;
  if(!d) return back+emptyBox('Document introuvable','Ce document a été supprimé.');
  const C=sgCibles(d), f=S.pg.sgf||'', x=esc(d.id);
  const st=c=>{const s=sgSigCur(d,c.role,c.ref), old=!s&&sgSigsOf(d.id,c.role,c.ref)[0];return {s,old};};
  const all=C.map(c=>Object.assign({c},st(c))), ok=all.filter(r=>r.s), manque=all.filter(r=>!r.s);
  const L=f==='ok'?ok:f==='manque'?manque:all;
  const seg=`<div class="seg" role="group" aria-label="Filtrer">${[['','Tous',all.length],['ok','Signé',ok.length],['manque','À signer',manque.length]].map(([k,l,n])=>`<button type="button" id="sgf-${k||'tous'}" data-sg="filtre" data-v="${k}" aria-pressed="${f===k}">${l} ${n}</button>`).join('')}</div>`;
  const rows=L.map(({c,s,old})=>`<tr id="sg-p-${esc(c.ref)}"><td>${esc(c.nom)}${c.groupe?`<small class="muted"> · ${esc(gName(c.groupe))}</small>`:''}</td>
    <td data-l="Signature">${s?`<span class="chip ok">Signé</span> <small>${esc(sgLe(s.le))} · « ${esc(s.nom)} »</small>`:old?`<span class="chip warn">À signer de nouveau</span> <small>version ${esc(old.version)} signée le ${esc(shortDate(new Date(old.le)))}</small>`:'<span class="chip bad">À signer</span>'}</td>
    <td class="r">${s?`<button class="btn sm ghost" type="button" data-sg="preuve" data-id="${x}" data-sig="${esc(s.id)}">${icon('print')}Preuve</button>`:''}</td></tr>`).join('');
  const relance=S.pg.sgr?sgRelanceHTML(d,manque.map(r=>r.c)):'';
  const info=`<section class="panel" id="sg-doc"><div class="t-head"><h2>${esc(d.titre)} <small class="muted">· version ${esc(d.version)}</small></h2>${d.actif===false?'<span class="chip off">Retiré</span>':''}</div>
    <dl class="facts"><div><dt>Pour</dt><dd>${esc(sgCibleTxt(d))}</dd></div><div><dt>En vigueur le</dt><dd>${d.date?esc(longDate(parse(d.date))):'—'}</dd></div><div><dt>Signé</dt><dd><b>${ok.length}</b> sur ${C.length}</dd></div>
      <div class="wide"><dt>Empreinte SHA-256 de la version ${esc(d.version)}</dt><dd><code class="sg-hash">${esc(d.empreinte||'—')}</code></dd></div></dl>
    <details class="sg-lire"><summary>Lire le document</summary><div class="sg-contenu">${sgClean(d.contenu)}</div></details>
    <div class="row u-mt10"><button class="btn sm" type="button" id="sg-edit" data-sg="modifier" data-id="${x}"${dis()}>${icon('pen')}Modifier (nouvelle version)</button>
      <button class="btn sm" type="button" id="sg-relance" data-sg="relance" data-id="${x}"${manque.length?'':' disabled'}>${icon('mail')}Relancer (${manque.length})</button>
      <button class="btn sm ghost" type="button" id="sg-print-all" data-sg="preuves" data-id="${x}"${ok.length?'':' disabled'}>${icon('print')}Imprimer les ${pl(ok.length,'signature','signatures')}</button>
      <button class="btn sm ghost" type="button" id="sg-actif" data-sg="actif" data-id="${x}"${dis()}>${d.actif===false?'Remettre à signer':'Retirer (plus à signer)'}</button>
      ${(S.data.sgSigs||[]).some(s=>s.doc===d.id)?'':`<button class="btn sm danger" type="button" id="sg-del" data-sg="supprimer" data-id="${x}"${dis()}>Supprimer</button>`}</div></section>`;
  return back+info+relance+`<section class="panel"><div class="t-head"><h2>Qui a signé</h2>${seg}</div>${C.length?`<div class="tbl-wrap"><table class="tbl stack" id="sg-qui"><caption class="vh">Signatures de ${esc(d.titre)}</caption><thead><tr><th>Personne</th><th>Signature</th><th></th></tr></thead><tbody>${rows||'<tr><td colspan="3" class="muted">Personne.</td></tr>'}</tbody></table></div>`:'<p class="help">Personne n’est visé par ce document.</p>'}</section>`;
}
function sgRelanceTexte(d,L){
  const c=cfg(), ou=d.cible==='personnel'?'dans le menu « Documents à signer »':'sur l’accueil de votre espace élève';
  return `Bonjour,\n\nIl vous reste à signer le document « ${d.titre} » (version ${d.version}) dans PompierNote. Connectez-vous : il est ${ou}. Lisez-le, tapez votre nom, cochez « J’ai lu et j’accepte », puis signez.\n\nÀ signer : ${L.map(x=>x.nom).join(', ')}.\n\nMerci,\n${c.nom||'L’administration'}${c.tel?'\n'+c.tel:''}`;
}
function sgRelanceHTML(d,L){
  const cour=L.map(x=>x.courriel).filter(Boolean);
  return `<section class="panel" id="sg-relance-box"><h2>Relance · ${pl(L.length,'personne','personnes')}</h2>
    <label class="field"><span>Texte à copier dans votre courriel</span><textarea id="sg-relance-txt" rows="9" readonly>${esc(sgRelanceTexte(d,L))}</textarea></label>
    ${cour.length?`<label class="field"><span>Courriels (en copie cachée)</span><textarea id="sg-relance-cc" rows="2" readonly>${esc(cour.join('; '))}</textarea></label>`:''}
    <div class="row"><button class="btn primary sm" type="button" id="sg-relance-copy" data-sg="copier">${icon('copy')}Copier le texte</button><button class="btn ghost sm" type="button" data-sg="relance-x">Fermer</button></div>
    <p class="help">Le site n’envoie pas de courriel. Chaque personne voit aussi un rappel dans son espace tant qu’elle n’a pas signé.</p></section>`;
}
function sgEditHTML(d){
  const n=!d, v=d||{titre:'',contenu:'',date:todayISO(),cible:'eleves',groupes:[],eleves:[],personnel:[],version:0};
  const pers=v.cible==='personnel', chk=(arr,id)=>(arr||[]).includes(id)?' checked':'';
  const els=sortElsByClass(S.data.eleves||[]);
  return `<div class="toolbar"><button class="btn ghost" type="button" data-sg="${n?'retour':'annuler'}">${icon('left')}${n?'Tous les documents':'Retour au document'}</button></div>
  <form class="panel sg-edit" data-form="sg-doc" data-id="${esc(d?d.id:'')}" id="sg-edit-form" novalidate><h2>${n?'Nouveau document à signer':'Modifier « '+esc(d.titre)+' »'}</h2>
    ${n?'':`<p class="notice warn"><span>Changer le titre ou le texte crée la <b>version ${esc(+d.version+1)}</b> : chacun devra signer de nouveau. Les signatures de la version ${esc(d.version)} restent gardées.</span></p>`}
    <div class="grid2"><label class="field"><span>Titre</span><input id="sg-titre" maxlength="140" autocomplete="off" placeholder="Ex. Code de conduite de l’Académie" value="${esc(v.titre)}"></label>
      <label class="field"><span>En vigueur le</span><input type="date" id="sg-date" value="${esc(v.date||'')}"></label></div>
    <label class="field"><span>Texte du document (texte simple, ou HTML simple : p, b, i, u, ul, ol, li, h3, h4, br)</span><textarea id="sg-contenu" rows="14" maxlength="${SG_MAX}">${esc(v.contenu)}</textarea></label>
    <fieldset class="sg-cible"><legend>Qui doit le signer</legend>
      <div class="seg" role="radiogroup" aria-label="Qui doit le signer"><label><input type="radio" name="sg-cible" value="eleves"${pers?'':' checked'}> Des élèves</label><label><input type="radio" name="sg-cible" value="personnel"${pers?' checked':''}> Le personnel</label></div>
      <div class="sg-qui" id="sg-qui-eleves"${pers?' hidden':''}><p class="help">Rien de coché : tous les élèves.</p>
        <div class="sg-chks">${groups().map(g=>`<label class="ck"><input type="checkbox" data-sg-g="${esc(g.id)}"${chk(v.groupes,g.id)}><span>${esc(g.nom)}</span></label>`).join('')}</div>
        <details${(v.eleves||[]).length?' open':''}><summary>Ou des élèves en particulier${(v.eleves||[]).length?` (${v.eleves.length})`:''}</summary><div class="sg-chks sg-long">${els.map(e=>`<label class="ck"><input type="checkbox" data-sg-e="${esc(e.id)}"${chk(v.eleves,e.id)}><span>${esc(e.nom)} <small class="muted">${esc(gName(e.groupe))}</small></span></label>`).join('')}</div></details></div>
      <div class="sg-qui" id="sg-qui-personnel"${pers?'':' hidden'}><p class="help">Rien de coché : tout le personnel.</p>
        <div class="sg-chks sg-long">${sortByName(S.data.enseignants||[]).map(t=>`<label class="ck"><input type="checkbox" data-sg-p="${esc(t.id)}"${chk(v.personnel,t.id)}><span>${esc(t.nom)}</span></label>`).join('')}</div></div></fieldset>
    <p class="form-err" id="sg-edit-err" role="alert" hidden></p>
    <div class="row"><button class="btn primary" type="submit" id="sg-save"${dis()}>${n?'Créer le document':'Enregistrer'}</button></div></form>`;
}
async function sgSave(f){
  const id=f.dataset.id, d=id?byId(S.data.sgDocs,id):null, q=s=>f.querySelector(s), err=q('#sg-edit-err');
  const say=m=>{err.textContent=m;err.hidden=!m;};
  const titre=String(q('#sg-titre').value).trim().replace(/\s+/g,' ').slice(0,140), contenu=sgClean(q('#sg-contenu').value);
  if(!titre){say('Donnez un titre au document.');q('#sg-titre').focus();return;}
  if(!contenu){say('Écrivez le texte du document.');q('#sg-contenu').focus();return;}
  if(contenu.length>SG_MAX){say('Le texte est trop long.');return;}
  const cible=(q('input[name=sg-cible]:checked')||{}).value==='personnel'?'personnel':'eleves';
  const ids=a=>[...f.querySelectorAll(`[data-sg-${a}]:checked`)].map(i=>i.dataset['sg'+a.toUpperCase()]);
  const now=new Date().toISOString(), base={titre,contenu,date:q('#sg-date').value||todayISO(),cible,groupes:cible==='eleves'?ids('g'):[],eleves:cible==='eleves'?ids('e'):[],personnel:cible==='personnel'?ids('p'):[],maj:now,par:whoAmI()};
  const neuve=!d||d.titre!==titre||d.contenu!==contenu, version=d?(+d.version||1)+(neuve?1:0):1;
  base.version=version;
  base.empreinte=neuve?await sgHash(sgTexte(titre,version,contenu)):d.empreinte;
  if(d&&neuve) base.versions=(d.versions||[]).concat([{version:d.version,titre:d.titre,contenu:d.contenu,empreinte:d.empreinte||'',date:d.date||''}]);
  const nid=d?d.id:genId('sd');
  S.busy=true;render();
  const ok=await write(()=>d?col('documents-signer').doc(nid).update(base):col('documents-signer').doc(nid).set(Object.assign(base,{actif:true,cree:now,versions:[]})),!d?'Document créé : chacun peut le signer':neuve?`Version ${version} enregistrée : chacun doit signer de nouveau`:'Document enregistré');
  S.busy=false;
  if(ok){S.pg.sgd=nid;S.pg.sge=false;logEv('eleves',d?(neuve?`a créé la version ${version} d’un document à signer`:'a modifié un document à signer'):'a créé un document à signer',titre).catch(()=>{});}
  render();
}
/* Imprimer le document signé avec la preuve de signature (une page par signature) */
async function sgPreuves(d,sigs){
  if(!d||!sigs.length) return false;
  const pages=[];
  for(const s of sigs){
    const v=sgVersion(d,s.version)||{titre:s.titre,contenu:'',version:s.version,empreinte:''};
    const re=v.contenu?await sgHash(sgTexte(v.titre,v.version,v.contenu)):'', conf=re&&re===s.empreinte;
    const who=s.role==='teacher'?byId(S.data.enseignants,s.ref):byId(S.data.eleves,s.ref);
    const tr=(a,b)=>`<tr><th>${a}</th><td>${b}</td></tr>`;
    pages.push(`<section class="pr-page">${prHead(v.titre||s.titre,'Version '+esc(s.version)+(v.date?' · en vigueur le '+esc(longDate(parse(v.date))):''))}
      <div class="sg-pr-txt">${sgClean(v.contenu)||'<p>(Le texte de cette version n’est plus disponible.)</p>'}</div>
      <h2 class="sg-pr-h">Preuve de signature électronique</h2>
      <table class="pr-t sg-pr-t"><tbody>${tr('Signé par (nom tapé)',esc(s.nom))}${tr('Fiche',esc(who?who.nom:'—')+(who&&who.groupe?' · '+esc(gName(who.groupe)):s.role==='teacher'?' · personnel':''))}
        ${tr('Date et heure',esc(sgLe(s.le))+' <small>('+esc(s.le)+')</small>')}${tr('Déclaration','« J’ai lu le document et j’accepte son contenu » : cochée')}
        ${tr('Version signée',esc(s.version))}${tr('Empreinte SHA-256 du texte signé','<code>'+esc(s.empreinte)+'</code>')}
        ${tr('Vérification',conf?'Le texte imprimé ci-dessus donne la même empreinte : il n’a pas changé depuis la signature.':'<b>Le texte imprimé ne donne pas la même empreinte</b> : à vérifier.')}
        ${tr('Compte (identifiant)','<code>'+esc(s.uid)+'</code>')}${tr('Appareil',esc(s.appareil||'—'))}
        ${s.trace?tr('Tracé',`<img class="sg-pr-img" src="${esc(s.trace)}" alt="Tracé de la signature de ${esc(s.nom)}">`):''}</tbody></table>
      <p class="stg-co">Signature électronique simple : la personne s’est connectée à son propre compte, a tapé son nom, coché la déclaration et signé ; l’empreinte permet de vérifier que le texte n’a pas changé. Ce n’est pas une signature certifiée par un tiers.</p>${prFoot()}</section>`);
  }
  const one=sigs.length===1;
  return printDoc(one?`${d.titre} · ${sigs[0].nom}`:`${d.titre} · signatures`,`<style>${ST_PR_CSS}.sg-pr-txt{font-size:10.5pt;line-height:1.5}.sg-pr-txt h3,.sg-pr-txt h4{margin:10px 0 4px}.sg-pr-h{font-size:12pt;margin:16px 0 6px;border-top:1px solid #999;padding-top:8px}.sg-pr-t th{width:52mm;background:#f3f3f3;text-align:left}.sg-pr-t code{font-size:8.5pt;word-break:break-all}.sg-pr-img{max-width:70mm;height:auto;border:1px solid #ccc}</style>`+pages.join(''),false,'signature-'+prSlug(d.titre));
}

/* ---------- Enseignant : ses documents à signer ---------- */
function sgPageEnseignant(){
  const ref=S.teacher, L=sgMes('teacher',ref), id=S.pg.sgd;
  if(!ref) return emptyBox('Documents à signer','Choisissez l’enseignant en haut de la page.');
  const d=id&&L.find(x=>x.id===id);
  if(d){
    const s=sgSigCur(d,'teacher',ref), t=byId(S.data.enseignants,ref)||{};
    return `<div class="toolbar"><button class="btn ghost" type="button" id="sg-back" data-sg="retour">${icon('left')}Mes documents</button></div>
      <section class="panel sg-lecture" id="sg-lecture"><h2>${esc(d.titre)} <small class="muted">· version ${esc(d.version)}${d.date?' · en vigueur le '+esc(longDate(parse(d.date))):''}</small></h2><div class="sg-contenu">${sgClean(d.contenu)}</div></section>
      <section class="panel" id="sg-signature"><h2>Signature</h2>${s?`<p class="sg-fait"><span class="chip ok">Signé</span> le ${esc(sgLe(s.le))}, au nom de « ${esc(s.nom)} ».</p><p class="help">Empreinte du texte signé : <code class="sg-hash">${esc(s.empreinte)}</code></p>`:sgFormHTML(d,t.nom,false)}</section>`;
  }
  const rows=L.map(x=>{const s=sgSigCur(x,'teacher',ref), old=!s&&sgSigsOf(x.id,'teacher',ref)[0];
    return `<li class="sg-row"><button type="button" class="sg-open" id="sg-mine-${esc(x.id)}" data-sg="lire" data-id="${esc(x.id)}"><span><b>${esc(x.titre)}</b><small class="muted">Version ${esc(x.version)}${x.date?' · '+esc(shortDate(parse(x.date))):''}</small></span>
      ${s?`<span class="chip ok">Signé le ${esc(shortDate(new Date(s.le)))}</span>`:old?'<span class="chip warn">Nouvelle version à signer</span>':'<span class="chip bad">À signer</span>'}</button></li>`;}).join('');
  return `<section class="panel" id="sg-mine"><h2>Mes documents à signer</h2>${L.length?`<ul class="sg-list">${rows}</ul>`:'<p class="help">Aucun document à signer pour l’instant.</p>'}</section>`;
}

/* ---------- La cloche et « À faire » : un rappel tant que ce n’est pas signé ---------- */
function sgNotifs(){
  if(S.role==='teacher'&&S.teacher) return sgAsigner('teacher',S.teacher).map(d=>({id:`sg:${d.id}:v${d.version}`,t:d.maj||d.cree||'',tone:'warn',title:'Document à signer',text:`${d.titre} (version ${d.version}).`,go:{k:'nav',page:'signatures'}}));
  return [];
}

/* ---------- L’espace élève (27-eleve.js, EE_EXT) ---------- */
const SG_CSS=`
.x-sg .liste{margin-top:8px}
.x-sg .corps{display:flex;flex-wrap:wrap;gap:8px;padding-top:4px}
.sg-contenu{font-size:1rem;line-height:1.6;color:var(--ink)}
.sg-contenu h3,.sg-contenu h4{margin:14px 0 6px}
.sg-contenu ul,.sg-contenu ol{padding-left:1.3rem}
.sg-doc-l{max-height:46vh;overflow-y:auto;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.sg-trace{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
#sg-cv{width:100%;max-width:600px;height:auto;aspect-ratio:10/3;border:1px dashed var(--line-strong);border-radius:10px;background:#fff;touch-action:none;cursor:crosshair}
.sg-ok{padding:10px 12px;border-radius:10px;background:#E6F4EA;color:#1B6B36;font-weight:600}
.sg-hash{font:600 .75rem Consolas,monospace;word-break:break-all}`;
function sgEEDonnees(sid){
  const g=(foMe()||{}).groupe||S.group||'';
  return sgMes('student',sid,g).map(d=>{const s=sgSigCur(d,'student',sid), old=!s&&sgSigsOf(d.id,'student',sid)[0];
    return {id:d.id,titre:d.titre||'',version:+d.version||1,date:d.date||'',contenu:d.contenu||'',empreinte:d.empreinte||'',s:s?{le:s.le,nom:s.nom,emp:s.empreinte}:null,old:!!old};});
}
const sgEEMes=X=>(X.D().ext||{}).sg||[];
function sgEEAccueil(X){
  const L=sgEEMes(X), A=L.filter(x=>!x.s), esc_=X.esc;
  if(!L.length) return '';
  const r=(A.length?A:L).slice(0,4);
  return `<section class="carte s6 x-sg" id="ee-signer"><div class="ent"><h2>Documents à signer</h2>${A.length?`<small>${pl(A.length,'à signer','à signer')}</small>`:'<small>Tout est signé</small>'}</div>
    ${A.length?`<p class="remarque" id="ee-sg-rappel">${A.length>1?`${A.length} documents attendent votre signature.`:'Un document attend votre signature.'}</p>`:''}
    <ul class="liste">${r.map(x=>`<li><button type="button" class="ligne" data-x="sg-ouvrir" data-xv="${esc_(x.id)}"><span class="code neutre">${X.ic('stylo')}</span><span><span class="t">${esc_(x.titre)}</span><span class="s">Version ${x.version}${x.s?' · signé le '+esc_(X.jourCourt(String(x.s.le).slice(0,10))):x.old?' · nouvelle version':''}</span></span><span class="puce ${x.s?'ok':'warn'}">${x.s?'Signé':'À signer'}</span></button></li>`).join('')}</ul></section>`;
}
function sgEEOuvrir(X,id,cible){
  const x=sgEEMes(X).find(y=>y.id===id);if(!x) return;
  const D=X.D(), esc_=X.esc, nom=(D.eleve&&D.eleve.nom)||'';
  X.ouvrirFeuille(X.haut(esc_(x.titre),'Version '+x.version+(x.date?' · en vigueur le '+esc_(X.jourCourt(x.date)):''))
    +`<div class="sg-doc-l sg-contenu" tabindex="0" aria-label="Texte du document">${sgClean(x.contenu)}</div>`
    +(x.s?`<p class="sg-ok" id="ee-sg-fait" tabindex="-1">Signé le ${esc_(sgLe(x.s.le))}, au nom de « ${esc_(x.s.nom)} ».</p><p class="aide">Empreinte du texte signé : <span class="sg-hash">${esc_(x.s.emp)}</span></p><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`
      :(x.old?'<p class="remarque">Le document a changé depuis votre dernière signature : lisez la nouvelle version et signez de nouveau.</p>':'')+sgFormHTML({id:x.id,titre:x.titre,version:x.version},nom,true)),cible||null);
  const f=X.$('#feuille');sgCanvas(f.querySelector('#sg-cv'));
  const fm=f.querySelector('#sg-form');
  if(fm) fm.addEventListener('submit',async e=>{e.preventDefault();
    if(!X.peutAgir()){X.pasIci();return;}
    const docs=[{id:x.id,titre:x.titre,version:x.version,contenu:x.contenu,empreinte:x.empreinte}];
    if(await sgSigner(f,'student',X.D().eleve.id,docs)) sgEE.signe=x.id;
  });
}
let sgEE={signe:''};
EE_EXT.push({k:'sg',css:SG_CSS,donnees:sgEEDonnees,accueil:sgEEAccueil,reset:()=>{sgEE={signe:''};},
  clic(X,d){
    if(d.x==='sg-ouvrir'){sgEEOuvrir(X,d.xv);return true;}
    if(d.x==='sg-effacer'){sgEffacer(X.$('#feuille #sg-cv'));return true;}
    return false;
  },
  /* la signature arrive : la fenêtre montre « Signé » */
  maj(X){if(sgEE.signe&&X.ouverte()&&X.$('#feuille #sg-form')){const id=sgEE.signe, x=sgEEMes(X).find(y=>y.id===id);if(x&&x.s){sgEE.signe='';sgEEOuvrir(X,id,'#ee-sg-fait');}}}});

/* ---------- Événements (pages du site) ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-sg],[data-sg-effacer]');if(!b||b.disabled) return;
  if(b.dataset.sgEffacer&&!b.dataset.x){sgEffacer($('#sg-cv'));return;}
  const k=b.dataset.sg, id=b.dataset.id, d=id&&byId(S.data.sgDocs,id);
  if(k==='retour'){const was=S.pg.sgd;S.pg.sgd='';S.pg.sge=false;S.pg.sgr=false;render();const t=was&&document.getElementById((S.role==='teacher'?'sg-mine-':'sg-open-')+was);if(t)t.focus();return;}
  if(k==='lire'){S.pg.sgd=id;render();window.scrollTo({top:0});sgCanvas($('#sg-cv'));const h=$('#sg-lecture h2');if(h){h.tabIndex=-1;h.focus();}return;}
  if(!isAdmin()) return;
  if(k==='nouveau'){S.pg.sgd='new';S.pg.sge=false;render();const t=$('#sg-titre');if(t)t.focus();}
  else if(k==='ouvrir'){S.pg.sgd=id;S.pg.sge=false;S.pg.sgr=false;S.pg.sgf='';render();window.scrollTo({top:0});const t=$('#sg-back');if(t)t.focus();}
  else if(k==='modifier'){S.pg.sge=true;render();const t=$('#sg-titre');if(t)t.focus();}
  else if(k==='annuler'){S.pg.sge=false;render();}
  else if(k==='filtre'){S.pg.sgf=b.dataset.v;render();}
  else if(k==='relance'){S.pg.sgr=true;render();const t=$('#sg-relance-txt');if(t)t.focus();}
  else if(k==='relance-x'){S.pg.sgr=false;render();}
  else if(k==='copier'){const t=$('#sg-relance-txt');if(!t)return;let ok=false;try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t.value);ok=true;}}catch(x){}if(!ok){try{t.select();ok=document.execCommand('copy');}catch(x){}}toast(ok?'Texte copié : collez-le dans votre courriel.':'Sélectionnez le texte et copiez-le (Ctrl+C).',ok?'':'bad');}
  else if(k==='preuve'&&d){const s=byId(S.data.sgSigs,b.dataset.sig);if(s)await sgPreuves(d,[s]);}
  else if(k==='preuves'&&d){const L=sgCibles(d).map(c=>sgSigCur(d,c.role,c.ref)).filter(Boolean);await sgPreuves(d,L);}
  else if(k==='actif'&&d&&!S.busy){S.busy=true;render();await write(()=>col('documents-signer').doc(d.id).update({actif:d.actif===false,maj:new Date().toISOString()}),d.actif===false?'Le document est de nouveau à signer':'Document retiré : il n’est plus à signer');S.busy=false;render();}
  else if(k==='supprimer'&&d&&!S.busy){if((S.data.sgSigs||[]).some(s=>s.doc===d.id)){toast('Ce document a des signatures : retirez-le plutôt.','bad');return;}S.busy=true;render();const ok=await write(()=>col('documents-signer').doc(d.id).delete(),'Document supprimé');S.busy=false;if(ok)S.pg.sgd='';render();}
});
document.addEventListener('change',e=>{
  if(e.target.name!=='sg-cible') return;
  const p=e.target.value==='personnel', a=$('#sg-qui-eleves'), b=$('#sg-qui-personnel');
  if(a)a.hidden=p;if(b)b.hidden=!p;
});
document.addEventListener('submit',async e=>{
  const f=e.target;if(!f) return;
  if(f.dataset&&f.dataset.form==='sg-doc'){e.preventDefault();if(!S.busy&&isAdmin())await sgSave(f);return;}
  /* l’enseignant signe dans la page (l’espace élève a son propre formulaire, dans son Shadow DOM) */
  if(f.id==='sg-form'&&document.contains(f)){e.preventDefault();
    if(S.role!=='teacher'||!S.teacher){toast('Seule la personne visée peut signer, avec son propre compte.','bad');return;}
    const a=myAcct();if(!a||a.role!=='teacher'||a.ref!==S.teacher){toast('Connectez-vous avec votre propre compte d’enseignant pour signer.','bad');return;}
    await sgSigner(document,'teacher',S.teacher);render();}
});
/* le canevas d’une page de l’enseignant, après chaque dessin de la page */
const sgCanvasObs=()=>{const c=$('#sg-cv');if(c&&!c._sg)sgCanvas(c);};
document.addEventListener('pointerover',sgCanvasObs,{passive:true});
document.addEventListener('focusin',sgCanvasObs);
