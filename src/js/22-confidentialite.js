/* ---------- Confidentialité (Loi 25) et mot de passe ----------
   La page « Confidentialité » dit ce que le site garde, pourquoi, qui y a accès (selon firestore.rules), où et combien de
   temps, les droits des personnes et qui est responsable de la protection des renseignements personnels. Tout le monde
   la lit : dans le site (pied de page), dans l’espace élève (onglet Moi, dans une fenêtre) et avant la connexion
   (site/connexion.js, par window.__CONFIDENTIALITE). L’adresse #confidentialite l’ouvre aussi.
   config/ecole.confidentialite : { nom, fonction, courriel, telephone, maj (AAAA-MM-JJ) } : le responsable et la date de
   mise à jour, réglés sur la page même par l’administration (bouton Modifier).
   « Changer mon mot de passe » : dans Mon profil (et l’onglet Moi de l’espace élève), seulement quand la connexion se fait
   par mot de passe (site avec connexion ; rien dans la version claude.ai). Le service vérifie le mot de passe actuel. */
const confResp=c=>{const r=(c&&c.confidentialite)||{};return {nom:String(r.nom||'').trim(),fonction:String(r.fonction||'').trim(),courriel:String(r.courriel||'').trim(),telephone:String(r.telephone||'').trim(),maj:String(r.maj||'').trim()};};
const confManque=r=>[!r.nom&&'le nom',!r.fonction&&'la fonction',!(r.courriel||r.telephone)&&'un courriel ou un téléphone',!r.maj&&'la date de mise à jour'].filter(Boolean);
const confTel=t=>{const d=String(t||'').replace(/[^\d+]/g,'');return 'tel:'+(/^\d{10}$/.test(d)?'+1'+d:d);};
const confEt=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];

/* Le texte de la page. c : les réglages de l’école ; o : { niv (niveau des titres), avant (écran de connexion), demo,
   mdp (connexion par mot de passe), lu (false : réglages illisibles avant la connexion), stock, compta (options présentes) } */
function confHTML(c,o){
  c=c||{};o=o||{};
  const n=o.niv||2, H=t=>`<h${n}>${t}</h${n}>`, r=confResp(c), ok=!!(r.nom&&(r.courriel||r.telephone));
  const avec=k=>o[k]!==false, ecole=c.nom?esc(c.nom):'l’école';
  const joindre=[c.nom?`<b>${esc(c.nom)}</b>`:'',c.adresse?esc(c.adresse):'',c.tel?`<a href="${esc(confTel(c.tel))}">${esc(c.tel)}</a>`:'',c.courriel?`<a href="mailto:${esc(c.courriel)}">${esc(c.courriel)}</a>`:''].filter(Boolean).join(' · ');
  const resp=ok?`<dl class="conf-resp" id="conf-resp"><div><dt>Nom</dt><dd>${esc(r.nom)}</dd></div>${r.fonction?`<div><dt>Fonction</dt><dd>${esc(r.fonction)}</dd></div>`:''}${r.courriel?`<div><dt>Courriel</dt><dd><a href="mailto:${esc(r.courriel)}">${esc(r.courriel)}</a></dd></div>`:''}${r.telephone?`<div><dt>Téléphone</dt><dd><a href="${esc(confTel(r.telephone))}">${esc(r.telephone)}</a></dd></div>`:''}</dl>
      <p>Pour toute question ou demande au sujet de vos renseignements personnels, communiquez avec cette personne.</p>`
    :`<p id="conf-resp-vide">${o.lu===false?'Le nom et les coordonnées de la personne responsable sont affichés ici une fois connecté.':'La personne responsable n’est pas encore indiquée.'} Par défaut, ce rôle revient à la personne qui a la plus haute autorité dans l’école (la direction). ${joindre?`Pour la joindre : ${joindre}.`:'Communiquez avec l’administration de l’école.'}</p>`;
  const claude=!o.mdp&&!o.avant;
  return `<div class="conf-doc">
    <p>Cette page explique comment ${ecole} protège les renseignements personnels gardés dans PompierNote, comme le demande la loi québécoise sur la protection des renseignements personnels (Loi 25).</p>
    ${H('Personne responsable de la protection des renseignements personnels')}${resp}
    ${H('Les renseignements que le site garde')}
    <ul class="conf-liste">
      <li><b>Identité</b> : nom, numéro d’élève, classe, grade ou fonction, date de naissance et photo de profil (facultative).</li>
      <li><b>Coordonnées</b> : courriel, téléphone et personne à joindre en cas d’urgence.</li>
      <li><b>Compte</b> : courriel de connexion, rôle et demandes de compte.${o.mdp?' Le mot de passe est confié au service de connexion (Firebase Authentication) : l’école ne le voit jamais.':''}</li>
      <li><b>Formation</b> : horaire, présences, retards et absences, résultats et notes d’examens, reprises, examens blancs, évaluations pratiques et leurs signatures, carnet de compétences, certificats, dossier ${abbrs('ENPQ')} et documents d’admission reçus.</li>
      <li><b>Personnel</b> : disponibilités, compétences, séances données et heures enseignées, candidatures, remplacements, dossier et présences du personnel.</li>
      ${avec('compta')?'<li><b>Frais et paie</b> : frais de formation, paiements, reçus et factures ; relevés de paie des instructeurs.</li>':''}
      ${avec('stock')?'<li><b>Équipement</b> : matériel prêté, tailles et feuilles de dotation.</li>':''}
      <li><b>Historique</b> : qui a fait quelle modification dans le site, et quand.</li>
    </ul>
    ${H('À quoi ils servent')}
    <ul class="conf-liste">
      <li>Organiser la formation : horaire, classes, affectation des enseignants, locaux et équipement.</li>
      <li>Suivre la réussite et l’assiduité exigées par le programme, et préparer l’inscription aux examens de certification (${abbrs('ENPQ')}).</li>
      <li>Communiquer : annonces, notifications et relevés.</li>
      ${avec('compta')||avec('stock')?`<li>Gérer ${[avec('compta')?'les frais et la paie':'',avec('stock')?'le matériel prêté':''].filter(Boolean).join(' et ')}.</li>`:''}
      <li>Garder la trace des modifications, pour la sécurité et pour corriger les erreurs.</li>
    </ul>
    <p>Ils ne servent à rien d’autre : ni publicité, ni vente, ni profilage. Le site n’a aucun outil de mesure d’audience ni témoin (cookie) de suivi.</p>
    ${H('Qui y a accès')}
    <ul class="conf-liste">
      <li><b>L’administration de l’école</b> : tous les renseignements, pour gérer la formation, les comptes${avec('compta')?', les frais':''}${avec('stock')?' et le matériel':''}.</li>
      <li><b>Les enseignants</b> : l’horaire, les fiches des élèves (avec leurs coordonnées), les présences, les résultats, les évaluations, les certificats et le dossier ${abbrs('ENPQ')}${avec('stock')?', et le matériel prêté':''}, pour donner leurs cours. Ils ne voient ni les dossiers du personnel, ni l’historique, ni ${avec('compta')?'les frais des élèves, ni ':''}les archives${avec('compta')?' ; de la paie, seulement leurs propres relevés':''}.</li>
      <li><b>Chaque élève</b> : ses propres renseignements seulement (fiche, présences, résultats, évaluations, certificats, dossier ${abbrs('ENPQ')}${avec('compta')?', frais':''}${avec('stock')?', équipement':''}), l’horaire, les annonces et le nom du personnel. Un élève ne voit jamais les renseignements des autres élèves.</li>
      <li><b>Les services incendie</b> qui parrainent des recrues : seulement le rapport que l’administration prépare sur leurs recrues (présence, résultats, carnet, dossier ${abbrs('ENPQ')})${avec('compta')?' et leurs factures':''}.</li>
      <li><b>${claude?'Anthropic (claude.ai)':'Google (Firebase)'}</b> héberge les données pour le compte de l’école.</li>
    </ul>
    <p>Ces accès sont appliqués par le serveur, pas seulement par l’affichage. Vos renseignements ne sont communiqués à l’extérieur de l’école qu’avec votre consentement (par exemple, pour votre inscription aux examens de l’${abbrs('ENPQ')}) ou quand la loi le permet.</p>
    ${H('Où ils sont gardés')}
    ${claude?'<p>Dans cette version, la page et ses données sont hébergées par claude.ai (Anthropic) ; l’accès se donne par le menu Partager.</p>'
      :'<p>Les données du site sont dans Cloud Firestore (Firebase, un service de Google), dans la région northamerica-northeast1, à Montréal (Québec). Les comptes de connexion (courriel et mot de passe) sont gérés par Firebase Authentication, un service de Google qui peut les traiter à l’extérieur du Québec.</p>'}
    <p>Pour que le site fonctionne sans réseau, votre appareil garde une copie des données que vous pouvez lire${o.mdp?' ; elle est effacée quand vous vous déconnectez':''}. Vos préférences d’affichage restent dans votre navigateur.</p>
    ${o.demo?'<p class="conf-demo"><b>Démo</b> : ici, tout reste dans votre navigateur ; rien n’est envoyé ailleurs.</p>':''}
    ${H('Combien de temps')}
    <p>Les renseignements de l’année scolaire en cours restent dans le site jusqu’à la clôture de l’année. À la clôture, l’horaire, les présences, les examens et les résultats${avec('compta')?', les frais':''}${avec('stock')?' et les mouvements du matériel':''} de l’année sont retirés du site et copiés dans les archives, que seule l’administration peut consulter.</p>
    <p>L’école garde les archives et les dossiers le temps nécessaire pour attester la formation suivie, puis l’administration les supprime.</p>
    ${H('Vos droits')}
    <ul class="conf-liste">
      <li><b>Accès</b> : savoir quels renseignements l’école a sur vous et en obtenir une copie, y compris dans un format technologique structuré et couramment utilisé.</li>
      <li><b>Rectification</b> : faire corriger un renseignement inexact, incomplet ou équivoque.</li>
      <li><b>Photo de profil</b> : elle est facultative. Vous pouvez retirer votre consentement en tout temps : l’administration la retire alors du site.</li>
      <li><b>Retrait du consentement</b> : pour tout usage qui n’est pas nécessaire à votre formation ou à votre travail.</li>
    </ul>
    <p>Pour exercer ces droits, écrivez à la personne responsable (plus haut) : elle répond par écrit dans les 30 jours. Si la réponse ne vous satisfait pas, vous pouvez vous adresser à la <a href="https://www.cai.gouv.qc.ca" target="_blank" rel="noopener">Commission d’accès à l’information du Québec</a>.</p>
    <p>En cas d’incident de confidentialité qui présente un risque de préjudice sérieux, l’école avise les personnes concernées et la Commission d’accès à l’information.</p>
    ${H('Sécurité')}
    <p>${o.mdp?'Chaque personne se connecte avec son courriel et un mot de passe d’au moins 6 caractères, qu’elle peut changer dans son profil (onglet Moi pour les élèves).':'Chaque personne ouvre la page avec son propre accès claude.ai.'} Les échanges avec le serveur sont chiffrés. Chaque rôle ne lit que ce qui le concerne, et les modifications importantes sont inscrites dans l’historique.</p>
    ${r.maj&&/^\d{4}-\d{2}-\d{2}$/.test(r.maj)?`<p class="conf-maj" id="conf-maj-txt">Dernière mise à jour : ${esc(longDate(parse(r.maj)))}</p>`:''}
  </div>`;
}
/* pour l’écran de connexion (site/connexion.js) */
window.__CONFIDENTIALITE={html:(c,o)=>confHTML(c,Object.assign({},o))};
const confOpts=()=>({demo:!!window.__DEMO_LOCAL,mdp:siteMode(),stock:!!opt('stock'),compta:!!opt('compta')});

/* La page du site. L’administration y règle le responsable et la date (bouton Modifier) */
function confPage(){
  const c=cfg(), r=confResp(c), adm=isAdmin(), ed=adm&&!!S.pg.confEdit, manque=confManque(r);
  let h='';
  if(adm) h+=`<div class="toolbar"><span class="grow"></span><button class="btn" type="button" id="conf-edit" data-cf="edit"${ed?' disabled':''}>${icon('pen')}Modifier</button></div>`;
  if(adm&&manque.length&&!ed) h+=`<div class="notice warn" id="conf-manque"><p><b>À remplir par l’administration</b> : ${confEt(manque)} du responsable de la protection des renseignements personnels. Cette page est lue par tout le monde : la loi demande d’y indiquer qui est responsable et comment le joindre.</p><button class="btn sm primary" type="button" data-cf="edit">Remplir</button></div>`;
  if(ed){
    const v=k=>esc(r[k]);
    h+=`<section class="panel conf-form" id="conf-form-panel"><h2>Personne responsable de la protection des renseignements personnels</h2>
      <form id="conf-form" data-form="conf-resp" novalidate><div class="grid2">
        <label class="field"><span>Nom</span><input id="conf-nom" maxlength="80" autocomplete="off" value="${v('nom')}"></label>
        <label class="field"><span>Fonction</span><input id="conf-fonction" maxlength="80" autocomplete="off" placeholder="Directrice générale" value="${v('fonction')}"></label>
        <label class="field"><span>Courriel</span><input id="conf-courriel" type="email" maxlength="120" autocomplete="off" value="${v('courriel')}"></label>
        <label class="field"><span>Téléphone</span><input id="conf-tel" type="tel" maxlength="30" autocomplete="off" value="${v('telephone')}"></label>
        <label class="field"><span>Date de mise à jour de la page</span><input id="conf-maj" type="date" value="${esc(r.maj||todayISO())}"></label></div>
        <p class="help u-mt8">Par défaut, la loi confie ce rôle à la personne qui a la plus haute autorité dans l’école ; elle peut le déléguer par écrit. Changez la date chaque fois que vous changez vos pratiques.</p>
        ${S.pg.confErr?`<p class="form-err" role="alert" id="conf-err">${esc(S.pg.confErr)}</p>`:''}
        <div class="row u-mt12"><button class="btn primary" type="submit" id="conf-save"${dis()}>Enregistrer</button><button class="btn ghost" type="button" data-cf="annuler">Annuler</button></div></form></section>`;
  }
  if(adm) h+=`<div class="notice" id="conf-note"><p><b>Pour l’administration</b> : ce texte décrit le fonctionnement de PompierNote ; ce n’est pas un avis juridique. Faites-le relire par la personne responsable (au besoin, par un conseiller juridique) et vérifiez que vos pratiques (conservation, incidents, demandes d’accès) suivent la loi.</p></div>`;
  return h+`<article class="panel conf-texte" id="conf-texte" aria-label="Politique de confidentialité">${confHTML(c,confOpts())}</article>`;
}
async function confSave(){
  if(!isAdmin()||S.busy) return;
  const v=id=>String(($('#'+id)||{}).value||'').trim();
  const x={nom:v('conf-nom'),fonction:v('conf-fonction'),courriel:v('conf-courriel'),telephone:v('conf-tel'),maj:v('conf-maj')};
  let err='', champ='';
  if(!x.nom){err='Indiquez le nom de la personne responsable.';champ='conf-nom';}
  else if(!x.courriel&&!x.telephone){err='Indiquez au moins un courriel ou un téléphone pour la joindre.';champ='conf-courriel';}
  else if(x.courriel&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.courriel)){err='Ce courriel n’est pas valide.';champ='conf-courriel';}
  else if(x.maj&&!/^\d{4}-\d{2}-\d{2}$/.test(x.maj)){err='La date de mise à jour n’est pas valide.';champ='conf-maj';}
  S.pg.confErr=err;
  if(err){render();const i=$('#'+champ);if(i)i.focus();return;}
  if(!x.maj) x.maj=todayISO();
  const c=configDoc();c.confidentialite=x;
  const ok=await saveConfig(c,'Responsable de la protection des renseignements enregistré');
  if(ok&&S.page==='confidentialite'){S.pg.confEdit=false;render();const b=$('#conf-edit');if(b)b.focus();}
}

/* ---------- Changer mon mot de passe ---------- */
const mdpPossible=()=>siteMode()&&!!(window.__AUTH.canChangePassword&&window.__AUTH.canChangePassword());
/* px : préfixe des identifiants ; e : l’état du formulaire { err, ok, busy, champ } */
function mdpForm(px,e){
  const em=(window.__AUTH.email&&window.__AUTH.email())||'';
  const f=(k,l,ac)=>`<label class="field" for="${px}-${k}"><span>${l}</span><input id="${px}-${k}" data-mdp="${k}" type="password" autocomplete="${ac}"${k==='actuel'?'':' minlength="6"'} required${e.err&&e.champ===k?' aria-invalid="true" aria-describedby="'+px+'-err"':''}></label>`;
  return `<form class="mdp-form" id="${px}-form" data-form="mdp" data-px="${px}" novalidate>
    <input type="email" name="username" autocomplete="username" value="${esc(em)}" hidden>
    ${f('actuel','Mot de passe actuel','current-password')}${f('nouveau','Nouveau mot de passe (6 caractères ou plus)','new-password')}${f('confirme','Confirmer le nouveau mot de passe','new-password')}
    ${e.err?`<p class="form-err" role="alert" id="${px}-err">${esc(e.err)}</p>`:''}${e.ok?`<p class="mdp-ok" role="status" id="${px}-ok">${esc(e.ok)}</p>`:''}
    <div class="row"><button class="btn primary" type="submit" id="${px}-go"${e.busy?' disabled':''}>Changer le mot de passe</button></div></form>`;
}
function mdpPanel(){
  if(!mdpPossible()) return '';
  const e=S.pg.mdp||(S.pg.mdp={});
  return `<section class="panel mdp-panel" id="mdp-panel"><h2>Changer mon mot de passe</h2>${mdpForm('mdp',e)}</section>`;
}
function mdpErr(x){
  const c=String(x&&x.code||'');
  if(/wrong-password|invalid-credential|invalid-login|user-mismatch/.test(c)) return 'Le mot de passe actuel est incorrect.';
  if(/weak-password/.test(c)) return 'Le nouveau mot de passe doit contenir au moins 6 caractères.';
  if(/too-many-requests/.test(c)) return 'Trop de tentatives. Attendez quelques minutes, puis réessayez.';
  if(/network/.test(c)) return 'Pas de connexion internet. Vérifiez votre réseau, puis réessayez.';
  if(/requires-recent-login|user-token-expired|no-current-user|user-disabled/.test(c)) return 'Votre session a expiré. Déconnectez-vous, reconnectez-vous, puis réessayez.';
  return 'Le mot de passe n’a pas pu être changé. Réessayez.';
}
async function mdpSend(f){
  const dlg=!!f.closest('#conf-dlg'), e=dlg?CONFDLG.mdp:(S.pg.mdp||(S.pg.mdp={}));
  if(e.busy) return;
  const px=f.dataset.px, val=k=>(f.querySelector(`[data-mdp="${k}"]`)||{}).value||'';
  const a=val('actuel'), n=val('nouveau'), c=val('confirme');
  const redraw=()=>{if(dlg)confDlgRender();else render();const i=e.champ&&document.getElementById(px+'-'+e.champ);if(i)i.focus();else{const m=document.getElementById(px+(e.err?'-err':'-ok'));if(m){m.tabIndex=-1;m.focus();}}};
  e.ok='';e.err='';e.champ='';
  if(!a){e.err='Entrez votre mot de passe actuel.';e.champ='actuel';}
  else if(n.length<6){e.err='Le nouveau mot de passe doit contenir au moins 6 caractères.';e.champ='nouveau';}
  else if(n!==c){e.err='La confirmation ne correspond pas au nouveau mot de passe.';e.champ='confirme';}
  else if(n===a){e.err='Le nouveau mot de passe doit être différent de l’actuel.';e.champ='nouveau';}
  if(e.err){redraw();return;}
  e.busy=true;redraw();
  try{
    await window.__AUTH.changePassword(a,n);
    f.querySelectorAll('[data-mdp]').forEach(i=>{i.value='';});
    const f2=document.getElementById(px+'-form');if(f2)f2.querySelectorAll('[data-mdp]').forEach(i=>{i.value='';});
    e.ok='Votre mot de passe est changé. Utilisez-le à votre prochaine connexion.';
    toast('Mot de passe changé');
  }catch(x){e.err=mdpErr(x);if(/wrong-password|invalid-credential|invalid-login/.test(String(x&&x.code||''))){e.champ='actuel';const i=document.getElementById(px+'-actuel');if(i)i.value='';}}
  e.busy=false;redraw();
}

/* ---------- Fenêtre de l’espace élève (son cadre cache celui du site) : Confidentialité ou mot de passe ---------- */
const CONFDLG={el:null,kind:'',retour:null,mdp:{}};
const confActif=()=>{let a=document.activeElement;while(a&&a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;return a;};
function confDlgRender(){
  const d=CONFDLG.el;if(!d) return;
  const keep={};d.querySelectorAll('input[id]').forEach(i=>{keep[i.id]=i.value;});
  const mdp=CONFDLG.kind==='mdp', titre=mdp?'Changer mon mot de passe':'Confidentialité';
  d.innerHTML=`<div class="conf-dlg-top"><h2 id="conf-dlg-t" tabindex="-1">${titre}</h2><button type="button" class="btn ghost conf-x" data-cf="fermer" aria-label="Fermer">${icon('x')}</button></div>
    <div class="conf-dlg-body">${mdp?(mdpPossible()?mdpForm('mdpd',CONFDLG.mdp):'<p>Le mot de passe se change seulement sur le site avec connexion.</p>'):confHTML(cfg(),Object.assign(confOpts(),{niv:3}))}</div>`;
  for(const [id,v] of Object.entries(keep)){const i=document.getElementById(id);if(i&&d.contains(i))i.value=v;}
}
function confDlg(kind){
  let d=CONFDLG.el;
  if(!d){
    d=document.createElement('dialog');d.id='conf-dlg';d.className='conf-dlg';d.setAttribute('aria-labelledby','conf-dlg-t');
    document.body.appendChild(d);CONFDLG.el=d;
    /* les touches tapées ici ne déclenchent pas les raccourcis du site */
    d.addEventListener('keydown',e=>e.stopPropagation());
    d.addEventListener('click',e=>{if(e.target===d)d.close();});
    d.addEventListener('close',()=>{
      if(d.open) return; // rouverte entre-temps (l’avis de fermeture arrive après coup)
      d.innerHTML='';CONFDLG.mdp={};
      if(location.hash==='#confidentialite'){try{history.replaceState(null,'',location.href.split('#')[0]);}catch(e){}}
      const r=CONFDLG.retour;CONFDLG.retour=null;if(r&&r.isConnected)r.focus();
    });
  }
  if(!d.open) CONFDLG.retour=confActif();
  CONFDLG.kind=kind;CONFDLG.mdp={};
  confDlgRender();
  if(!d.open) d.showModal();
  const f=kind==='mdp'?d.querySelector('[data-mdp="actuel"]'):d.querySelector('#conf-dlg-t');if(f)f.focus();
}

/* ---------- Événements (les boutons data-cf, aussi dans l’ombre de l’espace élève : composedPath) ---------- */
document.addEventListener('click',e=>{
  const el=e.composedPath().find(x=>x&&x.dataset&&x.dataset.cf);
  if(!el||el.disabled) return;
  const a=el.dataset.cf;
  if(a==='conf'){e.preventDefault();if(S.role==='student')confDlg('conf');else goPage('confidentialite');}
  else if(a==='mdp'){e.preventDefault();confDlg('mdp');}
  else if(a==='fermer'){if(CONFDLG.el&&CONFDLG.el.open)CONFDLG.el.close();}
  else if(a==='edit'){if(!isAdmin())return;S.pg.confEdit=true;S.pg.confErr='';render();const i=$('#conf-nom');if(i)i.focus();}
  else if(a==='annuler'){S.pg.confEdit=false;S.pg.confErr='';render();const b=$('#conf-edit');if(b)b.focus();}
});
document.addEventListener('submit',e=>{
  const f=e.target, k=f&&f.dataset&&f.dataset.form;
  if(k==='mdp'){e.preventDefault();mdpSend(f);}
  else if(k==='conf-resp'){e.preventDefault();confSave();}
});
/* #confidentialite dans l’adresse, une fois connecté : la page (ou la fenêtre, dans l’espace élève) */
function confHash(){
  if(location.hash!=='#confidentialite'||document.body.classList.contains('gate-open')||!allLoaded()) return;
  if(S.role==='student'){confDlg('conf');return;}
  try{history.replaceState(null,'',location.href.split('#')[0]);}catch(e){}
  if(S.page!=='confidentialite') goPage('confidentialite');
}
window.addEventListener('hashchange',confHash);
