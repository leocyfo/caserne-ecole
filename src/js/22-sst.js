/* ---------- Santé et sécurité en formation (Formation → Santé et sécurité) ----------
   sst-evenements/<id> : un accident, un incident (passé proche) ou des premiers soins pendant un cours ou un exercice
     { type accident|incident|soins, date, heure, seance { k, t, g }|null, lieu, lieuPrec, activite,
       personne { t eleve|personnel, id, nom }, eleve (l’élève touché, sinon ''), ens (le membre du personnel touché, sinon ''), groupe,
       description, corps, nature, gravite aucune|legere|moderee|grave, soins { donnes, par, detail }, consult ''|clinique|hopital|ambulance,
       temoins, equip { id, nom }|null, mesures (mesures immédiates),
       statut signale|ouvert|enquete|ferme, suivi { causes, correctifs [{ id, texte, resp, echeance, fait }], retour formation|restreint|arret, retourLe, jours },
       auteur (uid de qui a déclaré, ou complété le signalement d’un élève), par, signalePar (uid de l’élève), cree, maj }
     Confidentiel (détails médicaux) : lu seulement par l’administration, l’auteur de la déclaration et la personne touchée
     (firestore.rules) ; un signalement d’élève (statut « signale ») est lu par le personnel, qui le complète. L’Historique
     n’en copie rien (JR_PRIVE) : seulement « a déclaré un événement », sans nom ni description.
   sst-expositions/<id> : une exposition aux fumées { personne { t, id, nom }, eleve, ens, groupe, date, type, seance, duree (minutes),
     role, apria (bool), decon oui|non|'' (pas encore notée), douche oui|non|'', habit lave|echange|non|'', habitArt [articles du Stock],
     remarques, par, uid, le, maj }. Le personnel lit et écrit ; l’élève lit les siennes (son dossier d’exposition). */
const SST_TYPE={accident:['bad','Accident avec blessure'],incident:['warn','Incident sans blessure (passé proche)'],soins:['info','Premiers soins']};
const SST_TYPE_C={accident:'Accident',incident:'Incident',soins:'Premiers soins'};
const SST_ST={signale:['warn','Signalé, à compléter'],ouvert:['info','Ouvert'],enquete:['warn','En enquête'],ferme:['ok','Fermé']};
const SST_LIEUX=[['caserne','Caserne-école'],['terrain','Terrain d’exercice'],['tour','Tour d’entraînement'],['brulage','Bâtiment de brûlage ou simulateur'],['classe','Salle de classe'],['gym','Gymnase'],['vehicule','Véhicule'],['exterieur','Sortie à l’extérieur'],['autre','Autre lieu']];
const SST_CORPS=['Tête','Yeux','Visage','Cou','Épaule','Bras','Coude','Avant-bras','Poignet','Main ou doigts','Haut du dos','Bas du dos','Thorax','Abdomen','Hanche','Cuisse','Genou','Jambe','Cheville','Pied ou orteils','Voies respiratoires','Plusieurs parties'];
const SST_NAT=['Entorse ou foulure','Contusion','Coupure ou lacération','Brûlure','Fracture','Douleur musculaire','Coup de chaleur ou épuisement','Inhalation de fumée','Corps étranger','Réaction allergique','Autre'];
const SST_GRAV={aucune:['off','Aucune blessure'],legere:['info','Légère (premiers soins)'],moderee:['warn','Modérée (consultation)'],grave:['bad','Grave (arrêt ou hôpital)']};
const SST_CONSULT=[['','Aucune'],['clinique','Clinique ou médecin'],['hopital','Hôpital'],['ambulance','Transport en ambulance']];
const SST_RETOUR=[['formation','Retour en formation'],['restreint','Retour avec restrictions'],['arret','Arrêt de la formation']];
const SST_EXT=[['reel','Feu réel (bâtiment)'],['froide','Fumée froide'],['vehicule','Feu de véhicule'],['conteneur','Conteneur ou simulateur'],['exterieur','Feu extérieur'],['bac','Feu de bac ou extincteurs'],['autre','Autre']];
const SST_ROLES=[['attaque','Attaque'],['ventilation','Ventilation'],['sauvetage','Recherche et sauvetage'],['alimentation','Alimentation et pompe'],['deblai','Déblai'],['securite','Équipe de sécurité (RIC)'],['observateur','Observateur'],['instructeur','Instructeur'],['autre','Autre']];
const SST_ON=[['','À noter'],['oui','Oui'],['non','Non']];
const SST_HABIT=[['','Non noté'],['lave','Lavé'],['echange','Échangé'],['non','Ni lavé ni échangé']];
const SST_POURQUOI='Pourquoi garder ce dossier : les pompiers courent un risque plus élevé de certains cancers ; la trace de chaque exposition aux fumées, gardée toute la carrière, aide la prévention et peut appuyer une réclamation à la CNESST.';
const sstLbl=(L,k)=>lsNom(L,k)||k||'';
/* une fiche dont le choix a été retiré de la liste le garde */
const sstOpts=(L,cur)=>(cur&&!L.some(x=>x[0]===cur)&&lsNom(L,cur)?[...L,[cur,lsNom(L,cur)]]:L).map(([k,l])=>`<option value="${esc(k)}"${k===(cur||'')?' selected':''}>${esc(l)}</option>`).join('');
const sstOptsS=(L,cur,vide)=>(vide!=null?`<option value="">${esc(vide)}</option>`:'')+(cur&&!L.includes(cur)?[...L,cur]:L).map(l=>`<option${l===cur?' selected':''}>${esc(l)}</option>`).join('');
const sstUid=()=>(S.me&&S.me.id)||'';
const sstCan=()=>S.conn==='shared'&&!S.archive&&(isAdmin()||S.role==='teacher');
const sstHm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const sstDur=min=>{min=Math.round(+min||0);if(min<60)return min+' min';const h=Math.floor(min/60), m=min%60;return h+' h'+(m?' '+String(m).padStart(2,'0'):'');};
const sstD=x=>x?shortDate(parse(x))+' '+parse(x).getFullYear():'';
const sstCap=s=>String(s||'').charAt(0).toUpperCase()+String(s||'').slice(1);
const sstV=id=>String((document.getElementById(id)||{}).value||'').trim();
const sstErr=(m)=>{const p=document.getElementById('sst-err');if(p){p.textContent=m;p.hidden=!m;if(m)p.scrollIntoView({block:'nearest'});}};

/* ---------- Ce que chacun voit ---------- */
const sstEvAll=()=>S.data.sstEv||[];
const sstExAll=()=>S.data.sstExpo||[];
/* l’administration voit tout ; l’enseignant, ce qu’il a déclaré, ce qui le touche et les signalements d’élèves à compléter ; l’élève, ce qui le touche */
function sstEvVis(x){
  if(S.role==='admin') return true;
  if(S.role==='teacher') return (!!x.auteur&&x.auteur===sstUid())||(!!x.ens&&x.ens===S.teacher)||x.statut==='signale';
  if(S.role==='student') return !!x.eleve&&x.eleve===S.student;
  return false;
}
const sstEvs=()=>sstEvAll().filter(sstEvVis).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.heure||'').localeCompare(String(a.heure||'')));
const sstEvById=id=>sstEvAll().find(x=>x.id===id)||null;
const sstExById=id=>sstExAll().find(x=>x.id===id)||null;
const sstEditable=x=>sstCan()&&(isAdmin()||(S.role==='teacher'&&((!!x.auteur&&x.auteur===sstUid())||x.statut==='signale')));
const sstLate=(x,t)=>x.statut==='ferme'?[]:((x.suivi||{}).correctifs||[]).filter(c=>!c.fait&&c.echeance&&c.echeance<(t||todayISO()));
const sstJours=x=>Math.max(0,+((x.suivi||{}).jours)||0);
const sstNomP=p=>{p=p||{};if(p.t==='personnel')return (byId(S.data.enseignants,p.id)||{}).nom||p.nom||'Membre du personnel';return (byId(S.data.eleves,p.id)||{}).nom||p.nom||'Élève';};
const sstNom=x=>sstNomP(x.personne);
const sstLieu=x=>[sstLbl(SST_LIEUX,x.lieu),x.lieuPrec].filter(Boolean).join(' · ')||'Lieu à préciser';
const sstChipT=x=>{const t=SST_TYPE[x.type]||SST_TYPE.incident;return `<span class="chip ${t[0]}">${esc(SST_TYPE_C[x.type]||'Incident')}</span>`;};
const sstChipS=x=>{const s=SST_ST[x.statut]||SST_ST.ouvert;return `<span class="chip ${s[0]}">${s[1]}</span>`;};
const sstChipG=x=>{const g=SST_GRAV[x.gravite];return g?`<span class="chip ${g[0]}">${g[1]}</span>`:'<span class="muted sm">—</span>';};
/* expositions d’une personne : t = eleve | personnel */
const sstExOf=(t,id)=>sstExAll().filter(x=>t==='personnel'?(x.personne||{}).t==='personnel'&&x.ens===id:x.eleve===id).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const sstSum=L=>({n:L.length,min:L.reduce((n,x)=>n+(+x.duree||0),0),manq:L.filter(x=>x.decon==='non').length,noter:L.filter(x=>!x.decon).length,apria:L.filter(x=>x.apria===false).length});
const sstSeTxt=s=>s?s.t||'':'';

/* ---------- Les séances d’un jour (pour lier un événement ou une exposition) ---------- */
function sstSeances(ds){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ds||'')||typeof sessionsOn!=='function') return [];
  return sessionsOn(ds).filter(s=>!s.cancelled).map(s=>({k:s.key,g:s.grp||'',t:`${s.c.code?s.c.code+' ':''}${s.c.titre}${typeof sessLabel==='function'&&sessLabel(s)?' ('+sessLabel(s)+')':''} · ${gName(s.grp)} · ${sstHm(s.start)}`}))
    .sort((a,b)=>(S.role==='teacher'?0:0)||collator.compare(a.t,b.t));
}
const sstSeOpts=(ds,cur)=>{const L=sstSeances(ds);return `<option value="">${L.length?'Aucune séance liée':'Aucune séance ce jour-là'}</option>`+L.map(s=>`<option value="${esc(s.k)}" data-g="${esc(s.g)}"${s.k===cur?' selected':''}>${esc(s.t)}</option>`).join('');};
const sstSeOf=(ds,k)=>{if(!k)return null;const s=sstSeances(ds).find(x=>x.k===k);return s?{k:s.k,t:s.t,g:s.g}:null;};
/* une personne : un élève (par classe) ou un membre du personnel */
function sstPersOpts(cur){
  const g=groups().map(x=>{const els=studentsOf(x.id);return els.length?`<optgroup label="${esc(x.nom)}">${els.map(e=>`<option value="e:${esc(e.id)}"${cur==='e:'+e.id?' selected':''}>${esc(e.nom)}</option>`).join('')}</optgroup>`:'';}).join('');
  const st=staff().filter(p=>p.statut!=='Inactif');
  return `<option value="">Choisir…</option>${g}${st.length?`<optgroup label="Personnel">${st.map(p=>`<option value="p:${esc(p.id)}"${cur==='p:'+p.id?' selected':''}>${esc(p.nom)}</option>`).join('')}</optgroup>`:''}`;
}
const sstPersKey=p=>p&&p.id?(p.t==='personnel'?'p:':'e:')+p.id:'';
function sstPersFrom(v){
  const t=v.slice(0,2)==='p:'?'personnel':'eleve', id=v.slice(2);if(!id) return null;
  const o=t==='personnel'?byId(S.data.enseignants,id):byId(S.data.eleves,id);if(!o) return null;
  return {p:{t,id,nom:o.nom||''},eleve:t==='eleve'?id:'',ens:t==='personnel'?id:'',groupe:t==='eleve'?o.groupe||'':''};
}
/* les articles du Stock qu’on peut mettre en cause (pas les consommables) ; les habits de combat attribués à un élève */
const sstStock=()=>typeof opt==='function'&&opt('stock')&&Array.isArray(S.data.stock)?S.data.stock:null;
const sstHabits=eid=>(sstStock()||[]).filter(a=>a.cat==='epi'&&a.sous==='Habits'&&a.aId===eid&&a.statut!=='hs');

/* ---------- La page ---------- */
function sstPage(){
  const adm=S.role==='admin', v=adm&&S.pg.sstv==='tab'?'tab':S.pg.sstv==='ex'?'ex':'ev', can=sstCan();
  const E=sstEvs(), t=todayISO(), sig=E.filter(x=>x.statut==='signale'), late=E.filter(x=>sstLate(x,t).length), noter=sstNoter();
  const seg=`<div class="seg" role="group" aria-label="Santé et sécurité">${[['ev','Événements',sig.length+late.length],['ex','Expositions aux fumées',noter.length]].concat(adm?[['tab','Tableau de bord',0]]:[]).map(([k,l,n])=>`<button type="button" id="sst-v-${k}" data-act="sst-v" data-v="${k}" aria-pressed="${k===v}">${l}${n?` <span class="chip warn">${n}</span>`:''}</button>`).join('')}</div>`;
  const loading=S.data.sstEv==null||S.data.sstExpo==null?'<span class="muted sm" role="status">Chargement…</span>':'';
  const acts=v==='ev'?`${can?`<button class="btn primary" type="button" id="sst-new" data-act="sst-new">${icon('plus')}Déclarer un événement</button>`:''}<button class="btn" type="button" id="sst-reg" data-act="sst-reg">${icon('print')}Registre</button>`
    :v==='ex'?`${can?`<button class="btn primary" type="button" id="sst-grp" data-act="sst-grp">${icon('users')}Exposition en groupe</button><button class="btn" type="button" id="sst-x-new" data-act="sst-x-new">${icon('plus')}Une exposition</button>`:''}`:'';
  const tb=`<div class="toolbar">${seg}<span class="grow"></span>${loading}${acts}</div>`;
  return tb+(v==='tab'?sstDash():v==='ex'?sstExPage(noter):sstEvPage(E,sig,late));
}
function sstEvPage(E,sig,late){
  const t=todayISO(), one=(x,why)=>`<li><button type="button" class="link" data-act="sst-open" data-id="${esc(x.id)}">${esc(sstNom(x))}</button> <span class="muted sm">· ${esc(sstD(x.date))} · ${esc(why)}</span></li>`;
  const suivi=sig.length||late.length?`<section class="panel" id="sst-suivi"><h2>À suivre</h2><div class="stg-cols">
      ${sig.length?`<div id="sst-sig"><h3 class="sb-h3">Signalés par un élève, à compléter <span class="chip warn">${sig.length}</span></h3><ul class="stg-ul">${sig.map(x=>one(x,SST_TYPE_C[x.type]||'Incident')).join('')}</ul></div>`:''}
      ${late.length?`<div id="sst-late"><h3 class="sb-h3">Mesures correctives en retard <span class="chip bad">${late.length}</span></h3><ul class="stg-ul">${late.map(x=>one(x,sstLate(x,t).map(c=>c.texte).join(', '))).join('')}</ul></div>`:''}</div></section>`:'';
  const rows=E.map(x=>xRow('sst-ev',`data-act="sst-open" data-id="${esc(x.id)}"`,`<div class="xm-t"><b>${esc(sstD(x.date))}</b><small>${esc(x.heure||'')}</small></div>
    <div class="xm-t"><span>${esc(sstNom(x))}</span><small>${esc(x.personne&&x.personne.t==='personnel'?'Personnel':gName(x.groupe))}</small></div>
    <span>${sstChipT(x)}</span><div class="xm-t"><span>${esc(sstLieu(x))}</span><small>${esc(sstSeTxt(x.seance))}</small></div>
    <span>${x.type==='incident'?'<span class="muted sm">—</span>':sstChipG(x)}</span><span>${sstChipS(x)}${sstLate(x,t).length?' <span class="chip bad">Mesure en retard</span>':''}${sstJours(x)?` <span class="chip off">${pl(sstJours(x),'jour perdu','jours perdus')}</span>`:''}</span>`,'Événement du '+sstD(x.date)+' · '+sstNom(x))).join('');
  return suivi+`<section class="panel${suivi?' u-mt14':''}" id="sst-list"><h2>Accidents, incidents et premiers soins <small class="muted">· ${pl(E.length,'événement','événements')}</small></h2>
    ${E.length?xList('sst-ev',[['Date'],['Personne'],['Type'],['Lieu'],['Gravité'],['Suivi']],rows):'<p class="help">Aucun événement. « Déclarer un événement » note un accident, un incident sans blessure (passé proche) ou des premiers soins donnés pendant un cours ou un exercice.</p>'}
    <p class="help u-mt8">Les détails médicaux sont confidentiels : seuls l’administration, la personne qui a fait la déclaration et la personne touchée les lisent.${S.role==='teacher'?' Vous voyez ici vos déclarations, ce qui vous touche et les signalements d’élèves à compléter.':''} Un élève peut signaler un incident depuis son espace ; le personnel complète la déclaration.</p></section>`;
}
/* expositions à compléter : la décontamination n’est pas notée (les plus récentes d’abord) */
const sstNoter=()=>sstExAll().filter(x=>!x.decon&&x.date<=todayISO()&&(S.role==='admin'||S.role==='teacher')).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
function sstExPage(noter){
  const gid=S.pg.sstg||'', els=gid?studentsOf(gid):sortElsByClass(S.data.eleves), can=sstCan();
  const sel=`<select id="sst-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(g=>`<option value="${esc(g.id)}"${g.id===gid?' selected':''}>${esc(g.nom)}</option>`).join('')}</select>`;
  const tot=sstSum(sstExAll().filter(x=>!gid||x.groupe===gid));
  const tiles=`<div class="xm-tiles" role="group" aria-label="Les expositions en chiffres"><div class="xm-tile"><span class="lbl">Expositions</span><b>${tot.n}</b><small>${esc(sstDur(tot.min))} en tout</small></div>
    <div class="xm-tile"><span class="lbl">Décontaminations manquées</span><b class="${tot.manq?'bad':''}">${tot.manq}</b><small>décontamination non faite</small></div>
    <div class="xm-tile"><span class="lbl">À noter</span><b class="${tot.noter?'warn':''}">${tot.noter}</b><small>décontamination pas encore notée</small></div>
    <div class="xm-tile"><span class="lbl">Sans APRIA</span><b>${tot.apria}</b><small>expositions sans appareil respiratoire</small></div></div>`;
  const nt=noter.length?`<section class="panel" id="sst-noter"><h2>Décontamination à noter <span class="chip warn">${noter.length}</span></h2><ul class="sst-nl">${noter.slice(0,30).map(x=>`<li><span><b>${esc(sstNomP(x.personne))}</b> <span class="muted sm">· ${esc(sstD(x.date))} · ${esc(sstLbl(SST_EXT,x.type))}${x.seance?' · '+esc(x.seance.t):''}</span></span>
      ${can?`<span class="row"><button class="btn sm" type="button" data-act="sst-dc" data-id="${esc(x.id)}" data-v="oui"${dis()}>Faite</button><button class="btn sm ghost" type="button" data-act="sst-dc" data-id="${esc(x.id)}" data-v="non"${dis()}>Pas faite</button></span>`:''}</li>`).join('')}</ul>
      ${noter.length>30?`<p class="help">${noter.length-30} autres : ouvrez le dossier de la personne.</p>`:''}<p class="help">Notez si la décontamination sur place a été faite après chaque exposition : c’est la première protection contre les contaminants.</p></section>`:'';
  const person=(t,o,L)=>{const s=sstSum(L), last=L[0];return xRow('sst-ex',`data-act="sst-pers" data-t="${t}" data-id="${esc(o.id)}"`,`<div class="xm-t"><b>${esc(o.nom)}</b><small>${esc(t==='personnel'?'Personnel':gName(o.groupe))}</small></div>
    <span class="xm-m">${s.n}</span><span class="xm-m">${esc(sstDur(s.min))}</span><span>${s.manq?`<span class="chip bad">${s.manq}</span>`:'<span class="muted sm">0</span>'}</span><span>${s.noter?`<span class="chip warn">${s.noter}</span>`:'<span class="muted sm">0</span>'}</span>
    <span class="muted sm">${last?esc(sstD(last.date)+' · '+sstLbl(SST_EXT,last.type)):'Aucune'}</span>`,'Dossier d’exposition '+deNom(o.nom));};
  const staffL=gid?[]:staff().map(p=>({p,L:sstExOf('personnel',p.id)})).filter(z=>z.L.length);
  const rows=els.map(e=>person('eleve',e,sstExOf('eleve',e.id))).join('')+staffL.map(z=>person('personnel',z.p,z.L)).join('');
  return tiles+nt+`<section class="panel${nt?' u-mt14':''}" id="sst-ex-list"><div class="t-head"><h2>Dossiers d’exposition</h2><span class="row">${sel}</span></div>
    ${rows?xList('sst-ex',[['Personne'],['Expositions'],['Durée'],['Décon. manquées'],['À noter'],['Dernière']],rows):'<p class="help">Aucun élève.</p>'}
    <p class="help u-mt8">« Exposition en groupe » inscrit le même exercice pour les élèves cochés d’une séance (on ajuste ensuite une personne au besoin). ${esc(SST_POURQUOI)}</p></section>`;
}

/* ---------- Tableau de bord (administration) ---------- */
function sstDash(){
  const c=cfg(), deb=c.debut||iso(new Date(new Date().getFullYear(),7,1)), m0=parse(deb);
  const mois=[];for(let i=0;i<12;i++){const d=new Date(m0.getFullYear(),m0.getMonth()+i,1);mois.push(iso(d).slice(0,7));}
  const E=sstEvAll().filter(x=>x.date>=deb.slice(0,7)), X=sstExAll().filter(x=>x.date>=deb.slice(0,7)), t=todayISO();
  const jours=E.reduce((n,x)=>n+sstJours(x),0), late=E.reduce((n,x)=>n+sstLate(x,t).length,0), acc=E.filter(x=>x.type==='accident'), arr=acc.filter(x=>sstJours(x)>0||(x.suivi||{}).retour==='arret');
  const tiles=`<div class="xm-tiles" role="group" aria-label="Santé et sécurité en chiffres"><div class="xm-tile"><span class="lbl">Événements</span><b>${E.length}</b><small>depuis le ${esc(sstD(deb))}</small></div>
    <div class="xm-tile"><span class="lbl">Accidents avec blessure</span><b class="${acc.length?'warn':''}">${acc.length}</b><small>${pl(arr.length,'avec perte de temps','avec perte de temps')}</small></div>
    <div class="xm-tile"><span class="lbl">Jours perdus</span><b class="${jours?'bad':''}">${jours}</b><small>tous les événements</small></div>
    <div class="xm-tile"><span class="lbl">Mesures en retard</span><b class="${late?'bad':''}">${late}</b><small>mesures correctives</small></div></div>`;
  const mx=Math.max(1,...mois.map(m=>E.filter(x=>String(x.date).startsWith(m)).length));
  const bar=(n,max,cls)=>`<span class="sst-bar${cls?' '+cls:''}" aria-hidden="true"><i style="width:${Math.round(n/(max||1)*100)}%"></i></span>`;
  const fm=m=>{const d=parse(m+'-01');return fMonth.format(d)+' '+d.getFullYear();};
  const parMois=`<table class="tbl sst-t" id="sst-mois"><thead><tr><th scope="col">Mois</th><th scope="col">Événements</th><th scope="col" class="n">Accidents</th><th scope="col" class="n">Incidents</th><th scope="col" class="n">Premiers soins</th><th scope="col" class="n">Jours perdus</th><th scope="col" class="n">Expositions</th></tr></thead><tbody>${mois.map(m=>{const L=E.filter(x=>String(x.date).startsWith(m)), n=k=>L.filter(x=>x.type===k).length;
    return `<tr><td><b>${esc(sstCap(fm(m)))}</b></td><td>${bar(L.length,mx)}<b>${L.length}</b></td><td class="n">${n('accident')}</td><td class="n">${n('incident')}</td><td class="n">${n('soins')}</td><td class="n">${L.reduce((s,x)=>s+sstJours(x),0)}</td><td class="n">${X.filter(x=>String(x.date).startsWith(m)).length}</td></tr>`;}).join('')}</tbody></table>`;
  const by=(L,key,lbl)=>{const m=new Map();for(const x of L){const k=key(x);m.set(k,(m.get(k)||0)+1);}const r=[...m.entries()].sort((a,b)=>b[1]-a[1]), mm=Math.max(1,...r.map(z=>z[1]));
    return r.length?`<ul class="sst-by">${r.map(([k,n])=>`<li><span>${esc(lbl(k))}</span><span>${bar(n,mm)}<b>${n}</b></span></li>`).join('')}</ul>`:'<p class="help">Aucun événement.</p>';};
  return tiles+`<div class="sst-dash"><section class="panel" id="sst-par-mois"><h2>Par mois</h2>${parMois}</section>
    <section class="panel" id="sst-par-lieu"><h2>Par lieu</h2>${by(E,x=>x.lieu||'autre',k=>sstLbl(SST_LIEUX,k))}</section>
    <section class="panel" id="sst-par-type"><h2>Par type</h2>${by(E,x=>x.type||'incident',k=>(SST_TYPE[k]||SST_TYPE.incident)[1])}
      <h3 class="sb-h3">Par nature de la blessure</h3>${by(E.filter(x=>x.nature),x=>x.nature,k=>k)}</section></div>
    <p class="help u-mt8">Depuis le début de l’année scolaire. Un incident sans blessure (passé proche) se déclare aussi : il montre où un accident peut arriver.</p>`;
}

/* ---------- La fenêtre : un événement (fiche, déclaration, suivi), une exposition, un groupe, le dossier d’une personne ---------- */
function sstDrawer(d){
  if(d.m==='grp') return sstGrpForm(d);
  if(d.m==='x') return sstExForm(d);
  if(d.m==='pers') return sstPersDrawer(d);
  const x=d.id?sstEvById(d.id):null;
  if(d.id&&(!x||!sstEvVis(x))) return goneHTML('Événement');
  if(!x||d.edit) return sstEvForm(d,x);
  if(d.suivi) return sstSuiviForm(d,x);
  return sstEvView(d,x);
}
const sstDl=items=>`<dl class="stg-dl">${items.filter(([,v])=>v).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function sstEvView(d,x){
  const s=x.soins||{}, sv=x.suivi||{}, t=todayISO(), C=sv.correctifs||[];
  return dTop('Santé et sécurité',esc(SST_TYPE_C[x.type]||'Incident')+' · '+esc(sstNom(x)),esc(sstD(x.date)+(x.heure?' à '+x.heure:'')+' · '+sstLieu(x)))+`<div class="dr-body" id="sst-view">
    <div class="stg-top">${sstChipT(x)}${sstChipS(x)}${x.type!=='incident'?sstChipG(x):''}${sstLate(x,t).length?'<span class="chip bad">Mesure en retard</span>':''}</div>
    ${x.statut==='signale'?`<p class="notice warn">Signalé par l’élève${x.cree?' le '+esc(sstD(String(x.cree).slice(0,10))):''}. Complétez la déclaration (« Compléter »).</p>`:''}
    ${sstDl([['Personne touchée',esc(sstNom(x))+(x.personne&&x.personne.t==='personnel'?' (personnel)':' · '+esc(gName(x.groupe)))],['Séance',esc(sstSeTxt(x.seance))],['Tâche ou exercice',esc(x.activite||'')],['Témoins',esc(x.temoins||'')],['Équipement en cause',esc(x.equip&&x.equip.nom||'')]])}
    <h3 class="sb-h3">Ce qui s’est passé</h3><p class="pre">${esc(x.description||'—')}</p>
    ${x.type!=='incident'?`<h3 class="sb-h3">Blessure</h3>${sstDl([['Partie du corps',esc(x.corps||'—')],['Nature',esc(x.nature||'—')],['Gravité',esc((SST_GRAV[x.gravite]||['','—'])[1])],['Consultation',esc(sstLbl(SST_CONSULT,x.consult)||'Aucune')]])}`:''}
    <h3 class="sb-h3">Premiers soins</h3><p>${s.donnes?`Donnés${s.par?' par '+esc(s.par):''}${s.detail?' : '+esc(s.detail):''}`:'Aucun premier soin donné.'}</p>
    ${x.mesures?`<h3 class="sb-h3">Mesures immédiates</h3><p class="pre">${esc(x.mesures)}</p>`:''}
    <h3 class="sb-h3">Suivi</h3>${sstDl([['Retour',esc(sstLbl(SST_RETOUR,sv.retour))+(sv.retourLe?' · '+esc(sstD(sv.retourLe)):'')],['Jours perdus',sv.jours!=null&&sv.jours!==''?esc(String(sv.jours)):''],['Causes',esc(sv.causes||'')]])}
    ${C.length?`<ul class="sst-cl" id="sst-cl">${C.map(c=>`<li><span>${esc(c.texte)}<small class="muted"> · ${esc(c.resp||'responsable à nommer')}${c.echeance?' · avant le '+esc(sstD(c.echeance)):''}</small></span>${c.fait?`<span class="chip ok">Fait le ${esc(sstD(c.fait))}</span>`:c.echeance&&c.echeance<t?'<span class="chip bad">En retard</span>':'<span class="chip warn">À faire</span>'}</li>`).join('')}</ul>`:'<p class="help">Aucune mesure corrective.</p>'}
    <p class="muted sm">Déclaré par ${esc(x.par||'—')}${x.maj?' · mis à jour le '+esc(sstD(String(x.maj).slice(0,10))):''}</p></div>
    <div class="dr-foot">${sstEditable(x)?`<button class="btn${x.statut==='signale'?' primary':''}" type="button" id="sst-edit" data-act="sst-edit">${icon('pen')}${x.statut==='signale'?'Compléter':'Modifier'}</button>`:''}${isAdmin()&&sstCan()&&x.statut!=='signale'?`<button class="btn primary" type="button" id="sst-suivi-btn" data-act="sst-suivi">${icon('check')}Suivi</button>`:''}
      <button class="btn" type="button" id="sst-fiche" data-act="sst-fiche" data-id="${esc(x.id)}">${icon('print')}Fiche</button>
      ${isAdmin()&&sstCan()?(d.ask?`<button class="btn danger" type="button" id="sst-del-yes" data-act="sst-del-yes">Supprimer la déclaration</button><button class="btn ghost" type="button" data-act="sst-ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-act="sst-ask">Supprimer</button>'):''}</div>`;
}
function sstEvForm(d,x){
  const o=x||{}, s=o.soins||{}, sig=o.statut==='signale', date=o.date||todayISO(), st=sstStock();
  const eq=st?st.filter(a=>a.cat!=='conso').slice().sort((a,b)=>collator.compare(a.nom||'',b.nom||'')):[];
  return dTop('Santé et sécurité',x?(sig?'Compléter le signalement':'Modifier la déclaration'):'Déclarer un événement',x?esc(sstNom(x)):'Accident, incident sans blessure ou premiers soins')+`<form class="dr-body" data-form="sst-ev" novalidate>
    <fieldset class="stg-crit"><legend>Type d’événement</legend><div class="stg-niv">${Object.entries(SST_TYPE).map(([k,v])=>`<label class="stg-r"><input type="radio" name="sst-type" id="sst-type-${k}" value="${k}"${(o.type||'accident')===k?' checked':''}> <span>${v[1]}</span></label>`).join('')}</div></fieldset>
    <div class="grid3"><label class="field"><span>Date</span><input type="date" id="sst-date" value="${esc(date)}" max="${esc(todayISO())}"></label><label class="field"><span>Heure</span><input type="time" id="sst-heure" value="${esc(o.heure||'')}"></label>
      <label class="field"><span>Personne touchée</span><select id="sst-p">${sstPersOpts(sstPersKey(o.personne)||(d.p||''))}</select></label></div>
    <label class="field"><span>Séance liée</span><select id="sst-se">${sstSeOpts(date,o.seance&&o.seance.k)}</select></label>
    <div class="grid2"><label class="field"><span>Lieu</span><select id="sst-lieu">${sstOpts(SST_LIEUX,o.lieu||lsPremier(SST_LIEUX,'terrain'))}</select></label><label class="field"><span>Précision du lieu</span><input id="sst-lieup" maxlength="100" value="${esc(o.lieuPrec||'')}" placeholder="Ex. maison de brûlage, 2e étage" autocomplete="off"></label></div>
    <label class="field"><span>Tâche ou exercice en cours</span><input id="sst-act" maxlength="150" value="${esc(o.activite||'')}" placeholder="Ex. avancement d’une ligne d’attaque" autocomplete="off"></label>
    <label class="field"><span>Ce qui s’est passé</span><textarea id="sst-desc" rows="4" maxlength="2000">${esc(o.description||'')}</textarea></label>
    <fieldset class="stg-fs" id="sst-bless"><legend>Blessure (accident ou premiers soins)</legend><div class="grid3"><label class="field"><span>Partie du corps</span><select id="sst-corps">${sstOptsS(SST_CORPS,o.corps,'—')}</select></label>
      <label class="field"><span>Nature</span><select id="sst-nat">${sstOptsS(SST_NAT,o.nature,'—')}</select></label><label class="field"><span>Gravité</span><select id="sst-grav">${sstOpts(Object.entries(SST_GRAV).map(([k,v])=>[k,v[1]]),o.gravite||'legere')}</select></label></div>
      <label class="field"><span>Consultation médicale</span><select id="sst-cons">${sstOpts(SST_CONSULT,o.consult||'')}</select></label></fieldset>
    <fieldset class="stg-fs"><legend>Premiers soins</legend><label class="ck"><input type="checkbox" id="sst-sd"${s.donnes?' checked':''}><span>Des premiers soins ont été donnés</span></label>
      <div class="grid2"><label class="field"><span>Donnés par</span><input id="sst-sp" maxlength="80" value="${esc(s.par||'')}" autocomplete="off"></label><label class="field"><span>Soins donnés</span><input id="sst-sdt" maxlength="200" value="${esc(s.detail||'')}" placeholder="Ex. glace, pansement, lavage oculaire" autocomplete="off"></label></div></fieldset>
    <div class="grid2"><label class="field"><span>Témoins</span><input id="sst-tem" maxlength="200" value="${esc(o.temoins||'')}" autocomplete="off"></label>
      <label class="field"><span>Équipement en cause</span>${eq.length?`<select id="sst-eq"><option value="">Aucun</option>${eq.map(a=>`<option value="${esc(a.id)}"${o.equip&&o.equip.id===a.id?' selected':''}>${esc(a.nom+(a.code?' · '+a.code:''))}</option>`).join('')}</select>`:`<input id="sst-eqt" maxlength="100" value="${esc(o.equip&&o.equip.nom||'')}" autocomplete="off">`}</label></div>
    <label class="field"><span>Mesures immédiates</span><textarea id="sst-mes" rows="2" maxlength="1000" placeholder="Ex. exercice arrêté, zone balisée, appareil retiré du service">${esc(o.mesures||'')}</textarea></label>
    <p class="form-err" id="sst-err" role="alert" hidden></p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="sst-save"${dis()}>${sig?'Enregistrer la déclaration':'Enregistrer'}</button>${x?'<button class="btn ghost" type="button" data-act="sst-edit-no">Annuler</button>':''}</div></form>`;
}
async function sstEvSave(){
  const d=S.dr;if(!d||d.mode!=='sst'||S.busy||!sstCan()) return;
  const x=d.id?sstEvById(d.id):null;if(x&&!sstEditable(x)) return;
  const type=(document.querySelector('#drawer input[name="sst-type"]:checked')||{}).value||'accident', date=sstV('sst-date'), P=sstPersFrom(sstV('sst-p')), desc=sstV('sst-desc');
  if(!date) return sstErr('Indiquez la date.');
  if(!P) return sstErr('Choisissez la personne touchée.');
  if(!desc) return sstErr('Décrivez ce qui s’est passé.');
  const sd=!!(document.getElementById('sst-sd')||{}).checked, now=new Date().toISOString(), eqId=sstV('sst-eq'), st=sstStock(), a=eqId&&st?st.find(z=>z.id===eqId):null;
  const data={type:SST_TYPE[type]?type:'accident',date,heure:sstV('sst-heure'),seance:sstSeOf(date,sstV('sst-se')),lieu:sstV('sst-lieu')||'autre',lieuPrec:sstV('sst-lieup'),activite:sstV('sst-act'),
    personne:P.p,eleve:P.eleve,ens:P.ens,groupe:P.groupe,description:desc,corps:type==='incident'?'':sstV('sst-corps'),nature:type==='incident'?'':sstV('sst-nat'),gravite:type==='incident'?'aucune':sstV('sst-grav')||'legere',
    consult:type==='incident'?'':sstV('sst-cons'),soins:{donnes:sd,par:sstV('sst-sp'),detail:sstV('sst-sdt')},temoins:sstV('sst-tem'),
    equip:a?{id:a.id,nom:a.nom+(a.code?' · '+a.code:'')}:sstV('sst-eqt')?{id:'',nom:sstV('sst-eqt')}:null,mesures:sstV('sst-mes'),
    auteur:x&&isAdmin()&&x.statut!=='signale'?x.auteur||sstUid():sstUid(),par:x&&isAdmin()&&x.statut!=='signale'?x.par||whoAmI():whoAmI(),maj:now};
  if(!x){data.statut='ouvert';data.cree=now;data.suivi={causes:'',correctifs:[],retour:'formation',retourLe:'',jours:0};}
  else if(x.statut==='signale') data.statut='ouvert';
  const id=d.id||foId('sst');sstErr('');
  if(await write(()=>x?col('sst-evenements').doc(id).update(data):col('sst-evenements').doc(id).set(data),x?(x.statut==='signale'?'Déclaration complétée':'Déclaration enregistrée'):'Événement déclaré')){
    logEv('formation',x?(x.statut==='signale'?'a complété le signalement d’un événement (santé et sécurité)':'a modifié une déclaration (santé et sécurité)'):`a déclaré un événement (santé et sécurité, ${SST_TYPE_C[data.type].toLowerCase()})`);
    if(S.dr===d){d.id=id;d.edit=false;}
  }
  render();
}
/* Le suivi (administration) : statut, causes, mesures correctives, retour en formation, jours perdus */
function sstSuiviForm(d,x){
  const sv=x.suivi||{}, C=(d.cor||(d.cor=(sv.correctifs||[]).map(c=>Object.assign({},c))));
  const row=(c,i)=>`<li class="sst-cr"><label class="field"><span>Mesure</span><input id="sst-c-${i}-t" maxlength="200" value="${esc(c.texte||'')}" autocomplete="off"></label><label class="field"><span>Responsable</span><input id="sst-c-${i}-r" maxlength="80" value="${esc(c.resp||'')}" autocomplete="off"></label>
    <label class="field"><span>Échéance</span><input type="date" id="sst-c-${i}-e" value="${esc(c.echeance||'')}"></label><label class="field"><span>Faite le</span><input type="date" id="sst-c-${i}-f" value="${esc(c.fait||'')}"></label>
    <button class="btn sm ghost" type="button" data-act="sst-c-del" data-i="${i}" aria-label="${esc('Retirer la mesure '+(i+1))}">Retirer</button></li>`;
  return dTop('Suivi de l’événement',esc(SST_TYPE_C[x.type]||'Incident')+' · '+esc(sstNom(x)),esc(sstD(x.date)+' · '+sstLieu(x)))+`<form class="dr-body" data-form="sst-suivi" novalidate>
    <div class="grid2"><label class="field"><span>Statut</span><select id="sst-st">${sstOpts([['ouvert','Ouvert'],['enquete','En enquête'],['ferme','Fermé']],d.st||(x.statut==='signale'?'ouvert':x.statut))}</select></label>
      <label class="field"><span>Jours perdus</span><input type="number" id="sst-j" min="0" max="365" step="1" inputmode="numeric" value="${esc(String(sv.jours||0))}"></label></div>
    <div class="grid2"><label class="field"><span>Retour</span><select id="sst-ret">${sstOpts(SST_RETOUR,d.ret||sv.retour||'formation')}</select></label><label class="field"><span>Date du retour</span><input type="date" id="sst-retle" value="${esc(sv.retourLe||'')}"></label></div>
    <label class="field"><span>Causes</span><textarea id="sst-cau" rows="3" maxlength="2000" placeholder="Ce qui a mené à l’événement : méthode, équipement, environnement, formation…">${esc(sv.causes||'')}</textarea></label>
    <h3 class="sb-h3">Mesures correctives</h3><ul class="sst-crl" id="sst-crl">${C.map(row).join('')}</ul>
    <button class="btn sm" type="button" id="sst-c-add" data-act="sst-c-add">${icon('plus')}Ajouter une mesure</button>
    <p class="form-err" id="sst-err" role="alert" hidden></p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="sst-suivi-save"${dis()}>Enregistrer le suivi</button><button class="btn ghost" type="button" data-act="sst-suivi-no">Annuler</button></div></form>`;
}
const sstCorGrab=d=>{if(document.getElementById('sst-st')){d.st=sstV('sst-st');d.ret=sstV('sst-ret');}(d.cor||[]).forEach((c,i)=>{if(!document.getElementById('sst-c-'+i+'-t'))return;c.texte=sstV('sst-c-'+i+'-t');c.resp=sstV('sst-c-'+i+'-r');c.echeance=sstV('sst-c-'+i+'-e');c.fait=sstV('sst-c-'+i+'-f');});};
async function sstSuiviSave(){
  const d=S.dr, x=d&&sstEvById(d.id);if(!x||S.busy||!isAdmin()) return;
  sstCorGrab(d);
  const C=(d.cor||[]).filter(c=>c.texte).map(c=>({id:c.id||foId('c'),texte:c.texte,resp:c.resp||'',echeance:c.echeance||'',fait:c.fait||''}));
  const j=Math.round(+sstV('sst-j')||0);if(j<0||j>365) return sstErr('Jours perdus : un nombre de 0 à 365.');
  const statut=sstV('sst-st')||'ouvert';
  if(statut==='ferme'&&C.some(c=>!c.fait)) return sstErr('Une mesure corrective n’est pas faite : notez sa date avant de fermer l’événement.');
  const now=new Date().toISOString();
  if(await write(()=>col('sst-evenements').doc(x.id).update({statut,suivi:{causes:sstV('sst-cau'),correctifs:C,retour:sstV('sst-ret')||'formation',retourLe:sstV('sst-retle'),jours:j},maj:now}),'Suivi enregistré')){
    logEv('formation','a mis à jour le suivi d’un événement (santé et sécurité)');
    if(S.dr===d){d.suivi=false;d.cor=null;d.st='';d.ret='';}
  }
  render();
}
async function sstEvDel(){
  const d=S.dr, x=d&&sstEvById(d.id);if(!x||S.busy||!isAdmin()) return;
  S.dr=null;
  if(await write(()=>col('sst-evenements').doc(x.id).delete(),'Déclaration supprimée')) logEv('formation','a supprimé une déclaration (santé et sécurité)');
  render();
}

/* ---------- Une exposition (nouvelle, ou à corriger) ---------- */
function sstExFields(o,pre){
  return `<div class="grid3"><label class="field"><span>Exercice</span><select id="${pre}t">${sstOpts(SST_EXT,o.type||lsPremier(SST_EXT,'reel'))}</select></label><label class="field"><span>Durée (minutes)</span><input type="number" id="${pre}m" min="1" max="720" step="1" inputmode="numeric" value="${esc(String(o.duree||''))}"></label>
    <label class="field"><span>Rôle</span><select id="${pre}r">${sstOpts(SST_ROLES,o.role||lsPremier(SST_ROLES,'attaque'))}</select></label></div>
    <div class="grid3"><label class="field"><span>Décontamination sur place</span><select id="${pre}dc">${sstOpts(SST_ON,o.decon||'')}</select></label><label class="field"><span>Douche dans l’heure</span><select id="${pre}do">${sstOpts(SST_ON,o.douche||'')}</select></label>
      <label class="field"><span>Habit de combat</span><select id="${pre}h">${sstOpts(SST_HABIT,o.habit||'')}</select></label></div>
    <label class="ck"><input type="checkbox" id="${pre}a"${o.apria!==false?' checked':''}><span>APRIA porté pendant toute l’exposition</span></label>`;
}
function sstExForm(d){
  const x=d.id?sstExById(d.id):null;if(d.id&&!x) return goneHTML('Exposition');
  const o=x||{personne:d.p?{t:d.p.slice(0,2)==='p:'?'personnel':'eleve',id:d.p.slice(2)}:null}, date=o.date||todayISO();
  return dTop('Exposition aux fumées',x?'Modifier l’exposition':'Nouvelle exposition',x?esc(sstNomP(x.personne)):'Une personne, un exercice')+`<form class="dr-body" data-form="sst-x" novalidate>
    <div class="grid2"><label class="field"><span>Personne</span><select id="sst-xp"${x?' disabled':''}>${sstPersOpts(sstPersKey(o.personne))}</select></label><label class="field"><span>Date</span><input type="date" id="sst-xd" value="${esc(date)}" max="${esc(todayISO())}"></label></div>
    <label class="field"><span>Séance liée</span><select id="sst-xs">${sstSeOpts(date,o.seance&&o.seance.k)}</select></label>
    ${sstExFields(o,'sst-x')}
    <label class="field"><span>Remarques</span><input id="sst-xn" maxlength="300" value="${esc(o.remarques||'')}" autocomplete="off"></label>
    <p class="form-err" id="sst-err" role="alert" hidden></p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="sst-x-save"${dis()}>Enregistrer</button>${x?`<button class="btn ghost" type="button" data-act="sst-x-del" data-id="${esc(x.id)}"${dis()}>Supprimer</button>`:''}${d.back?'<button class="btn ghost" type="button" data-act="sst-back">Retour au dossier</button>':''}</div></form>`;
}
const sstExRead=pre=>({type:sstV(pre+'t')||'reel',duree:Math.round(+sstV(pre+'m')||0),role:sstV(pre+'r')||'attaque',decon:sstV(pre+'dc'),douche:sstV(pre+'do'),habit:sstV(pre+'h'),apria:!!(document.getElementById(pre+'a')||{}).checked});
async function sstExSave(){
  const d=S.dr;if(!d||d.mode!=='sst'||S.busy||!sstCan()) return;
  const x=d.id?sstExById(d.id):null, P=x?{p:x.personne,eleve:x.eleve||'',ens:x.ens||'',groupe:x.groupe||''}:sstPersFrom(sstV('sst-xp')), date=sstV('sst-xd'), f=sstExRead('sst-x');
  if(!P) return sstErr('Choisissez la personne.');
  if(!date) return sstErr('Indiquez la date.');
  if(!(f.duree>0&&f.duree<=720)) return sstErr('Durée : un nombre de minutes entre 1 et 720.');
  const now=new Date().toISOString(), data=Object.assign({personne:P.p,eleve:P.eleve,ens:P.ens,groupe:P.groupe,date,seance:sstSeOf(date,sstV('sst-xs')),remarques:sstV('sst-xn'),maj:now},f);
  if(!x) Object.assign(data,{habitArt:[],par:whoAmI(),uid:sstUid(),le:now});
  const id=d.id||foId('sx');
  if(await write(()=>x?col('sst-expositions').doc(id).update(data):col('sst-expositions').doc(id).set(data),x?'Exposition modifiée':'Exposition inscrite')){
    if(S.dr===d){if(d.back)openDrawer(Object.assign({},d.back));else S.dr=null;}
  }
  render();
}
async function sstExDel(id){
  const x=sstExById(id);if(!x||S.busy||!sstCan()) return;
  const d=S.dr;
  if(await write(()=>col('sst-expositions').doc(id).delete(),'Exposition retirée')&&S.dr===d){if(d&&d.back)openDrawer(Object.assign({},d.back));else S.dr=null;}
  render();
}
/* la décontamination notée d’un clic (liste « Décontamination à noter ») */
async function sstDecon(id,v){
  const x=sstExById(id);if(!x||S.busy||!sstCan()) return;
  await write(()=>col('sst-expositions').doc(id).update({decon:v==='oui'?'oui':'non',maj:new Date().toISOString()}),v==='oui'?'Décontamination notée':'Décontamination manquée notée');
  render();
}

/* ---------- Saisie en groupe : les élèves d’une séance, mêmes valeurs, une personne ajustée au besoin ---------- */
function sstGrpList(gid){
  const els=gid?studentsOf(gid):[];
  if(!els.length) return '<p class="help" id="sst-gl">Choisissez la classe (ou la séance).</p>';
  return `<table class="tbl sst-gt" id="sst-gl"><thead><tr><th scope="col"><input type="checkbox" id="sst-gall" checked aria-label="Cocher toute la classe"></th><th scope="col">Élève</th><th scope="col">Rôle</th><th scope="col">Minutes</th><th scope="col">Décon.</th></tr></thead><tbody>
    ${els.map(e=>`<tr><td><input type="checkbox" data-sstg="${esc(e.id)}" checked aria-label="${esc(e.nom)}"></td><td><b>${esc(e.nom)}</b>${sstHabits(e.id).length?'<br><small class="muted">habit au Stock</small>':''}</td>
      <td><select data-sstr="${esc(e.id)}" aria-label="${esc('Rôle '+deNom(e.nom))}"><option value="">Idem</option>${sstOpts(SST_ROLES,'-')}</select></td>
      <td><input type="number" data-sstm="${esc(e.id)}" min="1" max="720" step="1" inputmode="numeric" placeholder="=" aria-label="${esc('Minutes '+deNom(e.nom))}"></td>
      <td><select data-sstd="${esc(e.id)}" aria-label="${esc('Décontamination '+deNom(e.nom))}"><option value="=">Idem</option><option value="oui">Oui</option><option value="non">Non</option><option value="">À noter</option></select></td></tr>`).join('')}</tbody></table>`;
}
function sstGrpForm(d){
  const date=d.date||todayISO(), L=sstSeances(date), se=L.find(s=>s.k===d.se), gid=se?se.g:(d.g||(S.role==='teacher'&&typeof principalClasses==='function'&&(principalClasses(S.teacher)[0]||{}).id)||S.pg.sstg||'');
  const stock=sstStock();
  return dTop('Exposition en groupe','Un exercice, plusieurs élèves','Mêmes valeurs pour tous ; ajustez une personne dans la liste')+`<form class="dr-body" data-form="sst-grp" novalidate>
    <div class="grid2"><label class="field"><span>Date</span><input type="date" id="sst-gd" value="${esc(date)}" max="${esc(todayISO())}"></label><label class="field"><span>Classe</span><select id="sst-gc"><option value="">Choisir…</option>${groups().map(g=>`<option value="${esc(g.id)}"${g.id===gid?' selected':''}>${esc(g.nom)}</option>`).join('')}</select></label></div>
    <label class="field"><span>Séance</span><select id="sst-gs">${sstSeOpts(date,se&&se.k)}</select></label>
    ${sstExFields({type:'reel',duree:'',role:'attaque',decon:'oui',douche:'',habit:'',apria:true},'sst-g')}
    <label class="field"><span>Remarques</span><input id="sst-gn" maxlength="300" autocomplete="off"></label>
    ${stock?'<label class="ck"><input type="checkbox" id="sst-gk" checked><span>Inscrire aussi l’exposition sur l’habit de combat de chaque élève (Stock, dossier NFPA 1851)</span></label>':''}
    <div class="sst-gz" id="sst-gz">${sstGrpList(gid)}</div>
    <p class="form-err" id="sst-err" role="alert" hidden></p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="sst-g-save"${dis()}>Inscrire les expositions</button></div></form>`;
}
async function sstGrpSave(){
  const d=S.dr;if(!d||d.mode!=='sst'||d.m!=='grp'||S.busy||!sstCan()) return;
  const date=sstV('sst-gd'), f=sstExRead('sst-g'), ids=[...document.querySelectorAll('#drawer [data-sstg]:checked')].map(i=>i.dataset.sstg);
  if(!date) return sstErr('Indiquez la date.');
  if(!(f.duree>0&&f.duree<=720)) return sstErr('Durée : un nombre de minutes entre 1 et 720.');
  if(!ids.length) return sstErr('Cochez au moins un élève.');
  const se=sstSeOf(date,sstV('sst-gs')), now=new Date().toISOString(), me=whoAmI(), uid=sstUid(), rem=sstV('sst-gn'), stk=!!(document.getElementById('sst-gk')||{}).checked&&!!sstStock(), fns=[];
  const q=(a,k)=>{const el=document.querySelector(`#drawer [${a}="${CSS.escape(k)}"]`);return el?el.value:'';};
  for(const eid of ids){
    const e=byId(S.data.eleves,eid);if(!e) continue;
    const r=q('data-sstr',eid), m=Math.round(+q('data-sstm',eid)||0), dc=q('data-sstd',eid), H=stk?sstHabits(eid):[];
    const doc=Object.assign({},f,{personne:{t:'eleve',id:eid,nom:e.nom||''},eleve:eid,ens:'',groupe:e.groupe||'',date,seance:se,remarques:rem,habitArt:H.map(a=>a.id),par:me,uid,le:now,maj:now});
    if(r) doc.role=r;if(m>0&&m<=720) doc.duree=m;if(dc!=='=') doc.decon=dc;
    fns.push(()=>col('sst-expositions').doc(foId('sx')).set(doc));
    /* l’habit : une exposition de plus dans son dossier (le Stock la recopie dans l’historique de l’EPI) */
    for(const a of H){
      fns.push(()=>col('stock').doc(a.id).update({expos:typeof DB.inc==='function'?DB.inc(1):(+a.expos||0)+1,maj:now}));
      const mv={le:now,date,type:'expo',art:a.id,nom:a.nom+(a.code?' · '+a.code:''),cat:a.cat,par:me,eleve:eid,classe:e.groupe||'',note:[sstLbl(SST_EXT,f.type),se?se.t:''].filter(Boolean).join(' · ')};
      if(se) mv.seance={key:se.k,titre:se.t};
      fns.push(()=>col('stock-mvt').doc('m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set(mv));
    }
  }
  if(await runAll(fns,pl(ids.length,'exposition inscrite','expositions inscrites'))){
    logEv('formation',`a inscrit une exposition aux fumées pour ${pl(ids.length,'élève','élèves')}${se?' ('+se.t+')':''}`);
    if(S.dr===d) S.dr=null;
  }
  render();
}

/* ---------- Le dossier d’exposition d’une personne ---------- */
function sstPersDrawer(d){
  const o=d.t==='personnel'?byId(S.data.enseignants,d.pid):byId(S.data.eleves,d.pid);if(!o) return goneHTML('Personne');
  const L=sstExOf(d.t,d.pid), s=sstSum(L), can=sstCan();
  return dTop('Dossier d’exposition',esc(o.nom),esc(d.t==='personnel'?'Personnel':gName(o.groupe)))+`<div class="dr-body" id="sst-pers">
    <p class="sst-tot"><b>${pl(s.n,'exposition','expositions')}</b> · ${esc(sstDur(s.min))}${s.manq?` · <span class="chip bad">${pl(s.manq,'décontamination manquée','décontaminations manquées')}</span>`:''}${s.noter?` · <span class="chip warn">${s.noter} à noter</span>`:''}${s.apria?` · ${pl(s.apria,'exposition sans APRIA','expositions sans APRIA')}`:''}</p>
    ${L.length?`<ul class="sst-xl" id="sst-xl">${L.map(x=>`<li>${can?`<button type="button" class="sst-xb" data-act="sst-x-open" data-id="${esc(x.id)}">`:'<div class="sst-xb">'}<span class="stg-hd">${esc(sstD(x.date))}</span><span><b>${esc(sstLbl(SST_EXT,x.type))}</b> · ${esc(sstDur(x.duree))} · ${esc(sstLbl(SST_ROLES,x.role))}${x.apria===false?' · <b>sans APRIA</b>':''}<small class="muted">${x.seance?esc(x.seance.t):''}${x.remarques?' · '+esc(x.remarques):''}</small></span>
      <span class="sst-xc">${x.decon==='oui'?'<span class="chip ok">Décon. faite</span>':x.decon==='non'?'<span class="chip bad">Décon. manquée</span>':'<span class="chip warn">Décon. à noter</span>'}${x.douche==='non'?' <span class="chip warn">Pas de douche</span>':''}</span>${can?'</button>':'</div>'}</li>`).join('')}</ul>`:'<p class="help">Aucune exposition inscrite.</p>'}
    <p class="help u-mt8">${esc(SST_POURQUOI)}</p></div>
    <div class="dr-foot">${can?`<button class="btn primary" type="button" id="sst-p-add" data-act="sst-x-new" data-p="${d.t==='personnel'?'p:':'e:'}${esc(d.pid)}">${icon('plus')}Ajouter une exposition</button>`:''}<button class="btn" type="button" id="sst-p-print" data-act="sst-x-print" data-t="${esc(d.t)}" data-id="${esc(d.pid)}">${icon('print')}Imprimer le dossier</button>
      <button class="btn ghost" type="button" id="sst-p-csv" data-act="sst-x-csv" data-t="${esc(d.t)}" data-id="${esc(d.pid)}">Exporter (CSV)</button></div>`;
}
/* ---------- Fiche élève (onglet Santé et sécurité) ---------- */
function sstFiche(e){
  const L=sstExOf('eleve',e.id), s=sstSum(L), E=sstEvs().filter(x=>x.eleve===e.id);
  return `<h4>Expositions aux fumées</h4><p class="sf-line" id="sst-fi-tot"><span><b>${s.n}</b> ${s.n>1?'expositions':'exposition'}</span><span class="sf-dot">·</span><span><b>${esc(sstDur(s.min))}</b></span><span class="sf-dot">·</span><span${s.manq?' class="bad-t"':''}><b>${s.manq}</b> ${s.manq>1?'décontaminations manquées':'décontamination manquée'}</span>${s.noter?`<span class="sf-dot">·</span><span class="warn-t"><b>${s.noter}</b> à noter</span>`:''}</p>
    ${L.length?`<ul class="plist">${L.slice(0,6).map(x=>`<li><span>${esc(sstD(x.date))}<span class="muted sm"> · ${esc(sstLbl(SST_EXT,x.type))} · ${esc(sstDur(x.duree))}</span></span>${x.decon==='oui'?'<span class="chip ok">Décon. faite</span>':x.decon==='non'?'<span class="chip bad">Décon. manquée</span>':'<span class="chip warn">À noter</span>'}</li>`).join('')}</ul>`:''}
    <div class="row u-mt8"><button class="btn sm" type="button" id="sst-fi-open" data-act="sst-pers" data-t="eleve" data-id="${esc(e.id)}">Dossier d’exposition</button><button class="btn sm ghost" type="button" data-act="sst-x-print" data-t="eleve" data-id="${esc(e.id)}">${icon('print')}Imprimer</button></div>
    <h4 class="u-mt14">Accidents et incidents</h4>${E.length?`<ul class="plist" id="sst-fi-ev">${E.map(x=>`<li><button type="button" class="link" data-act="sst-open" data-id="${esc(x.id)}">${esc(sstD(x.date))} · ${esc(SST_TYPE_C[x.type]||'Incident')}</button>${sstChipS(x)}</li>`).join('')}</ul>`:'<p class="help">Aucun événement.</p>'}`;
}

/* ---------- Impression : la fiche d’un événement, le registre, le dossier d’exposition ---------- */
const SST_PR_CSS=`.sst-pn{border:1.5px solid #111;padding:6px 10px;margin:0 0 10px;font-size:9.5pt}.sst-kv th{width:46mm;background:#f3f3f3;text-align:left}.sst-kv td,.sst-kv th{font-size:10pt;padding:4px 6px;vertical-align:top}
.sst-reg td,.sst-reg th{font-size:8.5pt;padding:3px 5px;vertical-align:top}.sst-why{margin-top:10px;font-size:9.5pt}`;
function sstEvPrintHTML(x){
  const E=typeof stEcole==='function'?stEcole():{nom:cfg().nom||'',adresse:cfg().adresse||'',tel:cfg().tel||''}, s=x.soins||{}, sv=x.suivi||{}, p=x.personne||{};
  const el=p.t==='eleve'?byId(S.data.eleves,p.id):null, tr=(k,v)=>`<tr><th scope="row">${esc(k)}</th><td>${v||'&nbsp;'}</td></tr>`;
  const kv=rows=>`<table class="pr-t sst-kv"><tbody>${rows.join('')}</tbody></table>`;
  return `<section class="pr-page">${prHead('Déclaration d’un événement en formation',esc((SST_TYPE[x.type]||SST_TYPE.incident)[1])+' · '+esc(sstD(x.date)))}
    <p class="sst-pn"><b>Document interne de l’école.</b> Cette fiche reprend les renseignements que la CNESST demande pour déclarer un événement (accident, incident, premiers soins). Ce n’est pas un formulaire officiel de la CNESST : en cas de lésion, remplissez aussi les formulaires de la CNESST dans les délais prévus.</p>
    <h2 class="pr-h2">1. Établissement</h2>${kv([tr('Nom',esc(E.nom)),tr('Adresse',esc(E.adresse)),tr('Téléphone',esc(E.tel))])}
    <h2 class="pr-h2">2. Personne touchée</h2>${kv([tr('Nom',esc(sstNom(x))),tr('Statut',p.t==='personnel'?'Membre du personnel':'Élève'+(x.groupe?' · '+esc(gName(x.groupe)):'')+(el&&el.numero!=null&&el.numero!==''?' · n° '+esc(el.numero):'')),tr('Date de naissance',el&&el.naissance?esc(longDate(parse(el.naissance))):''),tr('Téléphone',el?esc(el.telephone||''):'')])}
    <h2 class="pr-h2">3. Événement</h2>${kv([tr('Type',esc((SST_TYPE[x.type]||SST_TYPE.incident)[1])),tr('Date et heure',esc(longDate(parse(x.date))+(x.heure?' à '+x.heure:''))),tr('Lieu précis',esc(sstLieu(x))),tr('Cours ou exercice',esc(sstSeTxt(x.seance))),tr('Tâche en cours',esc(x.activite||'')),tr('Description des circonstances',`<span class="pre">${esc(x.description||'')}</span>`),tr('Témoins',esc(x.temoins||'')),tr('Équipement en cause',esc(x.equip&&x.equip.nom||''))])}
    <h2 class="pr-h2">4. Blessure</h2>${kv([tr('Siège (partie du corps)',esc(x.corps||'')),tr('Nature',esc(x.nature||'')),tr('Gravité',esc((SST_GRAV[x.gravite]||['',''])[1])),tr('Consultation médicale',esc(sstLbl(SST_CONSULT,x.consult)||'Aucune'))])}
    <h2 class="pr-h2">5. Premiers secours et premiers soins</h2>${kv([tr('Donnés',s.donnes?'Oui':'Non'),tr('Par',esc(s.par||'')),tr('Soins donnés',esc(s.detail||''))])}
    <h2 class="pr-h2">6. Mesures et suivi</h2>${kv([tr('Mesures immédiates',esc(x.mesures||'')),tr('Causes',esc(sv.causes||'')),tr('Mesures correctives',(sv.correctifs||[]).map(c=>esc(c.texte+(c.resp?' · '+c.resp:'')+(c.echeance?' · avant le '+sstD(c.echeance):'')+(c.fait?' · faite le '+sstD(c.fait):''))).join('<br>')),
      tr('Retour',esc(sstLbl(SST_RETOUR,sv.retour)+(sv.retourLe?' · '+longDate(parse(sv.retourLe)):''))),tr('Jours perdus',esc(String(sv.jours||0))),tr('Statut',esc((SST_ST[x.statut]||SST_ST.ouvert)[1]))])}
    <div class="pr-sign"><span>Personne touchée : ______________________________</span><span>Déclarant (${esc(x.par||'')}) : ______________________________</span></div>
    <div class="pr-sign"><span>Direction : ______________________________</span><span>Date : ______________________</span></div>${prFoot()}</section>`;
}
async function sstEvPrint(id){
  const x=sstEvById(id);if(!x||!sstEvVis(x)) return;
  await printDoc('Déclaration d’un événement · '+sstNom(x),`<style>${SST_PR_CSS}</style>`+sstEvPrintHTML(x),false,'declaration-evenement-'+prSlug(sstNom(x))+'-'+x.date);
}
async function sstRegPrint(){
  const L=sstEvs().slice().reverse();
  const rows=L.map((x,i)=>{const s=x.soins||{};return `<tr><td>${i+1}</td><td>${esc(sstD(x.date))}${x.heure?'<br>'+esc(x.heure):''}</td><td>${esc(sstNom(x))}<br><small>${esc(x.personne&&x.personne.t==='personnel'?'Personnel':gName(x.groupe))}</small></td><td>${esc(SST_TYPE_C[x.type]||'Incident')}</td><td>${esc(sstLieu(x))}</td>
    <td>${esc([x.corps,x.nature].filter(Boolean).join(' · ')||'—')}</td><td>${s.donnes?esc((s.detail||'Oui')+(s.par?' · '+s.par:'')):'—'}</td><td>${esc(sstLbl(SST_CONSULT,x.consult)||'Aucune')}</td><td>${sstJours(x)}</td><td>${esc((SST_ST[x.statut]||SST_ST.ouvert)[1])}</td></tr>`;}).join('');
  const body=`<section class="pr-page">${prHead('Registre des accidents, incidents et premiers soins',pl(L.length,'événement','événements')+' · au '+esc(longDate(new Date())))}
    <p class="sst-pn">Registre interne tenu par l’école pour la formation. Il ne remplace pas les formulaires de la CNESST. Renseignements confidentiels : à conserver sous clé.</p>
    ${L.length?`<table class="pr-t sst-reg"><thead><tr><th>N°</th><th>Date</th><th>Personne</th><th>Type</th><th>Lieu</th><th>Blessure</th><th>Premiers soins (par)</th><th>Consultation</th><th>Jours perdus</th><th>Statut</th></tr></thead><tbody>${rows}</tbody></table>`:'<p>Aucun événement inscrit.</p>'}${prFoot()}</section>`;
  await printDoc('Registre des accidents, incidents et premiers soins',`<style>${SST_PR_CSS}</style>`+body,true,'registre-sante-securite');
}
function sstExPrintHTML(t,id){
  const o=t==='personnel'?byId(S.data.enseignants,id):byId(S.data.eleves,id)||(t==='eleve'&&typeof foMe==='function'&&foMe()&&foMe().id===id?foMe():null);if(!o) return '';
  const L=sstExOf(t,id).slice().reverse(), s=sstSum(L);
  return `<section class="pr-page">${prHead('Dossier d’exposition aux fumées',esc(o.nom)+' · '+esc(t==='personnel'?'Personnel':gName(o.groupe)))}
    <p class="pr-sum"><b>${pl(s.n,'exposition','expositions')}</b> · ${esc(sstDur(s.min))} · ${pl(s.manq,'décontamination manquée','décontaminations manquées')} · ${pl(s.apria,'exposition sans APRIA','expositions sans APRIA')}</p>
    ${L.length?`<table class="pr-t sst-reg"><thead><tr><th>Date</th><th>Exercice</th><th>Séance</th><th>Durée</th><th>Rôle</th><th>APRIA</th><th>Décontamination</th><th>Douche dans l’heure</th><th>Habit</th><th>Remarques</th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(sstD(x.date))}</td><td>${esc(sstLbl(SST_EXT,x.type))}</td><td>${esc(sstSeTxt(x.seance))}</td><td>${esc(sstDur(x.duree))}</td><td>${esc(sstLbl(SST_ROLES,x.role))}</td><td>${x.apria===false?'Non':'Oui'}</td><td>${esc(sstLbl(SST_ON,x.decon))}</td><td>${esc(sstLbl(SST_ON,x.douche))}</td><td>${esc(sstLbl(SST_HABIT,x.habit))}</td><td>${esc(x.remarques||'')}</td></tr>`).join('')}</tbody></table>`:'<p>Aucune exposition inscrite.</p>'}
    <p class="sst-why">${esc(SST_POURQUOI)} Gardez une copie de ce dossier.</p>${prFoot()}</section>`;
}
async function sstExPrint(t,id){
  const h=sstExPrintHTML(t,id);if(!h) return;
  const o=t==='personnel'?byId(S.data.enseignants,id):byId(S.data.eleves,id)||foMe()||{};
  await printDoc('Dossier d’exposition · '+(o.nom||''),`<style>${SST_PR_CSS}</style>`+h,true,'dossier-exposition-'+prSlug(o.nom||'personne'));
}
async function sstExCSV(t,id){
  const o=(t==='personnel'?byId(S.data.enseignants,id):byId(S.data.eleves,id))||{}, L=sstExOf(t,id).slice().reverse();
  await saveFile(`dossier-exposition-${prSlug(o.nom||'personne')}-${todayISO()}.csv`,new Blob([csvText([['Date','Exercice','Séance','Minutes','Rôle','APRIA','Décontamination','Douche dans l’heure','Habit','Remarques','Inscrit par']].concat(L.map(x=>[x.date,sstLbl(SST_EXT,x.type),sstSeTxt(x.seance),+x.duree||0,sstLbl(SST_ROLES,x.role),x.apria===false?'non':'oui',x.decon||'à noter',x.douche||'à noter',sstLbl(SST_HABIT,x.habit),x.remarques||'',x.par||''])))],{type:'text/csv'}));
}

/* ---------- La cloche et « À faire » ---------- */
function sstNotifs(){
  if(S.data.sstEv==null||S.data.sstExpo==null||!nfOn('sst')) return [];
  const t=todayISO(), day=t, E=sstEvs();
  if(S.role==='admin'){
    const sig=E.filter(x=>x.statut==='signale').length, late=E.filter(x=>sstLate(x,t).length).length, nt=sstNoter().length;
    if(!sig&&!late&&!nt) return [];
    return [{id:`sst:${sig}:${late}:${nt}:${day}`,t:day+'T07:00',tone:late||sig?'warn':'info',title:'Santé et sécurité',
      text:[sig?pl(sig,'signalement d’élève à compléter','signalements d’élèves à compléter'):'',late?pl(late,'événement avec une mesure corrective en retard','événements avec une mesure corrective en retard'):'',nt?pl(nt,'exposition sans décontamination notée','expositions sans décontamination notée'):''].filter(Boolean).join(' · ')+'.',go:{k:'fo',tab:'sst'}}];
  }
  if(S.role==='teacher'){
    const sig=E.filter(x=>x.statut==='signale').length, nt=sstNoter().filter(x=>x.uid&&x.uid===sstUid()).length;
    if(!sig&&!nt) return [];
    return [{id:`sstt:${sig}:${nt}:${day}`,t:day+'T07:00',tone:'warn',title:'Santé et sécurité',text:[sig?pl(sig,'signalement d’élève à compléter','signalements d’élèves à compléter'):'',nt?pl(nt,'exposition sans décontamination notée','expositions sans décontamination notée'):''].filter(Boolean).join(' · ')+'.',go:{k:'fo',tab:'sst'}}];
  }
  return [];
}
const sstAlerts=()=>{if(S.data.sstEv==null) return 0;const t=todayISO(), E=sstEvs();return E.filter(x=>x.statut==='signale'||sstLate(x,t).length).length+(S.role==='admin'?sstNoter().length:0);};
if(typeof NF_OPT!=='undefined') NF_OPT.push(['sst','Administration','Santé et sécurité : signalements d’élèves, mesures correctives en retard, décontaminations à noter']);
/* la fiche de l’élève : un intercalaire de plus, avant Documents */
if(typeof DOS_TABS!=='undefined'&&!DOS_TABS.some(t=>t[0]==='sst')){const i=DOS_TABS.findIndex(t=>t[0]==='documents');DOS_TABS.splice(i<0?DOS_TABS.length:i,0,['sst','Santé et sécurité']);}

/* ---------- Données : l’administration lit tout ; l’enseignant, ses déclarations, ce qui le touche, les signalements
   d’élèves, et toutes les expositions ; l’élève, ce qui le concerne ---------- */
let sstUnsub=[];
function sstMine(){
  if(!DB||S.archive) return;
  const a=locked()?myAcct():null, uid=sstUid();
  const who=a?(a.role==='teacher'&&a.ref?'t:'+a.ref:a.role==='student'&&(a.ref||S.student)?'e:'+(a.ref||S.student):'-'):(S.canAdmin!==false||S.canWrite!==false||window.__DEMO_LOCAL)?'*':'-';
  if(S._sstFor===who) return;
  sstUnsub.forEach(u=>{try{u();}catch(e){}});sstUnsub=[];S._sstFor=who;LIVE().sstEv=null;LIVE().sstExpo=null;
  if(who==='-'){LIVE().sstEv=[];LIVE().sstExpo=[];return;}
  const ref=who.slice(2), E=col('sst-evenements'), X=col('sst-expositions');
  const evQ=who==='*'?[E]:who[0]==='e'?[E.where('eleve','==',ref)]:[E.where('statut','==','signale'),E.where('ens','==',ref)].concat(uid?[E.where('auteur','==',uid)]:[]);
  const parts=new Array(evQ.length).fill(null);
  const sub=(q,cb)=>{try{sstUnsub.push(q.onSnapshot(x=>{if(S._sstFor!==who)return;cb(x.docs.map(d=>Object.assign({},d.data(),{id:d.id})));schedule();},()=>{if(S._sstFor===who){cb([]);schedule();}}));}catch(e){cb([]);}};
  evQ.forEach((q,i)=>sub(q,docs=>{parts[i]=docs;if(parts.every(p=>p)){const m=new Map();for(const p of parts)for(const d of p)m.set(d.id,d);LIVE().sstEv=[...m.values()];}}));
  sub(who[0]==='e'?X.where('eleve','==',ref):X,docs=>{LIVE().sstExpo=docs;});
}

/* ---------- L’espace élève : ses expositions, ce qui le concerne (lecture seule), signaler un incident ---------- */
const SST_CSS=`
.x-sst .tot{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 0;font-size:.9375rem}
.x-sst .tot b{font-size:1.125rem}
.x-sst .corps{display:flex;flex-wrap:wrap;gap:8px;padding-top:10px}
.x-sst h3{font-size:.9375rem;margin:14px 0 0}
.x-sst-ev{padding:10px 0;border-top:1px solid var(--line-2)}
.x-sst-ev:first-of-type{border-top:0}
.x-sst-ev dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0 0;font-size:.9375rem}
.x-sst-ev dt{color:var(--muted)}.x-sst-ev dd{margin:0}`;
function sstEEDonnees(sid){
  const ev=sstEvAll().filter(x=>x.eleve===sid).sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(x=>({id:x.id,type:x.type||'incident',date:x.date||'',heure:x.heure||'',lieu:sstLieu(x),st:x.statut||'ouvert',desc:x.description||'',corps:x.corps||'',nature:x.nature||'',grav:x.gravite||'',
    soins:(x.soins||{}).donnes?[(x.soins||{}).detail,(x.soins||{}).par?'par '+(x.soins||{}).par:''].filter(Boolean).join(' ')||'oui':'',retour:sstLbl(SST_RETOUR,(x.suivi||{}).retour),jours:sstJours(x)}));
  const ex=sstExOf('eleve',sid).map(x=>({date:x.date,type:x.type,se:sstSeTxt(x.seance),min:+x.duree||0,role:x.role||'',apria:x.apria!==false,decon:x.decon||'',douche:x.douche||''}));
  return {ev,ex};
}
const sstEE=X=>(X.D().ext||{}).sst||{ev:[],ex:[]};
function sstEEFormation(X){
  const D=sstEE(X), esc_=X.esc, s={n:D.ex.length,min:D.ex.reduce((n,x)=>n+x.min,0),manq:D.ex.filter(x=>x.decon==='non').length};
  const last=D.ex.slice(0,4);
  return `<section class="carte x-sst" id="ee-sst"><div class="ent"><h2>Santé et sécurité</h2><small>${pl(s.n,'exposition','expositions')}</small></div>
    <p class="tot"><span><b>${s.n}</b> ${s.n>1?'expositions aux fumées':'exposition aux fumées'}</span><span><b>${esc_(sstDur(s.min))}</b> en tout</span><span${s.manq?' class="rouge"':''}><b>${s.manq}</b> ${s.manq>1?'décontaminations manquées':'décontamination manquée'}</span></p>
    ${last.length?`<ul class="liste mt8">${last.map(x=>`<li><div class="ligne"><span class="code neutre">${esc_(sstDur(x.min).replace(' min',''))}</span><span><span class="t">${esc_(sstLbl(SST_EXT,x.type))} · ${esc_(sstLbl(SST_ROLES,x.role))}</span><span class="s">${esc_(X.cap(X.jourLong(x.date)))}${x.se?' · '+esc_(x.se):''}${x.apria?'':' · sans APRIA'}</span></span>${x.decon==='oui'?'<span class="puce ok">Décon. faite</span>':x.decon==='non'?'<span class="puce bad">Décon. manquée</span>':'<span class="puce warn">À noter</span>'}</div></li>`).join('')}</ul>`:'<p class="vide">Aucune exposition aux fumées inscrite.</p>'}
    ${D.ev.length?`<h3>Accidents et incidents</h3><ul class="liste mt8">${D.ev.map(x=>`<li><button type="button" class="ligne" data-x="sst-ev" data-xv="${esc_(x.id)}"><span class="code neutre">${X.ic('doc')}</span><span><span class="t">${esc_(SST_TYPE_C[x.type]||'Incident')}</span><span class="s">${esc_(X.cap(X.jourLong(x.date)))} · ${esc_(x.lieu)}</span></span><span class="puce ${(SST_ST[x.st]||SST_ST.ouvert)[0]}">${(SST_ST[x.st]||SST_ST.ouvert)[1]}</span></button></li>`).join('')}</ul>`:''}
    <div class="corps"><button type="button" class="btn primaire" id="ee-sst-sig" data-x="sst-sig">${X.ic('stylo')}Signaler un incident</button>${s.n?`<button type="button" class="btn" id="ee-sst-print" data-x="sst-print">${X.ic('imprimer')}Mon dossier d’exposition</button>`:''}</div>
    <p class="aide">${esc_(SST_POURQUOI)}</p></section>`;
}
function sstEEDetail(X,id){
  const x=sstEE(X).ev.find(z=>z.id===id), esc_=X.esc;if(!x) return;
  const dd=(k,v)=>v?`<dt>${esc_(k)}</dt><dd>${esc_(v)}</dd>`:'';
  X.ouvrirFeuille(X.haut(esc_(SST_TYPE_C[x.type]||'Incident'),esc_(X.cap(X.jourLong(x.date))+(x.heure?' à '+x.heure:'')))+`<div class="x-sst-ev" id="ee-sst-det"><dl>${dd('Lieu',x.lieu)}${dd('Ce qui s’est passé',x.desc)}${dd('Partie du corps',x.corps)}${dd('Nature',x.nature)}${dd('Gravité',(SST_GRAV[x.grav]||['',''])[1])}${dd('Premiers soins',x.soins)}${x.st!=='signale'?dd('Retour',x.retour):''}${x.jours?dd('Jours perdus',String(x.jours)):''}${dd('Suivi',(SST_ST[x.st]||SST_ST.ouvert)[1])}</dl></div>
    <p class="aide">Ces renseignements sont confidentiels : seuls vous, l’administration et la personne qui a fait la déclaration les voyez.</p><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`,null);
}
let sstEEf={err:'',ok:false};
function sstEEForm(X,cible){
  const esc_=X.esc, t=X.AUJ();
  if(sstEEf.ok){X.ouvrirFeuille(X.haut('Signalement envoyé','')+`<p class="confirm" id="sst-envoye" tabindex="-1">${X.ic('ok')}Votre signalement est envoyé à l’école.</p><p class="aide">Un membre du personnel le complétera avec vous. Si vous êtes blessé, avisez tout de suite votre instructeur.</p><div class="actions"><button type="button" class="btn" data-fermer>Fermer</button></div>`,'#sst-envoye');return;}
  X.ouvrirFeuille(X.haut('Signaler un incident','Pendant un cours ou un exercice')+`<form class="x-form" id="f-sst" novalidate>
    <div><label class="lbl-champ" for="sst-et">C’est</label><select id="sst-et" class="sel x-in">${Object.entries(SST_TYPE).map(([k,v])=>`<option value="${k}">${esc_(v[1])}</option>`).join('')}</select></div>
    <div class="x-dates"><label for="sst-ed">Date<input type="date" class="x-in" id="sst-ed" max="${esc_(t)}" value="${esc_(t)}"></label><label for="sst-eh">Heure<input type="time" class="x-in" id="sst-eh"></label></div>
    <div><label class="lbl-champ" for="sst-el">Lieu</label><select id="sst-el" class="sel x-in">${sstOpts(SST_LIEUX,lsPremier(SST_LIEUX,'terrain'))}</select></div>
    <div><label class="lbl-champ" for="sst-ec">Partie du corps touchée <small class="x-compte">(s’il y a lieu)</small></label><select id="sst-ec" class="sel x-in">${sstOptsS(SST_CORPS,'','Aucune')}</select></div>
    <div><label class="lbl-champ" for="sst-ex">Ce qui s’est passé</label><textarea id="sst-ex" class="x-zone" maxlength="2000" rows="4"></textarea></div>
    ${sstEEf.err?`<p class="erreur" id="sst-eerr" role="alert">${esc_(sstEEf.err)}</p>`:''}
    <div class="actions"><button type="submit" class="btn primaire" id="sst-eenv">Envoyer</button><button type="button" class="btn" data-fermer>Annuler</button></div></form>`,cible||'#sst-et');
  const f=X.$('#f-sst');f.addEventListener('submit',e=>{e.preventDefault();sstEEEnvoyer(X);});
}
async function sstEEEnvoyer(X){
  const R=X.$('#f-sst');if(!R) return;
  const g=s=>(R.querySelector(s)||{}).value||'', desc=String(g('#sst-ex')).trim().slice(0,2000), date=g('#sst-ed'), type=SST_TYPE[g('#sst-et')]?g('#sst-et'):'incident';
  const err=!date?'Choisissez la date.':!desc?'Décrivez ce qui s’est passé en quelques mots.':'';
  if(err){const keep={t:type,d:date,h:g('#sst-eh'),l:g('#sst-el'),c:g('#sst-ec'),x:desc};sstEEf.err=err;sstEEForm(X,'#sst-eerr');const R2=X.$('#f-sst');if(R2){R2.querySelector('#sst-et').value=keep.t;R2.querySelector('#sst-ed').value=keep.d;R2.querySelector('#sst-eh').value=keep.h;R2.querySelector('#sst-el').value=keep.l;R2.querySelector('#sst-ec').value=keep.c;R2.querySelector('#sst-ex').value=keep.x;}return;}
  if(!X.peutAgir()){X.pasIci();return;}
  if(S.busy) return;
  const D=X.D(), me=foMe()||{}, now=new Date().toISOString();
  const doc={type,date,heure:g('#sst-eh'),lieu:g('#sst-el')||'autre',lieuPrec:'',description:desc,corps:g('#sst-ec'),seance:null,personne:{t:'eleve',id:D.eleve.id,nom:D.eleve.nom||''},eleve:D.eleve.id,groupe:me.groupe||S.group||'',statut:'signale',signalePar:sstUid(),cree:now,maj:now};
  S.busy=true;
  const ok=await write(()=>col('sst-evenements').doc(foId('sst')).set(doc),'Signalement envoyé à l’école');
  S.busy=false;
  if(ok){logEv('formation','a signalé un événement (santé et sécurité)');sstEEf={err:'',ok:true};sstEEForm(X);}
}
EE_EXT.push({k:'sst',css:SST_CSS,donnees:sstEEDonnees,formation:sstEEFormation,reset(){sstEEf={err:'',ok:false};},
  clic(X,d){
    if(d.x==='sst-sig'){sstEEf={err:'',ok:false};sstEEForm(X);return true;}
    if(d.x==='sst-ev'){sstEEDetail(X,d.xv);return true;}
    if(d.x==='sst-print'){const id=X.D().eleve.id;sstExPrint('eleve',id);return true;}
    return false;
  }});

/* ---------- Événements ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-act^="sst-"]');if(!b||b.disabled) return;
  const d=S.dr, a=b.dataset.act;
  switch(a){
    case 'sst-v':S.pg.sstv=b.dataset.v;render();break;
    case 'sst-new':openDrawer({kind:'fo',mode:'sst',m:'ev',id:'',edit:true});break;
    case 'sst-open':openDrawer({kind:'fo',mode:'sst',m:'ev',id:b.dataset.id});break;
    case 'sst-edit':if(d){d.edit=true;renderDrawer();}break;
    case 'sst-edit-no':if(d){d.edit=false;renderDrawer();}break;
    case 'sst-suivi':if(d){d.suivi=true;d.cor=null;d.st='';d.ret='';renderDrawer();}break;
    case 'sst-suivi-no':if(d){d.suivi=false;d.cor=null;d.st='';d.ret='';renderDrawer();}break;
    case 'sst-c-add':if(d){sstCorGrab(d);d.cor.push({id:foId('c'),texte:'',resp:'',echeance:'',fait:''});renderDrawer();const i=document.getElementById('sst-c-'+(d.cor.length-1)+'-t');if(i)i.focus();}break;
    case 'sst-c-del':if(d){sstCorGrab(d);d.cor.splice(+b.dataset.i,1);renderDrawer();}break;
    case 'sst-ask':if(d){d.ask=true;renderDrawer();}break;
    case 'sst-ask-no':if(d){d.ask=false;renderDrawer();}break;
    case 'sst-del-yes':await sstEvDel();break;
    case 'sst-fiche':await sstEvPrint(b.dataset.id);break;
    case 'sst-reg':await sstRegPrint();break;
    case 'sst-grp':openDrawer({kind:'fo',mode:'sst',m:'grp'});break;
    case 'sst-x-new':openDrawer({kind:'fo',mode:'sst',m:'x',id:'',p:b.dataset.p||'',back:d&&d.m==='pers'?{kind:'fo',mode:'sst',m:'pers',t:d.t,pid:d.pid}:null});break;
    case 'sst-x-open':openDrawer({kind:'fo',mode:'sst',m:'x',id:b.dataset.id,back:d&&d.m==='pers'?{kind:'fo',mode:'sst',m:'pers',t:d.t,pid:d.pid}:null});break;
    case 'sst-back':if(d&&d.back)openDrawer(Object.assign({},d.back));break;
    case 'sst-x-del':await sstExDel(b.dataset.id);break;
    case 'sst-pers':openDrawer({kind:'fo',mode:'sst',m:'pers',t:b.dataset.t||'eleve',pid:b.dataset.id});break;
    case 'sst-x-print':await sstExPrint(b.dataset.t||'eleve',b.dataset.id);break;
    case 'sst-x-csv':await sstExCSV(b.dataset.t||'eleve',b.dataset.id);break;
    case 'sst-dc':await sstDecon(b.dataset.id,b.dataset.v);break;
  }
});
document.addEventListener('submit',e=>{
  const f=e.target.dataset&&e.target.dataset.form;if(!f||!/^sst-/.test(f)) return;
  e.preventDefault();if(S.busy) return;
  if(f==='sst-ev') sstEvSave();else if(f==='sst-suivi') sstSuiviSave();else if(f==='sst-x') sstExSave();else if(f==='sst-grp') sstGrpSave();
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.id&&!t.dataset) return;
  if(t.id==='sst-g'){S.pg.sstg=t.value;render();}
  /* la date change : les séances de ce jour-là */
  else if(t.id==='sst-date'||t.id==='sst-xd'||t.id==='sst-gd'){const s=document.getElementById(t.id==='sst-date'?'sst-se':t.id==='sst-xd'?'sst-xs':'sst-gs');if(s)s.innerHTML=sstSeOpts(t.value,'');}
  /* la séance choisie donne la classe (saisie en groupe) */
  else if(t.id==='sst-gs'){const o=t.selectedOptions&&t.selectedOptions[0], g=o&&o.dataset.g, c=document.getElementById('sst-gc');if(g&&c&&c.value!==g){c.value=g;const z=document.getElementById('sst-gz');if(z)z.innerHTML=sstGrpList(g);}}
  else if(t.id==='sst-gc'){const z=document.getElementById('sst-gz');if(z)z.innerHTML=sstGrpList(t.value);}
  else if(t.id==='sst-gall'){document.querySelectorAll('#drawer [data-sstg]').forEach(i=>{i.checked=t.checked;});}
  /* la séance choisie d’un événement : son lieu probable reste à préciser ; rien d’autre à remplir */
});
