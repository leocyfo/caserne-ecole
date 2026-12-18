/* ---------- Messagerie interne ----------
   Des conversations à deux : élève ↔ enseignant, élève ↔ administration, enseignant ↔ administration. L’administration est
   une boîte commune (« admin ») : tous les administrateurs la lisent et y répondent, chaque message signé du nom de son auteur.
   Qui parle : 'admin', 'en:<enseignant>' ou 'el:<élève>' (la fiche liée au compte). Un élève n’écrit qu’au personnel ;
   deux élèves, ou deux enseignants, ne se parlent pas ici ; un service incendie n’y a pas accès.
   conversations/<a>__<b> (a < b) : { a, b, noms { <qui> : nom }, cree, maj, dernier { de, le, apercu }, lu { <qui> : date } }
   messages/<id> : { conv, a, b, de, deNom, texte (2000 caractères au plus), le, ms } ; retiré par son auteur dans les
   5 minutes : { texte: '', retire: true }. Un message ne se modifie pas autrement.
   Seuls les deux participants lisent une conversation et ses messages (firestore.rules) : l’administration ne lit pas les
   conversations entre un élève et un enseignant, et la sauvegarde complète ne les contient pas.
   L’aperçu d’un autre rôle (l’administration qui regarde l’espace d’un enseignant ou d’un élève) se lit seulement.
   Pas de courriel automatique : il demande un serveur (Firebase Blaze). Les non-lus paraissent dans le menu et la cloche. */
const MS_MAX=2000, MS_RETRAIT=5*60000;
if(!S.data.convs) S.data.convs=[];
if(!S.data.msgs) S.data.msgs=[];
/* qui parle dans le rôle affiché, et qui est vraiment connecté */
const msMoi=()=>S.role==='admin'?(isAdmin()?'admin':''):S.role==='teacher'&&S.teacher?'en:'+S.teacher:S.role==='student'&&S.student?'el:'+S.student:'';
const msReel=()=>{if(locked()){const a=myAcct();return a.role==='teacher'&&a.ref?'en:'+a.ref:a.role==='student'&&a.ref?'el:'+a.ref:'';}return S.canAdmin!==false?'admin':'';};
const msPeut=()=>!!msMoi()&&msMoi()===msReel()&&S.conn==='shared'&&!S.archive;
/* Les paires permises : administration ↔ élève ou enseignant, élève ↔ enseignant */
const msSorte=k=>k==='admin'?'admin':/^en:./.test(k)?'en':/^el:./.test(k)?'el':'';
const msPaire=(x,y)=>{const p=[msSorte(x),msSorte(y)].sort().join('-');return x!==y&&['admin-el','admin-en','el-en'].includes(p);};
const msCid=(x,y)=>[x,y].sort().join('__');
const msAutre=(c,me)=>c.a===me?c.b:c.a;
function msNom(k,c){
  if(k==='admin') return 'Administration';
  const id=k.slice(3), n=c&&c.noms&&c.noms[k];
  if(k.startsWith('en:')) return (byId(S.data.enseignants,id)||{}).nom||n||'Enseignant';
  if(k.startsWith('el:')) return (byId(S.data.eleves,id)||{}).nom||(id===S.student&&foMe()?foMe().nom:'')||n||'Élève';
  return n||'—';
}
const msRole=k=>k==='admin'?'Boîte commune de l’administration':k.startsWith('en:')?((byId(S.data.enseignants,k.slice(3))||{}).fonction||'Enseignant'):k.startsWith('el:')?'Élève'+((byId(S.data.eleves,k.slice(3))||{}).groupe?' · '+gName(byId(S.data.eleves,k.slice(3)).groupe):''):'';
const msNonLu=(c,me)=>!!c.dernier&&c.dernier.de!==me&&!!c.dernier.le&&!(c.lu&&c.lu[me]&&c.lu[me]>=c.dernier.le);
const msConvs=()=>{const me=msMoi();return me?(S.data.convs||[]).filter(c=>c.a===me||c.b===me).sort((x,y)=>String(y.maj||'').localeCompare(String(x.maj||''))):[];};
const msNonLus=()=>{const me=msMoi();return msConvs().filter(c=>msNonLu(c,me));};
const msHeure=t=>{const d=new Date(t);if(isNaN(d))return '';const j=iso(d), h=fmtT(d.getHours()*60+d.getMinutes());return j===todayISO()?h:j===iso(addDays(new Date(),-1))?'hier, '+h:shortDate(d)+', '+h;};

/* ---------- lecture ---------- */
let msFor=null, msU=[];
const MSF={cid:'',u:null,ouvert:false};
function msSub(){
  if(!DB||S.conn!=='shared'||S.archive) return;
  const k=S.role==='service'?'':msMoi();
  if(k!==msFor){
    for(const u of msU){try{u();}catch(e){}}msU=[];msFor=k;S.data.convs=[];msFil('');
    if(k){
      const parts={a:[],b:[]};
      const put=()=>{if(msFor!==k)return;const m=new Map();for(const x of parts.a.concat(parts.b))m.set(x.id,x);S.data.convs=[...m.values()];schedule();};
      for(const f of ['a','b']) msU.push(col('conversations').where(f,'==',k).onSnapshot(q=>{parts[f]=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));put();},()=>{parts[f]=[];put();}));
    }
  }
  /* la conversation ouverte (page Messages, ou la fenêtre de l’espace élève) */
  const cid=S.role==='student'?(MSF.ouvert?msEE.cid:''):S.page==='messages'?(S.pg.cv||''):'';
  msFil(cid);
  if(cid) msVu(cid);
}
function msFil(cid){
  if(MSF.cid===cid&&(MSF.u||!cid)) return;
  if(MSF.u){try{MSF.u();}catch(e){}MSF.u=null;}
  MSF.cid=cid||'';S.data.msgs=[];
  if(!cid||!DB) return;
  const [a,b]=cid.split('__');
  MSF.u=col('messages').where('conv','==',cid).where('a','==',a).where('b','==',b).onSnapshot(q=>{if(MSF.cid!==cid)return;
    S.data.msgs=q.docs.map(d=>Object.assign({},d.data(),{id:d.id})).sort((x,y)=>(+x.ms||0)-(+y.ms||0)||String(x.le).localeCompare(String(y.le)));schedule();},()=>{});
}
/* Une conversation affichée est lue : la date de lecture de « qui » s’écrit (une fois par nouveau message) */
const msLuEnvoye={};
function msVu(cid){
  const me=msMoi(), c=byId(S.data.convs||[],cid);
  if(!c||!msPeut()||!msNonLu(c,me)||msLuEnvoye[cid]===c.dernier.le) return;
  msLuEnvoye[cid]=c.dernier.le;
  Promise.resolve().then(()=>col('conversations').doc(cid).update({lu:{[me]:new Date().toISOString()}})).catch(()=>{delete msLuEnvoye[cid];});
}

/* ---------- écrire, retirer ---------- */
const msSigne=()=>{const me=msMoi();return me==='admin'?(whoAmI()||'Administration'):(whoAmI()||msNom(me));};
async function msEnvoyer(autre,texte){
  const me=msMoi();texte=String(texte||'').replace(/\r/g,'').trim();
  if(!msPeut()){toast(S.conn!=='shared'?'Pas de connexion : réessayez dans un instant.':'Aperçu : seule la personne elle-même écrit dans ses conversations.','bad');return '';}
  if(!texte){toast('Écrivez votre message.','bad');return '';}
  if(texte.length>MS_MAX){toast(`Le message est trop long (${MS_MAX} caractères au plus).`,'bad');return '';}
  if(!msPaire(me,autre)){toast('Cette conversation n’est pas permise.','bad');return '';}
  if(S.busy) return '';
  const [a,b]=[me,autre].sort(), cid=a+'__'+b, le=new Date().toISOString(), ms=Date.now(), c=byId(S.data.convs||[],cid);
  const dernier={de:me,le,apercu:texte.slice(0,140)}, id=foId('m');
  S.busy=true;
  const ok=await write(async()=>{
    if(c) await col('conversations').doc(cid).update({dernier,maj:le,lu:{[me]:le}});
    else await col('conversations').doc(cid).set({a,b,noms:{[a]:msNom(a),[b]:msNom(b)},cree:le,maj:le,dernier,lu:{[me]:le}});
    await col('messages').doc(id).set({conv:cid,a,b,de:me,deNom:msSigne(),texte,le,ms});
  });
  S.busy=false;
  return ok?cid:'';
}
const msRetirable=m=>m.de===msMoi()&&!m.retire&&Date.now()-(+m.ms||0)<MS_RETRAIT&&msPeut();
async function msRetirer(id){
  const m=byId(S.data.msgs||[],id);if(!m||!msRetirable(m)||S.busy) return;
  const c=byId(S.data.convs||[],m.conv), dern=c&&c.dernier&&c.dernier.le===m.le;
  S.busy=true;
  await write(async()=>{await col('messages').doc(id).update({texte:'',retire:true});if(dern)await col('conversations').doc(m.conv).update({dernier:{de:m.de,le:m.le,apercu:'Message retiré'}});},'Message retiré');
  S.busy=false;render();
}
/* Les personnes à qui écrire, selon le rôle : [{ k, nom, grp }] (grp : l’en-tête de la liste) */
function msContacts(){
  const me=msMoi(), out=[];
  if(!me) return out;
  if(me!=='admin') out.push({k:'admin',nom:'Administration',grp:''});
  if(me==='admin'||me.startsWith('el:')){
    let ids;
    if(me==='admin') ids=staff().filter(p=>p.statut!=='Inactif').map(p=>p.id);
    else{const e=foMe()||{}, g=e.groupe||S.group, t=todayISO(), s=new Set([principalOf(g)]);for(const c of S.data.cours) if(c.groupe===g){const x=ensAt(c,t);if(x)s.add(x);}ids=[...s].filter(id=>id&&byId(S.data.enseignants,id));}
    for(const id of ids) out.push({k:'en:'+id,nom:tName(id),grp:me==='admin'?'Personnel':'Mes enseignants'});
  }
  if(me==='admin'||me.startsWith('en:')) for(const g of groups()) for(const e of studentsOf(g.id)) out.push({k:'el:'+e.id,nom:e.nom,grp:g.nom});
  return out.filter(x=>msPaire(me,x.k));
}

/* ---------- page Messages (administration, enseignant) ---------- */
function messagesPage(){
  const me=msMoi(), L=msConvs(), cv=S.pg.cv||'', c=cv?byId(L,cv):null, peut=msPeut();
  const apercu=me&&me!==msReel()?`<div class="notice warn" id="ms-apercu"><p><b>Aperçu.</b> Les messages sont privés : seule la personne elle-même les lit et y répond, depuis son compte.</p></div>`:'';
  const nouv=S.pg.msNew?msNouveau():'';
  const liste=L.length?`<ul class="ms-convs" id="ms-convs">${L.map(x=>{const o=msAutre(x,me), nl=msNonLu(x,me), d=x.dernier||{};
      return `<li><button type="button" class="ms-conv${nl?' nonlu':''}" id="ms-c-${esc(x.id)}" data-ms="ouvrir" data-id="${esc(x.id)}"${x.id===cv?' aria-current="true"':''}>${avHTML(msNom(o,x),'')}<span class="ms-cn"><b>${esc(msNom(o,x))}</b><small>${d.de===me?'Vous : ':''}${esc(d.apercu||'')}</small></span><span class="ms-cm"><small>${esc(msHeure(d.le))}</small>${nl?'<i class="ms-pt" aria-label="non lu"></i>':''}</span></button></li>`;}).join('')}</ul>`
    :`<p class="help ms-vide">Aucune conversation.${peut?' « Nouveau message » pour en commencer une.':''}</p>`;
  const fil=c?msFilHTML(c):cv?`<div class="ms-fil"><p class="help">Conversation introuvable.</p></div>`:`<div class="ms-fil ms-rien"><p class="help">Choisissez une conversation${peut?' ou écrivez un nouveau message':''}.</p></div>`;
  return `<div class="toolbar"><span class="grow"></span>${peut?`<button class="btn primary" type="button" id="ms-nouveau" data-ms="nouveau">${icon('pen')}Nouveau message</button>`:''}</div>${apercu}${nouv}
    <div class="ms-wrap${cv?' has-cv':''}" id="ms-wrap"><section class="panel ms-side" aria-label="Conversations"><h2>Conversations${msNonLus().length?` <span class="hm-n">${msNonLus().length}</span>`:''}</h2>${liste}</section>
    <section class="panel ms-main" aria-label="Conversation">${fil}</section></div>
    <p class="help">Les messages ne partent pas par courriel : chacun les lit en ouvrant PompierNote (le courriel automatique demande Firebase Blaze). Un message envoyé ne se modifie pas ; son auteur peut le retirer dans les 5 minutes.</p>`;
}
function msNouveau(){
  const C=msContacts(), grps=[...new Set(C.map(x=>x.grp))];
  return `<section class="panel" id="ms-new"><h2>Nouveau message</h2><form data-form="ms-new" novalidate>
    <label class="field"><span>À</span><select id="ms-dest" required><option value="">Choisir…</option>${grps.map(g=>{const o=C.filter(x=>x.grp===g).map(x=>`<option value="${esc(x.k)}">${esc(x.nom)}</option>`).join('');return g?`<optgroup label="${esc(g)}">${o}</optgroup>`:o;}).join('')}</select></label>
    <label class="field"><span>Message</span><textarea id="ms-new-t" rows="4" maxlength="${MS_MAX}"></textarea></label>
    <div class="row"><button class="btn primary" type="submit" id="ms-new-ok"${dis()}>Envoyer</button><button class="btn ghost" type="button" data-ms="nouveau-non">Annuler</button></div></form></section>`;
}
function msBulles(c,M,me){
  if(!M.length) return '<p class="help">Aucun message pour l’instant.</p>';
  let jour='';
  return M.map(m=>{const j=jourLocal(m.le), sep=j!==jour?`<li class="ms-jour"><span>${esc(dayLabel(parse(j)))}</span></li>`:'';jour=j;const moi=m.de===me;
    return sep+`<li class="ms-m${moi?' moi':''}${m.retire?' retire':''}" id="ms-m-${esc(m.id)}"><div class="ms-b">${m.retire?'<i>Message retiré</i>':esc(m.texte).replace(/\n/g,'<br>')}</div><small>${moi?'Vous':esc(m.deNom||msNom(m.de,c))}${m.de==='admin'&&!moi?' · administration':''} · ${esc(msHeure(m.le))}${m.exemple?' · exemple':''}${msRetirable(m)?` · <button type="button" class="link" data-ms="retirer" data-id="${esc(m.id)}">Retirer</button>`:''}</small></li>`;}).join('');
}
function msFilHTML(c){
  const me=msMoi(), o=msAutre(c,me), M=MSF.cid===c.id?S.data.msgs:[], peut=msPeut();
  return `<div class="ms-fil" id="ms-fil"><div class="ms-head"><button class="icon-btn ms-back" type="button" data-ms="fermer" aria-label="Toutes les conversations">${icon('left')}</button>${avHTML(msNom(o,c),'')}<span><b>${esc(msNom(o,c))}</b><small>${esc(msRole(o))}</small></span></div>
    <ol class="ms-ms" id="ms-ms" aria-live="polite">${msBulles(c,M,me)}</ol>
    ${peut?`<form class="ms-ecrire" data-form="ms-rep" data-id="${esc(c.id)}" novalidate><label class="vh" for="ms-texte">Votre message</label><textarea id="ms-texte" rows="2" maxlength="${MS_MAX}" placeholder="Votre message…"></textarea><button class="btn primary" type="submit" id="ms-envoyer"${dis()}>Envoyer</button></form>`:''}</div>`;
}
/* après le dessin : le fil descend au dernier message */
function msBas(){const el=document.getElementById('ms-ms');if(el&&el._n!==el.children.length){el._n=el.children.length;el.scrollTop=el.scrollHeight;}}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-ms]');if(!b||b.disabled) return;
  const k=b.dataset.ms;
  if(k==='ouvrir'){S.pg.cv=b.dataset.id;S.pg.msNew=false;render();setTimeout(msBas,0);const t=$('#ms-texte');if(t&&!matchMedia('(max-width:760px)').matches)t.focus({preventScroll:true});}
  else if(k==='fermer'){S.pg.cv='';render();}
  else if(k==='nouveau'){S.pg.msNew=true;render();const s=$('#ms-dest');if(s)s.focus();}
  else if(k==='nouveau-non'){S.pg.msNew=false;render();}
  else if(k==='retirer') await msRetirer(b.dataset.id);
});
document.addEventListener('submit',async e=>{
  const f=e.target, k=f.dataset&&f.dataset.form;if(k!=='ms-new'&&k!=='ms-rep') return;
  e.preventDefault();
  if(k==='ms-new'){
    const d=$('#ms-dest'), t=$('#ms-new-t');if(!d||!d.value){toast('Choisissez à qui écrire.','bad');if(d)d.focus();return;}
    const cid=await msEnvoyer(d.value,t&&t.value);
    if(cid){t.value='';S.pg.msNew=false;S.pg.cv=cid;render();setTimeout(msBas,0);}
    return;
  }
  const c=byId(S.data.convs||[],f.dataset.id), t=$('#ms-texte');if(!c||!t) return;
  const cid=await msEnvoyer(msAutre(c,msMoi()),t.value);
  if(cid){t.value='';render();setTimeout(msBas,0);t.focus({preventScroll:true});}
});
/* Entrée envoie (Maj+Entrée : nouvelle ligne), sur ordinateur */
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.target.id!=='ms-texte'||matchMedia('(pointer:coarse)').matches) return;
  e.preventDefault();const f=e.target.closest('form');if(f&&f.requestSubmit)f.requestSubmit();
});
/* une notification d’un message ouvre sa conversation */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act="nf-go"]');if(!b) return;
  const n=notifs()[+b.dataset.i];if(n&&n.go&&n.go.cv&&S.page==='messages'){S.pg.cv=n.go.cv;render();setTimeout(msBas,0);}
});

/* ---------- la cloche et le menu ---------- */
function msNotifs(){
  if(S.role==='student'||S.role==='service') return [];
  const me=msMoi();
  return msNonLus().slice(0,6).map(c=>({id:`ms:${c.id}:${c.dernier.le}`,t:c.dernier.le,tone:'info',title:'Nouveau message',text:`${msNom(msAutre(c,me),c)} : ${c.dernier.apercu||''}`,go:{k:'nav',page:'messages',cv:c.id}}));
}
/* La pastille d’une entrée du menu (23-cadre.js) : messages non lus, absences en attente */
function navCompte(k){
  if(k==='messages'){const n=msNonLus().length;return n?String(n):'';}
  if(k==='eleves'&&S.role==='admin'&&isAdmin()){const n=abEnAttente().length;return n?pl(n,'absence','absences'):'';}
  /* enseignant : ses documents à signer (22-signatures.js) */
  if(k==='signatures'&&S.role==='teacher'&&S.teacher){const n=sgAsigner('teacher',S.teacher).length;return n?String(n):'';}
  return '';
}

/* ---------- l’espace élève : la boîte de messages, en fenêtre (mobile d’abord) ---------- */
const MS_IC='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>';
const MS_CSS=`
.x-msg{position:relative;width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--marine-3);border-radius:10px;background:none;color:var(--sur-marine)}
.x-msg:hover{background:var(--marine-2);color:#FFFFFF}
.x-msg .pastille{position:absolute;top:-7px;right:-7px;box-shadow:0 0 0 2px var(--marine)}
.x-convs{list-style:none;margin:12px -20px 0;padding:0;border-top:1px solid var(--line-2)}
.x-convs li+li{border-top:1px solid var(--line-2)}
.x-conv{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;width:100%;padding:12px 20px;border:0;background:none;text-align:left;min-height:56px}
.x-conv:hover{background:var(--surface-2)}
.x-conv b{display:block}
.x-conv small{display:block;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.x-conv.nonlu b::after{content:"";display:inline-block;width:9px;height:9px;margin-left:8px;border-radius:50%;background:var(--rouge);vertical-align:middle}
.x-ecrire-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.x-ecrire-a .sel{flex:1 1 200px;height:44px}
.x-fil{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:10px;max-height:52vh;overflow-y:auto}
.x-m{max-width:85%;align-self:flex-start}
.x-m.moi{align-self:flex-end;text-align:right}
.x-m .x-b{display:inline-block;padding:9px 13px;border-radius:16px 16px 16px 4px;background:var(--surface-2);border:1px solid var(--line);text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}
.x-m.moi .x-b{border-radius:16px 16px 4px 16px;background:#FDECEB;border-color:#F6CFCC}
.x-m.retire .x-b{color:var(--muted);font-style:italic}
.x-m small{display:block;color:var(--muted);font-size:.8125rem;margin-top:3px}
.x-m .lien{border:0;background:none;padding:0;color:var(--info);text-decoration:underline;font:inherit;cursor:pointer}
.x-jour{align-self:center;color:var(--muted);font-size:.8125rem}
.x-rep{display:flex;gap:8px;align-items:flex-end;margin-top:12px;position:sticky;bottom:0;background:var(--surface);padding-top:8px}
.x-rep textarea{flex:1;min-height:48px;max-height:160px}
@media (max-width:760px){.x-fil{max-height:58vh}.x-m{max-width:92%}}`;
let msEE={cid:'',autre:''};
const msEEReset=()=>{msEE={cid:'',autre:''};MSF.ouvert=false;};
function msEEDonnees(){
  const me=msMoi();if(!me) return null;
  return {me,peut:msPeut(),convs:msConvs().map(c=>({id:c.id,o:msAutre(c,me),nom:msNom(msAutre(c,me),c),nl:msNonLu(c,me),d:c.dernier||{}})),
    fil:MSF.ouvert?{cid:MSF.cid,m:(S.data.msgs||[]).map(m=>({id:m.id,de:m.de,nom:m.deNom||'',t:m.texte||'',le:m.le,ms:+m.ms||0,r:!!m.retire}))}:null};
}
const msEEInfo=X=>(X.D().ext||{}).ms;
function msEEBandeau(X){
  const I=msEEInfo(X);if(!I) return '';
  const n=I.convs.filter(c=>c.nl).length;
  return `<button type="button" class="x-msg" id="ee-messages" data-x="ms-liste" title="Messages" aria-label="Messages${n?', '+pl(n,'conversation non lue','conversations non lues'):''}">${MS_IC}${n?`<span class="pastille" aria-hidden="true">${n}</span>`:''}</button>`;
}
function msEEAccueil(X){
  const I=msEEInfo(X);if(!I) return '';
  const nl=I.convs.filter(c=>c.nl), L=(nl.length?nl:I.convs).slice(0,3), esc_=X.esc;
  return `<section class="carte s6" id="ee-msg-carte"><div class="ent"><h2>Messages</h2>${nl.length?`<small>${pl(nl.length,'non lu','non lus')}</small>`:''}</div>
    ${L.length?`<ul class="liste mt8">${L.map(c=>`<li><button type="button" class="ligne" data-x="ms-ouvrir" data-xv="${esc_(c.id)}"><span class="code neutre">${MS_IC}</span><span><span class="t">${esc_(c.nom)}</span><span class="s">${esc_(c.d.apercu||'')}</span></span>${c.nl?'<span class="puce rouge">Nouveau</span>':`<span class="puce">${esc_(msHeure(c.d.le))}</span>`}</button></li>`).join('')}</ul>`:'<p class="vide">Une question ? Écrivez à l’administration ou à un enseignant.</p>'}
    <div class="corps"><button type="button" class="btn primaire" data-x="ms-ecrire" data-xv="admin">Écrire à l’administration</button><button type="button" class="btn" data-x="ms-liste">Tous mes messages</button></div></section>`;
}
function msEEListe(X,cible){
  const I=msEEInfo(X), esc_=X.esc;MSF.ouvert=false;msEE.cid='';
  if(!I) return;
  const C=msContacts().filter(x=>x.k!=='admin');
  X.ouvrirFeuille(X.haut('Messages',I.peut?'':'Aperçu : seul l’élève lit et écrit ses messages')
    +(I.convs.length?`<ul class="x-convs" id="ee-convs">${I.convs.map(c=>`<li><button type="button" class="x-conv${c.nl?' nonlu':''}" data-x="ms-ouvrir" data-xv="${esc_(c.id)}"><span><b>${esc_(c.nom)}</b><small>${c.d.de===I.me?'Vous : ':''}${esc_(c.d.apercu||'')}</small></span><small>${esc_(msHeure(c.d.le))}</small></button></li>`).join('')}</ul>`:'<p class="aide">Aucune conversation pour l’instant.</p>')
    +`<div class="x-ecrire-a"><button type="button" class="btn primaire" id="ee-ms-admin" data-x="ms-ecrire" data-xv="admin">Écrire à l’administration</button></div>`
    +(C.length?`<div class="x-ecrire-a"><label class="sr" for="ee-ms-ens">Enseignant</label><select id="ee-ms-ens" class="sel">${C.map(x=>`<option value="${esc_(x.k)}">${esc_(x.nom)}</option>`).join('')}</select><button type="button" class="btn" data-x="ms-ecrire" data-xv="">Écrire à cet enseignant</button></div>`:'')
    +'<p class="aide">Les messages ne partent pas par courriel : la personne les lit en ouvrant PompierNote. Un message envoyé ne se modifie pas ; vous pouvez le retirer dans les 5 minutes.</p>',cible);
}
function msEEFilHTML(X){
  const I=msEEInfo(X), F=I&&I.fil, esc_=X.esc;
  if(!F||!F.m.length) return '<li class="x-jour">Aucun message pour l’instant.</li>';
  let jour='';
  return F.m.map(m=>{const j=jourLocal(m.le), sep=j!==jour?`<li class="x-jour">${esc_(X.cap(X.jourLong(j)))}</li>`:'';jour=j;const moi=m.de===I.me, ret=moi&&!m.r&&Date.now()-m.ms<MS_RETRAIT&&I.peut;
    return sep+`<li class="x-m${moi?' moi':''}${m.r?' retire':''}"><span class="x-b">${m.r?'Message retiré':esc_(m.t)}</span><small>${moi?'Vous':esc_(m.nom||'')} · ${esc_(msHeure(m.le))}${ret?` · <button type="button" class="lien" data-x="ms-retirer" data-xv="${esc_(m.id)}">Retirer</button>`:''}</small></li>`;}).join('');
}
function msEEFil(X,cible){
  const I=msEEInfo(X);if(!I) return;
  const autre=msEE.autre, nom=msNom(autre,byId(S.data.convs||[],msEE.cid));
  X.ouvrirFeuille(X.haut(X.esc(nom),X.esc(msRole(autre)))
    +`<ol class="x-fil" id="ee-fil" aria-live="polite">${msEEFilHTML(X)}</ol>`
    +(I.peut?`<form class="x-rep" id="f-ms" novalidate><label class="sr" for="ee-ms-t">Votre message</label><textarea id="ee-ms-t" class="x-zone" rows="2" maxlength="${MS_MAX}" placeholder="Votre message…"></textarea><button type="submit" class="btn primaire" id="ee-ms-envoyer">Envoyer</button></form>`:'<p class="aide">Aperçu : seul l’élève écrit dans ses conversations.</p>')
    +`<div class="actions"><button type="button" class="btn" data-x="ms-liste">Tous mes messages</button></div>`,cible||'#ee-ms-t');
  const f=X.$('#f-ms');
  if(f) f.addEventListener('submit',async e=>{e.preventDefault();const t=X.$('#ee-ms-t'), v=t.value;if(!v.trim())return;
    const cid=await msEnvoyer(msEE.autre,v);if(cid){t.value='';msEE.cid=cid;MSF.ouvert=true;msSub();}});
  msBasEE(X);
}
const msBasEE=X=>{const el=X.$('#ee-fil');if(el)el.scrollTop=el.scrollHeight;};
/* existe : false pour une conversation pas encore commencée (elle naît avec le premier message) */
function msEEOuvrir(X,cid,autre,existe){
  msEE.cid=cid;msEE.autre=autre;MSF.ouvert=existe!==false;
  msSub();msEEFil(X);
}
EE_EXT.push({k:'ms',css:MS_CSS,donnees:()=>msEEDonnees(),bandeau:msEEBandeau,accueil:msEEAccueil,reset:msEEReset,
  clic(X,d){
    if(d.x==='ms-liste'){msEEListe(X);return true;}
    if(d.x==='ms-ouvrir'){const I=msEEInfo(X), c=I&&I.convs.find(z=>z.id===d.xv);if(c)msEEOuvrir(X,c.id,c.o);return true;}
    if(d.x==='ms-ecrire'){
      const I=msEEInfo(X);if(!I) return true;
      const autre=d.xv||(X.$('#ee-ms-ens')||{}).value||'';if(!autre||!msPaire(I.me,autre)) return true;
      const cid=msCid(I.me,autre);msEEOuvrir(X,cid,autre,I.convs.some(c=>c.id===cid));
      return true;}
    if(d.x==='ms-retirer'){msRetirer(d.xv);return true;}
    return false;
  },
  /* les données ont changé : le fil ouvert se met à jour sans toucher au message en cours d’écriture */
  maj(X){
    if(!X.ouverte()) {MSF.ouvert=false;return;}
    const el=X.$('#ee-fil');
    if(el){
      if(!MSF.ouvert&&msEE.cid&&byId(S.data.convs||[],msEE.cid)){MSF.ouvert=true;msSub();}
      const h=msEEFilHTML(X);if(el._h!==h){el.innerHTML=h;el._h=h;msBasEE(X);}
      if(MSF.ouvert&&MSF.cid) msVu(MSF.cid);
    }else if(X.$('#ee-convs')||X.$('#ee-ms-admin')) msEEListe(X,null);
  }});
