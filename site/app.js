/* PompierNote : code du site, généré par outils/construire.js à partir de src/js/ (ne pas modifier ici) */
'use strict';

/* ---------- Outils ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Sigles du métier : <abbr title> donne leur sens (lecteur d’écran, bulle au survol). Pour du texte déjà sûr (libellés du site), jamais dans un attribut. */
const ABBR={ENPQ:'École nationale des pompiers du Québec',EPI:'Équipement de protection individuelle',ARI:'Appareil respiratoire isolant',DEP:'Diplôme d’études professionnelles'};
const abbrs=s=>String(s??'').replace(/(^|[^\wÀ-ÿ])(ENPQ|EPI|ARI|DEP)(?![\wÀ-ÿ])/g,(m,p,k)=>p+'<abbr title="'+ABBR[k]+'">'+k+'</abbr>');
/* Un numéro de téléphone (450 555-1234) ne se coupe pas en fin de ligne : espace et trait d’union insécables */
const telNb=s=>String(s??'').replace(/(\d{3})[ .](\d{3})-(\d{4})/g,'$1 $2‑$3');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d);};
const addDays=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x;};
const monday=d=>addDays(d,-((d.getDay()+6)%7));
const toMin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?(+m[1])*60+(+m[2]):NaN;};
const fmtT=v=>{if(typeof v!=='number')v=toMin(v);if(isNaN(v))return '';const h=Math.floor(v/60),m=v%60;return m?`${h} h ${pad(m)}`:`${h} h`;};
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'];
const WD=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const fMonth=new Intl.DateTimeFormat('fr-CA',{month:'long'});
const fMonthS=new Intl.DateTimeFormat('fr-CA',{month:'short'});
const dn=d=>d.getDate()===1?'1er':String(d.getDate());
const dayLabel=d=>`${WD[d.getDay()]} ${dn(d)} ${fMonth.format(d)}`;
const shortDate=d=>`${dn(d)} ${fMonthS.format(d)}`;
const longDate=d=>`${dn(d)} ${fMonth.format(d)} ${d.getFullYear()}`;
const pl=(n,s,p)=>`${n} ${n>1?p:s}`;
/* « de » devant un nom : « d’Alexandre », « d’Hélène », « de Marie » */
const deNom=n=>(/^[aeiouyhàâäéèêëîïôöùûüœæ]/i.test(String(n||'').trim())?'d’':'de ')+String(n||'').trim();
/* L’accord selon le genre s’il est connu (e.genre : 'f' ou 'h'), sinon les deux : « Prêt(e) » */
const accord=(e,h,f,x)=>{const g=String((e&&e.genre)||'').toLowerCase();return g==='f'?f:g==='h'||g==='m'?h:(x||h+'(e)');};
const pct=(a,b)=>b?Math.round(a/b*100):null;
const collator=new Intl.Collator('fr-CA',{sensitivity:'base',numeric:true});
const sortByName=a=>[...a].sort((x,y)=>collator.compare(x.nom||'',y.nom||''));
/* Les élèves se rangent par numéro dans leur classe (puis par nom) */
const numOfEl=e=>e&&e.numero!=null&&e.numero!==''&&!isNaN(+e.numero)?+e.numero:1e9;
const sortEls=a=>[...a].sort((x,y)=>numOfEl(x)-numOfEl(y)||collator.compare(x.nom||'',y.nom||''));
const genId=p=>`${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`;
const slotId=()=>'s'+Math.random().toString(36).slice(2,7);
const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const LBL={P:'Présent',A:'Absent',R:'Retard',M:'Motivé'};
const LBLS={P:['présent','présents'],A:['absent','absents'],R:['retard','retards'],M:['motivé','motivés']};
const CHIP={P:'ok',A:'bad',R:'warn',M:'info'};
const SLBL={P:'Présent',A:'Absent',C:'Congé',F:'Formation'};
const SCHIP={P:'ok',A:'bad',C:'warn',F:'info'};
const FONCTIONS=['Enseignant','Instructeur','Direction','Secrétariat','Professionnel','Soutien'];
const STATUTS={Actif:'ok','En congé':'warn','Suppléant':'info',Inactif:'off'};
/* « Remplacement » était l’ancien nom du statut « Suppléant » */
const statOf=p=>p&&p.statut==='Remplacement'?'Suppléant':(p&&p.statut)||'Actif';
const onLeave=p=>statOf(p)==='En congé';
const ROLE_LBL={admin:'Administrateur',teacher:'Enseignant',student:'Élève',service:'Service incendie'};
const IC={
  cam:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
  pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  year:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  teach:'<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M14 10h4M14 14h4M5 16.5c.6-1.3 1.7-2 3-2s2.4.7 3 2"/>',
  clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  exam:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 14h6M9 18h4"/>',
  gear:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  spark:'<path d="M11 3l2 5.5L18.5 10.5 13 12.5 11 18l-2-5.5L3.5 10.5 9 8.5z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  layers:'<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  calok:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  broom:'<path d="m16 22-1-4"/><path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1"/><path d="M5 14h14l1.97 6.77A1 1 0 0 1 20 22H4a1 1 0 0 1-.97-1.23z"/><path d="m8 22 1-4"/>',
  key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  move:'<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  left:'<path d="m15 18-6-6 6-6"/>',
  right:'<path d="m9 18 6-6-6-6"/>',
  down:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  up:'<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
  print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  vlist:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>',
  vgrid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  vdense:'<path d="M3 5h18M3 9.67h18M3 14.33h18M3 19h18"/>',
  mega:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  pin:'<path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6z"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  helmet:'<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 6V3M9 17V9.5M15 17V9.5"/>',
  tank:'<rect x="7" y="6" width="10" height="16" rx="5"/><path d="M10 6V3h4v3M12 3h3"/>',
  tool:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
  wallet:'<path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6"/><path d="M17 14h.01"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-1-1.5-1.6-2.8-1.6-1.6 0-2.8.9-2.8 2.1 0 1.3 1.1 1.8 2.8 2.2 1.7.4 2.8 1 2.8 2.3 0 1.2-1.2 2.2-2.8 2.2-1.4 0-2.5-.7-2.9-1.7M12 6v1.6M12 16.4V18"/>'
};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

/* Montants en cents (stock, compta, formation, services) */
const _fmtM=new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD'});
const fmtM=c=>_fmtM.format((+c||0)/100);
const money=v=>{const s=String(v==null?'':v).replace(/[\s  $]/g,'').replace(',','.');if(!/^\d+(\.\d{0,2})?$/.test(s))return null;return Math.round(parseFloat(s)*100);};
const moneyIn=c=>c==null||c===''?'':((+c)/100).toFixed(2).replace('.',',');
const sumC=a=>a.reduce((n,x)=>n+(+x||0),0);
/* Le total d’une facture : la clôture de l’année s’en sert aussi quand la Compta n’est pas ajoutée */
function cpFTot(f){const ht=sumC((f.lignes||[]).map(l=>Math.round((+l.q||0)*(+l.p||0)))), tps=f.tx?Math.round(ht*f.tx.tps/100):0, tvq=f.tx?Math.round(ht*f.tx.tvq/100):0;return {ht,tps,tvq,ttc:ht+tps+tvq};}
const kpiBox=(id,l,v,cls,sub)=>`<div class="kpi" id="${id}"><span>${l}</span><b class="${cls||''}">${v}</b>${sub?`<small>${sub}</small>`:''}</div>`;
const addMonths=(d,m)=>{if(!d||!m)return '';const x=parse(d);x.setMonth(x.getMonth()+(+m));return iso(x);};
/* Bibliothèques et fichiers chargés à la demande */
const QR_GEN='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', QR_READ='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
const _scripts={};
function loadScript(url){return _scripts[url]||(_scripts[url]=new Promise((res,rej)=>{const x=document.createElement('script');x.src=url;x.onload=res;x.onerror=()=>{delete _scripts[url];rej(new Error('script'));};document.head.appendChild(x);}));}
/* ---------- État ---------- */
const PREF='calendrier-cours-prefs';
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(PREF)||'{}')||{};}catch(e){prefs={};}
const S={
  role:['admin','teacher','student','service'].includes(prefs.role)?prefs.role:'admin',
  teacher:prefs.teacher||'', group:prefs.group||'', student:prefs.student||'', filtre:prefs.filtre||'', fmode:prefs.fmode==='e'?'e':'g', compact:prefs.compact===true, view:prefs.view==='jour'?'jour':'semaine', dayDate:'', sideMini:prefs.sideMini===true||(prefs.sideMini===undefined&&typeof window!=='undefined'&&window.innerWidth<=900), demoHidden:prefs.demoHidden===true, nvSeen:typeof prefs.nvSeen==='string'?prefs.nvSeen:'', nfSeen:Array.isArray(prefs.nfSeen)?prefs.nfSeen.slice(-400):[],
  views:prefs.views&&typeof prefs.views==='object'?prefs.views:{}, saved:prefs.saved&&typeof prefs.saved==='object'?prefs.saved:{},
  annVu:Array.isArray(prefs.annVu)?prefs.annVu.slice(-150):[], annAll:false,
  page:'accueil', pg:{},
  week:(()=>{const d=new Date(),j=d.getDay();return monday(j===6?addDays(d,2):j===0?addDays(d,1):d);})(), day:0,
  conn:'loading', canAdmin:null, canWrite:null,
  me:{id:null,name:'',avatarUrl:''}, isOwner:false, myAcct:null, peers:[],
  loaded:{}, busy:false, confirmClear:false, termKey:'', termLoaded:false,
  data:{comptes:[],demandes:[],config:null,cours:[],enseignants:[],dossiers:{},groupes:[],eleves:[],examens:[],presences:{},presTerm:{},presOne:{},staffPres:{},absProfs:{},candidatures:[],remplacements:[],dispos:{},resultats:{},mesRes:{},mesPct:{},journal:[],archives:[],stock:[],stockMvt:[],stockModeles:[],stockFourn:[],stockCmd:[],stockRep:[],stockCpt:[],grilles:[],evals:[],certs:{},enpq:{},questions:[],blancs:[],tentatives:[],rapports:[],qrScans:[],compta:[],factures:[],paie:[],cptCfg:null},
  dr:null, vt:false,
  offline:typeof navigator!=='undefined'&&navigator.onLine===false
};
let DB=null, unsubPres=null, unsubTerm=null, unsubMR=null, uidSeq=0;
function savePrefs(){try{localStorage.setItem(PREF,JSON.stringify({role:S.role,teacher:S.teacher,group:S.group,student:S.student,filtre:S.filtre,fmode:S.fmode,compact:S.compact,view:S.view,sideMini:S.sideMini,demoHidden:S.demoHidden,nvSeen:S.nvSeen,nfSeen:S.nfSeen,views:S.views,saved:S.saved,annVu:S.annVu}));}catch(e){}}

const byId=(arr,id)=>arr.find(x=>x.id===id);
const cfg=()=>Object.assign({nom:'',annee:'',debut:'',fin:'',conges:[],etapes:[],competences:[]},S.data.config||{});
const comps=()=>(cfg().competences||[]).slice().sort((a,b)=>(+a.code)-(+b.code));
const staff=()=>sortByName(S.data.enseignants);
const isTeacher=p=>!p.fonction||p.fonction==='Enseignant'||p.fonction==='Instructeur';
const teachers=()=>staff().filter(p=>isTeacher(p)&&p.statut!=='Inactif');
const groups=()=>sortByName(S.data.groupes);
const studentsOf=gid=>sortEls(S.data.eleves.filter(e=>e.groupe===gid));
const sortElsByClass=a=>[...a].sort((x,y)=>collator.compare(gName(x.groupe),gName(y.groupe))||numOfEl(x)-numOfEl(y)||collator.compare(x.nom||'',y.nom||''));
/* Enseignant principal : assigné à une classe ; les autres profs donnent seulement des cours */
const principalOf=gid=>{const g=byId(S.data.groupes,gid);return g&&g.principal&&byId(S.data.enseignants,g.principal)?g.principal:'';};
const principalClasses=tid=>groups().filter(g=>g.principal===tid);
const tName=id=>(byId(S.data.enseignants,id)||{}).nom||'Enseignant à assigner';
const gName=id=>(byId(S.data.groupes,id)||{}).nom||'Sans classe';
const shortName=n=>{const p=String(n||'').trim().split(/\s+/);return p.length>1?`${p[0][0]}. ${p.slice(1).join(' ')}`:(n||'');};
const todayISO=()=>iso(new Date());
/* La semaine « courante » : samedi et dimanche, c’est celle qui commence lundi */
const baseMonday=()=>{const d=new Date(),j=d.getDay();return monday(j===6?addDays(d,2):j===0?addDays(d,1):d);};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes();};
const isCurWeek=()=>iso(S.week)===iso(baseMonday());
const defaultDay=()=>{if(!isCurWeek())return 0;const j=(new Date().getDay()+6)%7;return j>4?0:j;};
const allLoaded=()=>['config','cours','enseignants','groupes','eleves','examens'].every(k=>S.loaded[k]);
const tone=c=>`k${(+((c&&c.couleur)||0))%8}`;
const isAdmin=()=>S.role==='admin'&&S.canAdmin!==false;
function yearStart(){const c=cfg();if(c.debut)return c.debut;const d=new Date();return `${d.getMonth()>=7?d.getFullYear():d.getFullYear()-1}-08-01`;}
function lastSchoolDay(){const t=new Date();const j=t.getDay();return iso(j===0?addDays(t,-2):j===6?addDays(t,-1):t);}

function visibleRoles(){
  if(locked()) return [myAcct().role];
  const r=[];
  if(S.canAdmin!==false) r.push('admin');
  if(S.canAdmin===true||S.canWrite!==false) r.push('teacher');
  r.push('student');
  if(S.canAdmin!==false) r.push('service');
  return r;
}

/* ---------- Options : les parties du site qu’on ajoute ou non ----------
   Une option est un fichier à part, options/<nom>.js, construit par outils/construire.js à partir de src/options/<nom>/.
   Le fichier est là : l’option s’affiche. Pas de fichier : le site fonctionne sans elle, et ses données restent dans la base.
   On le met ou on l’enlève avec node outils/options.js <nom> on|off, ou depuis le hub (Projet › PompierNote).
   Le fichier voit tout le code du site et s’inscrit avec addOption(nom, { ... }). Le site, lui, ne passe que par opt(nom)
   et optAll() : rien ne manque quand le fichier n’est pas là.
   Ce qu’une option peut fournir (tout est facultatif, sauf page) :
     page(), sub                       sa page, qui porte son nom, et son menu à sections (voir SUBNAV)
     listen()                          ses données, une seule fois, quand la base est là
     mine()                            ce que l’enseignant ou l’élève lit de lui-même
     hidden(rôle)                      true : son entrée du menu est masquée pour ce rôle
     drawers, shapes, closeDrawer()    ses fenêtres { kind: fonction } et leurs formes (voir DR_SHAPES)
     click(act,b,e), submit(form,f), input(t), change(t)     ses événements ; rendent true s’ils les ont traités
     notifs(D,jour,qui), search(add,rôle,admin), actions(A), render()
     profileStudent(e), profileTeacher(id)     ses panneaux dans « Mon profil »
   et ce que les autres parties du site lui demandent : studentTab, resources (stock) ; entries, fee, addEntry… (compta). */
const OPTIONS=['stock','compta'];
const OPT_VER='394184c2d2';
const OPT={};
const opt=k=>OPT[k]||null;
const optAll=()=>OPTIONS.map(opt).filter(Boolean);
/* Les réglages qui n’ont de sens qu’avec une option */
const OPT_ROWS={stock:'stock',equipEl:'stock',compta:'compta',compteEl:'compta',paieEns:'compta'};
const optRow=k=>!OPT_ROWS[k]||!!OPT[OPT_ROWS[k]];
/* Les fichiers présents s’inscrivent ; un fichier absent ne change rien */
function optLoad(){return Promise.all(OPTIONS.filter(k=>!OPT[k]).map(k=>loadScript(`options/${k}.js?v=${OPT_VER}`).catch(()=>{})));}
function addOption(k,def){
  OPT[k]=def;
  if(def.sub) SUBNAV[k]=def.sub;
  if(def.shapes) Object.assign(DR_SHAPES,def.shapes);
}
/* Les styles d’une option arrivent avec son fichier, après ceux du site */
function optStyles(css){const x=document.createElement('style');x.textContent=css;document.head.appendChild(x);}
/* ---------- Calcul des cours et des examens ---------- */
function offDay(ds){
  const c=cfg();
  if((c.debut&&ds<c.debut)||(c.fin&&ds>c.fin)) return 'Hors année scolaire';
  for(const k of c.conges||[]){ if(k&&k.du&&ds>=k.du&&ds<=(k.au||k.du)) return k.nom||'Congé'; }
  return null;
}
const activeSlots=c=>(c.creneaux||[]).filter(s=>!s.au||s.au>=todayISO());
/* L’horaire d’un jour est gardé en mémoire tant que les séances, le calendrier scolaire et les affectations ne changent pas.
   Le tableau rendu est figé : qui veut le trier ou le filtrer en fait une copie. */
let _so={c:null,g:null,a:null,m:new Map()};
function sessionsOn(ds){
  const D=S.data;
  if(_so.c!==D.cours||_so.g!==D.config||_so.a!==D.candidatures) _so={c:D.cours,g:D.config,a:D.candidatures,m:new Map()};
  let r=_so.m.get(ds);
  if(!r){r=Object.freeze(sessionsOnRaw(ds));_so.m.set(ds,r);}
  return r;
}
function sessionsOnRaw(ds){
  const d=parse(ds), j=(d.getDay()+6)%7+1;
  if(j>5||offDay(ds)) return [];
  const out=[];
  for(const c of S.data.cours){
    const ann=c.annulees||[];
    if(!((c.du&&ds<c.du)||(c.au&&ds>c.au))) for(const sl of c.creneaux||[]){
      if(+sl.jour!==j||(sl.du&&ds<sl.du)||(sl.au&&ds>sl.au)) continue;
      const a=toMin(sl.debut), b=toMin(sl.fin);
      if(isNaN(a)||isNaN(b)||b<=a) continue;
      const tag=`${ds}@${sl.id}`, cancelled=ann.includes(tag);
      out.push({kind:'cours',key:`${c.id}_${sl.id}_${ds}`,c,sl,date:ds,start:a,end:b,grp:c.groupe,tch:tchOf(c,`${c.id}_${sl.id}_${ds}`),salle:String(sl.salle||c.salle||'').trim(),cancelled,movedX:cancelled?(c.extras||[]).find(x=>x.de===tag)||null:null});
    }
    for(const x of c.extras||[]){
      if(x.date!==ds) continue;
      const a=toMin(x.debut), b=toMin(x.fin);
      if(isNaN(a)||isNaN(b)||b<=a) continue;
      out.push({kind:'cours',key:`${c.id}_${x.id}_${ds}`,c,sl:{id:x.id,jour:j,debut:x.debut,fin:x.fin,salle:x.salle||''},extra:x,date:ds,start:a,end:b,grp:c.groupe,tch:tchOf(c,`${c.id}_${x.id}_${ds}`),salle:String(x.salle||c.salle||'').trim(),cancelled:ann.includes(`${ds}@${x.id}`)});
    }
  }
  return out.sort((x,y)=>x.start-y.start||x.end-y.end);
}
/* On parle d’avant-midi, d’après-midi ou de toute la journée, jamais d’heures. */
/* Le moment d’une séance : avant midi, après midi, ou les deux (au-delà de 13 h). Si l’administration a changé les heures
   (Paramètres), la frontière est à mi-chemin entre la fin de l’avant-midi et le début de l’après-midi. */
function moment(a,b){const cm=cfg().moments, m=cm?(toMin(PERIODES[0].fin)+toMin(PERIODES[1].debut))/2:12*60;if(a<m&&b>m+60)return 'Toute la journée';return a<m?'Avant-midi':'Après-midi';}
const momentOf=s=>moment(s.start,s.end);
const momentShort=s=>({'Avant-midi':'AM','Après-midi':'PM'})[momentOf(s)]||'Journée';
const momentIn=(a,b)=>({'Avant-midi':'en avant-midi','Après-midi':'en après-midi'})[moment(a,b)]||'toute la journée';
const codeOf=c=>c&&c.code?`<span class="cc-code">${esc(c.code)}</span> `:'';
function movedLabel(s){
  const x=s.movedX;if(!x)return '';
  if(x.date===s.date) return 'Déplacé '+momentIn(toMin(x.debut),toMin(x.fin));
  const d=parse(x.date);return `Déplacé au ${WD[d.getDay()].toLowerCase()} ${dn(d)}`;
}
function examItem(e){
  const c=byId(S.data.cours,e.cours), a=toMin(e.debut), b=toMin(e.fin);
  return {kind:'exam',key:'x_'+e.id,e,c,date:e.date,start:isNaN(a)?0:a,end:isNaN(b)?(isNaN(a)?0:a+75):b,grp:e.groupe||(c&&c.groupe)||'',tch:[c&&c.enseignant,e.surveillant].filter(Boolean),salle:String(e.salle||(c&&c.salle)||'').trim()};
}
function weekItems(){
  let out=[];const from=iso(S.week), to=iso(addDays(S.week,4));
  for(let i=0;i<5;i++) out=out.concat(sessionsOn(iso(addDays(S.week,i))));
  out=out.concat(S.data.examens.filter(e=>!e.seance&&e.date>=from&&e.date<=to).map(examItem));
  return out.sort((x,y)=>x.date.localeCompare(y.date)||x.start-y.start||(x.kind==='exam'?-1:1));
}
function isPast(s){const t=todayISO();return s.date<t||(s.date===t&&s.start<=nowMin());}
const presDoc=key=>S.data.presences[key]||S.data.presTerm[key];
function attInfo(s){
  if(s.cancelled) return {state:'cancelled',c:{},marked:0,total:0,past:isPast(s),due:false};
  const els=studentsOf(s.c.groupe), p=presDoc(s.key), st=(p&&p.statuts)||{};
  const c={P:0,A:0,R:0,M:0}; let marked=0;
  for(const e of els){const v=st[e.id];if(c[v]!=null){c[v]++;marked++;}}
  const past=isPast(s);
  /* une activité (Accueil, Graduation…) n’a des présences à prendre que si on a commencé à les prendre */
  const state=els.length&&marked>=els.length?'done':marked>0?'partial':past?(isActivity(s.c)?'none':'todo'):'future';
  return {state,c,marked,total:els.length,past,doc:p,due:past&&els.length>0&&(state==='todo'||state==='partial')};
}
function statusChip(s,mode){return (!s.cancelled&&profAbsent(s)?'<span class="chip bad">Enseignant absent</span>':'')+statusChip0(s,mode);}
function statusChip0(s,mode){
  if(s.kind==='exam') return '';
  if(s.cancelled) return s.movedX?`<span class="chip info">${esc(movedLabel(s))}</span>`:'<span class="chip off">Annulé</span>';
  const moved=s.extra&&s.extra.de?'<span class="chip info">Déplacé ici</span>':'';
  if(mode==='student') return moved;
  const a=attInfo(s);
  if(a.state==='done') return moved+'<span class="chip ok">Présences faites</span>';
  if(a.state==='partial') return moved+`<span class="chip warn">${a.marked}/${a.total} marqués</span>`;
  if(a.state==='todo') return moved+'<span class="chip warn">Présences à faire</span>';
  return moved;
}
/* Numéro du cours dans l’horaire annuel : « 7.5 » devient « Cours 7.5 » */
function sessLabel(s){
  const l=s&&s.extra&&s.extra.label?String(s.extra.label).trim():'';
  if(!l||l.toLowerCase()===String(s.c&&s.c.titre||'').toLowerCase()) return '';
  /* « 8.1–8.2 » : deux cours ; « 16-6 » : un seul cours, numéroté avec un trait d’union */
  const r=/^(\d+(?:[.,-]\d+)*)\s*–\s*(\d+(?:[.,-]\d+)*)$/.exec(l)||/^(\d+(?:[.,]\d+)*)\s+-\s+(\d+(?:[.,]\d+)*)$/.exec(l);
  if(r) return `Cours ${r[1]} et ${r[2]}`;
  return /^\d+([.,-]\d+)*$/.test(l)?'Cours '+l:l;
}
function metaFor(s,mode){
  if(s.kind==='exam'){
    const e=s.e;
    return [s.c?e.titre:'',mode==='admin'?'':gName(s.grp),s.salle?'Local '+s.salle:'',e.surveillant?'Surveillance : '+shortName(tName(e.surveillant)):''].filter(Boolean).join(' · ');
  }
  const c=s.c, id=sessLabel(s), ids=(s.tch||[]).filter(t=>t&&byId(S.data.enseignants,t)), who=ids.length?shortName(tName(ids[0]))+(ids.length>1?' +'+(ids.length-1):''):shortName(tName(c.enseignant));
  if(mode==='admin') return [who,s.salle?'Local '+s.salle:'',id].filter(Boolean).join(' · ');
  if(mode==='teacher') return [gName(c.groupe),s.salle?'Local '+s.salle:'',id].filter(Boolean).join(' · ');
  return [who,s.salle?'Local '+s.salle:'',id].filter(Boolean).join(' · ');
}
/* Étiquettes d’une séance de l’horaire annuel (Pratique, Théorie, Examen, Ménage…), comme sur le site. */
const TAGCHIP={Pratique:'ok',Théorie:'info',Examen:'bad',Reprise:'bad',Simulation:'k2',Sport:'k2',Stage:'k5',Visite:'k4',Musée:'k4',Ménage:'warn','Ménage ?':'warn',Maison:'off',Congé:'off'};
const TAGTONE={Pratique:'k6',Théorie:'k0',Examen:'kx',Reprise:'kx',Simulation:'k2',Stage:'k5',Visite:'k4',Musée:'k4',Congé:'k7'};
const tagsOf=s=>(s.extra&&s.extra.tags)||(s.sl&&s.sl.type?withAct([],s.sl.type):[]);
/* Période et activité d’une séance, comme dans le formulaire du site de l’Académie */
const PERIODES=[{k:'am',label:'Avant-midi',debut:'08:00',fin:'11:00'},{k:'pm',label:'Après-midi',debut:'12:00',fin:'15:00'},{k:'jour',label:'Toute la journée',debut:'08:00',fin:'15:00'}];
const ACTIVITES=[{k:'theorie',label:'Théorie',tags:['Théorie']},{k:'pratique',label:'Pratique',tags:['Pratique']},{k:'examen',label:'Examen',tags:['Examen']},{k:'examen-t',label:'Examen théorique',tags:['Examen','Théorie']},{k:'examen-p',label:'Examen pratique',tags:['Examen','Pratique']},{k:'reprise',label:'Reprise',tags:['Reprise']},{k:'simulation',label:'Simulation',tags:['Simulation']},{k:'conge',label:'Congé / journée spéciale',tags:['Congé']},{k:'visite',label:'Visite',tags:['Visite']},{k:'stage',label:'Stage',tags:['Stage']},{k:'activite',label:'Activité',tags:[]}];
const ACT_TAGS=new Set(['Théorie','Pratique','Examen','Reprise','Simulation','Visite','Congé','Stage']);
const periodOf=(debut,fin)=>{const p=PERIODES.find(x=>x.debut===debut&&x.fin===fin);return p?p.k:'autre';};
function actOf(tags){const t=new Set(tags||[]);if(t.has('Examen')&&t.has('Théorie'))return 'examen-t';if(t.has('Examen')&&t.has('Pratique'))return 'examen-p';if(t.has('Examen'))return 'examen';if(t.has('Reprise'))return 'reprise';if(t.has('Théorie'))return 'theorie';if(t.has('Pratique'))return 'pratique';if(t.has('Simulation'))return 'simulation';if(t.has('Visite'))return 'visite';if(t.has('Congé'))return 'conge';if(t.has('Stage'))return 'stage';return 'activite';}
function withAct(tags,k){const a=ACTIVITES.find(x=>x.k===k);return (a?a.tags:[]).concat((tags||[]).filter(t=>!ACT_TAGS.has(t)));}
function periodSelect(id,debut,fin,attrs,custom){const p=custom?'autre':periodOf(debut,fin);return `<select id="${id}" ${attrs}>${PERIODES.map(x=>`<option value="${x.k}"${p===x.k?' selected':''}>${x.label}</option>`).join('')}<option value="autre"${p==='autre'?' selected':''}>${p==='autre'&&debut&&fin?`Heures précises (${fmtT(debut)} – ${fmtT(fin)})`:'Heures précises…'}</option></select>`;}
const actSelect=(id,k,attrs)=>`<select id="${id}" ${attrs}>${ACTIVITES.map(x=>`<option value="${x.k}"${k===x.k?' selected':''}>${x.label}</option>`).join('')}</select>`;
const CHORE_TAGS=new Set(['Ménage','Ménage ?']);
/* La corvée de ménage est pour toute la classe, toute la journée.
   Elle est notée dans la classe (groupes/<id>.corvees : { date: true }, et l’ancienne liste menage ; en mémoire,
   g.menage est la liste des jours) ; les anciennes étiquettes « Ménage »
   d’une séance de la classe ce jour-là comptent aussi. */
let choreMemo=new Map();
function choreDay(gid,date){
  if(!gid||!date||cfg().menage===false) return '';
  const k=gid+'|'+date;if(choreMemo.has(k)) return choreMemo.get(k);
  let r='';
  const g=byId(S.data.groupes,gid);
  if(g&&Array.isArray(g.menage)&&g.menage.includes(date)) r='oui';
  else for(const x of sessionsOn(date)){
    if(x.grp!==gid||x.kind==='exam'||x.cancelled) continue;
    const t=tagsOf(x);if(t.includes('Ménage')){r='oui';break;}if(t.includes('Ménage ?'))r='maybe';
  }
  choreMemo.set(k,r);return r;
}
const choreOf=s=>!s||s.kind==='exam'||s.cancelled?'':choreDay(s.grp,s.date);
async function setChoreDay(gid,date,on){
  const g=byId(S.data.groupes,gid);if(!g||S.busy)return;
  const days=new Set(Array.isArray(g.menage)?g.menage:[]);
  if(on) days.add(date); else days.delete(date);
  /* le jour s’écrit seul dans la carte corvees (le tableau menage suit, en copie : voir groupeIn) */
  const jobs=[()=>col('groupes').doc(gid).update({corvees:{[date]:on?true:null},menage:[...days].sort()})];
  // en retirant la corvée, les anciennes étiquettes « Ménage » des séances de ce jour disparaissent aussi
  if(!on) for(const c of S.data.cours.filter(c=>c.groupe===gid)){
    if(!(c.extras||[]).some(x=>x.date===date&&(x.tags||[]).some(t=>CHORE_TAGS.has(t)))) continue;
    const doc=courseDoc(c);doc.extras.forEach(x=>{if(x.date===date)x.tags=(x.tags||[]).filter(t=>!CHORE_TAGS.has(t));});
    jobs.push(()=>putCours(c.id,doc));
  }
  S.busy=true;render();
  await write(async()=>{for(const j of jobs)await j();},on?'Corvée de ménage ajoutée pour la journée':'Corvée de ménage retirée');
  S.busy=false;render();
}
const choreChip=s=>{const k=choreOf(s);return k?`<span class="chore-chip${k==='maybe'?' maybe':''}" title="${k==='maybe'?'Corvée de ménage à confirmer':'Corvée de ménage de la classe, toute la journée'}">${icon('broom')}Ménage${k==='maybe'?' à confirmer':''}</span>`:'';};
const choreNote=s=>{const k=choreOf(s);return k?`<div class="chore-note${k==='maybe'?' maybe':''}">${icon('broom')}<p><b>Corvée de ménage${k==='maybe'?' à confirmer':''}</b>La classe ${k==='maybe'?'aura peut-être':'a'} la corvée de ménage toute la journée.</p></div>`:'';};
const sessTone=s=>{for(const t of tagsOf(s)) if(TAGTONE[t]) return TAGTONE[t];return tone(s.c);};
const datedOf=c=>(c&&c.extras||[]).filter(x=>!x.de);
const sessMinutes=x=>x.minutes!=null?+x.minutes:Math.max(0,toMin(x.fin)-toMin(x.debut));
function filterItems(items,mode){
  if(mode==='teacher') return items.filter(s=>s.tch.includes(S.teacher));
  if(mode==='student') return items.filter(s=>s.grp===S.group);
  const f=S.filtre;
  if(!f) return items;
  return f.startsWith('g:')?items.filter(s=>s.grp===f.slice(2)):items.filter(s=>s.tch.includes(f.slice(2)));
}

/* ---------- Statistiques de présence ---------- */
function sessionsBetween(from,to){
  const out=[];let d=parse(from);const end=parse(to);let n=0;
  while(d<=end&&n<400){out.push(...sessionsOn(iso(d)));d=addDays(d,1);n++;}
  return out;
}
function studentStats(from,to){
  const m={};
  for(const [k,p] of Object.entries(S.data.presTerm)){
    if(!p||p.date<from||p.date>to) continue;
    for(const [id,v] of Object.entries(p.statuts||{})){
      const s=m[id]||(m[id]={P:0,A:0,R:0,M:0,n:0,log:[]});
      if(s[v]==null) continue;
      s[v]++;s.n++;
      if(v!=='P') s.log.push({date:p.date,cours:p.cours,v,key:k});
    }
  }
  return m;
}
const rateOf=s=>s&&s.n?Math.round((s.P+(cfg().retardPresent===false?0:s.R)+(cfg().motivePresent===true?s.M:0))/s.n*100):null;
function periodRange(p){
  const t=todayISO(), d=new Date();
  if(p==='semaine') return [iso(monday(d)),t];
  if(p==='mois') return [iso(new Date(d.getFullYear(),d.getMonth(),1)),t];
  return [yearStart(),t];
}

/* ---------- Rendu : tableau de la semaine ---------- */
/* Carte d’un cours : heure et activité en haut, nom, enseignant et local, puis une ligne discrète
   (présences, Ménage…) seulement quand il y a quelque chose à dire. */
function cardKind(tags){
  const k=actOf(tags), used=new Set();let kind='';
  if(k==='examen-t'||k==='examen-p'){kind=k==='examen-t'?'Examen théorique':'Examen pratique';used.add('Examen').add(k==='examen-t'?'Théorie':'Pratique');}
  else{const f=tags.find(x=>TAGTONE[x]);if(f){kind=f;used.add(f);}}
  return {kind,flags:tags.filter(x=>!used.has(x))};
}
function cardStatus(s,mode){
  if(s.kind==='exam'||s.cancelled) return '';
  const moved=s.extra&&s.extra.de?'<span class="cc-st info">Déplacé ici</span>':'';
  if(mode==='student') return moved;
  const a=attInfo(s);
  let aff='';
  if(mode==='admin'&&!isPast(s)){const f=staffing(s);aff=(f.clash.length?`<span class="cc-st bad" title="${esc(f.clash.map(tName).join(', ')+W(' : aussi dans une autre séance à ce moment',' : aussi dans un autre cours à ce moment'))}">Conflit</span>`:'')+(f.rclash.length?`<span class="cc-st bad" title="${esc(ressNames([...new Set(f.rclash.map(x=>x.id))])+' : déjà pris à ce moment')}">${ressClashLbl(f.rclash)}</span>`:'')+(f.open>0?`<span class="cc-st warn" title="Enseignants attribués sur enseignants requis">${f.firm}/${f.requis} ens.</span>`:f.requis>1?`<span class="cc-st ok">${f.firm}/${f.requis} ens.</span>`:'')+(f.pending.length?`<span class="cc-st info">${f.pending.length} cand.</span>`:'')+(f.remp.length?'<span class="cc-st warn">Remplacement</span>':'');}
  return moved+aff+(a.state==='done'?'<span class="cc-st ok">Présences faites</span>':a.state==='partial'?`<span class="cc-st warn">${a.marked}/${a.total} marqués</span>`:a.state==='todo'?'<span class="cc-st warn">Présences à faire</span>':'');
}
const cardTop=(time,kind,ch)=>`<span class="cc-top"><span class="cc-time">${time}</span><span class="cc-tr">${ch?`<span class="cc-chore-pill${ch==='maybe'?' maybe':''}" title="Corvée de ménage de la classe, toute la journée">${icon('broom')}<span class="vh">Corvée de ménage${ch==='maybe'?' à confirmer':''}</span></span>`:''}${kind?`<span class="cc-kind">${esc(kind)}</span>`:''}</span></span>`;
function cardHTML(s,mode,dayChore){
  if(s.kind==='exam'){
    const e=s.e, meta=metaFor(s,mode), ti=s.c?s.c.titre:(e.titre||'Examen');
    return `<button type="button" class="cc exam kx" data-act="exam" data-id="${esc(e.id)}" data-key="${esc(s.key)}" title="${esc(`Examen · ${ti} · ${fmtT(s.start)} – ${fmtT(s.end)}`)}" aria-label="${esc(`Examen, ${ti}, ${fmtT(s.start)} à ${fmtT(s.end)}${meta?', '+meta:''}`)}">
      ${cardTop(momentOf(s),'Examen')}
      <span class="cc-title"><span class="tstart">${fmtT(s.start)}</span><span class="xtag">Examen</span><strong>${s.c?codeOf(s.c):''}${esc(ti)}</strong></span>${meta?`<span class="cc-meta">${esc(meta)}</span>`:''}</button>`;
  }
  const c=s.c, meta=metaFor(s,mode), drag=mode==='admin'&&isAdmin()&&!s.cancelled&&S.conn==='shared';
  const st=s.cancelled||mode==='student'?'':attInfo(s).state, dot=st==='done'||st==='todo'||st==='partial'?` data-st="${st}"`:'';
  const stTxt=st==='done'?'présences faites':st==='partial'?'présences commencées':st==='todo'?'présences à faire':'';
  const badge=s.cancelled&&s.movedX?['info',W('Séance déplacée','Cours déplacé')]:s.cancelled?['bad',W('Séance annulée','Cours annulé')]:profAbsent(s)?['bad','Enseignant absent']:null;
  const {kind,flags}=cardKind(tagsOf(s)), ch=dayChore?'':choreOf(s), foot=s.cancelled?'':cardStatus(s,mode)+flags.filter(t=>!CHORE_TAGS.has(t)).map(t=>`<span class="cc-flag">${esc(t)}</span>`).join('');
  const note=s.cancelled&&s.movedX?(s.movedX.date===s.date?movedLabel(s):`${movedLabel(s)}, ${momentIn(toMin(s.movedX.debut),toMin(s.movedX.fin)).replace(/^en /,'')}`):'';
  return `<button type="button" class="cc ${sessTone(s)}${s.cancelled?' cancelled':''}${badge?' has-badge':''}" data-act="sess" data-key="${esc(s.key)}" data-date="${s.date}" data-grp="${esc(s.grp||'')}"${dot}${drag?' data-drag="1"':''} title="${esc(`${c.titre} · ${fmtT(s.start)} – ${fmtT(s.end)}${meta?' · '+meta:''}${stTxt?' · '+stTxt:''}${drag?' · glisser pour déplacer':''}`)}" aria-label="${esc(`${c.titre}, ${fmtT(s.start)} à ${fmtT(s.end)}${meta?', '+meta:''}${s.cancelled?', '+(s.movedX?movedLabel(s):'annulé'):''}${ch?', corvée de ménage'+(ch==='maybe'?' à confirmer':''):''}`)}">
    ${cardTop(momentOf(s),kind,ch)}
    <span class="cc-title"><span class="tstart">${fmtT(s.start)}</span><strong>${codeOf(c)}${esc(c.titre)}</strong></span>${meta?`<span class="cc-meta">${esc(meta)}</span>`:''}${note?`<span class="cc-note">${esc(note)}</span>`:''}${foot?`<span class="cc-foot">${foot}</span>`:''}${badge?`<span class="cc-badge ${badge[0]}">${badge[1]}</span>`:''}</button>`;
}
function rowLabel(name){
  const m=/^(groupe|classe)\s+(.+)$/i.exec(String(name||''));
  return m?`<small>${esc(m[1].charAt(0).toUpperCase()+m[1].slice(1).toLowerCase())}</small>${esc(m[2])}`:esc(name);
}
function daytabsHTML(){
  const today=todayISO();let h='<div class="daytabs" role="group" aria-label="Jour affiché">';
  for(let i=0;i<5;i++){const d=addDays(S.week,i);h+=`<button type="button" id="day-${i}" data-act="day" data-i="${i}" aria-pressed="${S.day===i}" class="${iso(d)===today?'is-today':''}"><span>${DAYS[i].slice(0,3).toLowerCase()}.</span><strong>${d.getDate()}</strong></button>`;}
  return h+'</div>';
}
function expBtn(){
  const lbl=S.compact?'Agrandir : voir l’enseignant, le local et les présences de chaque '+W('séance','cours')+' (touche +)':'Réduire : deux lignes par '+W('séance','cours')+' pour tout voir d’un coup d’œil (touche −)';
  return `<button type="button" class="expander" id="exp-btn" data-act="toggle-size" aria-expanded="${!S.compact}" aria-label="${lbl}" title="${lbl}"><svg aria-hidden="true" viewBox="0 0 10 12" class="exp-arrow"><path d="M1 0.5 9.5 6 1 11.5Z" fill="currentColor"/></svg><span class="lbl">${S.compact?W('Agrandir les séances','Agrandir les cours'):W('Réduire les séances','Réduire les cours')}</span></button>`;
}
/* Vue « Jour » : les classes en colonnes, la journée en ligne */
function dayBoardHTML(list,cols){
  const ds=S.dayDate, d=parse(ds), off=offDay(ds), today=todayISO(), edit=isAdmin()&&S.conn==='shared';
  let h=`<div class="boardbox">${expBtn()}<div class="week day-board${S.compact?' compact':''}" style="grid-template-columns:118px repeat(${cols.length},minmax(0,1fr))" role="table" aria-label="${esc('Horaire du '+dayLabel(d).toLowerCase())}"><div class="wk-row wk-head" role="row"><div class="wk-corner" role="columnheader">Journée</div>`;
  for(const g of cols){
    const on=S.filtre==='g:'+g.id;
    h+=g.id?`<div class="wk-day day-col${on?' on':''}" role="columnheader"><button type="button" class="day-pick" id="dpick-${esc(g.id)}" data-act="filt" data-v="${on?'':'g:'+esc(g.id)}" aria-pressed="${on}" title="${esc(on?'Revenir à toutes les classes':'Afficher seulement '+g.name)}">${esc(g.name)}${principalOf(g.id)?`<small class="col-prin" title="Enseignant principal">${esc(shortName(tName(principalOf(g.id))))}</small>`:''}${on?'<small>← Toutes</small>':''}</button></div>`
      :`<div class="wk-day" role="columnheader">${esc(g.name)}</div>`;
  }
  h+=`</div><div class="wk-row" role="row"><div class="wk-class day-head${ds===today?' is-today':''}" role="rowheader"><small>${esc(WD[d.getDay()])}</small>${dn(d)} ${esc(fMonthS.format(d))}</div>`;
  for(const g of cols){
    const items=list.filter(x=>x.date===ds&&g.match(x));
    let inner;
    if(off) inner=`<div class="cc offday k7"><span class="cc-top"><span class="cc-kind">${off==='Hors année scolaire'?'Hors calendrier':'Congé'}</span></span><strong>${esc(off)}</strong><span class="cc-meta">${W('Aucune séance','Aucun cours')}</span></div>`;
    else if(!items.length) inner='<p class="cell-note">'+W('Aucune séance','Aucun cours')+'</p>';
    else inner=items.map(x=>cardHTML(x,'admin',!!g.id)).join('').replace(/ data-drag="1"/g,'');
    const ch=g.id&&!off?choreDay(g.id,ds):'';
    if(ch) inner=`<div class="cell-chore${ch==='maybe'?' maybe':''}" title="Corvée de ménage pour toute la classe, toute la journée">${icon('broom')}<span><b>Corvée de ménage${ch==='maybe'?' à confirmer':''}</b><small>toute la journée</small></span></div>`+inner;
    if(edit&&g.id&&!off) inner+=`<button type="button" class="cell-add" data-act="add-at" data-date="${ds}" data-g="${esc(g.id)}" aria-label="${esc(W('Ajouter une séance pour ','Ajouter un cours pour ')+g.name)}">+ Ajouter</button>`;
    h+=`<div class="wk-cell${ds===today?' is-today':''}${ch?' chore'+(ch==='maybe'?' maybe':''):''}" role="cell">${inner}</div>`;
  }
  return h+'</div></div></div>';
}
function boardHTML(list,rows,mode,corner){
  const today=todayISO();
  let h=`<div class="boardbox">${expBtn()}<div class="week${S.compact?' compact':''}" role="table" aria-label="Horaire du lundi au vendredi"><div class="wk-row wk-head" role="row"><div class="wk-corner" role="columnheader">${corner?esc(corner):'<span class="vh">Moment</span>'}</div>`;
  for(let i=0;i<5;i++){const d=addDays(S.week,i);h+=`<div class="wk-day${iso(d)===today?' is-today':''}" role="columnheader">${DAYS[i]} ${dn(d)} ${fMonthS.format(d)}</div>`;}
  h+='</div>';
  const edit=mode==='admin'&&isAdmin()&&S.conn==='shared';
  for(const r of rows){
    const on=S.filtre==='g:'+r.id;
    h+=mode==='admin'&&r.id
      ?`<div class="wk-row" role="row"><div class="wk-class pick${on?' on':''}" role="rowheader"><button type="button" class="wk-pick" id="pick-${esc(r.id)}" data-act="filt" data-v="${on?'':'g:'+esc(r.id)}" aria-pressed="${on}" title="${esc(on?'Revenir à toutes les classes':'Afficher seulement '+r.name)}">${rowLabel(r.name)}${principalOf(r.id)?`<span class="row-prin" title="Enseignant principal">${esc(shortName(tName(principalOf(r.id))))}</span>`:''}<span class="pick-hint">${on?'← Toutes':'Voir seulement cette classe'}</span></button></div>`
      :`<div class="wk-row" role="row"><div class="wk-class" role="rowheader">${rowLabel(r.name)}</div>`;
    for(let i=0;i<5;i++){
      const ds=iso(addDays(S.week,i)), off=offDay(ds), items=list.filter(s=>s.date===ds&&r.match(s)), cg=mode==='admin'?r.id:mode==='student'?S.group:null;
      let inner;
      if(off) inner=`<div class="cc offday k7"><span class="cc-top"><span class="cc-kind">${off==='Hors année scolaire'?'Hors calendrier':'Congé'}</span></span><strong>${esc(off)}</strong><span class="cc-meta">${W('Aucune séance','Aucun cours')}</span></div>`;
      else if(!items.length) inner='<p class="cell-note">'+W('Aucune séance','Aucun cours')+'</p>';
      else inner=items.map(s=>cardHTML(s,mode,!!cg)).join('');
      // la corvée de ménage : une bande pour la classe, toute la journée
      const ch=cg&&!off?choreDay(cg,ds):'';
      if(ch) inner=`<div class="cell-chore${ch==='maybe'?' maybe':''}" title="Corvée de ménage pour toute la classe, toute la journée${ch==='maybe'?' (à confirmer)':''}">${icon('broom')}<span><b>Corvée de ménage${ch==='maybe'?' à confirmer':''}</b><small>toute la journée</small></span></div>`+inner;
      if(edit&&r.id&&!off) inner+=`<button type="button" class="cell-add" data-act="add-at" data-date="${ds}" data-g="${esc(r.id)}" aria-label="${esc(`${W('Ajouter une séance','Ajouter un cours')} pour ${r.name}, ${DAYS[i].toLowerCase()} ${dn(addDays(S.week,i))}`)}">+ Ajouter</button>`;
      h+=`<div class="wk-cell${ds===today?' is-today':''}${S.day===i?' sel':''}${ch?' chore'+(ch==='maybe'?' maybe':''):''}" role="cell"${edit&&r.id?` data-date="${ds}" data-grp="${esc(r.id)}"${off?' data-off="1"':''}`:''}>${inner}</div>`;
    }
    h+='</div>';
  }
  return h+'</div></div>';
}
function rowHTML(s,mode){
  if(s.kind==='exam') return `<button type="button" class="lrow" data-act="exam" data-id="${esc(s.e.id)}"><span class="when">${momentShort(s)}</span><span class="what"><span class="ti">${s.c?codeOf(s.c):''}${esc(s.c?s.c.titre:s.e.titre)}</span><span class="sub">${esc(metaFor(s,mode))}</span></span><span class="chip exam">Examen</span></button>`;
  return `<button type="button" class="lrow${s.cancelled?' cancelled':''}" data-act="sess" data-key="${esc(s.key)}">
    <span class="when">${momentShort(s)}</span>
    <span class="what"><span class="ti">${codeOf(s.c)}${esc(s.c.titre)}${choreChip(s)}</span><span class="sub">${esc(metaFor(s,mode))}</span></span>${mode==='teacher'?statusChip(s,mode):(s.cancelled?'<span class="chip off">Annulé</span>':'')}</button>`;
}

const profAbsent=s=>{if(!s||s.kind==='exam'||!s.c)return false;const abs=S.data.absProfs[s.date]||[];return (s.tch||[]).some(t=>t&&abs.includes(t));};
/* Les enseignants d’un cours, en court : « M. Leduc +1 » */
const tchLabel=s=>{const ids=(s.tch||[]).filter(t=>t&&byId(S.data.enseignants,t));return ids.length?shortName(tName(ids[0]))+(ids.length>1?' +'+(ids.length-1):''):'À assigner';};
const tchNames=s=>{const ids=(s.tch||[]).filter(t=>t&&byId(S.data.enseignants,t));return ids.length?ids.map(tName).join(', '):'À assigner';};
/* ---------- Accueil : la journée de chacun ----------
   La page où l’on arrive en se connectant, et où l’on revient en cliquant sur le logo ou le nom du site.
   À gauche, la journée en ligne du temps (ou le prochain jour de classe) ; à droite, l’avancement de l’année,
   ce qui est à faire (les notifications) et les prochains examens ; chacun ne voit que ce qui le concerne.
   Le service incendie n’a qu’une page : ses recrues. */
const homePage=()=>S.role==='service'?'recrues':'accueil';
const goHome=()=>goPage(homePage());
/* Le titre de l’accueil : « Bonjour Marie » (le jour est en tête de la journée) */
function accueilTitle(){
  const nm=S.role==='teacher'?tName(S.teacher):S.role==='student'?(byId(S.data.eleves,S.student)||{}).nom||'':whoAmI();
  const first=String(nm||'').trim().split(/\s+/)[0];
  return first?'Bonjour '+first:'Accueil';
}
const homeMine=s=>S.role==='teacher'?s.tch.includes(S.teacher):S.role==='student'?s.grp===S.group:true;
/* Le jour à montrer : aujourd’hui s’il y a des séances, sinon le prochain jour de classe (trois semaines au plus) */
function homeDay(){
  const t=parse(todayISO());
  for(let i=0;i<21;i++){const ds=iso(addDays(t,i)), ss=sessionsOn(ds).filter(homeMine);if(ss.length) return {ds,i,ss:ss.slice().sort((a,b)=>a.start-b.start||a.end-b.end)};}
  return null;
}
/* Les classes d’un enseignant : celles où il donne une séance dans les quatre prochaines semaines */
function homeGroups(){const t=parse(todayISO()), g=new Set();for(let i=0;i<28;i++)for(const s of sessionsOn(iso(addDays(t,i))))if(s.tch.includes(S.teacher))g.add(s.grp);return g;}
/* Présences en retard cette semaine (séances passées dont les présences ne sont pas prises) : la semaine en cours,
   quelle que soit celle affichée dans le calendrier (le même chiffre à l’accueil et dans la cloche) */
const lateSess=()=>{const t=todayISO(), m=iso(monday(parse(t)));return t<m?[]:sessionsBetween(m,t).filter(s=>s.kind!=='exam'&&homeMine(s)&&attInfo(s).due);};
const homeLate=()=>lateSess().length;
/* Les examens passés (depuis la rentrée) d’un enseignant qui n’ont pas encore tous leurs résultats */
const examsNoRes=tid=>{const y=yearStart();return allExamItems().filter(x=>!x.rep&&x.date>=y&&isPast(x)&&(x.tch||[]).includes(tid)&&canEditItem(x)&&(()=>{const n=studentsOf(x.grp).length, r=examResOf(x);return n>0&&studentsOf(x.grp).some(e=>!r[e.id]);})());};

/* La ligne du temps : l’heure, un point de la couleur du module, la carte de la séance ; « Maintenant » entre le passé et la suite */
function homeTimeline(day){
  const now=day.i===0?nowMin():null;let out='', prev=null, nowDone=now==null;
  const nowLi=()=>`<li class="tl-now"><span class="tl-h">${fmtT(now)}</span><span class="tl-dot" aria-hidden="true"></span><span class="tl-nl">Maintenant</span></li>`;
  for(const s of day.ss){
    if(!nowDone&&s.start>now){out+=nowLi();nowDone=true;}
    const on=now!=null&&s.start<=now&&now<s.end&&!s.cancelled, meta=[S.role==='student'?'':gName(s.grp),S.role==='teacher'?'':tchNames(s),sessLabel(s),s.salle?'Local '+s.salle:''].filter(Boolean).join(' · ');
    const st=on?'<span class="chip today">En cours</span>':S.role==='student'?(s.cancelled?'<span class="chip off">Annulé</span>':''):statusChip(s,S.role);
    out+=`<li class="tl-it ${tone(s.c)}${s.cancelled?' off':''}"><span class="tl-h">${prev===s.start+'-'+s.end?'':fmtT(s.start)+'<small>à '+fmtT(s.end)+'</small>'}</span><span class="tl-dot" aria-hidden="true"></span>
      <button type="button" class="tl-card" data-act="sess-at" data-key="${esc(s.key)}" data-date="${s.date}"><span class="tl-t"><b>${codeOf(s.c)}${esc(s.c.titre)}</b>${choreChip(s)}</span><span class="tl-m">${esc(meta)}</span>${st?`<span class="tl-s">${st}</span>`:''}</button></li>`;
    prev=s.start+'-'+s.end;
  }
  if(!nowDone) out+=nowLi();
  return `<ol class="tl-day">${out}</ol>`;
}
/* L’année scolaire : un anneau d’avancement, la semaine en cours et le programme */
function homeYear(){
  const c=cfg(), t=todayISO(), a=c.debut, b=c.fin;
  if(!a||!b||b<=a) return '';
  const tot=daysBetween(a,b), pct=Math.max(0,Math.min(100,Math.round(daysBetween(a,t)*100/tot)));
  const wk=Math.max(1,Math.min(Math.ceil((tot+1)/7),Math.floor(daysBetween(iso(monday(parse(a))),t)/7)+1)), wks=Math.ceil((daysBetween(iso(monday(parse(a))),b)+1)/7);
  const ms=comps(), h=progH(), u=ms.reduce((n,k)=>n+(+k.unites||0),0);
  const prog=[c.programme||'',h?h+' h au programme':'',u?u+' unités':''].filter(Boolean).join(' · ');
  const when=t<a?'Débute le '+shortDate(parse(a)):t>b?'Terminée le '+shortDate(parse(b)):`<b>Semaine ${wk}</b> sur ${wks}`;
  return `<section class="panel hm-year"><div class="ring" role="img" aria-label="${pct} % de l’année scolaire"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="rt" cx="18" cy="18" r="15.915"/><circle class="rv" cx="18" cy="18" r="15.915" stroke-dasharray="${pct} 100"/></svg><b>${pct} %</b></div>
    <div class="hm-yt"><h2>${S.role==='student'?'Mon année':'L’année scolaire'}</h2><p>${when}</p><p class="muted">${esc(c.annee||'')}${c.annee?' · ':''}du ${esc(shortDate(parse(a)))} au ${esc(shortDate(parse(b)))}</p>${prog?`<p class="muted">${esc(prog)}</p>`:''}</div></section>`;
}
function accueilPage(){
  /* site vide : l’administration voit les premiers pas (et l’exemple à importer), comme dans le calendrier */
  if(!S.data.cours.length) return S.role==='admin'?adminMain():emptyBox('Rien pour l’instant','L’horaire apparaîtra ici dès que l’administration aura créé les classes et leurs cours.');
  /* aperçu d’un autre rôle : choisir l’enseignant ou la classe, comme dans l’horaire */
  const who=S.role==='teacher'||S.role==='student'?identitySelect():'', tb=who?'<div class="toolbar">'+who+'</div>':'';
  const day=homeDay(), nf=notifs(), mx=5;
  const dayT=!day||day.i===0?'Aujourd’hui · '+dayLabel(new Date()).toLowerCase():day.i===1?'Demain · '+dayLabel(parse(day.ds)).toLowerCase():dayLabel(parse(day.ds));
  const go=`<button class="btn sm ghost" type="button" id="hm-cal" data-act="nav" data-page="calendar">${icon('cal')}${S.role==='admin'?'Calendrier':'Mon horaire'}</button>`;
  const tl=day?(day.i>0?`<p class="help hm-next">${W('Aucune séance aujourd’hui','Aucun cours aujourd’hui')} : voici le prochain jour de classe.</p>`:'')+homeTimeline(day):`<p class="help">${W('Aucune séance prévue','Aucun cours prévu')} dans les trois prochaines semaines.</p>`;
  /* le résumé sous la journée : chaque chiffre mène à sa page */
  const lnk=(id,txt,act,cls)=>`<button type="button" class="link hm-k${cls?' '+cls:''}" id="${id}" ${act}>${txt}</button>`;
  const nT=day&&day.i===0?day.ss.filter(s=>!s.cancelled).length:0, late=S.role==='student'?0:homeLate();
  const sum=[lnk('hm-today',pl(nT,W('séance','cours'),W('séances','cours'))+' aujourd’hui','data-act="nav" data-page="calendar"'),
    S.role==='student'?'':lnk('hm-late',late?pl(late,'présence en retard','présences en retard'):'présences à jour','data-act="nav" data-page="'+(S.role==='admin'?'classes':'calendar')+'"',late?'warn-t':''),
    lnk('hm-todo',nf.length?pl(nf.length,'chose à faire','choses à faire'):'rien à faire','data-act="nf-open"'),
    S.role==='admin'?lnk('hm-els',pl(S.data.eleves.length,'élève','élèves'),'data-act="nav" data-page="eleves"'):''].filter(Boolean).join('<span aria-hidden="true">·</span>');
  const todo=nf.length?`<ul class="hm-todo">${nf.slice(0,mx).map((x,i)=>`<li><button type="button" class="hm-td" data-act="nf-go" data-i="${i}"><i class="hm-dot ${x.tone}" aria-hidden="true"></i><span><b>${x.tone==='bad'?'<span class="vh">Urgent : </span>':x.tone==='warn'?'<span class="vh">À surveiller : </span>':''}${esc(x.title)}</b><small>${esc(x.text)}</small></span></button></li>`).join('')}</ul>${nf.length>mx?`<button class="btn sm ghost hm-more" type="button" data-act="nf-open">Voir tout (${nf.length})</button>`:''}`:'<p class="help">Rien à faire pour l’instant.</p>';
  const tg=S.role==='teacher'?homeGroups():null, ex=upcomingExams(x=>S.role==='student'?x.grp===S.group:tg?tg.has(x.grp):true,4);
  const exH=ex.length?`<ul class="hm-exs">${ex.map(x=>{const d=parse(x.date);return `<li><button type="button" class="hm-ex" ${examAct(x)}><span class="hm-d" aria-hidden="true"><b>${d.getDate()}</b><small>${esc(fMonthS.format(d).replace('.',''))}</small></span><span><b>${xTitle(x)}</b><small>${esc([S.role==='student'?'':gName(x.grp),momentOf(x)].filter(Boolean).join(' · '))}</small></span></button></li>`;}).join('')}</ul>`:'<p class="help">Aucun examen prévu.</p>';
  return tb+`<div class="hm"><section class="panel hm-tl"><div class="t-head"><h2>${esc(dayT)}</h2>${go}</div>${tl}<p class="hm-sum">${sum}</p></section>
    <div class="hm-side">${homeYear()}<section class="panel"><h2>À faire${nf.length?` <span class="hm-n">${nf.length}</span>`:''}</h2>${todo}</section><section class="panel"><h2>Prochains examens</h2>${exH}</section></div></div>`;
}
/* ---------- Pages : horaire ---------- */
function emptyBox(title,text,actions){return `<div class="empty"><h2>${title}</h2><p>${text}</p>${actions?`<div class="row">${actions}</div>`:''}</div>`;}
function identitySelect(){
  if(locked()) return '';
  if(S.role==='teacher'){const ts=teachers();return ts.length?`<select id="sel-teacher" aria-label="Enseignant">${ts.map(t=>`<option value="${esc(t.id)}"${t.id===S.teacher?' selected':''}>${esc(t.nom)}</option>`).join('')}</select>`:'';}
  if(S.role==='student'){const gs=groups();return gs.length?`<select id="sel-group" aria-label="Ma classe">${gs.map(g=>`<option value="${esc(g.id)}"${g.id===S.group?' selected':''}>${esc(g.nom)}</option>`).join('')}</select>`:'';}
  return '';
}
function schoolWeek(){
  const c=cfg();if(!c.debut)return null;
  const n=Math.floor(daysBetween(iso(monday(parse(c.debut))),iso(S.week))/7)+1;
  return n<1||(c.fin&&iso(S.week)>c.fin)?null:n;
}
function rangeLabel(m){const f=addDays(m,4);return m.getMonth()===f.getMonth()?`${dn(m)} – ${dn(f)} ${fMonth.format(f)}`:`${dn(m)} ${fMonthS.format(m)} – ${dn(f)} ${fMonthS.format(f)}`;}
/* Barre de contrôle : semaine, regroupement, retard des présences et action, sur une seule ligne. */
/* Jours de classe : on saute la fin de semaine */
const weekday=d=>{d=new Date(d);while(d.getDay()===0||d.getDay()===6)d=addDays(d,1);return iso(d);};
function setDay(ds){S.dayDate=ds;const m=monday(parse(ds));if(iso(m)!==iso(S.week)){S.week=m;S.day=defaultDay();subWeek();}render();}
function stepDay(k){let d=parse(S.dayDate||todayISO());do{d=addDays(d,k);}while(d.getDay()===0||d.getDay()===6);setDay(iso(d));}
const dayMode=()=>S.role==='admin'&&S.view==='jour';
/* Premier jour affiché : aujourd’hui (ou le vendredi en fin de semaine), sinon le lundi de la semaine affichée */
const initDay=()=>isCurWeek()?weekday(new Date()):iso(S.week);
function toolbarHTML(){
  const ready=S.conn==='shared'&&allLoaded(), n=schoolWeek(), r=rangeLabel(S.week);
  const tip=`${r} ${S.week.getFullYear()}${n?` · semaine ${n} de l’année`:''}${isCurWeek()?' · cette semaine':''}`;
  const nav=`<div class="wk" role="group" aria-label="Semaine affichée"><button type="button" id="w-prev" data-act="prev" aria-label="Semaine précédente" title="Semaine précédente (←)">${icon('left')}</button><div class="wk-range" title="${esc(tip)}">${r}</div><button type="button" id="w-next" data-act="next" aria-label="Semaine suivante" title="Semaine suivante (→)">${icon('right')}</button></div>`
    +(isCurWeek()?'':'<button type="button" class="today-btn" id="w-today" data-act="today">Aujourd’hui</button>');
  const dd=dayMode()?parse(S.dayDate):null;
  const navDay=dd?`<div class="wk" role="group" aria-label="Jour affiché"><button type="button" id="w-prev" data-act="prev" aria-label="Jour précédent" title="Jour précédent (←)">${icon('left')}</button><div class="wk-range wk-day-range">${esc(WD[dd.getDay()])} ${dn(dd)} ${esc(fMonth.format(dd))}</div><button type="button" id="w-next" data-act="next" aria-label="Jour suivant" title="Jour suivant (→)">${icon('right')}</button></div>`
    +(S.dayDate===weekday(new Date())?'':'<button type="button" class="today-btn" id="w-today" data-act="today">Aujourd’hui</button>'):'';
  const viewSeg=S.role==='admin'?`<div class="seg sm" role="group" aria-label="Affichage"><button type="button" id="vw-semaine" data-act="view" data-v="semaine" aria-pressed="${!dayMode()}">Semaine</button><button type="button" id="vw-jour" data-act="view" data-v="jour" aria-pressed="${dayMode()}">Jour</button></div>`:'';
  let mid='',right='';
  if(S.role==='admin'){
    if(S.data.cours.length&&ready) mid=viewSelHTML();
    const late=S._stats?S._stats.late:0;
    if(late) right+=`<button type="button" class="late" id="late-pill" data-act="nav" data-page="classes" title="${W('Séances passées','Cours passés')} de la semaine dont les présences n’ont pas été prises. Ouvrir les classes.">${late} <span class="t-long">${late>1?'présences en retard':'présence en retard'} cette semaine</span><span class="t-short">en retard</span></button>`;
    if(ready&&S.canAdmin!==false) right+=`<button class="btn primary" type="button" id="new-course" data-act="new-course">${icon('plus')}<span class="t-long">${acad()?'Ajouter une séance':'Planifier un cours'}</span><span class="t-short">${acad()?'Ajouter':'Planifier'}</span></button>`;
  }else{
    right=identitySelect();
    /* Mon horaire : les séances attribuées à l’enseignant, pour l’agenda de son téléphone */
    if(S.role==='teacher'&&ready&&S.teacher&&byId(S.data.enseignants,S.teacher)) right+=agBtnHTML('e',S.teacher,true);
  }
  return `<section class="ctl" aria-label="Affichage de l’horaire">${dd?navDay:nav}${viewSeg}${mid?'<span class="vsep" aria-hidden="true"></span>'+mid:''}<span class="grow"></span>${right}</section>`;
}
function viewSelHTML(){
  const mode=S.fmode, f=S.filtre;
  const seg=`<div class="seg sm" role="group" aria-label="Regrouper par"><button type="button" id="fm-g" data-act="fmode" data-v="g" aria-pressed="${mode==='g'}">Classes</button><button type="button" id="fm-e" data-act="fmode" data-v="e" aria-pressed="${mode==='e'}">Enseignants</button></div>`;
  if(mode==='g'){
    // Les classes se choisissent en cliquant sur leur ligne dans le tableau.
    const sel=f.startsWith('g:')?gName(f.slice(2)):'';
    return `<div class="viewsel">${seg}${sel?`<span class="token" id="class-token">${esc(sel)}<button type="button" id="tok-clear" data-act="filt" data-v="" aria-label="Revoir toutes les classes" title="Revoir toutes les classes">×</button></span>`:''}</div>`;
  }
  return `<div class="viewsel">${seg}</div>`;
}
/* Mode Enseignants : la liste des enseignants, dans une rangée au-dessus de l’horaire (la barre du titre reste sur une ligne) */
function teacherChipsHTML(){
  if(S.role!=='admin'||S.fmode!=='e'||!S.data.cours.length||!(S.conn==='shared'&&allLoaded())) return '';
  const f=S.filtre;
  const chips=[`<button type="button" class="fchip" id="fc-all" data-act="filt" data-v="" aria-pressed="${!f}">Tous</button>`]
    .concat(teachers().map(t=>`<button type="button" class="fchip" id="fc-${esc(t.id)}" data-act="filt" data-v="e:${esc(t.id)}" aria-pressed="${f==='e:'+t.id}">${esc(t.nom)}<small title="${W('Séances','Cours')} cette semaine">${weekCount(t.id,S.week)}</small></button>`));
  return `<div class="chips tch-row" role="group" aria-label="Enseignants">${chips.join('')}</div>`;
}
function adminMain(){
  if(!S.data.cours.length){
    const can=S.canAdmin!==false;
    return `<div class="empty"><h2>Aucun cours pour l’instant</h2><p>Préparez l’horaire de la session en trois étapes.</p>
      <ol class="steps"><li><b>Classes et élèves.</b> Créez vos classes, puis collez la liste des élèves de chacune.</li><li><b>Personnel.</b> Ajoutez chaque enseignant qui donne des cours.</li><li><b>Cours.</b> Planifiez chaque cours avec sa classe, son enseignant et ses périodes de la semaine.</li></ol>
      ${can&&siteMode()?`<p class="help">Ou partez de l’exemple : l’horaire 2026–2027 des classes 119 à 123, avec leurs enseignants et leurs élèves.</p><div class="row u-mb10"><button class="btn" type="button" id="import-demo" data-act="import-demo"${dis()}>Charger l’exemple de l’Académie</button></div>`:''}
      ${can?`<div class="row"><button class="btn" type="button" data-act="nav" data-page="classes">Gérer les classes</button><button class="btn primary" type="button" data-act="new-course">${icon('plus')}Planifier un cours</button></div>`:''}</div>`;
  }
  const f=S.filtre, list=filterItems(weekItems(),'admin');
  const known=new Set(S.data.groupes.map(g=>g.id));
  let rows;
  if(f.startsWith('g:')) rows=[{id:f.slice(2),name:gName(f.slice(2)),match:()=>true}];
  else{
    let gs=groups();
    if(f.startsWith('e:')) gs=gs.filter(g=>list.some(s=>s.grp===g.id));
    rows=gs.map(g=>({id:g.id,name:g.nom,match:s=>s.grp===g.id}));
    if(list.some(s=>!known.has(s.grp))) rows.push({id:null,name:'Sans classe',match:s=>!known.has(s.grp)});
    if(!rows.length) rows=[{id:null,name:f?W('Aucune séance','Aucun cours'):W('Toutes les séances','Tous les cours'),match:()=>true}];
  }
  /* une classe ou un enseignant choisi : son horaire à venir en fichier .ics (19-agenda.js), au-dessus de l’horaire */
  const agRow=/^[ge]:./.test(f)&&S.conn==='shared'?`<div class="ag-row">${agBtnHTML(f[0],f.slice(2),false)}</div>`:'';
  let done=0,late=0,cancel=0,live=0,exams=0;
  for(const s of list){if(s.kind==='exam'){exams++;continue;}const a=attInfo(s);if(a.state==='cancelled')cancel++;else{live++;if(a.state==='done')done++;else if(a.due)late++;}}
  if(S.view==='jour'){
    const dl=list.filter(x=>x.date===S.dayDate);
    let dlate=0;for(const x of dl){if(x.kind==='exam')continue;const a=attInfo(x);if(a.due)dlate++;}
    S._stats={live:0,exams:0,cancel:0,done:0,late:dlate};
    return agRow+dayBoardHTML(list,rows);
  }
  S._stats={live,exams,cancel,done,late};
  return agRow+daytabsHTML()+boardHTML(list,rows,'admin','Classe');
}
function teacherMain(){
  const ts=teachers();
  if(!ts.length) return emptyBox('Aucun enseignant inscrit','L’administration ajoute les enseignants dans le menu Personnel. Ils pourront ensuite voir leurs cours ici et prendre les présences.');
  const list=filterItems(weekItems(),'teacher');
  let panels='';
  if(isCurWeek()){
    const td=todayISO(), off=offDay(td), tl=list.filter(s=>s.date===td);
    panels+=`<section class="panel"><h2>Aujourd’hui</h2>${off?`<p class="help">${esc(off)}</p>`:tl.length?`<div class="list">${tl.map(s=>rowHTML(s,'teacher')).join('')}</div>`:`<p class="help">${W('Aucune séance','Aucun cours')} aujourd’hui.</p>`}</section>`;
  }
  const live=list.filter(s=>s.kind==='cours'&&!s.cancelled);
  let done=0;const late=[];
  for(const s of live){const a=attInfo(s);if(a.state==='done')done++;else if(a.due)late.push(s);}
  const p=pct(done,live.length)||0;
  panels+=`<section class="panel"><h2>Présences de la semaine</h2>
    <p class="big">${done}<span> / ${live.length}</span></p><div class="meter" role="img" aria-label="${p} % des ${W('séances','cours')}"><i style="width:${p}%"></i></div>
    <p class="help">${live.length?`${pl(done,W('séance complétée','cours complété'),W('séances complétées','cours complétés'))} sur ${live.length} cette semaine.`:W('Aucune séance cette semaine.','Aucun cours cette semaine.')}</p>
    ${late.length?`<h2 class="u-mt14">À rattraper</h2><div class="miss-list">${late.slice(0,5).map(s=>missRow(s,'teacher')).join('')}</div>${late.length>5?`<p class="help">Et ${late.length-5} autres.</p>`:''}`:''}</section>`;
  return `<div class="panels">${panels}</div>`+daytabsHTML()+boardHTML(list,[{name:W('Mes séances','Mes cours'),match:()=>true}],'teacher');
}
function nextSession(filter){
  const base=new Date(), nm=nowMin();
  for(let i=0;i<35;i++){
    const ss=sessionsOn(iso(addDays(base,i))).filter(filter).filter(s=>!s.cancelled&&(i>0||s.end>nm));
    if(ss.length) return {s:ss[0],i};
  }
  return null;
}
/* Examens planifiés (fiches) et séances « Examen » de l’horaire annuel, réunis. */
function sessionExamItems(){
  const out=[];
  for(const c of S.data.cours) for(const x of datedOf(c)){
    if(!(x.tags||[]).some(t=>t==='Examen'||t==='Reprise')) continue;
    if((c.annulees||[]).includes(`${x.date}@${x.id}`)||offDay(x.date)) continue;
    const a=toMin(x.debut), b=toMin(x.fin);
    out.push({kind:'exam',fromSess:true,rep:!(x.tags||[]).includes('Examen'),key:`${c.id}_${x.id}_${x.date}`,e:{id:'',titre:x.label&&x.label.toLowerCase()!==String(c.titre).toLowerCase()?'Examen '+x.label:'Examen',date:x.date,debut:x.debut,fin:x.fin,salle:x.salle||'',surveillant:''},c,date:x.date,start:a,end:b,grp:c.groupe,tch:tchOf(c,`${c.id}_${x.id}_${x.date}`),salle:String(x.salle||c.salle||'').trim()});
  }
  return out;
}
const allExamItems=()=>S.data.examens.filter(e=>!e.seance).map(examItem).concat(sessionExamItems());
const examAct=x=>x.fromSess?`data-act="sess-at" data-key="${esc(x.key)}" data-date="${x.date}"`:`data-act="exam" data-id="${esc(x.e.id)}"`;
function upcomingExams(filter,n){const t=todayISO();return allExamItems().filter(x=>!x.rep&&x.date>=t&&filter(x)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start).slice(0,n);}
function examRows(items,mode){
  return items.map(x=>`<button type="button" class="xm-mini" ${examAct(x)}>${xDate(x,x.rep?'rep':daysBetween(todayISO(),x.date)<=2?'hot':'')}<span class="xm-t"><b>${xTitle(x)}</b><small>${esc([x.c&&!x.rep&&x.e.titre&&x.e.titre!=='Examen'?x.e.titre:'',momentOf(x),mode==='student'?'':gName(x.grp)].filter(Boolean).join(' · '))}</small></span>${x.rep?'<span class="chip info">Reprise</span>':xWhen(x)}</button>`).join('');
}
function studentMain(){
  const gs=groups();
  if(!gs.length) return emptyBox('Aucune classe pour l’instant','L’horaire apparaîtra ici dès que l’administration aura créé les classes et leurs cours.');
  const gid=S.group, list=filterItems(weekItems(),'student');
  const nx=nextSession(s=>s.c.groupe===gid);
  let next=`<p class="help">${W('Aucune séance prévue','Aucun cours prévu')} dans les prochaines semaines.</p>`;
  if(nx){
    const s=nx.s, ongoing=nx.i===0&&s.start<=nowMin();
    const when=nx.i===0?'Aujourd’hui':nx.i===1?'Demain':dayLabel(parse(s.date));
    next=`<div class="next ${tone(s.c)}"><div class="row">${ongoing?'<span class="chip today">En cours</span>':`<span class="chip">${esc(when)}</span>`}${choreChip(s)}</div>
      <p class="nx-t">${codeOf(s.c)}${esc(s.c.titre)}</p><div class="nx-w">${ongoing?'En cours · ':''}${momentOf(s)}</div>
      <div class="muted">${esc([s.salle?'Local '+s.salle:'',tchNames(s)].filter(Boolean).join(' · '))}</div></div>`;
  }
  const ex=upcomingExams(x=>x.grp===gid,4);
  return `<div class="panels"><section class="panel"><h2>${W('Prochaine séance','Prochain cours')}</h2>${next}</section><section class="panel"><h2>Prochains examens</h2>${ex.length?`<div class="list">${examRows(ex,'student')}</div>`:'<p class="help">Aucun examen prévu.</p>'}</section></div>`
    +daytabsHTML()+boardHTML(list,[{name:gName(gid),match:()=>true}],'student');
}

/* ---------- Pages : classes ---------- */
const dis=()=>S.busy?' disabled':'';
function confirmBox(text,yesAct,id){return `<div class="confirm"><p>${text}</p><div class="row"><button class="btn sm danger" type="button" data-act="${yesAct}" data-id="${esc(id)}"${dis()}>Supprimer</button><button class="btn sm ghost" type="button" data-act="m-ask-no">Annuler</button></div></div>`;}
/* ---------- Classes : cartes, puis fiche de la classe en pleine page ---------- */
/* Avancement de l’année d’une classe : séances déjà passées sur toutes les séances à l’horaire */
function classProgress(gid){
  const t=todayISO();let total=0,done=0;
  for(const c of S.data.cours.filter(c=>c.groupe===gid)) for(const x of datedOf(c)){
    if((c.annulees||[]).includes(`${x.date}@${x.id}`)||offDay(x.date)) continue;
    total++;if(x.date<t)done++;
  }
  return {total,done,pct:total?Math.round(done/total*100):null};
}
const rateCls=r=>r==null?'':r>=presOk()?'ok':r>=presWarn()?'warn':'bad';
function classesPage(){
  if(S.pg.fiche) return classFiche();
  const st=S.pg, gs=groups(), ts=teachers(), per=st.period||'mois', [from,to]=periodRange(per);
  ensureTerm(from);
  const stats=studentStats(from,to), sess=S.termLoaded?sessionsBetween(from,to).filter(s=>!s.cancelled&&isPast(s)):[];
  const add=st.adding?`<section class="panel cl-add"><form class="inline-add" data-form="m-add-group"><label class="field"><span>Nom de la nouvelle classe</span><input id="m-gname" maxlength="60" placeholder="Ex. Classe 124" autocomplete="off"></label><button class="btn primary" type="submit"${dis()}>Ajouter</button><button class="btn ghost" type="button" data-act="m-adding">Annuler</button></form></section>`:'';
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${gs.length}</b>${gs.length>1?'classes':'classe'}</span><span><b>${S.data.eleves.length}</b>${S.data.eleves.length>1?'élèves':'élève'}</span></p><span class="grow"></span>${periodSeg(per)}${isAdmin()&&!st.adding?`<button class="btn primary" type="button" id="m-add-open" data-act="m-adding">${icon('plus')}Ajouter une classe</button>`:''}</div>`;
  if(!gs.length) return tb+add+(st.adding?'':emptyBox('Aucune classe pour l’instant','Ajoutez une classe, puis inscrivez ses élèves et planifiez ses cours.'));
  const rows=gs.map(g=>{
    const x=classAtt(g.id,from,to,stats,sess), pr=classProgress(g.id), pid=principalOf(g.id), c=rateCls(x.rate), n=x.els.length;
    const num=String(g.nom).replace(/^(Classe|Groupe)\s+/i,'').slice(0,4);
    const prin=isAdmin()?`<label class="vh" for="m-pr-${esc(g.id)}">${esc('Enseignant principal de '+g.nom)}</label><select id="m-pr-${esc(g.id)}" data-gp="${esc(g.id)}"${dis()}><option value="">Aucun enseignant principal</option>${ts.map(t=>`<option value="${esc(t.id)}"${g.principal===t.id?' selected':''}>${esc(t.nom)}</option>`).join('')}</select>`:pid?`<b>${esc(tName(pid))}</b>`:'<b class="none-t">Aucun</b>';
    const rate=!S.termLoaded?'<b class="none">…</b>':x.rate==null?'<b class="none">—</b>':`<b>${x.rate} %</b><div class="meter ${c}" aria-hidden="true"><i style="width:${x.rate}%"></i></div><small class="cl-basis">${x.done} ${W('séances prises','cours pris')} sur ${x.past}</small>`;
    const adv=pr.total?`<b>${pr.pct} %</b><div class="meter" aria-hidden="true"><i style="width:${pr.pct}%"></i></div>`:'<b class="none">—</b>';
    const state=!n?'<span class="chip off">Aucun élève</span>':!S.termLoaded?'':x.missing.length?`<span class="chip warn" title="${esc(pl(x.missing.length,W('séance sans présences','cours sans présences'),W('séances sans présences','cours sans présences')))}">${x.missing.length} à rattraper</span>`:x.past?'<span class="chip ok">À jour</span>':'';
    return `<div class="cl-row cl-cols" id="cl-${esc(g.id)}" data-act="class" data-id="${esc(g.id)}">${rowOpen(`data-act="class" data-id="${esc(g.id)}"`,'Ouvrir '+g.nom)}
      <div class="cl-c"><span class="cl-num" aria-hidden="true">${esc(num)}</span><span class="cl-name"><b>${esc(g.nom)}</b>${g.description?`<small>${esc(g.description)}</small>`:''}</span></div>
      <div class="cl-prin" data-act="stop" data-l="Enseignant principal">${pid?avHTML(tName(pid),photoOf(pid)):'<span class="av none" aria-hidden="true">?</span>'}${prin}</div>
      <div class="cl-n${n?'':' zero'}" data-l="Élèves">${n}</div>
      <div class="cl-big cl-rate ${c}" data-l="Présence">${rate}</div>
      <div class="cl-big cl-adv" data-l="Avancement">${adv}</div>
      <div class="cl-st" data-l="Suivi des présences">${state}</div>
      <div class="cl-go"><button class="btn sm" type="button" data-act="see-group" data-id="${esc(g.id)}" title="Voir l’horaire" aria-label="${esc('Horaire de '+g.nom)}">${icon('cal')}<span class="cl-go-t">Horaire</span></button>${icon('right')}</div>
    </div>`;
  }).join('');
  const hd='<div class="cl-hd cl-cols" aria-hidden="true"><span>Classe</span><span>Enseignant principal</span><span class="n">Élèves</span><span>Présence</span><span class="cl-adv">Avancement</span><span>Suivi</span><span></span></div>';
  return tb+add+`<div class="cl-list">${hd}${rows}</div>`;
}
function classFiche(){
  const g=byId(S.data.groupes,S.pg.fiche);
  // une classe qui vient d’être ajoutée arrive un instant plus tard
  if(!g&&S.pg.justAdded===S.pg.fiche) return '<p class="help">Ouverture de la classe…</p>';
  if(!g){S.pg.fiche=null;return classesPage();}
  if(S.pg.justAdded===g.id) S.pg.justAdded=null;
  const list=groups(), ts=teachers(), per=S.pg.period||'mois', [from,to]=periodRange(per);
  ensureTerm(from);
  const stats=studentStats(from,to), sess=S.termLoaded?sessionsBetween(from,to).filter(s=>!s.cancelled&&isPast(s)):[], x=classAtt(g.id,from,to,stats,sess), els=x.els;
  const cs=S.data.cours.filter(c=>c.groupe===g.id).sort((a,b)=>collator.compare(a.code||'',b.code||'')||collator.compare(a.titre||'',b.titre||''));
  const pr=classProgress(g.id), ex=upcomingExams(y=>y.grp===g.id,1)[0], pid=principalOf(g.id);
  const numOf=y=>String(y.nom).replace(/^(Classe|Groupe)\s+/i,'').slice(0,4);
  const item=y=>`<span class="fl-row"><span class="cl-num sm" aria-hidden="true">${esc(numOf(y))}</span><span class="fl-txt"><span class="fl-name">${esc(y.nom)}</span><span class="fl-sub">${pl(studentsOf(y.id).length,'élève','élèves')}${principalOf(y.id)?' · '+esc(shortName(tName(principalOf(y.id)))):''}</span></span></span>`;
  const chips=`${g.description?`<span class="chip off">${esc(g.description)}</span>`:''}<span class="chip ${pid?'k0':'off'}">${pid?'Enseignant principal · '+esc(tName(pid)):'Sans enseignant principal'}</span>`;
  const curTab=S.pg.tab||'eleves', actions=`${curTab==='eleves'||curTab==='rattraper'?periodSeg(per):''}<button class="btn sm" type="button" data-act="see-group" data-id="${esc(g.id)}">${icon('cal')}Voir l’horaire</button><button class="btn sm" type="button" id="cl-print" data-act="pr-open" data-g="${esc(g.id)}">${icon('print')}Imprimer</button>`;
  const stat=[['Élèves',String(els.length),''],['Présence',!S.termLoaded?'…':x.rate==null?'—':x.rate+' %',rateCls(x.rate)],['À rattraper',String(x.missing.length),x.missing.length?'warn':''],['Avancement',pr.pct==null?'—':pr.pct+' %',''],['Prochain examen',ex?esc(dn(parse(ex.date))+' '+fMonthS.format(parse(ex.date))):'Aucun','']];
  const head=ficheHead(g.nom,chips,actions,stat,`<span class="cl-num lg" aria-hidden="true">${esc(numOf(g))}</span>`);
  const content=tab=>{
    if(tab==='examens') return classExamsTab(g);
    if(tab==='rattraper') return !S.termLoaded?'<section class="panel"><p class="help">Chargement des présences…</p></section>':!els.length?'<section class="panel"><p class="help">Aucun élève dans cette classe : il n’y a pas de présences à prendre.</p></section>':x.missing.length?`<div class="st-bar"><p class="summary"><span class="need"><b>${x.missing.length}</b>${x.missing.length>1?W('séances sans présences','cours sans présences'):W('séance sans présences','cours sans présences')}</span></p></div><div class="cl-list miss-list">${x.missing.map(missRow).join('')}</div>`:'<div class="cl-list"><p class="miss-ok"><span class="chip ok">À jour</span>Toutes les présences de la période sont prises.</p></div>';
    if(tab==='cours'){
      const A=acad(), mods=cs.filter(c=>!isActivity(c)), acts=cs.filter(isActivity);
      const tbl=(list,name,act)=>`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${name}</th><th class="num">${A?(act?'Jours':'Séances'):'Périodes'}</th><th class="num">Heures</th><th>${A?(act?'Responsable':'Chargé de cours'):'Enseignant'}</th><th>Local</th><th><span class="vh">Actions</span></th></tr></thead><tbody>${list.map(c=>`<tr><td><span class="row u-g6-nw">${c.code?`<span class="chip ${tone(c)}">${esc(c.code)}</span>`:''}<b>${esc(c.titre)}</b></span></td><td class="num">${courseLoad(c).label}</td><td class="num">${courseLoad(c).hours}</td><td>${A&&!act?(c.enseignant&&byId(S.data.enseignants,c.enseignant)?esc(tName(c.enseignant)):'<span class="muted">À choisir</span>'):`<select data-assign="${esc(c.id)}" aria-label="${esc((A?'Responsable de ':'Enseignant de ')+c.titre)}"${dis()}><option value="">À assigner</option>${ts.map(t=>`<option value="${esc(t.id)}"${c.enseignant===t.id?' selected':''}>${esc(t.nom)}</option>`).join('')}</select>`}</td><td>${esc(c.salle||'—')}</td><td class="num">${A&&modOf(c)?`<button class="btn sm ghost" type="button" data-act="module" data-id="${esc(modOf(c).code)}" data-g="${esc(g.id)}">Ouvrir</button>`:`<button class="btn sm ghost" type="button" data-act="edit-course" data-id="${esc(c.id)}">Modifier</button>`}</td></tr>`).join('')}</tbody></table></div>`;
      return `<section class="panel">${mods.length?tbl(mods,A?'Module':'Cours'):`<p class="help">${A?'Aucun module pour cette classe.':'Aucun cours pour cette classe.'}</p>`}
        ${acts.length?`<h3 class="fiche-h3">Activités</h3>${tbl(acts,'Activité',true)}`:''}
        ${isAdmin()?`<div class="row u-mt12"><button class="btn sm" type="button" data-act="new-course" data-g="${esc(g.id)}">${icon('plus')}${A?'Ajouter une séance à '+esc(g.nom):'Planifier un cours pour '+esc(g.nom)}</button>${A?`<button class="btn sm" type="button" id="cp-open" data-act="pg-set" data-k="cpo" data-v="${S.pg.cpo?'':'1'}" aria-expanded="${!!S.pg.cpo}">Copier l’horaire d’une autre classe</button>`:''}</div>${A&&S.pg.cpo?copyPanel(g):''}`:''}</section>`;
    }
    if(tab==='reglages'){
      const conf=S.pg.ask===g.id;
      return `<div class="fiche-two"><section class="panel"><h2>La classe</h2><form class="stackf" data-form="m-save-group" data-g="${esc(g.id)}">
          <label class="field"><span>Nom</span><input id="m-gnom" value="${esc(g.nom)}" maxlength="60" autocomplete="off"></label>
          <label class="field"><span>Description</span><input id="m-gdesc" value="${esc(g.description||'')}" maxlength="120" placeholder="Ex. Intervention en sécurité incendie" autocomplete="off"></label>
          <label class="field"><span>Enseignant principal</span><select id="m-pr-fiche" data-gp="${esc(g.id)}"${dis()}><option value="">Aucun</option>${ts.map(t=>`<option value="${esc(t.id)}"${g.principal===t.id?' selected':''}>${esc(t.nom)}</option>`).join('')}</select></label>
          <div class="row"><button class="btn primary" type="submit"${dis()}>Enregistrer</button></div></form></section>
        <section class="panel"><h2>Supprimer la classe</h2><p class="help">Ses ${pl(els.length,'élève est retiré','élèves sont retirés')} de l’école. ${W('Ses séances','Ses cours')} restent à l’horaire, sans classe.</p>
          ${conf?confirmBox(`Supprimer ${esc(g.nom)} et ${pl(els.length,'élève','élèves')} ?`,'m-del-g',g.id):`<div class="row u-mt10"><button class="btn sm danger" type="button" data-act="m-ask" data-id="${esc(g.id)}"${dis()}>Supprimer la classe</button></div>`}</section></div>`;
    }
    const ev=S.pg.enrol, enrol=isAdmin()&&(ev===g.id?true:ev==='non:'+g.id?false:!els.length);
    const nOf=e=>e.numero!=null&&e.numero!==''&&!isNaN(+e.numero)?+e.numero:1e9;
    const sorted=els.slice().sort((a,b)=>nOf(a)-nOf(b)||collator.compare(a.nom||'',b.nom||''));
    let nA=0,nR=0;for(const e of els){const s=stats[e.id];if(s){if(s.A+s.M)nA++;if(s.R)nR++;}}
    const bar=`<div class="st-bar"><p class="summary"><span><b>${els.length}</b>${els.length>1?'élèves':'élève'}</span>${els.length&&S.termLoaded?`<span class="${nA?'need':''}"><b>${nA}</b>${nA>1?'avec absences':'avec absence'}</span><span><b>${nR}</b>${nR>1?'avec retards':'avec retard'}</span>`:''}</p><span class="grow"></span>${isAdmin()&&!enrol?`<button class="btn primary" type="button" id="m-enrol-open" data-act="pg-set" data-k="enrol" data-v="${esc(g.id)}">${icon('plus')}Inscrire des élèves</button>`:''}</div>`;
    const form=enrol?`<section class="panel st-enrol"><form data-form="m-add-els" data-g="${esc(g.id)}"><label class="field"><span>Nouveaux élèves de ${esc(g.nom)} — un élève par ligne</span><textarea id="m-bulk-${esc(g.id)}" rows="5" placeholder="Prénom Nom"></textarea></label><p class="help u-m6-0-10">Écrivez les noms, collez une liste (les cellules copiées d’Excel fonctionnent) ou choisissez un fichier CSV. Colonnes reconnues : numéro, nom (ou prénom et nom), courriel, téléphone. La première ligne peut contenir les titres.</p><input type="file" id="m-file-${esc(g.id)}" data-imp="${esc(g.id)}" accept=".csv,.txt,.tsv,text/csv,text/plain" hidden><div class="row"><button class="btn primary" type="submit"${dis()}>Inscrire</button><button class="btn" type="button" id="m-file-btn" data-act="m-file" data-g="${esc(g.id)}">${icon('up')}Choisir un fichier</button>${els.length?`<button class="btn ghost" type="button" data-act="pg-set" data-k="enrol" data-v="non:${esc(g.id)}">Annuler</button>`:''}</div></form></section>`:'';
    if(!els.length) return bar+form+(enrol?'':'<section class="panel"><p class="help">Aucun élève pour l’instant.</p></section>');
    const rows=sorted.map(e=>{const s=stats[e.id],r=rateOf(s),a=s?s.A+s.M:0,rt=s?s.R:0;
      const rate=!S.termLoaded?'<b class="none">…</b>':r==null?'<b class="none">—</b>':`<b>${r} %</b><div class="meter ${rateCls(r)}" aria-hidden="true"><i style="width:${r}%"></i></div>`;
      const del=isAdmin()?`<button type="button" class="x" data-act="m-del-el" data-id="${esc(e.id)}" aria-label="${esc('Retirer '+e.nom)}" title="Retirer de la classe"${dis()}>×</button>`:'', open=`data-act="student" data-id="${esc(e.id)}"`;
      return `<div class="st-row st-cols" ${open}${del?'':` tabindex="0" role="button" aria-label="${esc('Ouvrir la fiche de '+e.nom)}"`}>${del?rowOpen(open,'Ouvrir la fiche de '+e.nom):''}
        <span class="st-num" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span>
        <div class="st-name"><b>${esc(e.nom)}</b>${e.fonction?`<span class="role-chip">${esc(e.fonction)}</span>`:''}</div>
        <div class="cl-big st-rate ${rateCls(r)}" data-l="Présence">${rate}</div>
        <div class="st-n st-a ${a?'bad':'zero'}" data-l="Absences">${a}</div>
        <div class="st-n st-r ${rt?'warn':'zero'}" data-l="Retards">${rt}</div>
        <div class="st-x">${del}</div>
      </div>`;}).join('');
    return bar+form+`<div class="cl-list st-list"><div class="st-hd st-cols" aria-hidden="true"><span>N°</span><span>Élève</span><span>Présence</span><span class="n">Absences</span><span class="n">Retards</span><span></span></div>${rows}</div>`;
  };
  return ficheShell('classes',list,g,item,head,[['eleves','Élèves'],['rattraper',`À rattraper${x.missing.length?' · '+x.missing.length:''}`],['examens','Examens'],['cours',acad()?'Modules':'Cours'],['reglages','Réglages']],content);
}

function courseLoad(c){
  const w=activeSlots(c).length, dated=datedOf(c), ann=c.annulees||[];
  const mins=dated.reduce((n,x)=>n+(ann.includes(`${x.date}@${x.id}`)?0:sessMinutes(x)),0), h=Math.round(mins/60);
  const label=w&&!dated.length?`${w} / sem.`:dated.length?String(dated.length)+(w?` + ${w} / sem.`:''):'—';
  const hp=heuresOf(c), hours=hp?`<span class="chip ${h>=hp?'ok':h>=hp*0.8?'warn':'bad'}" title="Heures planifiées / heures prévues au programme">${h} / ${hp} h</span>`:dated.length?`${h} h`:'—';
  return {label,hours};
}

/* Rôle d’un élève dans sa classe : capitaine ou lieutenant (couleur de sa carte et de son étiquette) */
/* Le grade d’un élève : sa place dans la liste des grades (Paramètres > Élèves), -1 s’il n’en a pas ;
   « Lieutenant » seul retrouve « Lieutenant 1 » (même premier mot). Sa couleur sert aux cartes et aux étiquettes. */
const gradeIdx=f=>{const x=String(f||'').trim().toLowerCase();if(!x)return -1;const gs=gradesL();let i=gs.findIndex(g=>g.nom.toLowerCase()===x);
  if(i<0){const w=x.split(/\s+/)[0];i=gs.findIndex(g=>g.nom.toLowerCase().split(/\s+/)[0]===w);}return i;};
const fnKind=f=>{const i=gradeIdx(f);return i<0?'':gradesL()[i].c||'gris';};
/* ---------- Pages : élèves ---------- */
/* Notes d’un élève, d’après les résultats d’examens : moyenne des notes en %, examens réussis, examens à reprendre */
function studentNotes(){
  const out={};
  for(const d of Object.values(S.data.resultats||{})){
    const r=(d&&d.resultats)||{}, p=(d&&d.pct)||{};
    for(const [id,v] of Object.entries(r)){
      if(!v) continue;
      const o=out[id]||(out[id]={sum:0,np:0,ok:0,tot:0,todo:0});
      o.tot++;if(v==='reussi'||v==='reprise')o.ok++;if(v==='echec'||v==='absent')o.todo++;
      const x=p[id];if(x!=null&&x!==''&&!isNaN(+x)){o.sum+=+x;o.np++;}
    }
  }
  for(const o of Object.values(out)) o.avg=o.np?Math.round(o.sum/o.np):null;
  return out;
}
/* Ordre des grades : celui de la liste, puis les autres fonctions, puis sans grade */
const gradeRank=f=>{const x=String(f||'').trim();if(!x)return 999;const i=gradeIdx(x);return i<0?500:i;};
/* Nom de famille d’abord (« Beaulieu Alexandre ») pour trier par nom */
const famKey=n=>{const p=String(n||'').trim().split(/\s+/);return p.length>1?p.slice(1).join(' ')+' '+p[0]:String(n||'');};
const EL_SORTS=[['num','numéro'],['nom','nom'],['classe','classe'],['grade','grade'],['note-d','note ↓'],['note-a','note ↑'],['pres','présence ↑']];
/* Filtre « Afficher » : un grade (g0, g1… dans l’ordre de la liste), sans grade, ou un état des notes */
const elFilters=()=>gradesL().map((g,i)=>['g'+i,g.nom]).concat([['none','Sans grade'],['sous','Moyenne sous le seuil'],['rep','Examens à reprendre']]);
function studentsPage(){
  if(S.pg.fiche) return studentFiche();
  const st=S.pg, q=String(st.q||'').trim().toLowerCase(), g=st.g||'';
  const per=st.period||'mois', [from,to]=periodRange(per);
  ensureTerm(from);
  const stats=studentStats(from,to);
  const ff=elFilters().some(x=>x[0]===st.ff)?st.ff:'', fg=/^(g\d+|none)$/.test(ff)?ff:'', fn=['sous','rep'].includes(ff)?ff:'', so=EL_SORTS.some(x=>x[0]===st.so)?st.so:'num', notes=studentNotes(), sl=seuil();
  let els=sortElsByClass(S.data.eleves);
  if(g) els=els.filter(e=>e.groupe===g);
  if(q) els=els.filter(e=>String(e.nom||'').toLowerCase().includes(q));
  if(fg) els=els.filter(e=>fg==='none'?gradeIdx(e.fonction)<0:gradeIdx(e.fonction)===+fg.slice(1));
  if(fn==='sous') els=els.filter(e=>notes[e.id]&&notes[e.id].avg!=null&&notes[e.id].avg<sl);
  if(fn==='rep') els=els.filter(e=>notes[e.id]&&notes[e.id].todo>0);
  /* tri : à égalité, l’ordre habituel (classe, puis numéro) départage */
  const base=new Map(els.map((e,i)=>[e.id,i])), avg=e=>notes[e.id]&&notes[e.id].avg!=null?notes[e.id].avg:null, pr=e=>rateOf(stats[e.id]);
  const last=(x,y,f)=>x==null&&y==null?0:x==null?1:y==null?-1:f(x,y);
  const cmp={nom:(a,b)=>collator.compare(famKey(a.nom),famKey(b.nom)),classe:(a,b)=>collator.compare(gName(a.groupe),gName(b.groupe)),grade:(a,b)=>gradeRank(a.fonction)-gradeRank(b.fonction),
    'note-d':(a,b)=>last(avg(a),avg(b),(x,y)=>y-x),'note-a':(a,b)=>last(avg(a),avg(b),(x,y)=>x-y),pres:(a,b)=>last(pr(a),pr(b),(x,y)=>x-y)}[so];
  if(cmp) els=[...els].sort((a,b)=>cmp(a,b)||base.get(a.id)-base.get(b.id));
  const tb=`<div class="toolbar"><input class="search" id="s-q" type="search" placeholder="Rechercher un élève" aria-label="Rechercher un élève" autocomplete="off" value="${esc(S.pg.q||'')}"><select id="s-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${g===x.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select><select id="s-ff" aria-label="Afficher"><option value="">Tous les élèves</option><optgroup label="Grade">${elFilters().filter(x=>/^(g\d+|none)$/.test(x[0])).map(([k,l])=>`<option value="${k}"${ff===k?' selected':''}>${esc(l)}</option>`).join('')}</optgroup><optgroup label="Notes (seuil ${sl} %)">${elFilters().filter(x=>x[0]==='sous'||x[0]==='rep').map(([k,l])=>`<option value="${k}"${ff===k?' selected':''}>${l}</option>`).join('')}</optgroup></select><select id="s-so" aria-label="Trier par">${EL_SORTS.map(([k,l])=>`<option value="${k}"${so===k?' selected':''}>Tri : ${l}</option>`).join('')}</select>${periodSeg(per)}<span class="grow"></span><button class="btn" type="button" id="st-import" data-act="st-import" title="Importer une liste" aria-label="Importer une liste">${icon('up')}<span class="t-long">Importer une liste</span></button><button class="btn primary" type="button" data-act="new-student">${icon('plus')}<span class="t-long">Ajouter un élève</span><span class="t-short">Ajouter</span></button></div>`;
  if(!S.data.eleves.length) return tb+emptyBox('Aucun élève inscrit','Ajoutez des élèves un à la fois ici, ou collez une liste complète dans le menu Classes.');
  const body=els.map(e=>{const s=stats[e.id], r=rateOf(s);
    const a=s?s.A+s.M:0, rt=s?s.R:0, cls=rateCls(r);
    const fk=fnKind(e.fonction);
    return `<tr class="row-link" data-act="student" data-id="${esc(e.id)}"${fk?` data-fn="${fk}"`:''}><td><span class="tb-who"><span class="st-num sm" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span><span><button class="link" type="button" data-act="student" data-id="${esc(e.id)}">${esc(e.nom)}</button>${e.fonction?`<span class="role-chip${fk?' rc-'+fk:''}">${esc(e.fonction)}</span>`:''}</span></span></td><td class="tb-cls"><span class="tb-who"><span class="cl-num sm" aria-hidden="true">${esc(String(gName(e.groupe)).replace(/^(Classe|Groupe)\s+/i,'').slice(0,4))}</span><span class="muted sm">${esc(gName(e.groupe))}</span></span></td><td class="tb-top">${r==null?'<span class="muted tb-empty">—</span>':`<div class="cl-big tb-rate ${cls}"><b>${r} %</b><div class="meter ${cls}" aria-hidden="true"><i style="width:${r}%"></i></div></div>`}</td><td class="num" data-l="Note">${avg(e)!=null?`<span class="tb-n${avg(e)<sl?' bad':''}">${avg(e)} %</span>`:'<span class="muted tb-empty">—</span>'}</td><td class="num" data-l="Absences"><span class="tb-n ${a?'bad':'zero'}">${a}</span></td><td class="num" data-l="Retards"><span class="tb-n ${rt?'warn':'zero'}">${rt}</span></td><td class="tb-tel ie-cell">${e.telephone?esc(e.telephone):'<span class="muted tb-empty">—</span>'}${ieBtn('el-tel',e.id)}</td></tr>`;}).join('');
  return tb+`<p class="summary"><span><b>${els.length}</b>${els.length>1?'élèves':'élève'}</span><span>Présences comptées depuis le ${esc(longDate(parse(from)))}</span>${S.termLoaded?'':'<span>Chargement des présences…</span>'}</p>
    <div class="tbl-wrap"><table class="tbl stack st-cards"><thead><tr><th>Élève</th><th>Classe</th><th>Présence</th><th class="num" title="Moyenne des notes d’examens en %">Note</th><th class="num">Absences</th><th class="num">Retards</th><th>Téléphone</th></tr></thead><tbody>${body||'<tr><td colspan="7" class="muted">Aucun élève ne correspond à la recherche ou aux filtres.</td></tr>'}</tbody></table></div>`;
}

/* ---------- Photos de profil (élèves et personnel) ----------
   Gardée dans la fiche de la personne (eleves/<id>.photo, enseignants/<id>.photo) : une image JPEG carrée de 240 px,
   recadrée au centre et allégée dans le navigateur (une quinzaine de Ko). L’administration la choisit en cliquant
   sur la photo (ou les initiales) de la fiche, ou dans « Modifier » ; sans photo, les initiales restent. */
const PH_COL={eleve:'eleves',staff:'enseignants'};
const photoOf=id=>{const p=byId(S.data.eleves,id)||byId(S.data.enseignants,id);return (p&&p.photo)||'';};
const canPhoto=()=>isAdmin()&&S.conn==='shared'&&!S.archive;
/* La photo (ou les initiales) ; pour l’administration, un clic choisit une image (l’appareil photo sur un téléphone) */
const photoPick=(kind,p,cls)=>{
  const av=avHTML(p.nom,p.photo||'',cls), lbl=(p.photo?'Changer la photo de ':'Ajouter une photo de ')+(p.nom||'');
  return canPhoto()&&p.id?`<label class="ph-pick" title="${esc(p.photo?'Changer la photo':'Ajouter une photo')}">${av}<span class="ph-cam" aria-hidden="true">${icon('cam')}</span><input type="file" accept="image/*" class="vh" data-photo="${kind}" data-id="${esc(p.id)}" aria-label="${esc(lbl)}"></label>`:av;
};
/* Dans « Modifier » : la photo, puis Changer / Retirer (enregistré tout de suite, sans attendre le bouton du formulaire) */
const photoRow=(kind,p)=>!p?'':`<div class="ph-row">${photoPick(kind,p,'lg')}<div><b>Photo</b><p class="help">${canPhoto()?(p.photo?'Cliquez sur la photo pour la changer.':'Cliquez sur les initiales pour choisir une photo.'):'Seule l’administration peut changer la photo.'}</p>${p.photo&&canPhoto()?`<button class="btn sm ghost" type="button" data-act="photo-del" data-kind="${kind}" data-id="${esc(p.id)}">Retirer la photo</button>`:''}</div></div>`;
function readPhoto(file){
  return new Promise((ok,ko)=>{
    if(!file||!/^image\//.test(file.type)) return ko(new Error('Choisissez une image (photo JPEG, PNG…).'));
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{
      const n=240, w=img.naturalWidth, h=img.naturalHeight, s=Math.min(w,h), c=document.createElement('canvas'), x=c.getContext('2d');
      c.width=c.height=n;x.fillStyle='#FFFFFF';x.fillRect(0,0,n,n);x.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,n,n);
      URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.82));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);ko(new Error('Cette image ne peut pas être lue.'));};
    img.src=url;
  });
}
async function setPhoto(kind,id,data){
  if(!PH_COL[kind]||!id) return;
  await write(()=>col(PH_COL[kind]).doc(id).update({photo:data||''}),data?'Photo enregistrée':'Photo retirée');
  render();
}
document.addEventListener('change',async ev=>{
  const t=ev.target;if(!t||!t.dataset||!t.dataset.photo) return;
  const f=t.files&&t.files[0], kind=t.dataset.photo, id=t.dataset.id;t.value='';if(!f) return;
  try{await setPhoto(kind,id,await readPhoto(f));}catch(err){toast(err.message,'bad');}
});

/* ---------- Fiches en pleine page (élèves et personnel) ----------
   Une liste à gauche pour passer d’une personne à l’autre, « Précédent / Suivant » (ou ← →),
   et « Retour à la liste » (ou Échap) qui revient à l’endroit où l’on était. */
const studentList=()=>{
  const q=String(S.pg.q||'').trim().toLowerCase(), g=S.pg.g||'';
  let els=sortElsByClass(S.data.eleves);
  if(g) els=els.filter(e=>e.groupe===g);
  if(q) els=els.filter(e=>String(e.nom||'').toLowerCase().includes(q));
  return els;
};
function openFiche(page,id){
  const from=S.page===page?(S.pg.from||null):S.page;
  if(S.page!==page){
    S.page=page;S.pg={};
    if(page==='eleves'){const e=byId(S.data.eleves,id);if(e&&from==='classes')S.pg.g=e.groupe;}
    if(page==='eleves'||page==='classes')ensureTerm();
  }else if(!S.pg.fiche) S.pg.listY=window.scrollY;
  S.pg.fiche=id;S.pg.from=from;S.dr=null;
  render();window.scrollTo({top:0});
}
function closeFiche(){
  const from=S.pg.from, y=S.pg.listY||0;
  if(from&&from!==S.page){goPage(from);return;}
  S.pg.fiche=null;render();window.scrollTo({top:y});
}
function ficheStep(d){
  const list=S.page==='eleves'?studentList():S.page==='classes'?groups():S.page==='modules'?modList():staff(), i=list.findIndex(x=>x.id===S.pg.fiche), n=list[i+d];
  if(n){S.pg.fiche=n.id;render();window.scrollTo({top:0});const b=$(d<0?'#fi-prev':'#fi-next');if(b&&!b.disabled)b.focus({preventScroll:true});}
}
const ageOf=d=>{if(!d)return null;const b=parse(d),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate()))a--;return a>=0&&a<120?a:null;};
const acctOfRef=id=>S.data.comptes.find(a=>a.ref===id&&!a.exemple)||S.data.comptes.find(a=>a.ref===id)||null;
function ficheShell(kind,list,cur,listItem,head,tabs,content){
  const i=list.findIndex(x=>x.id===cur.id), prev=list[i-1], next=list[i+1];
  const from=S.pg.from&&S.pg.from!==S.page?S.pg.from:null;
  const backLbl=from==='classes'?'Retour aux classes':kind==='eleves'?'Retour à la liste des élèves':kind==='classes'?'Retour aux classes':kind==='modules'?'Retour aux modules':'Retour à la liste du personnel';
  const filt=kind==='eleves'?`<div class="fl-tools"><input class="search" id="s-q" type="search" placeholder="Rechercher" aria-label="Rechercher un élève" autocomplete="off" value="${esc(S.pg.q||'')}"><select id="s-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${S.pg.g===x.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select></div>`:'';
  const nav=`<div class="fiche-nav"><button class="btn sm" type="button" id="fi-back" data-act="fi-back">${icon('left')}${backLbl}</button><span class="grow"></span>
    ${i>=0?`<span class="muted sm">${i+1} sur ${list.length}</span>`:''}
    <button class="btn sm" type="button" id="fi-prev" data-act="fi-step" data-d="-1"${prev?` title="${esc(prev.nom)} (←)"`:' disabled'}>${icon('left')}<span class="fi-lbl">${prev?esc(prev.nom):'Précédent'}</span></button>
    <button class="btn sm" type="button" id="fi-next" data-act="fi-step" data-d="1"${next?` title="${esc(next.nom)} (→)"`:' disabled'}><span class="fi-lbl">${next?esc(next.nom):'Suivant'}</span>${icon('right')}</button></div>`;
  const tab=S.pg.tab&&tabs.some(t=>t[0]===S.pg.tab)?S.pg.tab:tabs[0][0];
  const tabBar=`<div class="seg fiche-tabs" role="group" aria-label="Sections de la fiche">${tabs.map(([k,l])=>`<button type="button" id="fi-tab-${k}" data-act="fi-tab" data-v="${k}" aria-pressed="${k===tab}">${l}</button>`).join('')}</div>`;
  return `<div class="fiche"><aside class="fiche-list" aria-label="${kind==='eleves'?'Élèves':kind==='classes'?'Classes':kind==='modules'?'Modules':'Personnel'}">${filt}<ul>${list.map(x=>`<li><button type="button" class="fl-item" id="fl-${esc(x.id)}" data-act="${kind==='eleves'?'student':kind==='classes'?'class':kind==='modules'?'module':'staff'}" data-id="${esc(x.id)}" aria-current="${x.id===cur.id}">${listItem(x)}</button></li>`).join('')||'<li class="muted sm u-p12">Aucun résultat.</li>'}</ul></aside>
    <div class="fiche-main">${nav}${head}${tabBar}<div class="fiche-body">${content(tab)}</div></div></div>`;
}
/* Compte de la personne, affiché dans l’en-tête de sa fiche */
function acctChip(id){
  const a=acctOfRef(id);
  if(!a) return '<span class="chip off" id="fi-acct-chip" title="La personne ne peut pas encore se connecter à son horaire.">Sans compte</span>';
  const p=a.exemple?null:profOf(a.id);
  if(!a.exemple) needProfiles([a.id]);
  const who=a.exemple?'compte d’exemple':((p&&p.name)||(siteMode()?'compte du site':'accès claude.ai'));
  return `<span class="chip ok" id="fi-acct-chip" title="${esc('Compte '+ROLE_LBL[a.role]+(a.maj?' · mis à jour le '+longDate(new Date(a.maj)):''))}">Compte ${esc(ROLE_LBL[a.role].toLowerCase())} · ${esc(who)}</span>`;
}
function acctBtn(id,role){
  const a=acctOfRef(id);
  return a?`<button class="btn sm" type="button" id="fi-acct-btn" data-act="ac-edit" data-id="${esc(a.id)}">Modifier le compte</button>`
    :`<button class="btn sm" type="button" id="fi-acct-btn" data-act="fi-acct" data-role="${role}" data-id="${esc(id)}"${dis()}>${icon('plus')}Créer son compte</button>`;
}

/* En-tête : identité, actions, puis quelques chiffres clés */
const ficheHead=(name,chips,actions,stats,av)=>`<section class="panel fiche-head"><div class="fh-top">${av||avHTML(name,'','lg')}<div class="prof-id"><h2 id="fi-name">${esc(name)}</h2>${chips?`<div class="prof-chips">${chips}</div>`:''}</div><div class="fiche-act">${actions}</div></div>
  <dl class="fh-stats">${stats.map(([k,v,cls])=>`<div><dt>${k}</dt><dd${cls?` class="${cls}"`:''}>${v}</dd></div>`).join('')}</dl></section>`;
const rows=items=>items.length?`<ul class="plist">${items.join('')}</ul>`:'';

/* Fiche d’un élève : une chemise de dossier.
   En haut, des intercalaires (Identité, Présences, Examens, Équipement, Documents, Suivi) ; dans la chemise, une feuille :
   l’en-tête (classe, numéro, nom, « Modifier » et « ⋯ »), puis le contenu de l’intercalaire. Sur « Identité », la photo
   d’identité et les renseignements en formulaire. « Retour », « n sur N » et « Précédent / Suivant » (ou ← →) sont dans l’en-tête de la page. */
const DOCS_ADM=[['naiss','Certificat de naissance (grand format)'],['dip','Diplôme d’études secondaires ou dernier relevé de notes'],['cv','Curriculum vitae'],['permis','Permis de conduire'],['sante','Déclaration de bonne santé'],['opto','Rapport d’optométriste'],['embarc','Carte de conducteur d’embarcation de plaisance']];
const DOS_TABS=[['identite','Identité'],['presences','Présences'],['examens','Examens'],['equipement','Équipement'],['documents','Documents'],['suivi','Suivi']];
function studentFiche(){
  const e=byId(S.data.eleves,S.pg.fiche);
  if(!e){S.pg.fiche=null;return studentsPage();}
  ensureTerm(yearStart());
  const list=studentList(), i=list.findIndex(x=>x.id===e.id), prev=list[i-1], next=list[i+1], fk=fnKind(e.fonction), ac=acctOfRef(e.id);
  const s=studentStats(yearStart(),todayISO())[e.id], r=rateOf(s), age=ageOf(e.naissance), loaded=S.termLoaded, n=s?s.n:0, ab=s?s.A+s.M:0, rt=s?s.R:0;
  const nextEx=upcomingExams(x=>x.grp===e.groupe,1)[0], dosTabs=DOS_TABS.filter(t=>t[0]!=='equipement'||opt('stock')), tab=dosTabs.some(t=>t[0]===S.pg.tab)?S.pg.tab:'identite';
  const from=S.pg.from&&S.pg.from!==S.page?S.pg.from:null;
  /* barre d’outils : elle monte dans l’en-tête de la page, à côté des onglets Élèves / Personnel */
  const nav=`<div class="toolbar fiche-nav sf-nav"><button class="btn sm ghost" type="button" id="fi-back" data-act="fi-back">${icon('left')}${from==='classes'?'Retour aux classes':'Retour à la liste'}</button><span class="grow"></span>${i>=0?`<span class="muted sm">${i+1} sur ${list.length}</span>`:''}
    <button class="btn sm" type="button" id="fi-prev" data-act="fi-step" data-d="-1"${prev?` title="${esc(prev.nom)} (←)"`:' disabled'}>${icon('left')}Précédent</button>
    <button class="btn sm" type="button" id="fi-next" data-act="fi-step" data-d="1"${next?` title="${esc(next.nom)} (→)"`:' disabled'}>Suivant${icon('right')}</button></div>`;
  const more=`<details class="sf-more"><summary class="btn sm" id="fi-more" title="Autres actions" aria-label="Autres actions">⋯</summary><div class="sf-menu">${e.groupe?`<button type="button" data-act="see-group" data-id="${esc(e.groupe)}">Horaire de la classe</button>`:''}${ac?`<button type="button" id="fi-acct-btn" data-act="ac-edit" data-id="${esc(ac.id)}">Modifier le compte</button>`:`<button type="button" id="fi-acct-btn" data-act="fi-acct" data-role="student" data-id="${esc(e.id)}"${dis()}>Créer son compte</button>`}${e.photo&&canPhoto()?`<button type="button" id="fi-photo-del" data-act="photo-del" data-kind="eleve" data-id="${esc(e.id)}">Retirer la photo</button>`:''}</div></details>`;
  const docs=e.docs||{}, nDocs=DOCS_ADM.filter(([k])=>docs[k]).length;
  /* une ligne du formulaire : le libellé, des pointillés, la valeur */
  const ln=(k,v)=>`<div class="dos-l"><span class="k">${k}</span><i aria-hidden="true"></i><span class="v">${v||'<span class="muted">—</span>'}</span></div>`;
  const tabs=`<div class="dos-tabs fiche-tabs" role="group" aria-label="Intercalaires du dossier">${dosTabs.map(([k,l])=>`<button type="button" class="dos-tab" id="fi-tab-${k}" data-act="fi-tab" data-v="${k}" aria-pressed="${k===tab}">${l}${k==='documents'?` <small>${nDocs}/${DOCS_ADM.length}</small>`:''}</button>`).join('')}</div>`;
  const top=`<div class="dos-top"><div class="dos-tt"><span class="dos-kind">Dossier de l’élève</span><span class="dos-ref">${esc(gName(e.groupe))}${e.numero?` · n° ${esc(e.numero)}`:''}</span><h2 id="fi-name">${esc(e.nom)}</h2></div><span class="grow"></span><button class="btn sm primary" type="button" id="fi-edit" data-act="st-edit" data-id="${esc(e.id)}">Modifier</button>${more}</div>`;
  const stats=!loaded?'<p class="sf-line muted">Chargement des présences…</p>'
    :`<p class="sf-line" id="sf-stats">${n?`<span class="${rateCls(r)}-t"><b>${r} %</b> de présence</span>`:'<span class="muted">Aucune présence notée</span>'}<span class="sf-dot">·</span><span${ab?' class="bad-t"':''}><b>${ab}</b> ${ab>1?'absences':'absence'}</span><span class="sf-dot">·</span><span${rt?' class="warn-t"':''}><b>${rt}</b> ${rt>1?'retards':'retard'}</span></p>`;
  const content=()=>{
    if(tab==='presences'){
      if(!loaded) return '<p class="help">Chargement des présences…</p>';
      const log=s?s.log.slice().sort((p,q)=>q.date.localeCompare(p.date)):[], byC={};
      for(const p of Object.values(S.data.presTerm)){const v=p&&p.statuts&&p.statuts[e.id];if(!v||!LBL[v])continue;const x=byC[p.cours]||(byC[p.cours]={P:0,A:0,R:0,M:0,n:0});x[v]++;x.n++;}
      const per=Object.entries(byC).map(([cid,x])=>({c:byId(S.data.cours,cid),x})).sort((p,q)=>collator.compare(p.c?p.c.titre:'',q.c?q.c.titre:''));
      return stats+`<div class="sf-two"><div><h4>Absences et retards</h4>${log.length?rows(log.map(x=>{const c=byId(S.data.cours,x.cours);return `<li><span>${esc(dayLabel(parse(x.date)))}<span class="muted sm"> · ${esc(c?c.titre:'Cours')}</span></span><span class="chip ${CHIP[x.v]}">${LBL[x.v]}</span></li>`;})):'<p class="help">Aucune absence ni aucun retard depuis la rentrée.</p>'}</div>
        <div><h4>${W('Par module','Par cours')}</h4>${per.length?rows(per.map(({c,x})=>{const rr=pct(x.P+x.R,x.n);return `<li><span>${esc(c?c.titre:W('Module supprimé','Cours supprimé'))}</span><span class="chip ${rr>=95?'ok':rr>=90?'warn':'bad'}">${rr} %</span></li>`;})):`<p class="help">${W('Aucune séance notée','Aucun cours noté')} pour l’instant.</p>`}</div></div>
        ${n?`<p class="help">${pl(n,W('séance notée','cours noté'),W('séances notées','cours notés'))} depuis le ${esc(longDate(parse(yearStart())))}.</p>`:''}`;
    }
    if(tab==='examens') return studentExamsTab(e);
    if(tab==='equipement') return opt('stock').studentTab(e);
    if(tab==='documents'){
      const can=canPhoto();
      return `<h4>Pièces du dossier d’admission · ${nDocs} sur ${DOCS_ADM.length} reçues</h4><ul class="dos-docs">${DOCS_ADM.map(([k,l])=>`<li><label class="ck"><input type="checkbox" data-doc="${k}" data-id="${esc(e.id)}"${docs[k]?' checked':''}${can?'':' disabled'}><span>${l}${docs[k]?`<small>reçue le ${esc(shortDate(parse(docs[k])))}</small>`:''}</span></label></li>`).join('')}</ul>
        ${can?'<p class="help">Cochez une pièce quand elle est reçue : la date du jour est notée.</p>':''}`;
    }
    if(tab==='suivi') return e.notes?`<p class="pre">${esc(e.notes)}</p>`:'<p class="help">Aucune note. Les rencontres, mesures d’aide et remarques s’ajoutent avec « Modifier ».</p>';
    /* Identité : la photo d’identité, le nom, puis le formulaire */
    return `<div class="dos-id">${photoPick('eleve',e,'id')}<div class="dos-form">
      <div class="dos-lines">${ln('Classe',esc(gName(e.groupe))+(e.numero?' · n° '+esc(e.numero):''))}${ln('Grade',e.fonction?`<span class="role-chip${fk?' rc-'+fk:''}">${esc(e.fonction)}</span>`:'')}${ln('Date de naissance',e.naissance?esc(longDate(parse(e.naissance)))+(age!=null?` (${age} ans)`:''):'')}
      ${ln('Téléphone',e.telephone?`<a href="tel:${esc(String(e.telephone).replace(/\s+/g,''))}">${telNb(esc(e.telephone))}</a>`:'')}${ln('Courriel',e.courriel?`<a href="mailto:${esc(e.courriel)}">${esc(e.courriel)}</a>`:'')}${ln('Contact d’urgence',e.parent?telNb(esc(e.parent)):'')}</div></div></div>
      <div class="dos-foot">${stats}<p class="sf-line sf-sub">Prochain examen : ${nextEx?`<b>${esc(dn(parse(nextEx.date))+' '+fMonthS.format(parse(nextEx.date)))}</b>${nextEx.c?' · '+esc((nextEx.c.code?nextEx.c.code+' ':'')+nextEx.c.titre):''}`:'aucun'}</p></div>`;
  };
  return `${nav}<div class="dos" data-enter="fiche">${tabs}<div class="dos-body"><article class="dos-sheet">${top}<div class="dos-c fiche-body" data-enter="tab">${content()}</div></article></div></div>`;
}
/* Documents : cocher une pièce note la date du jour ; décocher l’efface */
document.addEventListener('change',async ev=>{
  const t=ev.target;if(!t||!t.dataset||!t.dataset.doc) return;
  const el=byId(S.data.eleves,t.dataset.id);if(!el) return;
  /* une pièce décochée garde sa clé, vide : la mise à jour ne dépend pas de la façon dont la base fusionne les objets */
  const docs=Object.assign({},el.docs||{},{[t.dataset.doc]:t.checked?todayISO():''});
  await write(()=>col('eleves').doc(el.id).update({docs}),t.checked?'Pièce reçue':'Pièce retirée');render();
});
/* « ⋯ » : le petit menu se referme quand on clique ailleurs */
document.addEventListener('click',ev=>{for(const d of document.querySelectorAll('details.sf-more[open]'))if(!d.contains(ev.target))d.open=false;});

function staffFiche(){
  const p=byId(S.data.enseignants,S.pg.fiche);
  if(!p){S.pg.fiche=null;return staffPage();}
  const list=staff(), z=S.data.dossiers[p.id]||{}, st=statOf(p), teach=isTeacher(p);
  const item=x=>{const pc=principalClasses(x.id);return `<span class="fl-name">${esc(x.nom)}</span><span class="fl-sub">${esc(x.fonction||'Enseignant')}${pc.length?` · principal ${esc(pc.map(g=>g.nom.replace(/^(Classe|Groupe)\s+/i,'')).join(', '))}`:''}</span>`;};
  const cs=S.data.cours.filter(c=>c.enseignant===p.id).sort((x,y)=>collator.compare(gName(x.groupe),gName(y.groupe))||collator.compare(x.titre,y.titre));
  const byG={};for(const c of cs)(byG[c.groupe]=byG[c.groupe]||[]).push(c);
  const wk=weekItems().filter(x=>x.kind!=='exam'&&!x.cancelled&&x.tch.includes(p.id));
  let late=0;for(const x of wk){const ai=attInfo(x);if(ai.due)late++;}
  const chips=`<span class="chip">${esc(p.fonction||'Enseignant')}</span>${principalClasses(p.id).map(g=>`<span class="chip k0">Enseignant principal · ${esc(g.nom)}</span>`).join('')}<span class="chip ${STATUTS[st]||'off'}">${esc(st)}</span>${acctChip(p.id)}`;
  const actions=`<button class="btn sm primary" type="button" id="fi-edit" data-act="sf-edit" data-id="${esc(p.id)}">Modifier le dossier</button>${teach?`<button class="btn sm" type="button" data-act="see-teacher" data-id="${esc(p.id)}">Son horaire</button>`:''}${acctBtn(p.id,p.fonction&&!teach?'admin':'teacher')}`;
  const stats=teach?[['Modules',String(acad()?new Set(cs.map(modKey).filter(x=>x!=null)).size:cs.length),''],['Classes',String(Object.keys(byG).length),''],['Cette semaine',pl(wk.length,W('séance','cours'),W('séances','cours')),''],['Présences à prendre',String(late),late?'warn':'']]
    :[['Statut',esc(st),''],['Courriel',p.courriel?esc(p.courriel):'—','']];
  const head=ficheHead(p.nom,chips,actions+(p.photo&&canPhoto()?`<button class="btn sm ghost" type="button" id="fi-photo-del" data-act="photo-del" data-kind="staff" data-id="${esc(p.id)}">Retirer la photo</button>`:''),stats,photoPick('staff',p,'lg'));
  const SCH={P:'ok',A:'bad',C:'warn',F:'info'};
  const tabs=[['dossier','Dossier']].concat(teach?[['cours',acad()?'Modules':'Cours'],['competences','Compétences et disponibilités']]:[],[['travail','Présences au travail']]);
  const content=tab=>{
    if(tab==='competences'){
      const mine=new Set((p.competences||[]).map(Number)), can=isAdmin()&&S.conn==='shared';
      return `<section class="panel"><h2>Compétences</h2><p class="help u-mb10">Les modules que ${esc(p.nom)} peut donner. Les séances à pourvoir lui sont proposées selon cette liste.</p>
          ${comps().length?`<form data-form="sf-comp" data-id="${esc(p.id)}"><div class="ck-grid">${comps().map(k=>`<label class="ck"><input type="checkbox" name="comp" value="${esc(k.code)}"${mine.has(+k.code)?' checked':''}${can?'':' disabled'}><span><b>M${esc(k.code)}</b> ${esc(k.nom)}</span></label>`).join('')}</div>
          ${can?`<div class="row u-mt12"><button class="btn primary" type="submit"${dis()}>Enregistrer les compétences</button><button class="btn sm ghost" type="button" data-act="sf-comp-all" data-v="1">Tout cocher</button><button class="btn sm ghost" type="button" data-act="sf-comp-all" data-v="">Tout décocher</button></div>`:''}</form>`:'<p class="help">Créez d’abord les modules du programme dans le menu Modules.</p>'}</section>
        <section class="panel dp-panel u-mt14"><h2>Disponibilités</h2>${dispoCalHTML(p.id,can)}</section>`;
    }
    if(tab==='cours'){
      const og=S.pg.og||{}, nx=nextSession(x=>x.tch.includes(p.id)), surv=upcomingExams(x=>x.e&&x.e.surveillant===p.id,5);
      const myMods=acad()?comps().filter(k=>k.charge===p.id):[];
      const modsHTML=myMods.length?`<ul class="plist" id="sf-mods">${myMods.map(k=>`<li><button class="link" type="button" data-act="module" data-id="${esc(k.code)}"><span class="muted">M${esc(k.code)}</span> ${esc(k.nom)}</button><span class="muted sm">${pl(new Set(modCourses(k.code).map(c=>c.groupe)).size,'classe','classes')}${modTot(k)?' · '+modTot(k)+' h':''}</span></li>`).join('')}</ul>`:'';
      const lst=acad()?cs.filter(isActivity):cs, byL={};for(const c of lst)(byL[c.groupe]=byL[c.groupe]||[]).push(c);
      const groupsHTML=lst.length?`<ul class="cg-list">${Object.entries(byL).sort((x,y)=>collator.compare(gName(x[0]),gName(y[0]))).map(([g,arr])=>{const h=arr.reduce((t,c)=>t+heuresOf(c),0), open=!!og[g];
        return `<li><button type="button" class="cg-head" id="cg-${esc(g)}" data-act="fi-og" data-g="${esc(g)}" aria-expanded="${open}"><span><b>${esc(gName(g))}</b><span class="muted sm"> · ${acad()?pl(arr.length,'activité','activités'):pl(arr.length,'cours','cours')}${h?` · ${h} h prévues`:''}</span></span>${icon('right')}</button>
        ${open?`<ul class="plist cg-body">${arr.map(c=>`<li><button class="link" type="button" data-act="edit-course" data-id="${esc(c.id)}">${c.code?`<span class="muted">${esc(c.code)}</span> `:''}${esc(c.titre)}</button><span class="muted sm">${heuresOf(c)?heuresOf(c)+' h':''}</span></li>`).join('')}</ul>`:''}</li>`;}).join('')}</ul>`:acad()?'':'<p class="help">Aucun cours assigné.</p>';
      return `<div class="fiche-two"><section class="panel">${acad()?`<h2>Chargé de cours</h2>${modsHTML||'<p class="help" id="sf-nomods">Chargé de cours d’aucun module.</p>'}${groupsHTML?`<h3 class="fiche-h3">Activités par classe</h3>${groupsHTML}`:''}`:`<h2>Cours par classe</h2>${groupsHTML}`}</section>
        <section class="panel"><h2>À venir</h2><p class="help">${nx?`${W('Prochaine séance','Prochain cours')} : <b>${esc(nx.s.c.titre)}</b> (${esc(gName(nx.s.c.groupe))}), ${esc(dayLabel(parse(nx.s.date)).toLowerCase())}, ${momentIn(nx.s.start,nx.s.end).replace(/^en /,'')}.`:W('Aucune séance prévue prochainement.','Aucun cours prévu prochainement.')}</p>
        ${surv.length?`<h3 class="fiche-h3">Examens à surveiller</h3><div class="list">${examRows(surv,'admin')}</div>`:''}</section></div>`;
    }
    if(tab==='travail'){
      const cnt={P:0,A:0,C:0,F:0}, off=[];
      for(const [ds,doc] of Object.entries(S.data.staffPres)){if(ds<yearStart()||ds>todayISO())continue;const v=doc&&doc.statuts&&doc.statuts[p.id];if(!v||cnt[v]==null)continue;cnt[v]++;if(v!=='P')off.push([ds,v]);}
      off.sort((x,y)=>y[0].localeCompare(x[0]));
      return `<section class="panel"><div class="att-sum">${Object.entries(cnt).map(([k,v])=>`<span class="chip ${SCH[k]}">${v} ${SLBL[k].toLowerCase()}${v>1&&k!=='F'?'s':''}</span>`).join('')}</div>
        <p class="help u-m6-0-10">Depuis le ${esc(longDate(parse(yearStart())))}.</p>${off.length?rows(off.map(([ds,v])=>`<li><span>${esc(dayLabel(parse(ds)))}</span><span class="chip ${SCH[v]}">${SLBL[v]}</span></li>`)):'<p class="help">Aucune absence ni aucun congé.</p>'}</section>`;
    }
    const emb=z.embauche?parse(z.embauche):null, yrs=emb?Math.floor((Date.now()-emb.getTime())/(365.25*864e5)):null;
    return `<section class="panel"><dl class="facts facts3">
      <div><dt>Courriel</dt><dd>${p.courriel?`<a href="mailto:${esc(p.courriel)}">${esc(p.courriel)}</a>`:'<span class="muted">—</span>'}</dd></div>
      <div><dt>Téléphone</dt><dd>${z.telephone?`<a href="tel:${esc(String(z.telephone).replace(/\s+/g,''))}">${esc(z.telephone)}</a>`:'<span class="muted">—</span>'}</dd></div>
      <div><dt>Date d’embauche</dt><dd>${emb?esc(longDate(emb))+(yrs!=null&&yrs>=1?` <span class="muted">(${pl(yrs,'an','ans')})</span>`:''):'<span class="muted">—</span>'}</dd></div>
      <div class="wide"><dt>Remarques</dt><dd>${z.notes?`<span class="pre">${esc(z.notes)}</span>`:'<span class="muted">Aucune remarque.</span>'}</dd></div></dl></section>`;
  };
  return ficheShell('personnel',list,p,item,head,tabs,content);
}

/* ---------- Pages : personnel ---------- */
function staffPage(){
  if(S.pg.fiche) return staffFiche();
  const who=S.pg.who||'liste';
  const segP=`<div class="seg" role="group" aria-label="Affichage"><button type="button" id="st-liste" data-act="pg-set" data-k="who" data-v="liste" aria-pressed="${who==='liste'}">Liste</button><button type="button" id="pt-personnel" data-act="pg-set" data-k="who" data-v="presences" aria-pressed="${who==='presences'}">Présences</button><button type="button" id="st-heures" data-act="pg-set" data-k="who" data-v="heures" aria-pressed="${who==='heures'}">Heures</button></div>`;
  if(who==='presences') return attStaff(segP);
  if(who==='heures') return hoursPage(segP);
  const all=staff(), d=new Date(), m0=iso(new Date(d.getFullYear(),d.getMonth(),1)), t=todayISO();
  const abs={};
  for(const [ds,doc] of Object.entries(S.data.staffPres)){ if(ds<m0||ds>t) continue; for(const [id,v] of Object.entries((doc&&doc.statuts)||{})) if(v==='A') abs[id]=(abs[id]||0)+1; }
  const nT=all.filter(isTeacher).length, nC=all.filter(onLeave).length;
  const tb=`<div class="toolbar">${segP}<p class="summary u-m0"><span><b>${all.length}</b>membres</span><span><b>${nT}</b>${nT>1?'enseignants':'enseignant'}</span><span class="${nC?'need':''}"><b>${nC}</b>en congé</span></p><span class="grow"></span><button class="btn primary" type="button" data-act="new-staff">${icon('plus')}Ajouter un membre du personnel</button></div>`;
  if(!all.length) return tb+emptyBox('Aucun membre du personnel','Ajoutez les enseignants et le reste du personnel. Les enseignants pourront ensuite être assignés aux cours.');
  return tb+`<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Nom</th><th>Statut</th><th>Courriel</th><th>Téléphone</th><th class="num">${W('Séances','Cours')} cette semaine</th><th class="num">Absences ce mois</th></tr></thead><tbody>${all.map(p=>{const dz=S.data.dossiers[p.id]||{}, st=statOf(p), nc=isTeacher(p)?weekCount(p.id,baseMonday()):0;
    return `<tr class="row-link" data-act="staff" data-id="${esc(p.id)}"><td><span class="tb-who">${avHTML(p.nom,p.photo||'')}<span><button class="link" type="button" data-act="staff" data-id="${esc(p.id)}">${esc(p.nom)}</button><small class="tb-sub">${esc(p.fonction||'Enseignant')}${principalClasses(p.id).map(g=>`<span class="role-chip prin-chip">Principal · ${esc(g.nom.replace(/^(Classe|Groupe)\s+/i,''))}</span>`).join('')}</small></span></span></td><td class="tb-top ie-cell"><span class="chip ${STATUTS[st]||'off'}">${esc(st)}</span>${ieBtn('pe-st',p.id)}</td><td class="tb-line">${p.courriel?esc(p.courriel):'<span class="muted tb-empty">—</span>'}</td><td class="ie-cell">${dz.telephone?esc(dz.telephone):'<span class="muted tb-empty">—</span>'}${ieBtn('pe-tel',p.id)}</td><td class="num" data-l="${W('Séances','Cours')} cette semaine">${nc}</td><td class="num" data-l="Absences ce mois">${abs[p.id]||0}</td></tr>`;}).join('')}</tbody></table></div>`;
}

/* ---------- Heures enseignées : par enseignant et par mois, pour la paie des instructeurs ----------
   Une séance compte une fois qu’elle a eu lieu (passée, non annulée), pour chaque enseignant qui y était attribué
   et qui n’était pas marqué absent ce jour-là. */
function taughtRows(){
  const out=[];
  for(const s of sessionsBetween(yearStart(),todayISO())){
    if(s.kind!=='cours'||s.cancelled||!isPast(s)) continue;
    const abs=S.data.absProfs[s.date]||[];
    for(const id of new Set(s.tch)) if(id&&byId(S.data.enseignants,id)&&!abs.includes(id)) out.push({t:id,s,h:sHours(s)});
  }
  return out;
}
const hrMonths=()=>{const out=[];let d=parse(yearStart());d=new Date(d.getFullYear(),d.getMonth(),1);const end=new Date();while(d<=end&&out.length<14){out.push(d.getFullYear()+'-'+pad(d.getMonth()+1));d=new Date(d.getFullYear(),d.getMonth()+1,1);}return out;};
const hrDate=m=>new Date(+m.slice(0,4),+m.slice(5)-1,1);
const hrMonthName=m=>`${fMonth.format(hrDate(m))} ${hrDate(m).getFullYear()}`;
const hrFmt=h=>String(Math.round(h*10)/10).replace('.',',');
function hoursPage(segP){
  const rows=taughtRows(), ms=hrMonths(), cur=S.pg.hm==='all'||ms.includes(S.pg.hm)?S.pg.hm:ms[ms.length-1], by={}, totM={};let tot=0;
  for(const r of rows){const m=r.s.date.slice(0,7), o=by[r.t]||(by[r.t]={tot:0});o[m]=(o[m]||0)+r.h;o.tot+=r.h;totM[m]=(totM[m]||0)+r.h;tot+=r.h;}
  const ts=staff().filter(p=>by[p.id]||(isTeacher(p)&&p.statut!=='Inactif')), all=cur==='all', sel=all?tot:(totM[cur]||0);
  const cell=(h,m)=>`<td class="num${m===cur?' on':''}">${h?hrFmt(h):'<span class="muted">—</span>'}</td>`;
  const tb=`<div class="toolbar">${segP}<p class="summary u-m0"><span><b id="hr-sum">${hrFmt(sel)}</b>${sel>=2?'heures':'heure'} ${all?'depuis la rentrée':'en '+esc(hrMonthName(cur))}</span></p><span class="grow"></span><button class="btn primary" type="button" id="hr-export" data-act="hr-export" data-m="${esc(cur)}"${sel?'':' disabled'}>${icon('down')}Exporter ${all?'l’année':esc(fMonth.format(hrDate(cur)))}</button></div>`;
  if(!ts.length) return tb+emptyBox('Aucun enseignant','Ajoutez les enseignants dans la liste du personnel.');
  const th=m=>`<th class="num${m===cur?' on':''}"><button type="button" class="hr-m" id="hm-${m}" data-act="pg-set" data-k="hm" data-v="${m}" aria-pressed="${m===cur}" title="${esc('Choisir '+hrMonthName(m)+' pour l’export')}">${esc(fMonthS.format(hrDate(m)))}</button></th>`;
  const body=ts.map(p=>{const o=by[p.id]||{tot:0};
    return `<tr class="row-link" data-act="staff" data-id="${esc(p.id)}"><td><span class="tb-who">${avHTML(p.nom,p.photo||'')}<span><button class="link" type="button" data-act="staff" data-id="${esc(p.id)}">${esc(p.nom)}</button><small class="tb-sub">${esc(p.fonction||'Enseignant')}</small></span></span></td>${ms.map(m=>cell(o[m],m)).join('')}<td class="num${all?' on':''}"><b>${o.tot?hrFmt(o.tot):'—'}</b></td></tr>`;}).join('');
  const foot=`<tr class="hr-tot"><td>Total</td>${ms.map(m=>cell(totM[m],m)).join('')}<td class="num${all?' on':''}"><b>${tot?hrFmt(tot):'—'}</b></td></tr>`;
  return tb+`<div class="tbl-wrap"><table class="tbl hr-tbl" id="hr-tbl"><thead><tr><th>Enseignant</th>${ms.map(th).join('')}<th class="num${all?' on':''}"><button type="button" class="hr-m" id="hm-all" data-act="pg-set" data-k="hm" data-v="all" aria-pressed="${all}" title="Choisir toute l’année pour l’export">Total</button></th></tr></thead><tbody>${body}${foot}</tbody></table></div>
    <p class="help u-mt10">Heures des ${W('séances données','cours donnés')} depuis la rentrée. Une ${W('séance annulée','période annulée')} ou un enseignant marqué absent ne compte pas. Cliquez un mois pour le choisir, puis Exporter.</p>`;
}
/* Fichier pour la paie : un sommaire par enseignant, puis le détail séance par séance */
function hoursCSV(m){
  const rows=taughtRows().filter(r=>m==='all'||r.s.date.slice(0,7)===m);
  if(!rows.length){toast('Aucune heure à exporter pour cette période.','bad');return null;}
  const T=id=>byId(S.data.enseignants,id)||{}, fn=id=>T(id).fonction||'Enseignant';
  rows.sort((a,b)=>collator.compare(T(a.t).nom||'',T(b.t).nom||'')||a.s.date.localeCompare(b.s.date)||a.s.start-b.s.start);
  const sum=new Map();for(const r of rows){const o=sum.get(r.t)||{n:0,h:0};o.n++;o.h+=r.h;sum.set(r.t,o);}
  const L=[['Enseignant','Fonction',W('Séances','Cours'),'Heures']];
  for(const [id,o] of sum) L.push([T(id).nom,fn(id),o.n,hrFmt(o.h)]);
  L.push([],['Enseignant','Fonction','Date','Classe',W('Module','Cours'),W('Séance','Détail'),'Type','Moment','Heures']);
  for(const r of rows){const s=r.s;L.push([T(r.t).nom,fn(r.t),s.date,gName(s.grp),(s.c.code?s.c.code+' ':'')+s.c.titre,sessLabel(s),cardKind(tagsOf(s)).kind||'',momentOf(s),hrFmt(r.h)]);}
  return {name:`heures-${m==='all'?(String(cfg().annee||'').replace(/[^0-9A-Za-z]+/g,'-').replace(/^-|-$/g,'')||'annee'):m}.csv`,text:csvText(L)};
}

/* ---------- Présences : aides des classes et du personnel ---------- */
const periodSeg=per=>`<div class="seg" role="group" aria-label="Période">${[['semaine','Cette semaine','Semaine'],['mois','Ce mois','Mois'],['annee','Depuis la rentrée','Année']].map(([k,l,c])=>`<button type="button" id="pp-${k}" data-act="pg-set" data-k="period" data-v="${k}" aria-pressed="${per===k}" title="${l}"><span class="t-long">${l}</span><span class="t-short">${c}</span></button>`).join('')}</div>`;
/* Présences d’une classe sur une période : cours passés, complétés, à rattraper, et totaux des élèves */
function classAtt(gid,from,to,stats,sess){
  const els=studentsOf(gid), mine=sess.filter(s=>s.grp===gid);
  let done=0;const missing=[];for(const s of mine){const a=attInfo(s);if(a.state==='done')done++;else if(a.due)missing.push(s);}
  let P=0,A=0,R=0,M=0,N=0;for(const e of els){const s=stats[e.id];if(s){P+=s.P;A+=s.A;R+=s.R;M+=s.M;N+=s.n;}}
  return {els,past:mine.length,done,missing:missing.sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start),P,A,R,M,N,rate:N?Math.round((P+R)/N*100):null};
}
const missRow=(s,mode)=>{const d=parse(s.date);return `<button type="button" class="lrow" data-act="open-att" data-date="${s.date}" data-key="${esc(s.key)}"><span class="miss-d" aria-hidden="true"><b>${d.getDate()}</b><small>${fMonthS.format(d).replace('.','')}</small></span><span class="what"><span class="ti">${codeOf(s.c)}${esc(s.c.titre)}${choreChip(s)}</span><span class="sub">${esc(`${WD[d.getDay()]} ${dn(d)} ${fMonthS.format(d)} · ${momentOf(s)} · ${mode==='teacher'?gName(s.grp):tchLabel(s)}`)}</span></span><span class="btn sm miss-go">Prendre les présences</span></button>`;};

function staffDraft(){
  const st=S.pg, ds=st.sdate;
  if(!st.sdraft||st.sdraft.date!==ds||!st.sdraft.dirty){const doc=S.data.staffPres[ds];st.sdraft={date:ds,statuts:Object.assign({},(doc&&doc.statuts)||{}),dirty:false,maj:doc&&doc.maj};}
  return st.sdraft;
}
function attStaff(tabs){
  const st=S.pg;if(!st.sdate) st.sdate=lastSchoolDay();
  const ds=st.sdate, mon=monday(parse(ds)), dr=staffDraft(), people=staff().filter(p=>p.statut!=='Inactif'&&(p.fonction!=='Instructeur'||sessionsOn(ds).some(x=>!x.cancelled&&x.tch.includes(p.id)))), today=todayISO();
  let days='<div class="daytabs show" role="group" aria-label="Jour">';
  for(let i=0;i<5;i++){const d=addDays(mon,i),x=iso(d),doc=S.data.staffPres[x];days+=`<button type="button" id="sd-${i}" data-act="sp-day" data-date="${x}" aria-pressed="${x===ds}" class="${x===today?'is-today':''}"><span>${DAYS[i].slice(0,3).toLowerCase()}.</span><strong>${d.getDate()}</strong>${doc?'<span class="mark" title="Enregistré"></span>':''}</button>`;}
  days+='</div>';
  const off=offDay(ds), cnt={P:0,A:0,C:0,F:0};let marked=0;for(const p of people){const v=dr.statuts[p.id];if(cnt[v]!=null){cnt[v]++;marked++;}}
  const list=people.length?`<ul class="att-list">${people.map(p=>`<li><span class="nm">${esc(p.nom)}<small>${esc(p.fonction||'Enseignant')}${p.statut&&p.statut!=='Actif'?' · '+esc(p.statut):''}</small></span><span class="att-btns" role="group" aria-label="${esc('Présence '+deNom(p.nom))}">${['P','A','C','F'].map(v=>`<button type="button" class="ab ab-${v}" id="sp-${esc(p.id)}-${v}" data-act="sp-set" data-id="${esc(p.id)}" data-v="${v}" aria-pressed="${dr.statuts[p.id]===v}" title="${SLBL[v]}"><span class="full">${SLBL[v]}</span><span class="abbr">${v}</span></button>`).join('')}</span></li>`).join('')}</ul>`:'<p class="help">Aucun membre du personnel actif.</p>';
  let state='Pas encore enregistrées';if(dr.dirty)state='Modifications non enregistrées';else if(dr.maj){const t=new Date(dr.maj);if(!isNaN(t))state=`Enregistrées le ${shortDate(t)} à ${fmtT(t.getHours()*60+t.getMinutes())}`;}
  const wk=people.map(p=>`<tr><td><b>${esc(p.nom)}</b></td>${[0,1,2,3,4].map(i=>{const x=iso(addDays(mon,i)),v=((S.data.staffPres[x]||{}).statuts||{})[p.id];return `<td>${v?`<span class="chip ${SCHIP[v]}">${SLBL[v]}</span>`:offDay(x)?'<span class="muted sm">Congé</span>':'<span class="muted">—</span>'}</td>`;}).join('')}</tr>`).join('');
  return `<div class="toolbar">${tabs}<span class="grow"></span><div class="weeknav"><button class="icon-btn" type="button" id="sp-prev" data-act="sp-week" data-n="-7" aria-label="Semaine précédente">${icon('left')}</button><span class="range">Semaine du ${dn(mon)} ${fMonthS.format(mon)}</span><button class="icon-btn" type="button" id="sp-next" data-act="sp-week" data-n="7" aria-label="Semaine suivante">${icon('right')}</button></div></div>
    ${days}
    <section class="panel"><div class="t-head u-mb8"><h2 class="u-m0">${esc(dayLabel(parse(ds)))}</h2><div class="att-sum">${['P','A','C','F'].filter(k=>cnt[k]).map(k=>`<span class="chip ${SCHIP[k]}">${cnt[k]} ${SLBL[k].toLowerCase()}</span>`).join('')}${people.length-marked?`<span class="chip off">${pl(people.length-marked,'non marqué','non marqués')}</span>`:''}</div></div>
      ${off?`<div class="notice warn u-mb10"><p>${esc(off)} : ${W('aucune séance','aucun cours')} ce jour-là.</p></div>`:''}${list}
      <div class="row u-mt12"><button class="btn primary" type="button" data-act="sp-save"${S.busy||!dr.dirty?' disabled':''}>Enregistrer</button><button class="btn" type="button" data-act="sp-all"${people.length===marked?' disabled':''}>Marquer les autres présents</button><span class="state${dr.dirty?' dirty':''}">${state}</span></div></section>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Personnel</th>${[0,1,2,3,4].map(i=>{const d=addDays(mon,i);return `<th>${DAYS[i]} ${dn(d)}</th>`;}).join('')}</tr></thead><tbody>${wk}</tbody></table></div>`;
}

/* ---------- Pages : examens ---------- */
/* Résultats : réussi, échec, absent (à reprendre) et réussi en reprise */
const RES={reussi:['ok','Réussi'],echec:['bad','Échec'],absent:['warn','Absent'],reprise:['info','Réussi en reprise'],echecf:['bad','Échec du module']};
const resOk=v=>v==='reussi'||v==='reprise', resKo=v=>v==='echec'||v==='absent';
/* Notes en % : facultatives. resultats/<examen>.pct = { élève: note } ; une note inscrit le résultat (réussi à partir du seuil). */
const seuil=()=>{const n=+cfg().seuil;return n>=1&&n<=100?Math.round(n):60;};
const noteTxt=n=>n==null?'':`${String(Math.round(n*10)/10).replace('.',',')} %`;
function examPctOf(x){
  if(S.role==='student'&&cfg().notesEleves===false) return {};
  const d=S.data.resultats[resKeyOf(x)], p=Object.assign({},d&&d.pct), mine=(S.data.mesPct||{})[resKeyOf(x)];
  if(mine!=null&&S.student&&p[S.student]==null) p[S.student]=mine;
  return p;
}
const sxId=key=>'sx-'+String(key).replace(/[^A-Za-z0-9_-]/g,'-');
const resKeyOf=x=>x.fromSess?sxId(x.key):x.e.id;
const resElId=(el,id)=>(String(el)+'__'+String(id)).replace(/[^A-Za-z0-9_-]/g,'-');
/* Résultats d’un examen. Les anciens résultats, rangés dans la fiche d’examen, restent lus tant qu’on ne les a pas réenregistrés. */
function examResOf(x){
  const d=S.data.resultats[resKeyOf(x)];
  let r=d&&d.resultats;
  if(!r){if(x.fromSess){const old=S.data.examens.find(q=>q.seance===x.key);r=old&&old.resultats;}else r=x.e&&x.e.resultats;}
  r=r||{};
  const mine=S.data.mesRes[resKeyOf(x)];
  return mine&&S.student&&!r[S.student]?Object.assign({},r,{[S.student]:mine}):r;
}
/* Enregistre les résultats d’un examen, et le résultat de chaque élève touché dans sa propre fiche.
   res, pct (notes en %) et reps (issue des reprises) : ce que la personne voit maintenant ; base : ce qu’elle voyait en
   ouvrant la fenêtre (par défaut, ce qui est inscrit). Seuls les élèves dont le résultat, la note ou la reprise a changé
   s’écrivent, chacun à part (resultats/<examen>.resultats.<élève>, update qui fusionne) : deux personnes qui saisissent
   en même temps ne s’écrasent pas, et un résultat qu’on n’a pas touché n’est jamais retiré.
   Sans pct ou reps, ce qui est déjà inscrit est gardé. Une reprise n’est gardée que tant que le résultat de l’élève
   en vient (réussi en reprise, ou échec du module). Les anciens résultats rangés dans la fiche d’examen sont recopiés. */
async function writeResults(x,res,msg,pct,reps,base){
  const id=resKeyOf(x), cur=S.data.resultats[id]||null, now=new Date().toISOString(), ex=!!(cur&&cur.exemple);
  const r0=(cur&&cur.resultats)||{}, p0=(cur&&cur.pct)||{}, x0=(cur&&cur.reprises)||{};
  const B=base||{resultats:examResOf(x),pct:p0,reprises:x0}, bR=B.resultats||{}, bP=B.pct||{}, bX=B.reprises||x0;
  const num=n=>n!=null&&n!==''&&!isNaN(+n)?Math.max(0,Math.min(100,+n)):null;
  const same=(a,b)=>JSON.stringify(a==null?null:a)===JSON.stringify(b==null?null:b);
  /* pas encore de document resultats/<examen> : les résultats affichés viennent peut-être de l’ancienne fiche d’examen */
  const legacy=!cur&&Object.keys(bR).some(el=>bR[el]);
  const R={}, P={}, X={};
  for(const el of new Set([...Object.keys(res||{}),...Object.keys(bR),...Object.keys(pct||{}),...Object.keys(bP),...Object.keys(reps||{})])){
    const v=(res||{})[el]||null;
    const changed=!same(v,bR[el]||null)||(!!pct&&!same(num(pct[el]),num(bP[el])))||(!!reps&&!same(reps[el],bX[el]));
    if(!changed&&!(legacy&&v)) continue;
    const p=!v||v==='absent'?null:num(pct?pct[el]:p0[el]);
    R[el]=v;P[el]=p;X[el]=v==='reprise'||v==='echecf'?((reps||x0)[el]||null):null;
  }
  const els=Object.keys(R);
  if(!els.length) return write(async()=>{},msg);
  /* un null n’est écrit que pour retirer ce qui est inscrit */
  const patch={examen:x.fromSess?'':x.e.id,seance:x.fromSess?x.key:'',cours:x.c?x.c.id:'',groupe:x.grp||'',titre:(x.e&&x.e.titre)||'Examen',date:x.date,maj:now,resultats:{},pct:{},reprises:{}};
  for(const el of els){
    if(R[el]!=null||r0[el]!=null) patch.resultats[el]=R[el];
    if(P[el]!=null||p0[el]!=null) patch.pct[el]=P[el];
    if(X[el]!=null||x0[el]!=null) patch.reprises[el]=X[el];
  }
  const own=els.map(el=>{const rid=resElId(el,id);
    return R[el]?()=>col('resultats-eleves').doc(rid).set(Object.assign({eleve:el,examen:id,v:R[el],date:x.date,maj:now},P[el]!=null?{pct:P[el]}:{},ex?{exemple:true}:{})):()=>col('resultats-eleves').doc(rid).delete();});
  const after=[];
  if(x.fromSess){const old=S.data.examens.find(q=>q.seance===x.key);if(old)after.push(()=>col('examens').doc(old.id).delete());}
  else if(x.e&&x.e.resultats&&Object.keys(x.e.resultats).length&&byId(S.data.examens,x.e.id)) after.push(()=>col('examens').doc(x.e.id).update({resultats:null}));
  return write(async()=>{
    await upsert(col('resultats').doc(id),patch);
    await Promise.all(own.map(f=>f()));
    for(const f of after) await f();
  },msg);
}
const elNum=e=>e&&e.numero!=null&&e.numero!==''&&!isNaN(+e.numero)?+e.numero:1e9;
const byElNum=(a,b)=>elNum(a)-elNum(b)||collator.compare(a.nom||'',b.nom||'');
function canEditExam(e){
  if(S.role==='admin') return S.canAdmin!==false;
  if(S.role==='teacher'){if(!permOn('notes'))return false;if(!e)return true;const c=byId(S.data.cours,e.cours);return (c&&c.enseignant===S.teacher)||e.surveillant===S.teacher;}
  return false;
}
const canEditItem=x=>x.fromSess?(S.role==='admin'?S.canAdmin!==false:S.role==='teacher'&&permOn('notes')&&(x.tch||[]).includes(S.teacher)):canEditExam(x.e);
/* Tous les examens de l’année avec leurs résultats : fiche d’examen, ou résultats rattachés à une séance « Examen » de l’horaire */
function examBoard(filter){
  const items=allExamItems().filter(filter).map(x=>{
    const res=examResOf(x), doc=S.data.resultats[resKeyOf(x)]||null, els=studentsOf(x.grp);
    let ok=0,ko=0,kf=0,got=0;for(const e of els){const v=res[e.id];if(!v)continue;got++;if(resOk(v))ok++;else if(resKo(v))ko++;else if(v==='echecf')kf++;}
    const pct=examPctOf(x), ps=els.map(e=>pct[e.id]).filter(n=>n!=null);
    return Object.assign(x,{doc,res,els,ok,ko,kf,got,pct,avg:ps.length?Math.round(ps.reduce((a,b)=>a+ +b,0)/ps.length):null,past:isPast(x)});
  });
  const asc=(a,b)=>a.date.localeCompare(b.date)||a.start-b.start, desc=(a,b)=>-asc(a,b);
  const up=items.filter(x=>!x.past&&(!x.rep||x.els.length)).sort(asc), graded=items.filter(x=>x.past&&!x.rep&&x.els.length);
  const todo=graded.filter(x=>x.got<x.els.length).sort(desc), done=graded.filter(x=>x.got).sort(desc);
  const reps=[];for(const x of graded) for(const e of x.els) if(resKo(x.res[e.id])) reps.push({x,e,v:x.res[e.id]});
  reps.sort((a,b)=>collator.compare(gName(a.x.grp),gName(b.x.grp))||asc(a.x,b.x)||byElNum(a.e,b.e));
  let ok=0,got=0;for(const x of done){ok+=x.ok;got+=x.ok+x.ko+x.kf;}
  return {items,up,todo,done,reps,rate:got?Math.round(ok/got*100):null,got};
}
/* Prochaine journée de reprise de chaque classe */
function nextReprises(){const t=todayISO(),m={};for(const x of allExamItems().filter(x=>x.rep&&!isPast(x)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start)) if(!m[x.grp]) m[x.grp]=x;return m;}
const passCls=r=>r==null?'':r>=90?'ok':r>=75?'warn':'bad';
const xNum=g=>String(gName(g)).replace(/^(Classe|Groupe)\s+/i,'').slice(0,4);
const xDate=(x,cls)=>{const d=parse(x.date);return `<span class="xm-d${cls?' '+cls:''}" aria-hidden="true"><small>${WD[d.getDay()].slice(0,3)}</small><b>${d.getDate()}</b><small>${fMonthS.format(d).replace('.','')}</small></span>`;};
const xTitle=x=>x.rep?(x.c&&modKey(x.c)!=null?`Reprise · ${codeOf(x.c)}${esc(x.c.titre)}`:esc(x.c&&!/^reprise$/i.test(String(x.c.titre).trim())?x.c.titre:'Journée de reprise')):`${x.c?codeOf(x.c):''}${esc(x.c?x.c.titre:x.e.titre||'Examen')}`;
const xSub=x=>esc([x.c&&!x.rep&&x.e.titre&&x.e.titre!=='Examen'?x.e.titre:'',x.salle?'Local '+x.salle:'',x.e.surveillant?'Surveillance : '+shortName(tName(x.e.surveillant)):''].filter(Boolean).join(' · '));
const xWhen=x=>{const k=daysBetween(todayISO(),x.date);return `<span class="chip ${x.rep?'info':k<=2?'exam':'off'}">${k<=0?'Aujourd’hui':k===1?'Demain':k<14?'Dans '+k+' jours':'Dans '+Math.round(k/7)+' semaines'}</span>`;};
const xCls=x=>`<span class="cl-num sm" title="${esc(gName(x.grp))}">${esc(xNum(x.grp))}</span>`;
/* Rangée cliquable : un bouton pour le clavier et les lecteurs d’écran. Si la rangée contient déjà des boutons ou des champs,
   le bouton est un élément à part (invisible, encadré au focus) : pas de contrôle dans un autre (WCAG 4.1.2). */
const hasCtl=h=>/<(button|as|input|select|textarea)|tabindex="0"/.test(h);
const rowOpen=(act,label)=>`<button type="button" class="row-open" ${act} aria-label="${esc(label)}"></button>`;
const xRow=(cls,act,cells,label)=>!act?`<article class="xm-row xm-cols ${cls}">${cells}</article>`
  :hasCtl(cells)?`<div class="xm-row xm-cols ${cls} go" ${act}>${rowOpen(act,label)}${cells}</div>`
  :`<div class="xm-row xm-cols ${cls} go" ${act} tabindex="0" role="button" aria-label="${esc(label)}">${cells}</div>`;
/* head : [libellé, classe, sans libellé dans les cartes (Moment, Quand : la valeur se lit seule)] */
const xList=(cls,head,rows)=>`<div class="cl-list xm-list"><div class="xm-hd xm-cols ${cls}" aria-hidden="true">${head.map(h=>`<span${h[1]?` class="${h[1]}"`:''}${h[2]?' data-nl':''}>${h[0]}</span>`).join('')}</div>${rows}</div>`;
const xLabel=x=>`${x.rep?'Journée de reprise':(x.c?x.c.titre:x.e.titre||'Examen')} · ${dayLabel(parse(x.date))} · ${gName(x.grp)}`;
/* Ouvrir un examen : la fiche pour un examen planifié, sinon les résultats de la séance (ou la séance si elle n’a pas encore eu lieu) */
const xOpen=x=>!x.fromSess?`data-act="exam" data-id="${esc(x.e.id)}"`:x.past&&!x.rep&&x.els&&x.els.length?`data-act="x-open" data-key="${esc(x.key)}"`:examAct(x);

function examsPage(){
  const st=S.pg, g=st.g||'';
  if(S.role==='student') return studentExams();
  const view=st.xv==='grille'?'grille':'board';
  const vseg=`<div class="seg" role="group" aria-label="Affichage"><button type="button" id="xv-board" data-act="pg-set" data-k="xv" data-v="board" aria-pressed="${view==='board'}">Tableau de bord</button><button type="button" id="xv-grille" data-act="pg-set" data-k="xv" data-v="grille" aria-pressed="${view==='grille'}">Grille des résultats</button></div>`;
  if(view==='grille'){
    const mineOnly=S.role==='teacher'?x=>x.tch.includes(S.teacher):null;
    const gs=groups().filter(y=>studentsOf(y.id).length&&(!mineOnly||allExamItems().some(x=>x.grp===y.id&&mineOnly(x))));
    const gid=gs.some(y=>y.id===g)?g:(gs[0]||{}).id;
    const gsel=gs.length?`<select id="x-g" aria-label="Classe">${gs.map(y=>`<option value="${esc(y.id)}"${gid===y.id?' selected':''}>${esc(y.nom)}</option>`).join('')}</select>`:'';
    const tbG=`<div class="toolbar">${vseg}${gsel}<span class="grow"></span>${S.role==='teacher'?identitySelect():''}</div>`;
    return tbG+(gid?`<section class="panel xg-panel">${resultsGrid(gid,mineOnly)}</section>`:emptyBox('Aucune classe avec des élèves','La grille apparaîtra dès qu’une classe aura des élèves et des examens passés.'));
  }
  const filter=S.role==='teacher'?x=>x.tch.includes(S.teacher):g?x=>x.grp===g:()=>true;
  const B=examBoard(filter), tab=['up','todo','reps','done'].includes(st.xt)?st.xt:'up', nr=nextReprises();
  const sel=S.role==='admin'?`<select id="x-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${g===x.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select>`:identitySelect();
  const can=canEditExam(null)&&S.conn==='shared';
  const tb=`<div class="toolbar">${vseg}${sel}<span class="grow"></span>${can?`<button class="btn primary" type="button" data-act="new-exam">${icon('plus')}Planifier un examen</button>`:''}</div>`;
  const nx=B.up.find(x=>!x.rep), nStud=new Set(B.reps.map(r=>r.e.id)).size;
  const tile=(k,lbl,val,cls,sub)=>`<button type="button" class="xm-tile" id="xt-${k}" data-act="pg-set" data-k="xt" data-v="${k}" aria-pressed="${tab===k}"><span class="lbl">${lbl}</span><b class="${cls}">${val}</b><small>${sub}</small></button>`;
  const tiles=`<div class="xm-tiles" role="group" aria-label="Tableau des examens">
    ${tile('up','À venir',B.up.filter(x=>!x.rep).length,'',nx?'Prochain : '+esc(WD[parse(nx.date).getDay()].slice(0,3).toLowerCase()+'. '+dn(parse(nx.date))+' '+fMonthS.format(parse(nx.date))):'Aucun examen prévu')}
    ${tile('todo','Résultats à entrer',B.todo.length,B.todo.length?'warn':'',B.todo.length?(B.todo.length>1?'examens passés':'examen passé'):'Tout est à jour')}
    ${tile('reps','Reprises à faire',B.reps.length,B.reps.length?'bad':'',B.reps.length?pl(nStud,'élève','élèves'):'Aucune reprise')}
    ${tile('done','Taux de réussite',B.rate==null?'—':B.rate+' %',passCls(B.rate),B.got?pl(B.got,'résultat','résultats'):'Aucun résultat')}
  </div>`;
  let body='';
  if(tab==='up'){
    const lim=+st.lim||25, list=B.up.slice(0,lim), RSu=repSessions();
    body=list.length?xList('xm-up',[['Date'],['Examen'],['Classe'],['Moment','',1],['','r']],list.map(x=>{const k=daysBetween(todayISO(),x.date);
      const rs=x.rep?RSu.find(y=>y.key===x.key):null, nq=rs?B.reps.filter(q=>{const dq=repDayFor(q.x,RSu);return dq&&dq.key===rs.key;}).length:0;
      const sub=x.rep?(rs&&rs.mods.length?`${rs.mods.map(m=>'M'+m).join(', ')}${nq?' · '+pl(nq,'reprise à faire','reprises à faire'):''}`:'Modules à reprendre : à choisir'):xSub(x);
      return xRow('xm-up'+(x.rep?' is-rep':''),xOpen(x),`${xDate(x,x.rep?'rep':k<=2?'hot':'')}<div class="xm-t"><b>${xTitle(x)}</b>${sub?`<small>${sub}</small>`:''}</div>${xCls(x)}<span class="xm-m">${esc(momentOf(x))}</span><div class="xm-end">${x.rep?'<span class="chip info">Reprise</span>':xWhen(x)}</div>`,xLabel(x));}).join(''))
      +(B.up.length>lim?`<div class="row u-mt12"><button class="btn" type="button" data-act="pg-set" data-k="lim" data-v="${lim+25}">Afficher plus (${B.up.length-lim})</button></div>`:'')
      :`<section class="panel"><p class="help">Aucun examen à venir.</p></section>`;
  }else if(tab==='todo'){
    body=B.todo.length?xList('xm-todo',[['Date'],['Examen'],['Classe'],['Résultats entrés'],['','r']],B.todo.map(x=>{const p=Math.round(x.got/x.els.length*100);
      return xRow('xm-todo',xOpen(x),`${xDate(x,'')}<div class="xm-t"><b>${xTitle(x)}</b><small>${esc(dayLabel(parse(x.date)))} · ${esc(momentOf(x))}</small></div>${xCls(x)}<div class="cl-big xm-p"><b>${x.got} / ${x.els.length}</b><div class="meter" aria-hidden="true"><i style="width:${p}%"></i></div></div><div class="xm-end">${canEditItem(x)?'<span class="btn sm">Entrer les résultats</span>':'<span class="chip warn">À entrer</span>'}</div>`,'Entrer les résultats : '+xLabel(x));}).join(''))
      :`<div class="cl-list"><p class="miss-ok"><span class="chip ok">À jour</span>Tous les résultats des examens passés sont entrés.</p></div>`;
  }else if(tab==='reps'){
    body=repsTab(B,S.role==='admin'?g:'');
  }else{
    body=B.done.length?xList('xm-done',[['Date'],['Examen'],['Classe'],['Réussite'],['','r']],B.done.map(x=>{const t=x.ok+x.ko+x.kf, r=t?Math.round(x.ok/t*100):null, c=passCls(r);
      return xRow('xm-done',xOpen(x),`${xDate(x,'')}<div class="xm-t"><b>${xTitle(x)}</b><small>${esc(dayLabel(parse(x.date)))}${x.avg!=null?` · moyenne ${x.avg} %`:''}</small></div>${xCls(x)}<div class="cl-big xm-p ${c}"><b>${x.ok} / ${t}</b><div class="meter ${c}" aria-hidden="true"><i style="width:${r||0}%"></i></div></div><div class="xm-end">${x.ko?`<span class="chip bad">${pl(x.ko,'à reprendre','à reprendre')}</span>`:x.kf?`<span class="chip bad">${pl(x.kf,'échec de module','échecs de module')}</span>`:'<span class="chip ok">Tous réussis</span>'}</div>`,xLabel(x));}).join(''))
      :`<section class="panel"><p class="help">Aucun résultat pour l’instant.</p></section>`;
  }
  return tb+tiles+body;
}
/* Élève : ses prochains examens, ses résultats et ses reprises */
function studentExams(){
  const sid=S.student, me=!!sid, B=examBoard(x=>x.grp===S.group), nr=nextReprises();
  const mine=B.items.filter(x=>x.past&&!x.rep&&x.res[sid]).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
  const todo=mine.filter(x=>resKo(x.res[sid])), n=nr[S.group];
  const up=B.items.filter(x=>!x.past).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start).slice(0,6);
  const tb=`<div class="toolbar">${identitySelect()}<span class="grow"></span>${me&&mine.length?`<button class="btn" type="button" id="pr-releve" data-act="pr-releve" data-id="${esc(sid)}">${icon('print')}Imprimer mon relevé</button>`:''}</div>`;
  const note=me?repNotice({id:sid},B.items):'';
  const upH=up.length?xList('xm-me',[['Date'],['Examen'],['Moment','',1],['','r']],up.map(x=>{const k=daysBetween(todayISO(),x.date);return xRow('xm-me',examAct(x),`${xDate(x,x.rep?'rep':k<=2?'hot':'')}<div class="xm-t"><b>${xTitle(x)}</b>${xSub(x)?`<small>${xSub(x)}</small>`:''}</div><span class="xm-m">${esc(momentOf(x))}</span><div class="xm-end">${x.rep?'<span class="chip info">Reprise</span>':xWhen(x)}</div>`,xLabel(x));}).join('')):`<section class="panel"><p class="help">Les examens de votre classe apparaîtront ici dès qu’ils seront planifiés.</p></section>`;
  const resH=!me?'':mine.length?xList('xm-me',[['Date'],['Examen'],['Moment','',1],['Résultat','r']],mine.map(x=>{const v=x.res[sid];return xRow('xm-me','',`${xDate(x,'')}<div class="xm-t"><b>${xTitle(x)}</b></div><span class="xm-m">${esc(momentOf(x))}</span><div class="xm-end"><span class="chip ${RES[v][0]}">${RES[v][1]}${x.pct[sid]!=null?' · '+esc(noteTxt(x.pct[sid])):''}</span></div>`,'');}).join('')):`<section class="panel"><p class="help">Aucun résultat pour l’instant.</p></section>`;
  return tb+note+`<h2 class="xm-h">Prochains examens</h2>${upH}${me?`<h2 class="xm-h">Mes résultats</h2>${resH}`:''}`;
}
/* Ouvre les résultats d’une séance « Examen » de l’horaire */
function openSessExam(key){
  const x=allExamItems().find(k=>k.key===key);if(!x)return;
  if(!x.fromSess) return openExam(x.e.id);
  /* base : ce qui est affiché à l’ouverture ; à l’enregistrement, seuls les élèves changés depuis s’écrivent */
  const base={resultats:Object.assign({},examResOf(x)),pct:Object.assign({},examPctOf(x))};
  openDrawer({kind:'exam',id:null,sess:key,draft:{resultats:Object.assign({},base.resultats),pct:Object.assign({},base.pct),groupe:x.grp},base,err:'',warn:null,confirmDel:false});
}

/* Grille des résultats d’une classe : une ligne par élève, une colonne par examen passé (le plus récent à gauche) */
const GRID={reussi:['ok','✓'],echec:['bad','✗'],absent:['warn','Abs'],reprise:['info','✓R'],echecf:['fail','ÉM']};
function resultsGrid(gid,filter){
  const B=examBoard(x=>x.grp===gid&&(!filter||filter(x)));
  const xs=B.items.filter(x=>x.past&&!x.rep).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
  const els=studentsOf(gid).slice().sort(byElNum);
  if(!els.length) return '<p class="help">Aucun élève dans cette classe.</p>';
  if(!xs.length) return '<p class="help">Aucun examen passé pour l’instant : la grille se remplira au fil des examens.</p>';
  const code=x=>x.c&&x.c.code?x.c.code:'Exam.';
  const sub=x=>{const t=String(x.e.titre||'');return x.fromSess?t.replace(/^Examen\s*/,''):t;};
  const name=x=>x.c?(x.c.code?x.c.code+' ':'')+x.c.titre:(x.e.titre||'Examen');
  const head=xs.map(x=>{const d=parse(x.date),todo=x.got<x.els.length;
    return `<th scope="col" class="xg-h${todo?' todo':''}"><button type="button" ${xOpen(x)} title="${esc(`${name(x)}${sub(x)?' · '+sub(x):''} · ${dayLabel(d)}${todo?' · résultats à entrer':''}`)}"><b>${esc(code(x))}</b><small>${esc(sub(x))||'&nbsp;'}</small><small>${dn(d)} ${esc(fMonthS.format(d).replace('.',''))}</small></button></th>`;}).join('');
  const rows=els.map(e=>{let ok=0,ko=0,kf=0;
    const cells=xs.map(x=>{const v=x.res[e.id], g=GRID[v];if(resOk(v))ok++;else if(resKo(v))ko++;else if(v==='echecf')kf++;
      return `<td><button type="button" class="xg-c ${g?g[0]:'none'}" ${xOpen(x)} aria-label="${esc(`${e.nom} · ${name(x)} · ${v?RES[v][1]:'sans résultat'}`)}" title="${esc(v?RES[v][1]+(x.pct[e.id]!=null?' · '+noteTxt(x.pct[e.id]):''):'Sans résultat')}">${g&&x.pct[e.id]!=null?Math.round(x.pct[e.id]):g?g[1]:'·'}</button></td>`;}).join('');
    const t=ok+ko+kf, r=t?Math.round(ok/t*100):null;
    return `<tr><th scope="row" class="xg-n"><button type="button" class="xg-who" data-act="student" data-id="${esc(e.id)}"><span class="st-num sm" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span>${esc(e.nom)}</button></th><td class="xg-r ${passCls(r)}">${r==null?'—':r+' %'}${ko?`<small>${pl(ko,'à reprendre','à reprendre')}</small>`:''}${kf?`<small>${pl(kf,'échec de module','échecs de module')}</small>`:''}</td>${cells}</tr>`;}).join('');
  const foot=xs.map(x=>{const t=x.ok+x.ko+x.kf;return `<td class="xg-f">${t?`${x.ok}/${t}`:'—'}</td>`;}).join('');
  const legend=`<div class="xg-legend">${Object.entries(GRID).map(([k,[c,l]])=>`<span><i class="xg-c ${c}" aria-hidden="true">${l}</i>${RES[k][1]}</span>`).join('')}<span><i class="xg-c none" aria-hidden="true">·</i>Sans résultat</span></div>`;
  return legend+`<div class="xg-wrap"><table class="xg"><thead><tr><th scope="col" class="xg-n">Élève</th><th scope="col" class="xg-r">Réussite</th>${head}</tr></thead><tbody>${rows}</tbody><tfoot><tr><th scope="row" class="xg-n">Réussis</th><td class="xg-r"></td>${foot}</tr></tfoot></table></div>`;
}
/* Onglet Examens d’une fiche d’élève : ses résultats, ses reprises et ses prochains examens */
function studentExamsTab(e){
  const B=examBoard(x=>x.grp===e.groupe), nr=nextReprises(), n=nr[e.groupe];
  const mine=B.items.filter(x=>x.past&&!x.rep&&x.res[e.id]).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
  const pend=mine.filter(x=>resKo(x.res[e.id])), ok=mine.filter(x=>resOk(x.res[e.id])).length, t=ok+pend.length+mine.filter(x=>resFail(x.res[e.id])).length, rate=t?Math.round(ok/t*100):null;
  const bar=`<div class="st-bar"><p class="summary"><span><b>${mine.length}</b>${mine.length>1?'résultats':'résultat'}</span><span><b class="${passCls(rate)}">${rate==null?'—':rate+' %'}</b>de réussite</span><span class="${pend.length?'need':''}"><b>${pend.length}</b>à reprendre</span></p><span class="grow"></span>${mine.length?`<button class="btn sm" type="button" id="pr-releve" data-act="pr-releve" data-id="${esc(e.id)}">${icon('print')}Imprimer le relevé</button>`:''}</div>`;
  const note=repNotice(e,B.items);
  const res=mine.length?xList('xm-sres',[['Date'],['Examen'],['Résultat'],['','r']],mine.map(x=>{const v=x.res[e.id], can=canEditItem(x);
    return xRow('xm-sres',can?xOpen(x):'',`${xDate(x,'')}<div class="xm-t"><b>${xTitle(x)}</b>${xSub(x)?`<small>${xSub(x)}</small>`:''}</div><div><span class="chip ${RES[v][0]}">${RES[v][1]}${x.pct[e.id]!=null?' · '+esc(noteTxt(x.pct[e.id])):''}</span></div><div class="xm-end">${resKo(v)&&can?`<button class="btn sm" type="button" data-act="x-rep" data-key="${esc(x.key)}" data-el="${esc(e.id)}"${dis()}>Réussi en reprise</button>`:''}</div>`,xLabel(x));}).join('')):'<section class="panel"><p class="help">Aucun résultat inscrit.</p></section>';
  const up=B.up.slice(0,5);
  const upH=up.length?xList('xm-me',[['Date'],['Examen'],['Moment','',1],['','r']],up.map(x=>{const k=daysBetween(todayISO(),x.date);return xRow('xm-me',examAct(x),`${xDate(x,x.rep?'rep':k<=2?'hot':'')}<div class="xm-t"><b>${xTitle(x)}</b>${xSub(x)?`<small>${xSub(x)}</small>`:''}</div><span class="xm-m">${esc(momentOf(x))}</span><div class="xm-end">${x.rep?'<span class="chip info">Reprise</span>':xWhen(x)}</div>`,xLabel(x));}).join('')):'<section class="panel"><p class="help">Aucun examen prévu.</p></section>';
  return bar+note+`<h2 class="xm-h">Résultats</h2>${res}<h2 class="xm-h">À venir</h2>${upH}`;
}
/* Onglet Examens d’une fiche de classe : réussite, grille des résultats et prochains examens */
function classExamsTab(g){
  const B=examBoard(x=>x.grp===g.id);
  const bar=`<div class="st-bar"><p class="summary"><span><b class="${passCls(B.rate)}">${B.rate==null?'—':B.rate+' %'}</b>de réussite</span><span class="${B.todo.length?'need':''}"><b>${B.todo.length}</b>${B.todo.length>1?'examens à compléter':'examen à compléter'}</span><span class="${B.reps.length?'need':''}"><b>${B.reps.length}</b>${B.reps.length>1?'reprises à faire':'reprise à faire'}</span></p></div>`;
  const up=B.up.slice(0,5);
  const upH=up.length?xList('xm-me',[['Date'],['Examen'],['Moment','',1],['','r']],up.map(x=>{const k=daysBetween(todayISO(),x.date);return xRow('xm-me',xOpen(x),`${xDate(x,x.rep?'rep':k<=2?'hot':'')}<div class="xm-t"><b>${xTitle(x)}</b>${xSub(x)?`<small>${xSub(x)}</small>`:''}</div><span class="xm-m">${esc(momentOf(x))}</span><div class="xm-end">${x.rep?'<span class="chip info">Reprise</span>':xWhen(x)}</div>`,xLabel(x));}).join('')):'<section class="panel"><p class="help">Aucun examen prévu.</p></section>';
  return bar+`<section class="panel xg-panel"><h2>Grille des résultats</h2>${resultsGrid(g.id)}</section><h2 class="xm-h">Prochains examens</h2>${upH}`;
}

/* ---------- Proposer des enseignants ----------
   Pour une séance à combler : les enseignants qui ne sont pas déjà pris à ce moment ni en congé, qui ont le module dans leurs
   compétences ; d’abord ceux qui se sont dits disponibles et le chargé du module, puis ceux qui ont le moins d’heures
   prévues dans les 30 prochains jours (pour équilibrer). Rien n’est attribué sans un clic. */
let _afLoad=null;
function afLoad(){
  const t=todayISO();
  if(_afLoad&&_afLoad.t===t&&_afLoad.c===S.data.cours&&_afLoad.a===S.data.candidatures) return _afLoad.v;
  const v={};
  for(const s of sessionsBetween(t,iso(addDays(new Date(),30)))) if(s.kind==='cours'&&!s.cancelled) for(const id of new Set(s.tch)) if(id) v[id]=(v[id]||0)+sHours(s);
  _afLoad={t,c:S.data.cours,a:S.data.candidatures,v};return v;
}
function afSuggest(s,a,extra){
  const L=afLoad(), add=extra||{}, k=modKey(s.c), mod=k!=null?comps().find(x=>+x.code===k):null;
  return teachers().filter(t=>!a.assigned.includes(t.id)&&!onLeave(t)&&hasComp(t,s.c)&&!busyAt(t.id,s)&&!(add[t.id]||[]).some(o=>o.date===s.date&&o.start<s.end&&s.start<o.end))
    .map(t=>{const dispo=dispoCovers(dispoOf(t.id,s.date),s), ch=!!mod&&mod.charge===t.id, pend=a.pending.includes(t.id), h=(L[t.id]||0)+(add[t.id]||[]).reduce((n,o)=>n+sHours(o),0);
      return {t,dispo,ch,pend,h,score:(pend?4:0)+(dispo?3:0)+(ch?2:0)};})
    .sort((x,y)=>y.score-x.score||x.h-y.h||collator.compare(x.t.nom,y.t.nom));
}
const afWhy=o=>[o.pend?'a postulé':'',o.dispo?'disponible':'',o.ch?'chargé du module':'',`${hrFmt(o.h)} h prévues sur 30 jours`].filter(Boolean).join(' · ');
/* Dans la fenêtre d’une séance : les trois meilleurs */
function afSuggestHTML(s,a){
  const L=afSuggest(s,a).slice(0,3);if(!L.length) return '';
  return `<div class="af-sugg" id="af-sugg"><p class="sb-h3">Proposés</p><ul class="af-list">${L.map(o=>`<li>${avHTML(o.t.nom,o.t.photo||'')}<span class="nm">${esc(o.t.nom)}<small>${esc(afWhy(o))}</small></span><span class="af-btns"><button class="btn sm yes" type="button" data-act="af-sugg" data-tid="${esc(o.t.id)}" ${sAt(s)}${dis()}>Attribuer</button></span></li>`).join('')}</ul></div>`;
}
/* Sur la page des affectations : une proposition pour chaque place à combler, à accepter d’un coup */
function afAutoBar(open){
  const n=open.filter(x=>x.st.open>0).length;if(!n) return '';
  return `<div class="row af-auto"><button class="btn" type="button" id="af-auto" data-act="af-auto">${icon('spark')}Proposer des enseignants</button><span class="muted sm">pour ${pl(n,'séance à combler','séances à combler')}, selon les disponibilités, les compétences et les heures de chacun.</span></div>`;
}
function afPlan(){
  const hz=[7,30,90].includes(+S.pg.hz)?+S.pg.hz:30, g=S.pg.g||'', add={}, out=[];
  for(const s of upcomingSessions(hz).filter(x=>!g||x.grp===g)){
    const a=staffing(s);if(a.open<=0) continue;
    const picks=[];
    for(let i=0;i<a.open;i++){const o=afSuggest(s,Object.assign({},a,{assigned:a.assigned.concat(picks.map(p=>p.t.id))}),add)[0];if(!o)break;picks.push(o);(add[o.t.id]=add[o.t.id]||[]).push(s);}
    out.push({s,a,picks});
  }
  return out;
}
function afAutoDrawer(d){
  if(!d.plan) d.plan=afPlan();
  const P=d.plan, n=P.reduce((k,x)=>k+x.picks.length,0), none=P.filter(x=>x.picks.length<x.a.open);
  return dTop('Affectations','Enseignants proposés',`${pl(n,'proposition','propositions')} pour ${pl(P.length,'séance','séances')}`)+`<div class="dr-body">
    <p class="help">Chaque proposition respecte les compétences, les congés et les autres séances ; elle tient compte des disponibilités et équilibre les heures. Décochez celles que vous ne voulez pas.</p>
    <ul class="af-plan">${P.map((x,i)=>`<li><div><b>${sTitle(x.s)}</b><small class="muted"> · ${esc(sDay(x.s))} · ${esc(momentOf(x.s))} · ${esc(gName(x.s.grp))}</small></div>${x.picks.map((o,j)=>`<label class="ck"><input type="checkbox" data-afp="${i}:${j}"${(d.off||[]).includes(i+':'+j)?'':' checked'}> ${esc(o.t.nom)} <small class="muted">${esc(afWhy(o))}</small></label>`).join('')}${x.picks.length<x.a.open?`<p class="bad-t sm">${x.picks.length?'Pas assez d’enseignants libres':'Aucun enseignant libre avec ce module'}.</p>`:''}</li>`).join('')}</ul>
    ${none.length?`<p class="help">${pl(none.length,'séance reste','séances restent')} à combler à la main.</p>`:''}</div>
    <div class="dr-foot"><button class="btn primary" type="button" id="af-auto-go" data-act="af-auto-go"${n&&!S.busy?'':' disabled'}>Attribuer les propositions cochées</button></div>`;
}
async function afAutoGo(){
  const d=S.dr;if(!d||!d.plan||S.busy) return;
  const off=new Set(d.off||[]), fns=[];let n=0;
  d.plan.forEach((x,i)=>x.picks.forEach((o,j)=>{if(off.has(i+':'+j))return;n++;fns.push(()=>col('candidatures').doc(candId(x.s.key,o.t.id)).set(Object.assign(candDoc(x.s,o.t.id,'approuve'),{par:'admin'})));}));
  if(!n) return;
  S.dr=null;
  if(await runAll(fns,pl(n,'enseignant attribué','enseignants attribués'))) logEv('aff',`a attribué ${pl(n,'enseignant proposé','enseignants proposés')} automatiquement`);
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!/^af-(sugg|auto)/.test(b.dataset.act))return;
  if(b.dataset.act==='af-auto') openDrawer({kind:'fo',mode:'afauto'});
  else if(b.dataset.act==='af-auto-go') await afAutoGo();
  else if(b.dataset.act==='af-sugg'){const se=findSess(b.dataset.date,b.dataset.key), tv=b.dataset.tid;if(!se||!tv)return;
    if(await affSetStatus(se,tv,'approuve',`${tName(tv)} est attribué à ${W('cette séance','ce cours')}`,{par:'admin'})) logEv('aff',`a attribué ${tName(tv)} à la séance (proposé)`,sObj(se),se);}
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset||t.dataset.afp==null||!S.dr||S.dr.mode!=='afauto') return;
  const s=new Set(S.dr.off||[]);if(t.checked)s.delete(t.dataset.afp);else s.add(t.dataset.afp);S.dr.off=[...s];
});
/* ---------- Affectation des enseignants : requis, candidatures, remplacements, disponibilités ----------
   candidatures/<séance__enseignant> : { seance, cours, groupe, date, debut, fin, enseignant, statut }
     statut : attente (a postulé) · approuve · refuse · retire (retiré de ce cours par l’administration)
   remplacements/<séance__enseignant> : l’enseignant attribué demande à être remplacé ({ motif })
   disponibilites/<enseignant> : { jours : { '2026-10-13' : 'J' | 'AM' | 'PM' } }
   Le titulaire du module (le chargé de cours en vigueur à la date de la séance, voir ensAt) donne tous ses cours,
   sauf ceux dont on l’a retiré. */
const candId=(key,tid)=>(String(key)+'__'+String(tid)).replace(/[^A-Za-z0-9_-]/g,'-');
let _aff=null;
function affIdx(){
  const a=S.data.candidatures, r=S.data.remplacements;
  if(_aff&&_aff.a===a&&_aff.r===r) return _aff;
  const by={}, rp={};
  for(const d of a)(by[d.seance]||(by[d.seance]=[])).push(d);
  for(const d of r) rp[d.seance+'|'+d.enseignant]=d;
  return _aff={a,r,by,rp};
}
/* Module du programme (menu Modules) d’un cours, d’après son sigle « M7 » */
const modKey=c=>{const m=/^M?(\d+)$/i.exec(String(c&&c.code||'').trim());return m?+m[1]:null;};
const modOf=c=>{const k=modKey(c);return k==null?null:comps().find(x=>+x.code===k)||null;};
/* Enseignants requis : ceux du cours du module que la séance donne (le plus grand s’il y en a plusieurs).
   Pour un examen, une reprise ou une activité : la valeur réglée sur la séance, sinon 1 (0 pour une activité). */
const reqOf=s=>{const x=s.extra||s.sl||{}, m=modOf(s.c), ks=m?xCours(m,x):[];if(ks.length)return Math.max(...ks.map(cReq));if(x.requis!=null&&x.requis!=='')return Math.max(0,+x.requis||0);if(isActivity(s.c))return 0;return m&&+m.requis>0?+m.requis:reqDef();};
const linkedX=s=>!!(s&&s.extra&&acad()&&xCours(modOf(s.c),s.extra).length);
/* ---------- Le titulaire daté : changer le chargé de cours (ou l’enseignant d’un cours) ne change pas les séances passées ----------
   config/ecole.competences[].chargeHist et cours/<id>.ensHist : [{ ens, du }], du : le moment du changement
   (« 2026-11-16T09:30 », heure locale ; '' : depuis toujours). Une séance revient à la période en vigueur à son début :
   celles qui ont commencé avant le changement restent au précédent. La dernière période suit toujours le titulaire actuel
   (charge, enseignant) : un changement fait ailleurs, sans historique, ne touche qu’elle. Sans historique (données d’avant),
   le titulaire actuel vaut pour toutes les dates, comme avant. */
const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const ensHistL=h=>(Array.isArray(h)?h:[]).filter(x=>x&&typeof x==='object').map(x=>({ens:String(x.ens||''),du:String(x.du||'')})).sort((a,b)=>a.du.localeCompare(b.du));
/* when : le début de la séance (« 2026-10-09T08:00 ») ; une date seule compte comme le début de la journée */
function ensDated(h,cur,when){
  const L=ensHistL(h);if(L.length<2||!when) return cur;
  let i=0;for(let j=0;j<L.length;j++) if(L[j].du<=when) i=j;
  return i===L.length-1?cur:L[i].ens;
}
/* Ajoute un changement à l’historique, maintenant : les séances déjà commencées restent au précédent.
   f(s) dit si une séance est de ce module (ou de ce cours). Si la période en cours a commencé aujourd’hui et qu’aucune
   de ses séances n’a commencé depuis, elle est remplacée. Renvoie null s’il ne reste qu’une période. */
function ensHistAdd(h,old,nu,f){
  const t=todayISO(), now=nowMin(), at=t+'T'+hhmm(now), L=ensHistL(h);
  if(!L.length) L.push({ens:old||'',du:''});
  const last=L[L.length-1];last.ens=old||'';
  const from=last.du.slice(0,10)===t?toMin(last.du.slice(11)):NaN;
  const idle=!isNaN(from)&&!sessionsOn(t).some(s=>!s.cancelled&&(!f||f(s))&&s.start>=from&&s.start<=now);
  if(last.du>=at||idle) last.ens=nu||''; else L.push({ens:nu||'',du:at});
  const M=L.filter((x,i)=>i===0||x.ens!==L[i-1].ens);
  return M.length>1?M:null;
}
/* Le début d’une séance d’après sa clé (cours_séance_date) : « 2026-10-09T08:00 », ou la date seule */
function sessWhen(c,key){
  const k=String(key||''), m=/_(\d{4}-\d{2}-\d{2})$/.exec(k);if(!m) return '';
  const sid=k.slice(String(c.id).length+1,m.index), x=(c.extras||[]).find(e=>e.id===sid)||(c.creneaux||[]).find(e=>e.id===sid), a=toMin(x&&x.debut);
  return m[1]+(isNaN(a)?'':'T'+hhmm(a));
}
const sWhen=s=>s.date+'T'+hhmm(s.start);
/* Le titulaire d’un cours au moment when : le chargé de cours du module en vigueur alors, sinon l’enseignant du cours */
function ensAt(c,when){
  if(!c) return '';
  const m=modOf(c), own=c.ens0!==undefined?c.ens0:(c.enseignant||'');
  if(m) return ensDated(m.chargeHist,m.charge||'',when)||own;
  return ensDated(c.ensHist,c.enseignant||'',when);
}
function tchOf(c,key){
  const t=ensAt(c,sessWhen(c,key));
  const cs=affIdx().by[key];if(!cs) return [t];
  const out=[];
  if(t&&!cs.some(x=>x.enseignant===t&&x.statut==='retire')) out.push(t);
  for(const x of cs) if(x.statut==='approuve'&&!out.includes(x.enseignant)) out.push(x.enseignant);
  return out;
}
function staffing(s){
  const I=affIdx(), cs=I.by[s.key]||[], st={}, known=id=>!!byId(S.data.enseignants,id);
  for(const d of cs) st[d.enseignant]=d.statut;
  const assigned=s.tch.filter(id=>id&&known(id));
  const pending=cs.filter(d=>d.statut==='attente'&&known(d.enseignant)).map(d=>d.enseignant);
  const remp=assigned.filter(t=>I.rp[s.key+'|'+t]);
  const requis=reqOf(s), firm=assigned.length-remp.length, clash=isPast(s)?[]:assigned.filter(t=>busyAt(t,s));
  return {requis,assigned,pending,remp,st,firm,clash,rclash:isPast(s)?[]:ressClash(s),open:Math.max(0,requis-firm)};
}
const DISPO={J:'Toute la journée',AM:'Avant-midi',PM:'Après-midi'};
/* Le symbole de chaque état, pour ne pas le donner par la couleur seule (et en court sur téléphone) */
const DISPO_S={J:'Jour',AM:'AM',PM:'PM'};
const dispoOf=(tid,ds)=>{const d=S.data.dispos[tid];return (d&&d.jours&&d.jours[ds])||'';};
const dispoCovers=(v,s)=>v==='J'||(v==='AM'&&momentOf(s)==='Avant-midi')||(v==='PM'&&momentOf(s)==='Après-midi');
const hasComp=(t,c)=>{const k=modKey(c);return k==null||((t&&t.competences)||[]).some(x=>+x===k);};
/* Le même module donné à deux classes au même moment n’est pas un conflit : l’enseignant a les deux classes ensemble */
const sameMod=(a,b)=>acad()&&modKey(a)!=null&&modKey(a)===modKey(b);
const busyAt=(tid,s)=>sessionsOn(s.date).some(o=>o.key!==s.key&&!o.cancelled&&o.tch.includes(tid)&&o.start<s.end&&s.start<o.end&&!sameMod(o.c,s.c));
const sHours=s=>Math.round((s.extra?sessMinutes(s.extra):s.end-s.start)/6)/10;
const sTitle=s=>`${codeOf(s.c)}${esc(s.c.titre)}`;
const sSub=s=>esc([sessLabel(s),cardKind(tagsOf(s)).kind].filter(Boolean).join(' · '));
const sAria=s=>`${s.c.titre} · ${dayLabel(parse(s.date))} · ${gName(s.grp)}`;
const sAt=s=>`data-key="${esc(s.key)}" data-date="${s.date}"`;
const sHot=s=>daysBetween(todayISO(),s.date)<=2?'hot':'';
const sDay=s=>{const d=parse(s.date);return `${WD[d.getDay()]} ${dn(d)} ${fMonthS.format(d)}`;};
const weekCount=(tid,mon)=>{let n=0;for(let i=0;i<5;i++)for(const x of sessionsOn(iso(addDays(mon,i))))if(!x.cancelled&&x.tch.includes(tid))n++;return n;};
function upcomingSessions(days){return sessionsBetween(todayISO(),iso(addDays(new Date(),days))).filter(s=>s.kind==='cours'&&!s.cancelled&&!isPast(s));}
const candDoc=(s,tid,statut)=>({seance:s.key,cours:s.c.id,groupe:s.grp||'',date:s.date,debut:s.sl.debut,fin:s.sl.fin,enseignant:tid,statut,maj:new Date().toISOString()});
const affTile=(k,key,tab,lbl,val,cls,sub)=>`<button type="button" class="xm-tile" id="${k}-${key}" data-act="pg-set" data-k="${k}" data-v="${key}" aria-pressed="${tab===key}"><span class="lbl">${lbl}</span><b class="${cls}">${val}</b><small>${sub}</small></button>`;

/* ---------- Enseignant : mes cours (à pourvoir, en attente, attribués, donnés) ---------- */
function teacherBoard(tid){
  const t=byId(S.data.enseignants,tid)||{}, I=affIdx(), open=[], wait=[], mine=[], noDispo=[];
  for(const s of upcomingSessions(horizonJ())){
    const st=staffing(s), my=st.st[tid];
    if(st.assigned.includes(tid)){mine.push({s,st,remp:I.rp[s.key+'|'+tid]||null});continue;}
    if(my==='attente'||my==='refuse'){wait.push({s,st,v:my});continue;}
    if(my==='retire'||st.open<=0||!hasComp(t,s.c)||onLeave(t)) continue;
    if(busyAt(tid,s)) continue;
    if(!dispoCovers(dispoOf(tid,s.date),s)){noDispo.push({s,st});continue;}
    open.push({s,st});
  }
  const past=sessionsBetween(yearStart(),todayISO()).filter(s=>s.kind==='cours'&&!s.cancelled&&isPast(s)&&s.tch.includes(tid)).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
  return {t,open,wait,mine,past,noDispo};
}
function myCoursesPage(){
  if(!teachers().length) return emptyBox('Aucun enseignant inscrit','L’administration ajoute les enseignants dans le menu Personnel.');
  const tid=S.teacher, st=S.pg, B=teacherBoard(tid), tab=['open','wait','mine','past'].includes(st.mt)?st.mt:'open', can=S.conn==='shared';
  const nWait=B.wait.filter(x=>x.v==='attente').length, nRef=B.wait.length-nWait, nx=B.mine[0], hrs=Math.round(B.past.reduce((n,s)=>n+sHours(s),0));
  const myMods=((B.t.competences||[]).map(Number).filter(n=>!isNaN(n)).sort((a,b)=>a-b));
  const hasDispo=Object.keys((S.data.dispos[tid]||{}).jours||{}).some(d=>d>=todayISO());
  const tb=`<div class="toolbar">${identitySelect()}<p class="summary u-m0"><span>${myMods.length?`Vos modules : <b class="u-fs875" title="${esc(myMods.map(n=>'M'+n).join(', '))}">${myMods.length>6?pl(myMods.length,'module','modules'):esc(myMods.map(n=>'M'+n).join(', '))}</b>`:'Aucun module inscrit à vos compétences'}</span></p><span class="grow"></span><button class="btn" type="button" id="go-dispos" data-act="nav" data-page="dispos">${icon('calok')}Mes disponibilités</button></div>`;
  const tiles=`<div class="xm-tiles" role="group" aria-label="${W('Mes séances','Mes cours')}">
    ${affTile('mt','open',tab,'À pourvoir',B.open.length,'','selon vos disponibilités')}
    ${affTile('mt','wait',tab,'En attente de réponse',nWait,nWait?'warn':'',nRef?pl(nRef,'candidature refusée','candidatures refusées'):nWait?(nWait>1?'candidatures envoyées':'candidature envoyée'):'Aucune candidature')}
    ${affTile('mt','mine',tab,W('Séances attribuées','Cours attribués'),B.mine.length,'',nx?'Prochain : '+esc(sDay(nx.s).toLowerCase()):W('Aucune séance à venir','Aucun cours à venir'))}
    ${affTile('mt','past',tab,W('Séances données','Cours donnés'),B.past.length,'',B.past.length?`${hrs} h depuis la rentrée`:'Aucun pour l’instant')}
  </div>`;
  const head=[['Date'],[W('Séance','Cours')],['Classe'],['Moment','',1],['','r']];
  const cells=(s,end)=>`${xDate(s,sHot(s))}<div class="xm-t"><b>${sTitle(s)}</b>${sSub(s)?`<small>${sSub(s)}</small>`:''}</div>${xCls(s)}<span class="xm-m">${esc(momentOf(s))}</span><div class="xm-end">${end}</div>`;
  let body='';
  if(tab==='open'){
    body=B.open.length?xList('xm-a5',head,B.open.map(({s,st})=>xRow('xm-a5','',cells(s,`${st.requis>1?`<span class="chip off">${st.firm} sur ${st.requis}</span>`:''}${!permOn('cand')?'<span class="chip off">Attribuée par l’administration</span>':can?`<button class="btn sm" type="button" data-act="af-apply" ${sAt(s)}${dis()}>${icon('plus')}Postuler</button>`:''}`),'')).join(''))
      :onLeave(B.t)?emptyBox('Vous êtes en congé',W('Les séances à pourvoir vous seront proposées à votre retour.','Les cours à pourvoir vous seront proposés à votre retour.'))
      :!myMods.length?emptyBox('Vos compétences ne sont pas encore inscrites','L’administration indique dans votre dossier les modules que vous pouvez donner. '+W('Les séances','Les cours')+' à pourvoir apparaîtront ici ensuite.')
      :!hasDispo?emptyBox('Indiquez vos disponibilités',W('Les séances à pourvoir sont proposées selon les jours où vous êtes disponible.','Les cours à pourvoir sont proposés selon les jours où vous êtes disponible.'),`<button class="btn primary" type="button" data-act="nav" data-page="dispos">${icon('calok')}Indiquer mes disponibilités</button>`)
      :`<section class="panel"><p class="help">${W('Aucune séance','Aucun cours')} à pourvoir les jours où vous êtes disponible.${B.noDispo.length?` ${pl(B.noDispo.length,W('séance cherche','cours cherche'),W('séances cherchent','cours cherchent'))} un enseignant d’autres jours :`:''}</p></section>`
        +(B.noDispo.length?xList('xm-a5',head,B.noDispo.slice(0,10).map(({s,st})=>xRow('xm-a5','',cells(s,`${st.requis>1?`<span class="chip off">${st.firm} sur ${st.requis}</span>`:''}${can&&permOn('cand')?`<button class="btn sm" type="button" data-act="af-apply" ${sAt(s)}${dis()} aria-label="${esc('Postuler : '+sAria(s))}">${icon('plus')}Postuler</button>`:`<button class="btn sm ghost" type="button" data-act="dp-at" data-date="${s.date}" aria-label="${esc('Mes disponibilités du '+dayLabel(parse(s.date)).toLowerCase())}">${icon('calok')}Mes disponibilités</button>`}`),'')).join(''))
          +(B.noDispo.length>10?`<p class="help u-mt8">Et ${B.noDispo.length-10} autres : ajoutez des disponibilités pour les voir avec les autres.</p>`:''):'');
  }else if(tab==='wait'){
    body=B.wait.length?xList('xm-a5',head,B.wait.map(({s,v})=>xRow('xm-a5','',cells(s,v==='attente'?`<span class="chip warn">En attente</span>${can?`<button class="btn sm ghost" type="button" data-act="af-withdraw" ${sAt(s)}${dis()}>Retirer</button>`:''}`:'<span class="chip bad">Refusée</span>'),'')).join(''))
      :'<section class="panel"><p class="help">Aucune candidature en attente.</p></section>';
  }else if(tab==='mine'){
    const lim=+st.lim||25;
    body=B.mine.length?xList('xm-a5',head,B.mine.slice(0,lim).map(({s,remp})=>{
        const ask=st.rp===s.key&&!remp;
        return xRow('xm-a5','',cells(s,remp?`<span class="chip warn">Remplacement demandé</span>${can?`<button class="btn sm ghost" type="button" data-act="af-remp-cancel" ${sAt(s)}${dis()}>Annuler</button>`:''}`:can&&!ask&&permOn('remp')?`<button class="btn sm" type="button" data-act="pg-set" data-k="rp" data-v="${esc(s.key)}">Demander un remplacement</button>`:''),'')
          +(ask?`<form class="xm-row af-ask" data-form="af-remp" ${sAt(s)}><label class="field"><span>Raison du remplacement (facultatif)</span><input id="rp-motif" maxlength="140" autocomplete="off" placeholder="Ex. garde en caserne ce jour-là"></label><button class="btn sm primary" type="submit"${dis()}>Envoyer la demande</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="rp" data-v="">Annuler</button></form>`:'');}).join(''))
        +(B.mine.length>lim?`<div class="row u-mt12"><button class="btn" type="button" data-act="pg-set" data-k="lim" data-v="${lim+25}">Afficher plus (${B.mine.length-lim})</button></div>`:'')
      :`<section class="panel"><p class="help">${W('Aucune séance attribuée','Aucun cours attribué')} à venir.</p></section>`;
  }else{
    const lim=+st.lim||25;
    body=B.past.length?xList('xm-a5',head,B.past.slice(0,lim).map(s=>xRow('xm-a5','',cells(s,`<span class="xm-m">${String(sHours(s)).replace('.',',')} h</span>`),'')).join(''))
        +(B.past.length>lim?`<div class="row u-mt12"><button class="btn" type="button" data-act="pg-set" data-k="lim" data-v="${lim+25}">Afficher plus (${B.past.length-lim})</button></div>`:'')
      :`<section class="panel"><p class="help">${W('Aucune séance donnée','Aucun cours donné')} depuis la rentrée.</p></section>`;
  }
  return tb+tiles+body;
}

/* ---------- Disponibilités : un mois, du lundi au vendredi ; un clic change la journée ---------- */
function dispoDraft(tid){
  const st=S.pg, doc=S.data.dispos[tid];
  if(!st.dd||st.dd.tid!==tid||!st.dd.dirty) st.dd={tid,jours:Object.assign({},(doc&&doc.jours)||{}),dirty:false,maj:doc&&doc.maj};
  return st.dd;
}
function dispoMonthDays(ym){
  const [Y,M]=ym.split('-').map(Number), out=[];
  for(let d=new Date(Y,M-1,1);d.getMonth()===M-1;d=addDays(d,1)){const j=(d.getDay()+6)%7;if(j<5)out.push({d,ds:iso(d),j});}
  return out;
}
const dispoLocked=ds=>ds<todayISO()||!!offDay(ds);
function dispoCalHTML(tid,edit){
  const st=S.pg, ym=/^\d{4}-\d{2}$/.test(st.dm||'')?st.dm:todayISO().slice(0,7), [Y,M]=ym.split('-').map(Number);
  const dr=dispoDraft(tid), days=dispoMonthDays(ym), today=todayISO(), mName=fMonth.format(new Date(Y,M-1,1));
  const mine=new Set();for(const {ds} of days) if(sessionsOn(ds).some(s=>!s.cancelled&&s.tch.includes(tid))) mine.add(ds);
  let n=0;for(const {ds} of days) if(dr.jours[ds]) n++;
  const first=days[0], lead=first?first.j:0;
  let cells='';for(let i=0;i<lead;i++) cells+='<span class="dp-x" aria-hidden="true"></span>';
  for(const {d,ds,j} of days){
    const v=dr.jours[ds]||'', off=offDay(ds), lock=dispoLocked(ds);
    cells+=`<button type="button" class="dp-c${v&&!off?' on v-'+v:''}${ds<today?' past':''}${off?' off':''}${ds===today?' is-today':''}" id="dp-${ds}" data-act="dp-day" data-date="${ds}"${edit&&!lock?'':' disabled'} aria-label="${esc(`${dayLabel(d)} : ${off||DISPO[v]||'non disponible'}${mine.has(ds)?W(', séance attribuée',', cours attribué'):''}`)}"><b>${d.getDate()}</b><span class="dp-l">${off?esc(off):v?DISPO[v]:'—'}</span><span class="dp-s">${off?'Congé':v?DISPO_S[v]:'—'}</span>${mine.has(ds)?`<i class="dp-dot" title="${W('Séance attribuée','Cours attribué')} ce jour-là"></i>`:''}</button>`;
  }
  let state='Aucune modification';if(dr.dirty)state='Modifications non enregistrées';else if(dr.maj){const t=new Date(dr.maj);if(!isNaN(t))state=`Enregistrées le ${shortDate(t)}`;}
  return `<div class="toolbar dp-bar"><div class="weeknav"><button class="icon-btn" type="button" id="dp-prev" data-act="dp-month" data-n="-1" aria-label="Mois précédent">${icon('left')}</button><span class="range" id="dp-month">${esc(mName.charAt(0).toUpperCase()+mName.slice(1))} ${Y}</span><button class="icon-btn" type="button" id="dp-next" data-act="dp-month" data-n="1" aria-label="Mois suivant">${icon('right')}</button></div>
      <p class="summary u-m0"><span><b>${n}</b>${n>1?'jours disponibles':'jour disponible'}</span></p><span class="grow"></span>
      ${edit?`<button class="btn sm" type="button" data-act="dp-all">Tout le mois</button><button class="btn sm ghost" type="button" data-act="dp-none">Effacer le mois</button>`:''}</div>
    <div class="dp-grid" role="group" aria-label="${esc('Disponibilités de '+mName+' '+Y)}">${DAYS.map((nm,i)=>edit?`<button type="button" class="dp-wd" data-act="dp-col" data-j="${i}" title="${esc('Tous les '+nm.toLowerCase()+'s du mois')}" aria-label="${esc('Tous les '+nm.toLowerCase()+'s du mois')}"><span class="dp-l">${nm}</span><span class="dp-s">${nm.slice(0,3)}</span></button>`:`<span class="dp-wd" title="${esc(nm)}"><span class="dp-l">${nm}</span><span class="dp-s">${nm.slice(0,3)}</span></span>`).join('')}${cells}</div>
    <div class="dp-legend"><span><i class="dp-k v-J" aria-hidden="true"></i>Jour : toute la journée</span><span><i class="dp-k v-AM" aria-hidden="true"></i>AM : avant-midi</span><span><i class="dp-k v-PM" aria-hidden="true"></i>PM : après-midi</span><span><i class="dp-dot"></i>${W('Séance attribuée','Cours attribué')}</span></div>
    ${edit?`<div class="row dp-save"><button class="btn primary" type="button" id="dp-save" data-act="dp-save"${S.busy||!dr.dirty?' disabled':''}>Enregistrer</button><span class="muted sm" id="dp-state">${state}</span></div><p class="help">Un clic sur un jour : toute la journée, puis avant-midi, puis après-midi, puis non disponible. Un clic sur « Lundi » change tous les lundis du mois.</p>`:''}`;
}
function disposPage(){
  if(!teachers().length) return emptyBox('Aucun enseignant inscrit','L’administration ajoute les enseignants dans le menu Personnel.');
  const sel=identitySelect();
  return (sel?`<div class="toolbar">${sel}</div>`:'')+`<section class="panel dp-panel">${dispoCalHTML(S.teacher,S.conn==='shared')}</section>`;
}

/* ---------- Administration : affectations (cours à combler, candidatures, remplacements) ---------- */
const dispoChip=(tid,s)=>{const v=dispoOf(tid,s.date);return dispoCovers(v,s)?'<span class="chip ok">Disponible</span>':v?`<span class="chip warn">Disponible : ${DISPO[v].toLowerCase()}</span>`:'<span class="chip off">Disponibilité non indiquée</span>';};
const whoCell=(tid,sub)=>`<div class="xm-who">${avHTML(tName(tid),photoOf(tid))}<span class="xm-t"><b>${esc(tName(tid))}</b>${sub?`<small>${sub}</small>`:''}</span></div>`;
function affCell(st){
  const c=st.clash.length?'bad':st.open>0?(st.firm?'warn':'bad'):'ok';
  if(!st.requis&&!st.clash.length) return `<div class="af-n"><b class="none">—</b><small>${st.assigned.length?st.assigned.map(id=>esc(shortName(tName(id)))).join(', '):'aucun enseignant requis'}</small></div>`;
  return `<div class="af-n ${c}"><b>${st.firm} / ${st.requis}</b><small>${st.clash.length?'Conflit : '+st.clash.map(id=>esc(shortName(tName(id)))).join(', '):st.pending.length?pl(st.pending.length,'candidat','candidats'):st.open>0?'aucun candidat':st.assigned.map(id=>esc(shortName(tName(id)))).join(', ')}</small></div>`;
}
function affPage(){
  const st=S.pg, g=st.g||'', hz=[7,14,30,90].includes(+st.hz)?+st.hz:30, tab=['open','cand','remp','all'].includes(st.at)?st.at:'open', t=todayISO(), can=isAdmin()&&S.conn==='shared';
  const up=upcomingSessions(hz).filter(s=>!g||s.grp===g).map(s=>({s,st:staffing(s)}));
  const open=up.filter(x=>x.st.open>0||x.st.clash.length||x.st.rclash.length), nClash=open.filter(x=>x.st.clash.length||x.st.rclash.length).length;
  const live=d=>{if(d.date<t||(g&&d.groupe!==g))return null;const s=findSess(d.date,d.seance);return s&&!s.cancelled&&!isPast(s)&&byId(S.data.enseignants,d.enseignant)?s:null;};
  const cands=[];for(const d of S.data.candidatures){if(d.statut!=='attente')continue;const s=live(d);if(s)cands.push({d,s});}
  const remps=[];for(const d of S.data.remplacements){const s=live(d);if(s&&s.tch.includes(d.enseignant))remps.push({d,s});}
  const bySess=(a,b)=>a.s.date.localeCompare(b.s.date)||a.s.start-b.s.start;cands.sort(bySess);remps.sort(bySess);
  const tb=`<div class="toolbar"><select id="x-g" aria-label="Classe"><option value="">Toutes les classes</option>${groups().map(x=>`<option value="${esc(x.id)}"${g===x.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select><select id="af-hz" aria-label="Période"><option value="7"${hz===7?' selected':''}>7 prochains jours</option><option value="14"${hz===14?' selected':''}>14 prochains jours</option><option value="30"${hz===30?' selected':''}>30 prochains jours</option><option value="90"${hz===90?' selected':''}>90 prochains jours</option></select></div>`;
  const full=up.filter(x=>x.st.open<=0&&!x.st.clash.length&&!x.st.rclash.length).length;
  const tiles=`<div class="xm-tiles" role="group" aria-label="Affectations">
    ${affTile('at','open',tab,W('Séances à régler','Cours à régler'),open.length,open.length?'warn':'',open.length?(nClash?`${pl(nClash,'conflit d’horaire','conflits d’horaire')}`:`à combler d’ici ${hz} jours`):W('Toutes les séances sont comblées','Tous les cours sont comblés'))}
    ${affTile('at','cand',tab,'Candidatures',cands.length,cands.length?'warn':'',cands.length?'en attente de votre réponse':'Aucune en attente')}
    ${affTile('at','remp',tab,'Remplacements',remps.length,remps.length?'bad':'',remps.length?(remps.length>1?'demandés':'demandé'):'Aucune demande')}
    ${affTile('at','all',tab,W('Toutes les séances','Tous les cours'),up.length,'',`${full} ${full>1?'complets':'complet'} · ${hz} jours`)}
  </div>`;
  const sessRows=list=>{const lim=+st.lim||30;
    return xList('xm-a6',[['Date'],[W('Séance','Cours')],['Classe'],['Moment','',1],['Enseignants'],['','r']],list.slice(0,lim).map(({s,st:a})=>xRow('xm-a6',`data-act="sess-at" ${sAt(s)}`,`${xDate(s,sHot(s))}<div class="xm-t"><b>${sTitle(s)}</b>${sSub(s)?`<small>${sSub(s)}</small>`:''}</div>${xCls(s)}<span class="xm-m">${esc(momentOf(s))}</span>${affCell(a)}<div class="xm-end">${a.clash.length?'<span class="chip bad">Conflit</span>':a.rclash.length?`<span class="chip bad">${ressClashLbl(a.rclash)}</span>`:a.remp.length?'<span class="chip warn">Remplacement</span>':a.open>0?`<span class="chip ${a.firm?'warn':'bad'}">${a.open} à combler</span>`:'<span class="chip ok">Complet</span>'}</div>`,sAria(s))).join(''))
      +(list.length>lim?`<div class="row u-mt12"><button class="btn" type="button" data-act="pg-set" data-k="lim" data-v="${lim+30}">Afficher plus (${list.length-lim})</button></div>`:'');};
  let body='';
  if(tab==='open') body=open.length?sessRows(open):`<div class="cl-list"><p class="miss-ok"><span class="chip ok">Complet</span>${W('Toutes les séances','Tous les cours')} des ${hz} prochains jours ont leurs enseignants.</p></div>`;
  else if(tab==='all') body=up.length?sessRows(up):`<section class="panel"><p class="help">${W('Aucune séance','Aucun cours')} dans cette période.</p></section>`;
  else if(tab==='cand') body=cands.length?xList('xm-afc',[['Enseignant'],[W('Séance','Cours')],['Quand','',1],['','r']],cands.map(({d,s})=>{const a=staffing(s), tt=byId(S.data.enseignants,d.enseignant);
      return xRow('xm-afc',`data-act="sess-at" ${sAt(s)}`,`${whoCell(d.enseignant,`${dispoChip(d.enseignant,s)}${hasComp(tt,s.c)?'':'<span class="chip bad">Hors compétences</span>'}${onLeave(tt)?'<span class="chip warn">En congé</span>':''}`)}<div class="xm-t"><b>${sTitle(s)}</b><small>${esc(gName(s.grp))} · ${a.firm} sur ${a.requis}${sSub(s)?' · '+sSub(s):''}</small></div><span class="xm-m">${esc(sDay(s))}<br><span class="muted">${esc(momentOf(s))}</span></span><div class="xm-end">${can?`<button class="btn sm yes" type="button" data-act="af-approve" data-id="${esc(d.id)}"${dis()}>Approuver</button><button class="btn sm ghost" type="button" data-act="af-refuse" data-id="${esc(d.id)}"${dis()}>Refuser</button>`:''}</div>`,`${tName(d.enseignant)} · ${sAria(s)}`);}).join(''))
    :'<div class="cl-list"><p class="miss-ok"><span class="chip ok">À jour</span>Aucune candidature en attente.</p></div>';
  else body=remps.length?xList('xm-afc',[['Enseignant'],[W('Séance','Cours')],['Quand','',1],['','r']],remps.map(({d,s})=>{const a=staffing(s);
      return xRow('xm-afc',`data-act="sess-at" ${sAt(s)}`,`${whoCell(d.enseignant,d.motif?esc(d.motif):'Aucune raison indiquée')}<div class="xm-t"><b>${sTitle(s)}</b><small>${esc(gName(s.grp))} · ${a.pending.length?pl(a.pending.length,'candidat','candidats'):'aucun candidat'}</small></div><span class="xm-m">${esc(sDay(s))}<br><span class="muted">${esc(momentOf(s))}</span></span><div class="xm-end">${can?`<button class="btn sm primary" type="button" data-act="af-retire" ${sAt(s)} data-t="${esc(d.enseignant)}"${dis()}>Libérer l’enseignant</button><button class="btn sm ghost" type="button" data-act="af-remp-no" data-id="${esc(d.id)}"${dis()}>Refuser</button>`:''}</div>`,`${tName(d.enseignant)} · ${sAria(s)}`);}).join(''))
    :'<div class="cl-list"><p class="miss-ok"><span class="chip ok">À jour</span>Aucune demande de remplacement.</p></div>';
  return tb+tiles+(can&&tab==='open'?afAutoBar(open):'')+body;
}
/* Dans la fenêtre d’un cours (administration) : enseignants requis, attribués et candidats */
function affBoxHTML(s){
  const a=staffing(s), I=affIdx(), can=isAdmin()&&S.conn==='shared', past=isPast(s), lk=linkedX(s);
  const li=(tid,sub,btns)=>`<li>${avHTML(tName(tid),photoOf(tid))}<span class="nm">${esc(tName(tid))}<small>${sub}</small></span><span class="af-btns">${btns}</span></li>`;
  const got=a.assigned.map(tid=>{const r=I.rp[s.key+'|'+tid];
    return li(tid,(r?`<span class="need-t">Remplacement demandé${r.motif?' : '+esc(r.motif):''}</span>`:tid===ensAt(s.c,sWhen(s))?(modOf(s.c)?'Chargé de cours':acad()?'Responsable de l’activité':'Enseignant du cours'):'Approuvé')+(a.clash.includes(tid)?' · <span class="bad-t">'+W('déjà dans une autre séance à ce moment','déjà dans un autre cours à ce moment')+'</span>':''),can?`<button class="btn sm ghost" type="button" data-act="af-retire" ${sAt(s)} data-t="${esc(tid)}"${dis()}>Retirer</button>`:'');}).join('');
  const cand=a.pending.map(tid=>li(tid,`A postulé · ${dispoCovers(dispoOf(tid,s.date),s)?'disponible':'disponibilité non indiquée'}`,can?`<button class="btn sm yes" type="button" data-act="af-approve" data-id="${esc(candId(s.key,tid))}"${dis()}>Approuver</button><button class="btn sm ghost" type="button" data-act="af-refuse" data-id="${esc(candId(s.key,tid))}"${dis()}>Refuser</button>`:'')).join('');
  const others=teachers().filter(t=>!a.assigned.includes(t.id)&&!a.pending.includes(t.id)&&!onLeave(t));
  const hint=t=>[dispoCovers(dispoOf(t.id,s.date),s)?'disponible':'',hasComp(t,s.c)?'':'hors compétences',busyAt(t.id,s)?W('déjà pris à ce moment','déjà en cours'):''].filter(Boolean).join(', ');
  return `<section class="af-box" id="af-box"><div class="af-box-h"><h3 class="sb-h3">Enseignants <span class="chip ${a.open>0?(a.firm?'warn':'bad'):'ok'}" id="af-count">${a.firm} sur ${a.requis}</span></h3>
      ${lk?`<div class="af-req" id="af-req-ro"><span>Requis</span><b id="af-req-n">${a.requis}</b><small class="muted">selon le cours du module</small></div>`:can?`<div class="af-req" role="group" aria-label="Enseignants requis"><span>Requis</span><button type="button" class="icon-btn" id="af-req-m" data-act="af-req" ${sAt(s)} data-d="-1" aria-label="Un enseignant de moins"${S.busy||a.requis<=0?' disabled':''}>−</button><b id="af-req-n">${a.requis}</b><button type="button" class="icon-btn" id="af-req-p" data-act="af-req" ${sAt(s)} data-d="1" aria-label="Un enseignant de plus"${S.busy||a.requis>=9?' disabled':''}>+</button></div>`:''}</div>
    ${got||cand?`<ul class="af-list">${got}${cand}</ul>`:'<p class="help">Aucun enseignant attribué.</p>'}
    ${can&&!past&&a.open>0?afSuggestHTML(s,a):''}${can&&!past&&others.length?`<label class="field af-add"><span>Attribuer un enseignant</span><select id="af-assign" data-af="assign" ${sAt(s)}${dis()}><option value="">Choisir…</option>${others.map(t=>`<option value="${esc(t.id)}">${esc(t.nom)}${hint(t)?' ('+hint(t)+')':''}</option>`).join('')}</select></label>`:''}</section>`;
}
/* Écritures */
async function affWrite(fn,msg){if(S.busy)return false;S.busy=true;render();const ok=await write(fn,msg);S.busy=false;render();return ok;}
async function affSetStatus(s,tid,statut,msg,extra){
  const id=candId(s.key,tid), rp=affIdx().rp[s.key+'|'+tid];
  return affWrite(async()=>{await col('candidatures').doc(id).set(Object.assign(candDoc(s,tid,statut),extra||{}));if(statut==='retire'&&rp)await col('remplacements').doc(rp.id).delete();},msg);
}
async function affReq(s,d){
  const c=byId(S.data.cours,s.c.id);if(!c||linkedX(s))return;
  const doc=courseDoc(c), x=s.extra?doc.extras.find(e=>e.id===s.extra.id):doc.creneaux.find(e=>e.id===s.sl.id);if(!x)return;
  x.requis=Math.max(0,Math.min(9,reqOf(s)+d));
  await affWrite(()=>putCours(c.id,doc),`${pl(x.requis,'enseignant requis','enseignants requis')}`);
}

/* ---------- Administration : modules du programme ----------
   Le catalogue est dans config/ecole.competences : { code, nom, heuresT, heuresP, heures, unites, charge, cours[], examens[] } (unites : les unités du programme du Ministère).
   · COURS du module : { id, num, type, requis } — ce qui compose le module, pareil pour toutes les classes.
   · EXAMENS du module : { id, type (t : théorique, p : pratique), nom }.
   · SÉANCE : un cours ou un examen donné à une classe, à une date. Chaque classe a son document cours/<id> (sigle M7) ;
     ses séances pointent vers les cours (x.cours) ou les examens (x.examens) du module.
   · CHARGÉ DE COURS (charge) : l’enseignant du module ; il donne ses séances à toutes les classes.
     chargeHist [{ ens, du }] garde les chargés précédents : une séance revient au chargé en vigueur à sa date (ensAt, 12-affectations). */
const modList=()=>comps().map(k=>({id:String(k.code),nom:k.nom,k}));
const modCourses=code=>S.data.cours.filter(c=>modKey(c)===+code);
const modT=k=>k.heuresT!=null&&k.heuresT!==''?+k.heuresT:null;
const modP=k=>k.heuresP!=null&&k.heuresP!==''?+k.heuresP:null;
const modTot=k=>modT(k)!=null||modP(k)!=null?(modT(k)||0)+(modP(k)||0):(+k.heures||0);
/* Le total du programme (somme des heures des modules du catalogue) : une seule source pour l’accueil, les modules et l’espace élève.
   L’horaire d’une classe peut en différer (séances planifiées, activités sans module) : il se compte à part. */
const progH=()=>comps().reduce((n,k)=>n+modTot(k),0);
const hTxt=v=>v==null?'<span class="muted">—</span>':v+' h';
const COURS_TYPES=['theorie','pratique','simulation','visite','stage','activite'];
const actLabel=k=>(ACTIVITES.find(a=>a.k===k)||{}).label||'';
const EXAM_T={t:'Théorique',p:'Pratique'};
const examActOf=e=>e.type==='t'?'examen-t':e.type==='p'?'examen-p':'examen';
const mCours=k=>(k&&Array.isArray(k.cours)?k.cours:[]).slice().sort((a,b)=>collator.compare(String(a.num),String(b.num)));
const mExams=k=>(k&&Array.isArray(k.examens)?k.examens:[]);
const xCours=(k,x)=>k&&x&&Array.isArray(x.cours)?x.cours.map(id=>(k.cours||[]).find(c=>c.id===id)).filter(Boolean):[];
const xExams=(k,x)=>k&&x&&Array.isArray(x.examens)?x.examens.map(id=>(k.examens||[]).find(e=>e.id===id)).filter(Boolean):[];
const cReq=c=>c.requis==null||c.requis===''?reqDef():Math.max(0,Math.min(9,+c.requis||0));
const autoLabel=a=>a.length===2?a.join('–'):a.join(', ');
const chargeName=k=>k&&k.charge&&byId(S.data.enseignants,k.charge)?tName(k.charge):'';
/* Les chargés de cours précédents (chargeHist), avec leur dernier jour */
function chargeHistHTML(k){
  const L=ensHistL(k&&k.chargeHist);if(L.length<2) return '';
  const who=id=>id&&byId(S.data.enseignants,id)?tName(id):'aucun chargé de cours';
  return `<p class="help" id="md-charge-hist">Avant : ${L.slice(0,-1).map((x,j)=>`${esc(who(x.ens))} jusqu’au ${esc(longDate(parse(L[j+1].du.slice(0,10))))}`).join(' ; ')}.</p>`;
}
/* Dans quelles classes chaque cours et chaque examen du module est à l’horaire */
function modUse(code){
  const use={};
  for(const c of modCourses(code)) for(const x of datedOf(c)) for(const id of (x.cours||[]).concat(x.examens||[])) (use[id]||(use[id]=new Set())).add(c.groupe);
  return {use,n:id=>use[id]?use[id].size:0};
}
function chargeSelect(id,cur,k){
  const ts=teachers(), curT=cur?byId(S.data.enseignants,cur):null;
  const opt=t=>`<option value="${esc(t.id)}"${cur===t.id?' selected':''}>${esc(t.nom)}${k&&!(t.competences||[]).some(x=>+x===+k.code)?' (hors compétences)':''}</option>`;
  return `<select id="${id}"><option value="">À choisir plus tard</option>${ts.map(opt).join('')}${curT&&!ts.includes(curT)?opt(curT):''}</select>`;
}
/* Heures planifiées du module pour une classe, par type ; la reprise ne compte pas */
function modHours(c){
  let T=0,P=0,O=0,ex=0;const rep=[], ann=(c&&c.annulees)||[];
  for(const x of datedOf(c)){
    if(ann.includes(`${x.date}@${x.id}`)) continue;
    const m=sessMinutes(x), tg=x.tags||[];
    if(tg.includes('Reprise')&&!tg.includes('Examen')){rep.push(x.date);continue;}
    if(tg.includes('Examen')) ex++;
    if(tg.includes('Théorie')) T+=m; else if(tg.includes('Pratique')) P+=m; else O+=m;
  }
  return {T:Math.round(T/60),P:Math.round(P/60),O:Math.round(O/60),ex,rep:rep.sort()};
}
function modulesPage(){
  if(S.pg.fiche) return moduleFiche();
  const ms=modList(), st=S.pg, can=isAdmin()&&S.conn==='shared', tot=ms.reduce((n,m)=>n+modTot(m.k),0), un=ms.reduce((n,m)=>n+(+m.k.unites||0),0);
  const add=st.adding&&can?`<section class="panel cl-add"><form class="inline-add" data-form="md-add">
      <label class="field u-f0-90"><span>N°</span><input type="number" id="md-code" min="1" step="1" inputmode="numeric" required></label>
      <label class="field u-f2-240"><span>Nom du module</span><input id="md-nom" maxlength="90" autocomplete="off" required></label>
      <label class="field u-f0-130"><span>Heures de théorie</span><input type="number" id="md-ht" min="0" step="1" inputmode="numeric"></label>
      <label class="field u-f0-130"><span>Heures de pratique</span><input type="number" id="md-hp" min="0" step="1" inputmode="numeric"></label>
      <label class="field u-f1-200"><span>Chargé de cours</span>${chargeSelect('md-charge','',null)}</label>
      <button class="btn primary" type="submit"${dis()}>Créer le module</button><button class="btn ghost" type="button" data-act="pg-set" data-k="adding" data-v="">Annuler</button></form></section>`:'';
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${ms.length}</b>${ms.length>1?'modules':'module'}</span><span><b>${tot}</b>heures au programme</span>${un?`<span><b>${un}</b>unités</span>`:''}</p><span class="grow"></span>${can&&!st.adding?`<button class="btn primary" type="button" id="md-add-open" data-act="pg-set" data-k="adding" data-v="1">${icon('plus')}Créer un module</button>`:''}</div>`;
  if(!ms.length) return tb+add+(st.adding?'':emptyBox('Aucun module pour l’instant','Créez les modules du programme : leur numéro, leur nom, leurs heures de théorie et de pratique et leur chargé de cours.'));
  const rows=ms.map(({k})=>{const n=new Set(modCourses(k.code).map(c=>c.groupe)).size, ch=chargeName(k), nc=mCours(k).length;
    return xRow('md-cols',`id="md-${esc(k.code)}" data-act="module" data-id="${esc(k.code)}"`,`<span class="cl-num md-num" aria-hidden="true">M${esc(k.code)}</span><div class="xm-t"><b>${esc(k.nom)}</b></div><span class="xm-m md-ch">${ch?esc(ch):'<span class="muted">À choisir</span>'}</span><span class="md-h">${hTxt(modT(k))}</span><span class="md-h">${hTxt(modP(k))}</span><span class="md-h"><b>${modTot(k)} h</b></span><span class="md-h">${nc||'<span class="muted">—</span>'}</span><span class="md-h">${n||'<span class="muted">—</span>'}</span>${icon('right')}`,'Ouvrir le module '+k.nom);}).join('');
  return tb+add+xList('md-cols',[['Module'],[''],['Chargé de cours'],['Théorie','n'],['Pratique','n'],['Total','n'],['Cours','n'],['Classes','n'],['']],rows);
}
function moduleFiche(){
  const list=modList(), cur=list.find(m=>m.id===String(S.pg.fiche));
  if(!cur&&S.pg.justAdded===String(S.pg.fiche)) return '<p class="help">Ouverture du module…</p>';
  if(!cur){S.pg.fiche=null;return modulesPage();}
  if(S.pg.justAdded===cur.id) S.pg.justAdded=null;
  const k=cur.k, st=S.pg, cs=modCourses(k.code), gs=groups(), can=isAdmin()&&S.conn==='shared', U=modUse(k.code), kc=mCours(k), ke=mExams(k), ch=chargeName(k), code=esc(k.code);
  const item=m=>`<span class="fl-row"><span class="cl-num sm md-num" aria-hidden="true">M${esc(m.k.code)}</span><span class="fl-txt"><span class="fl-name">${esc(m.nom)}</span><span class="fl-sub">${modTot(m.k)} h</span></span></span>`;
  const nG=new Set(cs.map(c=>c.groupe)).size;
  const head=ficheHead(k.nom,`<span class="chip off">${nG?pl(nG,'classe','classes'):'Aucune classe'}</span><span class="chip ${ch?'k0':'warn'}" id="md-charge-chip">${ch?'Chargé de cours · '+esc(ch):'Chargé de cours à choisir'}</span>`,'',[['Théorie',hTxt(modT(k)),''],['Pratique',hTxt(modP(k)),''],['Total',modTot(k)+' h',''],...(k.unites?[['Unités',String(k.unites),'']]:[]),['Cours',String(kc.length),''],['Examens',String(ke.length),'']],`<span class="cl-num lg md-num" aria-hidden="true">M${code}</span>`);
  const useCell=id=>{const n=U.n(id);return `<span class="md-h">${n?`${n}<small class="muted"> sur ${gs.length}</small>`:'<span class="muted">—</span>'}</span>`;};
  /* × d’une ligne : on confirme ; si le cours ou l’examen est déjà à l’horaire, on explique pourquoi il reste */
  const delCell=(key,act,id,lbl)=>{if(!can)return '';const n=U.n(id);
    if(st[key]!==id) return `<button type="button" class="x" data-act="pg-set" data-k="${key}" data-v="${esc(id)}" aria-label="${esc('Retirer '+lbl)}" title="Retirer">×</button>`;
    return n?`<span class="muted sm md-why">À l’horaire de ${pl(n,'classe','classes')} : retirez d’abord ses séances.</span><button class="btn sm ghost" type="button" data-act="pg-set" data-k="${key}" data-v="">OK</button>`
      :`<button class="btn sm danger" type="button" data-act="${act}" data-code="${code}" data-id="${esc(id)}"${dis()}>Retirer</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="${key}" data-v="">Non</button>`;};
  const content=tab=>{
    if(tab==='reglages'){
      const nS=cs.reduce((n,c)=>n+datedOf(c).length,0), left=[kc.length?pl(kc.length,'cours','cours'):'',ke.length?pl(ke.length,'examen','examens'):'',nS?pl(nS,'séance à l’horaire','séances à l’horaire'):''].filter(Boolean), blocked=left.length>0, conf=st.ask==='mod'&&!blocked;
      return `<div class="fiche-two"><section class="panel"><h2>Le module</h2><form class="stackf" data-form="md-save" data-code="${code}">
          <label class="field"><span>Nom du module</span><input id="md-nom" value="${esc(k.nom)}" maxlength="90" autocomplete="off" required></label>
          <div class="grid3"><label class="field"><span>Heures de théorie requises</span><input type="number" id="md-ht" value="${modT(k)==null?'':modT(k)}" min="0" step="1" inputmode="numeric"></label><label class="field"><span>Heures de pratique requises</span><input type="number" id="md-hp" value="${modP(k)==null?'':modP(k)}" min="0" step="1" inputmode="numeric"></label><label class="field"><span>Unités</span><input type="number" id="md-un" value="${k.unites==null?'':esc(k.unites)}" min="0" step="1" inputmode="numeric"></label></div>
          <label class="field u-mw340"><span>Chargé de cours</span>${chargeSelect('md-charge',k.charge||'',k)}</label>
          <p class="help">Le chargé de cours donne les séances du module à toutes les classes. Dans la fenêtre d’une séance, on peut le retirer ou lui ajouter des enseignants. Un nouveau chargé de cours donne les séances à partir de maintenant : celles déjà données restent à l’ancien (heures enseignées, paie).</p>${chargeHistHTML(k)}
          <div class="row"><button class="btn primary" type="submit"${can?dis():' disabled'}>Enregistrer</button></div></form></section>
        <section class="panel"><h2>Supprimer le module</h2>
          ${blocked?`<p class="help" id="md-del-why">Un module qui a des cours ne peut pas être supprimé. Il reste ${esc(left.join(', '))}.</p>`:'<p class="help">Ce module n’a aucun cours : il peut être supprimé.</p>'}
          ${conf?`<div class="confirm u-mt10"><p>Supprimer le module M${code} ?</p><div class="row"><button class="btn sm danger" type="button" data-act="md-del" data-code="${code}"${dis()}>Supprimer</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="ask" data-v="">Annuler</button></div></div>`:`<div class="row u-mt10"><button class="btn sm danger" type="button" id="md-ask" data-act="pg-set" data-k="ask" data-v="mod"${can&&!blocked?dis():' disabled'}>Supprimer le module</button></div>`}</section></div>`;
    }
    if(tab==='cours'){
      const tSel=(id,v,attrs)=>`<select id="${id}" ${attrs}>${COURS_TYPES.map(t=>`<option value="${t}"${v===t?' selected':''}>${actLabel(t)}</option>`).join('')}${COURS_TYPES.includes(v)?'':`<option value="${esc(v)}" selected>${esc(actLabel(v)||'Autre')}</option>`}</select>`;
      const form=can?`<section class="panel md-add"><h2>Ajouter un cours au module</h2><form class="inline-add" data-form="mc-add" data-code="${code}">
        <label class="field u-f0-170"><span>Numéro du cours</span><input id="mc-num" maxlength="30" autocomplete="off" placeholder="Ex. ${code}.${kc.length+1}" required></label>
        <label class="field u-f0-200"><span>Type de cours</span>${tSel('mc-type','theorie','')}</label>
        <label class="field u-f0-170"><span>Enseignants requis</span><input type="number" id="mc-req" min="0" max="9" step="1" value="1" inputmode="numeric"></label>
        <button class="btn primary" type="submit"${dis()}>Ajouter le cours</button></form></section>`:'';
      const hasR=ressAll().length>0;
      const rsCell=c=>{const names=ressNames(c.ress||[]), on=st.rc===c.id;
        return can&&hasR?`<button type="button" class="md-rs-b" id="mc-rs-${esc(c.id)}" data-act="pg-set" data-k="rc" data-v="${on?'':esc(c.id)}" aria-expanded="${on}" title="Choisir les locaux et équipements de ce cours">${names?esc(names):'<span class="muted">Aucun</span>'}</button>`:`<span class="xm-m">${names?esc(names):'<span class="muted">—</span>'}</span>`;};
      const rows=kc.map(c=>{const r=cReq(c), at=`data-code="${code}" data-id="${esc(c.id)}"`;
        return `<article class="xm-row xm-cols md-c" id="mc-${esc(c.id)}"><div class="xm-t"><b>${esc(c.num)}</b></div>
          ${can?tSel('mc-t-'+c.id,c.type,`data-mc="type" ${at} aria-label="${esc('Type du cours '+c.num)}"${dis()}`):`<span class="xm-m">${esc(actLabel(c.type))}</span>`}
          ${can?`<div class="af-req" role="group" aria-label="${esc('Enseignants requis pour le cours '+c.num)}"><button type="button" class="icon-btn" id="mc-rm-${esc(c.id)}" data-act="mc-req" ${at} data-d="-1" aria-label="Un enseignant de moins"${S.busy||r<=0?' disabled':''}>−</button><b id="mc-rn-${esc(c.id)}">${r}</b><button type="button" class="icon-btn" id="mc-rp-${esc(c.id)}" data-act="mc-req" ${at} data-d="1" aria-label="Un enseignant de plus"${S.busy||r>=9?' disabled':''}>+</button></div>`:`<span class="md-h">${r}</span>`}
          ${rsCell(c)}${useCell(c.id)}<div class="xm-end">${delCell('askc','mc-del',c.id,'le cours '+c.num)}</div></article>${can&&hasR&&st.rc===c.id?`<div class="md-rs" id="mc-rsp-${esc(c.id)}"><div class="pk-list">${ressPicks(c.ress||[],`data-mcr="1" ${at}`)}</div></div>`:''}`;}).join('');
      const listH=kc.length?`<div class="cl-list xm-list"><div class="xm-hd xm-cols md-c" aria-hidden="true"><span>Cours</span><span>Type</span><span>Ens. requis</span><span>Locaux et équipements</span><span class="n">Classes à l’horaire</span><span></span></div>${rows}</div>`:`<section class="panel"><p class="help" id="mc-none">Ce module n’a pas encore de cours.</p></section>`;
      return `<p class="help md-lead">Les cours composent le module et valent pour toutes les classes. Leurs dates se choisissent classe par classe, dans l’onglet Séances.</p>${form}${listH}`;
    }
    if(tab==='examens'){
      const eSel=(id,v,attrs)=>`<select id="${id}" ${attrs}>${EXAM_T[v]?'':'<option value="" selected>Type à préciser</option>'}${Object.entries(EXAM_T).map(([t,l])=>`<option value="${t}"${v===t?' selected':''}>${l}</option>`).join('')}</select>`;
      const form=can?`<section class="panel md-add"><h2>Ajouter un examen au module</h2><form class="inline-add" data-form="me-add" data-code="${code}">
        <label class="field u-f0-200"><span>Type d’examen</span>${eSel('me-type','t','')}</label>
        <label class="field u-f1-220"><span>Nom de l’examen</span><input id="me-nom" maxlength="60" autocomplete="off" placeholder="Ex. Examen final" required></label>
        <button class="btn primary" type="submit"${dis()}>Ajouter l’examen</button></form></section>`:'';
      const rows=ke.map(e=>`<article class="xm-row xm-cols md-e" id="me-${esc(e.id)}"><div class="xm-t"><b>${esc(e.nom)}</b></div>
          ${can?eSel('me-t-'+e.id,e.type||'',`data-me="type" data-code="${code}" data-id="${esc(e.id)}" aria-label="${esc('Type de l’examen '+e.nom)}"${dis()}`):`<span class="xm-m">${esc(EXAM_T[e.type]||'—')}</span>`}
          ${useCell(e.id)}<div class="xm-end">${delCell('aske','me-del',e.id,'l’examen '+e.nom)}</div></article>`).join('');
      const listH=ke.length?`<div class="cl-list xm-list"><div class="xm-hd xm-cols md-e" aria-hidden="true"><span>Examen</span><span>Type</span><span class="n">Classes à l’horaire</span><span></span></div>${rows}</div>`:`<section class="panel"><p class="help" id="me-none">Ce module n’a pas encore d’examen.</p></section>`;
      return `<p class="help md-lead">Un examen est théorique ou pratique et vaut pour toutes les classes. Sa date se choisit classe par classe, dans l’onglet Séances.</p>${form}${listH}`;
    }
    if(!gs.length) return '<section class="panel"><p class="help">Créez d’abord une classe : les séances d’un module se planifient classe par classe.</p></section>';
    const gid=gs.some(g=>g.id===st.mg)?st.mg:((gs.find(g=>cs.some(c=>c.groupe===g.id))||gs[0]).id);
    const c=cs.find(x=>x.groupe===gid)||null, H=c?modHours(c):{T:0,P:0,O:0,ex:0,rep:[]};
    const meter=(lbl,got,need)=>{const p=need?Math.min(100,Math.round(got/need*100)):0, cls=need&&got>=need?'ok':'';
      return `<div class="md-m ${cls}"><span>${lbl}</span><b>${got} h${need!=null?` <small>/ ${need} h</small>`:''}</b>${need?`<div class="meter${cls?'':' todo'}" aria-hidden="true"><i style="width:${p}%"></i></div>`:''}</div>`;};
    const sum=`<div class="md-sum">${meter('Théorie planifiée',H.T,modT(k))}${meter('Pratique planifiée',H.P,modP(k))}<div class="md-m"><span>Examens</span><b>${H.ex}</b></div><div class="md-m"><span>Reprise</span><b>${H.rep.length?H.rep.map(d=>esc(dn(parse(d))+' '+fMonthS.format(parse(d)))).join(', '):'<span class="muted">Aucune date</span>'}</b></div></div>`;
    const sel=`<select id="md-g" aria-label="Classe">${gs.map(g=>`<option value="${esc(g.id)}"${g.id===gid?' selected':''}>${esc(g.nom)}${cs.some(x=>x.groupe===g.id)?'':' (aucune séance)'}</option>`).join('')}</select>`;
    const xs=c?datedOf(c).slice().sort((a,b)=>a.date.localeCompare(b.date)||String(a.debut).localeCompare(String(b.debut))):[], today=todayISO();
    const rows=xs.map(x=>{const s=findSess(x.date,`${c.id}_${x.id}_${x.date}`), ann=(c.annulees||[]).includes(`${x.date}@${x.id}`), past=x.date<today, a=s&&!ann?staffing(s):null, ask=st.askx===x.id, rep=(x.tags||[]).includes('Reprise');let lab=s?sessLabel(s):'';
      const es=xExams(k,x), lk=xCours(k,x).length>0, linked=lk||es.length>0, tl=actLabel(actOf(x.tags||[]));
      if(es.length&&!lk) lab='Examen '+es.map(e=>e.nom).join(', ');
      const req=!lk&&s&&!ann&&can&&!past?`<div class="af-req" role="group" aria-label="Enseignants requis"><button type="button" class="icon-btn" data-act="af-req" ${sAt(s)} data-d="-1" aria-label="Un enseignant de moins"${S.busy||a.requis<=0?' disabled':''}>−</button><b>${a.requis}</b><button type="button" class="icon-btn" data-act="af-req" ${sAt(s)} data-d="1" aria-label="Un enseignant de plus"${S.busy||a.requis>=9?' disabled':''}>+</button></div>`:`<span class="md-h">${a?a.requis:'—'}</span>`;
      return `<article class="xm-row xm-cols md-x${past?' is-past':''}" id="mx-${esc(x.id)}">${xDate({date:x.date},rep?'rep':'')}<div class="xm-t"><b>${esc(lab||(rep?'Reprise':'Séance'))}</b><small>${esc(moment(toMin(x.debut),toMin(x.fin)))}${ann?' · annulée':''}</small></div>
        ${can&&!linked?actSelect('mx-t-'+x.id,actOf(x.tags||[]),`data-mod="type" data-c="${esc(c.id)}" data-x="${esc(x.id)}" aria-label="Type de la séance"${dis()}`):`<span class="xm-m">${esc(tl)}</span>`}
        ${req}${a?affCell(a):'<span class="md-h muted">—</span>'}
        <div class="xm-end">${!can?'':ask?`<button class="btn sm danger" type="button" data-act="md-del-x" data-c="${esc(c.id)}" data-x="${esc(x.id)}"${dis()}>Supprimer</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="askx" data-v="">Non</button>`:`<button type="button" class="x" data-act="pg-set" data-k="askx" data-v="${esc(x.id)}" aria-label="${esc('Supprimer la séance du '+dayLabel(parse(x.date)))}" title="Supprimer cette séance">×</button>`}</div></article>`;}).join('');
    const pkey=k.code+'|'+gid, pick=new Set(st.pick&&st.pick.key===pkey?st.pick.items:[]), done=id=>!!(U.use[id]&&U.use[id].has(gid));
    const form=!can?'':kc.length||ke.length?`<section class="panel md-add"><h2>Ajouter une séance à ${esc(gName(gid))}</h2><form class="stackf" data-form="md-add-x" data-code="${code}" data-g="${esc(gid)}">
        <fieldset class="pk-set"><legend>Cours ou examen donné</legend><div class="pk-list" id="mx-picks">${pickList(k,pick,done,`data-key="${esc(pkey)}"${dis()}`)}</div></fieldset>
        <div class="mx-row"><label class="field u-f0-170"><span>Date</span><input type="date" id="mx-date" required></label>
        <label class="field u-f0-180"><span>Moment</span><select id="mx-per">${PERIODES.map(p=>`<option value="${p.k}"${p.k==='jour'?' selected':''}>${p.label}</option>`).join('')}</select></label>
        <button class="btn primary" type="submit"${dis()}>Ajouter la séance</button></div>
        <p class="help">Une séance peut couvrir plusieurs cours. Un crochet marque ce qui est déjà à l’horaire de la classe.</p></form></section>`
      :`<section class="panel md-add"><p class="help" id="mx-nocours">Ajoutez d’abord les cours du module, dans l’onglet Cours : une séance est un cours donné à une classe, à une date.</p></section>`;
    const listH=xs.length?`<div class="cl-list xm-list"><div class="xm-hd xm-cols md-x" aria-hidden="true"><span>Date</span><span>Séance</span><span>Type</span><span>Ens. requis</span><span>Enseignants</span><span></span></div>${rows}</div>`:`<section class="panel"><p class="help">Aucune séance de ce module pour ${esc(gName(gid))}.</p></section>`;
    return `<div class="st-bar">${sel}<span class="grow"></span><p class="summary u-m0"><span><b>${xs.length}</b>${xs.length>1?'séances':'séance'}</span></p></div>${sum}${form}${listH}`;
  };
  return ficheShell('modules',list,cur,item,head,[['cours','Cours'],['examens','Examens'],['seances','Séances'],['reglages','Réglages']],content);
}
/* Les cours et les examens d’un module, à cocher pour composer une séance (plus la reprise) */
function pickList(k,pick,done,attrs){
  const pk=(v,lbl,sub,d)=>`<label class="pk${d?' done':''}"><input type="checkbox" data-pick="${esc(v)}" ${attrs}${pick.has(v)?' checked':''}><span>${lbl}${sub?`<small>${sub}</small>`:''}</span></label>`;
  return mCours(k).map(c=>pk('c:'+c.id,esc(c.num),esc(actLabel(c.type)),done(c.id))).join('')+mExams(k).map(e=>pk('e:'+e.id,'Examen '+esc(e.nom),esc(EXAM_T[e.type]||''),done(e.id))).join('')+pk('rep','Reprise','',false);
}
/* Enregistre le catalogue des modules, puis accorde le nom et les heures des cours des classes */
async function saveModule(code,vals,isNew){
  const c=configDoc(), i=c.competences.findIndex(x=>+x.code===+code);
  if(isNew&&i>=0){toast(`Le module M${code} existe déjà.`,'bad');return false;}
  const tot=vals.heuresT!=null||vals.heuresP!=null?(vals.heuresT||0)+(vals.heuresP||0):(i>=0?+c.competences[i].heures||0:0);
  const k0=i>=0?c.competences[i]:null, k=Object.assign({cours:[],examens:[]},k0||{code:+code},{nom:vals.nom,heuresT:vals.heuresT,heuresP:vals.heuresP,heures:tot,charge:vals.charge||''});
  /* un nouveau chargé de cours vaut à partir de maintenant : les séances déjà données restent au précédent (heures, paie) */
  if(k0&&(k0.charge||'')!==k.charge){const h=ensHistAdd(k0.chargeHist,k0.charge||'',k.charge,s=>modKey(s.c)===+code);if(h)k.chargeHist=h;else delete k.chargeHist;}
  if(vals.unites!==undefined){if(vals.unites==null)delete k.unites;else k.unites=vals.unites;}
  delete k.requis;
  if(i>=0)c.competences[i]=k;else c.competences.push(k);
  c.competences.sort((a,b)=>a.code-b.code);
  if(!await saveConfig(c,isNew?`Module M${code} créé`:'Module enregistré')) return false;
  const stale=modCourses(code).filter(x=>x.titre!==k.nom||(+x.heures||0)!==tot);
  if(stale.length) await runAll(stale.map(x=>()=>col('cours').doc(x.id).update({titre:k.nom,heures:tot||null})),'');
  return true;
}
/* Modifie la structure d’un module (ses cours, ses examens) : fn reçoit la copie du module et la change */
async function editModule(code,fn,msg){
  if(S.busy) return false;
  const c=configDoc(), k=c.competences.find(x=>String(x.code)===String(code));if(!k) return false;
  k.cours=(k.cours||[]).map(x=>Object.assign({},x));k.examens=(k.examens||[]).map(x=>Object.assign({},x));
  const r=fn(k);if(r===false) return false;
  return saveConfig(c,typeof msg==='function'?msg():msg);
}
/* Après un changement de type dans le module : les séances de toutes les classes suivent */
async function syncSeances(code,fn){
  const jobs=[];
  for(const c of modCourses(code)){const doc=courseDoc(c);let ch=false;for(const x of doc.extras) if(fn(x)) ch=true;if(ch) jobs.push(()=>putCours(c.id,doc));}
  if(jobs.length) await runAll(jobs,'');
}
const numOrNull=v=>{const s=String(v==null?'':v).trim();if(s==='')return null;const n=Math.round(+s);return isNaN(n)||n<0?null:n;};

/* ---------- Vocabulaire : un MODULE (M7 Autopompe) a des COURS (une journée ou une demi-journée d’une classe).
   Ce qui n’appartient à aucun module (Accueil, Graduation…) est une ACTIVITÉ.
   Une école sans catalogue de modules garde l’ancien fonctionnement : un cours et ses périodes de la semaine. ---------- */
const acad=()=>comps().length>0;
/* Vocabulaire : avec des modules, ce qui est à l’horaire d’une classe est une « séance » (un cours du module donné
   à une date) ; dans une école sans modules, on garde « cours ». W(mot pour l’académie, mot d’origine). */
const W=(a,b)=>acad()?a:b;
const isActivity=c=>acad()&&!!c&&modKey(c)==null;
/* Heures prévues : celles du module du programme, sinon celles inscrites sur le cours */
const heuresOf=c=>{const m=acad()?modOf(c):null;return m?modTot(m):(+(c&&c.heures)||0);};
/* Un seul formulaire pour ajouter une séance : depuis le calendrier, une classe ou un module */
function openAddCourse(preset){
  const gs=groups();
  const draft=Object.assign({groupe:S.filtre.startsWith('g:')?S.filtre.slice(2):((gs[0]||{}).id||''),module:'',titre:'',date:'',per:'jour',type:'activite',items:[]},preset||{});
  openDrawer({kind:'addc',draft,err:''});
}
function addCourseDrawer(){
  const d=S.dr, f=d.draft, act=f.module==='__act', k=!act&&f.module?comps().find(x=>String(x.code)===String(f.module)):null;
  const gOpts='<option value="">Choisir une classe</option>'+groups().map(g=>`<option value="${esc(g.id)}"${f.groupe===g.id?' selected':''}>${esc(g.nom)}</option>`).join('');
  const mOpts='<option value="">Choisir un module…</option>'+comps().map(x=>`<option value="${esc(x.code)}"${String(f.module)===String(x.code)?' selected':''}>M${esc(x.code)} · ${esc(x.nom)}</option>`).join('')+`<option value="__act"${act?' selected':''}>Autre activité, sans module…</option>`;
  const U=k?modUse(k.code):null, done=id=>!!(U&&f.groupe&&U.use[id]&&U.use[id].has(f.groupe));
  const picks=!k?'':mCours(k).length||mExams(k).length
    ?`<fieldset class="pk-set"><legend>Cours ou examen donné</legend><div class="pk-list" id="ac-picks">${pickList(k,new Set(f.items||[]),done,'')}</div><p class="help">Une séance peut couvrir plusieurs cours. Un crochet marque ce qui est déjà à l’horaire de la classe.</p></fieldset>`
    :`<p class="help" id="ac-nocours">Ce module n’a pas encore de cours. Ajoutez-les dans le menu Modules, puis planifiez ses séances.</p>`;
  const body=`<form id="ac-form" data-form="addc" novalidate>
    <div class="grid2"><label class="field"><span>Classe</span><select id="ac-g" data-f="groupe">${gOpts}</select></label><label class="field"><span>Module</span><select id="ac-m" data-f="module">${mOpts}</select></label></div>
    ${act?`<div class="grid2"><label class="field"><span>Nom de l’activité</span><input id="ac-titre" data-f="titre" value="${esc(f.titre)}" maxlength="80" placeholder="Ex. Accueil, Graduation" autocomplete="off"></label><label class="field"><span>Type</span>${actSelect('ac-type',f.type,'data-f="type"')}</label></div>`:''}
    ${picks}
    <div class="grid2"><label class="field"><span>Date</span><input type="date" id="ac-date" data-f="date" value="${esc(f.date)}"></label><label class="field"><span>Moment</span><select id="ac-per" data-f="per">${PERIODES.map(p=>`<option value="${p.k}"${f.per===p.k?' selected':''}>${p.label}</option>`).join('')}</select></label></div>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>`;
  return dTop(act?'Ajouter une activité':'Ajouter une séance',k?`<span class="chip k${(+k.code)%8}">M${esc(k.code)}</span><span>${esc(k.nom)}</span>`:act?esc(f.titre||'Activité'):'Nouvelle séance',f.date?esc(dayLabel(parse(f.date))):'')
    +`<div class="dr-body">${body}</div><div class="dr-foot"><button class="btn primary" type="submit" form="ac-form"${dis()}>${act?'Ajouter l’activité':'Ajouter la séance'}</button></div>`;
}
/* Ajoute une séance à une classe : un ou plusieurs cours (ou examens) du module, ou une activité sans module.
   o.items : 'c:<id>' (cours), 'e:<id>' (examen), 'rep' (reprise). Renvoie un message d’erreur, ou '' */
async function addCourseDay(o){
  const gid=o.groupe, date=o.date, per=PERIODES.find(p=>p.k===o.per)||PERIODES[2];
  const mk=o.module&&o.module!=='__act'?comps().find(x=>String(x.code)===String(o.module)):null, titre=mk?mk.nom:String(o.titre||'').trim();
  if(!gid) return 'Choisissez la classe.';
  if(!mk&&o.module!=='__act') return 'Choisissez le module, ou « Autre activité ».';
  if(!titre) return 'Écrivez le nom de l’activité.';
  const items=o.items||[], ks=mk?mCours(mk).filter(c=>items.includes('c:'+c.id)):[], es=mk?mExams(mk).filter(e=>items.includes('e:'+e.id)):[], rep=items.includes('rep');
  if(mk&&!ks.length&&!es.length&&!rep) return mCours(mk).length||mExams(mk).length?'Cochez le cours ou l’examen donné à cette séance.':'Ce module n’a pas encore de cours : ajoutez-les dans le menu Modules.';
  if(!date) return 'Indiquez la date de la séance.';
  const dd=parse(date), j=dd.getDay(), off=offDay(date);
  if(j===0||j===6) return 'Cette date tombe une fin de semaine.';
  if(off) return `Le ${dn(dd)} ${fMonth.format(dd)} n’est pas un jour de classe (${off}).`;
  const a0=toMin(per.debut), b0=toMin(per.fin), clash=sessionsOn(date).find(x=>x.grp===gid&&!x.cancelled&&x.start<b0&&a0<x.end);
  if(clash) return `${gName(gid)} a déjà ${clash.c.titre} ${momentIn(clash.start,clash.end)} ce jour-là.`;
  const x={id:'a'+date.replace(/-/g,'')+per.k+Math.random().toString(36).slice(2,5),date,debut:per.debut,fin:per.fin,tags:[],label:titre,minutes:perMin(per)};
  if(!mk) x.tags=withAct([],o.type||'activite');
  else if(es.length||ks.length){
    x.tags=withAct([],es.length?examActOf(es[0]):ks[0].type);
    x.label=autoLabel(ks.map(c=>c.num).concat(es.map(e=>e.nom)));
    if(ks.length) x.cours=ks.map(c=>c.id);
    if(es.length) x.examens=es.map(e=>e.id);
  }else{x.tags=['Reprise'];x.label='Reprise';}
  const c0=mk?modCourses(mk.code).find(c=>c.groupe===gid):S.data.cours.find(c=>c.groupe===gid&&modKey(c)==null&&String(c.titre||'').trim().toLowerCase()===titre.toLowerCase());
  const msg=o.quiet?'':mk?'Séance ajoutée':'Activité ajoutée';let ok;
  if(c0){const doc=courseDoc(c0);doc.extras.push(x);ok=await affWrite(()=>putCours(c0.id,doc),msg);}
  else ok=await affWrite(()=>putCours(genId('c'),{titre,code:mk?'M'+mk.code:'',couleur:mk?(+mk.code)%8:7,groupe:gid,enseignant:'',salle:'',du:'',au:'',heures:mk?modTot(mk)||null:null,creneaux:[],annulees:[],extras:[x]}),msg);
  if(ok) logEv('horaire',mk?'a ajouté la séance':'a ajouté l’activité',`${mk?'M'+mk.code+' ':''}${titre}${mk&&x.label?' ('+x.label+')':''} · ${gName(gid)}, ${dayLabel(dd).toLowerCase()}`);
  return ok?'':'L’enregistrement a échoué.';
}

/* ---------- Formation : évaluations pratiques, carnets, préalables, certificats, dossier ENPQ, relevés ----------
   grilles/<id> : une grille d’évaluation pratique { nom, module, points [{ t, crit }], seuil (%), temps (min), essais, autre, enpq, note, maj, par }
     Un point critique manqué fait échouer l’essai ; sinon il est réussi à partir du seuil (et dans le temps limite).
   evaluations/<id> : un essai { grille, nom, eleve, groupe, date, essai, ens, evalNom, coches [bool], score, crit, temps (s), niveau,
     resultat reussi|echec, motif, note, sig { ev { nom, le }, el { nom, le, sur } }, lot (réussite en groupe), le, par }
   certificats/<élève> : { items [{ type, obtenu, expire, num }], maj } ; dossiers-enpq/<élève> : { coches { pièce : date }, envoye, note, maj }
   Réglages (config/ecole.formation) : types de certificats, préalables par module, pièces du dossier ENPQ, frais d’examen,
   niveaux de maîtrise 1 à 4, services incendie. */
const FO_DEF={
  certs:[{id:'ps',nom:'Premiers soins',mois:36,enpq:true},{id:'masque',nom:'Essai d’ajustement du masque',mois:12,enpq:false},{id:'med',nom:'Examen médical',mois:24,enpq:false},{id:'4a',nom:'Permis de conduire classe 4A',mois:0,enpq:false},{id:'embarc',nom:'Carte d’embarcation de plaisance',mois:0,enpq:false}],
  pieces:[{id:'form',nom:'Formulaire d’inscription signé'},{id:'id',nom:'Pièce d’identité vérifiée'},{id:'photo',nom:'Photo récente'}],
  frais:[{nom:'Examens théoriques de l’ENPQ',montant:46000},{nom:'Examen pratique de l’ENPQ',montant:34430}]
};
function foCfg(){
  const c=cfg().formation||{};
  return {certs:Array.isArray(c.certs)?c.certs:FO_DEF.certs,pieces:Array.isArray(c.pieces)?c.pieces:FO_DEF.pieces,frais:Array.isArray(c.frais)?c.frais:FO_DEF.frais,
    alerte:+c.alerte>0?+c.alerte:30,niveaux:c.niveaux===true,prereq:c.prereq&&typeof c.prereq==='object'?c.prereq:{},services:Array.isArray(c.services)?c.services:[]};
}
const FO_NIV=['','1 · Débutant','2 · En progrès','3 · Maîtrisé','4 · Très bonne maîtrise'];
/* Tout lire : l’administration et le personnel ; un compte élève ne reçoit que ses propres documents */
const foFull=()=>S.canAdmin!==false||S.role!=='student';
const foG=()=>(S.data.grilles||[]).slice().sort((a,b)=>(+a.module||99)-(+b.module||99)||collator.compare(a.nom||'',b.nom||''));
const foEvs=()=>S.data.evals||[];
const foEvOf=(eid,gid)=>foEvs().filter(x=>x.eleve===eid&&(!gid||x.grille===gid)).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.le).localeCompare(String(b.le)));
const foGName=g=>(g.module?'M'+g.module+' · ':'')+(g.nom||'Grille');
/* L’élève affiché ; un compte élève ne lit pas la liste des élèves : sa fiche vient de son compte */
const foMe=()=>byId(S.data.eleves,S.student)||(()=>{const a=myAcct();return a&&a.role==='student'&&a.ref&&a.ref===S.student?Object.assign({},a.fiche||{},{id:a.ref}):null;})();
const foId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* Où en est un élève pour une grille : réussie, échouée (essais restants ou épuisés), ou pas encore évaluée */
function foState(eid,g){
  const E=foEvOf(eid,g.id), ok=E.find(x=>x.resultat==='reussi');
  if(ok) return {k:'ok',ev:ok,n:E.length,last:E[E.length-1]};
  if(!E.length) return {k:'none',n:0};
  const max=+g.essais||2;
  return {k:E.length>=max?'out':'ko',ev:E[E.length-1],n:E.length,last:E[E.length-1]};
}
const FO_ST={ok:['ok','Réussie'],ko:['warn','À reprendre'],out:['bad','Essais épuisés'],none:['off','Pas évaluée']};
function foScore(g,coches){
  const P=g.points||[], n=P.length, got=P.filter((p,i)=>coches[i]).length, crit=P.every((p,i)=>!p.crit||coches[i]);
  return {n,got,pct:n?Math.round(got/n*100):0,crit};
}
/* Le résultat d’un essai : critère, seuil, temps */
function foVerdict(g,coches,sec){
  const s=foScore(g,coches), lim=(+g.temps||0)*60, over=lim&&sec>lim, seuil=+g.seuil||70;
  const motif=!s.crit?'Point critique manqué':s.pct<seuil?`Sous le seuil de ${seuil} %`:over?'Temps limite dépassé':'';
  return Object.assign(s,{ok:!motif,motif,over,seuil});
}
/* ---------- Certificats ---------- */
const foCertDoc=eid=>(S.data.certs||{})[eid]||{};
const foCertOf=(eid,type)=>((foCertDoc(eid).items)||[]).find(x=>x.type===type)||null;
function foCertSt(it,at){
  const t=at||todayISO(), soon=iso(addDays(parse(t),foCfg().alerte));
  if(!it||(!it.obtenu&&!it.expire)) return ['off','Manquant'];
  if(it.expire&&it.expire<t) return ['bad','Expiré le '+shortDate(parse(it.expire))];
  if(it.expire&&it.expire<=soon) return ['warn','Expire le '+shortDate(parse(it.expire))];
  return ['ok',it.expire?'Valide jusqu’au '+shortDate(parse(it.expire)):'Valide'];
}
const foCertOk=(eid,type,at)=>{const s=foCertSt(foCertOf(eid,type),at)[0];return s==='ok'||s==='warn';};
/* ---------- Modules réussis (examens) ---------- */
let _foMod=null;
function foModOk(eid,code){
  if(!_foMod||_foMod.r!==S.data.resultats||_foMod.c!==S.data.cours||_foMod.x!==S.data.examens){
    const by={};
    for(const x of allExamItems()){const k=x.c?modKey(x.c):null;if(k==null||!x.past||x.rep)continue;(by[k]=by[k]||[]).push(x);}
    _foMod={r:S.data.resultats,c:S.data.cours,x:S.data.examens,by};
  }
  const L=(_foMod.by[+code]||[]).filter(x=>x.grp===(byId(S.data.eleves,eid)||{}).groupe);
  return !!L.length&&L.every(x=>resOk(x.res[eid]));
}
/* ---------- Préalables : ce qu’il faut avoir réussi avant les séances d’un module ---------- */
const foPre=code=>foCfg().prereq[String(code)]||null;
function foMissing(e,code,date){
  const p=foPre(code);if(!p) return [];
  const out=[];
  for(const gid of p.grilles||[]){const g=byId(S.data.grilles||[],gid);if(g&&foState(e.id,g).k!=='ok')out.push(g.nom);}
  for(const m of p.modules||[]) if(!foModOk(e.id,m)) out.push('module M'+m);
  for(const t of p.certs||[]){const c=foCfg().certs.find(x=>x.id===t);if(c&&!foCertOk(e.id,t,date))out.push(c.nom.toLowerCase());}
  return out;
}
/* Les séances à venir des modules qui ont des préalables, avec les élèves à qui il manque quelque chose */
/* FO_PRE_J : l’horizon des préalables, le même partout (page Préalables, cloche, accueil, espace élève) */
const FO_PRE_J=14;
let _foBl=null;
function foBlocked(days){
  const t=todayISO(), to=iso(addDays(new Date(),days||FO_PRE_J));
  if(_foBl&&_foBl.t===t&&_foBl.to===to&&_foBl.c===S.data.cours&&_foBl.r===S.data.resultats&&_foBl.e===S.data.evals&&_foBl.ce===S.data.certs&&_foBl.g===S.data.config&&_foBl.el===S.data.eleves) return _foBl.out;
  const P=foCfg().prereq, out=[];
  if(Object.keys(P).length) for(const s of sessionsBetween(t,to)){
    if(s.kind!=='cours'||s.cancelled) continue;
    const code=modKey(s.c);if(code==null||!P[String(code)]) continue;
    const miss=studentsOf(s.grp).map(e=>({e,m:foMissing(e,code,s.date)})).filter(x=>x.m.length);
    if(miss.length) out.push({s,code,miss});
  }
  _foBl={t,to,c:S.data.cours,r:S.data.resultats,e:S.data.evals,ce:S.data.certs,g:S.data.config,el:S.data.eleves,out};
  return out;
}
/* ---------- Dossier ENPQ ---------- */
let _foN=null;
/* Résultats d’examens par élève ; un compte élève n’a que les siens (mesRes) */
const foNotes=()=>{
  if(!foFull()){const v=Object.values(S.data.mesRes||{}).filter(Boolean);return {[S.student]:{tot:v.length,ok:v.filter(resOk).length,todo:v.filter(resKo).length}};}
  if(!_foN||_foN.r!==S.data.resultats)_foN={r:S.data.resultats,v:studentNotes()};return _foN.v;
};
function foEnpq(e){
  const C=foCfg(), G=foG().filter(g=>g.enpq), d=(S.data.enpq||{})[e.id]||{}, items=[];
  for(const c of C.certs.filter(x=>x.enpq)) items.push({k:'c-'+c.id,l:c.nom,ok:foCertOk(e.id,c.id),detail:foCertSt(foCertOf(e.id,c.id))[1],auto:true});
  if(G.length){const n=G.filter(g=>foState(e.id,g).k==='ok').length;items.push({k:'grilles',l:'Grilles pratiques requises',ok:n===G.length,detail:`${n} sur ${G.length} réussies`,auto:true});}
  const N=foNotes()[e.id]||{tot:0,ok:0,todo:0};
  items.push({k:'exam',l:'Examens de l’école',ok:!N.todo&&!!N.tot,detail:N.tot?(N.todo?pl(N.todo,'examen à reprendre','examens à reprendre'):`${N.ok} réussis`):'Aucun résultat',auto:true});
  const cp=opt('compta'), cpt=!cp?null:foFull()?(S.loaded.compta?cp.entries():null):(permOn('compteEl')?S.data.mesCpt||[]:null);
  if(cpt){const f=cp.fee(e,cpt.filter(x=>x.note!=='ENPQ'));items.push({k:'frais',l:'Frais à jour',ok:f.etat!=='retard',detail:f.etat==='retard'?'paiement en retard':cp.feeStates[f.etat][1],auto:true});}
  for(const p of C.pieces) items.push({k:'p-'+p.id,id:p.id,l:p.nom,ok:!!(d.coches||{})[p.id],detail:(d.coches||{})[p.id]?'reçu le '+shortDate(parse((d.coches||{})[p.id])):'à recevoir',auto:false});
  const miss=items.filter(x=>!x.ok).length;
  return {items,miss,ok:!miss,envoye:d.envoye||'',note:d.note||'',doc:d};
}
/* ---------- Heures suivies par module (présences de l’élève) ---------- */
function foHours(e){
  const by={};
  for(const [k,p] of Object.entries(S.data.presTerm||{})){
    const v=p&&p.statuts&&p.statuts[e.id];if(v!=='P'&&v!=='R') continue;
    const s=findSess(p.date,k);if(!s) continue;
    const m=modKey(s.c);if(m==null) continue;
    by[m]=(by[m]||0)+sHours(s);
  }
  return by;
}

/* ---------- Le menu de la page ---------- */
function foTabs(){
  const G=foG();
  if(S.role==='student'){
    const e=foMe(), open=typeof qbOpenFor==='function'&&e?qbOpenFor(e).filter(x=>!qbDone(x,e.id)).length:0, cb=e?foCfg().certs.filter(c=>foCertSt(foCertOf(e.id,c.id))[0]==='bad').length:0, uns=e?foEvOf(e.id).filter(x=>!(x.sig&&x.sig.el)).length:0;
    return [{k:'carnet',l:'Mon carnet',i:'check',n:uns,nt:uns?pl(uns,'évaluation à signer','évaluations à signer'):''},{k:'blancs',l:'Examens blancs',i:'exam',n:open,bad:!!open,nt:open?pl(open,'examen blanc ouvert','examens blancs ouverts'):''},{k:'train',l:'S’entraîner',i:'target'},
      {k:'certs',l:'Mes certificats',i:'calok',n:cb,bad:!!cb,sec:'Dossier'},{k:'enpq',l:'Mon dossier ENPQ',i:'key'},{k:'releve',l:'Mon relevé',i:'print'}];
  }
  if(S.role==='teacher') return [{k:'eval',l:'Évaluer',i:'check'},{k:'carnet',l:'Carnets',i:'users'},{k:'grilles',l:'Grilles pratiques',i:'clip',n:G.length},{k:'quest',l:'Questions',i:'exam',sec:'Théorie',nt:'Banque de questions'},{k:'blancs',l:'Examens blancs',i:'cal'}];
  const bl=foBlocked(FO_PRE_J), nb=new Set(bl.flatMap(b=>b.miss.map(x=>x.e.id))).size;
  const exp=S.data.eleves.filter(e=>foCfg().certs.some(c=>{const s=foCertSt(foCertOf(e.id,c.id))[0];return (s==='bad'||s==='warn')&&!!foCertOf(e.id,c.id);})).length;
  const ready=S.data.eleves.filter(e=>foEnpq(e).ok&&!foEnpq(e).envoye).length;
  return [{k:'dash',l:'Tableau de bord',i:'spark'},
    {k:'eval',l:'Évaluations',i:'check',sec:'Pratique'},{k:'carnet',l:'Carnets',i:'users'},{k:'grilles',l:'Grilles pratiques',i:'clip',n:G.length},
    {k:'quest',l:'Questions',i:'exam',sec:'Théorie',n:(S.data.questions||[]).length,nt:'Banque de questions'},{k:'blancs',l:'Examens blancs',i:'cal'},
    {k:'prereq',l:'Préalables',i:'key',sec:'Dossiers',n:nb,bad:!!nb,nt:nb?pl(nb,'élève sans les préalables d’une séance prochaine','élèves sans les préalables d’une séance prochaine'):''},
    {k:'certs',l:'Certificats',i:'calok',n:exp,bad:!!exp,nt:exp?pl(exp,'élève avec un certificat expiré ou à renouveler','élèves avec un certificat expiré ou à renouveler'):''},
    {k:'enpq',l:'Dossier ENPQ',i:'target',n:ready,nt:ready?pl(ready,'élève prêt à inscrire','élèves prêts à inscrire'):''},{k:'releve',l:'Relevés',i:'print',nt:'Relevés de formation'},
    {k:'serv',l:'Services incendie',i:'teach',sec:'Gestion',n:foCfg().services.length},{k:'regl',l:'Réglages',i:'gear',nt:'Réglages de la formation'}];
}
function formationPage(){
  const tabs=foTabs(), tab=tabs.some(t=>t.k===S.pg.fo)?S.pg.fo:tabs[0].k;
  if(S.role==='student'&&!foMe()) return emptyBox('Aucun élève','Choisissez un élève dans le bandeau pour voir son carnet.');
  const P={dash:foDash,eval:foEvalPage,carnet:foCarnetPage,grilles:foGrillesPage,prereq:foPrePage,certs:foCertsPage,enpq:foEnpqPage,releve:foRelevePage,serv:typeof foServPage==='function'?foServPage:null,regl:foReglPage,
    quest:typeof qbQuestPage==='function'?qbQuestPage:null,blancs:typeof qbBlancsPage==='function'?qbBlancsPage:null,train:typeof qbTrainPage==='function'?qbTrainPage:null}[tab];
  return P?P():'';
}
/* Classe affichée (liste « Classe ») : celle choisie, sinon celle de l’enseignant, sinon la première */
function foGroup(){
  const gs=groups();if(S.pg.fg&&gs.some(g=>g.id===S.pg.fg)) return S.pg.fg;
  if(S.role==='teacher'){const mine=principalClasses(S.teacher);if(mine.length) return mine[0].id;}
  return (byId(S.data.groupes,S.group)||gs[0]||{}).id||'';
}
const foGroupSel=(id,cur)=>`<select id="${id}" aria-label="Classe">${groups().map(g=>`<option value="${esc(g.id)}"${g.id===cur?' selected':''}>${esc(g.nom)}</option>`).join('')}</select>`;
const foTile=(id,v,lbl,val,cls,sub)=>`<button type="button" class="xm-tile" id="${id}" data-act="pg-set" data-k="fo" data-v="${v}" aria-pressed="false"><span class="lbl">${lbl}</span><b class="${cls}">${val}</b><small>${sub}</small></button>`;
const foWhen=x=>x.date?shortDate(parse(x.date)):'';
function foDash(){
  const G=foG(), E=foEvs(), m0=todayISO().slice(0,7), em=E.filter(x=>String(x.date).startsWith(m0)), bl=foBlocked(FO_PRE_J), nb=new Set(bl.flatMap(b=>b.miss.map(x=>x.e.id))).size;
  const els=S.data.eleves, ready=els.filter(e=>foEnpq(e).ok), certBad=[];
  for(const e of els) for(const c of foCfg().certs){const it=foCertOf(e.id,c.id), s=foCertSt(it);if(it&&(s[0]==='bad'||s[0]==='warn'))certBad.push({e,c,s});}
  const second=[];
  for(const g of G) for(const e of els){const st=foState(e.id,g);if(st.k==='ko'&&g.autre)second.push({e,g,st});}
  const tiles=`<div class="xm-tiles" role="group" aria-label="Indicateurs de la formation">${foTile('fod-grilles','grilles','Grilles pratiques',G.length,'',pl(G.reduce((n,g)=>n+(g.points||[]).filter(p=>p.crit).length,0),'point critique','points critiques'))}
    ${foTile('fod-eval','eval','Évaluations ce mois',em.length,'',`${em.filter(x=>x.resultat==='reussi').length} réussies · ${em.filter(x=>x.resultat!=='reussi').length} à reprendre`)}
    ${foTile('fod-enpq','enpq','Prêts pour l’ENPQ',ready.length,'',`sur ${els.length} élèves`)}
    ${foTile('fod-pre','prereq','Préalables manquants',nb,nb?'bad':'',nb?'pour les séances des '+FO_PRE_J+' prochains jours':'Tout le monde peut suivre ses séances')}</div>`;
  const todo=[...bl.slice(0,6).map(b=>`<li><span>${esc(b.miss.length>1?pl(b.miss.length,'élève','élèves'):b.miss[0].e.nom)} · <span class="muted sm">${esc('M'+b.code+' '+b.s.c.titre+', '+dayLabel(parse(b.s.date)).toLowerCase()+' · '+gName(b.s.grp))}</span></span><span class="chip bad">Préalables</span></li>`),
    ...certBad.slice(0,6).map(x=>`<li><span>${esc(x.e.nom)} · <span class="muted sm">${esc(x.c.nom)}</span></span><span class="chip ${x.s[0]}">${esc(x.s[1])}</span></li>`),
    ...second.slice(0,6).map(x=>`<li><span>${esc(x.e.nom)} · <span class="muted sm">${esc(x.g.nom)} : deuxième essai, avec un autre évaluateur</span></span><span class="chip warn">À reprendre</span></li>`)];
  const last=E.slice().sort((a,b)=>String(b.le||b.date).localeCompare(String(a.le||a.date))).slice(0,8);
  return tiles+`<div class="two"><section class="panel" id="fod-todo"><h2>À surveiller</h2>${todo.length?`<ul class="plist">${todo.join('')}</ul>`:'<p class="help">Rien à signaler : préalables, certificats et reprises sont à jour.</p>'}</section>
    <section class="panel" id="fod-last"><h2>Dernières évaluations</h2>${last.length?`<ul class="plist">${last.map(x=>`<li><span><button class="link" type="button" data-act="fo-view" data-id="${esc(x.id)}">${esc((byId(S.data.eleves,x.eleve)||{}).nom||'Élève')}</button><span class="muted sm"> · ${esc(x.nom||'')} · ${esc(foWhen(x))}</span></span><span class="chip ${x.resultat==='reussi'?'ok':'bad'}">${x.resultat==='reussi'?'Réussie':'Échec'}</span></li>`).join('')}</ul>`:'<p class="help">Aucune évaluation pour l’instant.</p>'}</section></div>`;
}
/* ---------- Grilles pratiques ---------- */
function foGrillesPage(){
  const G=foG(), adm=isAdmin()&&S.conn==='shared', st=S.data.eleves;
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${G.length}</b>${G.length>1?'grilles':'grille'}</span><span><b>${G.filter(g=>g.enpq).length}</b>requises pour l’ENPQ</span></p><span class="grow"></span>${adm?`<button class="btn primary" type="button" id="fo-g-new" data-act="fo-grille">${icon('plus')}Nouvelle grille</button>`:''}</div>`;
  if(!G.length) return tb+emptyBox('Aucune grille','Une grille décrit une manœuvre : ses étapes, ses points critiques, le seuil de réussite et le temps limite. L’instructeur la remplit sur la tablette pendant l’exercice.');
  const rows=G.map(g=>{const P=g.points||[], ok=st.filter(e=>foState(e.id,g).k==='ok').length;
    return xRow('xm-fg',`data-act="fo-grille" data-id="${esc(g.id)}"`,`<div class="xm-t"><b>${esc(g.nom)}</b><small>${esc(g.module?modLbl(g.module):'Sans module')}</small></div>
      <span class="xm-m">${pl(P.length,'point','points')} · ${pl(P.filter(p=>p.crit).length,'critique','critiques')}</span><span class="xm-m">${esc(String(+g.seuil||70))} %${+g.temps?` · ${esc(String(g.temps))} min`:''}</span><span class="xm-m">${ok} sur ${st.length}</span>
      <div class="xm-end">${g.enpq?'<span class="chip info">ENPQ</span>':''}${g.autre?'<span class="chip off">2ᵉ essai : autre évaluateur</span>':''}</div>`,g.nom);}).join('');
  return tb+xList('xm-fg',[['Grille'],['Points'],['Seuil et temps'],['Réussie par'],['','r',1]],rows);
}
function foGrilleDrawer(d){
  const g=d.id?byId(S.data.grilles||[],d.id):null, x=g||{seuil:70,essais:2,autre:true,points:[]}, adm=isAdmin()&&S.conn==='shared';
  if(d.id&&!g) return goneHTML('Grille');
  const pts=(x.points||[]).map(p=>(p.crit?'! ':'')+p.t).join('\n');
  if(!adm){
    return dTop('Grille pratique',esc(x.nom),esc(x.module?modLbl(x.module):''))+`<div class="dr-body"><ol class="fo-pts">${(x.points||[]).map(p=>`<li>${esc(p.t)}${p.crit?' <span class="chip bad">Critique</span>':''}</li>`).join('')}</ol>
      <p class="help">Réussite à partir de ${esc(String(+x.seuil||70))} %, sans point critique manqué${+x.temps?`, en ${esc(String(x.temps))} min au plus`:''}. ${pl(+x.essais||2,'essai permis','essais permis')}.</p>${x.note?`<p>${esc(x.note)}</p>`:''}</div>`;
  }
  return dTop(g?'Modifier la grille':'Nouvelle grille',g?esc(g.nom):'Grille d’évaluation pratique')+`<form class="dr-body" data-form="fo-grille" novalidate>
    <label class="field"><span>Nom de la manœuvre</span><input id="fg-nom" maxlength="90" value="${esc(x.nom||'')}" placeholder="Ex. Dresser une échelle à coulisse de 24 pi" autocomplete="off"></label>
    <label class="field"><span>Module</span><select id="fg-mod"><option value="">Sans module</option>${comps().map(k=>`<option value="${esc(k.code)}"${+x.module===+k.code?' selected':''}>M${esc(k.code)} · ${esc(k.nom)}</option>`).join('')}</select></label>
    <label class="field"><span>Étapes, une par ligne</span><textarea id="fg-pts" rows="9" placeholder="! Vérifier l’état de l’échelle&#10;Placer le pied à la bonne distance">${esc(pts)}</textarea><small class="help">Un point d’exclamation au début marque un point critique : manqué, l’essai échoue.</small></label>
    <div class="grid2"><label class="field"><span>Seuil de réussite (%)</span><input id="fg-seuil" type="number" min="1" max="100" value="${esc(String(+x.seuil||70))}"></label><label class="field"><span>Temps limite (min, 0 = aucun)</span><input id="fg-temps" type="number" min="0" max="240" step="0.5" value="${esc(String(+x.temps||0))}"></label></div>
    <div class="grid2"><label class="field"><span>Essais permis</span><input id="fg-essais" type="number" min="1" max="5" value="${esc(String(+x.essais||2))}"></label><span></span></div>
    <label class="ck"><input type="checkbox" id="fg-autre"${x.autre?' checked':''}> Le deuxième essai se fait avec un autre évaluateur</label>
    <label class="ck"><input type="checkbox" id="fg-enpq"${x.enpq?' checked':''}> Requise pour l’examen de l’ENPQ</label>
    <label class="field"><span>Consignes (facultatif)</span><textarea id="fg-note" rows="2">${esc(x.note||'')}</textarea></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit"${dis()}>Enregistrer</button>${g?(d.ask?`<button class="btn danger" type="button" id="fg-del-yes" data-act="fo-g-del-yes">Supprimer la grille</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:`<button class="btn ghost" type="button" id="fg-del" data-act="fo-ask">Supprimer</button>`):''}</div></form>`;
}
async function foSaveGrille(){
  const d=S.dr, v=id=>String(($('#'+id)||{}).value||'').trim();
  const nom=v('fg-nom'), points=v('fg-pts').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>/^[!*]/.test(l)?{t:l.replace(/^[!*]\s*/,''),crit:true}:{t:l,crit:false}).filter(p=>p.t);
  if(!nom){d.err='Indiquez le nom de la manœuvre.';renderDrawer();return;}
  if(!points.length){d.err='Inscrivez au moins une étape.';renderDrawer();return;}
  const doc={nom,module:v('fg-mod')?+v('fg-mod'):null,points,seuil:Math.min(100,Math.max(1,Math.round(+v('fg-seuil')||70))),temps:Math.max(0,+v('fg-temps')||0),essais:Math.min(5,Math.max(1,Math.round(+v('fg-essais')||2))),
    autre:!!($('#fg-autre')||{}).checked,enpq:!!($('#fg-enpq')||{}).checked,note:v('fg-note'),maj:new Date().toISOString(),par:whoAmI()};
  const id=d.id||foId('g'), old=d.id?byId(S.data.grilles,d.id):null;
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('grilles').doc(id).set(Object.assign({},old&&old.exemple?{exemple:true}:{},doc)),d.id?'Grille enregistrée':'Grille ajoutée');
  S.busy=false;if(ok){logEv('formation',(d.id?'a modifié':'a créé')+' la grille « '+nom+' »');if(S.dr===d)S.dr=null;}render();
}
/* ---------- Évaluer ---------- */
function foEvalPage(){
  const G=foG(), gid=foGroup(), gr=G.find(g=>g.id===S.pg.fgr)||G[0], can=S.conn==='shared', sel=new Set(S.pg.fsel||[]);
  if(!G.length) return emptyBox('Aucune grille pratique',isAdmin()?'Créez d’abord les grilles dans « Grilles pratiques ».':'L’administration prépare les grilles d’évaluation pratique.');
  const els=studentsOf(gid);
  const tb=`<div class="toolbar">${foGroupSel('fo-g',gid)}<select id="fo-gr" aria-label="Grille">${G.map(g=>`<option value="${esc(g.id)}"${g===gr?' selected':''}>${esc(foGName(g))}</option>`).join('')}</select><span class="grow"></span>
    ${can?`<button class="btn" type="button" id="fo-grp" data-act="fo-grp"${sel.size?'':' disabled'}>${icon('users')}Réussite en groupe${sel.size?' ('+sel.size+')':''}</button>`:''}</div>`;
  const rows=els.map(e=>{const st=foState(e.id,gr), ch=FO_ST[st.k], L=st.last;
    return `<li class="fo-er${st.k==='ok'?' done':''}"><label class="fo-ck">${can&&st.k!=='ok'?`<input type="checkbox" data-act="fo-sel" data-id="${esc(e.id)}"${sel.has(e.id)?' checked':''} aria-label="Cocher ${esc(e.nom)}">`:'<span></span>'}</label><span class="st-num sm">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span>
      <span class="nm">${esc(e.nom)}${L?`<small class="muted"><span class="fo-sep" aria-hidden="true"> · </span>essai ${L.essai||st.n} : ${esc(String(L.score))} % le ${esc(foWhen(L))}</small>`:''}</span><span class="chip ${ch[0]}">${ch[1]}</span>
      ${L?`<button class="btn sm ghost" type="button" data-act="fo-view" data-id="${esc(L.id)}">Voir</button>`:''}${can&&st.k!=='ok'?`<button class="btn sm" type="button" id="fo-ev-${esc(e.id)}" data-act="fo-sheet" data-el="${esc(e.id)}" data-gr="${esc(gr.id)}">${st.n?'Reprendre':'Évaluer'}</button>`:''}</li>`;}).join('');
  const recent=foEvs().filter(x=>x.groupe===gid).sort((a,b)=>String(b.le||b.date).localeCompare(String(a.le||a.date))).slice(0,12);
  const rr=recent.map(x=>xRow('xm-fe',`data-act="fo-view" data-id="${esc(x.id)}"`,`<span class="xm-m">${esc(foWhen(x))}</span><div class="xm-t"><b>${esc((byId(S.data.eleves,x.eleve)||{}).nom||'Élève')}</b><small>${esc(x.nom||'')}</small></div>
    <span class="xm-m">Essai ${esc(String(x.essai||1))} · ${esc(String(x.score))} %</span><span class="xm-m">${esc(x.evalNom||'')}</span><div class="xm-end"><span class="chip ${x.resultat==='reussi'?'ok':'bad'}">${x.resultat==='reussi'?'Réussie':esc(x.motif||'Échec')}</span>${x.sig&&x.sig.el?'':'<span class="chip off">Non signée par l’élève</span>'}</div>`,x.nom||'')).join('');
  return tb+`<section class="panel"><h2>${esc(gr.nom)}<small class="muted"> · ${esc(gName(gid))}</small></h2>${els.length?`<ul class="fo-elist">${rows}</ul>`:'<p class="help">Aucun élève dans cette classe.</p>'}
      <p class="help u-mt8">${pl((gr.points||[]).length,'étape','étapes')}, dont ${pl((gr.points||[]).filter(p=>p.crit).length,'critique','critiques')} · réussite à ${esc(String(+gr.seuil||70))} %${+gr.temps?` en ${esc(String(gr.temps))} min`:''} · ${pl(+gr.essais||2,'essai','essais')}.${can?' Cochez des élèves pour inscrire une réussite à tout un groupe.':''}</p></section>
    <h2 class="sec-h">Dernières évaluations de la classe</h2>${recent.length?xList('xm-fe',[['Date','',1],['Élève'],['Essai et note'],['Évaluateur'],['','r',1]],rr):'<section class="panel"><p class="help">Aucune évaluation pour cette classe.</p></section>'}`;
}
/* L’évaluateur proposé : l’enseignant connecté, sinon le chargé du module, sinon le premier */
const foDefEval=g=>S.role==='teacher'&&S.teacher?S.teacher:((comps().find(k=>+k.code===+g.module)||{}).charge||(teachers()[0]||{}).id||'');
function foSheetDrawer(d){
  const g=byId(S.data.grilles||[],d.gr), e=byId(S.data.eleves,d.el);
  if(!g||!e) return goneHTML('Évaluation');
  const prev=foEvOf(e.id,g.id), essai=prev.length+1, max=+g.essais||2, first=prev[0];
  if(!d.coches) d.coches=(g.points||[]).map(()=>false);
  if(d.ens==null) d.ens=foDefEval(g);
  const v=foVerdict(g,d.coches,foSec(d)), same=g.autre&&prev.length&&prev.some(x=>x.ens&&x.ens===d.ens);
  const pts=(g.points||[]).map((p,i)=>`<li><label class="ck fo-pt${p.crit?' crit':''}"><input type="checkbox" data-fo-pt="${i}"${d.coches[i]?' checked':''}> <span>${esc(p.t)}</span>${p.crit?'<span class="chip bad">Critique</span>':''}</label></li>`).join('');
  const lim=+g.temps?`Temps limite : ${esc(String(g.temps))} min`:'Sans temps limite';
  return dTop('Évaluation pratique',esc(g.nom),esc(`${e.nom} · ${gName(e.groupe)} · essai ${essai} sur ${max}`))+`<form class="dr-body" data-form="fo-sheet" novalidate>
    ${essai>max?`<div class="notice warn"><p>Les ${max} essais permis sont faits. Cet essai s’ajoute au dossier comme une reprise.</p></div>`:''}
    ${same?`<div class="notice warn" id="fo-same"><p>Cette grille demande un autre évaluateur pour le deuxième essai : ${esc(tName(first.ens))} a fait le premier.</p></div>`:''}
    <div class="fo-chrono"><span class="fo-time${v.over?' bad-t':''}" id="fo-chrono">${foClock(foSec(d))}</span><button class="btn sm" type="button" id="fo-run" data-act="fo-run">${d.run?'Arrêter':foSec(d)?'Reprendre':'Démarrer'}</button>${foSec(d)&&!d.run?'<button class="btn sm ghost" type="button" data-act="fo-zero">Remettre à zéro</button>':''}<small class="muted">${lim}</small></div>
    <ol class="fo-pts">${pts}</ol>
    <div class="row"><button class="btn sm ghost" type="button" data-act="fo-allpts">Tout cocher</button></div>
    <p class="fo-sum" id="fo-score"><b>${v.got} / ${v.n}</b> · ${v.pct} % · ${!d.touched&&!v.got?'<span class="muted">cochez les étapes réussies</span>':v.motif?`<span class="bad-t">${esc(v.motif)}</span>`:'<span class="ok-t">réussite</span>'}</p>
    ${foCfg().niveaux?`<label class="field"><span>Niveau de maîtrise</span><select id="fo-niv">${FO_NIV.map((l,i)=>i?`<option value="${i}"${+d.niv===i?' selected':''}>${l}</option>`:'<option value="">—</option>').join('')}</select></label>`:''}
    <div class="grid2"><label class="field"><span>Évaluateur</span><select id="fo-ens" data-fo="ens">${teachers().map(t=>`<option value="${esc(t.id)}"${t.id===d.ens?' selected':''}>${esc(t.nom)}</option>`).join('')}</select></label><label class="field"><span>Date</span><input type="date" id="fo-date" value="${esc(d.date||todayISO())}"></label></div>
    <label class="field"><span>Commentaire</span><textarea id="fo-note" rows="2" placeholder="Ce qui est à retravailler">${esc(d.note||'')}</textarea></label>
    <fieldset class="fo-sig"><legend>Signatures</legend><label class="ck"><input type="checkbox" id="fo-sig-ev"${d.sigEv?' checked':''}> Je confirme ce résultat (évaluateur)</label><label class="ck"><input type="checkbox" id="fo-sig-el"${d.sigEl?' checked':''}> ${esc(e.nom)} a pris connaissance du résultat et signe sur cet appareil</label><small class="help">L’élève peut aussi signer plus tard, dans son carnet.</small></fieldset>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot">${d.confirmClose?closeAsk('L’évaluation n’est pas enregistrée.'):'<button class="btn primary" type="submit" id="fo-save"'+dis()+'>Enregistrer l’évaluation</button>'}</div></form>`;
}
/* Ce qui est saisi dans la grille (gardé avant de redessiner la fenêtre) ; une grille commencée ne se ferme pas sans demander */
function foSheetGrab(d){
  const v=id=>$('#'+id);
  if(v('fo-note'))d.note=String(v('fo-note').value||'');if(v('fo-date'))d.date=v('fo-date').value||d.date;
  if(v('fo-sig-ev'))d.sigEv=!!v('fo-sig-ev').checked;if(v('fo-sig-el'))d.sigEl=!!v('fo-sig-el').checked;
}
const foSheetDirty=d=>(d.coches||[]).some(Boolean)||!!String(d.note||'').trim()||foSec(d)>0;
/* Chronomètre : il tourne même si le tiroir se redessine */
const foSec=d=>Math.round((d.acc||0)+(d.run?(Date.now()-d.t0)/1000:0));
const foClock=s=>`${pad(Math.floor(s/60))}:${pad(s%60)}`;
let foTimer=null;
function foTick(){
  const d=S.dr;if(!d||d.kind!=='fo'||d.mode!=='sheet'||!d.run){clearInterval(foTimer);foTimer=null;return;}
  const el=$('#fo-chrono');if(!el) return;
  const s=foSec(d), g=byId(S.data.grilles||[],d.gr), over=g&&+g.temps&&s>g.temps*60;
  el.textContent=foClock(s);el.classList.toggle('bad-t',!!over);
}
async function foSaveSheet(){
  const d=S.dr, g=byId(S.data.grilles||[],d.gr), e=byId(S.data.eleves,d.el);if(!g||!e) return;
  d.confirmClose=false;foSheetGrab(d);d.note=String(d.note||'').trim();d.date=d.date||todayISO();
  const niv=$('#fo-niv')?+$('#fo-niv').value||null:null;
  if(!d.ens){d.err='Choisissez l’évaluateur.';renderDrawer();return;}
  const prev=foEvOf(e.id,g.id);
  if(g.autre&&prev.length&&prev.some(x=>x.ens===d.ens)){d.err='Choisissez un autre évaluateur pour cet essai.';renderDrawer();return;}
  if(!d.sigEv){d.err='Cochez la confirmation de l’évaluateur pour signer l’évaluation.';renderDrawer();return;}
  if(d.run){d.acc=foSec(d);d.run=false;}
  const sec=foSec(d), v=foVerdict(g,d.coches,sec), now=new Date().toISOString(), en=tName(d.ens);
  const doc={grille:g.id,nom:g.nom,module:g.module||null,eleve:e.id,groupe:e.groupe||'',date:d.date,essai:prev.length+1,ens:d.ens,evalNom:en,coches:d.coches.slice(),score:v.pct,crit:v.crit,temps:sec,niveau:niv,
    resultat:v.ok?'reussi':'echec',motif:v.motif,note:d.note,sig:{ev:{nom:en,le:now},el:d.sigEl?{nom:e.nom,le:now,sur:'appareil de l’évaluateur'}:null},le:now,par:whoAmI()};
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('evaluations').doc(foId('v')).set(doc),v.ok?`${e.nom} : réussite enregistrée`:`${e.nom} : échec enregistré (${v.motif.toLowerCase()})`);
  S.busy=false;if(ok){logEv('formation',`a évalué ${e.nom} : ${g.nom} (${v.ok?'réussie':'échec'})`);if(S.dr===d)S.dr=null;}render();
}
/* Réussite en groupe : un essai réussi, tous les points cochés, pour chaque élève choisi */
function foGrpDrawer(d){
  const g=byId(S.data.grilles||[],d.gr), E=(d.ids||[]).map(id=>byId(S.data.eleves,id)).filter(Boolean);
  if(!g||!E.length) return goneHTML('Évaluation');
  if(d.ens==null) d.ens=foDefEval(g);
  return dTop('Réussite en groupe',esc(g.nom),pl(E.length,'élève','élèves'))+`<form class="dr-body" data-form="fo-grp" novalidate>
    <p>Chaque élève reçoit un essai réussi, avec toutes les étapes cochées et la signature de l’évaluateur.</p><ul class="plist">${E.map(e=>`<li><span>${esc(e.nom)}</span><span class="muted sm">essai ${foEvOf(e.id,g.id).length+1}</span></li>`).join('')}</ul>
    <div class="grid2"><label class="field"><span>Évaluateur</span><select id="fo-ens" data-fo="ens">${teachers().map(t=>`<option value="${esc(t.id)}"${t.id===d.ens?' selected':''}>${esc(t.nom)}</option>`).join('')}</select></label><label class="field"><span>Date</span><input type="date" id="fo-date" value="${esc(todayISO())}"></label></div>
    <label class="field"><span>Commentaire (facultatif)</span><textarea id="fo-note" rows="2"></textarea></label>
    <label class="ck"><input type="checkbox" id="fo-sig-ev"> Je confirme que ces élèves ont réussi la manœuvre (évaluateur)</label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="fo-grp-save"${dis()}>Inscrire ${pl(E.length,'réussite','réussites')}</button></div></form>`;
}
async function foSaveGrp(){
  const d=S.dr, g=byId(S.data.grilles||[],d.gr), E=(d.ids||[]).map(id=>byId(S.data.eleves,id)).filter(Boolean);if(!g||!E.length) return;
  if(!d.ens){d.err='Choisissez l’évaluateur.';renderDrawer();return;}
  if(!($('#fo-sig-ev')||{}).checked){d.err='Cochez la confirmation de l’évaluateur.';renderDrawer();return;}
  const date=($('#fo-date')||{}).value||todayISO(), note=String(($('#fo-note')||{}).value||'').trim(), now=new Date().toISOString(), en=tName(d.ens), lot=foId('l');
  const fns=E.map(e=>()=>col('evaluations').doc(foId('v')).set({grille:g.id,nom:g.nom,module:g.module||null,eleve:e.id,groupe:e.groupe||'',date,essai:foEvOf(e.id,g.id).length+1,ens:d.ens,evalNom:en,coches:(g.points||[]).map(()=>true),score:100,crit:true,temps:0,niveau:null,
    resultat:'reussi',motif:'',note,sig:{ev:{nom:en,le:now},el:null},lot,le:now,par:whoAmI()}));
  S.dr=null;S.pg.fsel=[];
  if(await runAll(fns,pl(E.length,'réussite inscrite','réussites inscrites'))) logEv('formation',`a inscrit une réussite en groupe : ${g.nom} (${pl(E.length,'élève','élèves')})`);
}
function foViewDrawer(d){
  const x=foEvs().find(v=>v.id===d.id);if(!x) return goneHTML('Évaluation');
  const g=byId(S.data.grilles||[],x.grille)||{points:[]}, e=byId(S.data.eleves,x.eleve)||(x.eleve===S.student&&foMe())||{nom:'Élève'}, me=S.role==='student'&&x.eleve===S.student, sig=x.sig||{};
  const pts=(g.points||[]).map((p,i)=>`<li class="${(x.coches||[])[i]?'ok-t':'bad-t'}">${(x.coches||[])[i]?'✓':'✗'} ${esc(p.t)}${p.crit?' <span class="chip bad">Critique</span>':''}</li>`).join('');
  return dTop('Évaluation pratique',esc(x.nom||g.nom||''),esc(`${e.nom} · essai ${x.essai||1} · ${longDate(parse(x.date))}`))+`<div class="dr-body">
    <p class="fo-sum"><span class="chip ${x.resultat==='reussi'?'ok':'bad'}">${x.resultat==='reussi'?'Réussie':'Échec'}</span> <b>${esc(String(x.score))} %</b>${x.temps?` · ${foClock(x.temps)}`:''}${x.motif?` · ${esc(x.motif)}`:''}${x.niveau?` · niveau ${esc(FO_NIV[x.niveau])}`:''}</p>
    ${pts?`<ol class="fo-pts fo-done">${pts}</ol>`:''}${x.note?`<p><b>Commentaire :</b> ${esc(x.note)}</p>`:''}${x.lot?'<p class="help">Inscrite en groupe.</p>':''}
    <h3 class="sb-h3">Signatures</h3><ul class="plist"><li><span>Évaluateur : ${esc((sig.ev&&sig.ev.nom)||x.evalNom||'')}</span><span class="muted sm">${sig.ev?esc(shortDate(new Date(sig.ev.le))):'—'}</span></li>
      <li><span>Élève : ${esc(e.nom)}</span><span class="muted sm">${sig.el?'signé le '+esc(shortDate(new Date(sig.el.le))):'<span class="chip off">Pas encore signée</span>'}</span></li></ul>
    ${me&&!sig.el&&S.conn==='shared'?`<div class="row u-mt10"><button class="btn primary" type="button" id="fo-sign" data-act="fo-sign" data-id="${esc(x.id)}">Je signe : j’ai pris connaissance du résultat</button></div>`:''}
    ${isAdmin()&&S.conn==='shared'?`<div class="row u-mt14">${d.ask?`<button class="btn danger" type="button" id="fo-ev-del-yes" data-act="fo-ev-del-yes" data-id="${esc(x.id)}">Supprimer cette évaluation</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:`<button class="btn ghost sm" type="button" data-act="fo-ask">Supprimer</button>`}</div>`:''}</div>`;
}
/* ---------- Carnets ---------- */
function foCarnetPage(){
  if(S.role==='student') return foMyCarnet(foMe());
  const G=foG(), gid=foGroup(), els=studentsOf(gid), niv=foCfg().niveaux;
  const tb=`<div class="toolbar">${foGroupSel('fo-g',gid)}<span class="grow"></span><span class="muted sm">✓ réussie · ✗ à reprendre · ✗✗ essais épuisés · · pas évaluée</span></div>`;
  if(!G.length) return tb+emptyBox('Aucune grille','Les carnets se remplissent avec les évaluations pratiques.');
  const cell=(e,g,i)=>{const st=foState(e.id,g), t=st.k==='ok'?(niv&&st.ev.niveau?st.ev.niveau:'✓'):st.k==='ko'?'✗':st.k==='out'?'✗✗':'·';
    return `<td class="fo-c ${st.k}"><button type="button" class="fo-cb" data-act="fo-cell" data-el="${esc(e.id)}" data-gr="${esc(g.id)}" title="${esc(`${e.nom} · ${g.nom} : ${FO_ST[st.k][1]}${st.ev?' le '+foWhen(st.ev):''}`)}">${t}</button></td>`;};
  const rows=els.map(e=>{const n=G.filter(g=>foState(e.id,g).k==='ok').length, P=foEnpq(e);
    return `<tr><th scope="row">${esc(e.nom)}</th>${G.map((g,i)=>cell(e,g,i)).join('')}<td class="num"><b>${n}</b>/${G.length}</td><td>${P.envoye?'<span class="chip info">Inscrit</span>':P.ok?'<span class="chip ok">Prêt</span>':`<span class="chip off">${pl(P.miss,'manque','manques')}</span>`}</td></tr>`;}).join('');
  return tb+`<div class="tbl-wrap"><table class="tbl fo-mat" id="fo-mat"><thead><tr><th>Élève</th>${G.map((g,i)=>`<th class="fo-gh" title="${esc(foGName(g))}">${i+1}</th>`).join('')}<th class="num">Réussies</th><th>ENPQ</th></tr></thead><tbody>${rows}</tbody></table></div>
    <ol class="fo-leg">${G.map(g=>`<li>${esc(foGName(g))}${g.enpq?' <span class="chip info">ENPQ</span>':''}</li>`).join('')}</ol>`;
}
function foMyCarnet(e){
  const G=foG(), done=G.filter(g=>foState(e.id,g).k==='ok').length, P=foEnpq(e), uns=foEvOf(e.id).filter(x=>!(x.sig&&x.sig.el));
  const li=g=>{const st=foState(e.id,g), ch=FO_ST[st.k];return `<li><span>${esc(foGName(g))}${st.ev?`<span class="muted sm"> · ${st.k==='ok'?'réussie le '+esc(foWhen(st.ev))+' avec '+esc(st.ev.evalNom||''):pl(st.n,'essai','essais')}</span>`:''}</span><span class="chip ${ch[0]}">${ch[1]}</span>${st.last?`<button class="btn sm ghost" type="button" data-act="fo-view" data-id="${esc(st.last.id)}">Voir</button>`:''}</li>`;};
  return `<div class="xm-tiles" role="group" aria-label="Mon carnet"><div class="xm-tile"><span class="lbl">Grilles réussies</span><b>${done} / ${G.length}</b><small><span class="fo-bar"><i style="width:${G.length?Math.round(done/G.length*100):0}%"></i></span></small></div>
    <div class="xm-tile"><span class="lbl">Examen de l’ENPQ</span><b class="${P.ok?'ok-t':''}">${P.envoye?'Inscrit':P.ok?'Prêt':pl(P.miss,'élément manque','éléments manquent')}</b><small>${P.ok?'Votre dossier est complet.':'Voir « Mon dossier ENPQ ».'}</small></div>
    <div class="xm-tile"><span class="lbl">À signer</span><b class="${uns.length?'warn':''}">${uns.length}</b><small>${uns.length?'évaluations à confirmer':'Tout est signé'}</small></div></div>
    ${uns.length?`<div class="notice warn" id="fo-tosign"><p>${pl(uns.length,'évaluation attend votre signature','évaluations attendent votre signature')} : ouvrez-la et signez pour confirmer que vous en avez pris connaissance.</p></div>`:''}
    <section class="panel" id="fo-mycarnet"><h2>Mon carnet de compétences</h2>${G.length?`<ul class="plist">${G.map(li).join('')}</ul>`:'<p class="help">Aucune grille pour l’instant.</p>'}</section>`;
}
/* ---------- Préalables ---------- */
function foPrePage(){
  const P=foCfg().prereq, adm=isAdmin()&&S.conn==='shared', bl=foBlocked(FO_PRE_J);
  const chips=p=>[...(p.grilles||[]).map(id=>(byId(S.data.grilles||[],id)||{}).nom).filter(Boolean),...(p.modules||[]).map(m=>'M'+m),...(p.certs||[]).map(t=>(foCfg().certs.find(c=>c.id===t)||{}).nom).filter(Boolean)].map(t=>`<span class="chip off">${esc(t)}</span>`).join(' ');
  const mods=comps().map(k=>{const p=P[String(k.code)];return `<li><span><b>M${esc(k.code)}</b> ${esc(k.nom)}<span class="fo-req"> ${p?chips(p)||'<span class="muted sm">aucun</span>':'<span class="muted sm">aucun préalable</span>'}</span></span>${adm?`<button class="btn sm ghost" type="button" id="fo-pre-${esc(k.code)}" data-act="fo-pre" data-v="${esc(k.code)}">Modifier</button>`:''}</li>`;}).join('');
  const up=bl.map(b=>`<li><div><b>${esc('M'+b.code+' '+b.s.c.titre)}</b><span class="muted sm"> · ${esc(dayLabel(parse(b.s.date)).toLowerCase())} · ${esc(gName(b.s.grp))}</span><ul class="fo-miss">${b.miss.map(x=>`<li>${esc(x.e.nom)} : <span class="bad-t">${esc(x.m.join(', '))}</span></li>`).join('')}</ul></div><span class="chip bad">${pl(b.miss.length,'élève','élèves')}</span></li>`).join('');
  return `<div class="two"><section class="panel" id="fo-pre-up"><h2>Séances des ${FO_PRE_J} prochains jours</h2>${up?`<ul class="plist">${up}</ul>`:'<p class="help">Tous les élèves ont les préalables de leurs prochaines séances.</p>'}<p class="help u-mt8">L’instructeur voit aussi l’avertissement en prenant les présences de la séance.</p></section>
    <section class="panel" id="fo-pre-mods"><h2>Préalables par module</h2><p class="help">Ce qu’un élève doit avoir réussi avant de suivre les séances du module : des grilles pratiques, d’autres modules, un certificat valide le jour de la séance.</p><ul class="plist">${mods}</ul></section></div>`;
}
function foPreDrawer(d){
  const k=comps().find(x=>+x.code===+d.code);if(!k) return goneHTML('Module');
  const p=foPre(d.code)||{}, has=(a,v)=>(a||[]).map(String).includes(String(v));
  return dTop('Préalables',`M${esc(k.code)} · ${esc(k.nom)}`,'Avant de suivre les séances de ce module')+`<form class="dr-body" data-form="fo-pre" data-code="${esc(k.code)}" novalidate>
    <h3 class="sb-h3">Grilles pratiques réussies</h3><div class="ck-grid">${foG().map(g=>`<label class="ck"><input type="checkbox" name="pg" value="${esc(g.id)}"${has(p.grilles,g.id)?' checked':''}> ${esc(foGName(g))}</label>`).join('')||'<p class="help">Aucune grille.</p>'}</div>
    <h3 class="sb-h3">Modules réussis</h3><div class="ck-grid">${comps().filter(x=>+x.code!==+k.code).map(x=>`<label class="ck"><input type="checkbox" name="pm" value="${esc(x.code)}"${has(p.modules,x.code)?' checked':''}> M${esc(x.code)} ${esc(x.nom)}</label>`).join('')}</div>
    <h3 class="sb-h3">Certificats valides</h3><div class="ck-grid">${foCfg().certs.map(c=>`<label class="ck"><input type="checkbox" name="pc" value="${esc(c.id)}"${has(p.certs,c.id)?' checked':''}> ${esc(c.nom)}</label>`).join('')}</div>
    <div class="dr-foot"><button class="btn primary" type="submit" id="fo-pre-save"${dis()}>Enregistrer</button></div></form>`;
}
async function foSavePre(f){
  const code=f.dataset.code, vals=n=>[...f.querySelectorAll(`input[name=${n}]:checked`)].map(i=>i.value);
  const p={grilles:vals('pg'),modules:vals('pm').map(Number),certs:vals('pc')}, c=configDoc(), fo=Object.assign({},c.formation||{}), pr=Object.assign({},fo.prereq||{});
  if(p.grilles.length||p.modules.length||p.certs.length) pr[code]=p;else delete pr[code];
  fo.prereq=pr;c.formation=fo;
  S.busy=true;renderDrawer();const ok=await saveConfig(c,'Préalables enregistrés');S.busy=false;if(ok&&S.dr&&S.dr.code===code)S.dr=null;render();
}
/* À la prise des présences : les élèves à qui il manque un préalable pour cette séance */
function foAttWarn(s){
  const code=modKey(s.c);if(code==null||!foPre(code)) return '';
  const miss=studentsOf(s.c.groupe).map(e=>({e,m:foMissing(e,code,s.date)})).filter(x=>x.m.length);
  return miss.length?`<div class="notice bad" id="fo-att-pre"><p><b>Préalables manquants</b> pour cette séance :</p><ul>${miss.map(x=>`<li>${esc(x.e.nom)} : ${esc(x.m.join(', '))}</li>`).join('')}</ul></div>`:'';
}
/* ---------- Certificats ---------- */
function foCertsPage(){
  if(S.role==='student') return foMyCerts(foMe());
  const C=foCfg().certs, gid=foGroup(), els=studentsOf(gid), adm=isAdmin()&&S.conn==='shared';
  const tb=`<div class="toolbar">${foGroupSel('fo-g',gid)}<span class="grow"></span><span class="muted sm">Alerte ${esc(String(foCfg().alerte))} jours avant l’expiration</span></div>`;
  const rows=els.map(e=>`<tr${adm?` class="row-link" data-act="fo-certs" data-id="${esc(e.id)}"`:''}><th scope="row">${adm?`<button class="link" type="button" data-act="fo-certs" data-id="${esc(e.id)}">${esc(e.nom)}</button>`:esc(e.nom)}</th>${C.map(c=>{const s=foCertSt(foCertOf(e.id,c.id));return `<td><span class="chip ${s[0]}">${esc(s[1])}</span></td>`;}).join('')}</tr>`).join('');
  return tb+(els.length?`<div class="tbl-wrap"><table class="tbl" id="fo-certs-t"><thead><tr><th>Élève</th>${C.map(c=>`<th>${esc(c.nom)}${c.enpq?' <span class="chip info">ENPQ</span>':''}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`:emptyBox('Aucun élève','Choisissez une autre classe.'));
}
function foMyCerts(e){
  const C=foCfg().certs;
  return `<section class="panel" id="fo-mycerts"><h2>Mes certificats</h2><ul class="plist">${C.map(c=>{const it=foCertOf(e.id,c.id), s=foCertSt(it);return `<li><span>${esc(c.nom)}${it&&it.num?`<span class="muted sm"> · n° ${esc(it.num)}</span>`:''}${c.enpq?' <span class="chip info">ENPQ</span>':''}</span><span class="chip ${s[0]}">${esc(s[1])}</span></li>`;}).join('')}</ul><p class="help u-mt8">Apportez votre nouveau certificat à l’administration avant l’expiration.</p></section>`;
}
function foCertsDrawer(d){
  const e=byId(S.data.eleves,d.id);if(!e) return goneHTML('Élève');
  return dTop('Certificats',esc(e.nom),esc(gName(e.groupe)))+`<form class="dr-body" data-form="fo-certs" data-id="${esc(e.id)}" novalidate>${foCfg().certs.map(c=>{const it=foCertOf(e.id,c.id)||{};
    return `<fieldset class="fo-cf"><legend>${esc(c.nom)}${c.mois?` <small class="muted">· valide ${esc(String(c.mois))} mois</small>`:''}</legend><div class="grid3"><label class="field"><span>Obtenu le</span><input type="date" id="fc-o-${esc(c.id)}" value="${esc(it.obtenu||'')}"></label><label class="field"><span>Expire le</span><input type="date" id="fc-e-${esc(c.id)}" value="${esc(it.expire||'')}" title="Laissée vide, elle est calculée"></label><label class="field"><span>Numéro</span><input id="fc-n-${esc(c.id)}" maxlength="40" value="${esc(it.num||'')}" autocomplete="off"></label></div></fieldset>`;}).join('')}
    <p class="help">Sans date d’expiration, elle se calcule à partir de la date d’obtention et de la durée de validité.</p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="fc-save"${dis()}>Enregistrer</button></div></form>`;
}
async function foSaveCerts(f){
  const id=f.dataset.id, items=[];
  for(const c of foCfg().certs){
    const o=($('#fc-o-'+c.id)||{}).value||'', x=($('#fc-e-'+c.id)||{}).value||'', n=String(($('#fc-n-'+c.id)||{}).value||'').trim();
    if(!o&&!x&&!n) continue;
    items.push({type:c.id,obtenu:o,expire:x||(o&&c.mois?addMonths(o,c.mois):''),num:n});
  }
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('certificats').doc(id).set({items,maj:new Date().toISOString()}),'Certificats enregistrés');
  S.busy=false;if(ok&&S.dr&&S.dr.id===id)S.dr=null;render();
}
/* ---------- Dossier ENPQ ---------- */
function foEnpqPage(){
  if(S.role==='student') return foMyEnpq(foMe());
  const gid=foGroup(), els=studentsOf(gid), can=isAdmin()&&S.conn==='shared', sel=new Set(S.pg.fesel||[]), f=S.pg.fef||'';
  const L=els.map(e=>({e,P:foEnpq(e)})).filter(x=>!f||(f==='pret'?x.P.ok&&!x.P.envoye:f==='inc'?!x.P.ok:!!x.P.envoye));
  const tb=`<div class="toolbar">${foGroupSel('fo-g',gid)}<select id="fo-ef" aria-label="Afficher">${[['','Tous'],['pret','Prêts à inscrire'],['inc','Incomplets'],['env','Inscrits']].map(([k,l])=>`<option value="${k}"${f===k?' selected':''}>${l}</option>`).join('')}</select><span class="grow"></span>
    <button class="btn" type="button" id="fo-enpq-csv" data-act="fo-enpq-csv">${icon('down')}Exporter les prêts</button>${can&&opt('compta')?`<button class="btn" type="button" id="fo-enpq-fees" data-act="fo-enpq-fees"${sel.size?'':' disabled'}>${icon('coin')}Ajouter les frais${sel.size?' ('+sel.size+')':''}</button><button class="btn primary" type="button" id="fo-enpq-sent" data-act="fo-enpq-sent"${sel.size?'':' disabled'}>Marquer inscrits</button>`:''}</div>`;
  /* ce qui manque, en clair : « Premiers soins : expiré le 15 sept. », « Grilles pratiques requises : 4 sur 6 réussies »… */
  const miss=P=>P.items.filter(x=>!x.ok).map(x=>x.auto?`${x.l} : ${x.detail}`:x.l).join(' · ');
  const rows=L.map(({e,P})=>`<tr><td class="fo-ck">${can?`<input type="checkbox" data-act="fo-esel" data-id="${esc(e.id)}"${sel.has(e.id)?' checked':''} aria-label="Cocher ${esc(e.nom)}">`:''}</td><th scope="row"><button class="link" type="button" data-act="fo-enpq" data-id="${esc(e.id)}">${esc(e.nom)}</button></th>
    <td class="fo-miss-t">${P.ok?`<span class="muted">${pl(P.items.length,'condition remplie','conditions remplies')}</span>`:esc(miss(P))}</td><td>${P.envoye?`<span class="chip info">Inscrit le ${esc(shortDate(parse(P.envoye)))}</span>`:P.ok?'<span class="chip ok">Prêt</span>':`<span class="chip warn">${pl(P.miss,'manque','manques')}</span>`}</td></tr>`).join('');
  return tb+`<p class="help">Les conditions d’admission à l’examen de qualification de l’ENPQ : certificats, grilles pratiques requises, examens de l’école, frais à jour, pièces du dossier. Cliquez un nom pour la liste complète. Les frais d’examen se règlent dans Réglages.</p>`
    +(L.length?`<div class="tbl-wrap"><table class="tbl fo-enpq" id="fo-enpq-t"><thead><tr><th><span class="vh">Cocher</span></th><th>Élève</th><th>Ce qui manque</th><th>État</th></tr></thead><tbody>${rows}</tbody></table></div>`:emptyBox('Aucun élève','Aucun élève ne correspond.'));
}
function foMyEnpq(e){
  const P=foEnpq(e);
  return `<section class="panel" id="fo-myenpq"><h2>Mon dossier pour l’examen de l’ENPQ</h2><p>${P.envoye?`Votre inscription a été envoyée le ${esc(longDate(parse(P.envoye)))}.`:P.ok?'Votre dossier est complet : l’administration peut vous inscrire.':pl(P.miss,'élément manque encore','éléments manquent encore')+'.'}</p>
    <ul class="plist">${P.items.map(x=>`<li><span>${esc(x.l)}<span class="muted sm"> · ${esc(x.detail)}</span></span><span class="chip ${x.ok?'ok':'warn'}">${x.ok?'Fait':'À faire'}</span></li>`).join('')}</ul></section>`;
}
function foEnpqDrawer(d){
  const e=byId(S.data.eleves,d.id);if(!e) return goneHTML('Élève');
  const P=foEnpq(e), can=isAdmin()&&S.conn==='shared';
  return dTop('Dossier ENPQ',esc(e.nom),esc(gName(e.groupe)))+`<form class="dr-body" data-form="fo-enpq" data-id="${esc(e.id)}" novalidate>
    <h3 class="sb-h3">Conditions</h3><ul class="plist">${P.items.filter(x=>x.auto).map(x=>`<li><span>${esc(x.l)}<span class="muted sm"> · ${esc(x.detail)}</span></span><span class="chip ${x.ok?'ok':'warn'}">${x.ok?'Fait':'À faire'}</span></li>`).join('')}</ul>
    <h3 class="sb-h3">Pièces du dossier</h3>${P.items.filter(x=>!x.auto).map(x=>`<label class="ck"><input type="checkbox" name="pc" value="${esc(x.id)}"${x.ok?' checked':''}${can?'':' disabled'}> ${esc(x.l)}</label>`).join('')||'<p class="help">Aucune pièce demandée (Réglages).</p>'}
    <label class="field"><span>Inscription envoyée à l’ENPQ le</span><input type="date" id="fe-env" value="${esc(P.envoye)}"${can?'':' disabled'}></label>
    <label class="field"><span>Note</span><textarea id="fe-note" rows="2"${can?'':' disabled'}>${esc(P.note)}</textarea></label>
    ${can?`<div class="dr-foot"><button class="btn primary" type="submit" id="fe-save"${dis()}>Enregistrer</button></div>`:''}</form>`;
}
async function foSaveEnpq(f){
  const id=f.dataset.id, old=((S.data.enpq||{})[id]||{}).coches||{}, coches={};
  for(const i of f.querySelectorAll('input[name=pc]')) if(i.checked) coches[i.value]=old[i.value]||todayISO();
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('dossiers-enpq').doc(id).set({coches,envoye:($('#fe-env')||{}).value||'',note:String(($('#fe-note')||{}).value||'').trim(),maj:new Date().toISOString()}),'Dossier enregistré');
  S.busy=false;if(ok&&S.dr&&S.dr.id===id)S.dr=null;render();
}
function foEnpqCSV(){
  const L=S.data.eleves.filter(e=>foEnpq(e).ok).sort((a,b)=>collator.compare(gName(a.groupe),gName(b.groupe))||collator.compare(a.nom,b.nom));
  if(!L.length){toast('Aucun élève prêt à inscrire.','bad');return null;}
  const ps=foCfg().certs.find(c=>c.enpq)||null;
  return {name:'candidats-enpq.csv',text:csvText([['Nom','Classe','Numéro','Date de naissance','Courriel','Téléphone',ps?ps.nom+' : numéro':'',ps?ps.nom+' : expiration':'','Inscription envoyée']].concat(L.map(e=>{const it=ps?foCertOf(e.id,ps.id)||{}:{};return [e.nom,gName(e.groupe),e.numero==null?'':e.numero,e.naissance||'',e.courriel||'',e.telephone||'',it.num||'',it.expire||'',foEnpq(e).envoye];})))};
}
/* Les frais d’examen de l’ENPQ s’ajoutent au compte des élèves choisis (Compta) */
async function foEnpqFees(){
  const cp=opt('compta');if(!cp) return;
  const ids=(S.pg.fesel||[]).filter(id=>byId(S.data.eleves,id)), F=foCfg().frais.filter(x=>+x.montant>0);
  if(!ids.length||!F.length){toast(F.length?'Cochez des élèves.':'Aucun frais d’examen dans Réglages.','bad');return;}
  const fns=[];
  for(const id of ids) for(const x of F) fns.push(()=>cp.addEntry({date:todayISO(),type:'chg',poste:'frais',ht:+x.montant,ttc:+x.montant,eleve:id,libelle:x.nom,note:'ENPQ'}));
  S.pg.fesel=[];
  if(await runAll(fns,`Frais d’examen ajoutés au compte de ${pl(ids.length,'élève','élèves')}`)) logEv('formation',`a ajouté les frais d’examen de l’ENPQ à ${pl(ids.length,'élève','élèves')}`);
}
async function foEnpqSent(){
  const ids=(S.pg.fesel||[]).filter(id=>byId(S.data.eleves,id)), t=todayISO();if(!ids.length) return;
  const fns=ids.map(id=>()=>{const d=(S.data.enpq||{})[id]||{};return col('dossiers-enpq').doc(id).set({coches:d.coches||{},note:d.note||'',envoye:t,maj:new Date().toISOString()});});
  S.pg.fesel=[];
  if(await runAll(fns,`${pl(ids.length,'élève marqué inscrit','élèves marqués inscrits')} à l’ENPQ`)) logEv('formation',`a marqué ${pl(ids.length,'élève','élèves')} inscrits à l’examen de l’ENPQ`);
}
/* ---------- Relevé de formation : heures par module, évaluations pratiques, examens, certificats ---------- */
function foReleveData(e){
  const H=foHours(e), mods=comps().map(k=>({k,plan:(+k.heuresT||0)+(+k.heuresP||0)||+k.heures||0,fait:Math.round((H[+k.code]||0)*10)/10})).filter(x=>x.plan||x.fait);
  const ev=foEvOf(e.id), B=examBoard(x=>x.grp===e.groupe), ex=B.items.filter(x=>x.past&&!x.rep&&x.res[e.id]).sort((a,b)=>a.date.localeCompare(b.date));
  return {mods,ev,ex,certs:foCfg().certs.map(c=>({c,it:foCertOf(e.id,c.id)})),P:foEnpq(e)};
}
function foReleveBody(e,pr){
  const D=foReleveData(e), T=pr?'pr-t':'tbl', tot=D.mods.reduce((n,x)=>n+x.fait,0), plan=D.mods.reduce((n,x)=>n+x.plan,0);
  const h2=t=>pr?`<h2 class="pr-h2">${t}</h2>`:`<h3 class="sb-h3">${t}</h3>`;
  /* un compte élève ne lit ni les présences ni les résultats de la classe : ces deux parties sont sur le relevé remis par l’administration */
  const full=foFull();
  return `${full?h2('Heures de formation suivies')+`<table class="${T}"><thead><tr><th>Module</th><th class="num">Prévues</th><th class="num">Suivies</th></tr></thead><tbody>${D.mods.map(x=>`<tr><td>M${esc(x.k.code)} ${esc(x.k.nom)}</td><td class="num">${hrFmt(x.plan)} h</td><td class="num">${hrFmt(x.fait)} h</td></tr>`).join('')}<tr><th>Total</th><th class="num">${hrFmt(plan)} h</th><th class="num">${hrFmt(tot)} h</th></tr></tbody></table>`:'<p class="help">Les heures suivies et les résultats d’examens paraissent sur le relevé remis par l’administration ; vos résultats sont aussi dans « Examens ».</p>'}
    ${h2('Évaluations pratiques')}${D.ev.length?`<table class="${T}"><thead><tr><th>Date</th><th>Grille</th><th>Essai</th><th>Note</th><th>Résultat</th><th>Évaluateur</th><th>Signée par l’élève</th></tr></thead><tbody>${D.ev.map(x=>`<tr><td>${esc(foWhen(x))}</td><td>${esc(x.nom||'')}</td><td>${esc(String(x.essai||1))}</td><td>${esc(String(x.score))} %</td><td>${x.resultat==='reussi'?'Réussie':'Échec'}${x.motif?' ('+esc(x.motif.toLowerCase())+')':''}</td><td>${esc(x.evalNom||'')}</td><td>${x.sig&&x.sig.el?esc(shortDate(new Date(x.sig.el.le))):'—'}</td></tr>`).join('')}</tbody></table>`:'<p>Aucune évaluation pratique.</p>'}
    ${!full?'':h2('Examens')+(D.ex.length?`<table class="${T}"><thead><tr><th>Date</th><th>Module</th><th>Examen</th><th>Note</th><th>Résultat</th></tr></thead><tbody>${D.ex.map(x=>`<tr><td>${esc(shortDate(parse(x.date)))}</td><td>${esc(x.c?(x.c.code?x.c.code+' ':'')+x.c.titre:'')}</td><td>${esc((x.e&&x.e.titre)||'Examen')}</td><td>${x.pct[e.id]!=null?esc(noteTxt(x.pct[e.id])):''}</td><td>${esc(RES[x.res[e.id]][1])}</td></tr>`).join('')}</tbody></table>`:'<p>Aucun résultat d’examen.</p>')}
    ${h2('Certificats')}<table class="${T}"><tbody>${D.certs.map(({c,it})=>`<tr><td>${esc(c.nom)}</td><td>${esc(foCertSt(it)[1])}${it&&it.num?' · n° '+esc(it.num):''}</td></tr>`).join('')}</tbody></table>
    <p>${D.P.envoye?`Inscrit à l’examen de l’ENPQ le ${esc(longDate(parse(D.P.envoye)))}.`:D.P.ok?'Dossier complet pour l’examen de l’ENPQ.':`Dossier ENPQ : ${pl(D.P.miss,'élément manque','éléments manquent')}.`}</p>`;
}
function foRelevePage(){
  const me=S.role==='student', gid=me?(foMe()||{}).groupe:foGroup(), els=studentsOf(gid), e=me?foMe():(els.find(x=>x.id===S.pg.fre)||els[0]);
  if(!me) ensureTerm(yearStart());
  const tb=`<div class="toolbar">${me?'':foGroupSel('fo-g',gid)+`<select id="fo-re" aria-label="Élève">${els.map(x=>`<option value="${esc(x.id)}"${e&&x.id===e.id?' selected':''}>${esc(x.nom)}</option>`).join('')}</select>`}<span class="grow"></span>${e?`<button class="btn primary" type="button" id="fo-print" data-act="fo-print" data-id="${esc(e.id)}">${icon('print')}Imprimer le relevé</button>`:''}</div>`;
  if(!e) return tb+emptyBox('Aucun élève','Choisissez une classe qui a des élèves.');
  return tb+`<section class="panel fo-rel" id="fo-rel"><h2>Relevé de formation · ${esc(e.nom)}</h2><p class="help">${esc(gName(e.groupe))}${e.numero!=null&&e.numero!==''?' · n° '+esc(e.numero):''} · heures comptées depuis la rentrée, selon les présences.</p>${foReleveBody(e,false)}</section>`;
}
async function foPrint(id){
  const e=byId(S.data.eleves,id);if(!e) return;
  const body=`<section class="pr-page">${prHead('Relevé de formation',esc(e.nom)+(e.numero!=null&&e.numero!==''?' · n° '+esc(e.numero):'')+' · '+esc(gName(e.groupe)))}${foReleveBody(e,true)}
    <div class="pr-sign"><span>Remis le ${esc(longDate(new Date()))}</span><span>Signature : ______________________________</span></div>${prFoot()}</section>`;
  await printDoc('Relevé de formation · '+e.nom,body,false,'releve-formation-'+String(e.nom).toLowerCase().replace(/[^a-z0-9]+/gi,'-'));
}
/* ---------- Réglages ---------- */
function foReglPage(){
  const C=foCfg(), can=isAdmin()&&S.conn==='shared', ro=can?'':' disabled';
  return `<form data-form="fo-regl" novalidate><h2 class="vh">Réglages de la formation</h2><div class="ps-cards">
    <section class="panel ps-card"><h3>Certificats suivis</h3><label class="field"><span>Un par ligne : nom ; validité en mois ; ENPQ</span><textarea id="fr-certs" rows="6"${ro}>${esc(C.certs.map(c=>`${c.nom} ; ${c.mois||0}${c.enpq?' ; ENPQ':''}`).join('\n'))}</textarea></label><p class="help">« ENPQ » : exigé pour l’examen de qualification. Validité 0 : n’expire pas.</p>
      <label class="field"><span>Alerte avant l’expiration (jours)</span><input id="fr-alerte" type="number" min="1" max="365" value="${esc(String(C.alerte))}"${ro}></label></section>
    <section class="panel ps-card"><h3>Dossier ENPQ</h3><label class="field"><span>Pièces à recevoir, une par ligne</span><textarea id="fr-pieces" rows="4"${ro}>${esc(C.pieces.map(p=>p.nom).join('\n'))}</textarea></label>
      ${opt('compta')?`<label class="field"><span>Frais d’examen ajoutés au compte : libellé ; montant</span><textarea id="fr-frais" rows="3"${ro}>${esc(C.frais.map(x=>`${x.nom} ; ${moneyIn(x.montant)}`).join('\n'))}</textarea></label><p class="help">Par défaut, la grille tarifaire 2026 de l’ENPQ : 5 examens théoriques à 92,00 $ et l’examen pratique à 344,30 $. À vérifier chaque année.</p>`:''}</section>
    <section class="panel ps-card"><h3>Évaluations pratiques</h3><label class="ck"><input type="checkbox" id="fr-niv"${C.niveaux?' checked':''}${ro}> Noter aussi un niveau de maîtrise de 1 à 4</label><p class="help">1 débutant, 2 en progrès, 3 maîtrisé, 4 très bonne maîtrise. Le niveau s’affiche dans les carnets.</p></section>
  </div>${can?`<div class="ps-save"><button class="btn primary" type="submit" id="fr-save"${dis()}>Enregistrer</button></div>`:''}</form>`;
}
const foSlug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)||'x';
async function foSaveRegl(){
  const C=foCfg(), v=id=>String(($('#'+id)||{}).value||''), lines=id=>v(id).split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const certs=lines('fr-certs').map(l=>{const p=l.split(';').map(x=>x.trim()), nom=p[0], old=C.certs.find(c=>c.nom.toLowerCase()===nom.toLowerCase());return {id:old?old.id:foSlug(nom),nom,mois:Math.max(0,Math.round(+(p[1]||0)||0)),enpq:/enpq/i.test(p[2]||'')};}).filter(c=>c.nom);
  const pieces=lines('fr-pieces').map(nom=>{const old=C.pieces.find(p=>p.nom.toLowerCase()===nom.toLowerCase());return {id:old?old.id:foSlug(nom),nom};});
  const frais=$('#fr-frais')?[]:C.frais;if($('#fr-frais')) for(const l of lines('fr-frais')){const p=l.split(';').map(x=>x.trim()), m=money(p[1]||'');if(!p[0]||m==null){toast('Frais : écrivez « libellé ; montant », par exemple « Examen pratique ; 344,30 ».','bad');return;}frais.push({nom:p[0],montant:m});}
  const c=configDoc();c.formation=Object.assign({},c.formation||{},{certs,pieces,frais,alerte:Math.max(1,Math.round(+v('fr-alerte')||30)),niveaux:!!($('#fr-niv')||{}).checked});
  await saveConfig(c,'Réglages de la formation enregistrés');
}

/* Le tiroir de la formation (et de la banque de questions) */
function foDrawer(){
  const d=S.dr, P={grille:foGrilleDrawer,sheet:foSheetDrawer,grp:foGrpDrawer,view:foViewDrawer,pre:foPreDrawer,certs:foCertsDrawer,enpq:foEnpqDrawer,qrin:qrDrawer,afauto:afAutoDrawer,serv:foServDrawer}[d.mode];
  return P?P(d):typeof qbDrawer==='function'?qbDrawer(d):goneHTML();
}
/* ---------- Événements ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!/^fo-/.test(b.dataset.act))return;
  const a=b.dataset.act, d=S.dr, pg=S.pg;
  switch(a){
    case 'fo-grille':openDrawer({kind:'fo',mode:'grille',id:b.dataset.id||''});break;
    case 'fo-ask':if(d){d.ask=true;renderDrawer();}break;
    case 'fo-ask-no':if(d){d.ask=false;renderDrawer();}break;
    case 'fo-g-del-yes':{if(!d||S.busy)break;const g=byId(S.data.grilles,d.id);S.busy=true;renderDrawer();const ok=await write(()=>col('grilles').doc(d.id).delete(),'Grille supprimée');S.busy=false;if(ok){if(g)logEv('formation','a supprimé la grille « '+g.nom+' »');S.dr=null;}render();break;}
    case 'fo-sheet':openDrawer({kind:'fo',mode:'sheet',el:b.dataset.el,gr:b.dataset.gr,date:todayISO()});break;
    case 'fo-cell':{const st=foState(b.dataset.el,byId(S.data.grilles,b.dataset.gr)||{id:b.dataset.gr});if(st.last)openDrawer({kind:'fo',mode:'view',id:st.last.id});else if(S.conn==='shared')openDrawer({kind:'fo',mode:'sheet',el:b.dataset.el,gr:b.dataset.gr,date:todayISO()});break;}
    case 'fo-view':openDrawer({kind:'fo',mode:'view',id:b.dataset.id});break;
    case 'fo-run':if(d&&d.mode==='sheet'){if(d.run){d.acc=foSec(d);d.run=false;}else{d.t0=Date.now();d.run=true;if(!foTimer)foTimer=setInterval(foTick,500);}renderDrawer();}break;
    case 'fo-zero':if(d){d.acc=0;d.run=false;renderDrawer();}break;
    case 'fo-allpts':if(d&&d.coches){foSheetGrab(d);d.coches=d.coches.map(()=>true);d.touched=true;renderDrawer();}break;
    case 'fo-sel':{const s=new Set(pg.fsel||[]);if(b.checked)s.add(b.dataset.id);else s.delete(b.dataset.id);pg.fsel=[...s];render();break;}
    case 'fo-grp':{const G=foG(), gr=G.find(g=>g.id===pg.fgr)||G[0];if(gr&&(pg.fsel||[]).length)openDrawer({kind:'fo',mode:'grp',gr:gr.id,ids:pg.fsel.slice()});break;}
    case 'fo-sign':{if(S.busy)break;const x=foEvs().find(v=>v.id===b.dataset.id), el=x&&(byId(S.data.eleves,x.eleve)||foMe());if(!x)break;S.busy=true;renderDrawer();
      await write(()=>col('evaluations').doc(x.id).update({sig:{el:{nom:(el&&el.nom)||whoAmI(),le:new Date().toISOString(),sur:'compte de l’élève'}}}),'Évaluation signée');S.busy=false;render();break;}
    case 'fo-ev-del-yes':{if(S.busy)break;S.busy=true;renderDrawer();const ok=await write(()=>col('evaluations').doc(b.dataset.id).delete(),'Évaluation supprimée');S.busy=false;if(ok)S.dr=null;render();break;}
    case 'fo-pre':openDrawer({kind:'fo',mode:'pre',code:b.dataset.v});break;
    case 'fo-certs':openDrawer({kind:'fo',mode:'certs',id:b.dataset.id});break;
    case 'fo-enpq':openDrawer({kind:'fo',mode:'enpq',id:b.dataset.id});break;
    case 'fo-esel':{const s=new Set(pg.fesel||[]);if(b.checked)s.add(b.dataset.id);else s.delete(b.dataset.id);pg.fesel=[...s];render();break;}
    case 'fo-enpq-csv':{const r=foEnpqCSV();if(r)await saveFile(r.name,r.text);break;}
    case 'fo-enpq-fees':await foEnpqFees();break;
    case 'fo-enpq-sent':await foEnpqSent();break;
    case 'fo-print':await foPrint(b.dataset.id);break;
  }
});
document.addEventListener('submit',async e=>{
  const f=e.target, k=f.dataset.form;if(!/^fo-/.test(k||''))return;
  e.preventDefault();if(S.busy) return;
  if(k==='fo-grille') await foSaveGrille();
  else if(k==='fo-sheet') await foSaveSheet();
  else if(k==='fo-grp') await foSaveGrp();
  else if(k==='fo-pre') await foSavePre(f);
  else if(k==='fo-certs') await foSaveCerts(f);
  else if(k==='fo-enpq') await foSaveEnpq(f);
  else if(k==='fo-regl') await foSaveRegl();
});
document.addEventListener('change',e=>{
  const t=e.target, d=S.dr;
  if(t.dataset&&t.dataset.foPt!=null&&d&&d.mode==='sheet'){d.coches[+t.dataset.foPt]=t.checked;d.touched=true;foSheetGrab(d);renderDrawer();return;}
  if(t.dataset&&t.dataset.fo==='ens'&&d){d.ens=t.value;d.err='';renderDrawer();return;}
  if(t.id==='fo-sig-ev'&&d){d.sigEv=t.checked;return;}
  if(t.id==='fo-sig-el'&&d){d.sigEl=t.checked;return;}
  if(t.id==='fo-niv'&&d){d.niv=t.value;return;}
  const m={'fo-g':'fg','fo-gr':'fgr','fo-ef':'fef','fo-re':'fre'}[t.id];
  if(m){S.pg[m]=t.value;if(m==='fg'){S.pg.fsel=[];S.pg.fesel=[];S.pg.fre='';}render();}
});

/* ---------- Données : tout pour le personnel ; ses propres documents pour un compte élève ---------- */
/* Les listes complètes restent de côté (FO_ALL) : elles reviennent dès qu’on quitte l’aperçu d’un élève, ou dès que le rôle du
   compte est connu (au tout premier chargement, il vaut « élève » un instant) */
const FO_ALL={};
function foSubscribe(){
  /* corr : les tentatives remises et les clés des questions arrivent → le personnel corrige ce qui attend (14-questions.js) */
  const corr=()=>{if(typeof qbVeiller==='function')qbVeiller();};
  const L=(c,k,own,apres)=>{try{col(c).onSnapshot(q=>{const v=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));if(own){FO_ALL[k]=v;if(!foFull())return;}LIVE()[k]=v;schedule();if(apres)apres();},()=>{});}catch(e){}};
  const M=(c,k,apres)=>{try{col(c).onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=d.data();FO_ALL[k]=m;if(!foFull())return;LIVE()[k]=m;schedule();if(apres)apres();},()=>{});}catch(e){}};
  L('grilles','grilles');L('questions','questions');L('ex-blancs','blancs');
  /* tout lire : le personnel (un compte élève ne demande que ses propres documents, dans foMine) ; dans la démo, rien n’est protégé.
     questions-cles : les réponses des questions, pour le personnel seulement (l’élève n’a que celles d’entraînement, dans foMine) */
  if(S.canAdmin!==false||S.canWrite!==false||window.__DEMO_LOCAL){L('evaluations','evals',1);L('ex-tentatives','tentatives',1,corr);M('certificats','certs');M('dossiers-enpq','enpq');M('questions-cles','cles',corr);}
  if(S.canAdmin!==false) L('rapports-service','rapports');
}
let foUnsub=[];
function foMine(){
  if(!DB||S.archive) return;
  const who=foFull()?'':S.student||'';
  if(S._foFor===who) return;
  foUnsub.forEach(u=>{try{u();}catch(e){}});foUnsub=[];S._foFor=who;
  if(!who){Object.assign(S.data,FO_ALL);if(typeof qbVeiller==='function')qbVeiller();return;}
  Object.assign(S.data,{evals:[],tentatives:[],certs:{},enpq:{},cles:{}});
  const sub=(q,key)=>{try{foUnsub.push(q.onSnapshot(x=>{if(S._foFor!==who||foFull())return;S.data[key]=x.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{}));}catch(e){}};
  const one=(c,key)=>{try{foUnsub.push(DB.doc(c+'/'+who).onSnapshot(s=>{if(S._foFor!==who||foFull())return;S.data[key]=s.exists?{[who]:s.data()}:{};schedule();},()=>{}));}catch(e){}};
  sub(col('evaluations').where('eleve','==',who),'evals');sub(col('ex-tentatives').where('eleve','==',who),'tentatives');
  one('certificats','certs');one('dossiers-enpq','enpq');
  /* les clés des questions d’entraînement seulement (« S’entraîner ») : celles des examens blancs restent au personnel */
  try{foUnsub.push(col('questions-cles').where('entr','==',true).onSnapshot(x=>{if(S._foFor!==who||foFull())return;const m={};for(const d of x.docs)m[d.id]=d.data();S.data.cles=m;schedule();},()=>{}));}catch(e){}
}
/* La cloche : préalables et certificats (administration), séances de l’enseignant, examens blancs et signatures (élève) */
function foNotifs(){
  const out=[], day=todayISO();
  if(!nfOn('formation')) return out;
  if(S.role==='admin'){
    const bl=foBlocked(FO_PRE_J), n=new Set(bl.flatMap(b=>b.miss.map(x=>x.e.id))).size;
    if(n) out.push({id:`fo:pre:${n}:${day}`,t:day+'T07:00',tone:'bad',title:'Formation',text:`${n>1?n+' élèves n’ont pas':'1 élève n’a pas'} les préalables d’une séance des ${FO_PRE_J} prochains jours.`,go:{k:'fo',tab:'prereq'}});
    let ex=0,so=0;for(const e of S.data.eleves) for(const c of foCfg().certs){const it=foCertOf(e.id,c.id);if(!it)continue;const s=foCertSt(it)[0];if(s==='bad')ex++;else if(s==='warn')so++;}
    if(ex||so) out.push({id:`fo:cert:${ex}:${so}:${day}`,t:day+'T07:00',tone:ex?'bad':'warn',title:'Certificats',text:[ex?pl(ex,'certificat expiré','certificats expirés'):'',so?pl(so,'certificat à renouveler bientôt','certificats à renouveler bientôt'):''].filter(Boolean).join(' · ')+'.',go:{k:'fo',tab:'certs'}});
  }else if(S.role==='teacher'&&S.teacher){
    const bl=foBlocked(FO_PRE_J).filter(b=>(b.s.tch||[]).includes(S.teacher));
    for(const b of bl) out.push({id:`fo:pre:${b.s.key}:${b.miss.length}`,t:day+'T07:00',tone:'warn',title:'Préalables manquants',text:`${pl(b.miss.length,'élève','élèves')} · M${b.code} ${b.s.c.titre}, ${dayLabel(parse(b.s.date)).toLowerCase()} (${gName(b.s.grp)}).`,go:{k:'sess',key:b.s.key,date:b.s.date}});
  }else if(S.role==='student'){
    const e=foMe();if(!e) return out;
    for(const x of qbOpenFor(e)) if(!qbDone(x,e.id)) out.push({id:'qb:'+x.id,t:(x.du||day)+'T07:00',tone:'info',title:'Examen blanc',text:`${x.nom} est ouvert${x.au?' jusqu’au '+shortDate(parse(x.au)):''}.`,go:{k:'fo',tab:'blancs'}});
    const u=foEvOf(e.id).filter(x=>!(x.sig&&x.sig.el));
    if(u.length) out.push({id:'fo:sig:'+u.map(x=>x.id).join(','),t:u[u.length-1].le||day,tone:'warn',title:'Évaluation à signer',text:`${u.map(x=>x.nom).slice(0,3).join(', ')}.`,go:{k:'fo',tab:'carnet'}});
    for(const c of foCfg().certs){const it=foCertOf(e.id,c.id), s=foCertSt(it);if(it&&(s[0]==='bad'||s[0]==='warn')) out.push({id:`fo:mc:${c.id}:${it.expire}`,t:day+'T07:00',tone:s[0],title:'Certificat',text:`${c.nom} : ${s[1].toLowerCase()}.`,go:{k:'fo',tab:'certs'}});}
  }
  return out;
}
/* ---------- Présence par code QR ----------
   Dans la feuille de présences, l’enseignant affiche un code pour la séance. L’élève le scanne avec l’appareil photo de son
   téléphone (le lien ouvre le site) ou tape le code dans « Présence » ; il s’inscrit dans presences-qr/<code>__<élève>
   { code, eleve, nom, le }. L’enseignant voit qui a scanné et les marque présents d’un clic, puis enregistre comme d’habitude.
   Un code vaut 20 minutes ; il n’est gardé que dans la page de l’enseignant. */
const QR_MIN=20;
const qrCodes={};
let qrUnsub=null;
const qrSent=new Set();
const qrNew=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=A[Math.floor(Math.random()*A.length)];return s;};
const qrLive=q=>!!q&&Date.now()-q.t<QR_MIN*60000;
const qrUrl=code=>location.href.split('#')[0]+'#pres='+code;
function qrAttHTML(s){
  const d=S.dr;if(!d||S.role==='student'||S.conn!=='shared'||S.archive) return '';
  const q=qrCodes[d.key];
  if(!qrLive(q)) return `<div class="row qr-row"><button class="btn sm" type="button" id="qr-open" data-act="qr-open">${icon('eye')}Présence par code QR</button><span class="muted sm">Les élèves scannent le code avec leur téléphone.</span></div>`;
  const els=studentsOf(s.c.groupe), ids=new Set(els.map(e=>e.id)), got=(S.data.qrScans||[]).filter(x=>x.code===q.code&&ids.has(x.eleve)), todo=got.filter(x=>d.draft.statuts[x.eleve]!=='P');
  const end=new Date(q.t+QR_MIN*60000);
  return `<div class="qr-box" id="qr-box"><div class="qr-img" id="qr-img">${q.svg||'<span class="muted sm">Préparation du code…</span>'}</div><div class="qr-t">
    <p>Scannez ce code, ou tapez <b class="qr-code" id="qr-code">${esc(q.code)}</b> dans « Présence » de l’espace élève.</p><p class="muted sm">Valide jusqu’à ${fmtT(end.getHours()*60+end.getMinutes())}.</p>
    <p id="qr-n"><b>${got.length}</b> sur ${els.length} ${got.length>1?'ont scanné':'a scanné'}${got.length?' : '+esc(got.map(x=>(byId(S.data.eleves,x.eleve)||x).nom).join(', ')):''}.</p>
    <div class="row">${todo.length?`<button class="btn sm primary" type="button" id="qr-mark" data-act="qr-mark">Marquer présents (${todo.length})</button>`:''}<button class="btn sm ghost" type="button" data-act="qr-close">Retirer le code</button></div></div></div>`;
}
async function qrOpen(){
  const d=S.dr;if(!d||d.kind!=='att') return;
  const q={code:qrNew(),t:Date.now(),svg:''};qrCodes[d.key]=q;
  if(qrUnsub){try{qrUnsub();}catch(e){}}
  try{qrUnsub=col('presences-qr').where('code','==',q.code).onSnapshot(x=>{S.data.qrScans=x.docs.map(y=>Object.assign({},y.data(),{id:y.id}));if(S.dr&&S.dr.kind==='att')renderDrawer();},()=>{});}catch(e){}
  renderDrawer();
  let lib=null;try{if(typeof qrcode!=='function')await loadScript(QR_GEN);lib=window.qrcode;}catch(e){lib=null;}
  if(lib){try{const g=lib(0,'M');g.addData(qrUrl(q.code));g.make();q.svg=g.createSvgTag({cellSize:4,margin:0,scalable:true});}catch(e){}}
  if(!q.svg) q.svg='<span class="muted sm">Code QR indisponible (connexion) : donnez le code aux élèves.</span>';
  if(S.dr&&S.dr.kind==='att') renderDrawer();
}
/* L’élève : le bouton « Présence » à côté de la cloche, et le lien du code QR */
function qrBtnHTML(){
  if(S.role!=='student'||S.conn!=='shared'||S.archive||!allLoaded()) return '';
  return `<button type="button" class="bell" id="qr-in" data-act="qr-in" aria-label="Présence" title="Je suis présent : scanner ou taper le code de la séance">${icon('calok')}</button>`;
}
function qrDrawer(d){
  return dTop('Présence','Je suis présent','Le code est affiché par votre enseignant.')+`<form class="dr-body" data-form="qr-in" novalidate>
    <label class="field"><span>Code de la séance</span><input id="qr-c" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex. K7Q2MD" value="${esc(d.code||'')}" class="qr-input"></label>
    <p class="help">Avec l’appareil photo du téléphone, vous pouvez aussi scanner directement le code QR.</p>${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="qr-send"${dis()}>Signaler ma présence</button></div></form>`;
}
async function qrSend(code){
  const c=String(code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(c.length!==6){if(S.dr&&S.dr.mode==='qrin'){S.dr.err='Le code a 6 caractères.';renderDrawer();}else toast('Code de présence invalide.','bad');return false;}
  const e=byId(S.data.eleves,S.student)||((myAcct()||{}).fiche)||null;
  if(S.role!=='student'||!S.student){toast('Ouvrez ce code avec un compte élève.','bad');return false;}
  S.busy=true;if(S.dr)renderDrawer();
  /* l’élève ne lit pas presences-qr : un deuxième envoi du même code serait une modification, que les règles refusent.
     Déjà envoyé (sur cet appareil, ou refusé parce que le document existe) : c’est un succès. */
  const k=c+'__'+S.student;let dup=qrSent.has(k);
  const ok=dup||await write(async()=>{try{await col('presences-qr').doc(k).set({code:c,eleve:S.student,nom:(e&&e.nom)||whoAmI(),le:new Date().toISOString()});}catch(x){if(x&&x.code==='invalid_argument'){dup=true;return;}throw x;}},'');
  if(ok){qrSent.add(k);toast(dup?'Présence déjà signalée pour ce code : votre enseignant la confirme.':'Présence signalée : votre enseignant la confirme.');}
  S.busy=false;if(ok&&S.dr&&S.dr.mode==='qrin')S.dr=null;render();return ok;
}
function qrHash(){
  const m=/#pres=([A-Za-z0-9]{6})/.exec(location.hash);if(!m) return;
  try{history.replaceState(null,'',location.href.split('#')[0]);}catch(e){}
  qrSend(m[1]);
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!/^qr-/.test(b.dataset.act))return;
  const d=S.dr;
  switch(b.dataset.act){
    case 'qr-open':await qrOpen();break;
    case 'qr-close':if(d){delete qrCodes[d.key];if(qrUnsub){try{qrUnsub();}catch(x){}qrUnsub=null;}renderDrawer();}break;
    case 'qr-mark':{if(!d||d.kind!=='att')break;const q=qrCodes[d.key];if(!q)break;for(const x of S.data.qrScans||[]) if(x.code===q.code&&studentsOf(findSess(d.date,d.key).c.groupe).some(el=>el.id===x.eleve)) d.draft.statuts[x.eleve]='P';d.dirty=true;renderDrawer();break;}
    case 'qr-in':openDrawer({kind:'fo',mode:'qrin',code:''});{const i=$('#qr-c');if(i)i.focus();}break;
  }
});
document.addEventListener('submit',async e=>{
  if(e.target.dataset.form!=='qr-in') return;
  e.preventDefault();if(S.busy) return;
  await qrSend(($('#qr-c')||{}).value);
});
/* ---------- Banque de questions et examens blancs ----------
   questions/<id> : une question à choix multiples { module, texte, choix [texte…], entr, maj, par } (sans la réponse)
   questions-cles/<id> : sa clé { bonne (index), expl, entr } : le personnel les lit toutes ; un élève, seulement celles
     des questions d’entraînement (entr), pour « S’entraîner » (voir firestore.rules)
   ex-blancs/<id> : un examen blanc { nom, modules [codes], nb, duree (min), classes [ids], du, au, seuil, maj, par }
   ex-tentatives/<id> : une tentative d’un élève { exam, nom, eleve, groupe, debut, debutMs, fin, q [ids], r [index|null], duree,
     auto, score, total, pct, corr { b [bonnes], x [explications] } }
   Un examen blanc tire au hasard des questions qui ne sont PAS d’entraînement : l’élève n’en connaît pas les réponses.
   L’élève remet ses réponses (r, fin) ; il n’écrit jamais sa note. Le personnel la calcule (qbCorriger : dès qu’une page
   du personnel est ouverte) et inscrit dans la tentative la note et la correction (corr), que l’élève lit ensuite.
   Firebase vérifie le temps : plus de réponses après la durée de l’examen (deux minutes de grâce). */
const qbCles=()=>S.data.cles||{};
/* la question avec sa clé, quand on la connaît (une question de l’ancien format porte encore bonne et expl : voir qbMigrer) */
const qbFull=q=>Object.assign({},q,qbCles()[q.id]||{});
const qbAllQ=()=>(S.data.questions||[]).map(qbFull);
const qbQ=()=>qbAllQ().sort((a,b)=>(+a.module||99)-(+b.module||99)||collator.compare(a.texte||'',b.texte||''));
const qbTen=()=>S.data.tentatives||[];
const LET='ABCDEF';
/* corrigée : la note est inscrite (une tentative remise attend sinon le personnel) */
const qbNotee=t=>!!t.fin&&t.pct!=null;
/* Réussite de chaque question, d’après les tentatives remises */
let _qbS=null;
function qbStats(){
  if(_qbS&&_qbS.t===S.data.tentatives&&_qbS.q===S.data.questions&&_qbS.k===S.data.cles) return _qbS.v;
  const Q=new Map(qbAllQ().map(q=>[q.id,q])), v={};
  for(const t of qbTen()){if(!t.fin) continue;(t.q||[]).forEach((id,i)=>{const q=Q.get(id);if(!q||q.bonne==null)return;const o=v[id]||(v[id]={n:0,ok:0});if(t.r&&t.r[i]!=null){o.n++;if(+t.r[i]===+q.bonne)o.ok++;}});}
  _qbS={t:S.data.tentatives,q:S.data.questions,k:S.data.cles,v};return v;
}
/* ---------- la note, calculée par le personnel ----------
   Comptent seulement les questions de l’examen (ses modules, pas d’entraînement), une fois chacune : une tentative
   trafiquée (questions choisies par l’élève) n’y gagne rien. */
const qbCorrecteur=()=>S.conn==='shared'&&!S.archive&&!S.offline&&(S.canAdmin===true||S.canWrite===true)&&foFull()&&S.data.cles!=null;
function qbNote(t){
  const x=byId(S.data.blancs||[],t.exam)||{}, mods=(x.modules||[]).map(Number), Q=new Map(qbAllQ().map(q=>[q.id,q])), vu=new Set(), corr={b:[],x:[]};
  let score=0,total=0;
  (t.q||[]).forEach((id,i)=>{const q=Q.get(id), k=q&&q.bonne!=null?q:null;corr.b.push(k?+k.bonne:null);corr.x.push(k?String(k.expl||''):'');
    if(!k) return;total++;
    const valide=!k.entr&&(!mods.length||mods.includes(+k.module))&&!vu.has(id);vu.add(id);
    if(valide&&t.r&&t.r[i]!=null&&+t.r[i]===+k.bonne) score++;});
  total=total||1;
  return {score,total,pct:Math.round(score/total*100),corr};
}
/* fin d’une tentative : remise par l’élève, ou la durée de l’examen passée (deux minutes de grâce, comme dans les règles) */
const qbDebut=t=>+t.debutMs||Date.parse(t.debut)||0;
const qbExpiree=t=>!t.fin&&qbDebut(t)>0&&Date.now()>qbDebut(t)+((+t.duree||45)+2)*60000;
const _qbEnCours=new Set();
function qbCorriger(){
  if(!qbCorrecteur()) return;
  qbMigrer();
  for(const t of qbTen()){
    if(_qbEnCours.has(t.id)||t.pct!=null||!(t.fin||qbExpiree(t))) continue;
    /* une clé manque (pas encore arrivée) : on attend, plutôt que de compter faux */
    if((t.q||[]).some(id=>{const q=byId(S.data.questions||[],id);return q&&qbFull(q).bonne==null;})) continue;
    const n=qbNote(t), doc={score:n.score,total:n.total,pct:n.pct,corr:n.corr};
    if(!t.fin){doc.fin=new Date(qbDebut(t)+(+t.duree||45)*60000).toISOString();doc.auto=true;}
    _qbEnCours.add(t.id);
    col('ex-tentatives').doc(t.id).update(doc).catch(()=>{}).then(()=>setTimeout(()=>_qbEnCours.delete(t.id),5000));
  }
}
let _qbTimer=null;
function qbVeiller(){if(!_qbTimer) _qbTimer=setInterval(qbCorriger,60000);setTimeout(qbCorriger,0);}
/* Ancien format : la réponse était dans la question, lisible par les élèves. L’administration la déplace dans questions-cles
   (la clé d’abord, puis la question sans sa réponse), une fois. */
let _qbMig=false;
function qbMigrer(){
  if(_qbMig||!isAdmin()) return;
  const old=(S.data.questions||[]).filter(q=>'bonne' in q||'expl' in q);if(!old.length) return;
  _qbMig=true;
  (async()=>{for(const q of old){const {id,bonne,expl,...reste}=q;
    try{await col('questions-cles').doc(id).set(Object.assign({bonne:+bonne||0,expl:String(expl||''),entr:!!q.entr},q.exemple?{exemple:true}:{}));
      await col('questions').doc(id).set(Object.assign(reste,{entr:!!q.entr}));}catch(e){_qbMig=false;return;}}})();
}
const qbPct=o=>o&&o.n?Math.round(o.ok/o.n*100):null;
function qbQuestPage(){
  const Q=qbQ(), can=S.conn==='shared'&&S.role!=='student', m=S.pg.qm||'', q=String(S.pg.qq||'').trim().toLowerCase(), st=qbStats();
  const L=Q.filter(x=>(!m||String(x.module)===m)&&(!q||[x.texte,...(x.choix||[]),x.expl].some(y=>String(y||'').toLowerCase().includes(q))));
  const tb=`<div class="toolbar"><select id="qb-m" aria-label="Module"><option value="">Tous les modules</option>${comps().map(k=>{const n=Q.filter(x=>+x.module===+k.code).length;return n?`<option value="${esc(k.code)}"${m===String(k.code)?' selected':''}>M${esc(k.code)} · ${esc(k.nom)} (${n})</option>`:'';}).join('')}</select>
    <input class="search" id="qb-q" type="search" placeholder="Chercher une question" aria-label="Chercher une question" autocomplete="off" value="${esc(S.pg.qq||'')}"><span class="grow"></span>
    ${can?`<button class="btn" type="button" id="qb-imp" data-act="qb-imp">${icon('up')}Importer</button><button class="btn primary" type="button" id="qb-new" data-act="qb-q">${icon('plus')}Ajouter une question</button>`:''}</div>`;
  if(!Q.length) return tb+emptyBox('Aucune question','Ajoutez des questions à choix multiples par module. Les questions d’entraînement servent à « S’entraîner » (les élèves en voient la réponse) ; les autres, aux examens blancs (la réponse reste cachée).');
  const hard=Q.map(x=>({x,p:qbPct(st[x.id]),n:(st[x.id]||{}).n||0})).filter(o=>o.n>=3&&o.p<60).sort((a,b)=>a.p-b.p).slice(0,5);
  const rows=L.map(x=>{const p=qbPct(st[x.id]), n=(st[x.id]||{}).n||0;
    return xRow('xm-qb',`data-act="qb-q" data-id="${esc(x.id)}"`,`<div class="xm-t"><b>${esc(x.texte)}</b><small>${esc(x.module?'M'+x.module:'Sans module')} · ${pl((x.choix||[]).length,'choix','choix')}</small></div>
      <span class="xm-m">${esc(LET[+x.bonne]||'')} · ${esc((x.choix||[])[+x.bonne]||'')}</span><span class="xm-m">${p==null?'—':`${p} % sur ${n}`}</span><div class="xm-end">${x.entr?'<span class="chip info">Entraînement</span>':''}${p!=null&&n>=3&&p<60?'<span class="chip bad">Souvent ratée</span>':''}</div>`,x.texte);}).join('');
  return tb+(hard.length?`<section class="panel" id="qb-hard"><h2>Les plus ratées</h2><ul class="plist">${hard.map(o=>`<li><span><button class="link" type="button" data-act="qb-q" data-id="${esc(o.x.id)}">${esc(o.x.texte)}</button><span class="muted sm"> · M${esc(o.x.module||'')}</span></span><span class="chip bad">${o.p} % de bonnes réponses</span></li>`).join('')}</ul><p class="help u-mt6">À revoir en classe, ou à reformuler si la question prête à confusion.</p></section>`:'')
    +(L.length?xList('xm-qb',[['Question'],['Bonne réponse'],['Réussite'],['','r',1]],rows):'<section class="panel"><p class="help">Aucune question ne correspond.</p></section>')
    +`<p class="help u-mt8">${L.length===Q.length?pl(Q.length,'question','questions'):`${L.length} sur ${Q.length}`}.</p>`;
}
const qbModSel=(id,cur,any)=>`<select id="${id}">${any?`<option value="">${any}</option>`:''}${comps().map(k=>`<option value="${esc(k.code)}"${String(cur)===String(k.code)?' selected':''}>M${esc(k.code)} · ${esc(k.nom)}</option>`).join('')}</select>`;
function qbQDrawer(d){
  const x0=d.id?byId(S.data.questions||[],d.id):null, x=x0&&qbFull(x0), can=S.conn==='shared'&&S.role!=='student';
  if(d.id&&!x) return goneHTML('Question');
  const v=x||{module:S.pg.qm||(comps()[0]||{}).code||'',choix:['','','',''],bonne:0}, ch=(v.choix||[]).concat(['','','','']).slice(0,Math.max(4,(v.choix||[]).length));
  const st=x&&qbStats()[x.id], pc=st&&st.n?Math.round(st.ok*100/st.n):null;
  const sub=pc==null?(x?'Pas encore posée dans un examen blanc':''):`<span class="chip ${pc>=70?'ok':pc>=50?'warn':'bad'}">${pc} % de bonnes réponses</span> <span class="muted">sur ${pl(st.n,'réponse','réponses')}</span>`;
  return dTop(x?'Modifier la question':'Nouvelle question','Question à choix multiples',sub)+`<form class="dr-body" data-form="qb-q" novalidate>
    <label class="field"><span>Module</span>${qbModSel('qq-mod',v.module)}</label>
    <label class="field"><span>Question</span><textarea id="qq-texte" rows="3" maxlength="400">${esc(v.texte||'')}</textarea></label>
    <fieldset class="qb-ch"><legend>Choix de réponse · cochez la bonne</legend>${ch.map((c,i)=>`<label class="qb-c"><input type="radio" name="qq-bonne" value="${i}"${+v.bonne===i?' checked':''} aria-label="Bonne réponse : ${LET[i]}"><b>${LET[i]}</b><input id="qq-c${i}" maxlength="200" value="${esc(c)}" autocomplete="off" aria-label="Texte du choix ${LET[i]}" placeholder="Choix ${LET[i]}${i>1?' (facultatif)':''}"><span class="qb-good">Bonne réponse</span></label>`).join('')}</fieldset>
    <label class="field qb-expl"><span>Explication <small>montrée à l’élève après l’examen</small></span><textarea id="qq-expl" rows="2" maxlength="400" placeholder="Pourquoi c’est la bonne réponse">${esc(v.expl||'')}</textarea></label>
    <label class="ck"><input type="checkbox" id="qq-entr"${v.entr?' checked':''}> <span>Question d’entraînement <small class="muted">· pour « S’entraîner » : les élèves en voient la réponse, et les examens blancs ne la posent pas</small></span></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    ${can?`<div class="dr-foot"><button class="btn primary" type="submit" id="qq-save"${dis()}>Enregistrer</button>${x?(d.ask?`<button class="btn danger" type="button" id="qq-del-yes" data-act="qb-del-yes">Supprimer la question</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-act="fo-ask">Supprimer</button>'):''}</div>`:''}</form>`;
}
async function qbSaveQ(){
  const d=S.dr, v=id=>String(($('#'+id)||{}).value||'').trim();
  const choix=[0,1,2,3,4,5].map(i=>v('qq-c'+i)), bi=+((document.querySelector('input[name=qq-bonne]:checked')||{}).value||0);
  const keep=choix.map((c,i)=>({c,i})).filter(o=>o.c), bonne=keep.findIndex(o=>o.i===bi);
  if(!v('qq-texte')){d.err='Écrivez la question.';renderDrawer();return;}
  if(keep.length<2){d.err='Inscrivez au moins deux choix de réponse.';renderDrawer();return;}
  if(bonne<0){d.err='La bonne réponse cochée est vide.';renderDrawer();return;}
  const old=d.id?byId(S.data.questions,d.id):null, ex=old&&old.exemple?{exemple:true}:{}, entr=!!($('#qq-entr')||{}).checked, id=d.id||foId('q');
  const doc=Object.assign({},ex,{module:+v('qq-mod')||null,texte:v('qq-texte'),choix:keep.map(o=>o.c),entr,maj:new Date().toISOString(),par:whoAmI()});
  S.busy=true;renderDrawer();
  /* la clé d’abord : la question n’est jamais visible sans sa clé pour le personnel */
  const ok=await write(async()=>{await col('questions-cles').doc(id).set(Object.assign({},ex,{bonne,expl:v('qq-expl'),entr}));await col('questions').doc(id).set(doc);},d.id?'Question enregistrée':'Question ajoutée');
  S.busy=false;if(ok&&S.dr===d)S.dr=null;render();
}
/* Importer : « Question ; choix A ; choix B ; choix C ; choix D ; lettre de la bonne réponse », une par ligne */
function qbParse(txt){
  const ok=[], bad=[];
  String(txt||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).forEach((l,n)=>{
    const p=l.split(l.includes('\t')?'\t':';').map(x=>x.trim()), last=(p[p.length-1]||'').toUpperCase(), bi=LET.indexOf(last);
    const choix=p.slice(1,-1).filter(Boolean);
    if(p.length<4||last.length!==1||bi<0||bi>=choix.length||!p[0]) bad.push(n+1);else ok.push({texte:p[0],choix,bonne:bi});
  });
  return {ok,bad};
}
function qbImpDrawer(d){
  const P=qbParse(d.txt||'');
  return dTop('Importer des questions','Coller une liste')+`<form class="dr-body" data-form="qb-imp" novalidate>
    <label class="field"><span>Module</span>${qbModSel('qi-mod',d.mod||S.pg.qm||(comps()[0]||{}).code)}</label>
    <label class="field"><span>Une question par ligne</span><textarea id="qi-txt" rows="10" placeholder="Quels sont les trois éléments du triangle du feu ? ; Combustible, comburant, chaleur ; Eau, air, feu ; Fumée, flamme, braise ; A">${esc(d.txt||'')}</textarea>
      <small class="help">Question ; choix A ; choix B ; choix C… ; lettre de la bonne réponse. Les colonnes d’Excel collées (tabulations) fonctionnent aussi.</small></label>
    <label class="ck"><input type="checkbox" id="qi-entr"${d.entr?' checked':''}> <span>Questions d’entraînement <small class="muted">· les élèves en voient la réponse dans « S’entraîner »</small></span></label>
    <p class="help" id="qi-sum">${P.ok.length?pl(P.ok.length,'question prête','questions prêtes'):'Aucune question reconnue.'}${P.bad.length?` · lignes ignorées : ${P.bad.slice(0,8).join(', ')}${P.bad.length>8?'…':''}`:''}</p>
    <div class="dr-foot"><button class="btn primary" type="submit" id="qi-go"${P.ok.length&&!S.busy?'':' disabled'}>Importer ${P.ok.length?pl(P.ok.length,'question','questions'):''}</button></div></form>`;
}
async function qbImport(){
  const d=S.dr, P=qbParse(($('#qi-txt')||{}).value||''), mod=+(($('#qi-mod')||{}).value)||null, now=new Date().toISOString();
  if(!P.ok.length) return;
  const entr=!!($('#qi-entr')||{}).checked;
  const fns=P.ok.map(x=>async()=>{const id=foId('q');await col('questions-cles').doc(id).set({bonne:x.bonne,expl:'',entr});await col('questions').doc(id).set({texte:x.texte,choix:x.choix,module:mod,entr,maj:now,par:whoAmI()});});
  S.dr=null;
  if(await runAll(fns,pl(P.ok.length,'question importée','questions importées'))) logEv('formation',`a importé ${pl(P.ok.length,'question','questions')} (M${mod||''})`);
}
/* ---------- Examens blancs ---------- */
const qbB=()=>(S.data.blancs||[]).slice().sort((a,b)=>String(b.du||'').localeCompare(String(a.du||''))||collator.compare(a.nom||'',b.nom||''));
const qbState=x=>{const t=todayISO();return x.du&&t<x.du?['info','À venir']:x.au&&t>x.au?['off','Terminé']:['ok','Ouvert'];};
const qbFor=(x,gid)=>!(x.classes||[]).length||(x.classes||[]).includes(gid);
const qbOpenFor=e=>qbB().filter(x=>qbFor(x,e.groupe)&&qbState(x)[1]==='Ouvert');
const qbTries=(x,eid)=>qbTen().filter(t=>t.exam===x.id&&t.eleve===eid).sort((a,b)=>String(a.debut).localeCompare(String(b.debut)));
const qbDone=(x,eid)=>qbTries(x,eid).some(t=>t.fin);
const qbBest=(x,eid)=>qbTries(x,eid).filter(qbNotee).reduce((m,t)=>Math.max(m,+t.pct||0),-1);
const qbPool=x=>(S.data.questions||[]).filter(q=>!q.entr&&(!(x.modules||[]).length||(x.modules||[]).map(Number).includes(+q.module)));
/* S’entraîner : les questions d’entraînement dont on a la clé */
const qbTrainPool=()=>qbAllQ().filter(q=>q.entr&&q.bonne!=null&&(q.choix||[]).length>1);
const qbSeuil=x=>+x.seuil||seuil();
function qbBlancsPage(){
  if(S.role==='student') return S.pg.qt?qbTakeView():qbMyBlancs(foMe());
  const B=qbB(), can=S.conn==='shared';
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${B.length}</b>${B.length>1?'examens blancs':'examen blanc'}</span><span><b>${(S.data.questions||[]).length}</b>questions</span></p><span class="grow"></span>${can?`<button class="btn primary" type="button" id="qb-b-new" data-act="qb-b">${icon('plus')}Nouvel examen blanc</button>`:''}</div>`;
  if(!B.length) return tb+emptyBox('Aucun examen blanc','Un examen blanc tire au hasard des questions des modules choisis (sauf celles d’entraînement), comme les examens théoriques de l’ENPQ (30 ou 40 questions). Les élèves le font en ligne ; la note et la correction paraissent dès qu’un membre du personnel ouvre PompierNote.');
  const rows=B.map(x=>{const st=qbState(x), T=qbTen().filter(t=>t.exam===x.id&&qbNotee(t)), avg=T.length?Math.round(T.reduce((n,t)=>n+(+t.pct||0),0)/T.length):null, who=new Set(T.map(t=>t.eleve)).size;
    return xRow('xm-qe',`data-act="qb-b" data-id="${esc(x.id)}"`,`<div class="xm-t"><b>${esc(x.nom)}</b><small>${esc((x.modules||[]).length?(x.modules||[]).map(m=>'M'+m).join(', '):'Tous les modules')}</small></div>
      <span class="xm-m">${pl(+x.nb||30,'question','questions')} · ${esc(String(+x.duree||45))} min</span><span class="xm-m">${esc((x.classes||[]).length?(x.classes||[]).map(gName).join(', '):'Toutes les classes')}</span>
      <span class="xm-m">${x.du?esc(shortDate(parse(x.du))):''}${x.au?' au '+esc(shortDate(parse(x.au))):''}</span><span class="xm-m">${who?`${pl(who,'élève','élèves')} · moyenne ${avg} %`:'Aucune tentative'}</span><div class="xm-end"><span class="chip ${st[0]}">${st[1]}</span></div>`,x.nom);}).join('');
  return tb+xList('xm-qe',[['Examen'],['Format'],['Classes'],['Période'],['Résultats'],['','r',1]],rows);
}
function qbBDrawer(d){
  const x=d.id?byId(S.data.blancs||[],d.id):null, can=S.conn==='shared';
  if(d.id&&!x) return goneHTML('Examen blanc');
  const v=x||{nb:30,duree:45,modules:[],classes:[],du:todayISO(),au:iso(addDays(new Date(),14)),seuil:seuil()}, has=(a,k)=>(a||[]).map(String).includes(String(k));
  let res='';
  if(x){
    const T=qbTen().filter(t=>t.exam===x.id&&qbNotee(t)), by={};for(const t of T){const o=by[t.eleve]||(by[t.eleve]={n:0,best:-1,last:null});o.n++;o.best=Math.max(o.best,+t.pct||0);o.last=t;}
    const els=S.data.eleves.filter(e=>qbFor(x,e.groupe)).sort((a,b)=>collator.compare(gName(a.groupe),gName(b.groupe))||collator.compare(a.nom,b.nom));
    res=`<h3 class="sb-h3">Résultats</h3>${els.length?`<ul class="plist" id="qb-b-res">${els.map(e=>{const o=by[e.id];return `<li><span>${esc(e.nom)}<span class="muted sm"> · ${esc(gName(e.groupe))}${o?' · '+pl(o.n,'tentative','tentatives'):''}</span></span>${o?`<span class="chip ${o.best>=qbSeuil(x)?'ok':'bad'}">${o.best} %</span>`:'<span class="chip off">Pas fait</span>'}</li>`;}).join('')}</ul>`:'<p class="help">Aucun élève.</p>'}`;
  }
  return dTop(x?'Examen blanc':'Nouvel examen blanc',x?esc(x.nom):'Questions tirées au hasard')+`<form class="dr-body" data-form="qb-b" novalidate>
    <label class="field"><span>Nom</span><input id="qe-nom" maxlength="80" value="${esc(v.nom||'')}" placeholder="Ex. Examen blanc · section 1" autocomplete="off"></label>
    <h3 class="sb-h3">Modules (aucun coché : tous)</h3><div class="ck-grid">${comps().map(k=>{const n=(S.data.questions||[]).filter(q=>!q.entr&&+q.module===+k.code).length;return `<label class="ck"><input type="checkbox" name="qe-m" value="${esc(k.code)}"${has(v.modules,k.code)?' checked':''}> <span>M${esc(k.code)} ${esc(k.nom)} <small class="muted">(${n})</small></span></label>`;}).join('')}</div>
    <div class="grid3"><label class="field"><span>Questions</span><input id="qe-nb" type="number" min="1" max="100" value="${esc(String(+v.nb||30))}"></label><label class="field"><span>Durée (min)</span><input id="qe-duree" type="number" min="1" max="240" value="${esc(String(+v.duree||45))}"></label><label class="field"><span>Réussite (%)</span><input id="qe-seuil" type="number" min="1" max="100" value="${esc(String(qbSeuil(v)))}"></label></div>
    <div class="grid2"><label class="field"><span>Ouvert du</span><input id="qe-du" type="date" value="${esc(v.du||'')}"></label><label class="field"><span>au</span><input id="qe-au" type="date" value="${esc(v.au||'')}"></label></div>
    <h3 class="sb-h3">Classes (aucune cochée : toutes)</h3><div class="ck-grid">${groups().map(g=>`<label class="ck"><input type="checkbox" name="qe-g" value="${esc(g.id)}"${has(v.classes,g.id)?' checked':''}> ${esc(g.nom)}</label>`).join('')}</div>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    ${can?`<div class="dr-foot"><button class="btn primary" type="submit" id="qe-save"${dis()}>Enregistrer</button>${x?(d.ask?`<button class="btn danger" type="button" id="qe-del-yes" data-act="qb-b-del-yes">Supprimer l’examen</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-act="fo-ask">Supprimer</button>'):''}</div>`:''}${res}</form>`;
}
async function qbSaveB(f){
  const d=S.dr, v=id=>String(($('#'+id)||{}).value||'').trim(), vals=n=>[...f.querySelectorAll(`input[name=${n}]:checked`)].map(i=>i.value);
  const doc={nom:v('qe-nom'),modules:vals('qe-m').map(Number),classes:vals('qe-g'),nb:Math.min(100,Math.max(1,Math.round(+v('qe-nb')||30))),duree:Math.min(240,Math.max(1,Math.round(+v('qe-duree')||45))),seuil:Math.min(100,Math.max(1,Math.round(+v('qe-seuil')||seuil()))),du:v('qe-du'),au:v('qe-au'),maj:new Date().toISOString(),par:whoAmI()};
  if(!doc.nom){d.err='Donnez un nom à l’examen.';renderDrawer();return;}
  if(doc.du&&doc.au&&doc.au<doc.du){d.err='La fin précède le début.';renderDrawer();return;}
  if(!qbPool(doc).length){d.err='Aucune question d’examen dans ces modules (les questions d’entraînement ne comptent pas) : ajoutez-en dans la banque de questions.';renderDrawer();return;}
  const old=d.id?byId(S.data.blancs,d.id):null;
  S.busy=true;renderDrawer();
  const ok=await write(()=>col('ex-blancs').doc(d.id||foId('b')).set(Object.assign({},old&&old.exemple?{exemple:true}:{},doc)),d.id?'Examen blanc enregistré':'Examen blanc créé');
  S.busy=false;if(ok){logEv('formation',(d.id?'a modifié':'a créé')+' l’examen blanc « '+doc.nom+' »');if(S.dr===d)S.dr=null;}render();
}
/* L’élève : ses examens blancs ouverts, ses résultats */
function qbMyBlancs(e){
  if(!e) return '';
  const B=qbB().filter(x=>qbFor(x,e.groupe)&&qbState(x)[1]!=='À venir'), can=S.conn==='shared';
  if(!B.length) return emptyBox('Aucun examen blanc','Vos enseignants ouvriront des examens blancs avant les examens. En attendant, entraînez-vous dans « S’entraîner ».');
  return `<div class="qb-my">${B.map(x=>{const st=qbState(x), T=qbTries(x,e.id), cur=T.find(t=>!t.fin), best=qbBest(x,e.id), pool=qbPool(x).length;
    return `<section class="panel qb-card" id="qb-my-${esc(x.id)}"><div class="qb-h"><h2>${esc(x.nom)}</h2><span class="chip ${st[0]}">${st[1]}</span></div><p class="muted">${pl(Math.min(+x.nb||30,pool),'question','questions')} · ${esc(String(+x.duree||45))} min · réussite à ${qbSeuil(x)} %${x.au?' · jusqu’au '+esc(shortDate(parse(x.au))):''}</p>
      ${best>=0?`<p>Meilleur résultat : <b class="${best>=qbSeuil(x)?'ok-t':'bad-t'}">${best} %</b> · ${pl(T.filter(qbNotee).length,'tentative','tentatives')}</p>`:''}
      ${T.some(t=>t.fin&&!qbNotee(t))?'<p class="muted">Une tentative remise attend sa correction : la note paraît dès qu’un membre du personnel ouvre PompierNote.</p>':''}
      <div class="row">${can&&st[1]==='Ouvert'?(cur?`<button class="btn primary" type="button" data-act="qb-go" data-id="${esc(cur.id)}">Reprendre</button>`:`<button class="btn primary" type="button" id="qb-start-${esc(x.id)}" data-act="qb-start" data-id="${esc(x.id)}">${T.length?'Recommencer':'Commencer'}</button>`):''}${T.filter(qbNotee).slice(-1).map(t=>`<button class="btn ghost" type="button" data-act="qb-go" data-id="${esc(t.id)}">Voir ma correction</button>`).join('')}</div></section>`;}).join('')}</div>`;
}
const qbShuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
async function qbStart(id){
  const x=byId(S.data.blancs||[],id), e=foMe();if(!x||!e||S.busy) return;
  const Q=qbShuffle(qbPool(x)).slice(0,+x.nb||30);
  if(!Q.length){toast('Cet examen n’a pas encore de questions.','bad');return;}
  const tid=foId('t'), now=new Date();
  S.busy=true;render();
  const ok=await write(()=>col('ex-tentatives').doc(tid).set({exam:x.id,nom:x.nom,eleve:e.id,groupe:e.groupe||'',debut:now.toISOString(),debutMs:now.getTime(),fin:'',q:Q.map(q=>q.id),r:Q.map(()=>null),duree:+x.duree||45,auto:false,score:null,total:Q.length,pct:null}));
  S.busy=false;if(ok){S.pg.qt=tid;S.pg.qi=0;S.pg.qask=false;}render();
}
const qbLeft=t=>Math.max(0,Math.round(((+t.duree||45)*60*1000-(Date.now()-qbDebut(t)))/1000));
let qbTimer=null;
function qbTick(){
  const t=S.pg.qt&&qbTen().find(x=>x.id===S.pg.qt);
  if(!t||t.fin||S.page!=='formation'){clearInterval(qbTimer);qbTimer=null;return;}
  const s=qbLeft(t), el=$('#qb-left');if(el){el.textContent=foClock(s);el.classList.toggle('bad-t',s<60);}
  if(s<=0&&!S.busy) qbFinish(t.id,true);
}
function qbTakeView(){
  const t=qbTen().find(x=>x.id===S.pg.qt);
  if(!t) return '<div class="empty"><p>Préparation de l’examen…</p></div>';
  if(t.fin) return qbCorrection(t);
  if(qbLeft(t)<=0&&!S.busy) setTimeout(()=>qbFinish(t.id,true),0);
  if(!qbTimer) qbTimer=setInterval(qbTick,1000);
  const Q=new Map((S.data.questions||[]).map(q=>[q.id,q])), n=(t.q||[]).length, i=Math.min(Math.max(0,+S.pg.qi||0),n-1), q=Q.get(t.q[i]), done=(t.r||[]).filter(v=>v!=null).length;
  const dots=(t.q||[]).map((id,k)=>`<button type="button" class="qb-dot${k===i?' on':''}${(t.r||[])[k]!=null?' done':''}" data-act="qb-i" data-v="${k}" aria-label="Question ${k+1}">${k+1}</button>`).join('');
  return `<div class="toolbar qb-bar"><b>${esc(t.nom)}</b><span class="grow"></span><span class="muted">${done} sur ${n} répondues</span><span class="qb-time">Temps restant <b id="qb-left">${foClock(qbLeft(t))}</b></span></div>
    <section class="panel qb-q" id="qb-take"><p class="eyebrow">Question ${i+1} sur ${n}${q&&q.module?' · M'+esc(q.module):''}</p><h2 id="qb-texte">${q?esc(q.texte):'Question retirée de la banque'}</h2>
      <div class="qb-opts" role="radiogroup" aria-labelledby="qb-texte">${q?(q.choix||[]).map((c,k)=>`<button type="button" class="qb-opt" role="radio" aria-checked="${+(t.r||[])[i]===k&&(t.r||[])[i]!=null}" data-act="qb-ans" data-i="${i}" data-c="${k}" id="qb-o${k}"><b>${LET[k]}</b><span>${esc(c)}</span></button>`).join(''):''}</div>
      <div class="row qb-nav"><button class="btn" type="button" data-act="qb-i" data-v="${i-1}"${i?'':' disabled'}>${icon('left')}Précédente</button><span class="grow"></span>${i<n-1?`<button class="btn" type="button" id="qb-next" data-act="qb-i" data-v="${i+1}">Suivante${icon('right')}</button>`:''}</div></section>
    <div class="qb-dots" aria-label="Questions">${dots}</div>
    <div class="row qb-end">${S.pg.qask?`<p>${n-done?pl(n-done,'question est sans réponse','questions sont sans réponse')+'. ':''}Remettre l’examen ? Vous ne pourrez plus changer vos réponses.</p><button class="btn primary" type="button" id="qb-finish-yes" data-act="qb-finish"${dis()}>Remettre</button><button class="btn ghost" type="button" data-act="qb-ask" data-v="">Continuer l’examen</button>`:`<button class="btn primary" type="button" id="qb-finish" data-act="qb-ask" data-v="1">Remettre l’examen</button>`}</div>`;
}
async function qbAnswer(i,c){
  const t=qbTen().find(x=>x.id===S.pg.qt);if(!t||t.fin) return;
  const r=(t.r||[]).slice();r[i]=c;t.r=r;render();
  await write(()=>col('ex-tentatives').doc(t.id).update({r}));
}
async function qbFinish(id,auto){
  const t=qbTen().find(x=>x.id===id);if(!t||t.fin||S.busy) return;
  S.busy=true;S.pg.qask=false;render();
  const ok=await write(()=>col('ex-tentatives').doc(t.id).update({fin:new Date().toISOString(),auto:!!auto}),auto?'Temps écoulé : l’examen est remis.':'Examen remis');
  S.busy=false;if(ok)S.pg.qi=0;render();qbCorriger();
}
function qbCorrection(t){
  const back=`<div class="toolbar"><button class="btn ghost" type="button" data-act="qb-back">${icon('left')}Mes examens blancs</button><span class="grow"></span></div>`;
  if(!qbNotee(t)) return back+`<section class="panel" id="qb-result"><h2>${esc(t.nom||'Examen blanc')}</h2><p class="qb-score">Examen remis : en attente de correction.</p><p class="help">La note et la correction paraissent dès qu’un membre du personnel ouvre PompierNote.</p></section>`;
  const Q=new Map((S.data.questions||[]).map(q=>[q.id,q])), x=byId(S.data.blancs||[],t.exam)||{}, ok=(+t.pct||0)>=qbSeuil(x), c=t.corr||{b:[],x:[]};
  const items=(t.q||[]).map((id,i)=>{const q=Q.get(id), b=(c.b||[])[i];if(!q||b==null) return '';const r=(t.r||[])[i], good=r!=null&&+r===+b, ex=(c.x||[])[i];
    return `<li class="qb-cor ${good?'good':'bad'}"><p><b>${i+1}.</b> ${esc(q.texte)}</p><p class="muted sm">${r==null?'Sans réponse':'Votre réponse : '+esc(LET[r]+' · '+((q.choix||[])[r]||''))}${good?'':` · Bonne réponse : <b>${esc(LET[b]+' · '+((q.choix||[])[b]||''))}</b>`}</p>${ex?`<p class="sm">${esc(ex)}</p>`:''}</li>`;}).join('');
  return back+`<section class="panel" id="qb-result"><h2>${esc(t.nom||'Examen blanc')}</h2><p class="qb-score"><b class="${ok?'ok-t':'bad-t'}">${esc(String(t.pct))} %</b> · ${esc(String(t.score))} sur ${esc(String(t.total))} · ${ok?'réussi':'sous le seuil de '+qbSeuil(x)+' %'}</p></section>
    ${items?`<section class="panel"><h2>Correction</h2><ol class="qb-cors">${items}</ol></section>`:''}`;
}
/* S’entraîner : dix questions d’un module, la réponse tout de suite ; rien n’est enregistré */
function qbTrainPage(){
  const e=foMe(), tr=S.pg.tr, P=qbTrainPool(), Q=new Map(P.map(q=>[q.id,q]));
  const mods=comps().filter(k=>P.some(q=>+q.module===+k.code));
  if(!mods.length) return emptyBox('Aucune question','Aucune question d’entraînement pour l’instant.');
  if(!tr||!tr.q) return `<section class="panel" id="qb-train"><h2>S’entraîner</h2><p>Dix questions au hasard d’un module, avec la bonne réponse et l’explication tout de suite. Rien n’est noté.</p>
    <div class="row"><select id="qb-tm" aria-label="Module">${mods.map(k=>`<option value="${esc(k.code)}"${String(S.pg.tm||'')===String(k.code)?' selected':''}>M${esc(k.code)} · ${esc(k.nom)}</option>`).join('')}</select><button class="btn primary" type="button" id="qb-train-go" data-act="qb-train">Commencer</button></div></section>`;
  if(tr.i>=tr.q.length){const good=tr.r.filter((r,i)=>Q.get(tr.q[i])&&+r===+Q.get(tr.q[i]).bonne).length;
    return `<section class="panel" id="qb-train-end"><h2>Résultat</h2><p class="qb-score"><b>${good} sur ${tr.q.length}</b></p><div class="row"><button class="btn primary" type="button" data-act="qb-train">Recommencer</button><button class="btn ghost" type="button" data-act="qb-train-stop">Choisir un autre module</button></div></section>`;}
  const q=Q.get(tr.q[tr.i]), r=tr.r[tr.i];if(!q){tr.i++;return qbTrainPage();}
  return `<section class="panel qb-q" id="qb-train-q"><p class="eyebrow">Question ${tr.i+1} sur ${tr.q.length} · M${esc(q.module||'')}</p><h2>${esc(q.texte)}</h2>
    <div class="qb-opts">${(q.choix||[]).map((c,k)=>`<button type="button" class="qb-opt${r!=null?(k===+q.bonne?' good':k===r?' bad':''):''}" data-act="qb-tans" data-c="${k}"${r!=null?' disabled':''}><b>${LET[k]}</b><span>${esc(c)}</span></button>`).join('')}</div>
    ${r!=null?`<p class="${+r===+q.bonne?'ok-t':'bad-t'}" id="qb-fb"><b>${+r===+q.bonne?'Bonne réponse.':'Mauvaise réponse.'}</b> ${esc(q.expl||'')}</p><div class="row"><button class="btn primary" type="button" id="qb-tnext" data-act="qb-tnext">${tr.i<tr.q.length-1?'Question suivante':'Voir le résultat'}</button></div>`:''}</section>`;
}
function qbDrawer(d){return d.mode==='q'?qbQDrawer(d):d.mode==='qimp'?qbImpDrawer(d):d.mode==='blanc'?qbBDrawer(d):goneHTML();}

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!/^qb-/.test(b.dataset.act))return;
  const a=b.dataset.act, pg=S.pg;
  switch(a){
    case 'qb-q':openDrawer({kind:'fo',mode:'q',id:b.dataset.id||''});break;
    case 'qb-imp':openDrawer({kind:'fo',mode:'qimp',txt:''});break;
    case 'qb-del-yes':{const d=S.dr;if(!d||S.busy)break;S.busy=true;renderDrawer();const ok=await write(async()=>{await col('questions').doc(d.id).delete();await col('questions-cles').doc(d.id).delete();},'Question supprimée');S.busy=false;if(ok)S.dr=null;render();break;}
    case 'qb-b':openDrawer({kind:'fo',mode:'blanc',id:b.dataset.id||''});break;
    case 'qb-b-del-yes':{const d=S.dr;if(!d||S.busy)break;S.busy=true;renderDrawer();const ok=await write(()=>col('ex-blancs').doc(d.id).delete(),'Examen blanc supprimé');S.busy=false;if(ok)S.dr=null;render();break;}
    case 'qb-start':await qbStart(b.dataset.id);break;
    case 'qb-go':pg.qt=b.dataset.id;pg.qi=0;pg.qask=false;render();window.scrollTo({top:0});break;
    case 'qb-back':pg.qt='';render();break;
    case 'qb-i':pg.qi=+b.dataset.v;render();break;
    case 'qb-ans':await qbAnswer(+b.dataset.i,+b.dataset.c);break;
    case 'qb-ask':pg.qask=!!b.dataset.v;render();break;
    case 'qb-finish':await qbFinish(pg.qt,false);break;
    case 'qb-train':{const P=qbTrainPool(), m=pg.tm||String((comps().find(k=>P.some(q=>+q.module===+k.code))||{}).code||'');pg.tm=m;const Q=qbShuffle(P.filter(q=>String(q.module)===String(m))).slice(0,10);pg.tr={q:Q.map(q=>q.id),i:0,r:[]};render();break;}
    case 'qb-tans':if(pg.tr){pg.tr.r[pg.tr.i]=+b.dataset.c;render();}break;
    case 'qb-tnext':if(pg.tr){pg.tr.i++;render();}break;
    case 'qb-train-stop':pg.tr=null;render();break;
  }
});
document.addEventListener('submit',async e=>{
  const f=e.target, k=f.dataset.form;if(!/^qb-/.test(k||''))return;
  e.preventDefault();if(S.busy) return;
  if(k==='qb-q') await qbSaveQ();else if(k==='qb-imp') await qbImport();else if(k==='qb-b') await qbSaveB(f);
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='qi-txt'&&S.dr&&S.dr.mode==='qimp'){S.dr.txt=t.value;const P=qbParse(t.value), s=$('#qi-sum'), g=$('#qi-go');if(s)s.textContent=(P.ok.length?pl(P.ok.length,'question prête','questions prêtes'):'Aucune question reconnue.')+(P.bad.length?` · lignes ignorées : ${P.bad.slice(0,8).join(', ')}${P.bad.length>8?'…':''}`:'');if(g){g.disabled=!P.ok.length;g.textContent='Importer '+(P.ok.length?pl(P.ok.length,'question','questions'):'');}return;}
  if(t.id==='qb-q'){S.pg.qq=t.value;render();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='qb-m'){S.pg.qm=t.value;render();}
  else if(t.id==='qb-tm'){S.pg.tm=t.value;}
  else if(t.id==='qi-mod'&&S.dr){S.dr.mod=t.value;}
  else if(t.id==='qi-entr'&&S.dr){S.dr.entr=t.checked;}
});
/* ---------- Journées de reprise ----------
   Une journée de reprise est une séance « Reprise » à l’horaire d’une classe. On la crée d’abord, puis on y ajoute des
   modules (x.modules). Chaque élève qui a échoué ou manqué un examen d’un de ces modules le reprend ce jour-là :
   une reprise par examen échoué. Réussie : le résultat devient « réussi en reprise ». Ratée : « échec du module ».
   La liste des reprises se déduit des résultats ; resultats/<examen>.reprises = { élève : { date, v, de, pct } }
   garde la date et l’issue de chaque reprise (de : le premier résultat, pour pouvoir annuler). */
const resFail=v=>v==='echecf';
function repSessions(){
  const out=[];
  for(const c of S.data.cours) for(const x of datedOf(c)){
    const tg=x.tags||[];if(!tg.includes('Reprise')||tg.includes('Examen')) continue;
    if((c.annulees||[]).includes(`${x.date}@${x.id}`)||offDay(x.date)) continue;
    const own=modKey(c), mods=[...new Set((own!=null?[own]:[]).concat((x.modules||[]).map(Number).filter(n=>n>0)))].sort((a,b)=>a-b);
    out.push({c,x,own,date:x.date,grp:c.groupe,mods,key:`${c.id}_${x.id}_${x.date}`});
  }
  return out.sort((a,b)=>a.date.localeCompare(b.date)||collator.compare(gName(a.grp),gName(b.grp)));
}
/* La journée où se reprend un examen échoué : la première journée de reprise de la classe, après l’examen et pas encore passée, qui a son module */
function repDayFor(x,RS){
  const mk=x.c?modKey(x.c):null, t=todayISO();
  return mk==null?null:(RS||repSessions()).find(r=>r.grp===x.grp&&r.date>=t&&r.date>x.date&&r.mods.includes(mk))||null;
}
const modLbl=code=>{const k=comps().find(m=>+m.code===+code);return k?`M${k.code} ${k.nom}`:'M'+code;};
/* Modules échoués par un élève : une reprise ratée suffit */
function failedModules(e,items){
  const out=new Map();
  for(const x of items) if(resFail(x.res[e.id])&&x.c) out.set(modKey(x.c)!=null?'M'+modKey(x.c):x.c.id,(x.c.code?x.c.code+' ':'')+x.c.titre);
  return [...out.values()];
}
/* Ce qu’un élève doit reprendre, avec la date de chaque reprise quand elle est fixée */
function repNotice(e,items,RS){
  const pend=items.filter(x=>x.past&&!x.rep&&resKo(x.res[e.id])), fail=failedModules(e,items);
  const one=x=>{const d=repDayFor(x,RS);return `${esc((x.c&&x.c.code?x.c.code+' ':'')+(x.c?x.c.titre:'Examen'))}${x.e&&x.e.titre&&x.e.titre!=='Examen'?' ('+esc(x.e.titre)+')':''} : ${d?'reprise le '+esc(dayLabel(parse(d.date)).toLowerCase()):'date de reprise à venir'}`;};
  return (pend.length?`<div class="notice warn" id="rp-note"><p><b>${pl(pend.length,'reprise à faire','reprises à faire')}</b></p><ul>${pend.map(x=>`<li>${one(x)}</li>`).join('')}</ul></div>`:'')
    +(fail.length?`<div class="notice bad" id="rp-fail"><p><b>${fail.length>1?'Modules échoués':'Module échoué'}</b> : ${esc(fail.join(', '))}. La reprise n’a pas été réussie.</p></div>`:'');
}
/* Inscrit l’issue d’une reprise : réussie → « réussi en reprise » ; ratée → « échec du module » ; ok === null : on annule */
async function setRetake(key,el,ok,date,pct){
  const x=allExamItems().find(k=>k.key===key);if(!x||S.busy) return false;
  const cur=S.data.resultats[resKeyOf(x)]||{}, reps=Object.assign({},cur.reprises), res=Object.assign({},examResOf(x)), was=res[el], t=todayISO();
  if(ok===null){const r=reps[el];if(!r) return false;res[el]=r.de||'echec';delete reps[el];}
  else{
    if(!resKo(was)&&!reps[el]) return false;
    reps[el]=Object.assign({date:date||t,v:ok?'reussi':'echec',de:reps[el]?reps[el].de:was},pct!=null?{pct}:{});
    res[el]=ok?'reprise':'echecf';
  }
  S.busy=true;render();
  const done=await writeResults(x,res,ok===null?'Reprise annulée':ok?'Reprise réussie inscrite':'Échec du module inscrit',undefined,reps);
  S.busy=false;render();
  return done;
}
/* Ajoute ou retire un module d’une journée de reprise, pour toutes les classes qui ont cette journée */
async function repModules(date,code,add){
  const jobs=[];
  for(const r of repSessions().filter(r=>r.date===date)){
    if(r.own===+code) continue;
    const doc=courseDoc(r.c), x=doc.extras.find(e=>e.id===r.x.id);if(!x) continue;
    const set=new Set((x.modules||[]).map(Number));if(add)set.add(+code);else set.delete(+code);
    x.modules=[...set].sort((a,b)=>a-b);
    jobs.push(()=>putCours(r.c.id,doc));
  }
  if(!jobs.length) return false;
  const lbl=dayLabel(parse(date)).toLowerCase(), ok=await runAll(jobs,add?`M${code} ajouté à la reprise du ${lbl}`:`M${code} retiré de la reprise du ${lbl}`);
  if(ok) logEv('horaire',add?`a ajouté le module M${code} à la journée de reprise`:`a retiré le module M${code} de la journée de reprise`,lbl);
  return ok;
}
/* Onglet « Reprises » des examens : les journées de reprise, les reprises à faire, les échecs de module */
function repsTab(B,g){
  const st=S.pg, adm=isAdmin()&&S.conn==='shared', t=todayISO(), RS=repSessions().filter(r=>!g||r.grp===g), dm=new Map();
  for(const r of RS){const d=dm.get(r.date)||{date:r.date,items:[],mods:[],groups:[],own:[]};d.items.push(r);d.groups.push(r.grp);for(const k of r.mods)if(!d.mods.includes(k))d.mods.push(k);if(r.own!=null&&!d.own.includes(r.own))d.own.push(r.own);dm.set(r.date,d);}
  for(const d of dm.values()) d.mods.sort((a,b)=>a-b);
  const pend=B.reps.map(r=>Object.assign({day:repDayFor(r.x,RS)},r)), noDay=pend.filter(r=>!r.day), doneBy={}, fails=[];
  for(const x of B.items){
    for(const [el,r] of Object.entries((x.doc&&x.doc.reprises)||{})){const e=x.els.find(y=>y.id===el);if(e&&r&&r.date)(doneBy[r.date]||(doneBy[r.date]=[])).push({x,e,r});}
    for(const e of x.els) if(resFail(x.res[e.id])) fails.push({x,e});
  }
  const days=[...dm.values()].filter(d=>d.date>=t||doneBy[d.date]).sort((a,b)=>(a.date>=t?0:1)-(b.date>=t?0:1)||(a.date>=t?a.date.localeCompare(b.date):b.date.localeCompare(a.date)));
  const orphan=Object.keys(doneBy).filter(d=>!dm.has(d)).sort().reverse().reduce((a,d)=>a.concat(doneBy[d]),[]);
  const num=e=>e.numero!=null&&e.numero!==''?esc(e.numero):'—';
  const who=e=>`<div class="xm-who"><span class="st-num sm" aria-hidden="true">${num(e)}</span><span class="xm-t"><b>${esc(e.nom)}</b><small>${esc(gName(e.groupe))}</small></span></div>`;
  const what=(x,sub)=>`<div class="xm-t"><b>${xTitle(x)}</b><small>${esc([x.e&&x.e.titre&&x.e.titre!=='Examen'?x.e.titre:'',sub].filter(Boolean).join(' · '))}</small></div>`;
  const todoRow=(r,date)=>{const {x,e,v}=r, at=`data-key="${esc(x.key)}" data-el="${esc(e.id)}" data-date="${esc(date||'')}"`, p=x.pct[e.id];
    return `<article class="xm-row xm-cols xm-rp" id="rp-${esc(e.id)}-${esc(resKeyOf(x))}">${who(e)}${what(x,RES[v][1]+(p!=null?' · '+noteTxt(p):''))}
      <div class="xm-end rp-acts">${canEditItem(x)?`<input class="xr-n" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="%" aria-label="${esc('Note de reprise de '+e.nom+' en %')}" data-rpn="1" ${at}${dis()}><button class="btn sm yes" type="button" data-act="rp-set" data-v="ok" ${at}${dis()}>Réussi</button><button class="btn sm ghost" type="button" data-act="rp-set" data-v="ko" ${at}${dis()}>Échec</button>`:'<span class="chip bad">À reprendre</span>'}</div></article>`;};
  const doneRow=({x,e,r})=>{const ok=r.v==='reussi';
    return `<article class="xm-row xm-cols xm-rp is-done">${who(e)}${what(x,'Premier résultat : '+((RES[r.de]||RES.echec)[1]).toLowerCase())}
      <div class="xm-end rp-acts"><span class="chip ${ok?'info':'bad'}">${ok?'Réussi en reprise':'Échec du module'}${r.pct!=null?' · '+esc(noteTxt(r.pct)):''}</span>${canEditItem(x)?`<button class="btn sm ghost" type="button" data-act="rp-undo" data-key="${esc(x.key)}" data-el="${esc(e.id)}"${dis()}>Annuler</button>`:''}</div></article>`;};
  const dayBlock=d=>{
    const up=d.date>=t, mine=pend.filter(r=>r.day&&r.day.date===d.date), done=(doneBy[d.date]||[]).filter(r=>d.groups.includes(r.x.grp)), pm={};
    for(const r of B.reps) if(d.groups.includes(r.x.grp)&&r.x.c&&modKey(r.x.c)!=null&&r.x.date<d.date) pm[modKey(r.x.c)]=(pm[modKey(r.x.c)]||0)+1;
    const chips=d.mods.map(m=>`<span class="chip k${m%8} rd-mod">M${m}${adm&&up&&!d.own.includes(m)?`<button type="button" class="rd-x" data-act="rd-mod-del" data-date="${d.date}" data-m="${m}" aria-label="${esc('Retirer '+modLbl(m)+' de cette journée')}" title="Retirer ce module"${dis()}>×</button>`:''}</span>`).join('');
    const opts=comps().filter(k=>!d.mods.includes(+k.code)).sort((a,b)=>(pm[+b.code]?1:0)-(pm[+a.code]?1:0)||a.code-b.code);
    const add=adm&&up&&opts.length?`<select class="rd-add" id="rd-add-${d.date}" data-rd="add" data-date="${d.date}" aria-label="Ajouter un module à cette journée de reprise"${dis()}><option value="">Ajouter un module…</option>${opts.map(k=>`<option value="${esc(k.code)}">M${esc(k.code)} · ${esc(k.nom)}${pm[+k.code]?` (${pm[+k.code]} à reprendre)`:''}</option>`).join('')}</select>`:'';
    const cls=d.groups.map(id=>xNum(id)).join(', ');
    const state=mine.length?`<span class="chip bad">${pl(mine.length,'reprise à faire','reprises à faire')}</span>`:done.length?`<span class="chip off">${pl(done.length,'reprise faite','reprises faites')}</span>`:`<span class="chip off">${d.mods.length?'Aucune reprise':'Aucun module'}</span>`;
    return `<section class="cl-list xm-list rd-day${up?'':' is-past'}" id="rd-${d.date}"><div class="rd-hd">${xDate({date:d.date},'rep')}<div class="xm-t"><b>${esc(dayLabel(parse(d.date)))}${up?'':' · passée'}</b><small>${d.groups.length>1?'Classes':'Classe'} ${esc(cls)}</small></div><div class="rd-mods">${chips||'<span class="muted sm">Aucun module</span>'}${add}</div>${state}</div>
      ${(st.rdx===d.date?mine:mine.slice(0,8)).map(r=>todoRow(r,d.date)).join('')}${mine.length>8&&st.rdx!==d.date?`<div class="rd-more"><button class="btn sm" type="button" id="rd-more-${d.date}" data-act="pg-set" data-k="rdx" data-v="${d.date}">Afficher les ${mine.length-8} autres reprises</button></div>`:''}${done.map(doneRow).join('')}${!mine.length&&!done.length&&up?`<p class="rd-none">${d.mods.length?'Aucun élève n’a d’examen à reprendre dans ces modules.':adm?'Ajoutez les modules à reprendre ce jour-là : les élèves concernés apparaîtront ici.':'Les modules à reprendre n’ont pas encore été choisis.'}</p>`:''}</section>`;};
  const form=adm&&st.rnew?`<section class="panel md-add" id="rd-form"><h2>Créer une journée de reprise</h2><form class="stackf" data-form="rd-new">
      <div class="mx-row"><label class="field u-f0-190"><span>Date</span><input type="date" id="rd-date" required></label><label class="field u-f0-200"><span>Moment</span><select id="rd-per">${PERIODES.map(p=>`<option value="${p.k}"${p.k==='jour'?' selected':''}>${p.label}</option>`).join('')}</select></label></div>
      <fieldset class="pk-set"><legend>Classes</legend><div class="pk-list" id="rd-classes">${groups().map(x=>`<label class="pk"><input type="checkbox" name="rdg" value="${esc(x.id)}"${!g||g===x.id?' checked':''}${dis()}><span>${esc(x.nom)}</span></label>`).join('')}</div></fieldset>
      <div class="row"><button class="btn primary" type="submit"${dis()}>Créer la journée</button><button class="btn ghost" type="button" data-act="pg-set" data-k="rnew" data-v="">Annuler</button></div>
      <p class="help">La journée s’ajoute à l’horaire des classes choisies. On y ajoute ensuite les modules à reprendre.</p></form></section>`:'';
  const bar=`<div class="st-bar"><p class="summary u-m0"><span class="${B.reps.length?'need':''}"><b>${B.reps.length}</b>${B.reps.length>1?'reprises à faire':'reprise à faire'}</span>${fails.length?`<span><b class="bad">${fails.length}</b>${fails.length>1?'échecs de module':'échec de module'}</span>`:''}</p><span class="grow"></span>${adm&&!st.rnew?`<button class="btn" type="button" id="rd-new-open" data-act="pg-set" data-k="rnew" data-v="1">${icon('plus')}Créer une journée de reprise</button>`:''}</div>`;
  return bar+form
    +`<h2 class="xm-h">Journées de reprise</h2>`+(days.length?days.map(dayBlock).join(''):`<section class="panel"><p class="help" id="rd-empty">Aucune journée de reprise à venir.${adm?' Créez-en une, puis ajoutez-y les modules à reprendre.':''}</p></section>`)
    +(noDay.length?`<h2 class="xm-h">Sans journée de reprise</h2><div class="cl-list xm-list" id="rd-noday">${noDay.map(r=>todoRow(r,'')).join('')}</div><p class="help u-mt8">Ces examens seront repris quand leur module sera ajouté à une journée de reprise de la classe.</p>`:'')
    +(orphan.length?`<h2 class="xm-h">Reprises inscrites hors journée</h2><div class="cl-list xm-list" id="rd-orphan">${orphan.map(doneRow).join('')}</div>`:'')
    +(fails.length?`<h2 class="xm-h">Échecs de module</h2><div class="cl-list xm-list" id="rd-fails">${fails.map(({x,e})=>`<article class="xm-row xm-cols xm-rp">${who(e)}${what(x,'Reprise non réussie')}<div class="xm-end"><span class="chip bad">Échec du module</span></div></article>`).join('')}</div>`:'');
}

/* ---------- Services incendie : l’accès du service qui envoie ses recrues à l’école ----------
   Les services sont dans config/ecole.formation.services [{ id, nom, contact, courriel, tel }] ; chaque élève peut avoir le sien
   (eleves.service). Un compte « Service incendie » (comptes.role = service, ref = id du service) ne lit que son rapport :
   rapports-service/<id> { nom, maj, eleves [...], factures [...] }, écrit par l’administration (« Mettre à jour les rapports »,
   et tout seul quand elle ouvre la page des services). Il lit aussi les réglages de l’école (config/ecole), mais ni les élèves, ni l’horaire, ni le reste de la base. */
const svcList=()=>foCfg().services;
const svcOf=id=>svcList().find(s=>s.id===id)||null;
const svcEls=id=>sortElsByClass(S.data.eleves.filter(e=>e.service===id));
/* Le rapport d’un service, calculé avec les données de l’école (l’administration) */
function svcReport(sv){
  const st=studentStats(yearStart(),todayISO()), N=foNotes(), G=foG(), n=fold(sv.nom);
  const eleves=svcEls(sv.id).map(e=>{const P=foEnpq(e), certs=foCfg().certs.map(c=>({nom:c.nom,enpq:c.enpq,it:foCertOf(e.id,c.id),st:foCertSt(foCertOf(e.id,c.id))})).filter(c=>c.st[0]==='bad'||c.st[0]==='warn'?!!c.it:c.st[0]!=='ok'&&c.enpq);
    const ps=st[e.id]||{};
    return {id:e.id,nom:e.nom,genre:e.genre||'',classe:gName(e.groupe),pres:rateOf(st[e.id]),abs:ps.A||0,mot:ps.M||0,ret:ps.R||0,note:(N[e.id]||{}).avg==null?null:N[e.id].avg,todo:(N[e.id]||{}).todo||0,
      grilles:G.filter(g=>foState(e.id,g).k==='ok').length,nGrilles:G.length,enpq:P.envoye?'inscrit':P.ok?'pret':'incomplet',manque:P.miss,quoi:P.items.filter(x=>!x.ok).map(x=>x.l+(x.detail?' ('+x.detail+')':'')),certs:certs.map(c=>c.nom+' : '+c.st[1].toLowerCase())};});
  const cp=opt('compta'), factures=!cp?[]:(S.data.factures||[]).filter(f=>f.statut!=='brouillon'&&(fold(f.client)===n||(sv.client&&fold(f.client)===fold(sv.client)))).map(f=>{const t=cpFTot(f).ttc;return {num:f.num||'',date:f.date||'',echeance:f.echeance||'',total:t,paye:cp.invoicePaid(f),etat:cp.invoiceState(f)};});
  return {nom:sv.nom,eleves,factures};
}
/* Le rapport lu par le service : calculé sur place quand la page a les données (aperçu de l’administration, démo), sinon le document */
function svcData(id){
  const sv=svcOf(id);
  if(sv&&(S.canAdmin!==false||window.__DEMO_LOCAL)&&S.data.eleves.some(e=>e.service===id)&&S.termLoaded) return Object.assign(svcReport(sv),{maj:'',live:true});
  return (S.data.monRapport&&S.data.monRapport.id===id)?S.data.monRapport:(S.data.rapports||[]).find(r=>r.id===id)||null;
}
let svcUnsub=null;
function svcMine(){
  const a=myAcct(), id=a&&a.role==='service'?a.ref:'';
  if(!DB||S._svcFor===id) return;
  if(svcUnsub){try{svcUnsub();}catch(e){}svcUnsub=null;}S._svcFor=id;S.data.monRapport=null;
  if(!id) return;
  try{svcUnsub=DB.doc('rapports-service/'+id).onSnapshot(s=>{S.data.monRapport=s.exists?Object.assign({},s.data(),{id}):null;schedule();},()=>{});}catch(e){}
}
const svcCur=()=>{const a=myAcct();if(a&&a.role==='service') return a.ref;const L=svcList();return (L.find(s=>s.id===S.pg.svc)||L[0]||{}).id||'';};
function recruesPage(){
  const id=svcCur(), sv=svcOf(id), me=myAcct()&&myAcct().role==='service';
  if(!me||window.__DEMO_LOCAL) ensureTerm(yearStart());
  const pick=!me&&svcList().length>1?`<select id="svc-pick" aria-label="Service incendie">${svcList().map(s=>`<option value="${esc(s.id)}"${s.id===id?' selected':''}>${esc(s.nom)}</option>`).join('')}</select>`:'';
  const R=id?svcData(id):null;
  if(!id||(!R&&!sv)) return emptyBox('Aucun service incendie',me?'Votre compte n’est relié à aucun service. Écrivez à l’administration de l’école.':'Ajoutez les services incendie dans Formation › Services incendie.');
  if(!R) return `<div class="toolbar">${pick}</div>`+emptyBox('Rapport pas encore prêt','L’administration de l’école doit d’abord mettre à jour les rapports des services.');
  const E=R.eleves||[], pres=E.filter(x=>x.pres!=null), avg=pres.length?Math.round(pres.reduce((n,x)=>n+x.pres,0)/pres.length):null, ready=E.filter(x=>x.enpq!=='incomplet').length, due=(R.factures||[]).filter(f=>f.etat==='envoyee'||f.etat==='retard');
  const majT=R.maj?new Date(R.maj):null, majL=R.live?'À jour (calculé maintenant)':majT&&!isNaN(majT)?`Mis à jour le ${shortDate(majT)} à ${fmtT(majT.getHours()*60+majT.getMinutes())}`:'';
  const tb=`<div class="toolbar">${pick}<p class="summary u-m0">${pick?'':`<span>${esc(R.nom||(sv&&sv.nom)||'')}</span>`}${majL?`<span id="svc-maj">${esc(majL)}</span>`:''}</p><span class="grow"></span>${E.length?`<button class="btn" type="button" id="svc-print" data-act="svc-print">${icon('print')}Imprimer</button>`:''}</div>`;
  const cpS=opt('compta');
  const tiles=`<div class="xm-tiles" role="group" aria-label="Vos recrues"><div class="xm-tile"><span class="lbl">Recrues</span><b>${E.length}</b><small>à l’école cette année</small></div>
    <div class="xm-tile"><span class="lbl">Présence moyenne</span><b class="${avg!=null&&avg<(cfg().presWarn||90)?'warn':''}">${avg==null?'—':avg+' %'}</b><small>depuis la rentrée</small></div>
    <div class="xm-tile"><span class="lbl">Prêtes pour l’ENPQ</span><b>${ready}</b><small>sur ${E.length}</small></div>
    ${cpS?`<div class="xm-tile"><span class="lbl">Factures à payer</span><b class="${due.some(f=>f.etat==='retard')?'bad':''}">${due.length}</b><small>${due.length?fmtM(due.reduce((n,f)=>n+f.total-f.paye,0))+' à payer':'Tout est payé'}</small></div>`:''}</div>`;
  const rows=E.map(x=>`<tr><th scope="row">${esc(x.nom)}<small class="muted"> · ${esc(x.classe)}</small></th><td class="num">${svcPres(x)}</td><td class="num">${svcNote(x)}</td><td class="num">${x.grilles} / ${x.nGrilles}</td><td>${svcDossier(x)}</td></tr>`).join('');
  /* sur téléphone, une fiche par recrue au lieu du tableau qui défile */
  const cards=E.map(x=>`<li class="svc-c"><p class="svc-cn"><b>${esc(x.nom)}</b> <small class="muted">${esc(x.classe)}</small></p><dl class="svc-cd"><div><dt>Présence</dt><dd>${svcPres(x)}</dd></div><div><dt>Moyenne aux examens</dt><dd>${svcNote(x)}</dd></div><div><dt>Grilles pratiques</dt><dd>${x.grilles} / ${x.nGrilles}</dd></div><div><dt>Dossier</dt><dd>${svcDossier(x)}</dd></div></dl></li>`).join('');
  return tb+tiles+(E.length?`<div class="tbl-wrap svc-tw"><table class="tbl" id="svc-t"><thead><tr><th>Recrue</th><th class="num">Présence</th><th class="num">Moyenne aux examens</th><th class="num">Grilles pratiques</th><th>Dossier</th></tr></thead><tbody>${rows}</tbody></table></div><ul class="svc-cards" id="svc-cards">${cards}</ul>`:'<section class="panel"><p class="help">Aucune recrue de ce service cette année.</p></section>')
    +(!cpS?'':`<section class="panel u-mt14" id="svc-fact"><h2>Factures</h2>${(R.factures||[]).length?`<ul class="plist">${R.factures.map(f=>`<li><span><b>${esc(f.num)}</b><span class="muted sm"> · ${esc(f.date?shortDate(parse(f.date)):'')}${f.echeance?' · payable le '+esc(shortDate(parse(f.echeance))):''}</span></span><span>${esc(fmtM(f.total))} <span class="chip ${(cpS.invoiceStates[f.etat]||['off'])[0]}">${esc((cpS.invoiceStates[f.etat]||['',f.etat])[1])}</span></span></li>`).join('')}</ul>`:'<p class="help">Aucune facture.</p>'}</section>`);
}
/* Une recrue dans le rapport : présence (comptée comme rateOf : retards présents, absences motivées absentes, selon les réglages), note, dossier */
const svcPres=x=>`${x.pres==null?'—':x.pres+' %'}${[x.abs?pl(x.abs,'absence','absences'):'',x.mot?pl(x.mot,'absence motivée','absences motivées'):'',x.ret?pl(x.ret,'retard','retards'):''].filter(Boolean).map(t=>`<small class="muted"> · ${t}</small>`).join('')}`;
const svcNote=x=>`${x.note==null?'—':x.note+' %'}${x.todo?` <span class="chip warn">${x.todo} à reprendre</span>`:''}`;
function svcDossier(x){
  const L={inscrit:['info',accord(x,'Inscrit','Inscrite')+' à l’ENPQ'],pret:['ok',accord(x,'Prêt','Prête')+' pour l’ENPQ'],incomplet:['off','Dossier incomplet']}[x.enpq]||['off','—'];
  const q=x.enpq==='incomplet'&&(x.quoi||[]).length?`<small class="svc-q">Il manque : ${esc(x.quoi.join(', '))}.</small>`:'';
  return `<span class="chip ${L[0]}">${L[1]}</span>${q}${(x.certs||[]).length?`<small class="bad-t"> · ${esc(x.certs.join(', '))}</small>`:''}`;
}
/* Imprimer le rapport du service (le tableau, avec la date de mise à jour) */
async function svcPrint(){
  const id=svcCur(), R=id?svcData(id):null;if(!R) return;
  const E=R.eleves||[], m=R.maj?new Date(R.maj):new Date();
  const rows=E.map(x=>`<tr><td><b>${esc(x.nom)}</b><br>${esc(x.classe)}</td><td>${svcPres(x)}</td><td>${svcNote(x)}</td><td>${x.grilles} / ${x.nGrilles}</td><td>${svcDossier(x)}</td></tr>`).join('');
  await printDoc('Rapport · '+(R.nom||''),`<section class="pr-page">${prHead('Rapport des recrues',esc(R.nom||'')+' · à jour le '+esc(shortDate(m))+' '+m.getFullYear())}<table class="pr-t"><thead><tr><th>Recrue</th><th>Présence</th><th>Moyenne aux examens</th><th>Grilles pratiques</th><th>Dossier</th></tr></thead><tbody>${rows}</tbody></table>${prFoot()}</section>`,true,'rapport-'+prSlug(R.nom||'service'));
}
/* Formation › Services incendie (administration) */
function foServPage(){
  const L=svcList(), can=isAdmin()&&S.conn==='shared', R=S.data.rapports||[];
  if(can&&!S._svcAuto&&L.length&&S.termLoaded){S._svcAuto=true;setTimeout(()=>svcPublish(true),0);}
  ensureTerm(yearStart());
  const tb=`<div class="toolbar"><p class="summary u-m0"><span><b>${L.length}</b>${L.length>1?'services':'service'}</span><span><b>${S.data.eleves.filter(e=>e.service).length}</b>recrues</span></p><span class="grow"></span>
    ${can&&L.length?`<button class="btn" type="button" id="svc-pub" data-act="svc-pub">${icon('up')}Mettre à jour les rapports</button>`:''}${can?`<button class="btn primary" type="button" id="svc-new" data-act="svc-edit">${icon('plus')}Ajouter un service</button>`:''}</div>`;
  if(!L.length) return tb+emptyBox('Aucun service incendie','Ajoutez les villes et services incendie qui envoient des recrues. Avec un compte « Service incendie », chacun voit la présence, les résultats, le carnet et les factures de ses recrues seulement.');
  const accts=id=>(S.data.comptes||[]).filter(a=>a.role==='service'&&a.ref===id).length;
  const rows=L.map(s=>{const r=R.find(x=>x.id===s.id);return xRow('xm-sv',`data-act="svc-edit" data-id="${esc(s.id)}"`,`<div class="xm-t"><b>${esc(s.nom)}</b><small>${esc([s.contact,s.courriel].filter(Boolean).join(' · ')||'—')}</small></div><span class="xm-m">${pl(svcEls(s.id).length,'recrue','recrues')}</span><span class="xm-m">${pl(accts(s.id),'compte','comptes')}</span><span class="xm-m">${r&&r.maj?'Rapport '+esc(ago(r.maj)):'Rapport pas encore publié'}</span><div class="xm-end"><button class="btn sm ghost" type="button" data-act="svc-view" data-id="${esc(s.id)}">Voir son rapport</button></div>`,s.nom);}).join('');
  return tb+xList('xm-sv',[['Service'],['Recrues'],['Comptes'],['Rapport'],['','r',1]],rows)+`<p class="help u-mt8">Pour donner l’accès : Comptes › Nouveau compte, rôle « Service incendie ». Les factures sont celles dont le client porte le nom du service.</p>`;
}
function foServDrawer(d){
  const s=d.id?svcOf(d.id):null;if(d.id&&!s) return goneHTML('Service');
  const x=s||{}, mine=new Set(S.data.eleves.filter(e=>d.id&&e.service===d.id).map(e=>e.id));
  return dTop(s?'Service incendie':'Nouveau service',s?esc(s.nom):'Ville ou service qui envoie des recrues')+`<form class="dr-body" data-form="svc" novalidate>
    <label class="field"><span>Nom</span><input id="sv-n" maxlength="80" value="${esc(x.nom||'')}" placeholder="Ex. Ville de Saint-Jérôme, service incendie" autocomplete="off"></label>
    <div class="grid2"><label class="field"><span>Personne-ressource</span><input id="sv-c" maxlength="60" value="${esc(x.contact||'')}" autocomplete="off"></label><label class="field"><span>Courriel</span><input id="sv-m" type="email" maxlength="80" value="${esc(x.courriel||'')}" autocomplete="off"></label></div>
    <h3 class="sb-h3">Ses recrues</h3>${groups().map(g=>{const els=studentsOf(g.id);return els.length?`<p class="sb-h3 sm muted">${esc(g.nom)}</p><div class="ck-grid">${els.map(e=>{const o=e.service&&e.service!==d.id?svcOf(e.service):null;return `<label class="ck"><input type="checkbox" name="sv-el" value="${esc(e.id)}"${mine.has(e.id)?' checked':''}> <span>${esc(e.nom)}${o?` <small class="muted">(${esc(o.nom)})</small>`:''}</span></label>`;}).join('')}</div>`:'';}).join('')}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
    <div class="dr-foot"><button class="btn primary" type="submit" id="sv-save"${dis()}>Enregistrer</button>${s?(d.ask?`<button class="btn danger" type="button" id="sv-del-yes" data-act="svc-del-yes">Supprimer le service</button><button class="btn ghost" type="button" data-act="fo-ask-no">Annuler</button>`:'<button class="btn ghost" type="button" data-act="fo-ask">Supprimer</button>'):''}</div></form>`;
}
async function svcSave(f){
  const d=S.dr, v=id=>String(($('#'+id)||{}).value||'').trim(), nom=v('sv-n');
  if(!nom){d.err='Indiquez le nom du service.';renderDrawer();return;}
  const id=d.id||foId('s'), c=configDoc(), fo=Object.assign({},c.formation||{}), L=(fo.services||[]).filter(s=>s.id!==id);
  L.push({id,nom,contact:v('sv-c'),courriel:v('sv-m')});L.sort((a,b)=>collator.compare(a.nom,b.nom));fo.services=L;c.formation=fo;
  const want=new Set([...f.querySelectorAll('input[name=sv-el]:checked')].map(i=>i.value)), fns=[cfgJob(c)];
  for(const e of S.data.eleves){if(want.has(e.id)&&e.service!==id)fns.push(()=>col('eleves').doc(e.id).update({service:id}));else if(!want.has(e.id)&&e.service===id)fns.push(()=>col('eleves').doc(e.id).update({service:''}));}
  S.dr=null;S._svcAuto=false;
  if(await runAll(fns,d.id?'Service enregistré':'Service ajouté')) logEv('formation',(d.id?'a modifié':'a ajouté')+' le service incendie « '+nom+' »');
}
async function svcDel(){
  const d=S.dr;if(!d||S.busy) return;
  const c=configDoc(), fo=Object.assign({},c.formation||{});fo.services=(fo.services||[]).filter(s=>s.id!==d.id);c.formation=fo;
  const fns=[cfgJob(c),()=>col('rapports-service').doc(d.id).delete()].concat(S.data.eleves.filter(e=>e.service===d.id).map(e=>()=>col('eleves').doc(e.id).update({service:''})));
  S.dr=null;await runAll(fns,'Service supprimé');
}
/* Publier les rapports : un document par service ; seulement ce qui a changé (auto : sans message) */
async function svcPublish(auto){
  if(!isAdmin()||S.conn!=='shared'||S.archive||S.busy) return;
  const R=S.data.rapports||[], now=new Date().toISOString(), fns=[];
  for(const s of svcList()){const r=svcReport(s), old=R.find(x=>x.id===s.id), same=old&&JSON.stringify({nom:old.nom,eleves:old.eleves,factures:old.factures})===JSON.stringify(r);if(!same)fns.push(()=>col('rapports-service').doc(s.id).set(Object.assign(r,{maj:now})));}
  for(const o of R) if(!svcOf(o.id)) fns.push(()=>col('rapports-service').doc(o.id).delete());
  if(!fns.length){if(!auto)toast('Les rapports sont déjà à jour.');return;}
  if(auto){for(const f of fns){try{await f();}catch(e){}}return;}
  await runAll(fns,pl(fns.length,'rapport mis à jour','rapports mis à jour'));
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!/^svc-/.test(b.dataset.act))return;
  switch(b.dataset.act){
    case 'svc-edit':openDrawer({kind:'fo',mode:'serv',id:b.dataset.id||''});break;
    case 'svc-del-yes':await svcDel();break;
    case 'svc-pub':await svcPublish(false);break;
    case 'svc-print':await svcPrint();break;
    case 'svc-view':S.role='service';S.page='recrues';S.pg={svc:b.dataset.id};S.dr=null;savePrefs();render();window.scrollTo({top:0});break;
  }
});
document.addEventListener('submit',async e=>{if(e.target.dataset.form!=='svc')return;e.preventDefault();if(!S.busy)await svcSave(e.target);});
document.addEventListener('change',e=>{if(e.target.id==='svc-pick'){S.pg.svc=e.target.value;render();}});
/* ---------- Locaux et équipements (salles, camions, tour, bassin…) ----------
   Le catalogue est dans config/ecole.ressources : { id, nom, type } — type : local | equip.
   Chaque cours d’un module peut en demander (cours[].ress), pour toutes les classes ; une séance peut avoir les siens (x.ress).
   Deux séances au même moment avec le même local ou équipement sont en conflit, sauf si c’est le même module
   (les classes sont alors réunies), comme pour les enseignants. */
const RES_T={local:'Local',equip:'Équipement'};
const ressCat=()=>(cfg().ressources||[]).concat(opt('stock')?opt('stock').resources():[]);
const ressAll=()=>ressCat().slice().sort((a,b)=>(a.type===b.type?0:a.type==='local'?-1:1)||collator.compare(a.nom||'',b.nom||''));
const ressName=id=>{const r=ressCat().find(x=>x.id===id);return r?r.nom:'';};
const ressNames=ids=>ids.map(ressName).filter(Boolean).join(', ');
function ressOf(s){
  if(!s||s.kind!=='cours'||!ressCat().length) return [];
  const x=s.extra||{};
  if(Array.isArray(x.ress)) return x.ress.filter(ressName);
  const out=[];for(const c of xCours(modOf(s.c),x)) for(const id of c.ress||[]) if(ressName(id)&&!out.includes(id)) out.push(id);
  return out;
}
function ressClash(s){
  const mine=ressOf(s);if(!mine.length||s.cancelled) return [];
  const out=[];
  for(const o of sessionsOn(s.date)){
    if(o.key===s.key||o.cancelled||o.kind!=='cours'||!(o.start<s.end&&s.start<o.end)||sameMod(o.c,s.c)) continue;
    const theirs=ressOf(o);for(const id of mine) if(theirs.includes(id)) out.push({id,o});
  }
  return out;
}
const ressClashLbl=cl=>{const types=new Set(cl.map(x=>(ressCat().find(r=>r.id===x.id)||{}).type));return types.size===1&&types.has('local')?'Conflit de local':types.size===1?'Conflit d’équipement':'Conflit de local et d’équipement';};
/* Cases à cocher des locaux et équipements (dans la fenêtre d’une séance, ou pour un cours du module) */
const ressPicks=(ids,attrs)=>ressAll().map(r=>`<label class="pk"><input type="checkbox" value="${esc(r.id)}" ${attrs}${ids.includes(r.id)?' checked':''}${dis()}><span>${esc(r.nom)}<small>${RES_T[r.type]||''}</small></span></label>`).join('');
/* Dans la fenêtre d’une séance : ce qu’elle utilise, les conflits, et la modification pour cette séance seulement */
function ressBoxHTML(s){
  const all=ressAll(), ids=ressOf(s);
  if(!all.length) return '';
  const cl=isPast(s)?[]:ressClash(s), can=isAdmin()&&S.conn==='shared'&&!!s.extra, own=Array.isArray((s.extra||{}).ress), ed=!!(S.dr&&S.dr.ressEd)&&can;
  const li=ids.map(id=>{const c=cl.filter(x=>x.id===id), sk=(ressCat().find(r=>r.id===id)||{}).stk, hs=sk&&(sk.statut==='hs'||sk.statut==='maint');return `<li><span class="chip ${c.length||hs?'bad':'off'}">${esc(ressName(id))}</span>${hs?`<span class="bad-t">${sk.statut==='hs'?'hors service':'en maintenance'}</span>`:''}${c.length?`<span class="bad-t">aussi pour ${esc(c.map(x=>gName(x.o.grp)+(x.o.c.code?' ('+x.o.c.code+')':'')).join(', '))} à ce moment</span>`:''}</li>`;}).join('');
  return `<section class="af-box" id="rs-box"><div class="af-box-h"><h3 class="sb-h3">Locaux et équipements${cl.length?' <span class="chip bad" id="rs-clash">Conflit</span>':''}</h3>${can?`<button class="btn sm ghost" type="button" id="rs-edit" data-act="rs-edit">${ed?'Terminer':'Modifier'}</button>`:''}</div>
    ${ids.length?`<ul class="rs-list">${li}</ul>`:'<p class="help" id="rs-none">Aucun pour cette séance.</p>'}
    ${ed?`<div class="pk-list u-mt10" id="rs-picks">${ressPicks(ids,`data-rs="1" ${sAt(s)}`)}</div>${own&&linkedX(s)?`<div class="row u-mt8"><button class="btn sm ghost" type="button" id="rs-reset" data-act="rs-reset" ${sAt(s)}${dis()}>Revenir à ceux du cours du module</button></div>`:''}`
      :!own&&ids.length&&linkedX(s)?'<p class="help u-mt6">Selon le cours du module.</p>':own&&linkedX(s)?'<p class="help u-mt6">Choisis pour cette séance seulement.</p>':''}</section>`;
}
/* Enregistre les locaux et équipements d’une séance (null : revenir à ceux du cours du module) */
async function saveSessRess(s,ids){
  const c=byId(S.data.cours,s.c.id);if(!c||!s.extra||S.busy) return false;
  const doc=courseDoc(c), x=doc.extras.find(e=>e.id===s.extra.id);if(!x) return false;
  if(ids) x.ress=ids; else delete x.ress;
  S.busy=true;renderDrawer();
  const ok=await write(()=>putCours(c.id,doc),ids?'Locaux et équipements enregistrés':'Locaux et équipements du module repris');
  S.busy=false;render();
  return ok;
}
/* Paramètres : la liste des locaux et des équipements de l’école */
function ressPanel(){
  const all=ressAll().filter(r=>!r.stk), can=isAdmin()&&S.conn==='shared';
  const used=id=>comps().some(k=>(k.cours||[]).some(c=>(c.ress||[]).includes(id)));
  return `<section class="dr-sec" id="p-ress"><h2 class="sec-title">Locaux et équipements</h2>
    <p class="help">Les salles, camions, tours ou bassins que les séances se partagent. On les relie aux cours dans le menu Modules ; deux séances qui veulent le même au même moment sont signalées.</p>
    ${all.length?`<ul class="plist u-mt8" id="p-ress-list">${all.map(r=>`<li><span><b>${esc(r.nom)}</b> <span class="muted sm">${RES_T[r.type]||''}${used(r.id)?' · relié à des cours':''}</span></span>${can?`<button type="button" class="x" data-act="p-del-res" data-id="${esc(r.id)}" aria-label="${esc('Retirer '+r.nom)}" title="Retirer"${dis()}>×</button>`:''}</li>`).join('')}</ul>`:''}
    ${can?`<form class="inline-add u-mt10" data-form="p-add-res"><label class="field u-f2-200"><span>Nom</span><input id="p-rnom" maxlength="50" autocomplete="off" placeholder="Ex. Tour d’entraînement"></label><label class="field u-f0-160"><span>Type</span><select id="p-rtype"><option value="equip">Équipement</option><option value="local">Local</option></select></label><button class="btn" type="submit"${dis()}>Ajouter</button></form>`:''}</section>`;
}

/* ---------- Import : liste d’élèves, copie de l’horaire d’une classe ----------
   Liste d’élèves collée ou lue d’un fichier, une ligne par élève. Colonnes séparées par une tabulation (cellules copiées
   d’Excel), un point-virgule ou une virgule : numéro, nom (ou prénom et nom), courriel, téléphone.
   Une première ligne de titres est reconnue ; sans titres, on devine chaque case. */
function csvCells(line,sep){
  const out=[];let cur='', q=false;
  for(let i=0;i<line.length;i++){const ch=line[i];
    if(q){if(ch==='"'){if(line[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=ch;}
    else if(ch==='"'&&!cur) q=true;
    else if(ch===sep){out.push(cur);cur='';}
    else cur+=ch;}
  out.push(cur);
  return out.map(c=>c.replace(/\s+/g,' ').trim());
}
function parseStudents(text){
  const lines=String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).slice(0,400);
  if(!lines.length) return [];
  const count=ch=>lines.slice(0,10).reduce((n,l)=>n+l.split(ch).length-1,0), sep=count('\t')?'\t':count(';')?';':count(',')?',':null;
  let rows=lines.map(l=>sep?csvCells(l,sep):[l.replace(/\s+/g,' ').trim()]), map=null;
  const H={numero:/^(n[°ºo]\.?|no\.?|num[ée]ro|#|matricule)$/i,prenom:/^pr[ée]nom$/i,nom:/^(nom|nom de famille|[ée]l[èe]ve|nom complet)$/i,courriel:/^(courriel|e-?mail|adresse courriel)$/i,telephone:/^(t[ée]l[ée]phone|t[ée]l\.?|cellulaire)$/i};
  const head=rows[0].map(c=>Object.keys(H).find(k=>H[k].test(c))||'');
  if(head.includes('nom')||head.includes('prenom')){map=head;rows=rows.slice(1);}
  return rows.map(r=>{
    const o={nom:'',numero:null,courriel:'',telephone:''}, names=[];let pre='';
    r.forEach((c,i)=>{
      if(!c) return;
      const k=map?map[i]:/^\d{1,3}$/.test(c)&&o.numero==null?'numero':/@/.test(c)?'courriel':/^[\d\s().+-]{7,}$/.test(c)?'telephone':'nom';
      if(k==='numero'){const n=parseInt(c,10);if(n>0)o.numero=n;}
      else if(k==='prenom') pre=c;
      else if(k==='nom') names.push(c);
      else if(k==='courriel') o.courriel=c;
      else if(k==='telephone') o.telephone=c;
    });
    o.nom=(pre?pre+' ':'')+names.join(' ');
    return o;
  }).filter(o=>o.nom.trim());
}
/* Lit un fichier texte ; un CSV enregistré par Excel sous Windows n’est pas en UTF-8 : on le relit alors en Windows-1252 */
function readTextFile(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();r.onerror=()=>rej(r.error);
    r.onload=()=>{const t=String(r.result||'');if(!t.includes(String.fromCharCode(0xFFFD))){res(t);return;}const r2=new FileReader();r2.onerror=()=>res(t);r2.onload=()=>res(String(r2.result||''));r2.readAsText(file,'windows-1252');};
    r.readAsText(file);
  });
}
/* Copie de l’horaire d’une classe vers une autre : la première journée de classe de la source tombe à la date choisie,
   et les journées suivantes se suivent dans le même ordre, en sautant les fins de semaine et les congés.
   Les séances annulées, les présences et les résultats ne sont pas copiés. */
function copyPlan(src,dst,start){
  const items=[], schoolDay=ds=>{const j=parse(ds).getDay();return j!==0&&j!==6&&!offDay(ds);};
  for(const c of S.data.cours.filter(c=>c.groupe===src)) for(const x of datedOf(c)) if(!(c.annulees||[]).includes(`${x.date}@${x.id}`)&&schoolDay(x.date)) items.push({c,x});
  if(!items.length||!start) return {n:0,items:[]};
  items.sort((a,b)=>a.x.date.localeCompare(b.x.date)||String(a.x.debut).localeCompare(String(b.x.debut)));
  const first=items[0].x.date, last=items[items.length-1].x.date, from=[], to=[];
  for(let d=parse(first),n=0;iso(d)<=last&&n<800;d=addDays(d,1),n++) if(schoolDay(iso(d))) from.push(iso(d));
  for(let d=parse(start),n=0;to.length<from.length&&n<800;d=addDays(d,1),n++) if(schoolDay(iso(d))) to.push(iso(d));
  const map=new Map(from.map((ds,i)=>[ds,to[i]||'']));
  let out=0, clash=0;const keep=[];
  for(const it of items){
    const nd=map.get(it.x.date);
    if(!nd){out++;continue;}
    const a=toMin(it.x.debut), b=toMin(it.x.fin);
    if(sessionsOn(nd).some(s=>s.grp===dst&&!s.cancelled&&s.start<b&&a<s.end)){clash++;continue;}
    keep.push(Object.assign({nd},it));
  }
  return {n:keep.length,items:keep,out,clash,first,last,from:keep.length?keep[0].nd:'',to:keep.length?keep[keep.length-1].nd:''};
}
async function copySchedule(src,dst,start){
  const P=copyPlan(src,dst,start);if(!P.n) return false;
  const bySrc=new Map();for(const it of P.items){if(!bySrc.has(it.c.id))bySrc.set(it.c.id,{c:it.c,xs:[]});bySrc.get(it.c.id).xs.push(it);}
  const jobs=[];
  for(const {c,xs} of bySrc.values()){
    const mk=modKey(c), t0=mk!=null?S.data.cours.find(o=>o.groupe===dst&&modKey(o)===mk):S.data.cours.find(o=>o.groupe===dst&&modKey(o)==null&&String(o.titre||'').trim().toLowerCase()===String(c.titre||'').trim().toLowerCase());
    const doc=t0?courseDoc(t0):{titre:c.titre,code:c.code||'',couleur:+c.couleur||0,groupe:dst,enseignant:mk!=null?'':principalOf(dst),salle:c.salle||'',du:'',au:'',heures:c.heures||null,creneaux:[],annulees:[],extras:[]};
    const used=new Set(doc.extras.map(x=>x.id));
    for(const {x,nd} of xs){
      let id='a'+nd.replace(/-/g,'')+(toMin(x.debut)<720?'am':'pm');while(used.has(id)) id+=Math.random().toString(36).slice(2,4);
      used.add(id);
      const o={id,date:nd,debut:x.debut,fin:x.fin,tags:(x.tags||[]).filter(t=>!CHORE_TAGS.has(t)),label:x.label||''};
      for(const k of ['minutes','cours','examens','requis','salle']) if(x[k]!=null&&x[k]!=='') o[k]=JSON.parse(JSON.stringify(x[k]));
      doc.extras.push(o);
    }
    const id=t0?t0.id:genId('c');
    jobs.push(()=>putCours(id,doc));
  }
  const ok=await runAll(jobs,`${pl(P.n,'séance copiée','séances copiées')} vers ${gName(dst)}`);
  if(ok) logEv('horaire',`a copié l’horaire de ${gName(src)} vers ${gName(dst)}`,`${pl(P.n,'séance','séances')}, à partir du ${longDate(parse(P.from))}`);
  return ok;
}

function copyPanel(g){
  const st=S.pg, others=groups().filter(x=>x.id!==g.id&&S.data.cours.some(c=>c.groupe===x.id&&datedOf(c).length)), src=others.some(x=>x.id===st.cps)?st.cps:'', P=src&&st.cpd?copyPlan(src,g.id,st.cpd):null;
  const d=ds=>longDate(parse(ds));
  const info=!others.length?'Aucune autre classe n’a d’horaire à copier.':!P?'Choisissez la classe à copier et la première journée de classe.'
    :!P.n?'Aucune séance ne peut être copiée à partir de cette date.'
    :`${pl(P.n,'séance','séances')} de ${esc(gName(src))} (du ${esc(d(P.first))} au ${esc(d(P.last))}) ${P.n>1?'seront copiées':'sera copiée'} du ${esc(d(P.from))} au ${esc(d(P.to))}, dans le même ordre, en sautant les fins de semaine et les congés.${P.out?` ${pl(P.out,'séance tombe','séances tombent')} après la fin de l’année scolaire et ne ${P.out>1?'seront pas copiées':'sera pas copiée'}.`:''}${P.clash?` ${pl(P.clash,'séance est ignorée','séances sont ignorées')} : ${esc(g.nom)} a déjà quelque chose à ce moment-là.`:''} Les présences et les résultats ne sont pas copiés.`;
  return `<div class="cp-box" id="cp-box"><h3 class="fiche-h3">Copier l’horaire d’une autre classe</h3><form class="inline-add" data-form="cp-go" data-g="${esc(g.id)}">
      <label class="field u-f0-220"><span>Classe à copier</span><select id="cp-src" data-cp="src"${others.length?'':' disabled'}><option value="">Choisir…</option>${others.map(x=>`<option value="${esc(x.id)}"${x.id===src?' selected':''}>${esc(x.nom)}</option>`).join('')}</select></label>
      <label class="field u-f0-220"><span>Première journée de ${esc(g.nom)}</span><input type="date" id="cp-date" data-cp="date" data-f="cpd" value="${esc(st.cpd||'')}"></label>
      <button class="btn primary" type="submit" id="cp-go"${P&&P.n?dis():' disabled'}>${P&&P.n?'Copier '+pl(P.n,'séance','séances'):'Copier'}</button></form>
    <p class="help u-mt8" id="cp-info">${info}</p></div>`;
}

/* ---------- Historique : qui a fait quoi, et quand ----------
   journal/<AAAA-MM-JJ> : un document par jour, où chaque action est une entrée de « ev » (la base ne grossit pas d’un
   document par clic, et un jour reste loin de la limite d’un document ; les anciens documents AAAA-MM d’un mois se lisent
   encore). Le personnel ajoute des entrées sans pouvoir modifier ni effacer les autres (firestore.rules). Entrée : { le, par,
   role, cat, txt, obj, seance, date, groupe } — cat : horaire | aff | module | formation. L’écriture ne bloque ni ne fait
   échouer l’action elle-même. */
const sObj=s=>`${s.c.code?s.c.code+' ':''}${s.c.titre} · ${gName(s.grp)}, ${dayLabel(parse(s.date)).toLowerCase()}`;
async function logEv(cat,txt,obj,s){
  if(!DB) return;
  try{
    const now=new Date(), id=iso(now);
    const ev={le:now.toISOString(),par:whoAmI(),role:S.role,cat,txt,obj:obj||''};
    if(s){ev.seance=s.key;ev.date=s.date;ev.groupe=s.grp||'';}
    const body={ev:{[now.getTime().toString(36)+Math.random().toString(36).slice(2,5)]:ev}}, ref=col('journal').doc(id);
    try{await ref.update(body);}
    catch(e){
      /* le document du jour n’existe pas encore : on le crée (jamais d’écrasement d’un jour existant) */
      if(!e||e.code!=='invalid_argument') return;
      const snap=await ref.get();if(!snap.exists) await ref.set(body);
    }
  }catch(e){}
}
function ensureJournal(){
  if(!DB||S.jrSub) return;S.jrSub=true;
  try{col('journal').onSnapshot(q=>{LIVE().journal=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));S.jrLoaded=true;schedule();},()=>{S.jrLoaded=true;schedule();});}
  catch(e){S.jrLoaded=true;}
}
const JR_CAT={horaire:['info','Horaire'],aff:['warn','Affectations'],module:['k5','Modules'],formation:['k2','Formation']};
function historyPage(){
  ensureJournal();
  const st=S.pg, f=JR_CAT[st.jc]?st.jc:'', q=String(st.jq||'').trim().toLowerCase(), lim=+st.jl||60, all=[];
  for(const d of S.data.journal||[]) for(const [id,e] of Object.entries(d.ev||{})) if(e&&e.le&&JR_CAT[e.cat]) all.push(Object.assign({id},e));
  all.sort((a,b)=>b.le.localeCompare(a.le));
  const cnt={horaire:0,aff:0,module:0,formation:0};for(const e of all) cnt[e.cat]++;
  const list=all.filter(e=>(!f||e.cat===f)&&(!q||`${e.par} ${e.txt} ${e.obj}`.toLowerCase().includes(q)));
  const seg=`<div class="seg" role="group" aria-label="Filtrer">${[['','Tout',all.length],['horaire','Horaire',cnt.horaire],['aff','Affectations',cnt.aff],['module','Modules',cnt.module],['formation','Formation',cnt.formation]].map(([k,l,n])=>`<button type="button" id="jr-f-${k||'all'}" data-act="pg-set" data-k="jc" data-v="${k}" aria-pressed="${f===k}">${l} · ${n}</button>`).join('')}</div>`;
  const tb=`<div class="toolbar">${seg}<span class="grow"></span><input class="search" id="jr-q" type="search" placeholder="Rechercher une personne, un module…" aria-label="Rechercher dans l’historique" autocomplete="off" value="${esc(st.jq||'')}"></div>`;
  if(!S.jrLoaded) return tb+'<section class="panel"><p class="help">Chargement de l’historique…</p></section>';
  if(!all.length) return tb+emptyBox('Rien dans l’historique pour l’instant','Les séances annulées, déplacées, ajoutées ou supprimées, les candidatures et les attributions s’inscrivent ici, avec le nom de la personne et l’heure.');
  if(!list.length) return tb+'<section class="panel"><p class="help">Aucune action ne correspond.</p></section>';
  const rows=list.slice(0,lim).map(e=>{const d=new Date(e.le), s=e.seance&&e.date?findSess(e.date,e.seance):null;
    return xRow('xm-jr',s?`data-act="sess-at" ${sAt(s)}`:'',`<span class="jr-w"><b>${dn(d)} ${esc(fMonthS.format(d))}</b><small>${pad(d.getHours())} h ${pad(d.getMinutes())}</small></span><div class="xm-t"><b>${esc(e.par||'Quelqu’un')} ${esc(e.txt)}</b>${e.obj?`<small>${esc(e.obj)}</small>`:''}</div><div class="xm-end"><span class="chip ${JR_CAT[e.cat][0]}">${JR_CAT[e.cat][1]}</span></div>`,`${e.par} ${e.txt} ${e.obj}`);}).join('');
  return tb+xList('xm-jr',[['Quand','',1],['Action'],['','r']],rows)+(list.length>lim?`<div class="row u-mt12"><button class="btn" type="button" id="jr-more" data-act="pg-set" data-k="jl" data-v="${lim+60}">Afficher plus (${list.length-lim})</button></div>`:'');
}

/* ---------- Notifications (la cloche) ----------
   Rien de plus n’est enregistré : la liste se déduit de ce que la personne peut déjà lire — ses candidatures,
   les demandes de remplacement, les séances annulées. Ce qui a été vu est noté dans le navigateur.
   Le courriel viendra avec la connexion Firebase (il faut un serveur pour l’envoyer). */
const whoAmI=()=>(S.me&&S.me.name)||'';
const ago=t=>{if(!t)return '';const m=Math.round((Date.now()-new Date(t).getTime())/60000);if(isNaN(m))return '';if(m<1)return 'à l’instant';if(m<60)return `il y a ${m} min`;const h=Math.round(m/60);if(h<24)return `il y a ${h} h`;const d=Math.round(h/24);return d===1?'hier':d<14?`il y a ${d} jours`:shortDate(new Date(t));};
let _nf=null;
function notifs(){
  const D=S.data, who=S.role==='teacher'?S.teacher:S.role==='student'?S.group:'', day=todayISO(), k=S.role+'|'+who+'|'+day+'|'+new Date().getHours();
  if(_nf&&_nf.c===D.cours&&_nf.a===D.candidatures&&_nf.r===D.remplacements&&_nf.g===D.config&&_nf.st===D.stock&&_nf.cp===D.compta&&_nf.ev===D.evals&&_nf.ce===D.certs&&_nf.bl===D.blancs&&_nf.tt===D.tentatives&&_nf.p===D.presences&&_nf.pt===D.presTerm&&_nf.rs===D.resultats&&_nf.x===D.examens&&_nf.el===D.eleves&&_nf.k===k) return _nf.out;
  const out=[], recent=iso(addDays(new Date(),-7));
  const info=(date,key)=>{const s=findSess(date,key);return s?{s,txt:`${s.c.code?s.c.code+' ':''}${s.c.titre} · ${gName(s.grp)}, ${dayLabel(parse(s.date)).toLowerCase()}`}:null;};
  /* séances annulées à venir : pour l’enseignant qui les donnait, ou pour la classe */
  const cancelled=(match,pre)=>{
    for(const c of D.cours) for(const tag of c.annulees||[]){
      const [date,sid]=String(tag).split('@');if(!sid||date<day) continue;
      const x=info(date,`${c.id}_${sid}_${date}`);if(!x||!x.s.cancelled||x.s.movedX||!match(x.s)) continue;
      const a=(c.annule||{})[tag]||{};
      out.push({id:`a:${pre}:${x.s.key}`,t:a.le||'',tone:'bad',title:W('Séance annulée','Cours annulé'),text:x.txt+'.',go:{k:'sess',key:x.s.key,date}});
    }
  };
  if(S.role==='teacher'&&who){
    if(nfOn('aff')) for(const d of D.candidatures){
      if(d.enseignant!==who||d.date<recent) continue;
      const T={approuve:d.par==='admin'?['ok','Séance attribuée','Vous donnez ']:['ok','Candidature approuvée','Vous donnez '],refuse:['bad','Candidature refusée','Pour '],retire:['warn','Séance retirée','Vous ne donnez plus ']}[d.statut], x=T&&info(d.date,d.seance);
      if(x) out.push({id:`c:${d.id}:${d.statut}`,t:d.maj||'',tone:T[0],title:T[1],text:T[2]+x.txt+'.',go:{k:'mes',tab:d.statut==='approuve'?'mine':'open'}});
    }
    if(nfOn('annulT')) cancelled(s=>(s.tch||[]).includes(who),'t:'+who);
  }else if(S.role==='student'&&who){if(nfOn('annulE')) cancelled(s=>s.grp===who,'g:'+who);}
  else if(S.role==='admin'){
    if(nfOn('remp')) for(const d of D.remplacements){
      if(d.date<day) continue;const x=info(d.date,d.seance);
      if(x&&!x.s.cancelled&&(x.s.tch||[]).includes(d.enseignant)) out.push({id:`r:${d.id}`,t:d.maj||'',tone:'warn',title:'Remplacement demandé',text:`${tName(d.enseignant)} · ${x.txt}.${d.motif?' Raison : '+d.motif:''}`,go:{k:'aff',tab:'remp'}});
    }
    if(nfOn('cand')) for(const d of D.candidatures){
      if(d.statut!=='attente'||d.date<day) continue;const x=info(d.date,d.seance);
      if(x&&!x.s.cancelled&&byId(D.enseignants,d.enseignant)) out.push({id:`c:${d.id}:attente`,t:d.maj||'',tone:'info',title:'Nouvelle candidature',text:`${tName(d.enseignant)} · ${x.txt}.`,go:{k:'aff',tab:'cand'}});
    }
  }
  /* présences en retard (cette semaine), séances à combler (14 jours), examens sans résultats : un élément par sorte, avec le nombre */
  if(S.role==='admin'||(S.role==='teacher'&&who)){
    const late=nfOn(S.role==='admin'?'retard':'retardT')&&(S.role==='admin'||permOn('pres'))?lateSess():[];
    if(late.length) out.push({id:`late:${who}:${late.length}:${day}`,t:day+'T07:00',tone:'warn',title:'Présences en retard',text:`${pl(late.length,W('séance passée','cours passé'),W('séances passées','cours passés'))} cette semaine sans les présences.`,go:late.length===1?{k:'sess',key:late[0].key,date:late[0].date}:{k:'nav',page:S.role==='admin'?'classes':'calendar'}});
  }
  if(S.role==='admin'&&nfOn('combler')){
    const n=upcomingSessions(14).filter(s=>staffing(s).open>0).length;
    if(n) out.push({id:`comb:${n}:${day}`,t:day+'T07:00',tone:'warn',title:W('Séances à combler','Cours à combler'),text:`${pl(n,W('séance cherche','cours cherche'),W('séances cherchent','cours cherchent'))} encore un enseignant d’ici 14 jours.`,go:{k:'aff',tab:'open',hz:14}});
  }
  if(S.role==='teacher'&&who&&nfOn('notesT')&&permOn('notes')){
    const xs=examsNoRes(who);
    if(xs.length) out.push({id:`nores:${who}:${xs.length}:${day}`,t:day+'T07:00',tone:'warn',title:'Résultats à entrer',text:`${pl(xs.length,'examen passé','examens passés')} sans tous les résultats.`,go:xs.length===1&&xs[0].fromSess?{k:'xres',key:xs[0].key}:{k:'nav',page:'examens'}});
  }
  for(const o of optAll()) if(o.notifs) out.push(...o.notifs(D,day,who));
  out.push(...foNotifs());
  out.push(...annNotifs());
  /* l’importance d’abord (urgent, à surveiller, puis le reste), puis la date */
  const rank=x=>x.tone==='bad'?0:x.tone==='warn'?1:2;
  out.sort((a,b)=>rank(a)-rank(b)||(b.t||'').localeCompare(a.t||''));
  _nf={c:D.cours,a:D.candidatures,r:D.remplacements,g:D.config,st:D.stock,cp:D.compta,ev:D.evals,ce:D.certs,bl:D.blancs,tt:D.tentatives,p:D.presences,pt:D.presTerm,rs:D.resultats,x:D.examens,el:D.eleves,k,out};
  return out;
}
const nfNew=()=>{const seen=new Set(S.nfSeen||[]);return notifs().filter(n=>!seen.has(n.id));};
function bellHTML(){
  if(S.conn!=='shared'||!allLoaded()) return '';
  const n=nfNew().length;
  return `<button type="button" class="bell" id="nf-bell" data-act="nf-open" aria-label="${n?pl(n,'nouvelle notification','nouvelles notifications'):'Notifications'}" title="Notifications">${icon('bell')}${n?`<i class="bell-n" id="nf-n">${n>9?'9+':n}</i>`:''}</button>`;
}
function notifDrawer(){
  const d=S.dr, list=notifs(), fresh=new Set(d.fresh||[]), n=list.filter(x=>fresh.has(x.id)).length;
  const empty=S.role==='admin'?'Les demandes de remplacement, les nouvelles candidatures, les présences en retard et les séances à combler apparaîtront ici.':S.role==='teacher'?'Vos candidatures approuvées ou refusées, vos séances annulées, vos présences en retard et les résultats à entrer apparaîtront ici.':'Les séances annulées de votre classe apparaîtront ici.';
  const rows=list.map((x,i)=>`<li><button type="button" class="nf-row${fresh.has(x.id)?' new':''}" data-act="nf-go" data-i="${i}"><span class="nf-h"><span class="chip ${x.tone}">${esc(x.title)}</span><small>${esc(ago(x.t))}</small></span><span class="nf-tx">${esc(x.text)}</span></button></li>`).join('');
  return dTop('Notifications',!list.length?'Rien pour l’instant':n?pl(n,'nouvelle','nouvelles'):'Tout est vu','')
    +`<div class="dr-body">${list.length?`<ul class="nf-list">${rows}</ul>`:`<p class="help">${empty}</p>`}</div>`;
}

/* ---------- Agenda du téléphone : l’horaire en fichier iCalendar (.ics, RFC 5545) ----------
   « Ajouter à mon agenda (.ics) » remet un fichier que l’agenda du téléphone, Outlook ou Google Agenda importe :
   les séances à venir (à partir d’aujourd’hui, jusqu’à la fin de l’année scolaire) de l’enseignant (Mon horaire),
   de la classe de l’élève (onglet Horaire de son espace) ou, pour l’administration, de la classe ou de l’enseignant
   choisi dans le calendrier. Les séances annulées n’y sont pas ; un examen inscrit à part (sans séance) y est.
   - UID stable par séance : <cours>-<séance>@pompiernote pour une séance datée (son identifiant ne change jamais, même
     déplacée), <cours>-<créneau>-<date> pour un créneau de la semaine, examen-<id> pour un examen. Réimporter le fichier
     met donc l’événement à jour au lieu de le doubler.
   - Les heures sont celles de l’école : DTSTART;TZID=America/Montreal, avec la définition du fuseau (VTIMEZONE) :
     heure avancée (−4 h) du deuxième dimanche de mars au premier dimanche de novembre, heure normale (−5 h) sinon.
   - Le texte est échappé (\ ; , et retours de ligne), les lignes sont coupées à 75 octets (UTF-8, sans couper un
     caractère) et finissent par CRLF. */
const AG_TZ='America/Montreal';
const AG_VTZ=['BEGIN:VTIMEZONE','TZID:'+AG_TZ,'X-LIC-LOCATION:'+AG_TZ,
  'BEGIN:DAYLIGHT','TZOFFSETFROM:-0500','TZOFFSETTO:-0400','TZNAME:EDT','DTSTART:19700308T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU','END:DAYLIGHT',
  'BEGIN:STANDARD','TZOFFSETFROM:-0400','TZOFFSETTO:-0500','TZNAME:EST','DTSTART:19701101T020000','RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU','END:STANDARD',
  'END:VTIMEZONE'];
/* Texte d’une propriété : barre oblique inverse, point-virgule, virgule et retour de ligne échappés */
const agTxt=v=>String(v==null?'':v).replace(/\r\n?/g,'\n').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
/* Une ligne de plus de 75 octets continue sur la suivante, qui commence par une espace */
function agFold(line){
  const out=[];let cur='', n=0, max=75;
  for(const ch of line){
    const c=ch.codePointAt(0), b=c<0x80?1:c<0x800?2:c<0x10000?3:4;
    if(n+b>max){out.push(cur);cur=' ';n=1;}
    cur+=ch;n+=b;
  }
  out.push(cur);
  return out.join('\r\n');
}
const agDT=(date,hm)=>String(date).replace(/-/g,'')+'T'+String(hm).replace(':','').padEnd(4,'0').slice(0,4)+'00';
const agStamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
const agHM=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const agH=m=>Math.floor(m/60)+' h'+(m%60?' '+pad(m%60):'');
const agUid=v=>String(v).replace(/[^A-Za-z0-9._-]/g,'-')+'@pompiernote';
/* Le calendrier : evs = [{ uid, date (AAAA-MM-JJ), debut, fin (HH:MM), titre, lieu, desc }] */
function agIcs(nom,evs){
  const st=agStamp(new Date());
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PompierNote//Horaire//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+agTxt(nom),'X-WR-TIMEZONE:'+AG_TZ].concat(AG_VTZ);
  for(const e of evs){
    L.push('BEGIN:VEVENT','UID:'+e.uid,'DTSTAMP:'+st,`DTSTART;TZID=${AG_TZ}:${agDT(e.date,e.debut)}`,`DTEND;TZID=${AG_TZ}:${agDT(e.date,e.fin)}`,'SUMMARY:'+agTxt(e.titre));
    if(e.lieu) L.push('LOCATION:'+agTxt(e.lieu));
    if(e.desc) L.push('DESCRIPTION:'+agTxt(e.desc));
    L.push('STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(agFold).join('\r\n')+'\r\n';
}
/* Une séance (ou un examen) du site devient un événement. kind : 'g' (l’horaire d’une classe) ou 'e' (d’un enseignant :
   le nom de la classe s’ajoute au titre). */
function agEvent(s,kind){
  const ex=s.kind==='exam', c=s.c, tags=ex?[]:tagsOf(s), exam=!ex&&tags.includes('Examen'), rep=!ex&&!exam&&tags.includes('Reprise');
  const nomC=c?`${c.code?c.code+' ':''}${c.titre||''}`.trim():'';
  const titre=(ex?[s.e.titre||'Examen',nomC]:[exam?'Examen':rep?'Reprise':'',nomC,sessLabel(s)]).filter(Boolean).join(' · ')+(kind==='e'&&s.grp?' · '+gName(s.grp):'');
  const rs=ex?[]:ressOf(s).map(id=>ressCat().find(r=>r.id===id)).filter(Boolean);
  const lieu=[s.salle].concat(rs.filter(r=>r.type==='local').map(r=>r.nom)).filter(Boolean).join(', ');
  const ids=(s.tch||[]).filter((t,i,a)=>t&&a.indexOf(t)===i&&byId(S.data.enseignants,t));
  const autres=tags.filter(t=>t!=='Examen'&&t!=='Reprise'&&!CHORE_TAGS.has(t));
  const desc=[`${momentOf(s)}, de ${agH(s.start)} à ${agH(s.end)}`,
    s.grp?'Classe : '+gName(s.grp):'',
    ids.length?(ids.length>1?'Enseignants : ':'Enseignant : ')+ids.map(tName).join(', '):'',
    autres.length?autres.join(', '):'',
    rs.length?'Locaux et équipements : '+rs.map(r=>r.nom).join(', '):'',
    choreOf(s)==='oui'?'Corvée de ménage de la classe':'',
    ex&&s.e.notes?'À savoir : '+s.e.notes:'',
    cfg().nom||''].filter(Boolean).join('\n');
  const uid=ex?'examen-'+s.e.id:s.extra?`${c.id}-${s.extra.id}`:`${c.id}-${s.sl.id}-${s.date.replace(/-/g,'')}`;
  return {uid:agUid(uid),date:s.date,debut:agHM(s.start),fin:agHM(s.end),titre,lieu,desc};
}
/* Les séances à venir d’une classe (kind 'g') ou d’un enseignant (kind 'e'), sans les séances annulées */
function agListe(kind,id){
  const t=todayISO(), c=cfg(), fin=c.fin&&c.fin>=t?c.fin:iso(addDays(parse(t),365)), out=[];
  const match=kind==='e'?(s=>(s.tch||[]).includes(id)):(s=>s.grp===id);
  for(let d=parse(t),n=0;iso(d)<=fin&&n<400;d=addDays(d,1),n++) for(const s of sessionsOn(iso(d))) if(!s.cancelled&&match(s)) out.push(s);
  for(const e of S.data.examens||[]) if(!e.seance&&e.date&&e.date>=t&&e.date<=fin){const x=examItem(e);if(match(x)) out.push(x);}
  return out.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start).map(s=>agEvent(s,kind));
}
async function agTelecharger(kind,id){
  if(!id) return false;
  const nom=kind==='e'?tName(id):gName(id), evs=agListe(kind,id);
  if(!evs.length){toast(kind==='e'&&S.role==='teacher'?'Aucune séance à venir à votre horaire.':`Aucune séance à venir pour ${nom}.`,'bad');return false;}
  return saveFile(`horaire-${prSlug(nom)}.ics`,new Blob([agIcs('Horaire · '+nom,evs)],{type:'text/calendar;charset=utf-8'}));
}
/* L’élève : l’horaire de sa classe (onglet Horaire de son espace, 27-eleve.js) */
function agEleve(){const e=foMe();return agTelecharger('g',(e&&e.groupe)||S.group);}
/* Le bouton : « mon » agenda pour l’enseignant, l’agenda d’une classe ou d’un enseignant pour l’administration */
function agBtnHTML(kind,id,mien){
  const nom=kind==='e'?tName(id):gName(id);
  return `<button class="btn" type="button" id="ics-btn" data-act="ics" data-k="${kind}" data-id="${esc(id)}" title="${esc((mien?'Vos séances à venir':'Les séances à venir de '+nom)+', en fichier pour l’agenda du téléphone, Outlook ou Google Agenda')}">${icon('calok')}<span class="t-long">${mien?'Ajouter à mon agenda (.ics)':'Ajouter à l’agenda (.ics)'}</span><span class="t-short">Agenda</span></button>`;
}
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-act="ics"]');if(!b||b.disabled)return;
  await agTelecharger(b.dataset.k==='e'?'e':'g',b.dataset.id||'');
});
/* ---------- Impression (et PDF) ----------
   La page prépare une feuille, puis ouvre la fenêtre d’impression du navigateur, qui sait aussi enregistrer en PDF.
   Si cette fenêtre ne peut pas s’ouvrir (page intégrée dans une autre), la feuille est remise en fichier à ouvrir et à imprimer.
   Trois feuilles : l’horaire de la semaine (classe ou enseignant), la feuille de présences d’une classe, le relevé de résultats d’un élève. */
const prCSS=land=>`@page{size:letter ${land?'landscape':'portrait'};margin:12mm}
.pr-doc{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111;font-size:10.5pt;line-height:1.35;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pr-page{break-after:page;page-break-after:always}
.pr-page:last-child{break-after:auto;page-break-after:auto}
.pr-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px}
.pr-head h1{margin:0;font-size:16pt;line-height:1.2}
.pr-head p{margin:3px 0 0;font-size:10.5pt;color:#333}
.pr-org{text-align:right;font-size:10pt;color:#333;max-width:52%}
.pr-logo{height:15mm;width:auto;flex:none;align-self:center}
.pr-head>div:first-of-type{flex:1 1 auto;min-width:45mm}
.pr-t{width:100%;border-collapse:collapse;table-layout:fixed}
.pr-t th,.pr-t td{border:1px solid #777;padding:5px 6px;vertical-align:top;text-align:left;overflow-wrap:anywhere}
.pr-t thead th{background:#e8e8e8;font-size:9.5pt}
.pr-t th small{display:block;font-weight:400;font-size:8.5pt}
.pr-wk .pr-m{width:22mm;background:#f3f3f3;font-size:9.5pt;vertical-align:middle}
.pr-wk tbody td{height:66mm}
.pr-s{margin-bottom:7px}
.pr-s b{display:block;font-size:10.5pt}
.pr-s span{display:block;font-size:9.5pt;color:#222}
.pr-s i{display:block;font-size:9.5pt}
.pr-s.ex{border-left:3px solid #111;padding-left:5px}
.pr-s.off b,.pr-s.off span{text-decoration:line-through;color:#666}
.pr-off{background:#f0f0f0;text-align:center!important;vertical-align:middle!important;color:#333}
.pr-none{color:#999}
.pr-att th,.pr-att td{padding:3px 4px;font-size:9pt}
.pr-att .n{width:8mm;text-align:center}
.pr-att .nm{width:52mm}
.pr-att .c{text-align:center}
.pr-att thead th.c{font-weight:400;line-height:1.2}
.pr-att thead th.c b{display:block}
.pr-att tbody td{height:7.2mm;vertical-align:middle}
.pr-res td,.pr-res th{font-size:10.5pt;padding:6px 8px}
.pr-sum{margin:10px 0 0;font-size:10.5pt}
.pr-foot{display:flex;justify-content:space-between;gap:20px;margin-top:10px;font-size:9.5pt;color:#222}
.pr-sign{display:flex;justify-content:space-between;gap:20px;margin-top:26px;font-size:10.5pt}
`;
const prSlug=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'feuille';
/* Ligne de signature au bas de chaque page (Paramètres > Impression) */
const prFoot=()=>{const x=String(cfg().impSign||'').trim();return x?`<p class="pr-sign">${esc(x)}</p>`:'';};
/* Le logo de l’Académie (site/logo.svg) : adresse complète, pour qu’il paraisse aussi dans la feuille remise en fichier */
const prLogo=()=>cfg().impLogo===false?'':`<img class="pr-logo" src="${esc(new URL('site/logo.svg',location.href).href)}" alt="" width="893" height="335">`;
function prHead(title,sub){const c=cfg(), co=c.impCoord!==false, ad=[c.adresse,c.tel,c.courriel,c.web].filter(Boolean);return `<header class="pr-head">${prLogo()}<div><h1>${esc(title)}</h1><p>${sub}</p></div><div class="pr-org"><b>${esc(c.nom||'')}</b><br>${esc(c.annee||'')}${c.programme?'<br>'+esc(c.programme):''}${co&&c.resp?'<br>'+esc(c.resp):''}${co&&ad.length?'<br>'+esc(ad.join(' · ')):''}${c.impDate===true?'<br>Imprimé le '+esc(longDate(new Date())):''}</div></header>${c.pied?`<p class="pr-pied">${esc(c.pied)}</p>`:''}`;}
const prWeekLbl=mon=>{const a=mon, b=addDays(mon,4);return a.getMonth()===b.getMonth()?`${dn(a)} au ${dn(b)} ${fMonth.format(b)} ${b.getFullYear()}`:`${dn(a)} ${fMonth.format(a)} au ${dn(b)} ${fMonth.format(b)} ${b.getFullYear()}`;};
/* Tout ce qui est à l’horaire d’une semaine (du lundi au vendredi) */
function weekItemsOf(mon){
  let out=[];for(let i=0;i<5;i++) out=out.concat(sessionsOn(iso(addDays(mon,i))));
  const a=iso(mon), b=iso(addDays(mon,4));
  return out.concat(S.data.examens.filter(e=>!e.seance&&e.date>=a&&e.date<=b).map(examItem));
}
function prSess(s,who){
  const where=who==='g'?(s.tch||[]).filter(id=>id&&byId(S.data.enseignants,id)).map(id=>shortName(tName(id))).join(', '):gName(s.grp);
  if(s.kind==='exam') return `<div class="pr-s ex"><b>${esc(s.c?(s.c.code?s.c.code+' ':'')+s.c.titre:(s.e.titre||'Examen'))}</b><span>${esc(s.c?(s.e.titre||'Examen'):'Examen')}</span><span>${esc([where,s.salle?'Local '+s.salle:''].filter(Boolean).join(' · '))}</span></div>`;
  const tg=tagsOf(s);
  return `<div class="pr-s${s.cancelled?' off':''}${tg.includes('Examen')?' ex':''}"><b>${esc((s.c.code?s.c.code+' ':'')+s.c.titre)}</b><span>${esc([sessLabel(s),cardKind(tg).kind].filter(Boolean).join(' · '))}</span><span>${esc([where,s.salle?'Local '+s.salle:'',ressNames(ressOf(s))].filter(Boolean).join(' · '))}</span>${s.cancelled?`<i>${W('Séance annulée','Cours annulé')}</i>`:''}</div>`;
}
/* Une page : les cinq jours en colonnes, l’avant-midi et l’après-midi en lignes ; une journée complète occupe les deux */
function prWeekPage(title,sub,items,mon,who,gid){
  const days=[0,1,2,3,4].map(i=>{const d=addDays(mon,i), ds=iso(d), list=items.filter(s=>s.date===ds).sort((a,b)=>a.start-b.start), part=k=>list.filter(s=>moment(s.start,s.end)===k);
    return {d,off:offDay(ds),full:part('Toute la journée'),am:part('Avant-midi'),pm:part('Après-midi'),chore:gid?choreDay(gid,ds):''};});
  const lines=a=>a.map(s=>prSess(s,who)).join('')||'<span class="pr-none">—</span>';
  const span=x=>x.off||(x.full.length&&!x.am.length&&!x.pm.length);
  const head=days.map(x=>`<th>${esc(WD[x.d.getDay()])} ${dn(x.d)} ${esc(fMonthS.format(x.d))}${x.chore?`<small>Corvée de ménage${x.chore==='maybe'?' à confirmer':''}</small>`:''}</th>`).join('');
  const am=days.map(x=>x.off?`<td rowspan="2" class="pr-off">${esc(x.off)}</td>`:span(x)?`<td rowspan="2">${lines(x.full)}</td>`:`<td>${lines(x.full.concat(x.am))}</td>`).join('');
  const pm=days.map(x=>span(x)?'':`<td>${lines(x.full.concat(x.pm))}</td>`).join('');
  return `<section class="pr-page">${prHead(title,sub)}<table class="pr-t pr-wk"><thead><tr><th class="pr-m"></th>${head}</tr></thead><tbody><tr><th class="pr-m">Avant-midi</th>${am}</tr><tr><th class="pr-m">Après-midi</th>${pm}</tr></tbody></table>${prFoot()}</section>`;
}
/* Pour qui on imprime : la classe ou l’enseignant choisi, sinon toutes les classes ; un enseignant ou un élève imprime le sien */
function printTargets(d){
  if(S.role==='student') return S.group?[{k:'g',id:S.group}]:[];
  if(S.role==='teacher') return S.teacher?[{k:'t',id:S.teacher}]:[];
  if(d.t) return [{k:'t',id:d.t}];
  return (d.g?[d.g]:groups().map(g=>g.id)).map(id=>({k:'g',id}));
}
function weekSheet(d){
  const mon=parse(d.week), items=weekItemsOf(mon), wk='Semaine du '+esc(prWeekLbl(mon));
  return printTargets(d).map(t=>t.k==='g'
    ?prWeekPage('Horaire · '+gName(t.id),wk+(principalOf(t.id)?' · Enseignant principal : '+esc(tName(principalOf(t.id))):''),items.filter(s=>s.grp===t.id),mon,'g',t.id)
    :prWeekPage('Horaire · '+tName(t.id),wk,items.filter(s=>(s.tch||[]).includes(t.id)),mon,'t','')).join('');
}
/* Feuille de présences : une page par classe, les élèves en lignes, les séances de la semaine en colonnes.
   Les présences déjà prises y sont inscrites ; le reste est à cocher à la main. */
function attSheet(d){
  const mon=parse(d.week), tid=S.role==='teacher'?S.teacher:(d.t||''), wk='Semaine du '+esc(prWeekLbl(mon));
  const items=weekItemsOf(mon).filter(s=>s.kind==='cours'&&!s.cancelled&&!isActivity(s.c)&&(!tid||(s.tch||[]).includes(tid)));
  const gs=tid?groups().map(g=>g.id).filter(id=>items.some(s=>s.grp===id)):(d.g?[d.g]:groups().map(g=>g.id));
  return gs.map(gid=>{
    const ss=items.filter(s=>s.grp===gid).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start), els=studentsOf(gid);
    if(!ss.length||!els.length) return '';
    const th=ss.map(s=>{const dd=parse(s.date);return `<th class="c"><b>${esc(WD[dd.getDay()].slice(0,3))} ${dn(dd)}</b>${esc(momentShort(s))}<br>${esc((s.c.code||s.c.titre)+(sessLabel(s)?' '+sessLabel(s).replace(/^Cours /,''):''))}</th>`;}).join('');
    const rows=els.map(e=>`<tr><td class="n">${e.numero!=null&&e.numero!==''?esc(e.numero):''}</td><td class="nm">${esc(e.nom)}</td>${ss.map(s=>{const p=presDoc(s.key), v=p&&p.statuts&&p.statuts[e.id];return `<td class="c">${v&&LBL[v]?v:''}</td>`;}).join('')}<td></td></tr>`).join('');
    return `<section class="pr-page">${prHead('Feuille de présences · '+gName(gid),wk+(tid?' · '+esc(tName(tid)):''))}<table class="pr-t pr-att"><thead><tr><th class="n">N°</th><th class="nm">Élève</th>${th}<th>Remarques</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="pr-foot"><span>P : présent · A : absent · R : retard · M : absence motivée</span><span>Signature de l’enseignant : ______________________________</span></div>${prFoot()}</section>`;
  }).join('');
}
/* Relevé de résultats d’un élève */
function transcriptHTML(e){
  const B=examBoard(x=>x.grp===e.groupe), mine=B.items.filter(x=>x.past&&!x.rep&&x.res[e.id]).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
  const ok=mine.filter(x=>resOk(x.res[e.id])).length, ko=mine.filter(x=>resKo(x.res[e.id])).length, kf=mine.filter(x=>resFail(x.res[e.id])).length, rate=ok+ko+kf?Math.round(ok/(ok+ko+kf)*100):null;
  const rows=mine.map(x=>{const dd=parse(x.date);return `<tr><td>${esc(shortDate(dd))} ${dd.getFullYear()}</td><td>${esc(x.c?(x.c.code?x.c.code+' ':'')+x.c.titre:'')}</td><td>${esc((x.e&&x.e.titre)||'Examen')}</td><td>${x.pct[e.id]!=null?esc(noteTxt(x.pct[e.id])):''}</td><td><b>${esc(RES[x.res[e.id]][1])}</b></td></tr>`;}).join('');
  return `<section class="pr-page">${prHead('Relevé de résultats',esc(e.nom)+(e.numero!=null&&e.numero!==''?' · n° '+esc(e.numero):'')+' · '+esc(gName(e.groupe)))}
    ${mine.length?`<table class="pr-t pr-res"><thead><tr><th class="u-w17">Date</th><th>Module</th><th class="u-w20">Examen</th><th class="u-w11">Note</th><th class="u-w21">Résultat</th></tr></thead><tbody>${rows}</tbody></table>`:'<p>Aucun résultat inscrit pour l’instant.</p>'}
    <p class="pr-sum">${pl(mine.length,'examen','examens')} · ${ok} ${ok>1?'réussis':'réussi'}${ko?` · ${ko} à reprendre`:''}${kf?` · ${pl(kf,'échec de module','échecs de module')}`:''}${rate!=null?` · ${rate} % de réussite`:''}</p>
    <div class="pr-sign"><span>Remis le ${esc(longDate(new Date()))}</span><span>Signature : ______________________________</span></div>${prFoot()}</section>`;
}
async function printDoc(title,body,land,file){
  const root=$('#print-root'), css=prCSS(land), t0=document.title;
  let shown=false, done=false;
  const clean=()=>{if(done)return;done=true;window.removeEventListener('afterprint',clean);document.title=t0;document.body.classList.remove('printing');root.innerHTML='';};
  const on=()=>{shown=true;};
  root.innerHTML=`<style>${css}</style><div class="pr-doc">${body}</div>`;
  document.body.classList.add('printing');document.title=title;
  window.addEventListener('beforeprint',on);window.addEventListener('afterprint',clean);
  try{window.print();}catch(e){}
  await new Promise(r=>setTimeout(r,350));
  window.removeEventListener('beforeprint',on);
  if(shown){setTimeout(clean,120000);return true;}
  clean();
  /* la fenêtre d’impression ne s’est pas ouverte : la feuille part en fichier */
  const ok=await saveFile(file+'.html',`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}body{margin:0}</style></head><body><div class="pr-doc">${body}</div></body></html>`);
  if(ok) toast('Ouvrez ce fichier, puis imprimez-le (Ctrl+P).');
  return ok;
}
/* Fenêtre « Imprimer » : la semaine, pour qui, et la feuille voulue */
function openPrint(preset){
  const f=S.role==='admin'?S.filtre:'';
  openDrawer(Object.assign({kind:'print',week:iso(S.week),g:f.startsWith('g:')?f.slice(2):'',t:f.startsWith('e:')?f.slice(2):''},preset||{}));
}
function printDrawer(){
  const d=S.dr, mon=parse(d.week), cur=d.t?'e:'+d.t:d.g?'g:'+d.g:'';
  const who=S.role!=='admin'?'':`<label class="field"><span>Pour</span><select id="pr-who" data-pr="who"><option value="">Toutes les classes</option>${groups().map(g=>`<option value="g:${esc(g.id)}"${cur==='g:'+g.id?' selected':''}>${esc(g.nom)}</option>`).join('')}<optgroup label="Enseignants">${teachers().map(t=>`<option value="e:${esc(t.id)}"${cur==='e:'+t.id?' selected':''}>${esc(t.nom)}</option>`).join('')}</optgroup></select></label>`;
  const sub=S.role==='student'?esc(gName(S.group)):S.role==='teacher'?esc(tName(S.teacher)):d.t?esc(tName(d.t)):d.g?esc(gName(d.g)):'Toutes les classes';
  return dTop('Imprimer','Semaine du '+esc(prWeekLbl(mon)),sub)+`<div class="dr-body"><div class="stackf">
    <label class="field"><span>Semaine du</span><input type="date" id="pr-week" data-pr="week" data-f="week" value="${esc(d.week)}"></label>${who}
    <div class="pr-btns"><button class="btn primary" type="button" id="pr-horaire" data-act="pr-go" data-doc="horaire">${icon('print')}Horaire de la semaine</button>${S.role==='student'?'':`<button class="btn" type="button" id="pr-feuille" data-act="pr-go" data-doc="feuille">${icon('print')}Feuille de présences</button>`}</div>
    <p class="help">Une page par classe. La fenêtre d’impression permet aussi d’enregistrer en PDF.</p></div></div>`;
}

/* ---------- Nouveautés : ce qui a changé sur le site (administration) ----------
   Une entrée par PUSH (un envoi du site sur GitHub), le plus récent en premier :
   { date, id, push, items } — push : le titre du push ; id : son identifiant court sur GitHub. L’identifiant n’est connu
   qu’après l’envoi : on laisse '' pour le push en cours et on le remplit au push suivant.
   items : [type, titre, explication, page à ouvrir]. Types : new (nouvelle fonction), up (amélioration), fix (correction). */
const NV_REPO='https://github.com/leocyfo/caserne-ecole';
const NOUVEAUTES=[
  {date:'2026-12-10',id:'',push:'Un espace à part pour les élèves ; examens blancs corrigés en sécurité ; sauvegarde complète, agenda et application installable ; corrections de sécurité et de saisies simultanées',items:[
    ['new','Espace élève','Un compte élève ouvre maintenant son propre espace : un bandeau marine et cinq onglets, Accueil, Horaire, Examens, Formation et Moi (en bas de l’écran sur un téléphone). Le menu et les pages de l’administration n’y paraissent plus.',''],
    ['new','Accueil et horaire','L’accueil montre la semaine de la classe et les modules en cours. L’horaire se voit à la semaine ou au mois, avec l’année scolaire et les prochains congés ; la semaine s’imprime.',''],
    ['new','Examens','En haut, ce qu’il faut faire : examens blancs ouverts, reprises et grilles à reprendre. Puis les quatre prochains examens, les derniers résultats et « S’entraîner » (des questions d’un module, la réponse tout de suite, rien n’est noté).',''],
    ['new','Formation','Les évaluations à signer, les heures suivies, chaque module avec ses heures, les grilles pratiques, les certificats, le dossier pour l’ENPQ et le relevé de formation à imprimer.',''],
    ['new','Moi','Les présences depuis la rentrée (en calendrier), les frais et leurs échéances, les documents d’admission, l’équipement prêté, les annonces qui concernent l’élève et les coordonnées de l’école.',''],
    ['new','« Je suis là »','Un jour de cours, l’élève signale sa présence avec le code de 6 caractères affiché par l’instructeur (ou en scannant son code QR) ; l’instructeur la confirme dans la feuille de présences.',''],
    ['up','Pastilles plutôt que la cloche','Un nombre sur l’onglet dit à l’élève ce qui l’attend : évaluations à signer, examens blancs, reprises, annonces non lues, cours annulés.',''],
    ['up','Aperçu de l’espace élève','Le bouton « Élève » du bandeau ouvre l’espace d’un élève au choix, en lecture seule : signer, faire un examen blanc ou signaler sa présence, c’est l’élève. « Revenir à l’administration » ramène au site.',''],
    ['new','Présences de l’élève','Chaque feuille de présences enregistrée met à jour la copie que l’élève peut lire ; les feuilles complètes restent au personnel. Les règles Firestore ont une entrée de plus, à publier : presences-eleves.',''],
    ['up','Couleurs de l’espace élève sur téléphone','Sur un téléphone, l’administration et les enseignants ont maintenant les couleurs de l’espace élève et du site : barre d’onglets marine, onglet ouvert en rouge, fond gris clair et boutons rouges (au lieu du charbon et du jaune).',''],
    ['new','Correction sécurisée des examens blancs','La bonne réponse des questions n’est plus lisible par les élèves. L’élève remet ses réponses ; l’ordinateur du personnel calcule la note dans la minute et écrit le corrigé, que l’élève voit ensuite. Une tentative dont le temps est écoulé est remise et corrigée d’office, et les réponses ne changent plus après la fin du temps.','formation'],
    ['new','Questions d’entraînement','Une question cochée « Entraînement » sert seulement à « S’entraîner » : l’élève voit sa réponse tout de suite, et elle n’est jamais tirée dans un examen blanc. Les questions déjà dans la banque sont déplacées au nouveau format à la première ouverture par l’administration.','formation'],
    ['up','Historique de la formation','L’historique classe aussi les actions de la formation, et il s’écrit un document par jour : il ne peut plus déborder, et personne d’autre que l’administration ne peut modifier ou effacer une entrée.','historique'],
    ['up','Installer PompierNote comme une application','Le site s’installe sur le téléphone ou l’ordinateur (icône PompierNote, plein écran). Ses polices sont maintenant sur le site (plus d’appel à Google), et ses styles et son code restent en mémoire d’une page à l’autre : il s’ouvre plus vite.',''],
    ['new','Sauvegarde complète et restauration','« Toutes les données » enregistre toute la base (horaire, présences, formation, comptes, historique, archives, stock, compta). Paramètres → Données la restaure : on voit le contenu, on choisit fusionner ou remplacer, puis on tape RESTAURER.','params'],
    ['new','Horaire dans l’agenda du téléphone','« Ajouter à mon agenda (.ics) » télécharge les séances à venir pour l’agenda du téléphone, Outlook ou Google Agenda : Mon horaire de l’enseignant, l’onglet Horaire de l’élève, une classe ou un enseignant choisi dans le calendrier.','calendar'],
    ['fix','Chargé de cours daté','Changer le chargé de cours d’un module (ou le responsable d’une activité) ne réattribue plus les séances déjà données : heures enseignées et paie restent à l’ancien.','modules'],
    ['fix','Stock et factures fiables','Deux sorties de stock en même temps ou hors ligne s’additionnent, et un numéro de facture n’est jamais repris après la clôture de l’année.','stock'],
    ['fix','Saisies simultanées sans écrasement','Deux personnes qui entrent des résultats ou des présences en même temps gardent chacune leurs changements ; seuls les élèves modifiés s’enregistrent, et modifier une fiche garde le service, les tailles et les compétences.',''],
    ['fix','Réseau faible et hors ligne','Une écriture sans réponse après 5 secondes est gardée sur l’appareil et la page reste utilisable ; au retour du réseau, les réglages, annulations et corvées n’écrasent plus ce que les autres ont changé.',''],
    ['fix','Sécurité renforcée','Un élève retiré (ou une classe supprimée, ou une année clôturée) perd son compte, les exports CSV ne peuvent plus contenir de formules, et le lien d’une annonce est revérifié.',''],
    ['new','Changer mon mot de passe','Dans Mon profil (onglet Moi pour les élèves) : mot de passe actuel, nouveau mot de passe d’au moins 6 caractères et confirmation.',''],
    ['new','Page Confidentialité (Loi 25)','Ce que le site garde, pourquoi, qui y a accès, où et combien de temps, et vos droits ; lien dans le pied de page, l’onglet Moi et l’écran de connexion. L’administration y indique le responsable de la protection des renseignements personnels.',''],
    ['fix','Déconnexion sur un appareil partagé','À la déconnexion, les données gardées sur l’appareil pour le hors-ligne sont effacées, et une demande de compte ne propose plus jamais le rôle Administrateur.',''],
    ['up','À faire plus complet','L’accueil et la cloche montrent les présences en retard et les séances à combler (administration), les présences en retard et les examens sans résultats (enseignant), de l’urgent à l’info.','accueil'],
    ['up','Saisies protégées','Une grille d’évaluation ou des résultats d’examen entrés demandent avant de se fermer, comme la feuille de présences.','formation'],
    ['up','Séances qui cherchent un enseignant','L’instructeur voit les séances d’autres jours et peut y postuler, ou ouvrir ses disponibilités de ce jour.',''],
    ['up','Rapport du service incendie','Une fiche par recrue sur téléphone, ce qui manque au dossier, absences motivées et retards, date de mise à jour et impression.',''],
    ['up','Espace élève','Mes présences s’ouvre au mois courant ; examens en attente du résultat ; préalables à compléter sur l’accueil.',''],
    ['up','Téléphone','Bandeaux de démo compacts, légende P / A / R / M, disponibilités lisibles avec Enregistrer toujours visible.','calendar'],
    ['fix','Chiffres alignés','Préalables sur 14 jours partout, total du programme d’une seule source, même taux de présence dans le rapport et l’espace élève.','formation'],
    ['fix','Formulaires','« + Ajouter » reprend le jour affiché ; le verdict d’une grille attend la première case cochée ; « Ménage à confirmer » ; filtre « Services incendie » dans Comptes.','calendar'],
    ['fix','Responsable daté','Changer le responsable d’un cours ne réattribue plus les séances passées.','classes'],
    ['fix','Compta','Les réglages de la compta n’écrivent plus que les tarifs modifiés dans les réglages de l’école.','compta'],
    ['fix','Règles de la base resserrées','Seul le courriel prévu peut faire la première installation ; une demande de compte doit porter le courriel de la connexion et ne peut pas remplacer une demande approuvée ; un élève retiré perd l’accès ; un enseignant ne peut plus modifier la candidature ou le remplacement d’un collègue ; un deuxième scan du même code de présence est accepté.','']
  ]},
  {date:'2026-11-08',id:'eb11c4b',push:'Version mobile ; le Stock et la Compta deviennent des options ; un site plus accessible et conforme aux normes du Web',items:[
    ['new','Onglets en bas sur téléphone','Sur un téléphone, le menu de gauche laisse la place à quatre onglets en bas de l’écran, choisis selon le rôle (administration : Accueil, Horaire, Classes, Élèves ; enseignant : Accueil, Horaire, Séances, Examens ; élève : Accueil, Horaire, Examens, Formation), et à « Plus ». Sur un ordinateur, rien ne change.','accueil'],
    ['new','Menu « Plus »','Le bouton « Plus » ouvre une feuille qui monte du bas : tout le menu en tuiles, regroupé par section, le profil, la recherche et la déconnexion. Un choix (ou un toucher à côté) la referme.',''],
    ['up','Sections en pastilles sur téléphone','Paramètres, Stock, Compta et Formation montrent leurs sections en pastilles qui défilent sous le titre ; la barre « Enregistrer » des paramètres reste au-dessus des onglets.','params'],
    ['up','Nouveau style sur téléphone','Police Barlow, gris charbon et jaune, fenêtres arrondies qui montent du bas avec une poignée, écran de connexion assorti.',''],
    ['up','Aperçu de l’espace élève sur téléphone','En aperçu (bouton « Élève » du bandeau), on choisit l’élève affiché, et sa classe suit ; un vrai compte élève n’a rien à choisir.',''],
    ['up','Horaire de l’élève sur téléphone','Le bloc « Prochains examens » est retiré de l’horaire : les examens sont dans l’onglet Examens.','calendar'],
    ['new','Options','Le Stock et la Compta sont maintenant des fichiers à part. Sans leur fichier, le site fonctionne sans eux : pas d’entrée dans le menu, pas d’intercalaire « Équipement », pas de « Mon compte ». Leurs données restent.',''],
    ['up','Tout au clavier','Un lien « Aller au contenu » paraît à la première pression de Tab et saute le menu. Chaque rangée qu’on clique est un vrai bouton, encadré quand on y arrive au clavier ; un tableau plus large que l’écran défile aux flèches.',''],
    ['up','Lecteurs d’écran','Le menu, l’en-tête, le contenu et le pied de page sont nommés comme tels ; les sigles ENPQ, EPI et ARI donnent leur sens au survol ; un point de couleur dit aussi « Urgent » ou « À surveiller » en toutes lettres.',''],
    ['up','Contraste et lisibilité','Les gris des petits textes sont un peu plus foncés : tout le texte atteint le contraste minimal recommandé (4,5 pour 1). Les longs paragraphes s’arrêtent à 75 caractères par ligne, plus faciles à lire.',''],
    ['up','Texte agrandi','Les tailles du texte suivent la taille de police choisie dans le navigateur.',''],
    ['up','Moins d’animations','Si l’appareil demande moins d’animations (réglage d’accessibilité du système), le site n’en fait plus aucune.',''],
    ['up','Titre de l’onglet','L’onglet du navigateur nomme la page ouverte (« Classes · PompierNote »), et la section dans Paramètres, Formation, Stock et Compta : plus clair dans les favoris et l’historique.',''],
    ['up','Menu des enseignants en groupes','Comme celui de l’administration, en trois groupes : Horaire, École, Compte.',''],
    ['new','Pied de page','En bas de chaque page : le nom de l’école, son téléphone, son courriel et son site, qu’on peut cliquer (Paramètres › École).','params'],
    ['fix','Messages en bas de l’écran','Un message reste affiché tant que la souris ou le clavier est dessus.',''],
    ['fix','HTML et CSS','Les styles sont dans l’en-tête de la page, comme le veut la norme HTML ; les marges écrites dans le code sont passées dans les feuilles de style ; les téléphones des fournisseurs s’appellent d’un clic.','']
  ]},
  {date:'2026-11-01',id:'21b6a63',push:'Page d’accueil ; fiche d’un élève en dossier et photo de profil ; logo et informations de l’Académie des pompiers ; styles triés',items:[
    ['new','Photo de profil','Les élèves et le personnel peuvent avoir une photo : l’administration clique sur la photo (ou sur les initiales) de la fiche, ou dans « Modifier », et choisit une image (sur un téléphone, l’appareil photo). L’image est recadrée en carré et allégée avant d’être gardée ; « Retirer la photo » remet les initiales. La photo paraît sur la fiche, dans la liste du personnel, les affectations et le menu (Mon profil).','eleves'],
    ['up','Fiche d’un élève en dossier','La fiche d’un élève ressemble à une chemise de dossier : des intercalaires en haut (Identité, Présences, Examens, Équipement, Documents, Suivi) et, dedans, une feuille. Sur « Identité » : la photo d’identité et les renseignements en formulaire (classe, grade, naissance, téléphone, courriel, contact d’urgence), puis la présence et le prochain examen. Nouvel intercalaire « Documents » : les pièces du dossier d’admission de l’Académie (certificat de naissance, diplôme, CV, permis, déclaration de santé, optométriste, carte d’embarcation), cochées quand elles sont reçues, avec la date. La fiche prend toute la largeur ; « Retour », « 3 sur 52 » et « Précédent / Suivant » sont dans l’en-tête de la page.','eleves'],
    ['fix','Menu du téléphone','Sur une page courte, la bande du menu en haut de l’écran ne s’étire plus : elle garde sa hauteur et le contenu prend le reste.',''],
    ['new','Page d’accueil','On y arrive en se connectant, et on y revient en cliquant sur le logo ou le nom du site (ou sur « Accueil », en tête du menu). À gauche, la journée en ligne du temps : l’heure, un point de la couleur du module, la carte de chaque séance avec l’état des présences, et un repère « Maintenant » (le prochain jour de classe s’il n’y a rien aujourd’hui) ; dessous, les chiffres du jour (séances, présences en retard, choses à faire). À droite, l’avancement de l’année scolaire (anneau, semaine en cours, programme), ce qui est à faire et les prochains examens. La page d’ouverture de l’administration se choisit dans Paramètres › Menu.','accueil'],
    ['new','Logo de l’Académie des pompiers','L’emblème de l’Académie paraît dans le menu, sur l’écran de connexion et dans l’onglet du navigateur ; le logo complet est en tête des feuilles imprimées (horaire, présences, relevés, factures). Il se retire dans Paramètres › Impression.','params'],
    ['new','Le programme sur les feuilles imprimées','Paramètres › École : le programme (ex. DEP 5322 – Intervention en sécurité incendie) paraît sous l’année scolaire, en tête des feuilles imprimées.','params'],
    ['up','Unités des compétences','Chaque module peut avoir ses unités : la page Modules en fait le total (79 unités pour les 25 compétences du DEP) et la fiche d’un module les affiche à côté des heures.','modules'],
    ['up','Carte d’embarcation de plaisance','Nouveau certificat suivi dans Formation › Certificats : la carte de conducteur d’embarcation de plaisance, à avoir en main à la rentrée.','formation'],
    ['up','Démo aux couleurs de l’Académie','Les données d’exemple reprennent le site et la brochure de l’Académie : coordonnées (9401, Côte des Saints, Mirabel ; 450 258-4460 ; info@academiedespompiers.ca), noms officiels des 25 compétences, frais d’admission (50 $), de sélection (200 $) et de scolarité (23 250 $ en deux versements), classes de théorie, plateaux pratiques et camions de la caserne-école.',''],
    ['up','Styles triés','Les fichiers de styles sont regroupés par sujet, chacun avec ses règles pour téléphone ; les règles mortes ou en double sont retirées. L’affichage ne change pas, sauf la recherche du menu, masquée maintenant sous 760 px comme le reste de l’affichage téléphone.','']
  ]},
  {date:'2026-11-01',id:'4b69dc5',push:'Formation : grilles pratiques, carnets, examens blancs, dossier ENPQ et accès des services incendie ; cartes plus légères et fenêtres taillées pour chaque liste',items:[
    ['new','Formation : grilles d’évaluation pratique','Une grille par manœuvre : ses étapes, ses points critiques, le seuil de réussite, le temps limite et le nombre d’essais. L’instructeur la remplit sur la tablette pendant l’exercice, avec un chronomètre. Un point critique manqué fait échouer l’essai ; l’évaluateur signe, l’élève aussi (sur place ou plus tard dans son carnet). Une grille peut exiger un autre évaluateur au deuxième essai.','formation'],
    ['new','Réussite en groupe','Cochez des élèves dans « Évaluations » pour leur inscrire une réussite d’un coup, toutes les étapes cochées, avec la signature de l’évaluateur.','formation'],
    ['new','Carnets de compétences','Pour chaque classe, un tableau élèves × grilles : réussie, à reprendre, essais épuisés ou pas évaluée. L’élève voit son propre carnet, signe ses évaluations et sait s’il est prêt pour l’examen de l’ENPQ. Option dans Réglages : un niveau de maîtrise de 1 à 4.','formation'],
    ['new','Préalables et certificats','Un module peut exiger des grilles réussies, d’autres modules et un certificat valide (premiers soins, essai d’ajustement du masque…). Les élèves à qui il manque quelque chose sont signalés avant leurs séances, dans la feuille de présences et dans la cloche. Les certificats ont leur date d’expiration et une alerte avant.','formation'],
    ['new','Dossier ENPQ','Les conditions d’admission à l’examen de qualification de l’ENPQ pour chaque élève, la liste de ce qui manque, l’export des candidats prêts, l’ajout des frais d’examen au compte des élèves (grille tarifaire 2026, réglable) et la date d’inscription.','formation'],
    ['new','Banque de questions et examens blancs','Des questions à choix multiples par module (ajout, import d’une liste collée d’Excel). Un examen blanc tire au hasard des questions des modules choisis ; l’élève le fait en ligne, chronométré, et voit la correction avec les explications. Les questions les plus ratées sont mises en avant. « S’entraîner » propose dix questions avec la réponse tout de suite.','formation'],
    ['new','Relevé de formation','Pour chaque élève : les heures suivies par module, les évaluations pratiques et leurs signatures, les examens, les certificats et le dossier ENPQ, à imprimer.','formation'],
    ['new','Accès des services incendie','Un nouveau rôle de compte, « Service incendie » : la ville ou le service qui envoie des recrues voit seulement leur présence, leurs résultats, leur carnet, leur dossier ENPQ et ses propres factures. Les services se gèrent dans Formation › Services incendie.','formation'],
    ['new','Présence par code QR','Dans la feuille de présences, « Présence par code QR » affiche un code pour la séance. L’élève le scanne avec son téléphone, ou le tape dans « Présence » (à côté de la cloche) ; l’enseignant voit qui a scanné et les marque présents d’un clic.','classes'],
    ['new','Hors ligne sur le terrain','Le site se garde sur l’appareil : sans réseau, il s’ouvre quand même, un avis « Hors ligne » paraît en haut, et les présences, évaluations et autres modifications sont gardées puis envoyées au retour du réseau (avec la vraie base Firebase).',''],
    ['new','Proposer des enseignants','Dans Affectations, « Proposer des enseignants » trouve un enseignant pour chaque place à combler : compétences, congés et autres séances respectés, disponibilités d’abord, heures équilibrées. On décoche ce qu’on ne veut pas, puis on attribue tout d’un coup. La fenêtre d’une séance propose aussi les trois meilleurs.','affectations'],
    ['new','Recherche Ctrl+K','Le bouton « Rechercher » sous le logo (ou Ctrl+K) : une seule boîte pour aller à une page, trouver un élève, un membre du personnel, une classe, un module, un article du stock, et lancer une action (nouvelle séance, nouvelle grille, proposer des enseignants…).',''],
    ['new','Vues enregistrées','Sur les pages de listes, l’épingle à côté de la cloche garde les filtres, le tri et l’affichage sous un nom ; la vue revient d’un clic, en onglet au-dessus de la liste.','eleves'],
    ['new','Modification sur place','Le crayon dans les listes d’élèves et du personnel change le téléphone ou le statut sans ouvrir la fiche : Entrée enregistre, Échap annule.','eleves'],
    ['up','Démo du stock refaite à partir des fiches','Chaque article de la démo reprend sa fiche d’objet (nom, catégorie, fournisseur, prix, durée de vie) et un code numéroté comme « Ajouter » le ferait. Quand les données d’exemple changent, la démo repart de ces nouvelles données au prochain chargement, sans déconnecter.','stock'],
    ['up','Fenêtres taillées pour chaque liste','Chaque liste ouvre toujours la même fenêtre, avec la forme, la taille et la place qui conviennent à ce qu’elle montre : une bulle collée au cours cliqué (élève) ou sous la cloche ; un panneau à droite quand la liste doit rester visible (présences, cours, personnel, article du stock, compte d’un élève) ; une fenêtre au centre pour un formulaire (élève, examen, question, examen blanc, facture) ; une grande feuille pour les tableaux et les longues listes à cocher (évaluation pratique, services incendie, commandes, propositions d’enseignants) ; une bande en bas pour déplacer une séance, la semaine restant visible. Les cases à cocher se placent sur plusieurs colonnes quand la place le permet. Sur téléphone, les fenêtres montent du bas.',''],
    ['up','Fenêtre d’une question plus claire','Chaque choix de réponse est une carte avec sa lettre ; la bonne réponse ressort en vert pâle avec l’étiquette « Bonne réponse », l’explication est sur un fond bleu pâle, et le taux de bonnes réponses des examens blancs paraît en haut.','formation'],
    ['up','Cartes plus légères partout','En affichage Cartes (Affectations, Classes, Modules, Examens, Stock), plus de titres en majuscules au-dessus de chaque valeur : un petit libellé devant la valeur (« Enseignants 1 / 2 », « Théorie 27 h »), les valeurs à la suite, les grands chiffres en taille de texte. Le moment (« Toute la journée ») se lit sans libellé. Même chose pour les cartes des classes sur petit écran.','affectations'],
    ['up','Cartes du Stock','L’inventaire, les mouvements, les échéances d’inspection et les achats n’ont aucun libellé : l’état, le type de mouvement et l’auteur tiennent sur une ligne sous l’article, et le code (CAS-001) ne se coupe plus. Le bouton « Ajouter » des fiches d’objets est plus discret.','stock'],
    ['up','Menu du Stock plus court','13 entrées au lieu de 19, sans libellé sur deux lignes. Les catégories (EPI, ARI, Matériel, Consommables) deviennent des onglets en haut de l’Inventaire ; À commander, Commandes et Fournisseurs, des onglets d’Achats. Le Comptage passe dans la section Inventaire.','stock']
  ]},
  {date:'2026-10-31',id:'c7103b7',push:'Stock : fiches d’objets, codes QR, emplacements, inspections, kits, achats, réparations et comptage',items:[
    ['new','Fiches d’objets','Une fiche par objet (Casque, Habit de combat, Émulseur…) : catégorie, préfixe des codes, tailles, inspection, prix, fournisseur. « Ajouter » ne demande que le nombre, la taille et l’emplacement : les codes se numérotent tout seuls. « Créer les fiches » regroupe les articles qui n’en ont pas.','stock'],
    ['new','Codes QR','Des étiquettes à imprimer ; scannée avec l’appareil photo du téléphone, une étiquette ouvre l’article. Le scanner du site (caméra ou code tapé) fait les sorties et les retours groupés.','stock'],
    ['new','Emplacements','Un arbre (bâtiment, local, étagère, camion), la vue « Par emplacement » avec tout ce qu’il contient, et les transferts.','stock'],
    ['new','Import et actions en lot','Une liste d’Excel s’importe ; des cases à cocher pour déplacer, changer l’état, inspecter ou étiqueter plusieurs articles d’un coup.','stock'],
    ['new','Inspections avec listes de contrôle','Chaque point se coche ; un point non conforme envoie l’article à réparer. Tournée d’inspection par emplacement et rapport imprimable ; remplissages des bouteilles, nettoyages et expositions au feu des EPI.','stock'],
    ['new','Kit d’aspirant et tailles','Les tailles de chaque élève, puis « Équiper la classe » : une pièce de chaque, à la bonne taille, et ce qui manque. Feuille signée ; une pièce perdue ou brisée peut être facturée à l’élève.','stock'],
    ['new','Préparation des séances','Les consommables prévus par module, la liste de préparation d’une journée, « Tout sortir », et les retours en retard (dans la cloche de l’instructeur responsable).','stock'],
    ['new','Achats','« À commander » selon le seuil, les séances à venir et les péremptions ; bons de commande par fournisseur, réception partielle (stock et dépense dans la Compta) ; carnet des fournisseurs.','stock'],
    ['new','Réparations et comptage','Bons de travail (réparateur, retour prévu, coût vers la Compta) ; comptage d’inventaire par emplacement, avec les écarts ajustés à la fin.','stock'],
    ['new','Rapports du stock','Valeur à neuf et après usure, articles les plus sortis, bris, coûts de réparation, exports et inventaire imprimable par emplacement.','stock'],
    ['fix','Tests sur GitHub','La grande page de tests a plus de temps pour finir sur les machines de GitHub.','']
  ]},
  {date:'2026-10-31',id:'40868df',push:'PompierNote v2 : stock, compta, annonces, paramètres et clôture de l’année',items:[
    ['new','Stock','Un menu à sections remplace le menu de gauche : tableau de bord, inventaire par catégorie (EPI, ARI et air comprimé, matériel, consommables), dotations, mouvements, inspections et réglages. Chaque article a son état (pastille verte, orange ou rouge), son emplacement et son historique.','stock'],
    ['new','Sorties, retours et bris','On sort du matériel pour une manœuvre (séance, instructeur), on le rentre avec un contrôle (nettoyé, intact) ; endommagé, il part en maintenance. On déclare un bris, on remet en service, on retire du service.','stock'],
    ['new','Inspections et épreuves','Les inspections, l’épreuve hydraulique des bouteilles d’ARI et la fin de vie se calculent selon la catégorie (réglable). Ce qui est en retard ou proche est signalé, dans le menu et dans la cloche.','stock'],
    ['new','Dotations','L’équipement remis à chaque élève (ou à la classe), la feuille de dotation à signer, et « Tout reprendre » en fin de cohorte. La fiche de l’élève a un onglet Équipement.','stock'],
    ['new','Consommables','Consommer (jamais plus que le stock), réapprovisionner, ajuster. Sous le seuil, l’alerte paraît ; un réapprovisionnement avec un coût devient une dépense dans la Compta.','stock'],
    ['new','Matériel réservable','Un camion ou un lot d’ARI marqué « réservable » s’ajoute aux locaux et équipements des séances : deux séances qui le veulent au même moment sont en conflit.','stock'],
    ['new','Compta','Un menu à sections : tableau de bord, frais des élèves, factures, paiements reçus, paie des instructeurs, achats et dépenses, budget, rapports et réglages. Montants en dollars, exports CSV pour le comptable.','compta'],
    ['new','Frais des élèves','Des tarifs par classe, payables par échéances. Pour chaque élève : dû, payé, réductions, solde et retard ; paiement, reçu et relevé de compte à imprimer.','compta'],
    ['new','Factures','Numérotées, avec TPS et TVQ au besoin ; brouillon, envoyée, en retard, payée ou annulée ; paiements et impression.','compta'],
    ['new','Paie des instructeurs','Calculée avec les heures réellement données dans le mois, au taux de chaque instructeur (ou selon la théorie ou la pratique). On approuve chaque relevé, puis on le marque payé.','compta'],
    ['new','Budget et rapports','Le prévu par poste comparé au réel, avec une alerte de dépassement ; revenus et dépenses par mois, coût par élève, coût d’une heure d’instruction et coût par module.','compta'],
    ['new','Annonces','Un bandeau en haut des pages : plusieurs annonces, pour tout le monde, les enseignants, les élèves ou des classes précises ; information, importante ou urgente ; programmée, épinglée, avec un bouton et un lien ; modèles et aperçu. Elles paraissent aussi dans la cloche.','params'],
    ['new','Clôturer l’année','Paramètres → Année scolaire : l’année est copiée dans une archive, puis on commence la suivante. Une année archivée se consulte en lecture seule avec tout le site, s’exporte ou se supprime.','params'],
    ['new','Paramètres refaits','Douze sections dans le menu de gauche, sur toute la largeur : école, annonces, année, horaire (heures des moments), résultats et présences, grades des élèves, fonctions du personnel, droits, menu et affichage (couleur, noms des entrées), notifications, impression et données.','params'],
    ['new','Droits et accès','Ce que les enseignants peuvent faire eux-mêmes (postuler, remplacement, présences, résultats, approbation automatique) et ce que chacun voit de lui-même.','params'],
    ['new','Mon profil','L’élève y voit son équipement et son compte ; l’enseignant, ses relevés de paie. Chacun ne lit que ses propres données.',''],
    ['up','Menu regroupé','Calendrier et calendrier scolaire, élèves et personnel, modules et examens sont réunis ; une bulle rouge glisse jusqu’à la page ouverte.','calendar'],
    ['up','En-têtes et affichages','Chaque page a son titre et ses outils sur une ligne (deux au plus) ; les listes s’affichent en Liste, Cartes ou Compact.','eleves'],
    ['up','Élèves','Cartes colorées selon le grade, filtres (grade, notes) et tris (nom de famille, classe, grade, note, présence).','eleves']
  ]},
  {date:'2026-10-30',id:'a0d7946',push:'Calendrier : le titre et la barre de l’horaire sur une seule ligne',items:[
    ['up','Une seule ligne','Le titre, la semaine, Semaine/Jour, Classes/Enseignants, les présences en retard, « Ajouter », l’impression et la cloche tiennent sur une seule ligne en haut du calendrier. L’horaire commence une bande plus haut.','calendar'],
    ['up','Libellés courts','Sur un écran de moins de 1 680 px de large : « 15 en retard » et « Ajouter ». Le texte complet reste dans l’info-bulle. Sous 1 180 px, la barre passe sous le titre.','calendar'],
    ['fix','Cloche','Ouvrir la cloche ne fait plus disparaître la barre de l’horaire.','']
  ]},
  {date:'2026-10-30',id:'19f19d2',push:'Style compact : plus d’information à l’écran',items:[
    ['up','Style compact','Tout est resserré : menu plus étroit, barre de titre plus basse, marges, boutons, champs, tableaux et cartes plus petits. On voit plus de séances, de lignes et de chiffres sans faire défiler.',''],
    ['up','Horaire','La barre de l’horaire tient sur une seule ligne sur un écran d’ordinateur, et les cartes des séances prennent moins de place.','calendar'],
    ['up','Téléphone','Les boutons des présences gardent leur taille pour le doigt, les champs leurs 16 px, et aucun texte ne descend sous 12 px.','']
  ]},
  {date:'2026-10-30',id:'ebeb412',push:'Stock : équipement prêté, matériel et inspections, consommables, ventes',items:[
    ['new','Stock','Un nouveau menu pour l’administration, dans la section Ressources. Quatre tuiles : l’équipement prêté, le matériel, les consommables, les uniformes et ventes.','stock'],
    ['new','Équipement prêté aux élèves','Chaque pièce (habit de combat, casque, gants…) a son numéro, sa taille et son état. On la prête à un élève, puis on note son état au retour.','stock'],
    ['new','Matériel et inspections','Pour chaque APRIA, boyau, lance ou échelle : tous les combien de jours l’inspecter. Les inspections à faire et en retard sont signalées ; une inspection non conforme met le matériel hors service.','stock'],
    ['new','Consommables','Entrées et sorties, et un seuil : sous le seuil, l’article passe « À commander ». On ne peut pas sortir plus que ce qui reste.','stock'],
    ['new','Uniformes et ventes','Le prix et la quantité de chaque taille. « Vendre » enregistre l’élève, la taille et le montant ; l’onglet Ventes donne le total du mois.','stock'],
    ['new','Historique de chaque article','La fenêtre d’un article montre tous ses mouvements : prêts, retours, inspections, entrées, sorties, ventes. Ils s’inscrivent aussi dans l’Historique, sous « Stock ».','historique'],
    ['up','Cloche','L’administration y voit les consommables à commander, les inspections en retard et l’équipement à réparer ou hors service.',''],
    ['up','Fiche de l’élève','L’équipement qui lui est prêté et ses achats. L’élève voit son équipement dans « Mon profil ».','eleves']
  ]},
  {date:'2026-10-30',id:'0b1d168',push:'PompierNote v2 : nouveau nom et nouveau style',items:[
    ['new','PompierNote','Le site s’appelle maintenant PompierNote : c’est la version 2 de Caserne-École. Les données et les pages restent les mêmes.',''],
    ['up','Nouveau style','Menu marine plus net, barre de titre blanche en haut de chaque page, cartes blanches à coins arrondis avec une ombre légère, un seul rouge pour les actions et une police plus lisible (Inter).',''],
    ['up','Menu en sections','Le menu de l’administration est regroupé en trois sections : Horaire, École et Administration.',''],
    ['up','Écran de connexion','Aux couleurs et au nom de PompierNote.','']
  ]},
  {date:'2026-10-14',id:'dd2e054',push:'Téléphone : Élèves, Personnel et Comptes en liste',items:[
    ['up','Élèves','Sur téléphone, une ligne par élève : le nom et le taux de présence en haut, la classe, les absences, les retards et le téléphone dessous. Plus besoin de faire défiler le tableau de côté.','eleves'],
    ['up','Personnel','Le nom et le statut en haut, le courriel dessous, puis les séances de la semaine et les absences du mois.','personnel'],
    ['up','Comptes','La personne et son rôle en haut, sa fiche et le bouton Modifier dessous.','comptes']
  ]},
  {date:'2026-10-14',id:'8e2088a',push:'Téléphone : l’horaire arrive plus vite à l’écran',items:[
    ['up','Barre de l’horaire','Sur téléphone, la barre de l’administration tient en trois rangées au lieu de cinq : la semaine ; Semaine/Jour et Classes/Enseignants côte à côte ; « 12 en retard » et « Ajouter » côte à côte. La première séance monte d’environ 90 px.','calendar']
  ]},
  {date:'2026-10-14',id:'0c1a88f',push:'Téléphone : corrections, et un test à la taille d’un téléphone',items:[
    ['fix','Page Comptes','Sur téléphone, elle ne dépasse plus de l’écran (un texte caché élargissait la page).','comptes'],
    ['fix','Champs','Sur téléphone, les champs et les listes sont en 16 px : l’iPhone ne zoome plus chaque fois qu’on touche un champ.',''],
    ['up','Présences au doigt','Les boutons P, A, R, M, « Marquer les autres présents », Enregistrer et la croix de fermeture font 44 px, la taille conseillée pour le doigt.',''],
    ['fix','Aujourd’hui et À rattraper','Pour l’enseignant, le titre de la séance prend toute la largeur ; le bouton « Prendre les présences » passe dessous.',''],
    ['fix','Prochains examens','Le titre s’affiche en entier et l’étiquette « Dans 5 semaines » passe dessous.',''],
    ['up','Petits textes','Sur téléphone, aucun texte sous 12 px.',''],
    ['up','Test à la taille d’un téléphone','Une page de test ouvre les 22 écrans des trois rôles à 390 px de large et vérifie tout cela à chaque envoi.','']
  ]},
  {date:'2026-10-13',id:'871b499',push:'Le code en plusieurs fichiers, et les tests lancés à chaque envoi sur GitHub',items:[
    ['up','Code en plusieurs fichiers','La page n’est plus un seul gros fichier : 28 fichiers de code et 14 de styles, un par sujet (horaire, classes, examens, reprises…), assemblés automatiquement. Rien ne change à l’écran.',''],
    ['up','Tests à chaque envoi','À chaque envoi sur GitHub, toute la suite de tests se lance toute seule. Le résultat est dans l’onglet Actions du dépôt : coche verte ou croix rouge.','']
  ]},
  {date:'2026-10-13',id:'0d5d387',push:'Nettoyage du code : fonctions et styles inutilisés retirés',items:[
    ['up','Code allégé','Six fonctions qui ne servaient plus, les restes de l’ancienne liste « Noms des cours » des Paramètres et 22 styles sans usage sont retirés. Rien ne change à l’écran.','']
  ]},
  {date:'2026-10-13',id:'7bc2f25',push:'Plus rapide et moins de lectures : horaire en mémoire, présences par période',items:[
    ['up','Présences par période','Les pages Classes et Élèves ne chargent plus toutes les présences de l’année : seulement la période affichée, le mois en cours par défaut. « Depuis la rentrée » et la fiche d’un élève chargent l’année.','classes'],
    ['up','Page Élèves','Elle a les mêmes périodes que la page Classes : cette semaine, ce mois, depuis la rentrée.','eleves'],
    ['up','Horaire en mémoire','L’horaire de chaque journée se calcule une seule fois, puis sert à toutes les pages jusqu’au prochain changement.',''],
    ['fix','Séance ancienne','Ouvrir une séance passée depuis l’historique ou les examens va chercher ses présences, au lieu de la montrer « à prendre ».','']
  ]},
  {date:'2026-10-13',id:'82e5d07',push:'Journées de reprise : modules à reprendre, une reprise par examen échoué, échec du module',items:[
    ['new','Journées de reprise','Dans Examens, l’onglet des reprises : on crée d’abord la journée (date, moment, classes), puis on y ajoute les modules à reprendre.','examens'],
    ['new','Une reprise par examen échoué','Chaque élève qui a échoué ou manqué un examen d’un module ajouté le reprend ce jour-là. La liste se fait toute seule.','examens'],
    ['new','Échec du module','Une reprise réussie devient « réussi en reprise ». Une reprise ratée devient « échec du module », visible dans la grille, la fiche de l’élève et le relevé.','examens'],
    ['up','Pour l’élève','« Mes examens » donne, pour chaque examen à reprendre, la date de sa reprise.',''],
    ['up','Note de reprise','Une note en % inscrit l’issue de la reprise selon le seuil de réussite. Une reprise inscrite par erreur s’annule.','examens']
  ]},
  {date:'2026-10-13',id:'184d131',push:'Examens : notes en % et seuil de réussite',items:[
    ['new','Notes en %','Dans les résultats d’un examen, une case « % » par élève. La note est facultative et inscrit le résultat toute seule : réussi à partir du seuil.','examens'],
    ['new','Seuil de réussite','Il se règle dans Paramètres (60 % au départ).','params'],
    ['up','Notes affichées partout','Dans la grille des résultats, la fiche de l’élève, « Mes examens » et le relevé imprimé. La liste des examens corrigés donne la moyenne.','examens']
  ]},
  {date:'2026-10-13',id:'dc458c1',push:'Locaux et équipements, avec détection des conflits',items:[
    ['new','Locaux et équipements','La liste des salles, camions, tours ou bassins de l’école se tient dans Paramètres.','params'],
    ['new','Par cours de module','Dans l’onglet Cours d’un module, on choisit ce que chaque cours demande. Cela vaut pour toutes les classes.','modules'],
    ['new','Conflits','Deux séances qui veulent le même local ou le même équipement au même moment sont signalées dans le calendrier, dans Affectations et dans la fenêtre de la séance.','affectations'],
    ['up','Pour une séance seulement','La fenêtre d’une séance permet de changer ses locaux et équipements sans toucher au module.','calendar'],
    ['fix','Fichiers exportés','Un caractère invisible traînait dans le code des exports ; il est maintenant écrit proprement.','']
  ]},
  {date:'2026-10-13',id:'37dc969',push:'Import d’une liste d’élèves et copie de l’horaire d’une classe',items:[
    ['new','Liste d’élèves depuis un fichier','Dans la fiche d’une classe, « Inscrire des élèves » accepte un fichier CSV ou une liste collée d’Excel : numéro, nom, courriel, téléphone. Les élèves déjà dans la classe sont ignorés.','classes'],
    ['new','Copier l’horaire d’une classe','Dans l’onglet Modules d’une classe : on choisit la classe à copier et la première journée. Les séances suivent dans le même ordre, en sautant les fins de semaine et les congés.','classes'],
    ['up','Importer depuis la page Élèves','Le bouton « Importer une liste » mène à l’inscription de la classe choisie.','eleves']
  ]},
  {date:'2026-10-13',id:'6c30175',push:'Historique : qui a fait quoi, et quand',items:[
    ['new','Historique','Un nouveau menu pour l’administration. Chaque séance annulée, rétablie, déplacée, ajoutée ou supprimée y est inscrite, avec le nom de la personne et l’heure.','historique'],
    ['new','Affectations dans l’historique','Les candidatures, les approbations, les refus, les attributions, les retraits et les demandes de remplacement.','historique'],
    ['new','Modules dans l’historique','Les modules créés, modifiés ou supprimés, et les cours ou examens ajoutés ou retirés.','historique'],
    ['up','Recherche et filtres','L’historique se filtre par sujet et se cherche par nom de personne ou de module. Une ligne ouvre la séance concernée.','historique']
  ]},
  {date:'2026-10-13',id:'78b39d2',push:'Notifications : une cloche dans le site',items:[
    ['new','Cloche de notifications','En haut de chaque page. L’enseignant y voit ses candidatures approuvées ou refusées, les séances qu’on lui attribue ou retire, et ses séances annulées.',''],
    ['new','Pour l’administration','Les demandes de remplacement et les nouvelles candidatures.','affectations'],
    ['new','Pour les élèves','Les séances annulées de leur classe.',''],
    ['up','Séance annulée','Le site note quand et par qui une séance a été annulée.','calendar']
  ]},
  {date:'2026-10-13',id:'33d9ffb',push:'Impression : horaire de la semaine, feuille de présences, relevé de résultats',items:[
    ['new','Imprimer l’horaire de la semaine','Le bouton d’impression du calendrier (ou « Imprimer » dans la fiche d’une classe) prépare une page par classe, ou l’horaire d’un enseignant.','calendar'],
    ['new','Feuille de présences','Au même endroit : les élèves en lignes, les séances de la semaine en colonnes, à cocher à la main. Les présences déjà prises y sont inscrites.','classes'],
    ['new','Relevé de résultats','Dans l’onglet Examens de la fiche d’un élève, « Imprimer le relevé ». L’élève peut imprimer le sien depuis « Mes examens ».','eleves'],
    ['up','PDF','La fenêtre d’impression du navigateur permet d’enregistrer chaque feuille en PDF.','']
  ]},
  {date:'2026-10-13',id:'71e0fc1',push:'Heures enseignées par enseignant et par mois, avec export',items:[
    ['new','Heures enseignées','Dans Personnel, l’affichage « Heures » donne les heures données par chaque enseignant, mois par mois, depuis la rentrée.','personnel'],
    ['new','Export pour la paie','Le bouton Exporter remet un fichier (CSV, lisible dans Excel) pour le mois choisi ou pour l’année : un sommaire par enseignant, puis le détail séance par séance.','personnel']
  ]},
  {date:'2026-10-13',id:'0a1cdbb',push:'Nouveautés : les changements regroupés par push',items:[
    ['new','Nouveautés par push','Chaque envoi du site (push) a son bloc : son numéro, son titre, sa date, son identifiant sur GitHub et ce qu’il a changé. Le regroupement par date reste disponible.','nouveautes']
  ]},
  {date:'2026-10-13',id:'12976b2',push:'Modules : cours, examens et chargé de cours ; séances par classe',items:[
    ['new','Cours d’un module','Chaque module a maintenant ses cours : numéro, type et enseignants requis. Ils valent pour toutes les classes et ont été repris de l’horaire.','modules'],
    ['new','Examens d’un module','Chaque module a sa liste d’examens, théoriques ou pratiques.','modules'],
    ['new','Chargé de cours','Chaque module a son chargé de cours, qui donne ses séances à toutes les classes. Il remplace le titulaire par classe.','modules'],
    ['up','Séances','Un cours donné à une classe, à une date, s’appelle maintenant une séance. Une séance peut couvrir plusieurs cours.','calendar'],
    ['up','Enseignants requis','Le nombre se règle sur chaque cours du module, et plus dans les réglages du module.','modules'],
    ['up','Supprimer un module','Un module qui a des cours ne peut plus être supprimé.','modules'],
    ['fix','Deux personnes en même temps','Chaque séance s’enregistre à part : deux administrateurs ne s’écrasent plus en modifiant le même module.',''],
    ['fix','Numéros avec un trait d’union','« 16-6 » s’affiche comme un seul cours, et non plus « 16 et 6 ».','calendar']
  ]},
  {date:'2026-10-10',id:'37ca51b',push:'Page Nouveautés pour l’administration, sous Paramètres',items:[
    ['new','Page Nouveautés','La liste des nouvelles fonctions, des améliorations et des corrections du site, ici même.','nouveautes']
  ]},
  {date:'2026-10-10',id:'ff60bf6',push:'Corrections après l’inspection complète du site (23 points)',items:[
    ['new','Conflits d’horaire','Un enseignant placé dans deux cours en même temps est signalé dans le calendrier et dans Affectations.','affectations'],
    ['up','Un seul formulaire « Ajouter un cours »','Le même depuis le calendrier, une classe, un module ou les examens. Un examen ou une reprise est un cours d’un type particulier.','calendar'],
    ['up','Vocabulaire','Un module a des cours ; ce qui n’appartient à aucun module est une activité. « Séance » a disparu et « Enseignant principal » remplace « Prof principal ».',''],
    ['up','Listes au même style','Élèves, personnel et calendrier scolaire ont la même présentation que les classes. Les élèves sont rangés par numéro.','eleves'],
    ['up','Fin de semaine et téléphone','Le samedi et le dimanche, le calendrier ouvre sur la semaine qui vient. Sur téléphone, le menu commence replié.','calendar'],
    ['up','Personnel','Statut « Suppléant », fonction « Instructeur ». Un enseignant en congé ne reçoit plus de nouveaux cours.','personnel'],
    ['fix','Résultats de l’élève','Chaque élève voit ses résultats d’examens, et seulement les siens.',''],
    ['fix','Fenêtre d’un cours','Elle ne montre que ce jour-là. On ne peut plus supprimer tout un module par erreur.','calendar'],
    ['fix','« Prochain examen »','Il n’affiche plus la journée de reprise à la place d’un examen.','classes'],
    ['fix','Présences à rattraper de l’enseignant','Chaque ligne affiche la date du cours.',''],
    ['fix','Compteurs d’enseignants','Ils comptent les cours de la semaine, instructeurs approuvés compris.','personnel'],
    ['fix','Fiche d’élève','« Contact d’urgence » et « Courriel » remplacent les champs pensés pour des parents.','eleves'],
    ['fix','Calendrier scolaire','La liste de tous les examens est remplacée par un résumé.','annee'],
    ['fix','Affichage sur téléphone','Le bouton du menu ne passe plus par-dessus le nom, et l’en-tête de la semaine est réparé.',''],
    ['fix','Connexion','Un administrateur qui se connecte après un enseignant arrive bien dans l’espace administrateur.','']
  ]},
  {date:'2026-10-10',id:'51263f0',push:'Gestion des cours : modules, enseignants requis, candidatures et disponibilités',items:[
    ['new','Modules','Le catalogue du programme : heures de théorie et de pratique, enseignants requis, cours de chaque classe, examens et dates de reprise.','modules'],
    ['new','Affectations','Les cours à régler, les candidatures à approuver ou refuser, les demandes de remplacement, et les enseignants attribués sur le nombre requis.','affectations'],
    ['new','Disponibilités et « Mes cours » des enseignants','Chaque enseignant indique ses jours disponibles, postule aux cours à pourvoir, suit ses candidatures et peut demander un remplacement.',''],
    ['new','Compétences des enseignants','Les modules que chacun peut donner se cochent dans son dossier. Les cours à pourvoir lui sont proposés selon cette liste.','personnel']
  ]},
  {date:'2026-10-09',id:'9c96822',push:'Examens : grille des résultats et onglets Examens dans les fiches',items:[
    ['new','Grille des résultats','Les élèves en lignes, les examens en colonnes, une case colorée par résultat.','examens'],
    ['new','Examens dans les fiches','Un onglet Examens dans la fiche de chaque classe et de chaque élève.','classes']
  ]},
  {date:'2026-10-09',id:'c40025a',push:'Examens refaits : tableau de bord, résultats et reprises',items:[
    ['new','Examens : résultats et reprises','Un tableau de bord (à venir, résultats à entrer, reprises à faire, taux de réussite). Chaque élève reçoit Réussi, Échec ou Absent ; un échec devient une reprise.','examens']
  ]},
  {date:'2026-10-09',id:'677ab77',push:'Fiche de classe : une ligne par élève, plus lisible',items:[
    ['up','Fiche de classe','Une ligne par élève, avec sa présence, ses absences et ses retards en gros.','classes']
  ]},
  {date:'2026-10-09',id:'127a9dd',push:'Classes : une ligne par classe, plus lisible',items:[
    ['up','Liste des classes','Une ligne par classe, avec les chiffres importants en gros.','classes']
  ]},
  {date:'2026-10-09',id:'6e4e148',push:'Classes et présences réunies sur une seule page',items:[
    ['up','Classes et présences réunies','Le menu Présences a disparu : le taux de présence et les cours à rattraper sont dans chaque classe, les présences du personnel dans Personnel.','classes'],
    ['fix','Classes sans élèves','Elles ne comptent plus de présences en retard.','classes']
  ]},
  {date:'2026-10-09',id:'48db4a1',push:'Présences : moins d’information à l’écran',items:[
    ['up','Présences : l’essentiel','La page garde seulement le taux de présence de chaque classe et ce qui reste à rattraper.','classes']
  ]},
  {date:'2026-10-09',id:'ba6cfd5',push:'Page Présences refaite : cartes par classe et fiche de présences',items:[
    ['up','Page Présences refaite','Une carte par classe, et une fiche de présences pour chacune.','classes']
  ]},
  {date:'2026-10-09',id:'8cd2275',push:'Page Classes refaite : cartes et fiche de classe',items:[
    ['up','Page Classes refaite','Une carte par classe, et une fiche de classe avec ses élèves, ses cours et ses réglages.','classes']
  ]},
  {date:'2026-10-09',id:'3163116',push:'Démo : un même cours avant-midi et après-midi devient « Toute la journée »',items:[
    ['up','Journées complètes','Un même cours donné l’avant-midi et l’après-midi devient une seule journée dans l’horaire.','calendar']
  ]},
  {date:'2026-10-09',id:'b6e14fc',push:'Examens en couleur foncée',items:[
    ['up','Examens en couleur foncée','Ils se distinguent des cours au premier coup d’œil.','calendar']
  ]},
  {date:'2026-10-09',id:'5542221',push:'Prof principal de chaque classe',items:[
    ['new','Enseignant principal','Chaque classe a son enseignant principal.','classes']
  ]},
  {date:'2026-10-09',id:'a30a465',push:'Vue Jour : une journée, les classes en colonnes',items:[
    ['new','Vue « Jour »','Une journée avec les classes en colonnes.','calendar']
  ]},
  {date:'2026-10-09',id:'d1ace07',push:'Journée de corvée de ménage colorée en entier',items:[
    ['up','Corvée de ménage en couleur','La journée de corvée est colorée en entier dans l’horaire.','calendar']
  ]},
  {date:'2026-10-08',id:'606328e',push:'Corvée de ménage : pour toute la classe, toute la journée',items:[
    ['up','Corvée de ménage','Elle vaut pour toute la classe, toute la journée.','calendar']
  ]},
  {date:'2026-10-08',id:'b1ec9cb',push:'Avant-midi / après-midi au lieu des heures, sigle devant le nom du cours',items:[
    ['up','Demi-journées','Avant-midi, après-midi ou toute la journée à la place des heures, et le code du module devant son nom.','calendar']
  ]},
  {date:'2026-10-08',id:'c9a9793',push:'Affichages des cours plus complets',items:[
    ['up','Cartes et fenêtre d’un cours','Elles montrent le numéro du cours, le local et l’état des présences.','calendar']
  ]},
  {date:'2026-10-08',id:'69aeed5',push:'Listes : toute la ligne ouvre la fiche',items:[
    ['up','Lignes cliquables','Dans les listes des élèves et du personnel, toute la ligne ouvre la fiche.','eleves']
  ]},
  {date:'2026-10-08',id:'626f432',push:'Fiches plus claires : chiffres clés et onglets',items:[
    ['up','Fiches plus claires','Les chiffres clés en haut, puis des onglets : un sujet à la fois.','eleves']
  ]},
  {date:'2026-10-08',id:'d2fb7d2',push:'Fiches : le compte passe dans l’en-tête',items:[
    ['up','Compte dans l’en-tête de la fiche','Le compte de la personne se voit et se modifie en haut de sa fiche.','eleves']
  ]},
  {date:'2026-10-08',id:'395018a',push:'Fiches en pleine page pour les élèves et le personnel',items:[
    ['new','Fiches en pleine page','Le dossier d’un élève ou d’un membre du personnel, avec Précédent et Suivant pour passer de l’un à l’autre.','eleves']
  ]},
  {date:'2026-10-08',id:'f112874',push:'Le rôle et la classe sont choisis par l’administration',items:[
    ['up','Rôle et classe choisis par l’administration','La demande de compte ne demande plus le rôle ni la classe : l’administration les choisit en l’approuvant.','comptes']
  ]},
  {date:'2026-10-08',id:'9518d74',push:'Ajoute un serveur local pour essayer le site sur son ordinateur',items:[
    ['new','Site local','Un fichier à double-cliquer ouvre le site sur son ordinateur, pour l’essayer sans le mettre en ligne.','']
  ]},
  {date:'2026-10-08',id:'107269e',push:'Démo avec connexion : comptes de démo, déconnexion et demandes de compte',items:[
    ['new','Démo avec connexion','Des comptes de démonstration, la déconnexion et les demandes de compte, pour essayer tout le parcours.','']
  ]},
  {date:'2026-10-08',id:'0c4388a',push:'Connexion par courriel et demandes de compte (Firebase)',items:[
    ['new','Comptes et connexion','Un écran de connexion, des demandes de compte approuvées par l’administration, et la déconnexion.','comptes']
  ]},
  {date:'2026-10-08',id:'94669b1',push:'Renomme le projet en Caserne-École',items:[
    ['up','Nom du site','Le site s’appelle maintenant Caserne-École.','']
  ]},
  {date:'2026-10-08',id:'aa1e47d',push:'Renomme le projet en Site Pompier School',items:[
    ['up','Nom provisoire','Le projet s’est appelé « Site Pompier School » pendant quelques heures.','']
  ]},
  {date:'2026-10-07',id:'02b918a',push:'Calendrier des cours : page claude.ai, démo GitHub Pages et tests',items:[
    ['new','Mise en service','L’horaire annuel des classes, les présences, les examens, le calendrier scolaire et les dossiers des élèves et du personnel.','calendar'],
    ['up','Cartes de l’horaire plus lisibles','Une ligne pour le moment et le type, puis le module.','calendar'],
    ['up','Barre d’outils sur une seule ligne','Moins d’informations, les mêmes commandes.','calendar'],
    ['up','Bandeau de démonstration masquable','Un bouton le cache pour voir le site comme en service.',''],
    ['up','Retour à la classe cliquée','En revenant au calendrier de toutes les classes, on retrouve la ligne de la classe qu’on regardait.','calendar']
  ]}
];
const NV_TYPES={new:['ok','Nouveau'],up:['info','Amélioration'],fix:['warn','Correction']};
/* Ce qui a été vu : la clé du dernier push ouvert (date + numéro du push, car il y a souvent plusieurs pushes le même jour).
   Une ancienne valeur enregistrée est une date seule : tout ce jour-là compte comme vu. */
const nvKey=i=>NOUVEAUTES[i].date+'#'+String(NOUVEAUTES.length-i).padStart(3,'0');
const nvSeenKey=()=>{const s=S.nvSeen||'';return s&&!s.includes('#')?s+'#999':s;};
const nvLatest=()=>nvKey(0);
const nvUnseen=()=>NOUVEAUTES.reduce((n,v,i)=>n+(nvKey(i)>nvSeenKey()?v.items.length:0),0);
function newsPage(){
  const st=S.pg, f=NV_TYPES[st.nf]?st.nf:'', all=!!st.nall, byDate=st.nv==='date', N=NOUVEAUTES.length;
  if(st.since==null) st.since=nvSeenKey();
  // la pastille du menu disparaît dès qu’on a ouvert la page
  if(S.nvSeen!==nvLatest()){S.nvSeen=nvLatest();savePrefs();schedule();}
  const cnt={new:0,up:0,fix:0};let tot=0;for(const v of NOUVEAUTES)for(const it of v.items){cnt[it[0]]++;tot++;}
  const view=`<div class="seg" role="group" aria-label="Regrouper les changements">${[['','push','Par push'],['date','date','Par date']].map(([k,id,l])=>`<button type="button" id="nv-v-${id}" data-act="pg-set" data-k="nv" data-v="${k}" aria-pressed="${byDate===(k==='date')}">${l}</button>`).join('')}</div>`;
  const seg=`<div class="seg" role="group" aria-label="Filtrer">${[['','Tout',tot],['new','Nouvelles fonctions',cnt.new],['up','Améliorations',cnt.up],['fix','Corrections',cnt.fix]].map(([k,l,n])=>`<button type="button" id="nv-f-${k||'all'}" data-act="pg-set" data-k="nf" data-v="${k}" aria-pressed="${f===k}">${l} · ${n}</button>`).join('')}</div>`;
  const pages=new Set(NAV.admin.map(n=>n[0]));
  const row=([t,titre,texte,page])=>`<article class="nv-row"><span class="chip ${NV_TYPES[t][0]}">${NV_TYPES[t][1]}</span><div class="xm-t"><b>${esc(titre)}</b><small>${esc(texte)}</small></div><div class="xm-end">${page&&pages.has(page)&&page!=='nouveautes'?`<button class="btn sm" type="button" data-act="nav" data-page="${page}">Ouvrir</button>`:''}</div></article>`;
  /* Un bloc par push, ou un bloc par jour (les pushes du même jour réunis) */
  let groups;
  if(byDate){
    const m=new Map();
    NOUVEAUTES.forEach((v,i)=>{const g=m.get(v.date)||{date:v.date,items:[],n:0,fresh:false};g.items=g.items.concat(v.items);g.n++;if(nvKey(i)>st.since)g.fresh=true;m.set(v.date,g);});
    groups=[...m.values()];
  }else groups=NOUVEAUTES.map((v,i)=>({p:v,num:N-i,date:v.date,items:v.items,fresh:nvKey(i)>st.since}));
  /* avec un filtre, on garde seulement les blocs qui ont ce type de changement, puis on en montre les premiers */
  const vis=groups.map(g=>Object.assign({},g,{its:g.items.filter(it=>!f||it[0]===f)})).filter(g=>g.its.length);
  const lim=byDate?2:5, shown=all?vis:vis.slice(0,lim);
  const blocks=shown.map(g=>{
    const items=g.its;
    const d=parse(g.date), day=`${dayLabel(d)} ${d.getFullYear()}`, fresh=g.fresh?'<span class="chip exam">Depuis votre dernière visite</span>':'', n=`<span class="nv-n">${pl(items.length,'changement','changements')}</span>`;
    const link=g.p?(g.p.id?`<a href="${NV_REPO}/commit/${esc(g.p.id)}" target="_blank" rel="noopener" title="Voir ce push sur GitHub">${esc(g.p.id)}</a>`:`<a href="${NV_REPO}/commits/main" target="_blank" rel="noopener" title="Voir les pushes sur GitHub">le plus récent</a>`):'';
    const head=g.p?`<div class="xm-hd nv-hd nv-push"><span class="cl-num sm nv-num" title="Push n° ${g.num}">${g.num}</span><div class="nv-pt"><b>${esc(g.p.push)}</b><small>${esc(day)} · push ${link}</small></div>${fresh}${n}</div>`
      :`<div class="xm-hd nv-hd"><span>${esc(day)}</span>${g.n>1?`<span class="nv-k">${g.n} pushes</span>`:''}${fresh}${n}</div>`;
    return `<section class="cl-list nv-list" id="nv-${g.p?'p'+g.num:g.date}">${head}${items.map(row).join('')}</section>`;
  }).join('');
  const more=!all&&vis.length>lim?`<div class="row u-mt4"><button class="btn" type="button" id="nv-more" data-act="pg-set" data-k="nall" data-v="1">${byDate?'Voir les jours précédents':`Voir les ${vis.length-lim} pushes précédents`}</button></div>`:'';
  return `<div class="toolbar">${view}${seg}</div>`+(blocks||'<section class="panel"><p class="help">Rien de ce type dans les dernières mises à jour.</p></section>')+more;
}

/* ---------- Pages : calendrier scolaire ---------- */
function keyDates(){
  const c=cfg(), out=[];
  if(c.debut) out.push({date:c.debut,label:'Premier jour de classe',chip:['ok','Rentrée']});
  for(const e of c.etapes||[]){if(e.du)out.push({date:e.du,label:'Début : '+(e.nom||'Étape'),chip:['info','Étape']});if(e.au)out.push({date:e.au,label:'Fin : '+(e.nom||'Étape'),chip:['info','Étape']});}
  for(const k of c.conges||[]) if(k.du) out.push({date:k.du,end:k.au&&k.au!==k.du?k.au:'',label:k.nom||'Congé',chip:['warn','Congé']});
  if(c.fin) out.push({date:c.fin,label:'Dernier jour de classe',chip:['ok','Fin']});
  return out.sort((a,b)=>a.date.localeCompare(b.date));
}
function yearPage(){
  const c=cfg(), t=todayISO(), st=S.pg, all=!!st.all, adm=isAdmin();
  let head='';
  if(c.debut&&c.fin){
    const tot=Math.max(1,daysBetween(c.debut,c.fin)), el=Math.min(tot,Math.max(0,daysBetween(c.debut,t))), p=Math.round(el/tot*100);
    const cur=(c.etapes||[]).find(e=>e.du<=t&&t<=e.au), nx=(c.conges||[]).filter(k=>k.du>=t).sort((a,b)=>a.du.localeCompare(b.du))[0];
    head=`<div class="kpis"><div class="kpi"><span>Année scolaire</span><b>${esc(c.annee||c.debut.slice(0,4))}</b><small>Du ${esc(longDate(parse(c.debut)))} au ${esc(longDate(parse(c.fin)))}</small></div><div class="kpi"><span>Étape en cours</span><b>${esc(cur?cur.nom:'—')}</b><small>${cur?'Jusqu’au '+esc(longDate(parse(cur.au))):'Aucune étape en cours'}</small></div><div class="kpi"><span>Année écoulée</span><b>${p} %</b><div class="meter u-m8-0-0"><i style="width:${p}%"></i></div></div><div class="kpi"><span>Prochain congé</span><b class="u-fs125">${esc(nx?nx.nom:'—')}</b><small>${nx?esc(longDate(parse(nx.du)))+' · dans '+pl(daysBetween(t,nx.du),'jour','jours'):''}</small></div></div>`;
  }else if(adm) head='<div class="notice warn"><p>Indiquez le premier et le dernier jour de classe dans Paramètres pour afficher l’avancement de l’année.</p></div>';
  const items=keyDates().filter(x=>all||(x.end||x.date)>=t);
  const tl=items.length?`<ul class="tl">${items.map(x=>{const d=parse(x.date), past=(x.end||x.date)<t;
    return `<li class="${past?'past':''}">${xDate({date:x.date},'')}<span class="t">${x.exam?`<button class="link" type="button" data-act="exam" data-id="${esc(x.exam)}">${esc(x.label)}</button>`:`<b>${esc(x.label)}</b>`}<span>${esc(WD[d.getDay()]+' '+dn(d)+' '+fMonth.format(d))}${x.end?' au '+esc(shortDate(parse(x.end))):''}${x.sub?' · '+esc(x.sub):''}</span></span><span class="chip ${x.chip[0]}">${x.chip[1]}</span></li>`;}).join('')}</ul>`:'<p class="help">Aucune date à venir.</p>';
  const et=(c.etapes||[]).map((e,i)=>({e,i})).sort((a,b)=>String(a.e.du).localeCompare(String(b.e.du)));
  const cg=(c.conges||[]).map((k,i)=>({k,i})).sort((a,b)=>String(a.k.du).localeCompare(String(b.k.du)));
  const rng=(a,b)=>b&&b!==a?`${shortDate(parse(a))} au ${shortDate(parse(b))}`:shortDate(parse(a));
  return head+`<div class="two"><section class="panel"><div class="t-head u-mb6"><h2 class="u-m0">Dates importantes</h2><button class="btn sm ghost" type="button" data-act="pg-set" data-k="all" data-v="${all?'':'1'}">${all?'Masquer les dates passées':'Voir toute l’année'}</button></div>${tl}</section>
    <div class="stackp">${(()=>{const mine=x=>S.role==='teacher'?x.tch.includes(S.teacher):S.role==='student'?x.grp===S.group:true, up=allExamItems().filter(x=>x.date>=t&&mine(x)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start), ex=up.filter(x=>!x.rep), rp=up.find(x=>x.rep), d0=ex[0]&&parse(ex[0].date), d1=rp&&parse(rp.date);
      return `<section class="panel" id="yr-exams"><h2>Examens</h2><p class="help u-mb8">${ex.length?`<b>${ex.length}</b> ${ex.length>1?'examens à venir':'examen à venir'}. Prochain : ${esc(dayLabel(d0).toLowerCase())}.`:'Aucun examen à venir.'}${rp?` Prochaine journée de reprise : ${esc(dayLabel(d1).toLowerCase())}.`:''}</p><div class="row"><button class="btn sm" type="button" data-act="nav" data-page="examens">Voir les examens</button></div></section>`;})()}<section class="panel"><h2>Étapes</h2>${et.length?`<ul class="plist">${et.map(({e,i})=>`<li><span><b>${esc(e.nom||'Étape')}</b> <span class="muted">${esc(rng(e.du,e.au))}</span></span>${adm?`<button type="button" class="x" data-act="p-del-etape" data-i="${i}" aria-label="${esc('Retirer '+(e.nom||'cette étape'))}"${dis()}>×</button>`:''}</li>`).join('')}</ul>`:'<p class="help">Aucune étape inscrite.</p>'}
      ${adm?`<form class="inline-add u-mt10" data-form="p-add-etape"><label class="field"><span>Nom</span><input id="p-enom" maxlength="40" placeholder="Étape 1" autocomplete="off"></label><label class="field u-f0-150"><span>Du</span><input type="date" id="p-edu"></label><label class="field u-f0-150"><span>Au</span><input type="date" id="p-eau"></label><button class="btn" type="submit"${dis()}>Ajouter</button></form>`:''}</section>
    <section class="panel"><h2>Congés et journées pédagogiques</h2><p class="help u-mb8">Aucun cours n’est affiché ces jours-là.</p>${cg.length?`<ul class="plist">${cg.map(({k,i})=>`<li><span><b>${esc(k.nom||'Congé')}</b> <span class="muted">${esc(rng(k.du,k.au))}</span></span>${adm?`<button type="button" class="x" data-act="p-del-conge" data-i="${i}" aria-label="${esc('Retirer '+(k.nom||'ce congé'))}"${dis()}>×</button>`:''}</li>`).join('')}</ul>`:'<p class="help">Aucun congé inscrit.</p>'}
      ${adm?`<form class="inline-add u-mt10" data-form="p-add-conge"><label class="field"><span>Nom</span><input id="p-cnom" maxlength="60" placeholder="Journée pédagogique" autocomplete="off"></label><label class="field u-f0-150"><span>Du</span><input type="date" id="p-cdu"></label><label class="field u-f0-150"><span>Au</span><input type="date" id="p-cau"></label><button class="btn" type="submit"${dis()}>Ajouter</button></form>`:''}</section></div></div>`;
}

/* ---------- Pages : paramètres ----------
   Onze sections (dans le menu de gauche). Chaque réglage est gardé dans config/ecole et agit vraiment sur le site ;
   un champ absent garde le fonctionnement par défaut.
   École : nom, nomCourt, resp, programme, web, adresse, tel, courriel   Annonces : annonces [] (voir 21-annonces.js)
   Année : annee, debut, fin   Horaire : moments { am, pm }, requisDef, horizon, vueCal, menage
   Résultats : seuil, notesEleves, presOk, presWarn, motivePresent, retardPresent
   Élèves : grades [{ nom, c }]   Personnel : fonctions []   Droits : perms { cand, auto, remp, pres, notes }
   Menu : couleur, couleurPerso, vueDefaut, ouverture, menuMasque [], menuNoms {}   Notifications : notifs { … }
   Impression : impLogo, impCoord, impDate, pied, impSign */
const PS_TABS=[['ecole','École','gear'],['annonces','Annonces','mega'],['annee','Année scolaire','year'],['horaire','Horaire','cal'],['resultats','Résultats et présences','exam'],['eleves','Élèves','users'],['personnel','Personnel','user'],['acces','Droits et accès','key'],['menu','Menu et affichage','layers'],['notifs','Notifications','bell'],['impression','Impression','print'],['donnees','Données','down']];
const COULEURS=[['','Rouge pompier','#C62F2A','#AD2722'],['orange','Orange','#C2410C','#9A3412'],['vert','Vert','#15803D','#166534'],['bleu','Bleu','#1D4ED8','#1E40AF'],['bordeaux','Bordeaux','#9F1239','#881337'],['ardoise','Ardoise','#334155','#1E293B']];
/* Entrées du menu que l’administration peut masquer ou renommer (le calendrier, les paramètres et les nouveautés restent toujours) */
const MENU_OPT=[['affectations','Affectations'],['classes','Classes'],['eleves','Élèves et personnel'],['modules','Modules et examens'],['stock','Stock'],['compta','Compta'],['comptes','Comptes'],['historique','Historique']];
const NF_OPT=[['cand','Administration','Les nouvelles candidatures des enseignants'],['remp','Administration','Les demandes de remplacement'],['retard','Administration','Les présences en retard de la semaine'],['combler','Administration','Les séances à combler des 14 prochains jours'],['stock','Administration','Le stock : inspections en retard, consommables sous le seuil'],['compta','Administration','La compta : élèves en retard de paiement, paie à approuver'],['aff','Enseignants','Leurs candidatures approuvées ou refusées, les séances qu’on leur attribue ou retire'],['annulT','Enseignants','Leurs séances annulées'],['retardT','Enseignants','Leurs présences en retard'],['notesT','Enseignants','Leurs examens passés sans tous les résultats'],['annulE','Élèves','Les séances annulées de leur classe']];
/* Ce que les enseignants peuvent faire (tout est permis par défaut, sauf l’approbation automatique) */
const PERM_OPT=[['cand','Postuler aux séances à pourvoir','Les séances qui cherchent un enseignant leur sont proposées selon leurs disponibilités.'],['auto','Candidatures approuvées automatiquement','S’il reste une place, la séance est attribuée sans attendre l’administration.'],['remp','Demander un remplacement','Pour une séance qui leur est attribuée.'],['pres','Prendre les présences de leurs séances',''],['notes','Saisir les résultats des examens qu’ils donnent ou surveillent',''],['paieEns','Voir leurs relevés de paie','Dans leur profil : chaque mois approuvé, les heures et le montant.']];
const PERM_EL=[['equipEl','Leur équipement attribué','Dans leur profil, avec leur feuille de dotation.'],['compteEl','Leur compte','Solde, retard, prochaine échéance, paiements et reçus.']];
/* Grades des élèves dans la classe, du plus haut au plus bas ; la couleur sert aux cartes et aux étiquettes */
const GRADE_C=[['cap','Rouge foncé','#9F2D35'],['lt','Marine','#1E3A5F'],['vert','Vert forêt','#1F5F45'],['or','Doré','#8A6416'],['gris','Gris','#4B5563']];
const GRADES_DEF=[{nom:'Capitaine',c:'cap'},{nom:'Lieutenant 1',c:'lt'},{nom:'Lieutenant 2',c:'lt'}];
const FONCTIONS_DEF=FONCTIONS.slice();
const ACCUEIL_OPT=[['accueil','Accueil'],['calendar','Calendrier'],['affectations','Affectations'],['classes','Classes'],['eleves','Élèves et personnel'],['modules','Modules et examens']];
const nfOn=k=>((cfg().notifs||{})[k])!==false;
const permOn=k=>{const v=(cfg().perms||{})[k];return k==='auto'?v===true:v!==false;};
const presOk=()=>{const n=+cfg().presOk;return n>=1&&n<=100?n:95;};
const presWarn=()=>{const n=cfg().presWarn;return n!==''&&n!=null&&+n>=0&&+n<=presOk()?+n:Math.min(90,presOk());};
const reqDef=()=>{const n=cfg().requisDef;return n===''||n==null||isNaN(+n)?1:Math.max(0,Math.min(9,Math.round(+n)));};
const horizonJ=()=>{const n=Math.round(+cfg().horizon);return n>=7&&n<=365?n:150;};
const gradesL=()=>{const g=cfg().grades;return Array.isArray(g)&&g.length?g.filter(x=>x&&String(x.nom||'').trim()):GRADES_DEF;};
const menuNom=k=>String((cfg().menuNoms||{})[k]||'').trim();
const okHex=h=>/^#[0-9a-f]{6}$/i.test(h||'');
/* une teinte plus foncée pour le survol d’une couleur choisie librement */
const darker=h=>'#'+[1,3,5].map(i=>pad(Math.round(parseInt(h.slice(i,i+2),16)*.82).toString(16))).join('');
/* Applique les réglages qui changent l’apparence ou les listes : heures des moments, couleur principale, fonctions du personnel */
let cfgInit=false;
function applyConfig(){
  const c=cfg(), m=c.moments, am=PERIODES[0], pm=PERIODES[1], jr=PERIODES[2];
  const ok=t=>/^\d{1,2}:\d{2}$/.test(t||'');
  am.debut=m&&m.am&&ok(m.am.debut)?m.am.debut:'08:00';am.fin=m&&m.am&&ok(m.am.fin)?m.am.fin:'11:00';
  pm.debut=m&&m.pm&&ok(m.pm.debut)?m.pm.debut:'12:00';pm.fin=m&&m.pm&&ok(m.pm.fin)?m.pm.fin:'15:00';
  jr.debut=am.debut;jr.fin=pm.fin;
  const st=document.documentElement.style, col=c.couleur==='perso'&&okHex(c.couleurPerso)?['perso','',c.couleurPerso,darker(c.couleurPerso)]:COULEURS.find(x=>x[0]===(c.couleur||''))||COULEURS[0];
  if(col[0]){st.setProperty('--accent',col[2]);st.setProperty('--accent-hover',col[3]);st.setProperty('--today',col[2]);}
  else{st.removeProperty('--accent');st.removeProperty('--accent-hover');st.removeProperty('--today');}
  const fl=Array.isArray(c.fonctions)&&c.fonctions.length?c.fonctions:FONCTIONS_DEF;
  if(fl.join('|')!==FONCTIONS.join('|')) FONCTIONS.splice(0,FONCTIONS.length,...fl);
  /* à l’ouverture du site : la vue du calendrier et la page d’accueil choisies (si la personne n’a rien choisi elle-même) */
  if(!cfgInit&&S.data.config){cfgInit=true;
    if(c.vueCal==='jour'&&!prefs.view) S.view='jour';
    if(S.role==='admin'&&S.page==='accueil'&&c.ouverture&&c.ouverture!=='accueil'&&navGroup(c.ouverture)) S.page=c.ouverture;}
}
/* Durée d’un moment (minutes) : la journée compte l’avant-midi et l’après-midi */
const perMin=p=>p.k==='jour'?(toMin(PERIODES[0].fin)-toMin(PERIODES[0].debut))+(toMin(PERIODES[1].fin)-toMin(PERIODES[1].debut)):toMin(p.fin)-toMin(p.debut);
function paramsPage(){
  const c=cfg(), st=S.pg, tab=PS_TABS.some(t=>t[0]===st.ps)?st.ps:'ecole', can=isAdmin()&&S.conn==='shared', off=can?'':' disabled';
  const fld=(id,lbl,val,attrs)=>`<label class="field"><span>${lbl}</span><input id="${id}" value="${esc(val==null?'':val)}" ${attrs||''}${off}></label>`;
  const area=(id,lbl,val,attrs)=>`<label class="field"><span>${lbl}</span><textarea id="${id}" ${attrs||''}${off}>${esc(val==null?'':val)}</textarea></label>`;
  const sel=(id,lbl,opts,v,attrs)=>`<label class="field"><span>${lbl}</span><select id="${id}" ${attrs||''}${off}>${opts.map(([k,l])=>`<option value="${esc(k)}"${String(v)===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  const chk=(id,lbl,on,sub,attrs)=>`<label class="ps-chk"><input type="checkbox" id="${id}" ${attrs||''}${on?' checked':''}${off}><span><b>${lbl}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
  const card=(title,body,cls)=>`<section class="panel ps-card${cls?' '+cls:''}"><h3>${title}</h3>${body}</section>`;
  /* une section = un formulaire : un titre, des cartes côte à côte, un bouton Enregistrer qui reste en bas de l’écran */
  const form=(title,lead,cards,after)=>`<form data-form="p-save" class="ps-form" novalidate><div class="ps-top"><h2 class="ps-h">${title}</h2>${lead?`<p class="help">${lead}</p>`:''}</div><div class="ps-cards">${cards}</div>
    <div class="ps-save"><button class="btn primary" type="submit" id="ps-save"${dis()}${off}>Enregistrer</button><span class="help">${can?'Les changements s’appliquent à tout le monde dès l’enregistrement.':'Seule l’administration modifie les paramètres.'}</span></div></form>${after||''}`;
  const block=(title,lead,body)=>`<div class="ps-top"><h2 class="ps-h">${title}</h2>${lead?`<p class="help">${lead}</p>`:''}</div>${body}`;
  let body='';
  if(tab==='ecole'){
    body=form('L’école','Le nom paraît dans le menu et en tête des documents imprimés, avec les coordonnées.',
      card('Identité',`${fld('p-nom','Nom de l’établissement',c.nom,'maxlength="80" autocomplete="off"')}
        ${fld('p-court','Nom court (dans le menu, facultatif)',c.nomCourt,'maxlength="30" autocomplete="off" placeholder="Ex. Académie"')}
        ${fld('p-resp','Direction ou responsable',c.resp,'maxlength="80" autocomplete="off"')}
        ${fld('p-prog','Programme (en tête des feuilles imprimées)',c.programme,'maxlength="120" autocomplete="off" placeholder="Ex. DEP 5322 – Intervention en sécurité incendie"')}`)
      +card('Coordonnées',`${fld('p-adresse','Adresse',c.adresse,'maxlength="120" autocomplete="off"')}
        <div class="grid2">${fld('p-tel','Téléphone',c.tel,'maxlength="30" autocomplete="off"')}${fld('p-courriel','Courriel',c.courriel,'type="email" maxlength="80" autocomplete="off"')}</div>
        ${fld('p-web','Site web',c.web,'maxlength="100" autocomplete="off" placeholder="https://"')}`)
,
      `<section class="panel ps-card ps-wide"><h3>Programme</h3><p class="help">${pl(comps().length,'module','modules')}. Leur nom, leurs heures de théorie et de pratique et leurs cours se gèrent dans Modules et examens.</p><div class="row"><button class="btn sm" type="button" id="p-modules" data-act="nav" data-page="modules">Ouvrir les modules</button></div></section>`);
  }else if(tab==='annonces'){
    body=annSection(can);
  }else if(tab==='annee'){
    body=form('Année scolaire','Aucune séance ne peut être placée hors de ces dates.',
      card('Dates de l’année',`${fld('p-annee','Année scolaire',c.annee,'maxlength="20" placeholder="2026–2027" autocomplete="off"')}
        <div class="grid2">${fld('p-debut','Premier jour de classe',c.debut,'type="date"')}${fld('p-fin','Dernier jour de classe',c.fin,'type="date"')}</div>`)
      +card('Calendrier scolaire',`<p class="help">${pl((c.etapes||[]).length,'étape','étapes')} et ${pl((c.conges||[]).length,'congé ou journée pédagogique','congés ou journées pédagogiques')}. Aucun cours n’est affiché les jours de congé.</p>
        <div class="row"><button class="btn sm" type="button" id="p-annee-go" data-act="nav" data-page="annee">Étapes et congés</button></div>`),
      `<div class="ps-cards">${archivesHTML(can)}</div>`);
  }else if(tab==='horaire'){
    body=form('Horaire','Le site parle en moments ; ces heures servent aux nouvelles séances et au calcul des heures enseignées.',
      card('Moments de la journée',`<div class="ps-times"><span class="ps-tl">Avant-midi</span>${fld('p-am-d','Début',PERIODES[0].debut,'type="time" step="900"')}${fld('p-am-f','Fin',PERIODES[0].fin,'type="time" step="900"')}
        <span class="ps-tl">Après-midi</span>${fld('p-pm-d','Début',PERIODES[1].debut,'type="time" step="900"')}${fld('p-pm-f','Fin',PERIODES[1].fin,'type="time" step="900"')}</div>
        <p class="help" id="p-jour">Toute la journée : de ${esc(PERIODES[0].debut.replace(':',' h '))} à ${esc(PERIODES[1].fin.replace(':',' h '))}.${c.moments&&can?' <button type="button" class="link" id="p-mom-reset" data-act="p-mom-reset">Revenir aux heures par défaut</button>':''}</p>`)
      +card('Séances',`${fld('p-req','Enseignants requis par défaut pour un cours',reqDef(),'type="number" min="0" max="9" step="1" inputmode="numeric"')}
        ${fld('p-horizon','Séances proposées aux enseignants jusqu’à (jours)',horizonJ(),'type="number" min="7" max="365" step="1" inputmode="numeric"')}
        ${sel('p-vuecal','Le calendrier s’ouvre sur',[['semaine','La semaine'],['jour','Une journée']],c.vueCal||'semaine')}
        <p class="help">Chaque personne peut ensuite changer de vue ; son choix reste pour elle.</p>`)
      +card('Corvées',chk('p-menage','Corvées de ménage',c.menage!==false,'Les journées de corvée de chaque classe paraissent dans l’horaire, en jaune.')),
      acad()?`<section class="panel ps-card ps-wide">${ressPanel()}</section>`:'');
  }else if(tab==='resultats'){
    body=form('Résultats et présences','Ces seuils colorent les taux et décident des réussites partout dans le site.',
      card('Examens',`${fld('p-seuil','Seuil de réussite des examens (%)',seuil(),'type="number" min="1" max="100" step="1" inputmode="numeric"')}
        ${chk('p-notes-el','Les élèves voient leurs notes en %',c.notesEleves!==false,'Sinon, ils voient seulement réussi, échec ou absent.')}`)
      +card('Couleurs des présences',`<div class="grid2">${fld('p-pres-ok','Bonne (vert) à partir de (%)',presOk(),'type="number" min="1" max="100" step="1" inputmode="numeric"')}${fld('p-pres-warn','À surveiller (orange) à partir de (%)',presWarn(),'type="number" min="0" max="100" step="1" inputmode="numeric"')}</div>
        <p class="help">Sous le seuil orange, le taux est en rouge.</p>`)
      +card('Calcul du taux de présence',`${chk('p-retard','Les retards comptent comme des présences',c.retardPresent!==false,'Un retard (R) ne fait pas baisser le taux.')}
        ${chk('p-motive','Les absences motivées comptent comme des présences',c.motivePresent===true,'Une absence motivée (M) ne fait plus baisser le taux.')}`));
  }else if(tab==='eleves'){
    const gs=gradesL(), rows=gs.concat(Array.from({length:Math.max(2,8-gs.length)},()=>({nom:'',c:'gris'}))).slice(0,10);
    body=form('Élèves','Les grades qu’un élève peut avoir dans sa classe.',
      card('Grades dans la classe',`<div class="ps-grades">${rows.map((g,i)=>`<div class="ps-grade"><span class="ps-gi">${i+1}</span>
          <label class="field"><span class="vh">Grade ${i+1}</span><input id="p-grade-${i}" data-grade="${i}" value="${esc(g.nom)}" maxlength="30" autocomplete="off" placeholder="${i<gs.length?'':'Nouveau grade'}"${off}></label>
          <label class="field"><span class="vh">Couleur du grade ${i+1}</span><select id="p-grade-c-${i}" data-grade-c="${i}"${off}>${GRADE_C.map(([k,l])=>`<option value="${k}"${(g.c||'gris')===k?' selected':''}>${l}</option>`).join('')}</select></label>
          <span class="ps-gs" style="background:${(GRADE_C.find(x=>x[0]===g.c)||GRADE_C[4])[2]}" aria-hidden="true"></span></div>`).join('')}</div>
        <p class="help">Du plus haut au plus bas : l’ordre sert au tri par grade. Laissez une ligne vide pour retirer un grade ; les élèves qui l’ont le gardent jusqu’à ce qu’on modifie leur fiche.</p>`,'ps-wide'));
  }else if(tab==='personnel'){
    body=form('Personnel','Les fonctions proposées dans le dossier d’un membre du personnel.',
      card('Fonctions du personnel',`${area('p-fonctions','Une fonction par ligne',FONCTIONS.join('\n'),'rows="8" maxlength="600"')}
        <p class="help">La première est proposée par défaut. Une fonction retirée reste au dossier des personnes qui l’ont.</p>
        ${can&&Array.isArray(c.fonctions)?'<div class="row"><button type="button" class="link" id="p-fn-reset" data-act="p-fn-reset">Revenir aux fonctions par défaut</button></div>':''}`)
      +card('Le personnel en chiffres',`<dl class="facts"><div><dt>Membres</dt><dd>${staff().length}</dd></div><div><dt>Enseignants</dt><dd>${teachers().length}</dd></div></dl>
        <div class="row u-mt10"><button class="btn sm" type="button" data-act="nav" data-page="personnel">Ouvrir le personnel</button></div>`));
  }else if(tab==='acces'){
    const nA=(S.data.comptes||[]).length, nD=(S.data.demandes||[]).filter(d=>d.statut==='en attente'||!d.statut).length;
    body=form('Droits et accès','Ce que les enseignants peuvent faire eux-mêmes. L’administration garde toujours tous les droits.',
      card('Les enseignants peuvent',`<div class="ps-list">${PERM_OPT.filter(x=>optRow(x[0])).map(([k,l,s])=>chk('p-perm-'+k,l,permOn(k),s,'data-perm="'+k+'"')).join('')}</div>`,'ps-wide')
      +(PERM_EL.some(x=>optRow(x[0]))?card('Les élèves voient',`<div class="ps-list">${PERM_EL.filter(x=>optRow(x[0])).map(([k,l,s])=>chk('p-perm-'+k,l,permOn(k),s,'data-perm="'+k+'"')).join('')}</div>`,'ps-wide'):''),
      `<div class="ps-cards"><section class="panel ps-card"><h3>Comptes</h3><dl class="facts"><div><dt>Comptes</dt><dd>${nA}</dd></div><div><dt>Demandes en attente</dt><dd class="${nD?'need-t':''}">${nD}</dd></div></dl>
        <div class="row u-mt10"><button class="btn sm" type="button" id="p-comptes" data-act="nav" data-page="comptes">Gérer les comptes</button></div></section>
      <section class="panel ps-card"><h3>Qui voit quoi</h3>${siteMode()?'<p class="help">Chaque personne a son compte sur le site, approuvé dans le menu Comptes. Son rôle décide de ce qu’elle voit.</p>':'<p class="help">Chaque profil suit le niveau de partage de cette page dans claude.ai : Éditeur, Contributeur ou Lecteur.</p>'}
        <ul class="access"><li><b>Administrateur</b><span>Tous les menus, y compris les comptes, les dossiers et les présences du personnel, et ces paramètres.</span></li><li><b>Enseignant</b><span>Son horaire, ses disponibilités, les séances à pourvoir et ses candidatures, ainsi que les présences et les examens de ses séances (selon les droits ci-dessus).</span></li><li><b>Élève</b><span>L’horaire et les examens de sa classe, ses propres résultats et le calendrier scolaire.</span></li></ul></section></div>`);
  }else if(tab==='menu'){
    const cur=c.couleur==='perso'&&okHex(c.couleurPerso)?'perso':c.couleur||'', ph=okHex(c.couleurPerso)?c.couleurPerso:'#C62F2A';
    body=form('Menu et affichage','La couleur principale sert aux boutons, à la page ouverte du menu et aux repères du jour.',
      card('Couleur principale',`<div class="ps-colors">${COULEURS.map(([k,l,h])=>`<label class="ps-color"><input type="radio" name="p-couleur" id="p-col-${k||'rouge'}" value="${k}"${cur===k?' checked':''}${off}><span class="ps-sw" style="background:${h}"></span><span>${l}</span></label>`).join('')}
        <label class="ps-color"><input type="radio" name="p-couleur" id="p-col-perso" value="perso"${cur==='perso'?' checked':''}${off}><span>Autre</span><input type="color" id="p-col-hex" value="${esc(ph)}" aria-label="Choisir une autre couleur"${off}></label></div>`,'ps-wide')
      +card('Ouverture et listes',`<div class="grid2">${sel('p-ouverture','Page d’ouverture de l’administration',ACCUEIL_OPT,c.ouverture||'accueil')}
        ${sel('p-vue','Affichage des listes par défaut',VIEW_M.map(([k,l])=>[k,l]),c.vueDefaut||'list')}</div>
        <p class="help">Chaque personne peut changer l’affichage d’une liste avec les boutons à côté de la cloche ; son choix reste pour elle.</p>`)
      +card('Entrées du menu de l’administration',`<div class="ps-menu">${MENU_OPT.filter(x=>optRow(x[0])).map(([k,l])=>`<div class="ps-mrow"><label class="ps-mchk"><input type="checkbox" id="p-menu-${k}" data-menu="${k}"${!(c.menuMasque||[]).includes(k)?' checked':''}${off}><span>${l}</span></label>
          <label class="field"><span class="vh">Nom affiché pour ${l}</span><input id="p-mnom-${k}" data-menu-nom="${k}" value="${esc(menuNom(k))}" maxlength="28" autocomplete="off" placeholder="${esc(l)}"${off}></label></div>`).join('')}</div>
        <p class="help">Décochez pour masquer une entrée ; écrivez un autre nom pour la renommer. Le calendrier, les paramètres et les nouveautés restent toujours.</p>`,'ps-wide'));
  }else if(tab==='notifs'){
    const grp=w=>`<div class="ps-list">${NF_OPT.filter(x=>x[1]===w&&optRow(x[0])).map(([k,,l])=>chk('p-nf-'+k,l,nfOn(k),'','data-nf="'+k+'"')).join('')}</div>`;
    body=form('Notifications','Ce que la cloche annonce. Une notification coupée n’apparaît plus pour personne.',
      card('Pour l’administration',grp('Administration'))+card('Pour les enseignants',grp('Enseignants'))+card('Pour les élèves',grp('Élèves')));
  }else if(tab==='impression'){
    body=form('Impression','L’horaire de la semaine, les feuilles de présences et les relevés de résultats.',
      card('En-tête',`${chk('p-imp-logo','Le logo de l’Académie',c.impLogo!==false,'À gauche du titre.')}
        ${chk('p-imp-coord','Les coordonnées de l’école',c.impCoord!==false,'Direction, adresse, téléphone et courriel, à droite du titre.')}
        ${chk('p-imp-date','La date d’impression',c.impDate===true,'« Imprimé le … », sous le nom de l’école.')}`)
      +card('Bas de page',`${fld('p-pied','Mention sous l’en-tête',c.pied,'maxlength="140" autocomplete="off" placeholder="Ex. Document confidentiel — usage interne"')}
        ${fld('p-sign','Ligne de signature au bas de chaque page',c.impSign,'maxlength="60" autocomplete="off" placeholder="Ex. Signature de la direction"')}`));
  }else{
    const n=S.conn==='shared'?exampleCount():0, ask=!!st.reset;
    const exp=(id,v,t,s)=>`<div><b>${t}</b><small>${s}</small><button class="btn sm" type="button" id="${id}" data-act="p-export" data-v="${v}">${icon('down')}Exporter</button></div>`;
    body=block('Données','Des copies à garder en sauvegarde ou à ouvrir dans Excel, la restauration d’une sauvegarde et la remise à zéro des réglages.',
      `<div class="ps-cards"><section class="panel ps-card ps-wide"><h3>Exporter</h3><div class="ps-exp">
        ${exp('p-exp-json','json','Toutes les données','Sauvegarde complète de la base : réglages, classes, élèves, personnel, horaire, présences, résultats, formation, comptes, historique, archives, stock et compta (fichier JSON, à restaurer plus bas).')}
        ${exp('p-exp-el','eleves','Liste des élèves','Numéro, nom, classe, grade, courriel, téléphone (CSV pour Excel).')}
        ${exp('p-exp-pers','personnel','Liste du personnel','Nom, fonction, statut, courriel, téléphone (CSV pour Excel).')}
        ${exp('p-exp-seances','seances','Horaire de l’année','Chaque séance : date, heures, classe, cours, enseignants, annulée ou non (CSV pour Excel).')}
      </div></section>
      ${sgRestoreHTML(can)}
      <section class="panel ps-card"><h3>Réglages par défaut</h3><p class="help">Remet la couleur, le menu, l’ouverture, les droits des enseignants, les notifications et l’impression comme au départ. L’école, l’année, l’horaire, les grades et les fonctions ne changent pas.</p>
        ${can?ask?`<div class="row"><button class="btn sm danger" type="button" id="p-reset-go" data-act="p-reset">Oui, tout remettre</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="reset" data-v="">Annuler</button></div>`:'<div class="row"><button class="btn sm" type="button" id="p-reset" data-act="pg-set" data-k="reset" data-v="1">Remettre les réglages par défaut</button></div>':''}</section>
      <section class="panel ps-card"><h3>Données d’exemple</h3><p class="help">${n?`${pl(n,'élément d’exemple est encore présent','éléments d’exemple sont encore présents')}. Les effacer laisse ce que vous avez ajouté vous-même.`:'Aucune donnée d’exemple.'}</p>${n&&can?'<div class="row"><button class="btn sm danger" type="button" id="p-clear-ex" data-act="clear-ex">Effacer les exemples</button></div>':''}</section></div>`);
  }
  return `<div class="ps-body">${body}</div>`;
}
/* Les réglages que « Remettre les réglages par défaut » efface */
const PS_RESET=['couleur','couleurPerso','vueDefaut','ouverture','menuMasque','menuNoms','perms','notifs','impLogo','impCoord','impDate','impSign','pied'];
/* Exports de la page Données */
async function exportData(kind){
  const D=S.data, day=todayISO();
  /* la sauvegarde complète de la base, à restaurer ici même (21-sauvegarde.js) */
  if(kind==='json') return sgExporter();
  if(kind==='eleves') return saveFile(`pompiernote-eleves-${day}.csv`,new Blob([csvText([['Numéro','Nom','Classe','Grade','Courriel','Téléphone','Date de naissance','Contact d’urgence']].concat(sortElsByClass(D.eleves).map(e=>[e.numero,e.nom,gName(e.groupe),e.fonction,e.courriel,e.telephone,e.naissance,e.parent])))],{type:'text/csv'}));
  if(kind==='seances'){
    const c=cfg(), a=c.debut||yearStart(), b=c.fin||iso(addDays(parse(a),365));
    const rows=sessionsBetween(a,b).filter(s=>s.kind==='cours').sort((x,y)=>x.date.localeCompare(y.date)||x.start-y.start||gName(x.grp).localeCompare(gName(y.grp)));
    const hm=v=>pad(Math.floor(v/60))+':'+pad(v%60);
    return saveFile(`pompiernote-horaire-${day}.csv`,new Blob([csvText([['Date','Début','Fin','Moment','Classe','Code','Cours','Enseignants','Annulée']].concat(rows.map(s=>[s.date,hm(s.start),hm(s.end),momentOf(s),gName(s.grp),s.c.code||'',s.c.titre||'',(s.tch||[]).map(tName).join(', '),s.cancelled?'Oui':''])))],{type:'text/csv'}));
  }
  return saveFile(`pompiernote-personnel-${day}.csv`,new Blob([csvText([['Nom','Fonction','Statut','Courriel','Téléphone']].concat(staff().map(p=>[p.nom,p.fonction||'Enseignant',p.statut||'Actif',p.courriel,(D.dossiers[p.id]||{}).telephone])))],{type:'text/csv'}));
}
/* ---------- Annonces ----------
   config/ecole.annonces : [{ id, titre, texte, niv info|warn|urgent, pub tous|teacher|student|classes, classes [ids],
     profs (aussi l’enseignant principal de ces classes), du, au (dates, facultatives), epingle, fermable,
     ou toutes|calendrier (pages où elle paraît), lien { texte, url }, actif (publiée, sinon brouillon), cree, maj, par }]
   Elles paraissent sous le bandeau de démo (#annonces) et dans la cloche. Une annonce « fermable » (jamais une urgente)
   peut être masquée par chaque personne : c’est noté dans son navigateur (S.annVu) ; la modifier la fait réapparaître. */
const AN_NIV=[['info','Information','info'],['warn','Important','warn'],['urgent','Urgent','bad']];
const AN_PUB=[['tous','Tout le monde'],['teacher','Les enseignants'],['student','Les élèves'],['classes','Des classes précises']];
const AN_ST={cours:['ok','En cours'],prog:['info','Programmée'],brouillon:['off','Brouillon'],fini:['off','Terminée']};
const AN_MODELES=[
  ['tempete','Fermeture (tempête)','École fermée aujourd’hui','En raison des conditions météo, l’école est fermée aujourd’hui. Les séances seront reprises ; surveillez les annonces.','urgent'],
  ['evac','Exercice d’évacuation','Exercice d’évacuation','Un exercice d’évacuation aura lieu [jour] à [heure]. Suivez les consignes des instructeurs.','warn'],
  ['examen','Rappel d’examen','Examen à venir','Rappel : examen de [module] le [jour]. Présentez-vous 15 minutes à l’avance avec votre équipement complet.','warn'],
  ['local','Changement de local','Changement de local','La séance de [jour] se donne exceptionnellement à [local].','info'],
  ['tenue','Tenue exigée','Tenue de service','Tenue de service complète exigée [jour], pour [raison].','info'],
  ['conge','Congé','Congé','Aucun cours le [jour] : [raison]. Bon congé !','info']];
/* La liste ; l’ancienne annonce unique (config.annonce) est reprise telle quelle */
function annList(){
  const c=cfg();if(Array.isArray(c.annonces)) return c.annonces;
  const a=c.annonce;return a&&String(a.texte||'').trim()?[{id:'a0',titre:'',texte:a.texte,niv:a.ton==='warn'?'warn':'info',pub:a.pub||'tous',classes:[],actif:a.on===true,fermable:true,ou:'toutes'}]:[];
}
const annState=a=>{const t=todayISO();return !a.actif?'brouillon':a.du&&t<a.du?'prog':a.au&&t>a.au?'fini':'cours';};
const annKey=a=>a.id+'@'+(a.maj||a.cree||'');
const annNiv=a=>AN_NIV.some(x=>x[0]===a.niv)?a.niv:'info';
/* ordre : urgentes, épinglées, importantes, puis les plus récentes */
const annRank=a=>annNiv(a)==='urgent'?0:a.epingle?1:annNiv(a)==='warn'?2:3;
const annSort=(a,b)=>annRank(a)-annRank(b)||String(b.maj||b.cree||'').localeCompare(String(a.maj||a.cree||''));
/* Pour la personne affichée ? (l’administration voit toutes celles en cours) */
function annFor(a,anyPage){
  if(annState(a)!=='cours') return false;
  if(!anyPage&&a.ou==='calendrier'&&S.page!=='calendar') return false;
  if(S.role==='admin') return true;
  const p=a.pub||'tous', cl=a.classes||[];
  if(p==='tous') return true;
  if(p==='teacher') return S.role==='teacher';
  if(p==='student') return S.role==='student';
  if(p==='classes') return S.role==='student'?cl.includes(S.group):S.role==='teacher'&&!!a.profs&&principalClasses(S.teacher).some(g=>cl.includes(g.id));
  return false;
}
function annAud(a){
  const p=a.pub||'tous';if(p!=='classes') return (AN_PUB.find(x=>x[0]===p)||AN_PUB[0])[1];
  const n=(a.classes||[]).map(gName).filter(Boolean);
  return (n.length?'Élèves de '+n.join(', '):'Aucune classe')+(a.profs?', et leur enseignant principal':'');
}
/* Le texte : retours à la ligne gardés, adresses web cliquables */
const annText=t=>esc(t||'').replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)»])/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g,'<br>');
function annNotice(a,preview){
  /* le lien du bouton est revérifié ici (https:// ou http:// seulement) : jamais de javascript: ni data: dans href */
  const niv=annNiv(a), adm=S.role==='admin', url=a.lien&&/^https?:\/\//i.test(String(a.lien.url||''))?String(a.lien.url):'';
  const meta=[a.epingle?icon('pin')+'Épinglée':'',adm?esc(annAud(a)):'',a.par?'Par '+esc(a.par):'',a.maj||a.cree?esc(ago(a.maj||a.cree)):'',a.au?'Jusqu’au '+esc(shortDate(parse(a.au))):''].filter(Boolean);
  return `<div class="notice ann ${niv==='urgent'?'bad':niv}"${preview?'':` id="ann-${esc(a.id)}"`} role="${niv==='urgent'&&!preview?'alert':'status'}">
    <span class="ann-ic" aria-hidden="true">${icon('mega')}</span>
    <div class="ann-b">${a.titre?`<b class="ann-t">${niv==='urgent'?'<span class="ann-u">Urgent</span>':''}${esc(a.titre)}</b>`:niv==='urgent'?'<b class="ann-t"><span class="ann-u">Urgent</span></b>':''}<p>${annText(a.texte)||'<span class="muted">Votre message paraîtra ici.</span>'}</p>${meta.length?`<small class="ann-m">${meta.join(' · ')}</small>`:''}</div>
    <div class="ann-a">${url?`<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">${esc(a.lien.texte||'En savoir plus')}${icon('ext')}</a>`:''}${!preview&&adm&&isAdmin()&&S.conn==='shared'?`<button class="btn sm ghost" type="button" data-act="an-edit" data-id="${esc(a.id)}">Modifier</button>`:''}${!preview&&a.fermable!==false&&niv!=='urgent'?`<button class="ann-x" type="button" data-act="an-hide" data-id="${esc(a.id)}" aria-label="Masquer cette annonce" title="Masquer (elle reste dans la cloche)">${icon('x')}</button>`:''}</div></div>`;
}
/* Sous le bandeau : urgentes et épinglées d’abord ; au-delà de deux, les autres se déplient */
function annoncesHTML(){
  const vu=new Set(S.annVu||[]), vis=annList().filter(a=>annFor(a)&&!vu.has(annKey(a))).sort(annSort);
  if(!vis.length) return '';
  const max=S.annAll?vis.length:2, more=vis.length-max;
  return vis.slice(0,max).map(a=>annNotice(a)).join('')
    +(more>0?`<button type="button" class="ann-more" id="ann-more" data-act="an-all">${icon('down')}Voir ${pl(more,'autre annonce','autres annonces')}</button>`:S.annAll&&vis.length>2?`<button type="button" class="ann-more" id="ann-more" data-act="an-all">${icon('up')}Réduire</button>`:'');
}
/* Dans la cloche : les annonces en cours pour la personne (même masquées) */
function annNotifs(){
  if(S.role==='admin') return [];
  return annList().filter(a=>annFor(a,true)).map(a=>({id:'an:'+annKey(a),t:a.maj||a.cree||'',tone:annNiv(a)==='urgent'?'bad':annNiv(a)==='warn'?'warn':'info',title:annNiv(a)==='urgent'?'Annonce urgente':'Annonce',text:(a.titre?a.titre+' — ':'')+a.texte,go:{k:'ann',id:a.id,cal:a.ou==='calendrier'}}));
}
/* ---------- Paramètres > Annonces ---------- */
function annSection(can){
  const st=S.pg, list=annList(), cnt={cours:0,prog:0,brouillon:0,fini:0};
  for(const a of list) cnt[annState(a)]++;
  const f=['cours','prog','brouillon','fini'].includes(st.af)?st.af:'', rows=list.filter(a=>!f||annState(a)===f).sort((a,b)=>['cours','prog','brouillon','fini'].indexOf(annState(a))-['cours','prog','brouillon','fini'].indexOf(annState(b))||annSort(a,b));
  const seg=`<div class="seg" role="group" aria-label="Annonces affichées">${[['','Toutes',list.length],['cours','En cours',cnt.cours],['prog','Programmées',cnt.prog],['brouillon','Brouillons',cnt.brouillon],['fini','Terminées',cnt.fini]].map(([k,l,n])=>`<button type="button" id="an-f-${k||'tout'}" data-act="pg-set" data-k="af" data-v="${k}" aria-pressed="${f===k}">${l} · ${n}</button>`).join('')}</div>`;
  const dn=d=>shortDate(parse(d));
  const row=a=>{const s=annState(a), niv=annNiv(a), del=st.andel===a.id;
    const when=a.du&&a.au?`Du ${dn(a.du)} au ${dn(a.au)}`:a.du?`À partir du ${dn(a.du)}`:a.au?`Jusqu’au ${dn(a.au)}`:'Sans date de fin';
    return `<li class="an-row n-${niv} st-${s}" id="an-r-${esc(a.id)}"><div class="an-main"><div class="an-h"><span class="chip ${AN_ST[s][0]}">${AN_ST[s][1]}</span><span class="chip ${AN_NIV.find(x=>x[0]===niv)[2]}">${AN_NIV.find(x=>x[0]===niv)[1]}</span>${a.epingle?`<span class="chip off">${icon('pin')}Épinglée</span>`:''}<b>${esc(a.titre||String(a.texte).slice(0,60))}</b></div>
        <p class="an-x">${esc(a.texte)}</p>
        <small class="an-meta">${esc(annAud(a))} · ${esc(when)}${a.ou==='calendrier'?' · sur le calendrier':''}${a.par?' · par '+esc(a.par):''}${a.maj?' · modifiée '+esc(ago(a.maj)):''}</small></div>
      ${can?`<div class="an-act"><button class="btn sm" type="button" data-act="an-edit" data-id="${esc(a.id)}">Modifier</button><button class="btn sm ghost" type="button" data-act="an-dup" data-id="${esc(a.id)}">${icon('copy')}Dupliquer</button>
        ${s==='cours'?`<button class="btn sm ghost" type="button" data-act="an-end" data-id="${esc(a.id)}"${dis()}>Terminer</button>`:s==='brouillon'?`<button class="btn sm ghost" type="button" data-act="an-on" data-id="${esc(a.id)}"${dis()}>Publier</button>`:s==='prog'?`<button class="btn sm ghost" type="button" data-act="an-now" data-id="${esc(a.id)}"${dis()}>Publier maintenant</button>`:`<button class="btn sm ghost" type="button" data-act="an-again" data-id="${esc(a.id)}"${dis()}>Republier</button>`}
        ${del?`<button class="btn sm danger" type="button" data-act="an-del" data-id="${esc(a.id)}"${dis()}>Supprimer</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="andel" data-v="">Annuler</button>`:`<button class="btn sm ghost" type="button" data-act="pg-set" data-k="andel" data-v="${esc(a.id)}" aria-label="Supprimer l’annonce">Supprimer</button>`}</div>`:''}</li>`;};
  const top=`<div class="ps-top an-top"><div><h2 class="ps-h">Annonces</h2><p class="help">Un bandeau en haut des pages, pour tout le monde ou pour certaines personnes. Les annonces paraissent aussi dans la cloche.</p></div>${can&&!st.aed?`<button class="btn primary" type="button" id="an-new" data-act="an-new">${icon('plus')}Nouvelle annonce</button>`:''}</div>`;
  return top+(st.aed&&can?annEditor():'')
    +`<section class="panel ps-card"><div class="an-bar">${seg}</div>${rows.length?`<ul class="an-list">${rows.map(row).join('')}</ul>`:`<p class="help">${list.length?'Aucune annonce dans cette liste.':'Aucune annonce pour l’instant. « Nouvelle annonce » en publie une ; un modèle aide à démarrer.'}</p>`}</section>`;
}
function annEditor(){
  const st=S.pg, isNew=st.aed==='new', src=isNew?(st.adup?annList().find(x=>x.id===st.adup):null):annList().find(x=>x.id===st.aed);
  const dr=st.adraft&&st.adraft._for===st.aed+'|'+(st.adup||'')?st.adraft:null;
  const a=dr?dr:src?Object.assign({},src,isNew?{titre:(src.titre||'')+(src.titre?' (copie)':''),du:'',au:''}:{}):{niv:'info',pub:'tous',classes:[],fermable:true,ou:'toutes'};
  const gs=groups(), lk=a.lien||{};
  const chk=(id,l,on,sub)=>`<label class="ps-chk"><input type="checkbox" id="${id}"${on?' checked':''}><span><b>${l}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
  return `<form class="ps-form an-ed" data-form="an-save" novalidate><div class="ps-cards">
    <section class="panel ps-card"><h3>${isNew?'Nouvelle annonce':'Modifier l’annonce'}</h3>
      ${isNew&&!st.adup?`<label class="field"><span>Partir d’un modèle (facultatif)</span><select id="an-modele"><option value="">Aucun modèle</option>${AN_MODELES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>`:''}
      <label class="field"><span>Titre (facultatif)</span><input id="an-titre" maxlength="80" autocomplete="off" value="${esc(a.titre||'')}" placeholder="Ex. Exercice d’évacuation"></label>
      <label class="field"><span>Message</span><textarea id="an-texte" maxlength="600" rows="4" placeholder="Ce que les personnes doivent savoir. Une adresse web devient un lien.">${esc(a.texte||'')}</textarea></label>
      <fieldset><legend>Importance</legend><div class="ps-colors">${AN_NIV.map(([k,l])=>`<label class="ps-color an-niv-${k}"><input type="radio" name="an-niv" id="an-niv-${k}" value="${k}"${annNiv(a)===k?' checked':''}><span class="ps-sw"></span><span>${l}</span></label>`).join('')}</div></fieldset>
      <p class="help">Une annonce urgente ne peut pas être masquée et passe avant les autres.</p></section>
    <section class="panel ps-card"><h3>Pour qui et quand</h3>
      <label class="field"><span>Pour qui</span><select id="an-pub">${AN_PUB.map(([k,l])=>`<option value="${k}"${(a.pub||'tous')===k?' selected':''}>${l}</option>`).join('')}</select></label>
      <div id="an-cls-box"${(a.pub||'tous')==='classes'?'':' hidden'}><div class="an-cls">${gs.map(g=>`<label class="ps-mchk"><input type="checkbox" id="an-cl-${esc(g.id)}" data-an-cl="${esc(g.id)}"${(a.classes||[]).includes(g.id)?' checked':''}><span>${esc(g.nom)}</span></label>`).join('')||'<p class="help">Aucune classe.</p>'}</div>
        ${chk('an-profs','Aussi l’enseignant principal de ces classes',!!a.profs,'')}</div>
      <div class="grid2"><label class="field"><span>À partir du (facultatif)</span><input type="date" id="an-du" value="${esc(a.du||'')}"></label><label class="field"><span>Jusqu’au (facultatif)</span><input type="date" id="an-au" value="${esc(a.au||'')}"></label></div>
      <p class="help">Sans date, elle paraît dès la publication et jusqu’à ce que vous la terminiez. Le jour indiqué est compris.</p></section>
    <section class="panel ps-card"><h3>Options</h3>
      ${chk('an-epingle','Épingler en haut',!!a.epingle,'Elle passe avant les autres annonces.')}
      ${chk('an-fermable','Chacun peut la masquer',a.fermable!==false,'Elle reste alors dans la cloche.')}
      ${chk('an-cal','Seulement sur le calendrier',a.ou==='calendrier','Sinon, en haut de toutes les pages.')}
      <div class="grid2"><label class="field"><span>Bouton : libellé</span><input id="an-lien-t" maxlength="30" autocomplete="off" value="${esc(lk.texte||'')}" placeholder="En savoir plus"></label><label class="field"><span>Bouton : lien</span><input id="an-lien-u" type="url" maxlength="300" autocomplete="off" value="${esc(lk.url||'')}" placeholder="https://"></label></div></section>
    <section class="panel ps-card ps-wide"><h3>Aperçu</h3><div class="an-prev" id="an-prev">${annNotice(Object.assign({},a,{par:S.me.name||a.par||''}),true)}</div></section></div>
    <div class="ps-save"><button class="btn primary" type="submit" id="an-pub-go"${dis()}>${icon('mega')}Publier</button><button class="btn" type="button" id="an-draft" data-act="an-draft"${dis()}>Enregistrer comme brouillon</button><button class="btn ghost" type="button" data-act="an-cancel">Annuler</button></div></form>`;
}
/* Ce que contient le formulaire (aperçu et enregistrement) */
function annFromForm(f){
  const q=id=>f.querySelector('#'+id), v=id=>q(id)?String(q(id).value).trim():'', pub=v('an-pub')||'tous', url=v('an-lien-u');
  return {titre:v('an-titre'),texte:v('an-texte'),niv:(f.querySelector('[name=an-niv]:checked')||{}).value||'info',pub,classes:pub==='classes'?[...f.querySelectorAll('[data-an-cl]:checked')].map(x=>x.dataset.anCl):[],
    profs:pub==='classes'&&!!(q('an-profs')&&q('an-profs').checked),du:v('an-du'),au:v('an-au'),epingle:!!q('an-epingle').checked,fermable:!!q('an-fermable').checked,ou:q('an-cal').checked?'calendrier':'toutes',lien:url?{texte:v('an-lien-t'),url}:null};
}
function annPreview(f){const p=$('#an-prev');if(!p) return;const a=annFromForm(f);a.par=S.me.name||'';p.innerHTML=annNotice(a,true);const box=$('#an-cls-box');if(box)box.hidden=a.pub!=='classes';}
function annModele(f,k){
  const m=AN_MODELES.find(x=>x[0]===k);if(!m) return;
  f.querySelector('#an-titre').value=m[2];f.querySelector('#an-texte').value=m[3];const r=f.querySelector('#an-niv-'+m[4]);if(r)r.checked=true;
  annPreview(f);
}
async function annWrite(list,msg){
  const c=configDoc();
  /* au-delà de 60, les plus anciennes annonces terminées s’effacent */
  const fin=list.filter(a=>annState(a)==='fini').sort((a,b)=>String(a.maj||a.cree||'').localeCompare(String(b.maj||b.cree||'')));
  while(list.length>60&&fin.length){const x=fin.shift();list=list.filter(a=>a!==x);}
  c.annonces=list;delete c.annonce;
  return saveConfig(c,msg);
}
async function annSave(f,actif){
  const a=annFromForm(f);
  if(!a.texte){toast('Écrivez le message de l’annonce.','bad');f.querySelector('#an-texte').focus();return;}
  if(a.pub==='classes'&&!a.classes.length){toast('Choisissez au moins une classe.','bad');return;}
  if(a.du&&a.au&&a.au<a.du){toast('La date de fin précède la date de début.','bad');return;}
  if(a.lien&&!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(a.lien.url)){toast('Le lien du bouton doit être une adresse web complète (https://…).','bad');return;}
  const st=S.pg, now=new Date().toISOString(), id=st.aed==='new'?'an'+Date.now().toString(36):st.aed, old=annList().find(x=>x.id===id)||{};
  Object.assign(a,{id,actif,cree:old.cree||now,maj:now,par:old.par||S.me.name||''});
  const msg=!actif?'Brouillon enregistré':annState(a)==='prog'?`Annonce programmée pour le ${shortDate(parse(a.du))}`:annState(a)==='fini'?'Annonce enregistrée (sa date de fin est passée)':'Annonce publiée';
  if(await annWrite([a,...annList().filter(x=>x.id!==id)],msg)){S.pg.aed='';S.pg.adup='';S.pg.adraft=null;render();}
}
/* Actions sur une annonce de la liste */
async function annSet(id,ch,msg){
  const list=annList().map(a=>a.id===id?Object.assign({},a,ch(a),{maj:new Date().toISOString()}):a);
  await annWrite(list,msg);
}
/* ---------- Clôture de l’année et archives ----------
   archives/<id>        une année clôturée : { nom, debut, fin, cloture, par, parts, taille, garde, compte { classes, eleves, seances, examens, presences } }
   archives-parts/<id>-<k>  le contenu de l’année, en morceaux de texte JSON : { archive, part, json }
   Clôturer : tout ce qui appartient à l’année est copié dans une archive, puis retiré pour repartir à neuf. On garde l’école,
   les réglages, les modules, les locaux, le personnel et les comptes ; au choix, les classes et leurs élèves.
   Consulter : tout le site s’affiche avec les données de l’archive, en lecture seule (S.conn = 'archive') ; les données en
   cours restent dans S.liveData et continuent de s’y mettre à jour. */
const ARCH_PART=100000;
const LIVE=()=>S.archive?S.liveData:S.data;
const archList=()=>(LIVE().archives||[]);
/* « 2026–2027 » devient « 2027–2028 » ; une date avance d’un an */
const nextYearName=n=>{const m=/(\d{4})(\D+)(\d{4})/.exec(n||'');return m?n.replace(m[0],`${+m[1]+1}${m[2]}${+m[3]+1}`):'';};
const plusYear=d=>/^\d{4}-/.test(d||'')?(+d.slice(0,4)+1)+d.slice(4):'';
/* Tout ce qui appartient à l’année. Présences, résultats par élève et historique sont lus en entier dans la base
   (le site n’en charge qu’une partie). */
async function yearSnapshot(){
  const D=S.data, c=cfg(), strip=a=>(a||[]).map(x=>Object.assign({},x));
  const all=async k=>{const q=await col(k).get();return q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));};
  const [pres,resEl,journal,stockMvt,compta,factures,paie]=await Promise.all([all('presences'),all('resultats-eleves'),all('journal'),all('stock-mvt'),all('compta'),all('compta-factures'),all('compta-paie')]);
  return {version:1,nom:c.annee||'',debut:c.debut||'',fin:c.fin||'',config:D.config,groupes:strip(D.groupes),eleves:strip(D.eleves),enseignants:strip(D.enseignants),dossiers:D.dossiers,
    cours:strip(RAWC),examens:strip(D.examens),resultats:D.resultats,resultatsEleves:resEl,presences:pres,candidatures:strip(D.candidatures),remplacements:strip(D.remplacements),
    dispos:D.dispos,staffPres:D.staffPres,absProfs:D.absProfs,journal,stock:strip(D.stock),stockMvt,compta,factures,paie,evaluations:strip(D.evals),tentatives:strip(D.tentatives),certificats:D.certs,dossiersEnpq:D.enpq};
}
/* Une facture envoyée et pas encore payée en entier reste ouverte */
function yearOpenInv(f,sn){if(f.statut!=='envoyee')return false;const paid=sumC((sn.compta||[]).filter(x=>x.type==='rev'&&x.facture===f.id).map(x=>x.ttc))+(+f.report||0);return paid<cpFTot(f).ttc;}
/* Les documents que la clôture retire (ils sont dans l’archive) */
function yearDocs(sn,keep){
  const out=[], add=(k,ids)=>{for(const id of ids) out.push([k,id]);}, ids=a=>(a||[]).map(d=>d.id), keys=o=>Object.keys(o||{});
  add('cours',ids(sn.cours));add('examens',ids(sn.examens));add('resultats',keys(sn.resultats));add('resultats-eleves',ids(sn.resultatsEleves));
  add('presences',ids(sn.presences));add('candidatures',ids(sn.candidatures));add('remplacements',ids(sn.remplacements));
  add('disponibilites',keys(sn.dispos));add('presences-personnel',keys(sn.staffPres));add('profs-absents',keys(sn.absProfs));add('journal',ids(sn.journal));
  add('stock-mvt',ids(sn.stockMvt));add('compta',ids(sn.compta));add('compta-paie',ids(sn.paie));add('compta-factures',ids((sn.factures||[]).filter(f=>!yearOpenInv(f,sn))));
  add('evaluations',ids(sn.evaluations));add('ex-tentatives',ids(sn.tentatives));
  add('presences-eleves',ids(sn.eleves));
  if(!keep){add('groupes',ids(sn.groupes));add('eleves',ids(sn.eleves));add('certificats',keys(sn.certificats));add('dossiers-enpq',keys(sn.dossiersEnpq));}
  return out;
}
/* Première étape : vérifier la nouvelle année et demander confirmation */
function askCloseYear(f){
  const q=id=>f.querySelector('#'+id), nom=String(q('p-ny-nom').value).trim(), debut=q('p-ny-debut').value, fin=q('p-ny-fin').value, c=cfg();
  if(!nom){toast('Donnez un nom à la nouvelle année ou session.','bad');return;}
  if(!debut||!fin){toast('Indiquez le premier et le dernier jour de la nouvelle année.','bad');return;}
  if(fin<debut){toast('Le dernier jour précède le premier jour.','bad');return;}
  if(c.debut&&debut<=c.debut){toast('La nouvelle année doit commencer après le début de l’année en cours.','bad');return;}
  if(nom===(c.annee||'')){toast('La nouvelle année doit porter un autre nom que l’année en cours.','bad');return;}
  S.pg.close={nom,debut,fin,keep:q('p-ny-keep').checked};render();
}
async function closeYear(){
  const p=S.pg.close;if(!p||S.busy||S.archive) return;
  S.busy=true;S.pg.close=null;render();
  let sn;try{sn=await yearSnapshot();}catch(e){S.busy=false;render();toast(errMsg(e),'bad');return;}
  const id='a'+Date.now().toString(36), txt=JSON.stringify(sn), parts=[];
  for(let i=0;i<txt.length;i+=ARCH_PART) parts.push(txt.slice(i,i+ARCH_PART));
  const seances=sessionsBetween(sn.debut||yearStart(),sn.fin||todayISO()).filter(s=>s.kind==='cours'&&!s.cancelled).length;
  const meta={nom:sn.nom||'Année sans nom',debut:sn.debut,fin:sn.fin,cloture:new Date().toISOString(),par:S.me.name||'',parts:parts.length,taille:txt.length,garde:p.keep,
    compte:{classes:sn.groupes.length,eleves:sn.eleves.length,seances,examens:sn.examens.length,presences:sn.presences.length}};
  /* 1. l’archive, le résumé en dernier : une archive incomplète n’apparaît jamais dans la liste */
  try{for(let k=0;k<parts.length;k++) await col('archives-parts').doc(id+'-'+k).set({archive:id,part:k,json:parts[k]});await col('archives').doc(id).set(meta);}
  catch(e){S.busy=false;render();toast('L’archive n’a pas pu être enregistrée ; rien n’a été retiré. '+errMsg(e),'bad');return;}
  /* 2. on retire l’année archivée et on ouvre la nouvelle (dates, sans étapes ni congés) */
  const c=configDoc();c.annee=p.nom;c.debut=p.debut;c.fin=p.fin;c.etapes=[];c.conges=[];
  const fns=yearDocs(sn,p.keep).map(([k,d])=>()=>col(k).doc(d).delete());
  /* les élèves qui ne sont pas gardés perdent aussi leur compte */
  if(!p.keep) for(const e of sn.eleves||[]) fns.push(()=>dropAccounts(e.id));
  /* une facture encore ouverte passe à la nouvelle année, avec ce qui a déjà été payé */
  for(const f of (sn.factures||[]).filter(x=>yearOpenInv(x,sn))) fns.push(()=>col('compta-factures').doc(f.id).update({report:sumC((sn.compta||[]).filter(x=>x.type==='rev'&&x.facture===f.id).map(x=>x.ttc))+(+f.report||0)}));
  fns.push(cfgJob(c));
  S.busy=false;
  if(await runAll(fns,`${meta.nom} est archivée ; ${p.nom} commence.`)){S.week=monday(parse(p.debut>todayISO()?todayISO():p.debut));render();}
}
async function loadArchive(id){
  const meta=archList().find(a=>a.id===id);if(!meta) throw {message:'Archive introuvable.'};
  const q=await col('archives-parts').where('archive','==',id).get();
  const ps=q.docs.map(d=>d.data()).sort((a,b)=>a.part-b.part);
  if(ps.length!==meta.parts) throw {message:'Cette archive est incomplète.'};
  return {meta,sn:JSON.parse(ps.map(x=>x.json).join(''))};
}
/* Consulter : le site entier passe sur les données de l’archive, en lecture seule */
async function openArchive(id){
  if(S.archive||S.busy) return;
  S.busy=true;render();
  let a;try{a=await loadArchive(id);}catch(e){S.busy=false;render();toast(e&&e.message&&!e.code?e.message:errMsg(e),'bad');return;}
  S.busy=false;
  const sn=a.sn, map=arr=>{const m={};for(const d of arr||[]){const x=Object.assign({},d);delete x.id;m[d.id]=x;}return m;}, pres=map(sn.presences);
  S.liveData=S.data;S.liveRawc=RAWC;S.liveConn=S.conn;S.liveWeek=S.week;
  S.archive={id,nom:a.meta.nom,debut:sn.debut,fin:sn.fin,resEl:sn.resultatsEleves||[]};
  S.data=Object.assign({},S.liveData,{evals:sn.evaluations||[],tentatives:sn.tentatives||[],certs:sn.certificats||{},enpq:sn.dossiersEnpq||{},stock:sn.stock||S.liveData.stock,stockMvt:(sn.stockMvt||[]).slice().sort((x,y)=>String(y.le||'').localeCompare(String(x.le||''))),compta:sn.compta||[],factures:sn.factures||[],paie:sn.paie||[],config:sn.config,groupes:sn.groupes||[],eleves:sn.eleves||[],enseignants:sn.enseignants||[],dossiers:sn.dossiers||{},examens:sn.examens||[],resultats:sn.resultats||{},
    presences:pres,presTerm:pres,presOne:{},candidatures:sn.candidatures||[],remplacements:sn.remplacements||[],dispos:sn.dispos||{},staffPres:sn.staffPres||{},absProfs:sn.absProfs||{},journal:sn.journal||[],mesRes:{},mesPct:{}});
  RAWC=(sn.cours||[]).map(coursIn);S.data.cours=normCours(RAWC);
  S.conn='archive';S.termLoaded=true;S.termFrom=sn.debut||'0000-01-01';S._mrFor=null;S.jrLoaded=true;
  S.week=monday(parse(sn.debut||todayISO()));S.page='calendar';S.pg={};S.dr=null;
  render();window.scrollTo({top:0});
}
function closeArchive(){
  if(!S.archive) return;
  S.data=S.liveData;RAWC=S.liveRawc;S.data.cours=normCours(RAWC);S.conn=S.liveConn;S.week=S.liveWeek;
  S.archive=null;S.liveData=null;S.termKey='';S._mrFor=null;S.dr=null;S.page='params';S.pg={ps:'annee'};
  subWeek();render();window.scrollTo({top:0});
}
async function exportArchive(id){
  let a;try{a=await loadArchive(id);}catch(e){toast(e&&e.message&&!e.code?e.message:errMsg(e),'bad');return;}
  await saveFile(`pompiernote-archive-${prSlug(a.meta.nom)}.json`,new Blob([JSON.stringify(Object.assign({archive:a.meta},a.sn),null,2)],{type:'application/json'}));
}
async function deleteArchive(id){
  const a=archList().find(x=>x.id===id);if(!a||S.busy) return;
  S.pg.adel='';
  const fns=[];for(let k=0;k<(a.parts||0);k++) fns.push(()=>col('archives-parts').doc(id+'-'+k).delete());
  fns.push(()=>col('archives').doc(id).delete());
  await runAll(fns,`Archive ${a.nom} supprimée`);
}
/* Paramètres > Année scolaire : clôturer, et les années archivées */
function archivesHTML(can){
  const c=cfg(), st=S.pg, p=st.close, arcs=archList(), dn=d=>d?shortDate(parse(d)):'—';
  let close='';
  if(S.archive) close='';
  else if(p) close=`<section class="panel ps-card ps-wide ps-close" id="p-close-ask"><h3>Clôturer ${esc(c.annee||'l’année')} et commencer ${esc(p.nom)} ?</h3>
      <ul class="ps-recap">
        <li><b>Archivés puis retirés :</b> l’horaire et les séances, les présences, les examens et les résultats, les candidatures, les remplacements, les disponibilités, les étapes, les congés, l’historique, les mouvements du stock et la compta de l’année (paiements, dépenses, paie, factures réglées)${p.keep?'':' ; les classes et leurs élèves'}.</li>
        <li><b>Gardés :</b> l’école et les réglages, les modules et les locaux, le personnel et les comptes, l’inventaire du stock, les réglages de la compta et les factures encore ouvertes${p.keep?', les classes et leurs élèves':''}.</li>
        <li><b>Nouvelle année :</b> ${esc(p.nom)}, du ${esc(dn(p.debut))} au ${esc(dn(p.fin))}.</li>
      </ul>
      ${c.fin&&c.fin>todayISO()?`<p class="notice warn u-m0"><span>L’année en cours n’est pas terminée : son dernier jour est le ${esc(dn(c.fin))}.</span></p>`:''}
      <p class="help">L’archive se consulte en tout temps ici, en lecture seule, et s’exporte.</p>
      <div class="row"><button class="btn primary" type="button" id="p-close-go" data-act="p-close-go"${dis()}>Oui, clôturer ${esc(c.annee||'l’année')}</button><button class="btn ghost" type="button" data-act="p-close-no">Annuler</button></div></section>`;
  else if(can) close=`<form class="panel ps-card ps-wide" data-form="p-close" novalidate><h3>Clôturer l’année et commencer la suivante</h3>
      <p class="help">${esc(c.annee||'L’année en cours')}${c.debut&&c.fin?` (du ${esc(dn(c.debut))} au ${esc(dn(c.fin))})`:''} est copiée dans une archive que vous pourrez rouvrir en tout temps, puis on repart à neuf.</p>
      <div class="ps-ny"><label class="field"><span>Nom de la nouvelle année ou session</span><input id="p-ny-nom" maxlength="30" autocomplete="off" value="${esc(nextYearName(c.annee))}" placeholder="2027–2028"></label>
        <label class="field"><span>Premier jour de classe</span><input id="p-ny-debut" type="date" value="${esc(plusYear(c.debut))}"></label>
        <label class="field"><span>Dernier jour de classe</span><input id="p-ny-fin" type="date" value="${esc(plusYear(c.fin))}"></label></div>
      <label class="ps-chk"><input type="checkbox" id="p-ny-keep"><span><b>Garder les classes et leurs élèves</b><small>Pour une cohorte qui continue. Sinon, elles sont archivées puis retirées.</small></span></label>
      <div class="row"><button class="btn" type="submit" id="p-close"${dis()}>${icon('year')}Clôturer l’année…</button></div></form>`;
  const rows=arcs.map(a=>{const k=a.compte||{}, cur=S.archive&&S.archive.id===a.id, del=st.adel===a.id;
    return `<li class="ps-arow${cur?' cur':''}" id="arch-${esc(a.id)}"><div class="ps-at"><b>${esc(a.nom)}</b>${cur?' <span class="chip info">Consultée</span>':''}
        <small>Du ${esc(dn(a.debut))} au ${esc(dn(a.fin))} · clôturée le ${esc(a.cloture?shortDate(new Date(a.cloture)):'—')}${a.par?' par '+esc(a.par):''}</small>
        <small>${pl(k.classes||0,'classe','classes')} · ${pl(k.eleves||0,'élève','élèves')} · ${pl(k.seances||0,'séance','séances')} · ${pl(k.examens||0,'examen','examens')}</small></div>
      <div class="row">${cur?'<button class="btn sm primary" type="button" data-act="arch-exit">Revenir à l’année en cours</button>':S.archive?'':`<button class="btn sm" type="button" data-act="arch-open" data-id="${esc(a.id)}"${dis()}>${icon('eye')}Consulter</button>`}
        <button class="btn sm ghost" type="button" data-act="arch-exp" data-id="${esc(a.id)}">${icon('down')}Exporter</button>
        ${can&&!S.archive?del?`<button class="btn sm danger" type="button" data-act="arch-del" data-id="${esc(a.id)}"${dis()}>Supprimer définitivement</button><button class="btn sm ghost" type="button" data-act="pg-set" data-k="adel" data-v="">Annuler</button>`:`<button class="btn sm ghost" type="button" data-act="pg-set" data-k="adel" data-v="${esc(a.id)}">Supprimer</button>`:''}</div></li>`;}).join('');
  return close+`<section class="panel ps-card ps-wide" id="p-archives"><h3>Années archivées</h3>${arcs.length?`<ul class="ps-alist">${rows}</ul>`:'<p class="help">Aucune année archivée pour l’instant. Une année clôturée apparaît ici.</p>'}</section>`;
}
/* ---------- Sauvegarde complète et restauration (Paramètres → Données) ----------
   La sauvegarde (« Toutes les données ») : un fichier JSON
     { version, site, date, ecole, annee, par, collections: { <collection>: { <id>: données } } }
   avec chaque collection que lit l’administration (SG_COLS) ; celles du Stock et de la Compta quand leur option est là.
   config ne garde que ecole et proprietaire, et config/proprietaire ne se restaure jamais.
   Restaurer (administration seulement) : on choisit le fichier, on voit le résumé (date, documents par collection), on
   choisit « fusionner » (par défaut : ajoute les documents de la sauvegarde et remplace ceux qui ont le même identifiant,
   le reste est gardé) ou « remplacer » (efface d’abord, dans chaque collection de la sauvegarde, les documents qui n’y sont
   pas ; une collection absente du fichier ne change pas), puis on tape RESTAURER. Les écritures partent par lots de 200
   (runAll), avec la progression ; le compte de la personne qui restaure n’est jamais touché. La restauration s’inscrit
   dans l’historique (catégorie Données). Une ancienne exportation (avant la version 2) se restaure aussi. */
const SG_VER=2, SG_LOT=200, SG_MOT='RESTAURER';
/* [collection, libellé, option] : ajouter ici toute nouvelle collection de la base */
const SG_COLS=[['config','Réglages de l’école'],['groupes','Classes'],['eleves','Élèves'],['enseignants','Personnel'],['dossiers-personnel','Dossiers du personnel'],
  ['cours','Horaire (modules et séances)'],['examens','Examens'],['profs-absents','Enseignants absents'],
  ['presences','Présences'],['presences-eleves','Présences (copies des élèves)'],['presences-personnel','Présences du personnel'],['presences-qr','Présences par code QR'],
  ['resultats','Résultats'],['resultats-eleves','Résultats (par élève)'],['candidatures','Candidatures'],['remplacements','Remplacements'],['disponibilites','Disponibilités'],
  ['grilles','Grilles pratiques'],['evaluations','Évaluations'],['certificats','Certificats'],['dossiers-enpq','Dossiers ENPQ'],
  ['questions','Banque de questions'],['questions-cles','Réponses des questions'],['ex-blancs','Examens blancs'],['ex-tentatives','Tentatives d’examens blancs'],
  ['rapports-service','Rapports des services incendie'],['comptes','Comptes'],['profils','Profils'],['demandes','Demandes de compte'],['journal','Historique'],
  ['archives','Années archivées'],['archives-parts','Contenu des archives'],
  ['stock','Stock : articles','stock'],['stock-mvt','Stock : mouvements','stock'],['stock-modeles','Stock : fiches d’objets','stock'],['stock-fourn','Stock : fournisseurs','stock'],
  ['stock-cmd','Stock : commandes','stock'],['stock-rep','Stock : réparations','stock'],['stock-cpt','Stock : comptages','stock'],
  ['compta','Compta : écritures','compta'],['compta-factures','Compta : factures','compta'],['compta-paie','Compta : paie','compta'],['compta-reglages','Compta : réglages','compta']];
const sgLbl=k=>(SG_COLS.find(x=>x[0]===k)||[k,k])[1];
/* La restauration s’inscrit dans l’historique, dans sa propre catégorie */
if(typeof JR_CAT==='object'&&!JR_CAT.donnees) JR_CAT.donnees=['bad','Données'];

/* Lit toute la base. Une collection refusée (règles d’accès) est notée dans « absentes » et n’entre pas dans le fichier. */
async function sgSauvegarde(){
  const cols={}, absentes=[];
  await Promise.all(SG_COLS.map(async([k,,o])=>{
    if(o&&!opt(o)) return;
    try{
      const m={};
      if(k==='config'){for(const id of ['ecole','proprietaire']){const s=await DB.doc('config/'+id).get();if(s.exists)m[id]=s.data();}}
      else{const q=await col(k).get();for(const d of q.docs)m[d.id]=d.data();}
      cols[k]=m;
    }catch(e){absentes.push(k);}
  }));
  const collections={};for(const [k] of SG_COLS) if(cols[k]) collections[k]=cols[k];
  const ec=(collections.config||{}).ecole||{};
  return Object.assign({version:SG_VER,site:'PompierNote',date:new Date().toISOString(),ecole:ec.nom||'',annee:ec.annee||'',par:whoAmI(),collections},absentes.length?{absentes}:{});
}
async function sgExporter(){
  if(!DB){toast('Ouvrez la page connecté pour exporter la base.','bad');return false;}
  if(S.busy||(SGR&&SGR.run)) return false;
  S.busy=true;render();
  let b;try{b=await sgSauvegarde();}catch(e){S.busy=false;render();toast(errMsg(e),'bad');return false;}
  S.busy=false;render();
  const ok=await saveFile(`pompiernote-sauvegarde-${todayISO()}.json`,new Blob([JSON.stringify(b)],{type:'application/json'}));
  if(ok&&b.absentes) toast('Non comprises (accès refusé) : '+b.absentes.map(sgLbl).join(', '),'bad');
  return ok;
}

/* ---------- Restaurer ---------- */
let SGR=null, SG_FAIT=null;
const sgId=id=>typeof id==='string'&&id.length>0&&id.length<=1500&&!id.includes('/')&&id!=='.'&&id!=='..'&&!/^__.*__$/.test(id);
const sgObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
/* L’exportation d’avant la version 2 : des listes et des tables, à côté de config */
function sgAncien(j){
  const arr=a=>{const m={};for(const x of Array.isArray(a)?a:[]) if(x&&x.id){const o=Object.assign({},x);delete o.id;m[x.id]=o;}return m;};
  const c={config:sgObj(j.config)?{ecole:j.config}:{},groupes:arr(j.groupes),eleves:arr(j.eleves),enseignants:arr(j.enseignants),'dossiers-personnel':j.dossiersPersonnel,
    cours:arr(j.cours),examens:arr(j.examens),resultats:j.resultats,candidatures:arr(j.candidatures),remplacements:arr(j.remplacements),disponibilites:j.disponibilites,
    'presences-personnel':j.presencesPersonnel,comptes:arr(j.comptes)};
  /* une liste vide de l’ancien format veut souvent dire « pas lue » : on ne la prend pas */
  for(const k of Object.keys(c)) if(!sgObj(c[k])||!Object.keys(c[k]).length) delete c[k];
  return c;
}
/* Lit et vérifie le fichier : { cols, ign, date, ecole, annee, version, total } ou { err } */
function sgLire(txt){
  let j;try{j=JSON.parse(String(txt).replace(/^﻿/,''));}catch(e){return {err:'Ce fichier n’est pas une sauvegarde lisible (JSON invalide).'};}
  if(!sgObj(j)) return {err:'Ce fichier n’est pas une sauvegarde de PompierNote.'};
  const src=sgObj(j.collections)?j.collections:j.site==='PompierNote'&&j.exporte?sgAncien(j):null;
  if(!src) return {err:j.archive?'C’est l’exportation d’une année archivée : elle se consulte dans Paramètres → Année scolaire, mais ne se restaure pas.':'Ce fichier n’est pas une sauvegarde de PompierNote.'};
  const known=new Set(SG_COLS.map(x=>x[0])), cols={}, ign=[];let total=0;
  for(const [k,m] of Object.entries(src)){
    if(!known.has(k)||!sgObj(m)){ign.push(k);continue;}
    const docs={};
    for(const [id,v] of Object.entries(m)) if(sgId(id)&&sgObj(v)&&(k!=='config'||id==='ecole')) docs[id]=v;
    cols[k]=docs;total+=Object.keys(docs).length;
  }
  if(!Object.keys(cols).length) return {err:'Aucune collection de PompierNote dans ce fichier.'};
  const ec=(cols.config||{}).ecole||{};
  return {cols,ign,total,date:String(j.date||j.exporte||''),ecole:String(j.ecole||ec.nom||''),annee:String(j.annee||ec.annee||''),version:+j.version||1};
}
const sgQuand=s=>{const d=new Date(s);return isNaN(d)?'date inconnue':`${longDate(d)} à ${d.getHours()} h ${pad(d.getMinutes())}`;};
/* Met à jour la barre sans redessiner la page */
function sgProg(){
  const r=SGR&&SGR.run;if(!r) return;
  const p=document.getElementById('rs-prog'), t=document.getElementById('rs-prog-t');
  if(p) p.value=r.done;
  if(t) t.textContent=`${r.done} sur ${pl(r.total,'opération','opérations')}`;
}
async function sgRestaurer(){
  const R=SGR;if(!R||!R.cols||R.run||S.busy||!isAdmin()||S.archive||!DB) return;
  const me=S.me&&S.me.id, mode=R.mode==='remplacer'?'remplacer':'fusionner';
  R.err='';R.run={phase:mode==='remplacer'?'Lecture de la base…':'Écriture…',done:0,total:0};SG_FAIT=null;render();
  /* 1. remplacer : ce qui, dans chaque collection de la sauvegarde, n’y est pas (jamais config ni son propre compte) */
  const del=[];
  if(mode==='remplacer') for(const k of Object.keys(R.cols)){
    if(k==='config') continue;
    let q;try{q=await col(k).get();}
    catch(e){R.run=null;R.err=`La collection « ${sgLbl(k)} » n’a pas pu être lue : rien n’a été modifié.`;render();return;}
    for(const d of q.docs) if(!(d.id in R.cols[k])&&!(k==='comptes'&&d.id===me)) del.push([k,d.id]);
  }
  del.sort((a,b)=>(a[0]==='archives'?0:1)-(b[0]==='archives'?0:1));
  /* 2. les documents de la sauvegarde ; le résumé d’une archive après son contenu */
  const put=[];
  for(const [k,m] of Object.entries(R.cols)) for(const [id,v] of Object.entries(m)){
    if((k==='config'&&id!=='ecole')||(k==='comptes'&&id===me)) continue;
    put.push([k,id,v]);
  }
  put.sort((a,b)=>(a[0]==='archives'?1:0)-(b[0]==='archives'?1:0));
  const jobs=del.map(([k,id])=>()=>col(k).doc(id).delete()).concat(put.map(([k,id,v])=>()=>col(k).doc(id).set(v)));
  R.run={phase:'Écriture…',done:0,total:jobs.length};render();
  const resume=`${R.nom||'sauvegarde'}${R.date?' du '+sgQuand(R.date):''} · ${pl(put.length,'document écrit','documents écrits')}${del.length?' · '+pl(del.length,'document effacé','documents effacés'):''}`;
  for(let i=0;i<jobs.length;i+=SG_LOT){
    const lot=jobs.slice(i,i+SG_LOT).map(f=>async()=>{await f();R.run.done++;sgProg();});
    if(!await runAll(lot,'')){
      const n=R.run.done;R.run=null;
      R.err=`La restauration s’est arrêtée après ${n} opérations sur ${jobs.length}. Vérifiez la connexion, puis recommencez : elle peut être refaite sans risque.`;
      logEv('donnees',`a commencé à restaurer une sauvegarde (${mode}), interrompue`,resume);
      render();return;
    }
  }
  logEv('donnees',`a restauré une sauvegarde (${mode})`,resume);
  SGR=null;SG_FAIT={mode,ecrits:put.length,effaces:del.length,nom:R.nom};
  toast(`Sauvegarde restaurée : ${pl(put.length,'document écrit','documents écrits')}${del.length?', '+pl(del.length,'effacé','effacés'):''}`);
  render();
}
/* La carte de la page Données (administration) */
function sgRestoreHTML(can){
  const R=SGR, F=SG_FAIT;
  if(!can&&!(R&&R.run)) return '';
  let body;
  if(R&&R.run) body=`<p class="help" role="status" id="rs-etat"><b>${esc(R.run.phase)}</b> Ne fermez pas la page avant la fin.</p>
      <progress id="rs-prog" class="sg-prog" max="${Math.max(1,R.run.total)}" value="${R.run.done}" aria-labelledby="rs-etat"></progress>
      <p class="help" id="rs-prog-t">${R.run.done} sur ${pl(R.run.total,'opération','opérations')}</p>`;
  else if(R&&R.cols){
    const ks=SG_COLS.map(x=>x[0]).filter(k=>R.cols[k]), pleins=ks.filter(k=>Object.keys(R.cols[k]).length), vides=ks.filter(k=>!Object.keys(R.cols[k]).length);
    const rem=R.mode==='remplacer';
    body=`<dl class="facts"><div><dt>Fichier</dt><dd>${esc(R.nom)}</dd></div><div><dt>Sauvegarde du</dt><dd>${esc(R.date?sgQuand(R.date):'Date inconnue')}</dd></div>
        <div><dt>École</dt><dd>${esc(R.ecole||'—')}${R.annee?' · '+esc(R.annee):''}</dd></div><div><dt>Documents</dt><dd>${R.total}</dd></div></dl>
      <h4 class="sg-h4">Documents par collection</h4><ul class="sg-cols">${pleins.map(k=>`<li><span>${esc(sgLbl(k))}</span><b>${Object.keys(R.cols[k]).length}</b></li>`).join('')}</ul>
      ${vides.length?`<p class="help">Vides dans la sauvegarde : ${esc(vides.map(sgLbl).join(', '))}.</p>`:''}
      ${R.ign.length?`<p class="help">Ignorées (inconnues de PompierNote) : ${esc(R.ign.join(', '))}.</p>`:''}
      ${R.version<SG_VER?'<p class="help">Ancienne exportation : elle ne contient que les réglages, les classes, les élèves, le personnel, l’horaire, les résultats, les candidatures et les disponibilités.</p>':''}
      <form data-form="p-rs" class="sg-form" novalidate>
        <fieldset class="sg-modes"><legend>Comment restaurer</legend>
          <label class="ps-chk"><input type="radio" name="p-rs-mode" id="p-rs-fusion" value="fusionner"${rem?'':' checked'}><span><b>Fusionner</b><small>Ajoute les documents de la sauvegarde et remplace ceux qui ont le même identifiant. Tout le reste est gardé.</small></span></label>
          <label class="ps-chk"><input type="radio" name="p-rs-mode" id="p-rs-remp" value="remplacer"${rem?' checked':''}><span><b>Remplacer</b><small>Efface d’abord, dans chaque collection de la sauvegarde, les documents qui n’y sont pas : ces collections redeviennent comme à la date de la sauvegarde. Les collections absentes du fichier ne changent pas.</small></span></label>
        </fieldset>
        <div class="notice warn" role="note"><p><b>Attention : la restauration ne s’annule pas.</b> Elle change les données de toute l’école, pour tout le monde${rem?', et efface ce qui n’est pas dans la sauvegarde':''}. Exportez d’abord une sauvegarde de l’état actuel. Votre propre compte et le propriétaire du site ne changent jamais.</p></div>
        <label class="field"><span>Pour confirmer, tapez ${SG_MOT}</span><input id="p-rs-ok" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20"${R.err?' aria-invalid="true" aria-describedby="p-rs-err"':''}></label>
        ${R.err?`<p class="form-err" id="p-rs-err" role="alert">${esc(R.err)}</p>`:''}
        <div class="row"><button class="btn danger" type="submit" id="p-rs-go"${dis()}>${rem?'Remplacer par la sauvegarde':'Restaurer la sauvegarde'}</button><button class="btn ghost" type="button" id="p-rs-no" data-act="p-rs-no">Annuler</button></div>
      </form>`;
  }else body=`<p class="help">Remet dans la base le contenu d’une sauvegarde complète (« Toutes les données », ci-dessus). Vous verrez son contenu, et rien ne change avant votre confirmation.</p>
      ${F?`<p class="notice" role="status"><span>Restauration terminée (${esc(F.mode)}) : ${pl(F.ecrits,'document écrit','documents écrits')}${F.effaces?', '+pl(F.effaces,'document effacé','documents effacés'):''}.</span></p>`:''}
      <label class="field"><span>Fichier de sauvegarde (.json)</span><input type="file" id="p-rs-file" accept=".json,application/json"${R&&R.err?' aria-invalid="true" aria-describedby="p-rs-err"':''}${dis()}></label>
      ${R&&R.err?`<p class="form-err" id="p-rs-err" role="alert">${esc(R.err)}</p>`:''}`;
  return `<section class="panel ps-card ps-wide" id="p-restore"><h3 id="p-rs-h" tabindex="-1">Restaurer une sauvegarde</h3>${body}</section>`;
}
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.name==='p-rs-mode'){if(SGR&&!SGR.run){SGR.mode=t.value==='remplacer'?'remplacer':'fusionner';render();}return;}
  if(t.id!=='p-rs-file') return;
  const f=t.files&&t.files[0];t.value='';
  if(!f||!isAdmin()) return;
  let txt='';try{txt=await readTextFile(f);}catch(err){SGR={err:'Ce fichier n’a pas pu être lu.'};render();return;}
  const r=sgLire(txt);
  SGR=r.err?{err:r.err}:Object.assign(r,{nom:f.name,mode:'fusionner',err:'',run:null});SG_FAIT=null;
  render();
  const x=document.getElementById(r.err?'p-rs-file':'p-rs-h');if(x){if(!r.err)x.scrollIntoView({block:'start'});x.focus({preventScroll:true});}
});
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="p-rs-no"]');if(!b||!SGR||SGR.run) return;
  SGR=null;render();const i=document.getElementById('p-rs-file');if(i)i.focus();
});
document.addEventListener('submit',async e=>{
  const f=e.target;if(!f.dataset||f.dataset.form!=='p-rs') return;
  e.preventDefault();
  const R=SGR;if(!R||!R.cols||R.run||S.busy) return;
  const m=f.querySelector('[name=p-rs-mode]:checked');R.mode=m&&m.value==='remplacer'?'remplacer':'fusionner';
  const w=String((f.querySelector('#p-rs-ok')||{}).value||'').trim();
  if(w.toLocaleUpperCase('fr-CA')!==SG_MOT){R.err=`Pour confirmer, tapez le mot ${SG_MOT}.`;render();const i=document.getElementById('p-rs-ok');if(i)i.focus();return;}
  await sgRestaurer();
});
/* ---------- Comptes et profils ----------
   Un compte relie une personne (son accès claude.ai) à un rôle et à sa fiche.
   comptes/<id de la personne> : {role, ref, fiche, maj}. Chacun ne lit que son propre compte ;
   l’administration les lit et les écrit tous. La fiche copiée permet à l’élève de voir
   ses informations sans avoir accès aux dossiers des autres élèves. */
let USER=null, ROOM;
/* Sur le site (hors claude.ai), la connexion se fait par courriel et les comptes naissent d’une demande. */
const siteMode=()=>!!window.__AUTH;
const ROLES=['admin','teacher','student','service'];
const ROLE_CHIP={admin:'k2',teacher:'k0',student:'k6',service:'k4'};
const ACCESS={admin:'Éditeur',teacher:'Contributeur',student:'Lecteur',service:'Lecteur'};
const PROF={}, profAsk=new Set();
const profOf=id=>PROF[id]||null;
function needProfiles(ids){
  if(!USER) return;
  const miss=[...new Set(ids)].filter(id=>id&&!PROF[id]&&!profAsk.has(id));
  if(!miss.length) return;
  miss.forEach(id=>profAsk.add(id));
  USER.profiles(miss).then(m=>{for(const [id,p] of Object.entries(m||{}))PROF[id]=p;schedule();}).catch(()=>{});
}
const initials=n=>String(n||'').trim().split(/\s+/).map(w=>(w.match(/\p{L}/u)||[''])[0]).filter(Boolean).slice(0,2).join('').toUpperCase()||'?';
const AV_COLORS=['#2C4F78','#7043A5','#146C62','#995D12','#A3326B','#1C7951'];
function avHTML(name,url,cls){
  if(url) return `<span class="av${cls?' '+cls:''}"><img src="${esc(url)}" alt="" width="240" height="240"></span>`;
  let h=0;for(const ch of String(name||''))h=(h*31+ch.charCodeAt(0))>>>0;
  return `<span class="av${cls?' '+cls:''}" style="background:${AV_COLORS[h%AV_COLORS.length]}" aria-hidden="true">${esc(initials(name))}</span>`;
}
const myAcct=()=>S.myAcct&&ROLES.includes(S.myAcct.role)?S.myAcct:null;
/* Un compte enseignant ou élève fixe le profil affiché ; le propriétaire et l’administration gardent le choix. */
const locked=()=>{const a=myAcct();return !!a&&a.role!=='admin'&&!S.isOwner;};
const acctForRole=()=>{const a=myAcct();return a&&a.role===S.role?a:null;};
const acctRec=a=>a.role==='student'?(byId(S.data.eleves,a.ref)||a.fiche||{}):(a.ref?(byId(S.data.enseignants,a.ref)||a.fiche||{}):(a.fiche||{}));
/* La personne affichée dans le menu et dans « Mon profil » : son compte, sinon l’aperçu choisi. */
function subject(){
  const a=acctForRole(), r=S.role;
  if(r==='service'){const id=svcCur(), s=svcOf(id);return {a,id,rec:s,name:(s&&s.nom)||(a&&a.fiche&&a.fiche.nom)||'Service incendie'};}
  if(r==='teacher'){const id=a?a.ref:S.teacher, rec=byId(S.data.enseignants,id)||(a&&a.fiche)||null;return {a,id,rec,name:(rec&&rec.nom)||(a&&S.me.name)||'Enseignant'};}
  if(r==='student'){const id=a?a.ref:S.student, rec=byId(S.data.eleves,id)||(a&&a.fiche)||null;return {a,id,rec,name:(rec&&rec.nom)||(a&&S.me.name)||'Élève'};}
  const id=a?a.ref:'', rec=id?(byId(S.data.enseignants,id)||a.fiche||null):null;
  return {a,id,rec,name:(rec&&rec.nom)||S.me.name||'Administration'};
}
function ficheOf(role,ref,rec,dz){
  if(!ref) return {};
  if(role==='service'){const s=svcOf(ref)||{};return {nom:s.nom||'',courriel:s.courriel||''};}
  /* l’espace élève montre aussi ses documents d’admission et son service parrain (la fiche d’élève ne se lit pas par l’élève) */
  if(role==='student'){const e=rec||byId(S.data.eleves,ref)||{};return {nom:e.nom||'',groupe:e.groupe||'',numero:e.numero==null?null:e.numero,fonction:e.fonction||'',naissance:e.naissance||'',parent:e.parent||'',courriel:e.courriel||'',telephone:e.telephone||'',docs:Object.assign({},e.docs||{}),service:e.service||''};}
  const p=rec||byId(S.data.enseignants,ref)||{}, z=dz||S.data.dossiers[ref]||{};
  return {nom:p.nom||'',fonction:p.fonction||'',statut:p.statut||'',courriel:p.courriel||'',telephone:z.telephone||''};
}
/* Quand l’administration modifie une fiche, les comptes qui y sont reliés suivent. */
async function dropAccounts(ref){for(const a of S.data.comptes.filter(x=>x.ref===ref)){try{await col('comptes').doc(a.id).delete();}catch(e){}}}
async function syncFiches(ref,rec,dz){
  for(const a of S.data.comptes.filter(x=>x.ref===ref)){
    try{await col('comptes').doc(a.id).update({fiche:ficheOf(a.role,ref,rec,dz),maj:new Date().toISOString()});}catch(e){}
  }
}
const ficheName=a=>acctRec(a).nom||'';

/* Page Comptes (administration) */
function accountsPage(){
  const r=S.pg.r||'', all=S.data.comptes;
  needProfiles(all.filter(a=>!a.exemple).map(a=>a.id));
  const n=k=>all.filter(a=>a.role===k).length;
  const seg=`<div class="seg" role="group" aria-label="Filtrer les comptes">${[['','Tous',all.length],['admin','Administrateurs',n('admin')],['teacher','Enseignants',n('teacher')],['student','Élèves',n('student')]].concat(n('service')?[['service','Services incendie',n('service')]]:[]).map(([k,l,c])=>`<button type="button" id="acf-${k||'all'}" data-act="ac-filter" data-v="${k}" aria-pressed="${r===k}">${l} ${c}</button>`).join('')}</div>`;
  const tb=`<div class="toolbar">${seg}<span class="grow"></span><button class="btn primary" type="button" id="ac-new" data-act="ac-new"${dis()}>${icon('plus')}Créer un compte</button></div>`;
  const dem=S.data.demandes.filter(x=>x.statut==='en attente').sort((a,b)=>String(a.cree||'').localeCompare(String(b.cree||'')));
  const demHTML=dem.length?`<section class="panel" id="dem-panel"><h2>Demandes de compte · ${dem.length}</h2><ul class="dem-list">${dem.map(x=>`<li><span class="who">${avHTML(x.nom,'')}<span><b>${esc(x.nom||'Sans nom')}</b><small>${esc(x.courriel||'')}</small></span></span><span class="dem-what">${x.message?`<span class="dem-msg">« ${esc(x.message)} »</span>`:'<span class="muted sm">Aucun message</span>'}</span><span class="dem-act"><button class="btn sm primary" type="button" id="dm-ok-${esc(x.id)}" data-act="ac-approve" data-id="${esc(x.id)}"${dis()}>Approuver</button><button class="btn sm ghost" type="button" id="dm-no-${esc(x.id)}" data-act="ac-refuse" data-id="${esc(x.id)}"${dis()}>Refuser</button></span></li>`).join('')}</ul></section>`:'';
  const how=siteMode()?`<section class="panel acc-how"><h2>Comment ça marche</h2><ol class="steps">
    <li><b>La personne va sur le site</b> et clique « Demander un compte » : nom, courriel et mot de passe.</li>
    <li><b>Sa demande apparaît ici.</b> Approuvez-la en choisissant son rôle et sa fiche (dossier du personnel ou de l’élève).</li>
    <li><b>C’est prêt.</b> Elle se connecte et arrive directement sur son horaire et son profil.</li></ol></section>`
  :`<section class="panel acc-how"><h2>Comment ça marche</h2><ol class="steps">
    <li><b>Partagez la page</b> avec la personne (bouton Partager de claude.ai) : <b>Éditeur</b> pour l’administration, <b>Contributeur</b> pour les enseignants, <b>Lecteur</b> pour les élèves.</li>
    <li><b>Créez son compte ici</b> : la personne, son rôle et sa fiche (dossier du personnel ou de l’élève).</li>
    <li><b>C’est prêt.</b> En ouvrant la page, elle arrive directement sur son horaire et son profil.</li></ol></section>`;
  const share=!siteMode();
  const list=all.filter(a=>!r||a.role===r).sort((x,y)=>ROLES.indexOf(x.role)-ROLES.indexOf(y.role)||collator.compare(ficheName(x),ficheName(y)));
  const rows=list.map(a=>{
    const rec=acctRec(a);let who;
    if(a.exemple) who=`${avHTML(ficheName(a)||'?','')}<span><b>Compte d’exemple</b><small>Aucune personne reliée</small></span>`;
    else{const p=profOf(a.id);who=`${avHTML((p&&p.name)||'?',p?p.avatarUrl:'')}<span><b>${p?esc(p.name||'Personne non identifiée'):'Chargement…'}${a.id===S.me.id?' (vous)':''}</b><small>${p&&p.guest?'Invitée de l’extérieur':share?'Accès claude.ai':'Compte du site'}</small></span>`;}
    const fiche=a.role==='admin'&&!a.ref?'<span class="muted tb-empty">Aucune fiche</span>':rec.nom?`${esc(rec.nom)}${a.role==='student'&&rec.groupe?`<span class="muted sm"> · ${esc(gName(rec.groupe))}</span>`:''}`:'<span class="muted">Fiche supprimée</span>';
    return `<tr><td><span class="who">${who}</span></td><td class="tb-top"><span class="chip ${ROLE_CHIP[a.role]}">${ROLE_LBL[a.role]}</span></td><td data-l="Fiche">${fiche}</td>${share?`<td data-l="Accès">${ACCESS[a.role]}</td>`:''}<td class="num tb-act"><button class="btn sm" type="button" id="ac-edit-${esc(a.id)}" data-act="ac-edit" data-id="${esc(a.id)}">Modifier</button></td></tr>`;
  }).join('');
  const linked=new Set(all.map(a=>a.ref).filter(Boolean));
  const noT=teachers().filter(t=>!linked.has(t.id)).length, noE=S.data.eleves.filter(e=>!linked.has(e.id)).length;
  const table=all.length?`<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Personne</th><th>Rôle</th><th>Fiche</th>${share?'<th>Accès dans Partager</th>':''}<th class="num"><span class="vh">Actions</span></th></tr></thead><tbody>${rows||'<tr><td colspan="${share?5:4}" class="muted">Aucun compte de ce type.</td></tr>'}</tbody></table></div>`
    :emptyBox('Aucun compte pour l’instant','Créez le compte de chaque personne qui utilise la page : elle arrivera directement sur son horaire et son profil.');
  return tb+demHTML+how+table+(all.length?`<p class="help">${noT||noE?`Sans compte : ${pl(noT,'enseignant','enseignants')} et ${pl(noE,'élève','élèves')}.`:'Chaque enseignant et chaque élève a son compte.'}</p>`:'');
}
function openAccount(id,pre){
  const a=id?byId(S.data.comptes,id):null;
  const draft={uid:a&&!a.exemple?a.id:'',role:a?a.role:'student',ref:a?a.ref||'':''};
  if(pre) Object.assign(draft,pre.draft);
  openDrawer({kind:'acct',id:id||null,draft,q:'',hits:[],err:'',over:false,confirmDel:false,ex:!!(a&&a.exemple),demande:pre?pre.demande:null});
}
/* Rôle et fiche proposés pour une demande : la fiche d’élève ou d’enseignant qui porte le même nom.
   Jamais le rôle Administrateur : n’importe qui peut demander un compte sous le nom d’un membre de la direction ;
   l’administration le choisit elle-même, après avoir vérifié. */
function guessAcct(x){
  const s=guessRef('student',x);if(s)return {role:'student',ref:s};
  const t=guessRef('teacher',x), p=t?byId(S.data.enseignants,t):null;
  if(p&&isTeacher(p)) return {role:'teacher',ref:t};
  return {role:'student',ref:''};
}
/* Le courriel de la fiche choisie (élève, personnel ou service), pour le comparer à celui de la demande */
function ficheMail(role,ref){
  if(!ref) return '';
  const r=role==='service'?svcOf(ref):role==='student'?byId(S.data.eleves,ref):byId(S.data.enseignants,ref);
  return String((r&&r.courriel)||'').trim();
}
/* Fenêtre d’approbation : ce qui doit faire hésiter (le demandeur a déjà un compte ; courriel différent de la fiche) */
function demandeWarn(d,f){
  const dm=d.demande;if(!dm) return '';
  const out=[], deja=byId(S.data.comptes,dm.id);
  if(deja) out.push(`<b>${esc(dm.nom||'Cette personne')} a déjà un compte</b> (${esc(ROLE_LBL[deja.role]||deja.role)}${acctRec(deja).nom?', fiche '+esc(acctRec(deja).nom):''}). Approuver remplacera son rôle et sa fiche.`);
  const a=String(dm.courriel||'').trim(), b=ficheMail(f.role,f.ref);
  if(a&&b&&a.toLowerCase()!==b.toLowerCase()) out.push(`<b>Courriel différent</b> : la demande vient de <b>${esc(a)}</b>, mais la fiche choisie indique <b>${esc(b)}</b>. Vérifiez que c’est bien la même personne avant d’approuver.`);
  return out.length?`<div class="notice warn" id="ac-warn">${out.map(t=>`<p>${t}</p>`).join('')}</div>`:'';
}
function guessRef(role,x){
  const same=(a,b)=>collator.compare(String(a||'').trim(),String(b||'').trim())===0;
  if(role==='student'){const e=S.data.eleves.find(e=>same(e.nom,x.nom));return e?e.id:'';}
  const p=S.data.enseignants.find(p=>same(p.nom,x.nom));return p?p.id:'';
}
function accountDrawer(){
  const d=S.dr, f=d.draft, all=S.data.comptes;
  if(d.id&&!byId(all,d.id)) return goneHTML('Compte');
  needProfiles([...S.peers.map(p=>p.by),f.uid]);
  const has=id=>{const o=byId(all,id);return o&&o.id!==d.id?o:null;};
  let person;
  if(f.uid){
    const p=profOf(f.uid)||{}, o=has(f.uid);
    const dm=d.demande&&d.demande.id===f.uid?d.demande:null, nm=p.name||(dm&&dm.nom)||'Personne choisie';
    person=`<div class="pick-sel" id="ac-person">${avHTML(nm,p.avatarUrl||'')}<span><b>${esc(nm)}${f.uid===S.me.id?' (vous)':''}</b><small>${o?`A déjà un compte : ${ROLE_LBL[o.role]}`:siteMode()?esc((dm&&dm.courriel)||'Compte du site'):'Accès claude.ai'}</small></span><button class="btn sm ghost" type="button" id="ac-change" data-act="ac-change">Changer</button></div>`;
  }else{
    const btn=(id,sub)=>{const p=profOf(id)||{};return `<li><button type="button" class="pick-person" id="pk-${esc(id)}" data-act="ac-pick" data-uid="${esc(id)}">${avHTML(p.name||'?',p.avatarUrl||'')}<span><b>${esc(p.name||'Personne sans nom')}${id===S.me.id?' (vous)':''}</b><small>${esc(sub)}</small></span></button></li>`;};
    const seen=new Set(), here=S.peers.filter(p=>!seen.has(p.by)&&seen.add(p.by));
    const tag=(id,dflt)=>{const o=has(id);return o?`A déjà un compte : ${ROLE_LBL[o.role]}`:dflt;};
    const hereHTML=ROOM===undefined?'<p class="help">Recherche des personnes connectées…</p>':!ROOM?'<p class="help">La liste des personnes connectées n’est pas disponible dans cette fenêtre.</p>'
      :here.length?`<ul class="pick-list">${here.map(p=>btn(p.by,tag(p.by,p.isMe?'Vous':'A la page ouverte en ce moment'))).join('')}</ul>`:'<p class="help">Personne n’a la page ouverte. Demandez à la personne de l’ouvrir : elle apparaîtra ici.</p>';
    person=`${siteMode()?'':`<div class="field"><span>Personnes qui ont la page ouverte</span>${hereHTML}</div>`}
      <label class="field"><span>${siteMode()?'Cherchez une personne inscrite sur le site':'Ou cherchez dans votre organisation'}</span><input id="ac-q" type="search" placeholder="Nom ou courriel" autocomplete="off"></label>
      ${d.q.trim()?(d.hits.length?`<ul class="pick-list">${d.hits.map(h=>btn(h.id,tag(h.id,h.guest?'Invitée de l’extérieur':'Membre de l’organisation'))).join('')}</ul>`:(siteMode()?'<p class="help">Aucune personne trouvée. Demandez-lui de cliquer « Demander un compte » sur le site.</p>':'<p class="help">Aucune personne trouvée. Si elle ne fait pas partie de votre organisation, demandez-lui d’ouvrir la page.</p>')):''}`;
  }
  const roleSeg=`<div class="seg" role="group" aria-label="Rôle">${ROLES.map(k=>`<button type="button" id="ac-role-${k}" data-act="ac-role" data-v="${k}" aria-pressed="${f.role===k}">${ROLE_LBL[k]}</button>`).join('')}</div>`;
  const used=new Set(all.filter(a=>a.ref&&a.id!==d.id).map(a=>a.ref)), mark=id=>used.has(id)?' (a déjà un compte)':'';
  const opts=f.role==='service'
    ?'<option value="">Choisir le service</option>'+svcList().map(s=>`<option value="${esc(s.id)}"${f.ref===s.id?' selected':''}>${esc(s.nom+mark(s.id))}</option>`).join('')
    :f.role==='student'
    ?'<option value="">Choisir l’élève</option>'+groups().map(g=>{const els=studentsOf(g.id);return els.length?`<optgroup label="${esc(g.nom)}">${els.map(e=>`<option value="${esc(e.id)}"${f.ref===e.id?' selected':''}>${esc(e.nom+mark(e.id))}</option>`).join('')}</optgroup>`:'';}).join('')
    :`<option value="">${f.role==='admin'?'Aucune fiche':'Choisir l’enseignant'}</option>`+staff().filter(p=>f.role==='admin'||isTeacher(p)).map(p=>`<option value="${esc(p.id)}"${f.ref===p.id?' selected':''}>${esc(p.nom+mark(p.id))}</option>`).join('');
  const body=`<form id="ac-form" data-form="acct" novalidate>
    ${d.ex?'<div class="notice"><p>Compte d’exemple : choisissez la vraie personne à relier à cette fiche.</p></div>':''}
    ${d.demande?`<div class="notice"><p><b>Demande de ${esc(d.demande.nom||'')}</b>${d.demande.courriel?` (${esc(d.demande.courriel)})`:''}${d.demande.message?` : « ${esc(d.demande.message)} »`:''}. Choisissez son rôle et sa fiche (la fiche d’un élève donne sa classe), puis approuvez.</p></div>${demandeWarn(d,f)}`:''}
    <section class="dr-sec"><h3>1. La personne</h3>${person}</section>
    <section class="dr-sec"><h3>2. Son rôle</h3>${roleSeg}${siteMode()?'':`<p class="help">Dans Partager, donnez-lui l’accès <b>${ACCESS[f.role]}</b>.</p>`}</section>
    <section class="dr-sec"><h3>3. Sa fiche</h3><label class="field"><span>${f.role==='service'?'Service incendie':f.role==='student'?'Fiche de l’élève':f.role==='teacher'?'Fiche de l’enseignant':'Fiche du personnel (facultatif)'}</span><select id="ac-ref">${opts}</select></label>${f.role==='student'?'<p class="help">L’élève voit seulement sa propre fiche dans « Mon profil ».</p>':''}</section>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>`;
  const foot=d.confirmDel
    ?`<p>Supprimer ce compte ? La personne garde son accès à la page, mais n’arrivera plus directement sur son profil.</p><button class="btn danger" type="button" id="ac-del-yes" data-act="ac-del-yes"${dis()}>Supprimer</button><button class="btn ghost" type="button" data-act="ac-del-no">Annuler</button>`
    :`<button class="btn primary" type="submit" form="ac-form" id="ac-save"${dis()}>${d.demande?'Approuver et créer le compte':d.id?'Enregistrer':'Créer le compte'}</button>${d.id?'<button class="btn ghost" type="button" id="ac-del" data-act="ac-del">Supprimer le compte</button>':''}`;
  return dTop('Compte',d.id?'Modifier le compte':'Nouveau compte','Reliez une personne à son rôle et à sa fiche.')+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveAccount(){
  const d=S.dr, f=d.draft;if(S.busy)return;
  if(!f.uid){d.err='Choisissez la personne à relier.';renderDrawer();return;}
  if(f.role!=='admin'&&!f.ref){d.err=f.role==='service'?'Choisissez le service incendie.':f.role==='student'?'Choisissez la fiche de l’élève.':'Choisissez la fiche de l’enseignant.';renderDrawer();return;}
  const o=byId(S.data.comptes,f.uid);
  if(o&&o.id!==d.id&&!d.over){d.over=true;d.err=`Cette personne a déjà un compte (${ROLE_LBL[o.role]}). Enregistrez de nouveau pour le remplacer.`;renderDrawer();return;}
  const doc={role:f.role,ref:f.ref||'',fiche:ficheOf(f.role,f.ref),maj:new Date().toISOString()};
  S.busy=true;d.err='';renderDrawer();
  const ok=await write(async()=>{await col('comptes').doc(f.uid).set(doc);if(d.id&&d.id!==f.uid)await col('comptes').doc(d.id).delete();if(d.demande&&d.demande.id===f.uid)await col('demandes').doc(f.uid).update({statut:'approuvée',traitee:new Date().toISOString()});},d.demande?'Demande approuvée':d.id?'Compte enregistré':'Compte créé');
  S.busy=false;if(ok&&S.dr===d)S.dr=null;render();
}

/* Page Mon profil */
function profilePage(){
  const P=subject(), a=P.a, r=S.role, rec=P.rec||{}, own=!!a||r==='admin';
  const chips=[`<span class="chip ${ROLE_CHIP[r]}">${ROLE_LBL[r]}</span>`];
  if(r==='student'&&(rec.groupe||S.group)) chips.push(`<span class="chip">${esc(gName(rec.groupe||S.group))}</span>`);
  if(r==='student'&&rec.fonction) chips.push(`<span class="role-chip">${esc(rec.fonction)}</span>`);
  if(r!=='student'&&rec.fonction&&rec.fonction!=='Enseignant') chips.push(`<span class="chip">${esc(rec.fonction)}</span>`);
  const note=a&&siteMode()?`Connecté avec ${esc((window.__AUTH.email&&window.__AUTH.email())||'votre courriel')}.`:a?`Compte relié à votre accès claude.ai${S.me.name&&S.me.name!==P.name?` (${esc(S.me.name)})`:''}.`
    :r==='admin'?(S.me.name?`Connecté avec l’accès claude.ai de ${esc(S.me.name)}.`:'Administration de l’établissement.')
    :'Aperçu : aucun compte n’est relié à votre accès. L’administration relie les comptes dans le menu Comptes.';
  let pick='';
  if(!a&&!locked()&&(r==='teacher'||r==='student')){
    const o=r==='teacher'?teachers().map(t=>`<option value="${esc(t.id)}"${t.id===S.teacher?' selected':''}>${esc(t.nom)}</option>`).join('')
      :groups().map(g=>{const els=studentsOf(g.id);return els.length?`<optgroup label="${esc(g.nom)}">${els.map(e=>`<option value="${esc(e.id)}"${e.id===S.student?' selected':''}>${esc(e.nom)}</option>`).join('')}</optgroup>`:'';}).join('');
    if(o) pick=`<label class="field pf-pick"><span>Voir le profil de</span><select id="pf-who">${o}</select></label>`;
  }
  const head=`<section class="panel prof-head">${avHTML(P.name,(own&&S.me.avatarUrl)||(P.rec&&P.rec.photo)||'','lg')}<div class="prof-id"><h2 id="pf-name">${esc(P.name)}</h2><div class="prof-chips">${chips.join('')}</div><p class="help">${note}</p>${siteMode()?'<button class="btn sm" type="button" id="pf-logout" data-act="logout">Se déconnecter</button>':''}</div>${pick}</section>`;
  const facts=rows=>`<dl class="facts">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v!=null&&v!==''?esc(v):'<span class="muted">—</span>'}</dd></div>`).join('')}</dl>`;
  const sess=s=>`${dayLabel(parse(s.date))} · ${momentOf(s).toLowerCase()}`;
  let panels='', warn='';
  if(r==='student'){
    const gid=rec.groupe||S.group, wk=weekItems().filter(s=>s.grp===gid&&s.kind!=='exam'&&!s.cancelled);
    const chores=wk.filter(s=>choreOf(s)), nx=nextSession(s=>s.c.groupe===gid), ex=upcomingExams(x=>x.grp===gid,4);
    panels+=`<section class="panel"><h2>Mes informations</h2>${facts([['Classe',gName(gid)],['Enseignant principal',principalOf(gid)?tName(principalOf(gid)):''],['Numéro',rec.numero],['Fonction',rec.fonction||'Aucune'],['Date de naissance',rec.naissance?longDate(parse(rec.naissance)):''],['Contact d’urgence',rec.parent],['Courriel',rec.courriel],['Téléphone',rec.telephone]])}</section>`;
    panels+=`<section class="panel"><h2>Ma semaine</h2><p class="big">${wk.length}<span> ${wk.length>1?'cours':'cours'}</span></p>
      <p class="help">${nx?`${W('Prochaine séance','Prochain cours')} : ${esc(nx.s.c.titre)}, ${esc(sess(nx.s).toLowerCase())}.`:W('Aucune séance prévue prochainement.','Aucun cours prévu prochainement.')}</p>
      ${chores.length?`<h2 class="u-mt14">Corvées de ménage</h2><ul class="acc-list">${[...new Set(chores.map(s=>s.date))].sort().map(ds=>`<li><span>${esc(dayLabel(parse(ds)))}</span><span class="muted sm">toute la journée</span></li>`).join('')}</ul>`:'<p class="help">Aucune corvée de ménage cette semaine.</p>'}</section>`;
    panels+=`<section class="panel"><h2>Prochains examens</h2>${ex.length?`<div class="list">${examRows(ex,'student')}</div>`:'<p class="help">Aucun examen prévu.</p>'}</section>`;
    for(const o of optAll()) if(o.profileStudent) panels+=o.profileStudent(Object.assign({},rec,{id:P.id||S.student,groupe:gid}));
  }else if(r==='teacher'){
    const id=P.id, z=S.data.dossiers[id]||{}, cs=S.data.cours.filter(c=>c.enseignant===id);
    const byG={};for(const c of cs)byG[c.groupe]=(byG[c.groupe]||0)+1;
    const wk=weekItems().filter(s=>s.kind!=='exam'&&!s.cancelled&&s.tch.includes(id));
    let late=0;for(const s of wk){const x=attInfo(s);if(x.due)late++;}
    const nx=nextSession(s=>s.tch.includes(id));
    panels+=`<section class="panel"><h2>Mes informations</h2>${facts([['Fonction',rec.fonction||'Enseignant'],['Statut',rec.statut||'Actif'],['Courriel',rec.courriel],['Téléphone',z.telephone||rec.telephone]])}</section>`;
    panels+=`<section class="panel"><h2>Mes classes</h2>${Object.keys(byG).length?`<ul class="acc-list">${Object.entries(byG).sort((x,y)=>collator.compare(gName(x[0]),gName(y[0]))).map(([g,n])=>`<li><span>${esc(gName(g))}${principalOf(g)===id?' <span class="chip k0">Enseignant principal</span>':''}</span><span class="muted">${pl(n,'cours','cours')}</span></li>`).join('')}</ul>`:'<p class="help">Aucun cours assigné pour l’instant.</p>'}</section>`;
    panels+=`<section class="panel"><h2>Ma semaine</h2><p class="big">${wk.length}<span> ${W(wk.length>1?'séances':'séance','cours')}</span></p><p class="help">${late?`<b class="need-t">${pl(late,'présence à prendre','présences à prendre')}</b> pour des ${W('séances passées','cours passés')}. `:''}${nx?`${W('Prochaine séance','Prochain cours')} : ${esc(nx.s.c.titre)}, ${esc(sess(nx.s).toLowerCase())}.`:W('Aucune séance prévue prochainement.','Aucun cours prévu prochainement.')}</p></section>`;
    for(const o of optAll()) if(o.profileTeacher) panels+=o.profileTeacher(id);
    if(a&&S.canWrite===false) warn='<div class="notice warn"><p>Votre accès à cette page ne permet pas encore d’enregistrer les présences. Demandez à l’administration l’accès <b>Contributeur</b> dans Partager.</p></div>';
  }else if(r==='service'){
    const s=svcOf(svcCur())||{};
    panels+=`<section class="panel"><h2>Mes informations</h2>${facts([['Rôle','Service incendie'],['Service',s.nom],['Personne-ressource',s.contact],['Courriel',s.courriel]])}</section>`;
    panels+=`<section class="panel"><h2>Ce que vous voyez</h2><p class="help">La présence, les résultats, le carnet de compétences et le dossier ENPQ de vos recrues seulement${opt('compta')?', et les factures de votre service':''}. Rien d’autre de l’école.</p><div class="row u-mt10"><button class="btn sm" type="button" data-act="nav" data-page="recrues">Voir mes recrues</button></div></section>`;
  }else{
    const c=cfg(), all=S.data.comptes, n=k=>all.filter(x=>x.role===k).length;
    panels+=`<section class="panel"><h2>Mes informations</h2>${facts([['Rôle','Administrateur'],['Établissement',c.nom],['Année scolaire',c.annee],['Fiche du personnel',rec.nom||'']])}</section>`;
    panels+=`<section class="panel"><h2>Comptes</h2><ul class="acc-list"><li><span>Administrateurs</span><b>${n('admin')}</b></li><li><span>Enseignants</span><b>${n('teacher')}</b></li><li><span>Élèves</span><b>${n('student')}</b></li>${n('service')?`<li><span>Services incendie</span><b>${n('service')}</b></li>`:''}</ul><div class="row u-mt12"><button class="btn sm" type="button" data-act="nav" data-page="comptes">Gérer les comptes</button></div></section>`;
  }
  /* son propre compte seulement (pas l’aperçu d’un autre rôle) : changer son mot de passe (22-confidentialite.js) */
  if(own) panels+=mdpPanel();
  return head+warn+`<div class="panels">${panels}</div>`;
}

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
/* ---------- Confort : recherche Ctrl+K, vues enregistrées, modification sur place ---------- */
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');

/* Hors ligne : l’avis en haut de la page, puis le retour du réseau */
window.addEventListener('offline',()=>{S.offline=true;render();});
window.addEventListener('online',()=>{if(!S.offline)return;S.offline=false;render();toast('De retour en ligne : les modifications gardées partent maintenant.');});

/* Recherche Ctrl+K : une seule boîte pour aller à une page, trouver une personne, un article ou une grille, et lancer une action */
const CK_RECENT='pompiernote-recherche';
let CK={open:false,q:'',i:0,items:[],hits:[]};
function cmdkItems(){
  const out=[], r=S.role, adm=isAdmin(), add=(grp,label,sub,run,kw)=>out.push({id:grp+'|'+label+'|'+(sub||''),grp,label,sub:sub||'',run,k:fold([label,sub,kw].join(' '))});
  for(const n of navShown()){
    const pages=n[4]&&n[4].length>1?n[4]:[n[0]];
    for(const p of pages) add('Pages',pages.length>1?`${navLbl(n[0],n[1])} › ${TAB_LBL[p]||p}`:navLbl(n[0],n[1]),'',()=>goPage(p));
    const sn=SUBNAV[n[0]];
    if(sn) for(const t of sn.tabs()){
      add('Pages',`${navLbl(n[0],n[1])} › ${t.l}`,t.nt||'',()=>{goPage(n[0]);S.pg[sn.key]=t.k;render();});
      for(const s of t.sub||[]) if(s.k!==t.k) add('Pages',`${navLbl(n[0],n[1])} › ${t.l} › ${s.l}`,'',()=>{goPage(n[0]);S.pg[sn.key]=s.k;render();});
    }
  }
  add('Pages','Mon profil','',()=>goPage('profil'));
  if(adm){
    for(const e of S.data.eleves) add('Élèves',e.nom,[gName(e.groupe),e.numero!=null&&e.numero!==''?'n° '+e.numero:'',e.fonction].filter(Boolean).join(' · '),()=>openFiche('eleves',e.id),[e.courriel,e.telephone].join(' '));
    for(const p of staff()) add('Personnel',p.nom,p.fonction||'Enseignant',()=>openFiche('personnel',p.id),p.courriel);
    for(const g of groups()) add('Classes',g.nom,pl(studentsOf(g.id).length,'élève','élèves'),()=>openFiche('classes',g.id));
    for(const k of comps()) add('Modules',`M${k.code} · ${k.nom}`,'',()=>openFiche('modules',String(k.code)));
  }
  for(const o of optAll()) if(o.search) o.search(add,r,adm);
  if(r!=='student') for(const g of foG()) add('Grilles pratiques',g.nom,g.module?'M'+g.module:'',()=>{goPage('formation');S.pg.fo=r==='admin'?'grilles':'grilles';render();openDrawer({kind:'fo',mode:'grille',id:g.id});});
  const can=S.conn==='shared'&&!S.archive, A=(l,sub,run,kw)=>add('Actions',l,sub,run,kw);
  if(can&&adm){
    A(W('Nouvelle séance','Nouveau cours'),'Calendrier',()=>{goPage('calendar');if(acad())openAddCourse({});else openCourse(null,null,null);},'ajouter cours seance');
    for(const o of optAll()) if(o.actions) o.actions(A);
    A('Proposer des enseignants','Affectations',()=>{goPage('affectations');openDrawer({kind:'fo',mode:'afauto'});},'combler attribuer');
    A('Nouvelle grille pratique','Formation',()=>{goPage('formation');S.pg.fo='grilles';render();openDrawer({kind:'fo',mode:'grille',id:''});},'evaluation manoeuvre');
    A('Nouvelle annonce','Paramètres',()=>{goPage('params');S.pg.ps='annonces';render();},'message');
  }
  if(can&&r!=='student'){
    A('Évaluer un élève','Formation',()=>{goPage('formation');S.pg.fo='eval';render();},'grille pratique');
    A('Nouvelle question','Banque de questions',()=>{goPage('formation');S.pg.fo='quest';render();openDrawer({kind:'fo',mode:'q',id:''});},'qcm');
    A('Nouvel examen blanc','Formation',()=>{goPage('formation');S.pg.fo='blancs';render();openDrawer({kind:'fo',mode:'blanc',id:''});},'qcm');
  }
  if(can&&r==='student'){
    A('Signaler ma présence','Code de la séance',()=>openDrawer({kind:'fo',mode:'qrin',code:''}),'qr');
    A('Faire un examen blanc','Ma formation',()=>{goPage('formation');S.pg.fo='blancs';render();},'qcm');
    A('S’entraîner','Ma formation',()=>{goPage('formation');S.pg.fo='train';render();},'questions');
  }
  return out;
}
const ckRecent=()=>{try{const v=JSON.parse(localStorage.getItem(CK_RECENT)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}};
function ckFilter(){
  const q=fold(CK.q).trim(), T=q?q.split(/\s+/):[];
  if(!T.length){const R=ckRecent(), rec=R.map(id=>CK.items.find(x=>x.id===id)).filter(Boolean).map(x=>Object.assign({},x,{grp:'Récents'}));return rec.concat(CK.items.filter(x=>x.grp==='Actions'||x.grp==='Pages').filter(x=>!R.includes(x.id))).slice(0,40);}
  return CK.items.filter(x=>T.every(t=>x.k.includes(t))).map(x=>({x,s:(fold(x.label).startsWith(T[0])?0:1)+(x.grp==='Pages'||x.grp==='Actions'?0:0.5)})).sort((a,b)=>a.s-b.s||collator.compare(a.x.label,b.x.label)).slice(0,40).map(o=>o.x);
}
function ckRender(){
  const el=$('#cmdk');if(!el) return;
  CK.hits=ckFilter();CK.i=Math.min(CK.i,Math.max(0,CK.hits.length-1));
  let g='';
  $('#cmdk-l').innerHTML=CK.hits.length?CK.hits.map((x,i)=>{const h=x.grp!==g?`<li class="ck-g" role="presentation">${esc(x.grp)}</li>`:'';g=x.grp;return h+`<li role="option" id="ck-${i}" class="ck-it${i===CK.i?' on':''}" aria-selected="${i===CK.i}" data-i="${i}"><b>${esc(x.label)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</li>`;}).join(''):'<li class="ck-none">Rien ne correspond.</li>';
  $('#cmdk-q').setAttribute('aria-activedescendant',CK.hits.length?'ck-'+CK.i:'');
  const on=$('#ck-'+CK.i);if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest'});
}
function cmdkOpen(){
  if(!allLoaded()||S.conn==='loading') return;
  let el=$('#cmdk');
  if(!el){el=document.createElement('div');el.id='cmdk';el.className='cmdk';el.innerHTML='<div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Recherche"><input id="cmdk-q" type="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdk-l" aria-label="Rechercher une page, une personne, un article ou une action" placeholder="Page, élève, membre du personnel, article, action…"><ul id="cmdk-l" role="listbox"></ul><p class="cmdk-help">↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer</p></div>';document.body.appendChild(el);}
  CK={open:true,q:'',i:0,items:cmdkItems(),hits:[]};el.hidden=false;document.body.classList.add('lock');
  const q=$('#cmdk-q');q.value='';ckRender();q.focus();
}
function cmdkClose(){const el=$('#cmdk');if(el)el.hidden=true;CK.open=false;if(!S.dr)document.body.classList.remove('lock');}
function cmdkRun(i){
  const x=CK.hits[i];if(!x) return;
  try{const R=ckRecent().filter(id=>id!==x.id);R.unshift(x.id);localStorage.setItem(CK_RECENT,JSON.stringify(R.slice(0,6)));}catch(e){}
  cmdkClose();if(S.dr&&S.dr.kind!=='att')S.dr=null;x.run();window.scrollTo({top:0});
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&String(e.key).toLowerCase()==='k'){e.preventDefault();if(CK.open)cmdkClose();else cmdkOpen();return;}
  if(!CK.open||e.target.id!=='cmdk-q') return;
  if(e.key==='ArrowDown'){e.preventDefault();CK.i=Math.min(CK.i+1,CK.hits.length-1);ckRender();}
  else if(e.key==='ArrowUp'){e.preventDefault();CK.i=Math.max(CK.i-1,0);ckRender();}
  else if(e.key==='Enter'){e.preventDefault();cmdkRun(CK.i);}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cmdkClose();}
},true);
document.addEventListener('input',e=>{if(e.target.id==='cmdk-q'){CK.q=e.target.value;CK.i=0;ckRender();}});
document.addEventListener('click',e=>{
  if(e.target.closest&&e.target.closest('[data-act=cmdk]')){cmdkOpen();return;}
  if(!CK.open) return;
  const it=e.target.closest&&e.target.closest('.ck-it');
  if(it){cmdkRun(+it.dataset.i);return;}
  if(e.target.id==='cmdk') cmdkClose();
});

/* Vues enregistrées : les filtres, le tri et l’affichage d’une page, gardés sous un nom (dans ce navigateur) */
const SV_PAGES=['affectations','classes','eleves','personnel','modules','examens','stock','compta','formation'];
const SV_SKIP=new Set(['fiche','from','listY','ask','askx','adding','justAdded','enrol','close','qt','qi','qask','tr','aed','adup','adraft','pick','fsel','fesel','ssel','lim','sfi','sback','rp','svAsk']);
const svOn=()=>S.role==='admin'&&SV_PAGES.includes(S.page)&&!S.pg.fiche&&S.conn==='shared';
const svList=()=>((S.saved||{})[S.page]||[]);
const svNow=()=>{const o={};for(const [k,v] of Object.entries(S.pg||{})) if(!SV_SKIP.has(k)&&(typeof v==='string'||typeof v==='number'||typeof v==='boolean')&&v!=='') o[k]=v;return o;};
const svSame=v=>{const n=svNow(), a=Object.keys(n), b=Object.keys(v.pg||{});return a.length===b.length&&b.every(k=>String(n[k])===String(v.pg[k]))&&(!v.vm||!viewMode()||v.vm===viewMode());};
const svBtnHTML=()=>svOn()?`<button type="button" class="bell" id="sv-save" data-act="sv-ask" aria-label="Enregistrer la vue" title="Enregistrer cette vue : filtres, tri et affichage">${icon('pin')}</button>`:'';
function svBarHTML(){
  if(!svOn()) return '';
  const L=svList();if(!L.length&&!S.pg.svAsk) return '';
  const any=L.findIndex(svSame);
  return `<div class="sv-bar" id="sv-bar" role="group" aria-label="Vues enregistrées"><button type="button" class="sv-chip${any<0?' on':''}" id="sv-def" data-act="sv-def" aria-pressed="${any<0}">Vue de base</button>${L.map((v,i)=>`<span class="sv-chip${i===any?' on':''}"><button type="button" id="sv-${i}" data-act="sv-go" data-i="${i}" aria-pressed="${i===any}">${esc(v.nom)}</button><button type="button" class="sv-x" data-act="sv-del" data-i="${i}" aria-label="Retirer la vue ${esc(v.nom)}" title="Retirer cette vue">×</button></span>`).join('')}
    ${S.pg.svAsk?`<form class="sv-form" data-form="sv-save" novalidate><input id="sv-nom" maxlength="40" placeholder="Nom de la vue" autocomplete="off" aria-label="Nom de la vue"><button class="btn sm primary" type="submit" id="sv-ok">Enregistrer</button><button class="btn sm ghost" type="button" data-act="sv-cancel">Annuler</button></form>`:''}</div>`;
}
function svSet(list){S.saved=Object.assign({},S.saved||{},{[S.page]:list});savePrefs();}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||!/^sv-/.test(b.dataset.act)) return;
  const a=b.dataset.act, L=svList();
  if(a==='sv-ask'){S.pg.svAsk=true;render();const i=$('#sv-nom');if(i)i.focus();}
  else if(a==='sv-cancel'){S.pg.svAsk=false;render();}
  else if(a==='sv-def'){const keep=S.pg.svAsk;S.pg={};if(keep)S.pg.svAsk=true;render();}
  else if(a==='sv-go'){const v=L[+b.dataset.i];if(!v)return;S.pg=Object.assign({},v.pg);if(v.vm){S.views=Object.assign({},S.views,{[S.page]:v.vm});savePrefs();}render();}
  else if(a==='sv-del'){const v=L[+b.dataset.i];svSet(L.filter((x,i)=>i!==+b.dataset.i));render();if(v)toast(`Vue « ${v.nom} » retirée`);}
});
document.addEventListener('submit',e=>{
  if(e.target.dataset.form!=='sv-save') return;
  e.preventDefault();
  const nom=String(($('#sv-nom')||{}).value||'').trim();if(!nom){const i=$('#sv-nom');if(i)i.focus();return;}
  const L=svList().filter(v=>v.nom.toLowerCase()!==nom.toLowerCase());
  S.pg.svAsk=false;svSet(L.concat([{nom,pg:svNow(),vm:viewMode()||''}]).slice(-12));render();toast(`Vue « ${nom} » enregistrée`);
});

/* Modification sur place : le crayon d’une cellule la change en champ ; Entrée enregistre, Échap annule */
const IE={on:false};
const IE_K={
  'el-tel':{lbl:'Téléphone',get:id=>(byId(S.data.eleves,id)||{}).telephone||'',save:(id,v)=>col('eleves').doc(id).update({telephone:v}),max:30},
  'pe-st':{lbl:'Statut',opts:()=>Object.keys(STATUTS),get:id=>statOf(byId(S.data.enseignants,id)),save:(id,v)=>col('enseignants').doc(id).update({statut:v})},
  'pe-tel':{lbl:'Téléphone',get:id=>(S.data.dossiers[id]||{}).telephone||'',save:(id,v)=>upsert(col('dossiers-personnel').doc(id),{telephone:v}),max:30}
};
const ieBtn=(k,id)=>isAdmin()&&S.conn==='shared'&&!S.archive?`<button type="button" class="ie-btn" data-act="ie" data-k="${k}" data-id="${esc(id)}" aria-label="Modifier ${IE_K[k].lbl.toLowerCase()}" title="Modifier ici">${icon('pen')}</button>`:'';
function ieStart(b){
  const K=IE_K[b.dataset.k], cell=b.closest('td,.ie-cell');if(!K||!cell||IE.on) return;
  const id=b.dataset.id, v=K.get(id);
  IE.on=true;IE.k=b.dataset.k;IE.id=id;IE.v=v;IE.cell=cell;
  cell.classList.add('ie-edit');
  cell.innerHTML=`<span class="ie-wrap" data-act="stop">${K.opts?`<select id="ie-in" aria-label="${esc(K.lbl)}">${K.opts().map(o=>`<option value="${esc(o)}"${o===v?' selected':''}>${esc(o||'—')}</option>`).join('')}</select>`:`<input id="ie-in" value="${esc(v)}" maxlength="${K.max||60}" aria-label="${esc(K.lbl)}" autocomplete="off">`}</span>`;
  const i=$('#ie-in');i.focus();if(i.select)i.select();
}
async function ieEnd(save){
  if(!IE.on) return;
  const i=$('#ie-in'), K=IE_K[IE.k], v=i?String(i.value).trim():IE.v, id=IE.id;
  IE.on=false;IE.cell=null;
  const go=save&&v!==IE.v;
  if(go) await write(()=>K.save(id,v),`${K.lbl} enregistré`);
  /* la cellule a été changée à la main : la liste se redessine même si rien n’a changé */
  if(typeof pendingMain!=='undefined') pendingMain=false;
  const m=$('#main');if(m)m._h='';
  render();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=ie]');if(b){e.stopPropagation();ieStart(b);}},true);
document.addEventListener('keydown',e=>{
  if(!IE.on||e.target.id!=='ie-in') return;
  if(e.key==='Enter'){e.preventDefault();ieEnd(true);}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();ieEnd(false);}
},true);
document.addEventListener('focusout',e=>{if(IE.on&&e.target.id==='ie-in')setTimeout(()=>{if(IE.on&&document.activeElement&&document.activeElement.id!=='ie-in')ieEnd(true);},0);});
document.addEventListener('change',e=>{if(IE.on&&e.target.id==='ie-in'&&e.target.tagName==='SELECT')ieEnd(true);});
/* ---------- Rendu : cadre ---------- */
let cfgSeen=null, cfgN=0;
const cfgVer=()=>{if(S.data.config!==cfgSeen){cfgSeen=S.data.config;cfgN++;}return cfgN;};
function setHTML(el,html,key){
  if(el._h===html&&el._k===key) return;
  const same=key!==undefined&&el._k===key, vals={};
  const a=document.activeElement;let fid=null,sel=null;
  if(a&&el.contains(a)&&a.id){fid=a.id;try{sel=[a.selectionStart,a.selectionEnd];}catch(e){sel=null;}}
  if(same) el.querySelectorAll('input[id],textarea[id]').forEach(i=>{if(!i.dataset.f&&i.type!=='radio'&&i.type!=='checkbox')vals[i.id]=i.value;});
  const st=el.scrollTop;
  el.innerHTML=html;el._h=html;el._k=key;
  for(const [id,v] of Object.entries(vals)){const i=document.getElementById(id);if(i&&el.contains(i))i.value=v;}
  if(same) el.scrollTop=st;
  if(fid){const f=document.getElementById(fid);if(f&&el.contains(f)){f.focus({preventScroll:true});if(sel&&sel[0]!=null){try{f.setSelectionRange(sel[0],sel[1]);}catch(e){}}}}
}
/* Menu : [page, libellé, icône, section qui commence à cette entrée, pages réunies sous cette entrée (onglets), étiquette]
   Une entrée qui réunit plusieurs pages les montre en onglets à côté du titre ; elle s’ouvre sur sa première page. */
const NAV={
  admin:[['accueil','Accueil','home'],['calendar','Calendrier','cal','Horaire',['calendar','annee']],['affectations','Affectations','clip'],['classes','Classes','teach','École'],['eleves','Élèves et personnel','users',null,['eleves','personnel']],['formation','Formation','check'],['modules','Modules et examens','layers','Ressources',['modules','examens']],['stock','Stock','box'],['compta','Compta','coin'],['comptes','Comptes','key','Administration'],['historique','Historique','clock'],['params','Paramètres','gear'],['nouveautes','Nouveautés','spark']],
  /* enseignant : trois petits groupes plutôt que huit entrées à la suite (IFT1005, ch. 6 : environ quatre choix à la fois) */
  teacher:[['accueil','Accueil','home'],['calendar','Mon horaire','cal','Horaire',['calendar','annee']],['mescours','Mes cours','clip'],['dispos','Disponibilités','calok'],['examens','Examens','exam','École'],['formation','Évaluations','check'],['stock','Matériel','box'],['profil','Mon profil','user','Compte']],
  service:[['recrues','Mes recrues','users']],
  student:[['accueil','Accueil','home'],['calendar','Mon horaire','cal',null,['calendar','annee']],['examens','Examens','exam'],['formation','Ma formation','check'],['profil','Mon profil','user']]
};
const TAB_LBL={calendar:'Horaire',annee:'Année scolaire',eleves:'Élèves',personnel:'Personnel',modules:'Modules',examens:'Examens'};
/* L’entrée du menu qui contient une page (elle-même, ou celle qui la réunit avec d’autres) */
/* Entrées masquées dans Paramètres (administration seulement ; jamais l’accueil, le calendrier, les paramètres ni les nouveautés) */
const navHidden=r=>(r==='admin'?(cfg().menuMasque||[]).filter(k=>!['accueil','calendar','params','nouveautes'].includes(k)):[])
  .concat(OPTIONS.filter(k=>!OPT[k]||(OPT[k].hidden&&OPT[k].hidden(r))));
const navList=r=>NAV[r].filter(n=>!navHidden(r).includes(n[0]));
/* Le menu affiché : une section masquée en entier disparaît ; sinon son titre passe à sa première entrée visible */
function navShown(){const hid=navHidden(S.role), out=[];let pend='';for(const n of NAV[S.role]){if(n[3])pend=n[3];if(hid.includes(n[0]))continue;const x=[...n];x[3]=pend;out.push(x);pend='';}return out;}
const navGroup=p=>navList(S.role).find(n=>n[0]===p||(n[4]&&n[4].includes(p)));
function ensureSel(){
  if(S.view==='jour'&&(!S.dayDate||iso(monday(parse(S.dayDate)))!==iso(S.week))) S.dayDate=initDay();
  const vis=visibleRoles();
  // Sur le site, chaque connexion commence dans le rôle du compte (un administrateur arrive dans l’espace administrateur).
  if(siteMode()&&!S._role0){S._role0=true;S.role=vis[0];}
  if(!vis.includes(S.role)) S.role=vis[0];
  if(S.page==='presences') S.page='classes';
  if(!navGroup(S.page)&&S.page!=='profil'&&S.page!=='confidentialite') S.page=homePage();
  if(!allLoaded()) return;
  // Un compte enseignant ou élève choisit lui-même l’enseignant ou la classe affichés.
  const a=locked()?myAcct():null;
  if(a&&a.role==='teacher'&&a.ref) S.teacher=a.ref;
  if(a&&a.role==='student'){S.student=a.ref||'';const e=byId(S.data.eleves,a.ref), g=(e&&e.groupe)||(a.fiche&&a.fiche.groupe);if(g)S.group=g;}
  const ts=teachers(), gs=groups();
  if(!a&&ts.length&&!ts.some(t=>t.id===S.teacher)) S.teacher=ts[0].id;
  if(!a&&gs.length&&!gs.some(g=>g.id===S.group)) S.group=gs[0].id;
  if(!a){const els=studentsOf(S.group);if(els.length&&!els.some(e=>e.id===S.student))S.student=els[0].id;}
  if(S.filtre){const k=S.filtre[0],id=S.filtre.slice(2);if((k==='g'&&!gs.some(g=>g.id===id))||(k==='e'&&!ts.some(t=>t.id===id)))S.filtre='';else S.fmode=k;}
  if(S.role==='student') ensureMyRes();
  if(S.role!=='admin') for(const o of optAll()) if(o.mine) o.mine();
  foMine();
  svcMine();
}
/* Résultats de l’élève affiché : il ne peut lire que les siens */
function ensureMyRes(){
  if(!DB||S._mrFor===S.student) return;
  if(unsubMR){try{unsubMR();}catch(e){}unsubMR=null;}
  S._mrFor=S.student;S.data.mesRes={};
  if(S.archive){const m={},mp={};for(const v of S.archive.resEl) if(v&&v.eleve===S.student&&v.examen){m[v.examen]=v.v;if(v.pct!=null)mp[v.examen]=v.pct;}S.data.mesRes=m;S.data.mesPct=mp;return;}
  if(!S.student) return;
  const who=S.student;
  unsubMR=col('resultats-eleves').where('eleve','==',who).onSnapshot(q=>{if(S._mrFor!==who)return;const m={},mp={};for(const d of q.docs){const v=d.data();if(v&&v.examen){m[v.examen]=v.v;if(v.pct!=null)mp[v.examen]=v.pct;}}S.data.mesRes=m;S.data.mesPct=mp;schedule();},()=>{});
}
function exampleCount(){let n=0;for(const k of ['cours','enseignants','groupes','eleves','examens','comptes','candidatures','remplacements','stock','stockMvt','compta','factures','paie','stockModeles','stockFourn','stockCmd','stockRep','stockCpt','grilles','evals','questions','blancs','tentatives']) n+=(S.data[k]||[]).filter(d=>d.exemple).length;n+=Object.values(S.data.dispos).filter(d=>d&&d.exemple).length+Object.values(S.data.resultats).filter(d=>d&&d.exemple).length;return n;}
function renderSide(){
  const nom=(cfg().nomCourt||cfg().nom||'').trim();
  setHTML($('#brand-text'),`<span class="bn">Pompier<i>Note</i></span><small>${nom?esc(nom):'v2'}</small>`);
  $('#ws-label').textContent='Espace '+(S.role==='admin'?'administrateur':S.role==='teacher'?'enseignant':S.role==='service'?'service incendie':'élève');
  $('.app').classList.toggle('side-mini',S.sideMini);
  $('#logout-btn').hidden=!siteMode();
  const tg=$('#side-toggle'), tl=S.sideMini?'Afficher le menu':'Réduire le menu';
  tg.setAttribute('aria-expanded',String(!S.sideMini));tg.title=tl;tg.querySelector('span').textContent=tl;
  const cur=(navGroup(S.page)||[])[0], mode=SUBNAV[S.page]?S.page:'main';
  setHTML($('#nav'),mode!=='main'?subNavHTML(mode):navShown().map(([k,l,i,sec,,todo])=>`${sec?`<li class="nav-sec">${sec}</li>`:''}<li><button type="button" id="nav-${k}" title="${navLbl(k,l)}${todo?' · '+todo:''}" data-act="nav" data-page="${k}"${cur===k?' aria-current="page"':''}>${icon(i)}<span>${navLbl(k,l)}</span>${todo?`<i class="nav-todo">${todo}</i>`:''}${k==='nouveautes'&&nvUnseen()?`<i class="nav-n" id="nav-n" title="Changements depuis votre dernière visite">${nvUnseen()>9?'9+':nvUnseen()}</i>`:''}</button></li>`).join(''));
  /* passage d’un menu à l’autre : le contenu des entrées glisse (la bulle rouge, elle, glisse jusqu’à la nouvelle entrée) */
  if(navMode&&navMode!==mode){const n=$('#nav');n.classList.remove('nav-in','nav-back-in');void n.offsetWidth;n.classList.add(mode!=='main'?'nav-in':'nav-back-in');}
  navMode=mode;
  const P=subject(), own=!!P.a||S.role==='admin', sub=(S.role==='student'?'Élève · '+gName(S.group):ROLE_LBL[S.role])+(own?'':' · aperçu');
  placeNavBulle();
  setHTML($('#person'),`<button type="button" class="person-btn" id="person-btn" data-act="nav" data-page="profil" title="Mon profil"${S.page==='profil'?' aria-current="page"':''}>${avHTML(P.name,(own&&S.me.avatarUrl)||(P.rec&&P.rec.photo)||'','')}<span class="pinfo"><b>${esc(P.name)}</b><small>${esc(sub)}</small></span></button>`);
}
/* Pages à sous-menu (Paramètres, Stock, Compta) : le menu de gauche cède la place aux sections de la page ;
   l’entrée en tête ramène au menu, sur la page d’avant. Une section : { k, l, i, sec (titre avant elle), n (pastille), bad, nt } */
let navMode='';
const SUBNAV={
  params:{lbl:'Paramètres',key:'ps',id:'ps',tabs:()=>PS_TABS.map(([k,l,i])=>{const n=k==='annonces'?annList().filter(a=>annState(a)==='cours').length:0;return {k,l,i,n,nt:n?pl(n,'annonce en cours','annonces en cours'):''};})},
  formation:{lbl:'Formation',key:'fo',id:'fo',tabs:foTabs}
};
function subNavHTML(p){
  const d=SUBNAV[p], ts=d.tabs(), hit=ts.find(t=>t.k===S.pg[d.key]||(t.sub||[]).some(s=>s.k===S.pg[d.key])), cur=(hit||ts[0]).k, lbl=S.role==='teacher'&&p==='stock'?'Matériel':p==='formation'&&S.role!=='admin'?(S.role==='teacher'?'Évaluations':'Ma formation'):(S.role==='admin'&&menuNom(p))||d.lbl;
  return `<li><button type="button" class="nav-back" id="nav-${p}" title="Revenir au menu" data-act="nav" data-page="${esc(S.navFrom&&S.navFrom!==p?S.navFrom:'calendar')}">${icon('left')}<span>${esc(lbl)}</span></button></li>`
    +ts.map(t=>`${t.sec?`<li class="nav-sec">${t.sec}</li>`:''}<li><button type="button" id="${d.id}-${t.k}" title="${t.l}${t.nt?' · '+t.nt:''}" data-act="pg-set" data-k="${d.key}" data-v="${t.k}"${cur===t.k?' aria-current="page"':''}>${icon(t.i)}<span>${abbrs(t.l)}</span>${t.n?`<i class="nav-todo${t.bad?' bad':''}"${t.nt?` title="${esc(t.nt)}"`:''}>${t.n}</i>`:''}</button></li>`).join('');
}
/* Page ouverte : la bulle rouge (comme le logo) glisse jusqu’à l’entrée choisie ; pas d’animation au premier placement.
   Menu réduit : un carré de la taille du logo, centré sur l’icône. */
let bulleAt='', bulleMini=null;
function placeNavBulle(){
  const sb=$('.sidebar'), bu=$('#nav-bulle');if(!sb||!bu) return;
  /* le menu change de largeur (animé) : on recale la bulle une fois la largeur finale atteinte */
  if(bulleMini!==null&&bulleMini!==S.sideMini) setTimeout(placeNavBulle,280);
  bulleMini=S.sideMini;
  const b=$('#nav button[aria-current="page"]');
  if(!b||!b.offsetParent){bu.classList.remove('on');return;}
  const rs=sb.getBoundingClientRect(), r=b.getBoundingClientRect(), mini=S.sideMini&&getComputedStyle($('.nav')).flexDirection==='column';
  const w=mini?36:r.width, h=mini?36:r.height, x=r.left-rs.left+sb.scrollLeft+(r.width-w)/2, y=r.top-rs.top+sb.scrollTop+(r.height-h)/2;
  const k=[x,y,w,h].map(Math.round).join(',');
  if(k===bulleAt&&bu.classList.contains('on')) return;
  const first=!bulleAt;bulleAt=k;
  if(first) bu.classList.add('still');
  bu.style.cssText=`width:${w}px;height:${h}px;transform:translate(${x}px,${y}px)`;
  bu.classList.add('on');
  if(first){bu.getBoundingClientRect();bu.classList.remove('still');}
}
window.addEventListener('resize',()=>placeNavBulle());
$('.app').addEventListener('transitionend',e=>{if(e.target===$('.app'))placeNavBulle();});
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>placeNavBulle());
function renderTop(){
  const vis=visibleRoles();
  document.querySelectorAll('.roles [data-role]').forEach(b=>{b.hidden=!vis.includes(b.dataset.role);b.setAttribute('aria-pressed',String(b.dataset.role===S.role));});
  $('.roles').hidden=vis.length<2;
  const demo=!!window.__DEMO_LOCAL&&S.conn==='shared';
  const t=S.archive?['Archive · '+S.archive.nom,'Vous consultez une année clôturée, en lecture seule.']:demo?['Démo','Vos modifications restent dans ce navigateur. Sur le vrai site, tout le monde partage le même horaire.']:S.conn==='shared'?['Horaire partagé','Les modifications sont enregistrées en temps réel pour tous les utilisateurs de cette page.']
    :S.conn==='off'?['Hors connexion','Ouvrez la page dans claude.ai, en étant connecté, pour voir les cours et prendre les présences.']
    :['Connexion…','Chargement de l’horaire.'];
  setHTML($('#banner-text'),`<strong>${t[0]}</strong><p>${t[1]}${demo?' <button type="button" class="link" id="demo-reset" data-act="demo-reset">Réinitialiser la démo</button>':''}</p>`);
  const dm=$('#demo'), hide=demoHidden();
  dm.classList.toggle('is-hidden',hide);dm.inert=hide;dm.setAttribute('aria-hidden',String(hide));
}
const demoHidden=()=>S.demoHidden&&S.conn!=='off';
function renderNotices(){
  let h='';
  if(S.offline&&S.conn==='shared'&&!S.archive) h+='<div class="notice warn" id="offline-note" role="status"><p><b>Hors ligne.</b> Vous pouvez continuer : présences, évaluations et autres modifications sont gardées sur cet appareil et partiront au retour du réseau.</p></div>';
  /* les annonces (Paramètres > Annonces), ou la barre d’une archive consultée ; hors du bandeau de démo,
     pour rester visibles quand on le masque */
  let ah='';
  if(S.archive) ah=`<div class="notice arch" id="arch-bar" role="status"><p><b>Archive · ${esc(S.archive.nom)}</b> — vous consultez une année clôturée${S.archive.debut&&S.archive.fin?` (du ${esc(shortDate(parse(S.archive.debut)))} au ${esc(shortDate(parse(S.archive.fin)))})`:''}, en lecture seule.</p><button class="btn sm primary" type="button" id="arch-exit" data-act="arch-exit">Revenir à l’année en cours</button></div>`;
  else ah=annoncesHTML();
  const n=S.conn==='shared'&&allLoaded()?exampleCount():0;
  if(n&&S.role==='admin'&&S.canAdmin!==false){
    h+=S.confirmClear
      ?`<div class="notice warn"><p>Effacer les ${n} éléments d’exemple (cours, classes, élèves, personnel, examens et présences d’exemple) ? Ce que vous avez ajouté vous-même est conservé.</p><div class="row"><button class="btn sm danger" type="button" data-act="clear-ex-yes"${dis()}>Effacer les exemples</button><button class="btn sm ghost" type="button" data-act="clear-ex-no">Annuler</button></div></div>`
      :`<div class="notice"><p><b>Données d’exemple.</b> Les classes, élèves, membres du personnel, cours et examens affichés montrent le fonctionnement du site. Modifiez-les ou effacez-les pour partir de zéro.</p><div class="row"><button class="btn sm" type="button" data-act="clear-ex">Effacer les exemples</button></div></div>`;
  }
  setHTML($('#notices'),h);
  setHTML($('#annonces'),ah);
}
const HEAD={
  accueil:['Accueil',''],
  comptes:['Comptes','Qui ouvre la page, avec quel rôle et quelle fiche.'],
  profil:['Mon profil','Vos informations et votre semaine.'],
  confidentialite:['Confidentialité','Les renseignements personnels que le site garde, qui y a accès, et vos droits.'],
  admin:['Calendrier','Les cours et les examens de la semaine pour chaque classe.'],
  teacher:['Mon horaire','Vos cours de la semaine et les présences à prendre.'],
  student:['Mon horaire','Les cours et les examens de votre classe cette semaine.'],
  classes:['Classes','Les élèves, les présences et les cours de chaque classe.'],
  eleves:['Élèves','Les dossiers des élèves et le suivi de leurs présences.'],
  personnel:['Personnel','Les dossiers du personnel, leur statut et leurs présences.'],
  examens:['Examens','Les examens à venir, les résultats à entrer et les reprises.'],
  annee:['Calendrier scolaire','La rentrée, les étapes et les congés de l’année.'],
  modules:['Modules','Les modules du programme, leurs heures et leurs cours.'],
  affectations:['Affectations','Les enseignants requis, les candidatures et les remplacements.'],
  mescours:['Mes cours','Les cours à pourvoir, vos candidatures et vos cours attribués.'],
  dispos:['Mes disponibilités','Les jours où vous pouvez donner des cours.'],
  historique:['Historique','Qui a annulé, déplacé, attribué ou approuvé quoi, et quand.'],
  stock:['Stock','Le matériel et les équipements de l’école : inventaire, dotations, mouvements et inspections.'],
  params:['Paramètres','L’établissement, l’année scolaire et les accès.'],
  nouveautes:['Nouveautés','Ce qui a changé sur le site : nouvelles fonctions, améliorations et corrections.'],
  compta:['Compta','L’argent de l’école : frais des élèves, factures, paie des instructeurs, dépenses et budget.'],
  recrues:['Mes recrues','La présence, les résultats et le dossier de vos recrues.'],
  formation:['Formation','Évaluations pratiques, carnets de compétences, examens blancs, certificats et dossier ENPQ.']
};
/* Les mêmes titres, avec le mot « séance », quand l’école a des modules */
const HEAD_AC={
  admin:['Calendrier','Les séances et les examens de la semaine pour chaque classe.'],
  teacher:['Mon horaire','Vos séances de la semaine et les présences à prendre.'],
  student:['Mon horaire','Les séances et les examens de votre classe cette semaine.'],
  classes:['Classes','Les élèves, les présences et les séances de chaque classe.'],
  modules:['Modules','Les modules du programme : leurs cours, leurs examens, leur chargé de cours et les séances de chaque classe.'],
  affectations:['Affectations','Les enseignants requis à chaque séance, les candidatures et les remplacements.'],
  mescours:['Mes séances','Les séances à pourvoir, vos candidatures et vos séances attribuées.']
};
const navLbl=(k,l)=>(S.role==='admin'&&menuNom(k))||(k==='mescours'&&acad()?'Mes séances':l);
/* Barre de la page affichée dans la barre du titre (pour la redessiner seule, par exemple quand on ouvre la cloche) */
let hdTools={k:'',html:''};
function renderHeading(){
  const h0=S.page==='accueil'?[accueilTitle(),'']:S.page==='calendar'?HEAD[S.role]:S.page==='examens'&&S.role==='student'?['Mes examens','Vos prochains examens, vos résultats et vos reprises.']:S.page==='profil'&&S.role==='admin'?['Mon profil','Vos informations et les comptes du site.']:HEAD[S.page];
  const hk=S.page==='calendar'?S.role:S.page, h1=acad()&&HEAD_AC[hk]&&h0===HEAD[hk]?HEAD_AC[hk]:h0, nm=S.role==='admin'?menuNom(S.page):'', h=nm?[nm,h1[1]]:h1;
  const show=demoHidden()?`<button type="button" class="demo-show" id="demo-show" data-act="demo" title="Réafficher le bandeau des profils et des données d’exemple" aria-label="Afficher le bandeau">${icon('eye')}<span class="ds-t">Afficher le bandeau</span></button>`:'';
  const prBtn=S.page==='calendar'&&S.conn==='shared'&&allLoaded()?`<button type="button" class="bell" id="pr-open" data-act="pr-open" aria-label="Imprimer" title="Imprimer l’horaire de la semaine ou la feuille de présences">${icon('print')}</button>`:'';
  /* affichage des listes (Liste, Cartes, Compact) : à côté de la cloche */
  const vmode=viewMode();
  const side=svBtnHTML()+(vmode?viewSwitchHTML(vmode):'')+show+prBtn+qrBtnHTML()+bellHTML();
  /* Calendrier : la barre de l’horaire (remplie par renderMain) se place dans la barre du titre, sur la même ligne */
  const cal=S.page==='calendar', g=navGroup(S.page), tabs=g&&g[4]&&g[4].length>1?g[4]:null;
  /* entrée qui réunit plusieurs pages : le titre est celui de l’entrée, et ses pages sont des onglets à côté */
  const title=tabs?navLbl(g[0],g[1]):h[0];
  const tabsHTML=tabs?`<div class="seg pg-tabs" role="group" aria-label="${esc(title)}">${tabs.map(p=>`<button type="button" id="tab-${p}" data-act="nav" data-page="${p}" aria-pressed="${S.page===p}">${TAB_LBL[p]}</button>`).join('')}</div>`:'';
  const hd=$('#heading');
  hd.classList.toggle('has-tabs',!!tabs);
  setHTML(hd,`<div class="ph-t"><div class="ph-row"><h1 title="${esc(h[1]||'')}">${abbrs(title)}</h1>${tabsHTML}</div></div><div class="ph-tools" id="hd-tools"></div>${side?`<div class="head-side">${side}</div>`:''}`);
  const ht=$('#hd-tools');if(ht&&ht._h===undefined&&hdTools.k===S.role+'/'+S.page) setHTML(ht,hdTools.html);
  fitHeading();
  /* Le titre de l’onglet nomme la page ouverte (favoris, historique, impression, lecteur d’écran) */
  const hEl=hd.querySelector('h1'), pt=S.page==='accueil'?'Accueil':(hEl?hEl.textContent.trim():'');
  /* page à sections (Paramètres, Formation, Stock, Compta) : la section d’abord, comme un fil d’Ariane (« Année scolaire · Paramètres ») */
  let sec='';const sd=SUBNAV[S.page];if(sd){try{const ts=sd.tabs(), t=ts.find(x=>x.k===S.pg[sd.key]||(x.sub||[]).some(s=>s.k===S.pg[sd.key]))||ts[0];sec=t&&t.l&&t.l!==pt?t.l:'';}catch(e){}}
  const dt=(sec?sec+' · ':'')+(pt?pt+' · '+DOC_T0:DOC_T0);if(document.title!==dt&&!document.body.classList.contains('printing')&&!document.body.classList.contains('gate-open')) document.title=dt;
}
/* le titre de départ : l’écran de connexion a pu déjà le changer (« Connexion · … », « Confidentialité · … ») */
const DOC_T0=(window.__AUTH&&window.__AUTH.titre)||document.title||'PompierNote';
/* Pied de page : le nom de l’école et ses coordonnées (Paramètres › École), avec des liens tel: et mailto: */
function renderFoot(){
  const el=$('#site-foot');if(!el) return;
  const c=cfg(), web=String(c.web||'').trim(), url=web&&!/^https?:\/\//i.test(web)?'https://'+web:web;
  const parts=[c.nom?`<span>${esc(c.nom)}</span>`:'',
    /* le numéro ne se coupe pas en fin de ligne : espaces et traits d’union insécables */
    c.tel?`<a href="tel:${esc(String(c.tel).replace(/[^\d+]/g,''))}">${esc(String(c.tel).replace(/ /g,' ').replace(/-/g,'‑'))}</a>`:'',
    c.courriel?`<a href="mailto:${esc(c.courriel)}">${esc(c.courriel)}</a>`:'',
    url&&/^https?:\/\/[^\s"<>]+$/i.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\//i,'').replace(/\/$/,''))}</a>`:''].filter(Boolean);
  /* la page Confidentialité (22-confidentialite.js) : lisible par tout le monde, depuis chaque page */
  const conf=`<button type="button" class="link conf-lien" id="foot-conf" data-act="nav" data-page="confidentialite">Confidentialité</button>`;
  setHTML(el,allLoaded()?(parts.length>1?parts.join(''):'')+conf:'');
}
/* « Aller au contenu » : met le focus au début de la page, sans toucher à l’adresse (#pres=, #stk= y sont lus) */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.skip');if(!a)return;e.preventDefault();const m=$('#main');if(m){m.focus({preventScroll:true});window.scrollTo({top:0});}});
/* La barre du titre tient sur une ligne si tout y entre ; sinon les libellés raccourcissent ; sinon la barre de la page passe sur une deuxième ligne */
function fitHeading(){
  const h=$('#heading'), t=$('#hd-tools');if(!h) return;
  h.classList.remove('hd-short','hd-two');
  if(!t||!t.firstElementChild||!h.offsetParent) return;
  const over=()=>t.scrollWidth>t.clientWidth+1||h.scrollWidth>h.clientWidth+1;
  if(over()) h.classList.add('hd-short');
  if(over()) h.classList.add('hd-two');
}
window.addEventListener('resize',()=>fitHeading());
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>fitHeading());
/* La première barre d’outils d’une page (au premier niveau) monte dans la barre du titre */
const _tpl=document.createElement('template');
function splitTools(html){
  _tpl.innerHTML=html;
  const t=[..._tpl.content.children].find(e=>e.classList.contains('toolbar'));
  if(!t) return {tools:'',body:html};
  t.remove();
  const box=document.createElement('div');box.appendChild(_tpl.content.cloneNode(true));
  return {tools:t.outerHTML,body:box.innerHTML};
}
/* Affichage des listes : Liste, Cartes ou Compact, retenu pour chaque page */
const VIEW_PAGES=['affectations','classes','eleves','personnel','modules','examens','stock'];
const VIEW_M=[['list','Liste','vlist'],['cards','Cartes','vgrid'],['dense','Compact','vdense']];
function viewMode(){
  if(S.role!=='admin'||!VIEW_PAGES.includes(S.page)||S.pg.fiche||(S.page==='personnel'&&(S.pg.who||'liste')!=='liste')) return '';
  const v=(S.views||{})[S.page]||cfg().vueDefaut;return VIEW_M.some(m=>m[0]===v)?v:'list';
}
/* Cartes : chaque valeur d’une ligne reçoit le libellé de sa colonne, écrit en petit devant elle
   (sauf la vignette, les titres, les boutons et les colonnes data-nl). Les lignes .xm-lite (Stock) n’en ont aucun. */
/* Un tableau plus large que l’écran défile : sans bouton ni champ dedans, il prend le focus pour défiler aux flèches (WCAG 2.1.1) */
function scrollKeys(el){
  for(const w of el.querySelectorAll('.tbl-wrap')){
    const scr=w.scrollWidth>w.clientWidth+1, ctl=w.querySelector('button,a[href],input,select,textarea,[tabindex]');
    if(scr&&!ctl){if(!w.hasAttribute('tabindex')){const c=w.querySelector('caption'), h=w.previousElementSibling;w.tabIndex=0;w.setAttribute('role','region');w.setAttribute('aria-label',((c&&c.textContent)||(h&&/^H[2-4]$/.test(h.tagName)&&h.textContent)||'Tableau').trim());}}
    else if(w.getAttribute('role')==='region'&&w.tabIndex===0){w.removeAttribute('tabindex');w.removeAttribute('role');w.removeAttribute('aria-label');}
  }
  /* tableau qui défile lui-même (relevé sur téléphone) : le focus seulement, il reste un tableau pour les lecteurs d’écran */
  for(const t of el.querySelectorAll('.fo-rel table.tbl')){
    const scr=t.scrollWidth>t.clientWidth+1;
    if(scr&&!t.hasAttribute('tabindex')) t.tabIndex=0; else if(!scr&&t.hasAttribute('tabindex')) t.removeAttribute('tabindex');
  }
}
function labelCards(el){
  for(const l of el.querySelectorAll('.xm-list')){
    const hd=l.querySelector(':scope>.xm-hd');if(!hd) continue;
    const labels=[...hd.children].map(x=>x.hasAttribute('data-nl')?'':x.textContent.trim());
    for(const r of l.querySelectorAll(':scope>.xm-row:not(.xm-lite)'))
      [...r.children].filter(c=>!c.classList.contains('row-open')).forEach((c,i)=>{
        if(c.matches('.xm-d,.cl-num,.xm-end,.xm-t,.xm-who')) return;
        if(labels[i]&&!c.dataset.l) c.dataset.l=labels[i];
      });
  }
}
function viewSwitchHTML(v){
  return `<div class="seg vm-seg" role="group" aria-label="Affichage de la liste">${VIEW_M.map(([k,l,i])=>`<button type="button" id="vm-${k}" data-act="view-mode" data-v="${k}" aria-pressed="${v===k}" title="${l}" aria-label="${l}">${icon(i)}</button>`).join('')}</div>`;
}
function renderMain(){
  if((typeof DRAG!=='undefined'&&DRAG&&DRAG.active)||IE.on){pendingMain=true;return;}
  const loading=S.conn==='loading'||(S.conn==='shared'&&!allLoaded());
  const wait=loading?'<div class="empty"><p>Chargement de l’horaire…</p></div>':S.conn==='off'?emptyBox('Horaire indisponible','L’horaire partagé n’est pas accessible dans cette fenêtre. Ouvrez la page dans claude.ai en étant connecté.'):'';
  let html;
  const p=S.page;
  let tools='';
  if(p==='calendar'){S._stats=null;html=wait||(S.role==='admin'?teacherChipsHTML()+adminMain():S.role==='teacher'?teacherMain():studentMain());tools=toolbarHTML();}
  else{
    html=wait||(opt(p)?opt(p).page():p==='accueil'?accueilPage():p==='classes'?classesPage():p==='eleves'?studentsPage():p==='personnel'?staffPage():p==='modules'?modulesPage():p==='affectations'?affPage():p==='mescours'?myCoursesPage():p==='dispos'?disposPage():p==='examens'?examsPage():p==='annee'?yearPage():p==='nouveautes'?newsPage():p==='historique'?historyPage():p==='formation'?formationPage():p==='recrues'?recruesPage():p==='comptes'?accountsPage():p==='profil'?profilePage():p==='confidentialite'?confPage():paramsPage());
    if(!wait){const x=splitTools(html);html=svBarHTML()+x.body;tools=x.tools;}
  }
  const vm=wait?'':viewMode();
  /* Paramètres : chaque enregistrement (nouvelle version des réglages) redonne aux champs les valeurs enregistrées */
  const el=$('#main'), key=S.role+'/'+p+(p==='params'?'/'+cfgVer():'');
  const before=el._k===key&&el._h!==html&&!reduceMotion()?measureCards(el):null;
  setHTML(el,html,key);
  el.classList.toggle('view-cards',vm==='cards');el.classList.toggle('view-dense',vm==='dense');
  if(vm==='cards') labelCards(el);
  scrollKeys(el);
  playEnter(el,p,vm);
  hdTools={k:S.role+'/'+p,html:tools};
  $('#heading').classList.toggle('with-tools',!!tools);
  const ht=$('#hd-tools');if(ht) setHTML(ht,tools);
  fitHeading();
  const pin=S._pin;S._pin=null;
  if(pin) pinRow(pin);
  if(before) glide(el,before,!!pin);
}
/* Entrées animées : un élément [data-enter="list|fiche|tab"] reçoit la classe « enter » (qui lance son animation)
   seulement quand on arrive sur la liste, sur une autre fiche ou sur un autre onglet ; un simple rafraîchissement
   des données ne la rejoue pas. Pendant une transition entre la liste et la fiche (vtGo), rien ne se rejoue. */
function playEnter(el,p,vm){
  const keys={list:S.role+'/'+p+'/'+vm+'/'+(S.pg.fiche?'f':''),fiche:S.role+'/'+p+'/'+(S.pg.fiche||''),tab:S.role+'/'+p+'/'+(S.pg.fiche||'')+'/'+(S.pg.tab||'')};
  const prev=el._enter||(el._enter={});
  for(const k in keys){
    const nodes=el.querySelectorAll('[data-enter="'+k+'"]');if(!nodes.length) continue;
    if(prev[k]!==keys[k]&&!S.vt&&!reduceMotion()) nodes.forEach(n=>n.classList.add('enter'));
    prev[k]=keys[k];
  }
}
/* Passer de la liste à une fiche (et revenir) : le navigateur fait glisser les initiales et le nom de la carte
   jusqu’à l’en-tête de la fiche (transition de vue) ; sans cette fonction, ou si l’on réduit les animations, on change directement. */
let vtOff=false;
function vtGo(fn){
  if(vtOff||!document.startViewTransition||reduceMotion()||S.vt){fn();return;}
  /* une erreur dans la transition serait avalée par le navigateur : on la relance pour qu’elle reste visible */
  let done=false;const run=()=>{if(done)return;done=true;try{fn();}catch(e){setTimeout(()=>{throw e;});}};
  S.vt=true;
  try{
    const t=document.startViewTransition(run), q=()=>{};t.ready.catch(q);t.updateCallbackDone.catch(q);t.finished.catch(q).finally(()=>{S.vt=false;});
    /* si le navigateur ne lance jamais la transition (onglet caché, navigateur sans écran…), on change directement et on n’essaie plus */
    setTimeout(()=>{if(!done){vtOff=true;S.vt=false;try{t.skipTransition();}catch(e){}run();}},300);
  }catch(e){S.vt=false;run();}
}
/* Ligne d’une classe : quand on isole une classe puis qu’on revient à toutes les classes,
   la ligne de cette classe revient exactement à l’endroit de l’écran où on l’avait cliquée. */
function rowTop(id){const b=document.getElementById('pick-'+id), r=b&&b.closest('.wk-class');return r?r.getBoundingClientRect().top:null;}
function pinRow(pin){const t=rowTop(pin.id);if(t!=null) window.scrollBy({top:t-pin.top,behavior:'instant'});}
/* Comme l’arbre de l’Encyclopédie : les cartes glissent vers leur nouvelle place, la hauteur suit,
   les nouvelles cartes apparaissent en fondu. */
const RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
const reduceMotion=()=>!!(RM&&RM.matches);
function measureCards(el){
  const cards=new Map();
  el.querySelectorAll('.cc[data-key]').forEach(n=>cards.set(n.dataset.key,n.getBoundingClientRect()));
  const w=el.querySelector('.week');
  return {cards,h:w?w.getBoundingClientRect().height:null};
}
function glide(el,b,keepH){
  const w=el.querySelector('.week');
  if(w&&b.h!=null&&!keepH){
    const h=w.getBoundingClientRect().height;
    if(Math.abs(h-b.h)>2){
      w.style.height=b.h+'px';w.style.overflow='hidden';w.getBoundingClientRect();
      w.style.transition='height 240ms ease-out';w.style.height=h+'px';
      const done=()=>{w.style.height='';w.style.overflow='';w.style.transition='';};
      w.addEventListener('transitionend',done,{once:true});setTimeout(done,340);
    }
  }
  el.querySelectorAll('.cc[data-key]').forEach(n=>{
    const r0=b.cards.get(n.dataset.key);
    if(!r0){n.classList.add('enter');return;}
    const r=n.getBoundingClientRect(), dx=r0.left-r.left, dy=r0.top-r.top;
    if(Math.abs(dx)<1&&Math.abs(dy)<1) return;
    n.style.transition='none';n.style.transform=`translate(${dx}px,${dy}px)`;n.getBoundingClientRect();
    n.style.transition='transform 240ms ease-out';n.style.transform='';
    const clear=()=>{n.style.transition='';};
    n.addEventListener('transitionend',clear,{once:true});setTimeout(clear,340);
  });
}
function render(){choreMemo=new Map();applyConfig();ensureSel();
  for(const o of optAll()) if(o.render) o.render();
  if(!S._qrHash&&S.conn==='shared'&&allLoaded()&&/#pres=/.test(location.hash)){S._qrHash=true;setTimeout(qrHash,0);}
  /* #confidentialite dans l’adresse : la page Confidentialité (22-confidentialite.js) */
  if(!S._confHash&&S.conn==='shared'&&allLoaded()&&location.hash==='#confidentialite'){S._confHash=true;setTimeout(confHash,0);}
  /* un élève (ou l’aperçu « Élève ») : son espace à lui prend la page (27-eleve.js) */
  if(eeRender()){
    /* le cadre du site, caché, ne garde rien d’un autre rôle (avant la connexion, la page s’ouvre en administration) */
    renderSide();
    for(const id of ['main','heading','notices','annonces']){const el=$('#'+id);if(el&&(el.innerHTML||el._h)){el.innerHTML='';el._h='';el._k=undefined;}}
    return;
  }
  renderSide();renderTop();renderNotices();renderHeading();renderMain();renderFoot();renderDrawer();}
let rq=false;
function schedule(){if(rq)return;rq=true;setTimeout(()=>{rq=false;render();},16);}

/* ---------- Tiroir ---------- */
const dTop=(eyebrow,title,sub)=>`<div class="dr-top"><div class="dr-tt"><p class="eyebrow">${eyebrow}</p><h2 id="dr-title">${title}</h2>${sub?`<p class="dr-sub">${sub}</p>`:''}</div><button type="button" class="icon-btn" id="dr-close" data-act="close" aria-label="Fermer">×</button></div>`;
const goneHTML=(w)=>dTop(w||'Cours',(w||'Cours')+' introuvable')+'<div class="dr-body"><p class="help">Cet élément n’existe plus. Il a peut-être été modifié ou supprimé.</p></div>';
const findSess=(date,key)=>sessionsOn(date).find(x=>x.key===key);
const titleOf=c=>`${c.code?`<span class="chip ${tone(c)}">${esc(c.code)}</span>`:''}<span>${esc(c.titre)}</span>`;
/* Forme de chaque fenêtre : chaque liste ouvre toujours la même, taillée pour ce qu’elle montre.
   side : panneau à droite, la liste reste visible (fiche à consulter, longue liste à cocher)
   center : fenêtre au centre, pour un formulaire qu’on remplit puis ferme
   sheet : grande feuille presque plein écran, pour un tableau ou beaucoup de cases
   bottom : bande en bas, la semaine reste visible au-dessus
   pop : bulle collée à ce qu’on vient de cliquer, pour quelques renseignements (au centre si ouverte autrement)
   Sur téléphone, side et sheet prennent tout l’écran ; les autres montent du bas. */
const DR_SHAPES={
  info:['pop',360],att:['side',600],course:['side',660],move:['bottom',760],print:['center',480],notifs:['pop',420,'below'],
  addc:['center',600],exam:['center',600],student:['center',660],staff:['side',600],acct:['center',520],
  'fo:grille':['side',720],'fo:sheet':['sheet',980],'fo:grp':['center',620],'fo:view':['side',480],'fo:pre':['center',760],'fo:certs':['side',560],'fo:enpq':['side',520],
  'fo:qrin':['pop',360,'below'],'fo:afauto':['sheet',1100],'fo:serv':['sheet',980],'fo:q':['center',640],'fo:qimp':['center',840],'fo:blanc':['center',840]
};
const drShape=d=>DR_SHAPES[d.kind+':'+d.mode]||DR_SHAPES[d.kind]||['side',520];
/* La bulle se colle au dernier élément cliqué hors de la fenêtre */
let drFrom=null;
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button,a,[data-act],[data-key],[tabindex]');if(t&&!t.closest('#drawer'))drFrom={el:t,t:Date.now()};},true);
function drPlace(el,d){
  el.style.left=el.style.top=el.style.maxHeight='';
  const [sh,,at]=drShape(d);
  if(sh!=='pop'||!d.at||matchMedia('(max-width:760px)').matches) return;
  const a=d.at, vw=innerWidth, vh=innerHeight, m=12;
  if(at==='below') el.style.maxHeight=(vh-a.b-8-m)+'px';
  const W=el.offsetWidth, H=el.offsetHeight;
  let x,y;
  if(at==='below'){x=a.r-W;y=a.b+8;}
  else{x=a.r+10;if(x+W>vw-m)x=a.l-10-W;if(x<m)x=a.l;y=a.t;}
  el.style.left=Math.max(m,Math.min(x,vw-m-W))+'px';el.style.top=Math.max(m,Math.min(y,vh-m-H))+'px';
}
window.addEventListener('resize',()=>{if(S.dr)drPlace($('#drawer'),S.dr);});
function openDrawer(dr){
  dr.uid=++uidSeq;S.dr=dr;
  if(drShape(dr)[0]==='pop'&&drFrom&&Date.now()-drFrom.t<1500&&drFrom.el.isConnected){const r=drFrom.el.getBoundingClientRect();dr.at={l:r.left,t:r.top,r:r.right,b:r.bottom};}
  if(dr.kind==='att'||dr.kind==='info') loadPres(dr.key,dr.date);
  else if(dr.kind==='course'&&dr.sess) loadPres(dr.sess.key,dr.sess.date);
  renderDrawer();
}
/* Une saisie pas encore enregistrée (présences, grille d’évaluation, résultats d’examen) : on demande avant de fermer */
const xNorm=o=>JSON.stringify(Object.entries(o||{}).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>[k,String(v)]).sort());
const xDirty=d=>{const b=d.base||{}, f=d.draft||{};return xNorm(f.resultats)!==xNorm(b.resultats)||xNorm(f.pct)!==xNorm(b.pct);};
function drDirty(d){
  if(d.kind==='att') return !!d.dirty;
  if(d.kind==='fo'&&d.mode==='sheet'){foSheetGrab(d);return foSheetDirty(d);}
  if(d.kind==='exam') return xDirty(d);
  return false;
}
const closeAsk=msg=>`<p>${esc(msg)}</p><button class="btn primary" type="button" id="dr-save-close" data-act="dr-save-close"${dis()}>Enregistrer et fermer</button><button class="btn danger" type="button" id="dr-discard" data-act="att-discard">Fermer sans enregistrer</button><button class="btn ghost" type="button" data-act="att-keep">Continuer</button>`;
function closeDrawer(force){
  const d=S.dr;if(!d)return;
  for(const o of optAll()) if(o.closeDrawer) o.closeDrawer();
  if(!force&&!S.busy&&drDirty(d)){d.confirmClose=true;renderDrawer();const b=$('#dr-save-close')||$('[data-act=att-save-close]');if(b)b.focus({preventScroll:true});return;}
  S.dr=null;renderDrawer();
}
function renderDrawer(){
  const el=$('#drawer'), sc=$('#scrim');
  if(!S.dr){
    if(!el.hidden){el.hidden=true;sc.hidden=true;el.innerHTML='';el._h='';el._k=undefined;document.body.classList.remove('lock');}
    return;
  }
  const d=S.dr;
  if(d.kind==='att') syncAtt();
  const od=optAll().find(o=>o.drawers&&o.drawers[d.kind]);
  const html=od?od.drawers[d.kind]():d.kind==='att'?attDrawer():d.kind==='fo'?foDrawer():d.kind==='addc'?addCourseDrawer():d.kind==='course'?courseDrawer():d.kind==='exam'?examDrawer():d.kind==='student'?studentDrawer():d.kind==='staff'?staffDrawer():d.kind==='move'?moveDrawer():d.kind==='acct'?accountDrawer():d.kind==='print'?printDrawer():d.kind==='notifs'?notifDrawer():infoDrawer();
  const fresh=el._k!==d.uid, [shape,w]=drShape(d), sh=shape==='pop'&&!d.at?'center':shape;
  el.className='drawer sh-'+sh;el.style.setProperty('--dw',w+'px');
  sc.classList.toggle('light',sh==='pop'||sh==='bottom');
  setHTML(el,html,d.uid);
  if(fresh) el.scrollTop=0;
  if(el.hidden){el.hidden=false;sc.hidden=false;document.body.classList.add('lock');const c=$('#dr-close');if(c)c.focus({preventScroll:true});}
  drPlace(el,d);
}

/* Présences d’un cours */
function syncAtt(){
  const d=S.dr;if(d.dirty)return;
  const p=presDoc(d.key);
  d.draft={statuts:Object.assign({},(p&&p.statuts)||{}),note:(p&&p.note)||''};
  /* base : la feuille telle qu’on l’a ouverte ; à l’enregistrement, seuls les statuts changés depuis s’écrivent */
  d.base={statuts:Object.assign({},d.draft.statuts),note:d.draft.note};
  d.savedAt=p&&p.maj||null;
}
function attDrawer(){
  const d=S.dr, s=findSess(d.date,d.key);
  if(!s) return goneHTML();
  const c=s.c, els=studentsOf(c.groupe), st=d.draft.statuts;
  const cnt={P:0,A:0,R:0,M:0};let marked=0;
  for(const e of els){const v=st[e.id];if(cnt[v]!=null){cnt[v]++;marked++;}}
  const sub=esc(`${dayLabel(parse(s.date))} · ${momentOf(s)} · ${gName(c.groupe)}${s.salle?' · Local '+s.salle:''}`);
  let body=choreNote(s)+foAttWarn(s)+qrAttHTML(s);
  if(!isPast(s)) body+='<p class="help">'+W('Cette séance n’a pas encore commencé.','Ce cours n’a pas encore commencé.')+' Vous pouvez quand même préparer la liste.</p>';
  if(!els.length) body+=`<div class="notice"><p>Aucun élève dans ${esc(gName(c.groupe))}. L’administration les inscrit dans le menu Classes.</p></div>`;
  else{
    const chips=['P','A','R','M'].filter(k=>cnt[k]).map(k=>`<span class="chip ${CHIP[k]}">${cnt[k]} ${LBLS[k][cnt[k]>1?1:0]}</span>`).join('');
    body+=`<div class="row"><div class="att-sum">${chips}${els.length-marked?`<span class="chip off">${pl(els.length-marked,'non marqué','non marqués')}</span>`:''}</div><span class="u-f1"></span><button class="btn sm" type="button" data-act="att-all"${els.length===marked?' disabled':''}>Marquer les autres présents</button></div>
    <p class="att-key" id="att-key"><span><b>P</b> présent</span><span><b>A</b> absent</span><span><b>R</b> retard</span><span><b>M</b> absence motivée</span></p>
    <ul class="att-list">${els.map(e=>`<li><span class="st-num sm" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span><span class="nm">${esc(e.nom)}${e.fonction?`<span class="role-chip">${esc(e.fonction)}</span>`:''}</span><span class="att-btns" role="group" aria-label="${esc('Présence '+deNom(e.nom))}">${['P','A','R','M'].map(v=>`<button type="button" class="ab ab-${v}" id="ab-${esc(e.id)}-${v}" data-act="att-set" data-el="${esc(e.id)}" data-v="${v}" aria-pressed="${st[e.id]===v}" aria-label="${LBL[v]}" title="${LBL[v]}"><span class="full">${LBL[v]}</span><span class="abbr">${v}</span></button>`).join('')}</span></li>`).join('')}</ul>`;
  }
  body+=`<label class="field"><span>Remarque pour ${W('cette séance','ce cours')}</span><textarea id="a-note" data-f="note" rows="2" placeholder="Ex. exercice à l’extérieur, matériel manquant…">${esc(d.draft.note)}</textarea></label>`;
  let foot;
  if(d.confirmClose) foot=`<p>Les présences modifiées ne sont pas enregistrées.</p><button class="btn primary" type="button" data-act="att-save-close"${dis()}>Enregistrer et fermer</button><button class="btn danger" type="button" data-act="att-discard">Fermer sans enregistrer</button><button class="btn ghost" type="button" data-act="att-keep">Continuer</button>`;
  else{
    let state='Pas encore enregistrées';
    if(d.dirty) state='Modifications non enregistrées';
    else if(d.savedAt){const t=new Date(d.savedAt);if(!isNaN(t))state=`Enregistrées le ${shortDate(t)} à ${fmtT(t.getHours()*60+t.getMinutes())}`;}
    foot=`<button class="btn primary" type="button" data-act="att-save"${S.busy||!d.dirty?' disabled':''}>Enregistrer les présences</button><span class="state${d.dirty?' dirty':''}">${state}</span>`;
  }
  return dTop('Présences',titleOf(c),sub)+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveAtt(closeAfter){
  const d=S.dr, s=findSess(d.date,d.key);if(!s||S.busy)return;
  /* seulement les élèves dont le statut a changé depuis l’ouverture, chacun à part (statuts.<élève>, update qui fusionne) :
     deux instructeurs qui prennent la même feuille ne s’écrasent pas ; null retire un statut */
  const b=d.base||{statuts:{},note:''}, ids=new Set(studentsOf(s.c.groupe).map(e=>e.id)), st={}, p=presDoc(d.key), cur=(p&&p.statuts)||{};
  for(const id of new Set([...Object.keys(b.statuts),...Object.keys(d.draft.statuts)])){
    const v=d.draft.statuts[id]||null;
    if(ids.has(id)&&v!==(b.statuts[id]||null)&&(v||cur[id])) st[id]=v;
  }
  const note=String(d.draft.note||'').trim(), patch={cours:s.c.id,creneau:s.sl.id,date:s.date,groupe:s.c.groupe||'',statuts:st,maj:new Date().toISOString()};
  if(note!==String(b.note||'').trim()) patch.note=note;
  S.busy=true;renderDrawer();
  const ok=await write(()=>upsert(col('presences').doc(d.key),patch,Object.assign({note},patch)),'Présences enregistrées');
  S.busy=false;
  /* la copie de chaque élève touché (ce qu’il voit dans son espace), y compris celui dont la présence vient d’être effacée */
  if(ok){d.dirty=false;d.confirmClose=false;eeCopiePres(d.key,st);if(closeAfter&&S.dr===d)S.dr=null;}
  render();
}

/* Fiche d’un cours (élève) */
function infoDrawer(){
  const d=S.dr, s=findSess(d.date,d.key);
  if(!s) return goneHTML();
  const c=s.c;
  const weekly=activeSlots(c).slice().sort((a,b)=>a.jour-b.jour||toMin(a.debut)-toMin(b.debut)).map(sl=>`<li><span class="d">${DAYS[sl.jour-1]?DAYS[sl.jour-1].slice(0,3)+'.':''}</span><span>${moment(toMin(sl.debut),toMin(sl.fin))}${(sl.salle||c.salle)?' · Local '+esc(sl.salle||c.salle):''}</span></li>`).join('');
  return dTop(W('Séance','Cours'),titleOf(c))+`<div class="dr-body">
    ${s.cancelled?'<div class="notice warn"><p>'+W('Cette séance est annulée.','Ce cours est annulé ce jour-là.')+'</p></div>':choreNote(s)}
    <dl class="facts"><div><dt>Quand</dt><dd>${esc(dayLabel(parse(s.date)))}, ${momentOf(s).toLowerCase()}</dd></div><div><dt>Local</dt><dd>${esc(s.salle)||'À confirmer'}</dd></div><div><dt>Enseignant</dt><dd>${esc(tchNames(s))}</dd></div><div><dt>Classe</dt><dd>${esc(gName(c.groupe))}</dd></div></dl>
    ${weekly?`<section class="dr-sec"><h3>Chaque semaine</h3><ul class="wlist">${weekly}</ul></section>`:''}</div>`;
}

/* Cours (administration) */
function nextColor(){const used=S.data.cours.map(c=>+c.couleur||0);for(let i=0;i<8;i++)if(!used.includes(i))return i;return S.data.cours.length%8;}
function openCourse(id,sess,preset){
  const c=id?byId(S.data.cours,id):null;
  const draft=c?{heures:c.heures!=null?String(c.heures):'',titre:c.titre||'',code:c.code||'',couleur:+c.couleur||0,groupe:c.groupe||'',enseignant:c.enseignant||'',salle:c.salle||'',du:c.du||'',au:c.au||'',creneaux:activeSlots(c).map(s=>({type:s.type||'activite',id:s.id,jour:String(s.jour),debut:s.debut||'',fin:s.fin||'',salle:s.salle||'',du:s.du||'',au:s.au||''}))}
    :{heures:'',titre:'',code:'',couleur:nextColor(),groupe:S.filtre.startsWith('g:')?S.filtre.slice(2):((groups()[0]||{}).id||''),enseignant:S.filtre.startsWith('e:')?S.filtre.slice(2):'',salle:'',du:'',au:'',creneaux:[(()=>{const [a,b]=(commonPeriod()||periodOptions()[0]||'08:15-09:30').split('-');return {id:slotId(),jour:'1',debut:a,fin:b,salle:'',type:'theorie'};})()]};
  if(preset) Object.assign(draft,preset);
  openDrawer({kind:'course',id:id||null,sess:sess||null,draft,err:'',warn:null,confirmDel:false});
}
function conflicts(f,selfId){
  const out=[];
  for(const sl of f.creneaux){
    const a=toMin(sl.debut),b=toMin(sl.fin);if(isNaN(a)||isNaN(b))continue;
    for(const c of S.data.cours){
      if(c.id===selfId)continue;
      const sameG=f.groupe&&c.groupe===f.groupe, sameT=f.enseignant&&c.enseignant===f.enseignant;
      if(!sameG&&!sameT)continue;
      for(const s2 of activeSlots(c)){
        if(+s2.jour!==+sl.jour)continue;
        const x=toMin(s2.debut),y=toMin(s2.fin);
        if(a<y&&x<b) out.push(`${DAYS[sl.jour-1]} ${momentIn(a,b)} : ${sameG?`${gName(f.groupe)} a déjà ${c.titre}`:`${tName(f.enseignant)} donne déjà ${c.titre} (${gName(c.groupe)})`}`);
      }
    }
  }
  return [...new Set(out)];
}
function courseDrawer(){
  const d=S.dr, f=d.draft;
  let sessBox='';
  if(d.sess){
    const s=findSess(d.sess.date,d.sess.key);
    if(s){
      const a=attInfo(s), kind=cardKind(tagsOf(s)).kind, cnt={P:0,A:0,R:0,M:0}, lab=sessLabel(s);
      for(const v of Object.values((a.doc&&a.doc.statuts)||{})) if(cnt[v]!=null) cnt[v]++;
      const status=s.cancelled?(s.movedX?`<span class="chip info">${esc(movedLabel(s))}</span>`:'<span class="chip bad">'+W('Séance annulée','Cours annulé')+'</span>'):profAbsent(s)?'<span class="chip bad">Enseignant absent</span>':'';
      const pres=s.cancelled?'<span class="muted">'+W('Aucune : la séance est annulée.','Aucune : le cours est annulé.')+'</span>':a.total?`<b>${a.marked} / ${a.total}</b> élèves marqués${a.marked?` <span class="muted">· ${['P','A','R','M'].filter(k=>cnt[k]).map(k=>pl(cnt[k],LBLS[k][0],LBLS[k][1])).join(' · ')}</span>`:a.past?' <span class="need-t">· à prendre</span>':''}`:'<span class="muted">Aucun élève dans la classe.</span>';
      sessBox=`<section class="sess-box"><div class="sb-head"><p class="per-lg">${esc(dayLabel(parse(s.date)))} · ${momentOf(s)}</p><div class="sb-chips">${kind?`<span class="chip ${sessTone(s)}">${esc(kind)}</span>`:''}${choreChip(s)}${status}</div></div>
        <dl class="facts sb-facts"><div><dt>Classe</dt><dd>${esc(gName(s.c.groupe))}</dd></div><div><dt>Local</dt><dd>${s.salle?esc(s.salle):'<span class="muted">—</span>'}</dd></div>${lab?`<div><dt>${tagsOf(s).includes('Examen')?'Examen':'Cours'}</dt><dd>${esc(lab.replace(/^Cours /,''))}</dd></div>`:''}<div class="wide"><dt>Présences</dt><dd>${pres}</dd></div></dl>
        ${s.cancelled?'':affBoxHTML(s)+ressBoxHTML(s)}
        <div class="row">${s.cancelled?'':`<button class="btn sm primary" type="button" data-act="goto-att">${a.state==='done'?'Voir les présences':'Prendre les présences'}</button><button class="btn sm" type="button" data-act="move-open">${icon('move')}Déplacer</button>`}${acad()?'':`<button class="btn sm" type="button" data-act="new-exam" data-cours="${esc(s.c.id)}" data-date="${esc(s.date)}">Planifier un examen</button>`}<button class="btn sm${s.cancelled?'':' danger'}" type="button" data-act="s-cancel"${dis()}>${s.cancelled?W('Rétablir cette séance','Rétablir ce cours'):W('Annuler cette séance','Annuler ce cours')}</button></div>${s.extra&&!s.cancelled?`<h3 class="sb-h3">${acad()?'Modifier cette séance':'Modifier ce cours'}</h3><div class="grid2"><label class="field"><span>Moment</span>${periodSelect('sb-per',s.sl.debut,s.sl.fin,'data-sb="per"'+(S.busy?' disabled':''))}</label>${acad()&&(xCours(modOf(s.c),s.extra).length||xExams(modOf(s.c),s.extra).length)?'':`<label class="field"><span>Type</span>${actSelect('sb-act',actOf(tagsOf(s)),'data-sb="act"'+(S.busy?' disabled':''))}</label>`}</div>`:''}${s.cancelled?'':`<label class="chore-check"><input type="checkbox" id="sb-menage" data-sb="menage"${choreOf(s)?' checked':''}${S.busy?' disabled':''}>${icon('broom')}Corvée de ménage pour ${esc(gName(s.grp))}, toute la journée du ${esc(dayLabel(parse(s.date)).toLowerCase())}</label>`}</section>`;
      if(acad()){
        const mk=modOf(s.c), foot=d.confirmDel
          ?`<p>Supprimer ${mk?'cette séance':'cette activité'} du ${esc(dayLabel(parse(s.date)).toLowerCase())} ? Les présences déjà prises restent enregistrées.</p><button class="btn danger" type="button" data-act="sx-del-yes"${dis()}>Supprimer</button><button class="btn ghost" type="button" data-act="c-del-no">Annuler</button>`
          :`${mk?`<button class="btn" type="button" id="c-open-mod" data-act="module" data-id="${esc(mk.code)}" data-g="${esc(s.c.groupe)}">Ouvrir le module ${esc(s.c.code)}</button>`:`<button class="btn" type="button" data-act="edit-course" data-id="${esc(s.c.id)}">Réglages de l’activité</button>`}${s.extra?`<button class="btn ghost" type="button" data-act="c-del">${mk?'Supprimer cette séance':'Supprimer cette journée'}</button>`:''}`;
        return dTop(mk?'Séance':'Activité',titleOf(s.c),esc(gName(s.c.groupe)))+`<div class="dr-body">${sessBox}</div><div class="dr-foot">${foot}</div>`;
      }
      sessBox+='<h3 class="dr-h3">Le cours, toutes les semaines</h3>';
    }
  }
  const gOpts='<option value="">Choisir une classe</option>'+groups().map(g=>`<option value="${esc(g.id)}"${f.groupe===g.id?' selected':''}>${esc(g.nom)}</option>`).join('');
  const tOpts='<option value="">À assigner</option>'+teachers().map(t=>`<option value="${esc(t.id)}"${f.enseignant===t.id?' selected':''}>${esc(t.nom)}</option>`).join('');
  const colors=[0,1,2,3,4,5,6,7].map(i=>`<label class="sw k${i}"><input type="radio" name="c-color" value="${i}"${+f.couleur===i?' checked':''}><span class="sw-dot"></span><span class="vh">Couleur ${i+1}</span></label>`).join('');
  const rows=f.creneaux.map((s,i)=>`<div class="slot">
    <label class="field"><span>Jour</span><select id="c-j-${i}" data-f="jour" data-i="${i}">${DAYS.map((n,k)=>`<option value="${k+1}"${+s.jour===k+1?' selected':''}>${n}</option>`).join('')}</select></label>
    <label class="field"><span>Période</span>${periodSelect('c-p-'+i,s.debut,s.fin,`data-slotp="${i}"`,s.custom)}</label>
    <label class="field"><span>Activité</span>${actSelect('c-a-'+i,s.type||'activite',`data-f="type" data-i="${i}"`)}</label>
    <label class="field"><span>Local</span><input id="c-s-${i}" data-f="salle" data-i="${i}" value="${esc(s.salle)}" placeholder="${esc(f.salle||'Habituel')}" autocomplete="off"></label>
    <button type="button" class="icon-btn" data-act="c-del-slot" data-i="${i}" aria-label="Retirer cette période"${f.creneaux.length<2?' disabled':''}>×</button>${s.custom||periodOf(s.debut,s.fin)==='autre'?`<div class="slot-times"><label class="field"><span>Début</span><input type="time" id="c-d-${i}" data-f="debut" data-i="${i}" value="${esc(s.debut)}" step="300"></label><label class="field"><span>Fin</span><input type="time" id="c-f-${i}" data-f="fin" data-i="${i}" value="${esc(s.fin)}" step="300"></label></div>`:''}${s.du&&s.du>todayISO()?`<p class="help u-span-up">À partir du ${esc(longDate(parse(s.du)))}</p>`:''}</div>`).join('');
  const prevC=d.id?byId(S.data.cours,d.id):null, t0=iso(addDays(new Date(),-14));
  const extras=prevC?(prevC.extras||[]).filter(x=>x.de&&x.date>=t0).sort((a,b)=>a.date.localeCompare(b.date)):[];
  const dated=prevC?datedOf(prevC).slice().sort((a,b)=>a.date.localeCompare(b.date)||a.debut.localeCompare(b.debut)):[], tday=todayISO(), upc=dated.filter(x=>x.date>=tday);
  const plannedH=Math.round(dated.reduce((n,x)=>n+((prevC.annulees||[]).includes(`${x.date}@${x.id}`)?0:sessMinutes(x)),0)/60);
  const datedHTML=dated.length?`<section class="dr-sec"><h3>${acad()?'Les séances':'Cours datés de l’horaire annuel'}</h3><p class="help">${pl(dated.length,W('séance','cours'),W('séances','cours'))} · ${plannedH} h planifiées${heuresOf(prevC)?` sur ${heuresOf(prevC)} h prévues`:''} · ${upc.length} à venir.</p>${upc.length?`<ul class="plist">${upc.slice(0,6).map(x=>`<li><span><b>${esc(dayLabel(parse(x.date)))}</b> <span class="muted">${moment(toMin(x.debut),toMin(x.fin)).toLowerCase()}${x.label&&x.label.toLowerCase()!==String(prevC.titre).toLowerCase()?' · '+esc(x.label):''}</span></span><span class="cc-tags">${(x.tags||[]).map(t=>`<span class="chip ${TAGCHIP[t]||'off'}">${esc(t==='Ménage ?'?'Ménage à confirmer':t)}</span>`).join('')}</span></li>`).join('')}</ul>${upc.length>6?`<p class="help">Et ${upc.length-6} autres ${W('séances','cours')}.</p>`:''}`:''}</section>`:'';
  const extrasHTML=extras.length?`<section class="dr-sec"><h3>Changements ponctuels</h3><ul class="plist">${extras.map(x=>{const od=x.de?parse(x.de.split('@')[0]):null;return `<li><span><b>${esc(dayLabel(parse(x.date)))}, ${moment(toMin(x.debut),toMin(x.fin)).toLowerCase()}</b>${od?` <span class="muted">au lieu du ${esc(dayLabel(od).toLowerCase())}</span>`:''}</span><button type="button" class="btn sm ghost" data-act="x-extra" data-id="${esc(x.id)}"${dis()}>Remettre comme avant</button></li>`;}).join('')}</ul></section>`:'';
  const ks=comps(), kSel=ks.find(k=>k.nom===f.titre), custom=!!ks.length&&(d.customName||(!!f.titre&&!kSel));
  const nameField=!ks.length
    ?`<label class="field"><span>Nom du cours</span><input id="c-titre" data-f="titre" value="${esc(f.titre)}" maxlength="80" placeholder="Ex. Autopompe" autocomplete="off"></label>`
    :`<label class="field"><span>Nom du cours</span><select id="c-nom-sel"><option value=""${!kSel&&!custom?' selected':''}>Choisir un nom…</option>${ks.map(k=>`<option value="${esc(k.code)}"${kSel===k&&!custom?' selected':''}>${esc(k.code)} · ${esc(k.nom)}</option>`).join('')}<option value="__autre"${custom?' selected':''}>Autre nom…</option></select></label>`;
  const customField=custom?`<label class="field"><span>Autre nom</span><input id="c-titre" data-f="titre" value="${esc(f.titre)}" maxlength="80" placeholder="Ex. Accueil" autocomplete="off"></label>`:'';
  if(acad()&&d.id&&!d.sess){
    const pc=prevC||{}, mk=modOf(pc), gl=gName(f.groupe);
    const bodyA=`<form id="c-form" data-form="course" novalidate>
      ${mk?'':`<label class="field"><span>Nom de l’activité</span><input id="c-titre" data-f="titre" value="${esc(f.titre)}" maxlength="80" autocomplete="off"></label>`}
      <div class="grid2"><label class="field"><span>Classe</span><select id="c-groupe" data-f="groupe" disabled>${gOpts}</select></label>${mk?`<label class="field"><span>Chargé de cours</span><input id="c-ens-ro" value="${esc(f.enseignant&&byId(S.data.enseignants,f.enseignant)?tName(f.enseignant):'À choisir dans le module')}" disabled></label>`:`<label class="field"><span>Responsable</span><select id="c-ens" data-f="enseignant">${tOpts}</select></label>`}</div>
      <div class="grid2"><label class="field"><span>Local habituel</span><input id="c-salle" data-f="salle" value="${esc(f.salle)}" maxlength="40" placeholder="Ex. Salle 2" autocomplete="off"></label>
      <fieldset class="u-pt4"><legend>Couleur</legend><div class="swatches">${colors}</div></fieldset></div>
      ${f.creneaux.length?`<fieldset><legend>Périodes chaque semaine</legend>${rows}</fieldset>`:''}
      <p class="help">${mk?'Le chargé de cours donne les séances du module à toutes les classes. Il se choisit dans le menu Modules, comme le nom et les heures.':'Une activité n’appartient à aucun module : aucun enseignant n’est requis par défaut.'}</p>
      ${d.warn?`<div class="notice warn"><p><b>Conflits d’horaire.</b> Vérifiez avant d’enregistrer.</p><ul>${d.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>`:''}
      ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>${datedHTML}${extrasHTML}`;
    const footA=d.confirmDel
      ?`<p>Retirer « ${esc(f.titre)} » de ${esc(gl)} ? Toutes ses séances disparaissent de l’horaire. Les présences déjà prises restent enregistrées.</p><button class="btn danger" type="button" data-act="c-del-yes"${dis()}>Retirer</button><button class="btn ghost" type="button" data-act="c-del-no">Annuler</button>`
      :`<button class="btn primary" type="submit" form="c-form"${dis()}>${d.warn?'Enregistrer quand même':'Enregistrer'}</button><button class="btn ghost" type="button" data-act="c-del">${mk?'Retirer le module de la classe':'Supprimer l’activité'}</button>`;
    return dTop(mk?'Module de la classe':'Activité',titleOf(Object.assign({},f,{titre:f.titre||'Sans nom'})),esc(gl))+`<div class="dr-body">${bodyA}</div><div class="dr-foot">${footA}</div>`;
  }
  const body=`${sessBox}<form id="c-form" data-form="course" novalidate>
    <div class="grid-code">${nameField}<label class="field"><span>Code</span><input id="c-code" data-f="code" value="${esc(f.code)}" maxlength="5" placeholder="Ex. M7" autocomplete="off"></label></div>${customField}
    <div class="grid2"><label class="field"><span>Classe</span><select id="c-groupe" data-f="groupe">${gOpts}</select></label><label class="field"><span>Enseignant</span><select id="c-ens" data-f="enseignant">${tOpts}</select></label></div>
    <label class="field u-mw220"><span>Heures prévues au programme</span><input type="number" id="c-heures" data-f="heures" value="${esc(f.heures)}" min="0" step="1" inputmode="numeric"></label>
    <div class="grid2"><label class="field"><span>Local habituel</span><input id="c-salle" data-f="salle" value="${esc(f.salle)}" maxlength="40" placeholder="Ex. Salle 2" autocomplete="off"></label>
    <fieldset class="u-pt4"><legend>Couleur</legend><div class="swatches">${colors}</div></fieldset></div>
    <fieldset><legend>Périodes chaque semaine</legend>${!f.creneaux.length&&dated.length?'<p class="help">Ce cours suit les dates de l’horaire annuel. Ajoutez une période seulement s’il revient aussi chaque semaine.</p>':''}${rows}<div><button class="btn sm" type="button" data-act="c-add-slot">${icon('plus')}Ajouter une période</button></div></fieldset>
    <div class="grid2"><label class="field"><span>Premier cours</span><input type="date" id="c-du" data-f="du" value="${esc(f.du)}"></label><label class="field"><span>Dernier cours</span><input type="date" id="c-au" data-f="au" value="${esc(f.au)}"></label></div>
    <p class="help">Laissez les dates vides pour suivre toute l’année scolaire. Les congés du calendrier scolaire sont retirés automatiquement.</p>
    ${d.warn?`<div class="notice warn"><p><b>Conflits d’horaire.</b> Vérifiez avant d’enregistrer.</p><ul>${d.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>`:''}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}
  </form>${datedHTML}${extrasHTML}`;
  const foot=d.confirmDel
    ?`<p>Supprimer « ${esc(f.titre||'ce cours')} » de l’horaire ? Les présences déjà prises restent enregistrées.</p><button class="btn danger" type="button" data-act="c-del-yes"${dis()}>Supprimer</button><button class="btn ghost" type="button" data-act="c-del-no">Annuler</button>`
    :`<button class="btn primary" type="submit" form="c-form"${dis()}>${d.warn?'Enregistrer quand même':d.id?'Enregistrer':'Ajouter le cours'}</button>${d.id?'<button class="btn ghost" type="button" data-act="c-del">Supprimer le cours</button>':''}`;
  return dTop(d.id?'Modifier le cours':'Planifier un cours',d.id?titleOf(Object.assign({},f,{titre:f.titre||'Sans nom'})):'Nouveau cours')+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveCourse(force){
  const d=S.dr, f=d.draft;if(S.busy)return;
  const err=m=>{d.err=m;renderDrawer();};
  if(!f.titre.trim()) return err('Choisissez ou écrivez le nom du cours.');
  if(!f.groupe) return err('Choisissez la classe qui suit ce cours.');
  if(!f.creneaux.length&&!datedOf(d.id?byId(S.data.cours,d.id):null).length) return err('Ajoutez au moins une période.');
  for(const s of f.creneaux){
    const a=toMin(s.debut),b=toMin(s.fin);
    if(isNaN(a)||isNaN(b)) return err('Chaque période doit avoir une heure de début et une heure de fin.');
    if(b<=a) return err(`La période du ${DAYS[s.jour-1].toLowerCase()} se termine avant de commencer.`);
  }
  if(f.du&&f.au&&f.au<f.du) return err('La date du dernier cours précède celle du premier.');
  if(!force){const w=conflicts(f,d.id);if(w.length){d.warn=w;d.err='';renderDrawer();return;}}
  const prev=d.id?byId(S.data.cours,d.id):null;
  const ended=prev?(prev.creneaux||[]).filter(s=>s.au&&s.au<todayISO()):[];
  const doc={titre:f.titre.trim(),code:f.code.trim().toUpperCase(),couleur:+f.couleur||0,groupe:f.groupe,enseignant:f.enseignant,salle:f.salle.trim(),du:f.du,au:f.au,heures:f.heures===''||f.heures==null?null:Math.max(0,Math.round(+f.heures))||null,
    creneaux:f.creneaux.map(s=>{const o={id:s.id,jour:+s.jour,debut:s.debut,fin:s.fin,salle:String(s.salle||'').trim(),type:s.type||'activite'};if(s.du)o.du=s.du;if(s.au)o.au=s.au;return o;}).concat(ended),
    annulees:prev&&prev.annulees?[...prev.annulees]:[],extras:prev&&prev.extras?JSON.parse(JSON.stringify(prev.extras)):[]};
  const id=d.id||genId('c');
  /* un nouveau responsable vaut à partir de maintenant : les séances déjà données restent au précédent (ensHistAdd, 12-affectations) */
  if(prev&&!modOf(prev)&&(prev.enseignant||'')!==(f.enseignant||'')){const h=ensHistAdd(prev.ensHist,prev.enseignant||'',f.enseignant||'',s=>s.c.id===id);if(h)doc.ensHist=h;else if(prev.ensHist)doc.ensHist=null;}
  S.busy=true;d.err='';renderDrawer();
  const ok=await write(()=>putCours(id,doc),d.id?W('Enregistré','Cours enregistré'):'Cours ajouté');
  S.busy=false;
  if(ok&&S.dr===d) S.dr=null;
  render();
}

/* Déplacer ou échanger des cours */
/* La période la plus utilisée dans l’horaire : proposée par défaut pour un nouveau cours */
function commonPeriod(){
  const n=new Map();
  for(const c of S.data.cours) for(const x of activeSlots(c).concat(datedOf(c))){if(x.debut&&x.fin){const k=x.debut+'-'+x.fin;n.set(k,(n.get(k)||0)+1);}}
  let best='',m=0;for(const [k,v] of n) if(v>m){best=k;m=v;}
  return best;
}
function periodOptions(extra){
  const m=new Map();
  for(const c of S.data.cours) for(const s of activeSlots(c).concat(datedOf(c))){const k=s.debut+'-'+s.fin;if(s.debut&&s.fin&&!m.has(k))m.set(k,toMin(s.debut));}
  if(extra&&!m.has(extra)) m.set(extra,toMin(extra.split('-')[0]));
  return [...m].sort((a,b)=>a[1]-b[1]).map(([k])=>k);
}
function openMove(key,date,toDate,swapKey){
  const s=findSess(date,key);if(!s)return;
  const t=swapKey?findSess(toDate,swapKey):null;
  openDrawer({kind:'move',key,date,toDate:toDate||date,time:`${s.sl.debut}-${s.sl.fin}`,scope:'once',swapKey:t?swapKey:null,err:''});
}
function moveWarnings(s,t,toDate,a,b){
  const w=[];
  if(t){
    for(const [x,y] of [[s,t],[t,s]]){
      for(const o of sessionsOn(y.date)) if(o.key!==s.key&&o.key!==t.key&&!o.cancelled&&o.start<y.end&&y.start<o.end) for(const tt of (x.tch||[]).filter(q=>q&&o.tch.includes(q)))
        w.push(`${tName(tt)} donne déjà ${o.c.titre} (${gName(o.grp)}) le ${WD[parse(y.date).getDay()].toLowerCase()} ${momentIn(o.start,o.end)}.`);
    }
    return w;
  }
  for(const o of sessionsOn(toDate)){
    if(o.key===s.key||o.cancelled||!(o.start<b&&a<o.end)) continue;
    if(o.grp===s.grp) w.push(`${gName(s.grp)} a déjà ${o.c.titre} ${momentIn(o.start,o.end)}. Glissez plutôt sur ${W('cette séance','ce cours')} pour les échanger.`);
    else for(const tt of (s.tch||[]).filter(q=>q&&o.tch.includes(q))) w.push(`${tName(tt)} donne déjà ${o.c.titre} (${gName(o.grp)}) ${momentIn(o.start,o.end)}.`);
  }
  for(const e of S.data.examens) if(!e.seance&&e.date===toDate&&e.groupe===s.grp&&toMin(e.debut)<b&&a<toMin(e.fin)) w.push(`${gName(s.grp)} a un examen (${e.titre||'examen'}) ${momentIn(toMin(e.debut),toMin(e.fin))}.`);
  return w;
}
function moveDrawer(){
  const d=S.dr, s=findSess(d.date,d.key);
  if(!s) return goneHTML();
  const t=d.swapKey?findSess(d.toDate,d.swapKey):null;
  if(d.swapKey&&!t) return goneHTML();
  const [deb,fin]=d.time.split('-'), a=toMin(deb), b=toMin(fin), src=parse(s.date), to=parse(d.toDate);
  const regular=!s.extra&&(!t||!t.extra), wdS=WD[src.getDay()].toLowerCase(), wdT=WD[to.getDay()].toLowerCase();
  const warn=moveWarnings(s,t,d.toDate,a,b), off=offDay(d.toDate);
  let body, title, eyebrow;
  if(t){
    eyebrow=W('Échanger deux séances','Échanger deux cours');title=`${esc(s.c.titre)} ⇄ ${esc(t.c.titre)}`;
    body=`<div class="mv-route"><div class="mv-box"><small>${esc(s.c.titre)} passe au</small><b>${esc(dayLabel(parse(t.date)))}</b><span>${momentOf(t)}</span></div><span class="mv-arrow" aria-hidden="true">⇄</span><div class="mv-box"><small>${esc(t.c.titre)} passe au</small><b>${esc(dayLabel(src))}</b><span>${momentOf(s)}</span></div></div>`;
  }else{
    eyebrow=W('Déplacer une séance','Déplacer un cours');title=esc(s.c.titre);
    const mon=monday(src);
    const dayOpts=[0,1,2,3,4].map(i=>{const x=addDays(mon,i),ds=iso(x),o=offDay(ds);return `<option value="${ds}"${ds===d.toDate?' selected':''}${o?' disabled':''}>${esc(dayLabel(x))}${o?' ('+esc(o)+')':''}</option>`;}).join('');
    const timeOpts=periodOptions(d.time).map(k=>{const [x,y]=k.split('-'),p=PERIODES.find(z=>z.debut===x&&z.fin===y);return `<option value="${k}"${k===d.time?' selected':''}>${p?p.label:moment(toMin(x),toMin(y))+' ('+fmtT(x)+' – '+fmtT(y)+')'}</option>`;}).join('');
    body=`<div class="mv-route"><div class="mv-box"><small>De</small><b>${esc(dayLabel(src))}</b><span>${momentOf(s)}</span></div><span class="mv-arrow" aria-hidden="true">→</span><div class="mv-box"><small>Vers</small><b>${esc(dayLabel(to))}</b><span>${moment(a,b)}</span></div></div>
      <div class="grid2"><label class="field"><span>Jour</span><select id="mv-day" data-mv="toDate">${dayOpts}</select></label><label class="field"><span>Période</span><select id="mv-time" data-mv="time">${timeOpts}</select></label></div>`;
  }
  const once=t?`Seulement cette semaine`:`Seulement le ${dn(src)} ${fMonth.format(src)}`;
  const onceSub=t?W('Les deux séances changent de place.','Les deux cours changent de place cette semaine. Les autres semaines ne changent pas.'):acad()?`La séance du ${wdS} ${dn(src)} est donnée le ${wdT} ${dn(to)}.`:`Le cours du ${wdS} ${dn(src)} est donné le ${wdT} ${dn(to)}. Les autres semaines ne changent pas.`;
  const weeklySub=t?'Les deux périodes sont échangées pour cette semaine et les suivantes. Les semaines passées ne changent pas.':`Le cours du ${wdS} devient un cours du ${wdT} ${momentIn(a,b)}, dès cette semaine. Les semaines passées ne changent pas.`;
  body+=`<div class="choice" role="radiogroup" aria-label="Portée du changement">
    <label class="opt"><input type="radio" name="mv-scope" value="once"${d.scope==='once'?' checked':''}><div><b>${once}</b><span>${onceSub}</span></div></label>
    ${regular?`<label class="opt"><input type="radio" name="mv-scope" value="weekly"${d.scope==='weekly'?' checked':''}><div><b>Chaque semaine, à partir de celle-ci</b><span>${weeklySub}</span></div></label>`:''}</div>`;
  if(presDoc(s.key)||(t&&presDoc(t.key))) body+='<p class="help">Les présences déjà prises restent enregistrées à l’ancien horaire.</p>';
  if(off) body+=`<p class="form-err">Le ${wdT} ${dn(to)} est un congé (${esc(off)}).</p>`;
  else if(warn.length) body+=`<div class="notice warn"><p><b>À vérifier</b></p><ul>${warn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if(d.err) body+=`<p class="form-err" role="alert">${esc(d.err)}</p>`;
  const sub=esc(`${gName(s.grp)} · ${shortName(tName(s.c.enseignant))}`);
  const foot=`<button class="btn primary" type="button" data-act="mv-apply"${S.busy||off?' disabled':''}>${t?'Échanger':'Déplacer'}${warn.length?' quand même':''}</button><button class="btn ghost" type="button" data-act="close">Annuler</button>`;
  return dTop(eyebrow,title,sub)+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
const courseDoc=c=>{const o=JSON.parse(JSON.stringify(c));delete o.id;delete o.ens0;delete o.seances;o.annulees=o.annulees||[];o.extras=o.extras||[];o.creneaux=o.creneaux||[];return o;};
/* ---------- Séances : chaque séance d’une classe s’enregistre à part, dans cours/<id>.seances = { idSéance: {…} }.
   Deux personnes peuvent ainsi modifier deux séances du même module sans s’écraser.
   L’ancien tableau « extras » reste lu ; en mémoire, c.extras est toujours la liste des séances du cours. ---------- */
let RAWC=[];
function normCours(raw){
  const ch=new Map(comps().filter(k=>k.charge).map(k=>[+k.code,k.charge]));
  return raw.map(r=>{
    const c=Object.assign({},r), m=new Map();
    for(const x of r.extras||[]) if(x&&x.id) m.set(x.id,x);
    for(const [id,v] of Object.entries(r.seances||{})){
      if(!v){m.delete(id);continue;}
      const o=Object.assign({},m.get(id),v,{id});
      for(const k of Object.keys(o)) if(o[k]===null) delete o[k];
      m.set(id,o);
    }
    c.extras=[...m.values()].sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.debut).localeCompare(String(b.debut)));
    delete c.seances;
    /* Le chargé de cours du module donne ses séances à toutes les classes. c.enseignant est le chargé ACTUEL (affichage,
       droits, séances à venir) ; une séance revient au chargé en vigueur à sa date (ensAt dans 12-affectations, d’après
       chargeHist) : changer le chargé ne réattribue pas les séances déjà données. ens0 : l’enseignant inscrit sur le cours. */
    const t=ch.get(modKey(r));
    if(t){c.ens0=r.enseignant||'';c.enseignant=t;}
    return c;
  });
}
/* Écrit seulement ce qui a changé dans cours/<id> : une séance ajoutée, modifiée ou retirée part seule */
const xBody=(x,old)=>{const o=Object.assign({},x);delete o.id;if(old)for(const k of Object.keys(old))if(k!=='id'&&!(k in o))o[k]=null;return o;};
function putCours(id,doc){
  const c0=byId(S.data.cours,id), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!c0){const o=Object.assign({},doc);delete o.id;delete o.ens0;o.seances={};for(const x of doc.extras||[])o.seances[x.id]=xBody(x);delete o.extras;return col('cours').doc(id).set(o);}
  const p={}, a=new Map((c0.extras||[]).map(x=>[x.id,x])), b=new Map((doc.extras||[]).map(x=>[x.id,x])), sx={};
  for(const k of Object.keys(doc)) if(k!=='extras'&&k!=='seances'&&k!=='id'&&k!=='ens0'&&!same(doc[k],c0[k])) p[k]=doc[k];
  for(const [xid,x] of b) if(!a.has(xid)||!same(a.get(xid),x)) sx[xid]=xBody(x,a.get(xid));
  for(const xid of a.keys()) if(!b.has(xid)) sx[xid]=null;
  if(Object.keys(sx).length) p.seances=sx;
  /* une séance annulée (ou déplacée) et une période de la semaine s’écrivent aussi chacune à part (voir coursIn) */
  if(p.annulees){const A=new Set(c0.annulees||[]), B=new Set(doc.annulees||[]), m={};
    for(const t of B) if(!A.has(t)) m[t]=true;
    for(const t of A) if(!B.has(t)) m[t]=null;
    if(Object.keys(m).length) p.annulations=m; else delete p.annulees;}
  if(p.creneaux){const A=new Map((c0.creneaux||[]).map(s=>[s.id,s])), B=new Map((doc.creneaux||[]).map(s=>[s.id,s])), m={};
    for(const [k,s] of B) if(!A.has(k)||!same(A.get(k),s)) m[k]=xBody(s,A.get(k));
    for(const k of A.keys()) if(!B.has(k)) m[k]=null;
    if(Object.keys(m).length) p.hebdo=m; else delete p.creneaux;}
  return Object.keys(p).length?col('cours').doc(id).update(p):Promise.resolve();
}
/* Les séances annulées (cours/<id>.annulees), les périodes de la semaine (cours/<id>.creneaux) et les jours de corvée
   d’une classe (groupes/<id>.menage) étaient des tableaux réécrits en entier : deux personnes s’écrasaient. Chaque élément
   s’écrit maintenant seul dans une carte : annulations { "date@période": true | null }, hebdo { idPériode: {…} | null },
   corvees { date: true | null } (null : retiré). La carte l’emporte sur le tableau, encore lu pour les données existantes ;
   le tableau est encore écrit, en copie, pour les pages ouvertes avec une version précédente du site.
   En mémoire, rien ne change : c.annulees, c.creneaux et g.menage restent des tableaux. */
const mapOver=(arr,map)=>{const s=new Set(Array.isArray(arr)?arr:[]);for(const [k,v] of Object.entries(map||{})){if(v)s.add(k);else s.delete(k);}return [...s];};
function coursIn(r){
  if(!r||(!r.annulations&&!r.hebdo)) return r;
  const c=Object.assign({},r);
  if(r.annulations) c.annulees=mapOver(r.annulees,r.annulations);
  if(r.hebdo){
    const m=new Map((Array.isArray(r.creneaux)?r.creneaux:[]).filter(s=>s&&s.id).map(s=>[s.id,s]));
    for(const [k,v] of Object.entries(r.hebdo)){
      if(!v||typeof v!=='object'){m.delete(k);continue;}
      const o=Object.assign({},m.get(k),v,{id:k});for(const f of Object.keys(o)) if(o[f]===null) delete o[f];
      m.set(k,o);
    }
    c.creneaux=[...m.values()];
  }
  delete c.annulations;delete c.hebdo;
  return c;
}
function groupeIn(g){
  if(!g||!g.corvees) return g;
  const o=Object.assign({},g,{menage:mapOver(g.menage,g.corvees).sort()});delete o.corvees;
  return o;
}
function moveSlotWeekly(cr,sid,jour,debut,fin,eff){
  const i=cr.findIndex(s=>s.id===sid);if(i<0)return cr;
  const s=cr[i];
  if(s.du&&s.du>=eff){cr[i]=Object.assign({},s,{jour,debut,fin});return cr;}
  const end=iso(addDays(parse(eff),-1));
  cr[i]=Object.assign({},s,{au:end});
  const n={id:slotId(),jour,debut,fin,salle:s.salle||'',du:eff};if(s.au)n.au=s.au;
  cr.push(n);
  return cr;
}
function moveOnce(doc,s,date,debut,fin){
  if(s.extra){
    const x=doc.extras.find(e=>e.id===s.extra.id);if(!x)return;
    if(x.de){const [od,osid]=x.de.split('@'),orig=doc.creneaux.find(e=>e.id===osid);
      if(orig&&od===date&&orig.debut===debut&&orig.fin===fin){doc.extras=doc.extras.filter(e=>e.id!==x.id);doc.annulees=doc.annulees.filter(t=>t!==x.de);return;}}
    Object.assign(x,{date,debut,fin});return;
  }
  const tag=`${s.date}@${s.sl.id}`;
  if(!doc.annulees.includes(tag)) doc.annulees.push(tag);
  doc.extras.push({id:'x'+Math.random().toString(36).slice(2,8),date,debut,fin,salle:s.sl.salle||'',de:tag});
}
async function applyMove(){
  const d=S.dr;if(!d||S.busy)return;
  const s=findSess(d.date,d.key), t=d.swapKey?findSess(d.toDate,d.swapKey):null;
  if(!s||(d.swapKey&&!t))return;
  const [deb,fin]=d.time.split('-');
  if(!t&&d.toDate===s.date&&deb===s.sl.debut&&fin===s.sl.fin){d.err='Choisissez un autre jour ou une autre heure.';renderDrawer();return;}
  const docs=new Map(), get=c=>{if(!docs.has(c.id))docs.set(c.id,courseDoc(c));return docs.get(c.id);};
  const prev=new Map();
  for(const c of [s.c,t&&t.c].filter(Boolean)) prev.set(c.id,courseDoc(c));
  const weekly=d.scope==='weekly'&&!s.extra&&(!t||!t.extra);
  const jourOf=ds=>(parse(ds).getDay()+6)%7+1, eff=iso(monday(parse(s.date)));
  if(t){
    if(weekly){
      const ds=get(s.c);ds.creneaux=moveSlotWeekly(ds.creneaux,s.sl.id,jourOf(t.date),t.sl.debut,t.sl.fin,eff);
      const dt=get(t.c);dt.creneaux=moveSlotWeekly(dt.creneaux,t.sl.id,jourOf(s.date),s.sl.debut,s.sl.fin,eff);
    }else{
      moveOnce(get(s.c),s,t.date,t.sl.debut,t.sl.fin);
      moveOnce(get(t.c),t,s.date,s.sl.debut,s.sl.fin);
    }
  }else if(weekly){const dc=get(s.c);dc.creneaux=moveSlotWeekly(dc.creneaux,s.sl.id,jourOf(d.toDate),deb,fin,eff);}
  else moveOnce(get(s.c),s,d.toDate,deb,fin);
  S.busy=true;renderDrawer();
  const ok=await write(async()=>{for(const [id,doc] of docs) await putCours(id,doc);});
  S.busy=false;
  if(ok){
    if(S.dr===d) S.dr=null;
    const what=t?`${sObj(s)} ⇄ ${sObj(t)}`:`${sObj(s)} → ${dayLabel(parse(d.toDate)).toLowerCase()}, ${momentIn(toMin(deb),toMin(fin)).replace(/^en /,'')}`;
    logEv('horaire',t?W('a échangé deux séances','a échangé deux cours'):W('a déplacé la séance','a déplacé le cours'),what);
    toast(t?W('Séances échangées','Cours échangés'):W('Séance déplacée','Cours déplacé'),null,{label:'Annuler',fn:async()=>{if(await write(async()=>{for(const [id,doc] of prev) await putCours(id,doc);},'Changement annulé'))logEv('horaire','a annulé son changement',what);}});
  }
  render();
}

/* Examens */
function openExam(id,preset){
  const e=id?byId(S.data.examens,id):null;
  const draft=e?{resultats:Object.assign({},examResOf(examItem(e))),pct:Object.assign({},examPctOf(examItem(e))),cours:e.cours||'',groupe:e.groupe||'',titre:e.titre||'',date:e.date||'',debut:e.debut||'',fin:e.fin||'',salle:e.salle||'',surveillant:e.surveillant||'',notes:e.notes||''}
    :{resultats:{},pct:{},cours:'',groupe:S.role==='student'?S.group:'',titre:'Examen',date:'',debut:'08:00',fin:'11:00',salle:'',surveillant:S.role==='teacher'?S.teacher:'',notes:''};
  if(preset){Object.assign(draft,preset);if(preset.cours)fillExamFromCourse(draft,true);}
  /* base : les résultats affichés à l’ouverture ; seuls ceux qu’on change ensuite s’enregistrent (writeResults) */
  openDrawer({kind:'exam',id:id||null,draft,base:{resultats:Object.assign({},draft.resultats),pct:Object.assign({},draft.pct)},err:'',warn:null,confirmDel:false});
}
function fillExamFromCourse(f,all){
  const c=byId(S.data.cours,f.cours);if(!c)return;
  if(all){f.groupe=c.groupe||f.groupe;f.salle=c.salle||f.salle;f.surveillant=c.enseignant||f.surveillant;}
  if(f.date){const j=(parse(f.date).getDay()+6)%7+1, sl=activeSlots(c).find(s=>+s.jour===j);if(sl){f.debut=sl.debut;f.fin=sl.fin;if(sl.salle)f.salle=sl.salle;}}
}
function examDrawer(){
  const d=S.dr, f=d.draft, e=d.id?byId(S.data.examens,d.id):null;
  if(d.sess){
    const x=allExamItems().find(k=>k.key===d.sess);if(!x) return goneHTML('Examen');
    const can=canEditItem(x);
    const body=`<form id="x-form" data-form="exam" novalidate><dl class="facts"><div><dt>Quand</dt><dd>${esc(dayLabel(parse(x.date)))}, ${esc(momentOf(x).toLowerCase())}</dd></div><div><dt>Classe</dt><dd>${esc(gName(x.grp))}</dd></div><div><dt>Enseignant</dt><dd>${x.c&&x.c.enseignant?esc(tName(x.c.enseignant)):'—'}</dd></div></dl>${examResultsHTML(f,can)||'<p class="help">Aucun élève dans cette classe.</p>'}${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>`;
    const foot=can&&d.confirmClose?closeAsk('Les résultats entrés ne sont pas enregistrés.'):can?`<button class="btn primary" type="submit" form="x-form"${dis()}>Enregistrer les résultats</button><button class="btn ghost" type="button" data-act="sess-at" data-key="${esc(x.key)}" data-date="${x.date}">Voir ${W('la séance','le cours')}</button>`:'';
    return dTop('Résultats de l’examen',xTitle(x),esc(x.e.titre&&x.e.titre!=='Examen'?x.e.titre:''))+`<div class="dr-body">${body}</div>${foot?`<div class="dr-foot">${foot}</div>`:''}`;
  }
  if(d.id&&!e) return goneHTML('Examen');
  if(!canEditExam(e)){
    const x=examItem(e);
    return dTop('Examen',x.c?titleOf(x.c):esc(e.titre||'Examen'),esc(e.titre||''))+`<div class="dr-body"><dl class="facts"><div><dt>Quand</dt><dd>${esc(dayLabel(parse(e.date)))}, ${momentOf(x).toLowerCase()}</dd></div><div><dt>Local</dt><dd>${esc(x.salle)||'À confirmer'}</dd></div><div><dt>Classe</dt><dd>${esc(gName(x.grp))}</dd></div><div><dt>Surveillance</dt><dd>${esc(e.surveillant?tName(e.surveillant):'À confirmer')}</dd></div></dl>${e.notes?`<section class="dr-sec"><h3>À savoir</h3><p class="u-m0-pre">${esc(e.notes)}</p></section>`:''}</div>`;
  }
  let cs=S.data.cours.slice().sort((a,b)=>collator.compare(gName(a.groupe)+a.titre,gName(b.groupe)+b.titre));
  if(S.role==='teacher') cs=cs.filter(c=>c.enseignant===S.teacher||c.id===f.cours);
  const cOpts=`<option value="">${S.role==='teacher'?'Choisir un de vos cours':'Aucun cours précis'}</option>`+cs.map(c=>`<option value="${esc(c.id)}"${f.cours===c.id?' selected':''}>${esc(c.titre+' · '+gName(c.groupe))}</option>`).join('');
  const gOpts='<option value="">Choisir une classe</option>'+groups().map(g=>`<option value="${esc(g.id)}"${f.groupe===g.id?' selected':''}>${esc(g.nom)}</option>`).join('');
  const sOpts='<option value="">À confirmer</option>'+staff().filter(p=>p.statut!=='Inactif').map(p=>`<option value="${esc(p.id)}"${f.surveillant===p.id?' selected':''}>${esc(p.nom)}</option>`).join('');
  const body=`<form id="x-form" data-form="exam" novalidate>
    <label class="field"><span>Cours</span><select id="x-cours" data-f="cours">${cOpts}</select></label>
    <div class="grid2"><label class="field"><span>Titre de l’examen</span><input id="x-titre" data-f="titre" value="${esc(f.titre)}" maxlength="80" placeholder="Examen de mi-étape" autocomplete="off"></label><label class="field"><span>Classe</span><select id="x-groupe" data-f="groupe"${f.cours?' disabled':''}>${gOpts}</select></label></div>
    <div class="grid2"><label class="field"><span>Date</span><input type="date" id="x-date" data-f="date" value="${esc(f.date)}"></label><label class="field"><span>Moment</span>${periodSelect('x-per',f.debut,f.fin,'',d.customT)}</label></div>
    ${d.customT||periodOf(f.debut,f.fin)==='autre'?`<div class="grid2"><label class="field"><span>Début</span><input type="time" id="x-debut" data-f="debut" value="${esc(f.debut)}" step="300"></label><label class="field"><span>Fin</span><input type="time" id="x-fin" data-f="fin" value="${esc(f.fin)}" step="300"></label></div>`:''}
    <div class="grid2"><label class="field"><span>Local</span><input id="x-salle" data-f="salle" value="${esc(f.salle)}" maxlength="40" autocomplete="off"></label><label class="field"><span>Surveillance</span><select id="x-surv" data-f="surveillant">${sOpts}</select></label></div>
    ${examResultsHTML(f,true)}
    <label class="field"><span>À savoir pour les élèves</span><textarea id="x-notes" data-f="notes" rows="2" placeholder="Matière couverte, matériel permis…">${esc(f.notes)}</textarea></label>
    <p class="help">En choisissant un cours et une date, le moment et le local de ce cours sont proposés.</p>
    ${d.warn?`<div class="notice warn"><p><b>Conflit d’examens.</b></p><ul>${d.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>`:''}
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>`;
  const foot=d.confirmClose?closeAsk('Les résultats entrés ne sont pas enregistrés.'):d.confirmDel
    ?`<p>Supprimer cet examen ? Il disparaîtra de l’horaire de la classe.</p><button class="btn danger" type="button" data-act="x-del-yes"${dis()}>Supprimer</button><button class="btn ghost" type="button" data-act="x-del-no">Annuler</button>`
    :`<button class="btn primary" type="submit" form="x-form"${dis()}>${d.warn?'Enregistrer quand même':d.id?'Enregistrer':'Planifier l’examen'}</button>${d.id?'<button class="btn ghost" type="button" data-act="x-del">Supprimer l’examen</button>':''}`;
  return dTop(d.id?'Modifier l’examen':'Planifier un examen',esc(f.titre||'Examen'))+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveExam(force){
  const d=S.dr, f=d.draft;if(S.busy)return;
  d.confirmClose=false;
  const err=m=>{d.err=m;renderDrawer();};
  if(d.sess){
    const x=allExamItems().find(k=>k.key===d.sess);if(!x) return err('Cet examen n’existe plus.');
    S.busy=true;d.err='';renderDrawer();
    const ok=await writeResults(x,Object.assign({},f.resultats),'Résultats enregistrés',f.pct||{},undefined,d.base);
    S.busy=false;if(ok&&S.dr===d)S.dr=null;render();return;
  }
  if(S.role==='teacher'&&!f.cours) return err('Choisissez le cours visé par l’examen.');
  if(!f.groupe) return err('Choisissez la classe qui passe l’examen.');
  if(!f.date) return err('Indiquez la date de l’examen.');
  const j=parse(f.date).getDay();
  if(j===0||j===6) return err('L’examen tombe une fin de semaine.');
  const off=offDay(f.date);
  if(off) return err(`Le ${dn(parse(f.date))} ${fMonth.format(parse(f.date))} n’est pas un jour de classe (${off}).`);
  const a=toMin(f.debut),b=toMin(f.fin);
  if(isNaN(a)||isNaN(b)) return err('Indiquez l’heure de début et de fin.');
  if(b<=a) return err('L’examen se termine avant de commencer.');
  if(!force){
    const w=S.data.examens.filter(x=>!x.seance&&x.id!==d.id&&x.date===f.date&&x.groupe===f.groupe&&toMin(x.debut)<b&&a<toMin(x.fin)).map(x=>`${gName(f.groupe)} a déjà « ${x.titre||'un examen'} » ${momentIn(toMin(x.debut),toMin(x.fin))}.`);
    if(w.length){d.warn=w;d.err='';renderDrawer();return;}
  }
  const res=Object.assign({},f.resultats), base=d.base||{resultats:{},pct:{}};
  const doc={cours:f.cours,groupe:f.groupe,titre:f.titre.trim()||'Examen',date:f.date,debut:f.debut,fin:f.fin,salle:f.salle.trim(),surveillant:f.surveillant,notes:f.notes.trim(),maj:new Date().toISOString()};
  const id=d.id||genId('x');
  S.busy=true;d.err='';renderDrawer();
  const prevX=d.id?byId(S.data.examens,d.id):null;
  if(prevX&&prevX.exemple) doc.exemple=true;
  let ok=await write(()=>col('examens').doc(id).set(doc),d.id?'Examen enregistré':'Examen planifié');
  if(ok&&(Object.keys(res).length||Object.keys(base.resultats).length||Object.keys(examResOf(examItem(Object.assign({id},prevX||doc)))).length)) ok=await writeResults(examItem(Object.assign({},prevX||{},doc,{id})),res,'',f.pct||{},undefined,base);
  S.busy=false;
  if(ok&&S.dr===d) S.dr=null;
  render();
}

function examResultsHTML(f,can){
  const els=f.groupe?studentsOf(f.groupe).slice().sort(byElNum):[];
  if(!els.length) return '';
  const r=f.resultats||{}, p=f.pct||{}, cnt={reussi:0,reprise:0,echec:0,absent:0,echecf:0};for(const e of els){const v=r[e.id];if(cnt[v]!=null)cnt[v]++;}
  const ps=els.map(e=>p[e.id]).filter(n=>n!=null&&n!==''), avg=ps.length?Math.round(ps.reduce((a,b)=>a+ +b,0)/ps.length):null;
  const none=els.length-cnt.reussi-cnt.reprise-cnt.echec-cnt.absent-cnt.echecf;
  const sum=`<div class="att-sum">${cnt.reussi?`<span class="chip ok">${pl(cnt.reussi,'réussite','réussites')}</span>`:''}${cnt.reprise?`<span class="chip info">${pl(cnt.reprise,'réussi en reprise','réussis en reprise')}</span>`:''}${cnt.echec?`<span class="chip bad">${pl(cnt.echec,'échec','échecs')}</span>`:''}${cnt.absent?`<span class="chip warn">${pl(cnt.absent,'absent','absents')}</span>`:''}${cnt.echecf?`<span class="chip bad">${pl(cnt.echecf,'échec de module','échecs de module')}</span>`:''}${none?`<span class="chip off">${none} sans résultat</span>`:''}${avg!=null?`<span class="chip off" id="xr-avg">Moyenne ${avg} %</span>`:''}</div>`;
  const btn=(e,v,k,cls,l)=>`<button type="button" class="ab ${cls}" id="xr-${esc(e.id)}-${k}" data-act="x-res" data-el="${esc(e.id)}" data-v="${v}" aria-pressed="${r[e.id]===v}">${l}</button>`;
  const li=e=>{const v=r[e.id];return `<li><span class="st-num sm" aria-hidden="true">${e.numero!=null&&e.numero!==''?esc(e.numero):'—'}</span><span class="nm">${esc(e.nom)}${v==='reprise'?'<small>Réussi en reprise</small>':v==='echecf'?'<small>Échec du module</small>':''}</span>${can?`<input class="xr-n" type="number" id="xn-${esc(e.id)}" data-xn="${esc(e.id)}" data-f="pct" min="0" max="100" step="1" inputmode="numeric" placeholder="%" aria-label="${esc('Note '+deNom(e.nom)+' en %')}" value="${p[e.id]!=null?esc(p[e.id]):''}"><span class="att-btns" role="group" aria-label="${esc('Résultat '+deNom(e.nom))}">${btn(e,'reussi','r','ab-P','Réussi')}${btn(e,'echec','e','ab-A','Échec')}${btn(e,'absent','a','ab-R','Absent')}</span>`:v?`<span class="chip ${RES[v][0]}">${RES[v][1]}${p[e.id]!=null?' · '+esc(noteTxt(p[e.id])):''}</span>`:'<span class="chip off">—</span>'}</li>`;};
  return `<fieldset class="xr"><legend>Résultats</legend>${sum}<ul class="att-list">${els.map(li).join('')}</ul>${can?`<p class="help u-mt8">La note en % est facultative. Elle inscrit le résultat : réussi à partir de ${seuil()} %.</p>`:''}${can&&none?'<div class="row u-mt10"><button class="btn sm" type="button" data-act="x-res-all">Marquer les autres réussis</button></div>':''}</fieldset>`;
}
/* Dossier d’un élève */
function openStudent(id){
  const e=id?byId(S.data.eleves,id):null;
  const draft=e?{fonction:e.fonction||'',numero:e.numero!=null?String(e.numero):'',nom:e.nom||'',groupe:e.groupe||'',naissance:e.naissance||'',parent:e.parent||'',courriel:e.courriel||'',telephone:e.telephone||'',notes:e.notes||''}
    :{fonction:'',numero:'',nom:'',groupe:S.pg.g||((groups()[0]||{}).id||''),naissance:'',parent:'',courriel:'',telephone:'',notes:''};
  ensureTerm(yearStart());
  openDrawer({kind:'student',id:id||null,draft,err:'',confirmDel:false});
}
function studentDrawer(){
  const d=S.dr, f=d.draft;
  if(d.id&&!byId(S.data.eleves,d.id)) return goneHTML('Élève');
  let track='';
  if(d.id){
    const from=yearStart(), s=studentStats(from,todayISO())[d.id], r=rateOf(s);
    const log=s?s.log.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6):[];
    track=`<section class="dr-sec"><h3>Présences depuis la rentrée</h3>${!S.termLoaded?'<p class="help">Chargement…</p>':s?`<div class="att-sum"><span class="chip ${r>=95?'ok':r>=90?'warn':'bad'}">${r} % de présence</span><span class="chip bad">${pl(s.A,'absence','absences')}</span>${s.M?`<span class="chip info">${pl(s.M,'absence motivée','absences motivées')}</span>`:''}<span class="chip warn">${pl(s.R,'retard','retards')}</span></div>
      ${log.length?`<ul class="plist">${log.map(x=>{const c=byId(S.data.cours,x.cours);return `<li><span>${esc(dayLabel(parse(x.date)))} · ${esc(c?c.titre:'Cours')}</span><span class="chip ${CHIP[x.v]}">${LBL[x.v]}</span></li>`;}).join('')}</ul>`:''}`:'<p class="help">Aucune présence notée pour l’instant.</p>'}</section>`;
  }
  const gOpts='<option value="">Choisir une classe</option>'+groups().map(g=>`<option value="${esc(g.id)}"${f.groupe===g.id?' selected':''}>${esc(g.nom)}</option>`).join('');
  const ph=d.id?photoRow('eleve',byId(S.data.eleves,d.id)):'';
  const body=`${track}<form id="st-form" data-form="student" novalidate>
    <h3 class="dr-h3">Dossier</h3>${ph}
    <div class="grid2"><label class="field"><span>Nom de l’élève</span><input id="st-nom" data-f="nom" value="${esc(f.nom)}" maxlength="80" autocomplete="off"></label><label class="field"><span>Classe</span><select id="st-groupe" data-f="groupe">${gOpts}</select></label></div>
    <div class="grid2"><label class="field"><span>Date de naissance</span><input type="date" id="st-naiss" data-f="naissance" value="${esc(f.naissance)}"></label><label class="field"><span>Personne à joindre en cas d’urgence</span><input id="st-parent" data-f="parent" value="${esc(f.parent)}" maxlength="80" autocomplete="off"></label></div>
    <div class="grid2"><label class="field"><span>Courriel</span><input type="email" id="st-mail" data-f="courriel" value="${esc(f.courriel)}" maxlength="80" autocomplete="off"></label><label class="field"><span>Téléphone</span><input id="st-tel" data-f="telephone" value="${esc(f.telephone)}" maxlength="30" autocomplete="off"></label></div>
    <div class="grid2"><label class="field"><span>Fonction dans la classe</span><select id="st-fonc" data-f="fonction">${['',...gradesL().map(g=>g.nom),...(f.fonction&&!gradesL().some(g=>g.nom===f.fonction)?[f.fonction]:[])].map(x=>`<option value="${esc(x)}"${f.fonction===x?' selected':''}>${esc(x)||'Aucune'}</option>`).join('')}</select></label><label class="field"><span>Numéro dans la classe</span><input type="number" id="st-num" data-f="numero" value="${esc(f.numero)}" min="1" step="1" inputmode="numeric"></label></div>
    <label class="field"><span>Suivi</span><textarea id="st-notes" data-f="notes" rows="3" placeholder="Rencontres, mesures d’aide, remarques…">${esc(f.notes)}</textarea></label>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>`;
  const foot=d.confirmDel
    ?`<p>Retirer ${esc(f.nom||'cet élève')} de l’école ? Ses présences passées restent dans les statistiques des cours.</p><button class="btn danger" type="button" data-act="st-del-yes"${dis()}>Retirer</button><button class="btn ghost" type="button" data-act="st-del-no">Annuler</button>`
    :`<button class="btn primary" type="submit" form="st-form"${dis()}>${d.id?'Enregistrer':'Ajouter l’élève'}</button>${d.id?'<button class="btn ghost" type="button" data-act="st-del">Retirer l’élève</button>':''}`;
  return dTop('Élève',esc(f.nom||'Nouvel élève'),d.id?esc(gName(f.groupe)):'')+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveStudent(){
  const d=S.dr, f=d.draft;if(S.busy)return;
  if(!f.nom.trim()){d.err='Indiquez le nom de l’élève.';renderDrawer();return;}
  if(!f.groupe){d.err='Choisissez la classe de l’élève.';renderDrawer();return;}
  const doc={fonction:f.fonction||'',numero:f.numero===''?null:Math.max(1,Math.round(+f.numero))||null,nom:f.nom.trim(),groupe:f.groupe,naissance:f.naissance,parent:f.parent.trim(),courriel:f.courriel.trim(),telephone:f.telephone.trim(),notes:f.notes.trim()};
  const id=d.id||genId('el'), old=d.id?byId(S.data.eleves,d.id):null;
  /* une fiche existante : seulement les champs du formulaire (service, tailles, photo, documents… restent) */
  S.busy=true;d.err='';renderDrawer();
  const ok=await write(async()=>{if(old){await col('eleves').doc(id).update(doc);await syncFiches(id,Object.assign({},old,doc));}else await col('eleves').doc(id).set(doc);},d.id?'Dossier enregistré':'Élève ajouté');
  S.busy=false;if(ok&&S.dr===d)S.dr=null;render();
}

/* Dossier du personnel */
function openStaff(id){
  const p=id?byId(S.data.enseignants,id):null, z=(id&&S.data.dossiers[id])||{};
  const draft=p?{nom:p.nom||'',fonction:p.fonction||'Enseignant',statut:statOf(p),courriel:p.courriel||'',telephone:z.telephone||'',embauche:z.embauche||'',notes:z.notes||''}
    :{nom:'',fonction:'Enseignant',statut:'Actif',courriel:'',telephone:'',embauche:'',notes:''};
  openDrawer({kind:'staff',id:id||null,draft,err:'',confirmDel:false});
}
function staffDrawer(){
  const d=S.dr, f=d.draft;
  if(d.id&&!byId(S.data.enseignants,d.id)) return goneHTML('Membre');
  const cs=d.id?S.data.cours.filter(c=>c.enseignant===d.id):[];
  const body=`<form id="sf-form" data-form="staff" novalidate>${d.id?photoRow('staff',byId(S.data.enseignants,d.id)):''}
    <label class="field"><span>Nom</span><input id="sf-nom" data-f="nom" value="${esc(f.nom)}" maxlength="80" autocomplete="off"></label>
    <div class="grid2"><label class="field"><span>Fonction</span><select id="sf-fonc" data-f="fonction">${FONCTIONS.concat(f.fonction&&!FONCTIONS.includes(f.fonction)?[f.fonction]:[]).map(x=>`<option${f.fonction===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label><label class="field"><span>Statut d’emploi</span><select id="sf-stat" data-f="statut">${Object.keys(STATUTS).map(x=>`<option${f.statut===x?' selected':''}>${x}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="field"><span>Courriel</span><input type="email" id="sf-mail" data-f="courriel" value="${esc(f.courriel)}" maxlength="80" autocomplete="off"></label><label class="field"><span>Téléphone</span><input id="sf-tel" data-f="telephone" value="${esc(f.telephone)}" maxlength="30" autocomplete="off"></label></div>
    <label class="field"><span>Date d’embauche</span><input type="date" id="sf-emb" data-f="embauche" value="${esc(f.embauche)}"></label>
    <label class="field"><span>Remarques</span><textarea id="sf-notes" data-f="notes" rows="3">${esc(f.notes)}</textarea></label>
    <p class="help">Le téléphone, la date d’embauche et les remarques ne sont visibles que par l’administration.</p>
    ${d.err?`<p class="form-err" role="alert">${esc(d.err)}</p>`:''}</form>
    ${cs.length?`<section class="dr-sec"><h3>${W('Modules et activités','Cours assignés')}</h3><ul class="plist">${cs.map(c=>`<li><span>${esc(c.titre)} · ${esc(gName(c.groupe))}</span><span class="muted sm">${pl(activeSlots(c).length,'période','périodes')}</span></li>`).join('')}</ul></section>`:''}`;
  const foot=d.confirmDel
    ?`<p>Supprimer le dossier ${esc(f.nom?deNom(f.nom):'de ce membre')} ? ${cs.length?`Ses ${cs.length} cours resteront à l’horaire, à assigner.`:''}</p><button class="btn danger" type="button" data-act="sf-del-yes"${dis()}>Supprimer</button><button class="btn ghost" type="button" data-act="sf-del-no">Annuler</button>`
    :`<button class="btn primary" type="submit" form="sf-form"${dis()}>${d.id?'Enregistrer':'Ajouter au personnel'}</button>${d.id?'<button class="btn ghost" type="button" data-act="sf-del">Supprimer le dossier</button>':''}`;
  return dTop('Personnel',esc(f.nom||'Nouveau membre du personnel'),d.id?esc(f.fonction):'')+`<div class="dr-body">${body}</div><div class="dr-foot">${foot}</div>`;
}
async function saveStaff(){
  const d=S.dr, f=d.draft;if(S.busy)return;
  if(!f.nom.trim()){d.err='Indiquez le nom.';renderDrawer();return;}
  const id=d.id||genId('e'), old=d.id?byId(S.data.enseignants,d.id):null;
  S.busy=true;d.err='';renderDrawer();
  /* une fiche existante : seulement les champs du formulaire (compétences, photo, historique… restent) */
  const rec={nom:f.nom.trim(),fonction:f.fonction,statut:f.statut,courriel:f.courriel.trim()}, dz={telephone:f.telephone.trim(),embauche:f.embauche,notes:f.notes.trim()};
  const ok=await write(async()=>{if(old)await col('enseignants').doc(id).update(rec);else await col('enseignants').doc(id).set(rec);await upsert(col('dossiers-personnel').doc(id),dz);if(old)await syncFiches(id,rec,dz);},d.id?'Dossier enregistré':'Membre ajouté');
  S.busy=false;if(ok&&S.dr===d)S.dr=null;render();
}

/* ---------- Écriture ---------- */
/* Texte CSV lisible par Excel en français : point-virgule, guillemets au besoin, accents conservés.
   Une cellule qui commence par = + - @, une tabulation ou un retour chariot serait lue comme une formule par Excel
   (injection de formules) : elle prend une apostrophe devant, sauf si c’est un nombre (-12.50, -1 234,56, +3). */
const csvNum=s=>/^[+-]?(\d+|\d{1,3}([   ]\d{3})+)([.,]\d+)?$/.test(s);
const csvCell=v=>{let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s)&&!csvNum(s))s="'"+s;return /[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
const csvText=lines=>String.fromCharCode(0xFEFF)+lines.map(l=>l.map(csvCell).join(';')).join('\r\n')+'\r\n';
/* Remet un fichier à la personne : par la fenêtre de claude.ai quand la page y est ouverte, sinon par le navigateur */
async function saveFile(name,data){
  try{
    const C=window.claude, dl=C&&typeof C.use==='function'?await C.use('downloads'):null;
    if(dl){await dl.save({filename:name,data});toast('Fichier enregistré : '+name);return true;}
  }catch(e){
    const c=e&&e.code;
    if(c==='declined'||c==='rate_limited') return false;
    if(c&&!['unavailable','not_granted','capability_disabled','capability_removed'].includes(c)){toast('Le fichier n’a pas pu être préparé.','bad');return false;}
  }
  try{
    const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])), a=document.createElement('a');
    a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(u);a.remove();},1500);
    toast('Fichier téléchargé : '+name);return true;
  }catch(e){toast('Téléchargement impossible dans cette fenêtre.','bad');return false;}
}
function toast(msg,kind,action){
  const t=document.createElement('div');t.className='toast'+(kind?' '+kind:'');t.setAttribute('role','status');
  const s=document.createElement('span');s.textContent=msg;t.appendChild(s);
  if(action){const b=document.createElement('button');b.type='button';b.textContent=action.label;b.addEventListener('click',()=>{t.remove();action.fn();});t.appendChild(b);}
  $('#toasts').appendChild(t);
  /* le message reste tant que la souris ou le clavier est dessus : on a le temps de le lire (WCAG 2.2.1) */
  const bye=()=>{if(!t.isConnected)return;if(t.matches(':hover,:focus-within'))setTimeout(bye,1500);else t.remove();};setTimeout(bye,action?9000:5000);
}
function errMsg(e){
  const c=e&&e.code;
  if(c==='invalid_argument') return 'Modification refusée : votre accès à cette page ne le permet pas.';
  if(c==='quota_exceeded') return 'Stockage plein. Supprimez d’anciennes données, puis réessayez.';
  if(c==='revoked'){S.conn='off';return 'Votre accès a changé. Rechargez la page.';}
  return 'Enregistrement impossible pour le moment. Réessayez.';
}
/* Sans réseau, la base garde l’écriture sur l’appareil, mais sa promesse n’aboutit qu’au retour du réseau : on n’attend pas */
const offMsg=m=>(m?m+' · ':'')+'gardé sur cet appareil, envoyé au retour du réseau';
function offlineRun(fns,okMsg){
  for(const fn of fns){try{const p=fn();if(p&&p.catch)p.catch(e=>toast(errMsg(e),'bad'));}catch(e){toast(errMsg(e),'bad');return false;}}
  toast(offMsg(okMsg));return true;
}
/* Réseau faible : le navigateur se croit en ligne, mais l’écriture n’aboutit pas. Après WRITE_MAX sans réponse, on fait
   comme hors ligne : l’écriture continue en arrière-plan (la base la garde sur l’appareil) et la page est libérée (S.busy). */
const WRITE_MAX=5000;
async function write(fn,okMsg){
  if(S.archive){toast('Archive en lecture seule : revenez à l’année en cours pour modifier.','bad');return false;}
  if(!DB){toast('Ouvrez la page dans claude.ai, connecté, pour enregistrer.','bad');return false;}
  if(S.offline) return offlineRun([fn],okMsg);
  for(let i=0;i<2;i++){
    let t=0;
    try{
      const p=Promise.resolve().then(fn);
      const r=await Promise.race([p.then(()=>'ok'),new Promise(res=>{t=setTimeout(()=>res('late'),WRITE_MAX);})]);
      clearTimeout(t);
      if(r==='late'){p.catch(e=>toast(errMsg(e),'bad'));toast(offMsg(okMsg));return true;}
      if(okMsg)toast(okMsg);return true;
    }
    catch(e){
      clearTimeout(t);
      if(e&&e.code==='unavailable'&&i===0){await new Promise(r=>setTimeout(r,400+Math.random()*600));continue;}
      toast(errMsg(e),'bad');return false;
    }
  }
  return false;
}
/* Plusieurs écritures, quatre à la fois. Le délai part de la dernière écriture terminée : une longue liste qui avance n’est
   pas coupée ; WRITE_MAX sans qu’aucune n’aboutisse, on fait comme hors ligne (le reste continue en arrière-plan). */
async function runAll(fns,okMsg){
  if(S.archive){toast('Archive en lecture seule : revenez à l’année en cours pour modifier.','bad');return false;}
  if(!DB){toast('Ouvrez la page dans claude.ai, connecté, pour enregistrer.','bad');return false;}
  if(S.offline){const ok=offlineRun(fns,okMsg);render();return ok;}
  S.busy=true;render();
  const q=[...fns];let fail=0,first=null,late=false,t=0,wake=null;
  const stall=new Promise(r=>{wake=r;});
  const arm=()=>{clearTimeout(t);if(!late)t=setTimeout(()=>wake('late'),WRITE_MAX);};
  const worker=async()=>{while(q.length){const f=q.shift();try{await f();}catch(e){fail++;if(late&&!first)toast(errMsg(e),'bad');first=first||e;}arm();}};
  arm();
  const r=await Promise.race([Promise.all([worker(),worker(),worker(),worker()]).then(()=>'ok'),stall]);
  clearTimeout(t);
  S.busy=false;
  if(r==='late'){late=true;if(fail)toast(errMsg(first),'bad');else toast(offMsg(okMsg));render();return !fail;}
  if(fail) toast(errMsg(first),'bad'); else if(okMsg) toast(okMsg);
  render();
  return !fail;
}
const col=n=>DB.collection(n);
/* ---------- Écritures partielles ----------
   update() fusionne en profondeur les objets imbriqués ; une clé à retirer s’écrit null (la base n’a pas d’autre moyen ici),
   et la lecture ignore ces null (dropNulls, dans 28-donnees.js). */
const isMap=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function dropNulls(o){if(!isMap(o))return o;const r={};for(const [k,v] of Object.entries(o)){if(v===null)continue;r[k]=isMap(v)?dropNulls(v):v;}return r;}
/* Ce qui a changé de a à b : les clés modifiées (en descendant dans les objets), null pour une clé retirée ; les tableaux se remplacent */
function diffDoc(a,b){
  const p={};
  for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){
    const x=a?a[k]:undefined, y=b?b[k]:undefined;
    if(JSON.stringify(x)===JSON.stringify(y)) continue;
    if(y==null){if(x!=null)p[k]=null;continue;}
    if(isMap(x)&&isMap(y)){const q=diffDoc(x,y);if(Object.keys(q).length)p[k]=q;continue;}
    p[k]=y;
  }
  return p;
}
/* update() d’un document qui peut ne pas exister encore : s’il manque, on le crée (full, ou le patch sans ses null) */
async function upsert(ref,patch,full){
  try{await ref.update(patch);}
  catch(e){
    if(!e||(e.code!=='invalid_argument'&&e.code!=='not-found')) throw e;
    let s=null;try{s=await ref.get();}catch(x){throw e;}
    if(s&&s.exists) throw e;
    await ref.set(dropNulls(full||patch));
  }
}
const configDoc=()=>{const c=Object.assign({nom:'',annee:'',debut:'',fin:'',conges:[],etapes:[],competences:[]},S.data.config||{});c.conges=[...(c.conges||[])];c.etapes=[...(c.etapes||[])];c.competences=(c.competences||[]).map(k=>Object.assign({},k));c.ressources=(c.ressources||[]).map(r=>Object.assign({},r));return c;};
/* Réglages (config/ecole) : seules les clés changées s’écrivent. Le changement se calcule tout de suite (c vient de
   configDoc()) : écrit plus tard, hors ligne ou dans une file, il n’écrase pas ce que les autres ont changé entre-temps. */
function cfgJob(c){const p=diffDoc(configDoc(),c);return ()=>Object.keys(p).length?upsert(DB.doc('config/ecole'),p,c):Promise.resolve();}
async function saveConfig(c,msg){const job=cfgJob(c);S.busy=true;render();const ok=await write(job,msg);S.busy=false;render();return ok;}
/* Le jour (AAAA-MM-JJ, à l’heure locale) d’une date ISO en UTC : le soir, « 2026-10-10T01:30Z » est encore le 9 à Montréal.
   Une date seule est gardée telle quelle. */
const jourLocal=x=>{const s=String(x||'');if(!s||/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const d=new Date(s);return isNaN(d)?s.slice(0,10):iso(d);};
async function importDemo(){
  if(S.busy)return;
  if(!window.__SEED){
    try{await new Promise((res,rej)=>{const x=document.createElement('script');x.src='demo/donnees.js';x.onload=res;x.onerror=rej;document.head.appendChild(x);});}
    catch(e){toast('Impossible de charger l’exemple. Vérifiez votre connexion.','bad');return;}
  }
  const docs=(window.__SEED||[]).filter(d=>d&&d.path&&!/^comptes\//.test(d.path));
  await runAll(docs.map(d=>()=>DB.doc(d.path).set(d.data)),`Exemple chargé : ${pl(docs.length,'élément','éléments')}`);
}
async function clearExamples(){
  const fns=[];
  for(const k of ['comptes','cours','eleves','enseignants','groupes','examens']) for(const d of S.data[k]) if(d.exemple) fns.push(()=>col(k).doc(d.id).delete());
  for(const [id,z] of Object.entries(S.data.dossiers)) if(z&&z.exemple) fns.push(()=>col('dossiers-personnel').doc(id).delete());
  for(const d of S.data.eleves) if(d.exemple) fns.push(()=>col('presences-eleves').doc(d.id).delete());
  for(const k of ['candidatures','remplacements']) for(const d of S.data[k]) if(d.exemple) fns.push(()=>col(k).doc(d.id).delete());
  for(const [k,c] of [['stock','stock'],['stockMvt','stock-mvt'],['compta','compta'],['factures','compta-factures'],['paie','compta-paie'],['stockModeles','stock-modeles'],['stockFourn','stock-fourn'],['stockCmd','stock-cmd'],['stockRep','stock-rep'],['stockCpt','stock-cpt']]) for(const d of S.data[k]||[]) if(d.exemple) fns.push(()=>col(c).doc(d.id).delete());
  for(const [k,c] of [['grilles','grilles'],['evals','evaluations'],['questions','questions'],['blancs','ex-blancs'],['tentatives','ex-tentatives']]) for(const d of S.data[k]||[]) if(d.exemple) fns.push(()=>col(c).doc(d.id).delete());
  for(const [k,c] of [['certs','certificats'],['enpq','dossiers-enpq']]) for(const [id,z] of Object.entries(S.data[k]||{})) if(z&&z.exemple) fns.push(()=>col(c).doc(id).delete());
  for(const [id,z] of Object.entries(S.data.cles||{})) if(z&&z.exemple) fns.push(()=>col('questions-cles').doc(id).delete());
  for(const [id,z] of Object.entries(S.data.dispos)) if(z&&z.exemple) fns.push(()=>col('disponibilites').doc(id).delete());
  for(const [id,z] of Object.entries(S.data.resultats)) if(z&&z.exemple) fns.push(()=>col('resultats').doc(id).delete());
  try{const q=await col('resultats-eleves').where('exemple','==',true).get();for(const d of q.docs)fns.push(()=>col('resultats-eleves').doc(d.id).delete());}catch(e){}
  for(const [id,z] of Object.entries(S.data.staffPres)) if(z&&z.exemple) fns.push(()=>col('presences-personnel').doc(id).delete());
  try{const q=await col('presences').where('exemple','==',true).get();for(const d of q.docs)fns.push(()=>col('presences').doc(d.id).delete());}catch(e){}
  if(S.data.config&&S.data.config.exemple){const c=configDoc();c.nom='';c.exemple=false;fns.push(cfgJob(c));}
  S.confirmClear=false;
  await runAll(fns,'Données d’exemple effacées');
}

/* ---------- Événements ---------- */
function setWeek(d){S.week=d;S.day=defaultDay();subWeek();render();}
function setRole(r){if(r===S.role)return;S.role=r;S.page=homePage();S.pg={};S.dr=null;S.confirmClear=false;savePrefs();render();}
function goPage(p){if(p==='presences')p='classes';
  /* l’accueil montre toujours la semaine en cours (présences du jour, retards) */
  if(p==='accueil'){const mon=monday(new Date());if(iso(mon)!==iso(S.week)){S.week=mon;S.day=defaultDay();subWeek();}}
  if(SUBNAV[p]&&S.page!==p)S.navFrom=S.page;S.page=p;S.pg={};if(p==='eleves'||p==='classes')ensureTerm();render();window.scrollTo({top:0});}
function openSession(key,date){
  const s=date?findSess(date,key):weekItems().find(x=>x.key===key);if(!s)return;
  const base={key,coursId:s.c.id,slotId:s.sl.id,date:s.date};
  if(S.role==='admin'&&!date) openCourse(s.c.id,{key,date:s.date,slotId:s.sl.id});
  else if(S.role!=='student'&&!s.cancelled&&(S.role==='admin'||permOn('pres'))) openDrawer(Object.assign({kind:'att',dirty:false,draft:{statuts:{},note:''}},base));
  else openDrawer(Object.assign({kind:'info'},base));
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act, d=S.dr, pg=S.pg;
  switch(a){
    case 'role':setRole(b.dataset.role);break;
    case 'demo-reset':if(window.__DEMO_RESET)window.__DEMO_RESET();break;
    case 'ac-new':openAccount(null);break;
    case 'ac-approve':{const x=S.data.demandes.find(q=>q.id===b.dataset.id);if(!x)break;const g=guessAcct(x);openAccount(byId(S.data.comptes,x.id)?x.id:null,{draft:{uid:x.id,role:g.role,ref:g.ref},demande:x});break;}
    case 'ac-refuse':{if(S.busy)break;const id=b.dataset.id;S.busy=true;render();await write(()=>col('demandes').doc(id).update({statut:'refusée',traitee:new Date().toISOString()}),'Demande refusée');S.busy=false;render();break;}
    case 'logout':if(window.__AUTH)window.__AUTH.signOut();break;
    case 'import-demo':importDemo();break;
    case 'ac-edit':openAccount(b.dataset.id);break;
    case 'ac-filter':pg.r=b.dataset.v;render();break;
    case 'ac-pick':if(d&&d.kind==='acct'){d.draft.uid=b.dataset.uid;d.over=false;d.err='';renderDrawer();}break;
    case 'ac-change':if(d&&d.kind==='acct'){d.draft.uid='';d.over=false;d.q='';d.hits=[];renderDrawer();const q=$('#ac-q');if(q)q.focus();}break;
    case 'ac-role':if(d&&d.kind==='acct'&&d.draft.role!==b.dataset.v){d.draft.role=b.dataset.v;d.draft.ref='';d.err='';renderDrawer();}break;
    case 'ac-del':if(d){d.confirmDel=true;renderDrawer();}break;
    case 'ac-del-no':if(d){d.confirmDel=false;renderDrawer();}break;
    case 'ac-del-yes':{if(!d||S.busy)break;S.busy=true;renderDrawer();const ok=await write(()=>col('comptes').doc(d.id).delete(),'Compte supprimé');S.busy=false;if(ok&&S.dr===d)S.dr=null;render();break;}
    case 'nav':goPage(b.dataset.page);break;
    case 'prev':if(dayMode())stepDay(-1);else setWeek(addDays(S.week,-7));break;
    case 'next':if(dayMode())stepDay(1);else setWeek(addDays(S.week,7));break;
    case 'today':if(dayMode())setDay(weekday(new Date()));else setWeek(baseMonday());break;
    case 'view':{const v=b.dataset.v==='jour'?'jour':'semaine';if(v===S.view)break;S.view=v;if(v==='jour')S.dayDate=initDay();savePrefs();render();break;}
    case 'day':S.day=+b.dataset.i;render();break;
    case 'sess':openSession(b.dataset.key);break;
    case 'open-att':openSession(b.dataset.key,b.dataset.date);break;
    case 'new-course':if(acad())openAddCourse(Object.assign({},S.page==='calendar'&&S.week&&S.day!=null?{date:iso(addDays(S.week,+S.day||0))}:null,b.dataset.g?{groupe:b.dataset.g}:null,b.dataset.m?{module:b.dataset.m}:null,b.dataset.type?{type:b.dataset.type}:null));else openCourse(null,null,b.dataset.g?{groupe:b.dataset.g}:null);break;
    case 'edit-course':openCourse(b.dataset.id);break;
    case 'see-group':S.filtre='g:'+b.dataset.id;S.fmode='g';savePrefs();goPage('calendar');break;
    case 'toggle-size':S.compact=!S.compact;savePrefs();render();break;
    case 'side':S.sideMini=!S.sideMini;savePrefs();render();break;
    case 'demo':{S.demoHidden=!S.demoHidden;savePrefs();render();const f=$(demoHidden()?'#demo-show':'#demo-hide');if(f)f.focus();break;}
    case 'fmode':if(S.fmode!==b.dataset.v){S.fmode=b.dataset.v;S.filtre='';savePrefs();render();}break;
    case 'filt':{
      const v=b.dataset.v, prev=S.filtre;
      if(v.startsWith('g:')){
        const t=rowTop(v.slice(2));
        if(t!=null){S.rowAnchor={id:v.slice(2),top:t};S._pin={id:v.slice(2),top:t};}
      }else if(!v&&prev.startsWith('g:')){
        const id=prev.slice(2), a=S.rowAnchor&&S.rowAnchor.id===id?S.rowAnchor:null;
        S._pin={id,top:a?a.top:96};
      }
      S.filtre=v;savePrefs();render();break;
    }
    case 'add-at':{
      if(acad()){const busy0=sessionsOn(b.dataset.date).filter(x=>x.grp===b.dataset.g&&!x.cancelled), am=busy0.some(x=>x.start<11*60), pm=busy0.some(x=>x.end>12*60);openAddCourse({groupe:b.dataset.g,date:b.dataset.date,per:am&&!pm?'pm':!am&&pm?'am':'jour'});break;}
      const ds=b.dataset.date, g=b.dataset.g, j=(parse(ds).getDay()+6)%7+1, busy=sessionsOn(ds).filter(s=>s.grp===g&&!s.cancelled);
      const free=periodOptions().find(k=>{const [x,y]=k.split('-').map(toMin);return !busy.some(s=>s.start<y&&x<s.end);})||'08:15-09:30';
      const [deb,fin]=free.split('-');
      openCourse(null,null,{groupe:g,creneaux:[{id:slotId(),jour:String(j),debut:deb,fin,salle:''}]});break;}
    case 'move-open':if(d&&d.sess)openMove(d.sess.key,d.sess.date,d.sess.date,null);break;
    case 'mv-apply':await applyMove();break;
    case 'x-extra':{
      if(!d||!d.id||S.busy)break;const c=byId(S.data.cours,d.id);if(!c)break;
      const doc=courseDoc(c), x=doc.extras.find(e=>e.id===b.dataset.id);if(!x)break;
      doc.extras=doc.extras.filter(e=>e.id!==x.id);if(x.de)doc.annulees=doc.annulees.filter(t=>t!==x.de);
      S.busy=true;renderDrawer();await write(()=>putCours(c.id,doc),'Cours remis à son horaire habituel');S.busy=false;render();break;}
    case 'exam':openExam(b.dataset.id);break;
    case 'sess-at':{const s=findSess(b.dataset.date,b.dataset.key);if(!s)break;const base={key:s.key,coursId:s.c.id,slotId:s.sl.id,date:s.date};
      if(S.role==='admin')openCourse(s.c.id,{key:s.key,date:s.date,slotId:s.sl.id});else if(S.role==='teacher'&&!s.cancelled)openDrawer(Object.assign({kind:'att',dirty:false,draft:{statuts:{},note:''}},base));else openDrawer(Object.assign({kind:'info'},base));break;}
    case 'x-res-all':{if(!d||d.kind!=='exam')break;const r=d.draft.resultats||(d.draft.resultats={});for(const el of studentsOf(d.draft.groupe))if(!r[el.id])r[el.id]='reussi';renderDrawer();break;}
    case 'x-open':openSessExam(b.dataset.key);break;
    case 'x-rep':await setRetake(b.dataset.key,b.dataset.el,true,'',null);break;
    case 'rp-set':await setRetake(b.dataset.key,b.dataset.el,b.dataset.v==='ok',b.dataset.date||'',null);break;
    case 'rp-undo':await setRetake(b.dataset.key,b.dataset.el,null);break;
    case 'rd-mod-del':await repModules(b.dataset.date,b.dataset.m,false);break;
    case 'x-res':{if(!d||d.kind!=='exam')break;d.confirmClose=false;const r=d.draft.resultats||(d.draft.resultats={}),id=b.dataset.el,v=b.dataset.v;if(r[id]===v)delete r[id];else r[id]=v;if(d.draft.pct)delete d.draft.pct[id];renderDrawer();break;}
    case 'new-exam':if(acad())openAddCourse(S.pg.g?{groupe:S.pg.g}:null);else openExam(null,b.dataset.cours?{cours:b.dataset.cours,date:b.dataset.date||''}:null);break;
    case 'student':{const id=b.dataset.id;vtGo(()=>openFiche('eleves',id));break;}
    case 'st-edit':openStudent(b.dataset.id);break;
    case 'new-student':openStudent(null);break;
    case 'staff':openFiche('personnel',b.dataset.id);break;
    case 'sf-edit':openStaff(b.dataset.id);break;
    case 'fi-back':vtGo(closeFiche);break;
    case 'photo-del':await setPhoto(b.dataset.kind,b.dataset.id,'');break;
    case 'fi-tab':S.pg.tab=b.dataset.v;render();break;
    case 'fi-og':{const og=Object.assign({},S.pg.og||{});og[b.dataset.g]=!og[b.dataset.g];S.pg.og=og;render();break;}
    case 'fi-step':{const d=+b.dataset.d;vtGo(()=>ficheStep(d));break;}
    case 'fi-acct':openAccount(null,{draft:{uid:'',role:b.dataset.role,ref:b.dataset.id}});break;
    case 'see-teacher':S.filtre='e:'+b.dataset.id;S.fmode='e';savePrefs();goPage('calendar');break;
    case 'new-staff':openStaff(null);break;
    case 'pg-set':pg[b.dataset.k]=b.dataset.v;render();break;
    case 'p-export':await exportData(b.dataset.v);break;
    case 'an-new':S.pg.aed='new';S.pg.adup='';S.pg.adraft=null;render();{const x=$('#an-titre');if(x)x.focus();}break;
    case 'an-edit':if(S.page!=='params')goPage('params');S.pg.ps='annonces';S.pg.aed=b.dataset.id;S.pg.adup='';S.pg.adraft=null;render();window.scrollTo({top:0});break;
    case 'an-dup':S.pg.aed='new';S.pg.adup=b.dataset.id;S.pg.adraft=null;render();window.scrollTo({top:0});break;
    case 'an-cancel':S.pg.aed='';S.pg.adup='';S.pg.adraft=null;render();break;
    case 'an-draft':{const f=b.closest('form');if(f&&!S.busy)await annSave(f,false);break;}
    case 'an-on':await annSet(b.dataset.id,()=>({actif:true}),'Annonce publiée');break;
    case 'an-now':await annSet(b.dataset.id,()=>({actif:true,du:todayISO()}),'Annonce publiée');break;
    case 'an-again':await annSet(b.dataset.id,()=>({actif:true,au:''}),'Annonce republiée');break;
    case 'an-end':{const y=iso(addDays(new Date(),-1));await annSet(b.dataset.id,a=>({au:y,du:a.du&&a.du>y?y:a.du}),'Annonce terminée');break;}
    case 'an-del':S.pg.andel='';await annWrite(annList().filter(a=>a.id!==b.dataset.id),'Annonce supprimée');break;
    case 'an-hide':{const a=annList().find(x=>x.id===b.dataset.id);if(a){S.annVu=(S.annVu||[]).filter(k=>!k.startsWith(a.id+'@')).concat(annKey(a)).slice(-150);savePrefs();render();}break;}
    case 'an-all':S.annAll=!S.annAll;render();break;
    case 'p-close-go':await closeYear();break;
    case 'p-close-no':S.pg.close=null;render();break;
    case 'arch-open':await openArchive(b.dataset.id);break;
    case 'arch-exit':closeArchive();break;
    case 'arch-exp':await exportArchive(b.dataset.id);break;
    case 'arch-del':await deleteArchive(b.dataset.id);break;
    case 'p-fn-reset':{if(S.busy)break;const c=configDoc();delete c.fonctions;await saveConfig(c,'Fonctions par défaut reprises');break;}
    case 'p-reset':{if(S.busy)break;const c=configDoc();for(const x of PS_RESET) delete c[x];S.pg.reset='';await saveConfig(c,'Réglages par défaut repris');break;}
    case 'p-mom-reset':{if(S.busy)break;const c=configDoc();delete c.moments;await saveConfig(c,'Heures par défaut reprises');break;}
    case 'view-mode':S.views=Object.assign({},S.views,{[S.page]:b.dataset.v});savePrefs();render();break;
    case 'close':closeDrawer();break;
    case 'clear-ex':S.confirmClear=true;render();window.scrollTo({top:0,behavior:'smooth'});break;
    case 'clear-ex-no':S.confirmClear=false;render();break;
    case 'clear-ex-yes':if(!S.busy)await clearExamples();break;
    /* présences d’un cours */
    case 'att-set':{if(!d)break;const id=b.dataset.el,v=b.dataset.v;if(d.draft.statuts[id]===v)delete d.draft.statuts[id];else d.draft.statuts[id]=v;d.dirty=true;d.confirmClose=false;renderDrawer();break;}
    case 'att-all':{if(!d)break;const s=findSess(d.date,d.key);if(!s)break;for(const el of studentsOf(s.c.groupe))if(!d.draft.statuts[el.id])d.draft.statuts[el.id]='P';d.dirty=true;renderDrawer();break;}
    case 'att-save':await saveAtt(false);break;
    case 'att-save-close':await saveAtt(true);break;
    case 'dr-save-close':if(!d)break;if(d.kind==='att')await saveAtt(true);else if(d.kind==='exam')await saveExam();else if(d.kind==='fo'&&d.mode==='sheet')await foSaveSheet();break;
    case 'att-discard':closeDrawer(true);break;
    case 'att-keep':if(d){d.confirmClose=false;renderDrawer();}break;
    /* présences du personnel */
    case 'sp-day':case 'sp-week':{
      const dr=pg.sdraft;if(dr&&dr.dirty){toast('Enregistrez les présences de ce jour avant de changer de jour.','bad');break;}
      pg.sdate=a==='sp-day'?b.dataset.date:iso(addDays(monday(parse(pg.sdate||lastSchoolDay())),+b.dataset.n));pg.sdraft=null;render();break;}
    case 'sp-set':{const dr=staffDraft(),id=b.dataset.id,v=b.dataset.v;if(dr.statuts[id]===v)delete dr.statuts[id];else dr.statuts[id]=v;dr.dirty=true;render();break;}
    case 'sp-all':{const dr=staffDraft();for(const p of staff())if(p.statut!=='Inactif'&&!dr.statuts[p.id])dr.statuts[p.id]=p.statut==='En congé'?'C':'P';dr.dirty=true;render();break;}
    case 'sp-save':{if(S.busy)break;const dr=staffDraft(),ds=dr.date;S.busy=true;render();const ids=Object.entries(dr.statuts).filter(([,v])=>v==='A'||v==='C'||v==='F').map(([k])=>k);
      const ok=await write(async()=>{await col('presences-personnel').doc(ds).set({date:ds,statuts:Object.assign({},dr.statuts),maj:new Date().toISOString()});await col('profs-absents').doc(ds).set({date:ds,ids});},'Présences du personnel enregistrées');S.busy=false;if(ok){dr.dirty=false;pg.sdraft=null;}render();break;}
    /* cours */
    case 'c-add-slot':{if(!d)break;const last=d.draft.creneaux[d.draft.creneaux.length-1];d.draft.creneaux.push({type:last&&last.type||'theorie',custom:!!(last&&last.custom),id:slotId(),jour:last?String(Math.min(5,+last.jour+1)):'1',debut:last?last.debut:'08:15',fin:last?last.fin:'09:30',salle:''});d.warn=null;renderDrawer();break;}
    case 'c-del-slot':if(d&&d.draft.creneaux.length>1){d.draft.creneaux.splice(+b.dataset.i,1);d.warn=null;renderDrawer();}break;
    case 'c-del':case 'x-del':case 'st-del':case 'sf-del':if(d){d.confirmDel=true;renderDrawer();}break;
    case 'c-del-no':case 'x-del-no':case 'st-del-no':case 'sf-del-no':if(d){d.confirmDel=false;renderDrawer();}break;
    case 'c-del-yes':case 'x-del-yes':case 'st-del-yes':case 'sf-del-yes':{
      if(!d||S.busy)break;
      const job=a==='c-del-yes'?()=>col('cours').doc(d.id).delete():a==='x-del-yes'?()=>col('examens').doc(d.id).delete():a==='st-del-yes'?async()=>{await col('eleves').doc(d.id).delete();await dropAccounts(d.id);eeOubli(d.id);}:async()=>{await col('enseignants').doc(d.id).delete();await col('dossiers-personnel').doc(d.id).delete();await dropAccounts(d.id);};
      S.busy=true;renderDrawer();const ok=await write(job,'Supprimé');S.busy=false;if(ok&&S.dr===d)S.dr=null;render();break;}
    case 'goto-att':if(d&&d.sess){const s=findSess(d.sess.date,d.sess.key);if(s)openDrawer({kind:'att',key:s.key,coursId:s.c.id,slotId:s.sl.id,date:s.date,dirty:false,draft:{statuts:{},note:''}});}break;
    case 's-cancel':{
      if(!d||!d.sess||S.busy)break;const c=byId(S.data.cours,d.id);if(!c)break;
      const tag=`${d.sess.date}@${d.sess.slotId}`, arr=[...(c.annulees||[])], i=arr.indexOf(tag);
      if(i>=0)arr.splice(i,1);else arr.push(tag);
      const mark={[tag]:i>=0?null:{le:new Date().toISOString(),par:whoAmI()}};
      const se0=findSess(d.sess.date,d.sess.key);
      /* la séance s’écrit seule dans la carte annulations (le tableau annulees suit, en copie : voir coursIn) */
      S.busy=true;renderDrawer();const okC=await write(()=>col('cours').doc(c.id).update({annulations:{[tag]:i>=0?null:true},annulees:arr,annule:mark}),i>=0?W('Séance rétablie','Cours rétabli'):W('Séance annulée','Cours annulé pour cette date'));S.busy=false;
      if(okC&&se0) logEv('horaire',i>=0?W('a rétabli la séance','a rétabli le cours'):W('a annulé la séance','a annulé le cours'),sObj(se0),se0);
      render();break;}
    /* classes */
    case 'class':openFiche('classes',b.dataset.id);break;
    case 'module':{const mg=b.dataset.g;openFiche('modules',String(b.dataset.id));if(mg){S.pg.mg=mg;S.pg.tab='seances';render();}break;}
    case 'sx-del-yes':{if(!d||!d.sess||S.busy)break;const c0=byId(S.data.cours,d.id);if(!c0)break;const doc=courseDoc(c0), xid=d.sess.slotId;doc.extras=doc.extras.filter(x=>x.id!==xid&&!(x.de&&String(x.de).endsWith('@'+xid)));doc.annulees=doc.annulees.filter(t=>!String(t).endsWith('@'+xid));S.dr=null;const se0=findSess(d.sess.date,d.sess.key);if(await affWrite(()=>putCours(c0.id,doc),acad()?'Séance supprimée':'Cours supprimé')&&se0)logEv('horaire',W('a supprimé la séance','a supprimé le cours'),sObj(se0));break;}
    /* affectations */
    case 'af-apply':{const se=findSess(b.dataset.date,b.dataset.key);if(!se||!S.teacher||!permOn('cand'))break;
      /* approbation automatique (Paramètres > Droits) : la séance est attribuée s’il reste une place */
      const auto=permOn('auto')&&staffing(se).open>0;
      if(await affSetStatus(se,S.teacher,auto?'approuve':'attente',auto?'Séance attribuée':'Candidature envoyée'))logEv('aff',auto?'a obtenu la séance (approbation automatique)':'a postulé à la séance',sObj(se),se);break;}
    case 'af-withdraw':{const id=candId(b.dataset.key,S.teacher), c0=byId(S.data.candidatures,id);if(!c0||c0.statut!=='attente')break;const se=findSess(c0.date,c0.seance);if(await affWrite(()=>col('candidatures').doc(id).delete(),'Candidature retirée')&&se)logEv('aff','a retiré sa candidature à la séance',sObj(se),se);break;}
    case 'af-remp-cancel':{const id=candId(b.dataset.key,S.teacher), r0=byId(S.data.remplacements,id);if(!r0)break;const se=findSess(r0.date,r0.seance);if(await affWrite(()=>col('remplacements').doc(id).delete(),'Demande de remplacement annulée')&&se)logEv('aff','a annulé sa demande de remplacement pour la séance',sObj(se),se);break;}
    case 'af-remp-no':{const id=b.dataset.id, r0=byId(S.data.remplacements,id);if(!r0)break;const se=findSess(r0.date,r0.seance);if(await affWrite(()=>col('remplacements').doc(id).delete(),'Demande de remplacement refusée')&&se)logEv('aff',`a refusé la demande de remplacement de ${tName(r0.enseignant)} pour la séance`,sObj(se),se);break;}
    case 'af-approve':case 'af-refuse':{const c0=byId(S.data.candidatures,b.dataset.id);if(!c0)break;const ok=a==='af-approve', se=findSess(c0.date,c0.seance);if(await affWrite(()=>col('candidatures').doc(c0.id).update({statut:ok?'approuve':'refuse',maj:new Date().toISOString()}),ok?`${tName(c0.enseignant)} est approuvé pour ${W('cette séance','ce cours')}`:'Candidature refusée')&&se)logEv('aff',`${ok?'a approuvé':'a refusé'} la candidature de ${tName(c0.enseignant)} pour la séance`,sObj(se),se);break;}
    case 'af-retire':{const se=findSess(b.dataset.date,b.dataset.key);if(!se)break;if(await affSetStatus(se,b.dataset.t,'retire',`${tName(b.dataset.t)} est retiré de ${W('cette séance','ce cours')}`))logEv('aff',`a retiré ${tName(b.dataset.t)} de la séance`,sObj(se),se);break;}
    case 'af-req':{const se=findSess(b.dataset.date,b.dataset.key);if(!se||S.busy)break;await affReq(se,+b.dataset.d||0);break;}
    /* disponibilités */
    case 'dp-at':{const ds=b.dataset.date||'';goPage('dispos');if(/^\d{4}-\d{2}/.test(ds)){S.pg.dm=ds.slice(0,7);render();const f=$('#dp-'+ds);if(f)f.focus();}break;}
    case 'dp-month':{const ym=/^\d{4}-\d{2}$/.test(pg.dm||'')?pg.dm:todayISO().slice(0,7), [Y,M]=ym.split('-').map(Number), x=new Date(Y,M-1+(+b.dataset.n||0),1);pg.dm=x.getFullYear()+'-'+pad(x.getMonth()+1);render();const f=$('#'+b.id);if(f)f.focus({preventScroll:true});break;}
    case 'dp-day':{const dr=pg.dd;if(!dr||dispoLocked(b.dataset.date))break;const cur=dr.jours[b.dataset.date]||'', nx={'':'J',J:'AM',AM:'PM',PM:''}[cur];if(nx)dr.jours[b.dataset.date]=nx;else delete dr.jours[b.dataset.date];dr.dirty=true;render();const f=$('#'+b.id);if(f)f.focus({preventScroll:true});break;}
    case 'dp-col':case 'dp-all':case 'dp-none':{const dr=pg.dd;if(!dr)break;const ym=/^\d{4}-\d{2}$/.test(pg.dm||'')?pg.dm:todayISO().slice(0,7);
      const ds=dispoMonthDays(ym).filter(x=>!dispoLocked(x.ds)&&(a!=='dp-col'||x.j===+b.dataset.j)).map(x=>x.ds), on=a==='dp-all'||(a==='dp-col'&&!ds.every(x=>dr.jours[x]==='J'));
      for(const x of ds){if(on)dr.jours[x]='J';else delete dr.jours[x];}
      if(ds.length){dr.dirty=true;render();}break;}
    case 'dp-save':{const dr=pg.dd;if(!dr||!dr.dirty||S.busy)break;const lim=iso(addDays(new Date(),-45)), jours={};for(const [k,v] of Object.entries(dr.jours))if(k>=lim&&DISPO[v])jours[k]=v;
      S.busy=true;render();const ok=await write(()=>col('disponibilites').doc(dr.tid).set({jours,maj:new Date().toISOString()}),'Disponibilités enregistrées');S.busy=false;if(ok)dr.dirty=false;render();break;}
    /* modules */
    case 'md-del':{if(S.busy)break;const code=b.dataset.code, c0=configDoc(), k0=c0.competences.find(x=>String(x.code)===String(code));if(!k0)break;
      /* Un module qui a des cours ne se supprime pas */
      if(mCours(k0).length||mExams(k0).length||modCourses(code).some(c=>datedOf(c).length)){pg.ask='';toast(`Le module M${code} a des cours : il ne peut pas être supprimé.`,'bad');render();break;}
      c0.competences=c0.competences.filter(x=>String(x.code)!==String(code));pg.fiche=null;pg.ask='';if(await saveConfig(c0,`Module M${code} supprimé`))logEv('module',`a supprimé le module M${code}`,k0.nom||'');break;}
    case 'mc-req':{const id=b.dataset.id;let n=0;
      await editModule(b.dataset.code,m=>{const c=m.cours.find(x=>x.id===id);if(!c)return false;c.requis=n=Math.max(0,Math.min(9,cReq(c)+(+b.dataset.d||0)));},()=>pl(n,'enseignant requis','enseignants requis'));break;}
    case 'mc-del':case 'me-del':{const id=b.dataset.id, code=b.dataset.code, ex=a==='me-del';
      if(modUse(code).n(id)){toast('Déjà à l’horaire d’une classe : retirez d’abord ses séances.','bad');break;}
      pg.askc='';pg.aske='';
      let nm='';
      if(await editModule(code,m=>{const o=(ex?m.examens:m.cours).find(x=>x.id===id);nm=o?(ex?o.nom:o.num):'';if(ex)m.examens=m.examens.filter(x=>x.id!==id);else m.cours=m.cours.filter(x=>x.id!==id);},ex?'Examen retiré du module':'Cours retiré du module')) logEv('module',ex?`a retiré l’examen « ${nm} » du module M${code}`:`a retiré le cours ${nm} du module M${code}`,'');
      break;}
    case 'md-del-x':{if(S.busy)break;const c0=byId(S.data.cours,b.dataset.c);if(!c0)break;const doc=courseDoc(c0), xid=b.dataset.x;doc.extras=doc.extras.filter(x=>x.id!==xid&&!(x.de&&String(x.de).endsWith('@'+xid)));doc.annulees=doc.annulees.filter(t=>!String(t).endsWith('@'+xid));pg.askx='';const x0=(c0.extras||[]).find(x=>x.id===xid), se0=x0?findSess(x0.date,`${c0.id}_${xid}_${x0.date}`):null;if(await affWrite(()=>putCours(c0.id,doc),'Séance supprimée')&&se0)logEv('horaire','a supprimé la séance',sObj(se0));break;}
    case 'nf-open':{const fresh=nfNew().map(n=>n.id);openDrawer({kind:'notifs',fresh});if(fresh.length){S.nfSeen=[...new Set([...(S.nfSeen||[]),...fresh])].slice(-400);savePrefs();renderHeading();}break;}
    case 'home':S.dr=null;goHome();break;
    case 'nf-go':{const n=notifs()[+b.dataset.i];if(!n)break;const g=n.go;S.dr=null;
      if(g.k==='aff'){goPage('affectations');S.pg.at=g.tab;if(g.hz)S.pg.hz=g.hz;render();}
      else if(g.k==='nav'){const mon=monday(new Date());if(iso(mon)!==iso(S.week)){S.week=mon;S.day=defaultDay();subWeek();}goPage(g.page);}
      else if(g.k==='xres')openSessExam(g.key);
      else if(g.k==='mes'){goPage('mescours');S.pg.mt=g.tab;render();}
      else if(opt(g.k)){goPage(g.k);S.pg[SUBNAV[g.k].key]=g.tab;render();}
      else if(g.k==='fo'){goPage('formation');S.pg.fo=g.tab;render();}
      else if(g.k==='ann'){S.annVu=(S.annVu||[]).filter(k=>!k.startsWith(g.id+'@'));S.annAll=true;savePrefs();if(g.cal&&S.page!=='calendar')goPage('calendar');render();const el=document.getElementById('ann-'+g.id);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash');}}
      else{const mon=monday(parse(g.date));if(iso(mon)!==iso(S.week)){S.week=mon;S.day=defaultDay();subWeek();}S.page='calendar';S.pg={};render();openSession(g.key,g.date);}
      break;}
    case 'pr-open':openPrint(b.dataset.g?{g:b.dataset.g,t:''}:null);break;
    case 'pr-go':{if(!d||d.kind!=='print')break;const fe=b.dataset.doc==='feuille', html=fe?attSheet(d):weekSheet(d);
      if(!html){toast(fe?'Aucune séance avec des présences à prendre cette semaine-là.':'Rien à imprimer pour cette semaine.','bad');break;}
      await printDoc((fe?'Feuille de présences':'Horaire')+' · semaine du '+d.week,html,true,(fe?'feuille-presences-':'horaire-')+d.week);break;}
    case 'pr-releve':{const el=byId(S.data.eleves,b.dataset.id);if(!el)break;await printDoc('Relevé de résultats · '+el.nom,transcriptHTML(el),false,'releve-'+prSlug(el.nom));break;}
    case 'hr-export':{const r=hoursCSV(b.dataset.m);if(r)await saveFile(r.name,r.text);break;}
    case 'sf-comp-all':document.querySelectorAll('[data-form=sf-comp] input[name=comp]').forEach(i=>{i.checked=!!b.dataset.v;});break;
    case 'stop':break;
    case 'rs-edit':if(d){d.ressEd=!d.ressEd;renderDrawer();}break;
    case 'rs-reset':{const se=findSess(b.dataset.date,b.dataset.key);if(se)await saveSessRess(se,null);break;}
    case 'p-del-res':{if(S.busy)break;const rid=b.dataset.id, c0=configDoc();
      c0.ressources=c0.ressources.filter(r=>r.id!==rid);
      for(const k0 of c0.competences) if(k0.cours) k0.cours=k0.cours.map(x=>(x.ress||[]).includes(rid)?Object.assign({},x,{ress:x.ress.filter(y=>y!==rid)}):x);
      await saveConfig(c0,'Retiré de la liste');break;}
    case 'm-file':{const fi=document.getElementById('m-file-'+b.dataset.g);if(fi)fi.click();break;}
    case 'st-import':{const g0=pg.g||(groups().length===1?groups()[0].id:'');
      if(!g0){toast('Choisissez d’abord la classe, dans la liste « Toutes les classes ».','bad');const s0=$('#s-g');if(s0)s0.focus();break;}
      openFiche('classes',g0);S.pg.tab='eleves';S.pg.enrol=g0;render();{const ta=document.getElementById('m-bulk-'+g0);if(ta)ta.focus();}break;}
    case 'm-adding':pg.adding=!pg.adding;render();if(pg.adding){const x=$('#m-gname');if(x)x.focus();}break;
    case 'm-ask':pg.ask=b.dataset.id;render();break;
    case 'm-ask-no':pg.ask=null;render();break;
    /* un élève retiré perd aussi son compte (comme st-del-yes) */
    case 'm-del-el':{if(S.busy)break;const eid=b.dataset.id;S.busy=true;render();if(await write(async()=>{await col('eleves').doc(eid).delete();await dropAccounts(eid);},'Élève retiré'))eeOubli(eid);S.busy=false;render();break;}
    case 'm-del-g':{const id=b.dataset.id;pg.justAdded=null;const fns=studentsOf(id).map(e=>async()=>{await col('eleves').doc(e.id).delete();await dropAccounts(e.id);eeOubli(e.id);});fns.push(()=>col('groupes').doc(id).delete());pg.ask=null;await runAll(fns,'Classe supprimée');break;}
    /* calendrier scolaire */
    case 'p-del-conge':case 'p-del-etape':{if(S.busy)break;const c=configDoc(),k=a==='p-del-conge'?'conges':'etapes';c[k].splice(+b.dataset.i,1);await saveConfig(c,'Retiré du calendrier');break;}
    default:for(const o of optAll()) if(o.click&&await o.click(a,b,e)) break;
  }
});
document.addEventListener('submit',async e=>{
  const f=e.target;e.preventDefault();
  const k=f.dataset.form;if(S.busy)return;
  const d=S.dr;
  if(k==='course'){if(d&&d.kind==='course')await saveCourse(!!d.warn);return;}
  if(k==='addc'){if(!d||d.kind!=='addc')return;const msg=await addCourseDay(d.draft);if(msg){d.err=msg;if(S.dr===d)renderDrawer();}else if(S.dr===d){S.dr=null;render();}return;}
  if(k==='af-remp'){
    const se=findSess(f.dataset.date,f.dataset.key);if(!se||!S.teacher)return;
    const motif=String(($('#rp-motif')||{}).value||'').trim().slice(0,140), id=candId(se.key,S.teacher);
    S.pg.rp='';
    if(await affWrite(()=>col('remplacements').doc(id).set({seance:se.key,cours:se.c.id,groupe:se.grp||'',date:se.date,enseignant:S.teacher,motif,maj:new Date().toISOString()}),'Demande de remplacement envoyée')) logEv('aff','a demandé un remplacement pour la séance',sObj(se)+(motif?' — '+motif:''),se);
    return;
  }
  if(k==='sf-comp'){
    const list=[...f.querySelectorAll('input[name=comp]:checked')].map(i=>+i.value).filter(n=>!isNaN(n)).sort((x,y)=>x-y);
    await affWrite(()=>col('enseignants').doc(f.dataset.id).update({competences:list}),'Compétences enregistrées');return;
  }
  if(k==='md-add'||k==='md-save'){
    const isNew=k==='md-add', code=isNew?Math.round(+$('#md-code').value):+f.dataset.code, nom=String($('#md-nom').value||'').trim();
    if(!code||code<1){toast('Indiquez le numéro du module.','bad');return;}
    if(!nom){toast('Indiquez le nom du module.','bad');return;}
    const ok=await saveModule(code,{nom,heuresT:numOrNull($('#md-ht').value),heuresP:numOrNull($('#md-hp').value),charge:$('#md-charge').value,...($('#md-un')?{unites:numOrNull($('#md-un').value)}:{})},isNew);
    if(ok) logEv('module',isNew?`a créé le module M${code}`:`a modifié le module M${code}`,nom+($('#md-charge')&&$('#md-charge').value?' · chargé de cours : '+tName($('#md-charge').value):''));
    if(ok&&isNew){S.pg.adding='';S.pg.justAdded=String(code);openFiche('modules',String(code));}
    return;
  }
  if(k==='md-add-x'){
    const pkey=f.dataset.code+'|'+f.dataset.g, items=S.pg.pick&&S.pg.pick.key===pkey?S.pg.pick.items:[];
    const msg=await addCourseDay({groupe:f.dataset.g,module:f.dataset.code,date:$('#mx-date').value,per:$('#mx-per').value,items});
    if(msg){if(msg!=='L’enregistrement a échoué.')toast(msg,'bad');}else{S.pg.pick=null;render();}
    return;
  }
  if(k==='mc-add'){
    const code=f.dataset.code, num=String($('#mc-num').value||'').trim(), type=$('#mc-type').value, rq=numOrNull($('#mc-req').value);
    if(!num){toast('Indiquez le numéro du cours.','bad');return;}
    const ok=await editModule(code,m=>{
      if(m.cours.some(c=>String(c.num).trim().toLowerCase()===num.toLowerCase())){toast(`Le cours ${num} existe déjà dans le module M${code}.`,'bad');return false;}
      m.cours.push({id:genId('k'),num,type:COURS_TYPES.includes(type)?type:'theorie',requis:rq==null?1:Math.min(9,rq)});},'Cours ajouté au module');
    if(ok){logEv('module',`a ajouté le cours ${num} au module M${code}`,'');const i=$('#mc-num');if(i){i.value='';i.focus();}}
    return;
  }
  if(k==='me-add'){
    const code=f.dataset.code, nom=String($('#me-nom').value||'').trim(), type=$('#me-type').value;
    if(!nom){toast('Indiquez le nom de l’examen.','bad');return;}
    const ok=await editModule(code,m=>{
      if(m.examens.some(x=>String(x.nom).trim().toLowerCase()===nom.toLowerCase())){toast(`L’examen « ${nom} » existe déjà dans le module M${code}.`,'bad');return false;}
      m.examens.push({id:genId('e'),type:EXAM_T[type]?type:'t',nom});},'Examen ajouté au module');
    if(ok){logEv('module',`a ajouté l’examen « ${nom} » au module M${code}`,'');const i=$('#me-nom');if(i){i.value='';i.focus();}}
    return;
  }
  if(k==='exam'){if(d&&d.kind==='exam')await saveExam(!!d.warn);return;}
  if(k==='student'){if(d&&d.kind==='student')await saveStudent();return;}
  if(k==='acct'){if(document.activeElement&&document.activeElement.id==='ac-q')return;if(d&&d.kind==='acct')await saveAccount();return;}
  if(k==='staff'){if(d&&d.kind==='staff')await saveStaff();return;}
  if(k==='m-add-group'){
    const i=$('#m-gname'),nom=i.value.trim();if(!nom){i.focus();return;}
    if(S.data.groupes.some(g=>collator.compare(g.nom,nom)===0)){toast('Cette classe existe déjà.','bad');return;}
    const id=genId('g');i.value='';
    S.busy=true;render();const ok=await write(()=>col('groupes').doc(id).set({nom}),'Classe ajoutée');S.busy=false;
    if(ok){S.pg.adding=false;S.pg.fiche=id;S.pg.justAdded=id;S.pg.tab='eleves';}else i.value=nom;render();return;
  }
  if(k==='m-save-group'){
    const gid=f.dataset.g, nom=($('#m-gnom')||{}).value||'', desc=($('#m-gdesc')||{}).value||'';
    if(!nom.trim()){toast('Indiquez le nom de la classe.','bad');return;}
    if(S.data.groupes.some(g=>g.id!==gid&&collator.compare(g.nom,nom.trim())===0)){toast('Une autre classe porte déjà ce nom.','bad');return;}
    S.busy=true;render();await write(()=>col('groupes').doc(gid).update({nom:nom.trim(),description:desc.trim()}),'Classe enregistrée');S.busy=false;render();return;
  }
  if(k==='m-add-els'){
    const gid=f.dataset.g, t=document.getElementById('m-bulk-'+gid);if(!t)return;
    const raw=t.value, have=new Set(studentsOf(gid).map(e=>String(e.nom||'').trim().toLowerCase())), list=[];let dup=0;
    for(const o of parseStudents(raw)){const key=o.nom.trim().toLowerCase();if(have.has(key)){dup++;continue;}have.add(key);list.push(o);}
    if(!list.length){if(dup)toast(dup>1?`Ces ${dup} élèves sont déjà dans la classe.`:'Cet élève est déjà dans la classe.','bad');t.focus();return;}
    t.value='';
    const mkEl=o=>{const e={nom:o.nom.trim(),groupe:gid};if(o.numero!=null)e.numero=o.numero;if(o.courriel)e.courriel=o.courriel;if(o.telephone)e.telephone=o.telephone;return e;};
    const ok=await runAll(list.slice(0,200).map(o=>()=>col('eleves').doc(genId('el')).set(mkEl(o))),(list.length>1?`${list.length} élèves inscrits`:'Élève inscrit')+(dup?` · ${dup} déjà dans la classe`:''));
    if(!ok){const t2=document.getElementById('m-bulk-'+gid);if(t2)t2.value=raw;}
    else if(S.pg.fiche===gid){S.pg.enrol=null;render();}
    return;
  }
  if(k==='rd-new'){
    const date=$('#rd-date').value, per=$('#rd-per').value, gs=[...f.querySelectorAll('input[name=rdg]:checked')].map(i=>i.value);
    if(!date){toast('Indiquez la date de la journée de reprise.','bad');return;}
    if(!gs.length){toast('Cochez au moins une classe.','bad');return;}
    let n=0, err='';
    for(const gid of gs){const m=await addCourseDay({groupe:gid,module:'__act',titre:'Reprise',date,per,type:'reprise',quiet:true});if(m){if(!err)err=m;}else n++;}
    if(n){S.pg.rnew='';toast(`Journée de reprise créée pour ${pl(n,'classe','classes')}${err?' · '+err:''}`);render();}
    else toast(err||'La journée n’a pas pu être créée.','bad');
    return;
  }
  if(k==='p-add-res'){
    const ni=$('#p-rnom'), nom=String(ni.value||'').replace(/\s+/g,' ').trim(), type=$('#p-rtype').value==='local'?'local':'equip';
    if(!nom){ni.focus();return;}
    const c0=configDoc();
    if(c0.ressources.some(r=>String(r.nom).toLowerCase()===nom.toLowerCase())){toast(`« ${nom} » est déjà dans la liste.`,'bad');return;}
    c0.ressources.push({id:genId('r'),nom,type});
    if(await saveConfig(c0,'Ajouté à la liste')){const n2=$('#p-rnom');if(n2){n2.value='';n2.focus();}}
    return;
  }
  if(k==='cp-go'){
    const src=S.pg.cps||'', start=S.pg.cpd||'';
    if(!src||!start){toast('Choisissez la classe à copier et la première journée.','bad');return;}
    if(await copySchedule(src,f.dataset.g,start)){S.pg.cpo='';S.pg.cps='';S.pg.cpd='';render();}
    return;
  }
  if(k==='p-close'){askCloseYear(f);return;}
  if(k==='an-save'){await annSave(f,true);return;}
  for(const o of optAll()) if(o.submit&&await o.submit(k,f)) return;
  if(k==='p-save'){
    /* chaque section a son formulaire : on prend seulement les champs qu’il contient */
    const c=configDoc(), q=id=>f.querySelector('#'+id), val=id=>String(q(id).value).trim(), on=id=>q(id).checked, all=x=>[...f.querySelectorAll(x)];
    for(const [id,key] of [['p-nom','nom'],['p-court','nomCourt'],['p-resp','resp'],['p-prog','programme'],['p-adresse','adresse'],['p-tel','tel'],['p-courriel','courriel'],['p-web','web'],['p-pied','pied'],['p-sign','impSign'],['p-annee','annee']]) if(q(id)) c[key]=val(id);
    if(q('p-debut')){c.debut=val('p-debut');c.fin=val('p-fin');if(c.debut&&c.fin&&c.fin<c.debut){toast('Le dernier jour précède le premier jour de classe.','bad');return;}}
    if(q('p-seuil')){const sv=Math.round(+val('p-seuil'));c.seuil=sv>=1&&sv<=100?sv:60;}
    if(q('p-pres-ok')){const o=Math.round(+val('p-pres-ok')), w=Math.round(+val('p-pres-warn'));if(!(o>=1&&o<=100&&w>=0&&w<=o)){toast('Le seuil orange doit être sous le seuil vert (entre 0 et 100 %).','bad');return;}c.presOk=o;c.presWarn=w;}
    if(q('p-motive')) c.motivePresent=on('p-motive');
    if(q('p-retard')) c.retardPresent=on('p-retard');
    if(q('p-notes-el')) c.notesEleves=on('p-notes-el');
    if(q('p-am-d')){const m={am:{debut:val('p-am-d'),fin:val('p-am-f')},pm:{debut:val('p-pm-d'),fin:val('p-pm-f')}};
      if(!(toMin(m.am.debut)<toMin(m.am.fin)&&toMin(m.am.fin)<=toMin(m.pm.debut)&&toMin(m.pm.debut)<toMin(m.pm.fin))){toast('Les heures doivent se suivre : l’avant-midi, puis l’après-midi.','bad');return;}
      c.moments=m;}
    if(q('p-req')){const r=Math.round(+val('p-req'));c.requisDef=r>=0&&r<=9?r:1;}
    if(q('p-horizon')){const h=Math.round(+val('p-horizon'));if(!(h>=7&&h<=365)){toast('Les séances sont proposées de 7 à 365 jours à l’avance.','bad');return;}c.horizon=h;}
    if(q('p-vuecal')) c.vueCal=val('p-vuecal');
    if(q('p-menage')) c.menage=on('p-menage');
    if(all('[data-grade]').length){const gs=[];
      for(const x of all('[data-grade]')){const nom=x.value.trim().replace(/\s+/g,' ');if(!nom)continue;
        if(gs.some(g=>g.nom.toLowerCase()===nom.toLowerCase())){toast(`Le grade « ${nom} » est en double.`,'bad');return;}
        gs.push({nom,c:f.querySelector(`[data-grade-c="${x.dataset.grade}"]`).value});}
      c.grades=gs;}
    if(q('p-fonctions')){const fl=[];for(const x of val('p-fonctions').split('\n').map(y=>y.trim().replace(/\s+/g,' ').slice(0,40)).filter(Boolean)) if(!fl.some(y=>y.toLowerCase()===x.toLowerCase())) fl.push(x);
      if(!fl.length){toast('Gardez au moins une fonction.','bad');return;}c.fonctions=fl;}
    if(all('[data-perm]').length){const p=Object.assign({},c.perms||{});for(const x of all('[data-perm]')) p[x.dataset.perm]=x.checked;c.perms=p;}
    if(f.querySelector('[name=p-couleur]')){const x=f.querySelector('[name=p-couleur]:checked');c.couleur=x?x.value:'';if(c.couleur==='perso'){if(!okHex(val('p-col-hex'))){toast('Choisissez une couleur.','bad');return;}c.couleurPerso=val('p-col-hex').toUpperCase();}}
    if(q('p-vue')) c.vueDefaut=val('p-vue');
    if(q('p-ouverture')) c.ouverture=val('p-ouverture');
    if(all('[data-menu]').length) c.menuMasque=(c.menuMasque||[]).filter(k=>!f.querySelector(`[data-menu="${k}"]`)).concat(all('[data-menu]').filter(x=>!x.checked).map(x=>x.dataset.menu));
    if(all('[data-menu-nom]').length){const m=Object.assign({},c.menuNoms||{});for(const x of all('[data-menu-nom]')){const v=x.value.trim();if(v)m[x.dataset.menuNom]=v;else delete m[x.dataset.menuNom];}c.menuNoms=m;}
    if(all('[data-nf]').length){const n=Object.assign({},c.notifs||{});for(const x of all('[data-nf]')) n[x.dataset.nf]=x.checked;c.notifs=n;}
    if(q('p-imp-logo')) c.impLogo=on('p-imp-logo');
    if(q('p-imp-coord')) c.impCoord=on('p-imp-coord');
    if(q('p-imp-date')) c.impDate=on('p-imp-date');
    await saveConfig(c,'Paramètres enregistrés');return;
  }
  if(k==='p-add-conge'||k==='p-add-etape'){
    const pre=k==='p-add-conge'?'c':'e', n=$('#p-'+pre+'nom'),a=$('#p-'+pre+'du'),b=$('#p-'+pre+'au');
    const nom=n.value.trim()||(pre==='c'?'Congé':'Étape'),du=a.value,au=b.value||(pre==='c'?a.value:'');
    if(!du){a.focus();toast('Indiquez la date de début.','bad');return;}
    if(pre==='e'&&!au){b.focus();toast('Indiquez la date de fin de l’étape.','bad');return;}
    if(au<du){toast('La date de fin précède la date de début.','bad');return;}
    const c=configDoc();c[pre==='c'?'conges':'etapes'].push({nom,du,au});
    n.value='';a.value='';b.value='';
    const ok=await saveConfig(c,pre==='c'?'Congé ajouté':'Étape ajoutée');
    if(!ok){const n2=$('#p-'+pre+'nom'),a2=$('#p-'+pre+'du'),b2=$('#p-'+pre+'au');if(n2){n2.value=nom;a2.value=du;b2.value=au;}}
  }
});
document.addEventListener('input',e=>{
  const t=e.target;
  /* annonce en cours d’écriture : modèle, aperçu, brouillon gardé si la page se redessine */
  {const f=t.closest&&t.closest('[data-form=an-save]');if(f){if(t.id==='an-modele')annModele(f,t.value);annPreview(f);S.pg.adraft=Object.assign(annFromForm(f),{_for:S.pg.aed+'|'+(S.pg.adup||'')});return;}}
  /* Paramètres : une couleur choisie librement coche « Autre » ; la pastille d’un grade suit sa couleur */
  if(t.id==='p-col-hex'){const r=$('#p-col-perso');if(r)r.checked=true;return;}
  if(t.dataset&&t.dataset.gradeC!=null){const sw=t.closest('.ps-grade').querySelector('.ps-gs');if(sw)sw.style.background=(GRADE_C.find(x=>x[0]===t.value)||GRADE_C[4])[2];return;}
  if(t.id==='ac-q'&&S.dr&&S.dr.kind==='acct'){
    const d=S.dr, q=t.value.trim();d.q=t.value;
    if(!q||!USER){d.hits=[];renderDrawer();return;}
    USER.search(q).then(h=>{if(S.dr===d&&d.q.trim()===q){d.hits=h||[];for(const p of d.hits)PROF[p.id]=p;renderDrawer();}}).catch(()=>{});
    return;
  }
  if(t.id==='s-q'){S.pg.q=t.value;render();return;}
  for(const o of optAll()) if(o.input&&o.input(t)) return;

  if(t.id==='jr-q'){S.pg.jq=t.value;S.pg.jl='';render();return;}
  /* note en % d’un élève : elle inscrit le résultat selon le seuil de réussite */
  if(t.dataset&&t.dataset.xn&&S.dr&&S.dr.kind==='exam'){
    const dx=S.dr, el=t.dataset.xn, r=dx.draft.resultats||(dx.draft.resultats={}), p=dx.draft.pct||(dx.draft.pct={}), v=t.value.trim();
    if(v===''){if(t.validity&&t.validity.badInput)return;delete p[el];}
    else if(!isNaN(+v)){const n=Math.max(0,Math.min(100,+v));p[el]=n;r[el]=n>=seuil()?'reussi':'echec';}
    renderDrawer();return;
  }
  const d=S.dr, f=t.dataset&&t.dataset.f;
  if(!d||!f)return;
  if(d.kind==='course'){
    if(t.dataset.i!=null){const s=d.draft.creneaux[+t.dataset.i];if(s)s[f]=t.value;}else d.draft[f]=t.value;
    if(f==='titre'){const k=comps().find(x=>x.nom.toLowerCase()===t.value.trim().toLowerCase());if(k&&!d.draft.code){d.draft.code='M'+k.code;d.draft.couleur=(+k.code)%8;if(k.heures&&!d.draft.heures)d.draft.heures=String(k.heures);renderDrawer();}}
    if(d.err||d.warn){d.err='';d.warn=null;renderDrawer();}
  }else if(d.kind==='addc'){d.draft[f]=t.value;if(f==='module')d.draft.items=[];if(f==='module'||f==='groupe'||f==='date'||d.err){d.err='';renderDrawer();const again=document.getElementById(t.id);if(again&&again!==t&&t.tagName==='INPUT'&&t.type!=='date'){again.focus();}}}
  else if(d.kind==='att'&&f==='note'){d.draft.note=t.value;if(!d.dirty){d.dirty=true;renderDrawer();}}
  else if(d.kind==='exam'){
    d.draft[f]=t.value;
    if(f==='cours'){fillExamFromCourse(d.draft,true);d.err='';d.warn=null;renderDrawer();}
    else if(f==='date'){if(d.draft.cours)fillExamFromCourse(d.draft,false);d.err='';d.warn=null;renderDrawer();}
    else if(d.err||d.warn){d.err='';d.warn=null;renderDrawer();}
  }else if(d.kind==='student'||d.kind==='staff'){d.draft[f]=t.value;if(d.err){d.err='';renderDrawer();}}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  for(const o of optAll()) if(o.change&&await o.change(t)) return;
  /* reprises : une note en % inscrit l’issue selon le seuil ; ajout d’un module à une journée de reprise */
  if(t.dataset&&t.dataset.rpn){const v=t.value.trim();if(v===''||isNaN(+v))return;const n=Math.max(0,Math.min(100,+v));await setRetake(t.dataset.key,t.dataset.el,n>=seuil(),t.dataset.date||'',n);return;}
  if(t.dataset&&t.dataset.rd==='add'){if(t.value)await repModules(t.dataset.date,t.value,true);return;}
  /* locaux et équipements : d’une séance (pour elle seule), ou d’un cours du module (pour toutes les classes) */
  if(t.dataset&&t.dataset.rs){
    const se=findSess(t.dataset.date,t.dataset.key);if(!se)return;
    const ids=new Set(ressOf(se));if(t.checked)ids.add(t.value);else ids.delete(t.value);
    await saveSessRess(se,[...ids]);return;
  }
  if(t.dataset&&t.dataset.mcr){
    const cid=t.dataset.id, rid=t.value, on=t.checked;
    await editModule(t.dataset.code,m=>{const c=m.cours.find(x=>x.id===cid);if(!c)return false;const set=new Set(c.ress||[]);if(on)set.add(rid);else set.delete(rid);c.ress=[...set];},'Locaux et équipements du cours enregistrés');return;
  }
  /* liste d’élèves lue d’un fichier : elle arrive dans la zone de texte, à vérifier avant d’inscrire */
  if(t.dataset&&t.dataset.imp&&t.files){
    const f0=t.files[0], ta=document.getElementById('m-bulk-'+t.dataset.imp);
    if(!f0||!ta) return;
    if(/\.(xlsx?|xlsm|ods|numbers)$/i.test(f0.name)){t.value='';toast('Un classeur Excel ne se lit pas directement : enregistrez la feuille en CSV, ou copiez ses cellules et collez-les ici.','bad');return;}
    if(f0.size>1e6){t.value='';toast('Ce fichier est trop gros pour une liste d’élèves.','bad');return;}
    let txt='';try{txt=await readTextFile(f0);}catch(e){toast('Ce fichier n’a pas pu être lu.','bad');return;}
    t.value='';
    const n=parseStudents(txt).length;
    if(!n){toast('Aucun élève reconnu dans ce fichier.','bad');return;}
    ta.value=txt.replace(/^\uFEFF/,'').trim();ta.focus();
    toast(`${pl(n,'élève reconnu','élèves reconnus')} dans ${f0.name}. Vérifiez la liste, puis Inscrire.`);return;
  }
  /* copie d’horaire : classe à copier et première journée */
  if(t.dataset&&t.dataset.cp){S.pg[t.dataset.cp==='src'?'cps':'cpd']=t.value;render();return;}
  /* fenêtre « Imprimer » : la semaine (ramenée au lundi) et pour qui */
  if(t.dataset&&t.dataset.pr&&S.dr&&S.dr.kind==='print'){
    const dp=S.dr;
    if(t.dataset.pr==='week'){if(t.value)dp.week=iso(monday(parse(t.value)));}
    else{dp.g=t.value.startsWith('g:')?t.value.slice(2):'';dp.t=t.value.startsWith('e:')?t.value.slice(2):'';}
    renderDrawer();return;
  }
  /* cours et examens cochés pour composer une séance (fenêtre « Ajouter une séance » ou fiche du module) */
  if(t.dataset&&t.dataset.pick){
    const v=t.dataset.pick, tog=a=>{const i=a.indexOf(v);if(t.checked&&i<0)a.push(v);else if(!t.checked&&i>=0)a.splice(i,1);};
    if(S.dr&&S.dr.kind==='addc'){tog(S.dr.draft.items||(S.dr.draft.items=[]));if(S.dr.err){S.dr.err='';renderDrawer();}return;}
    const key=t.dataset.key||'';if(!S.pg.pick||S.pg.pick.key!==key)S.pg.pick={key,items:[]};tog(S.pg.pick.items);return;
  }
  if(t.dataset&&t.dataset.gp){
    const gid=t.dataset.gp, v=t.value;if(S.busy)return;
    S.busy=true;render();
    await write(()=>col('groupes').doc(gid).update({principal:v}),v?`${tName(v)} est enseignant principal de ${gName(gid)}`:`${gName(gid)} n’a plus de enseignant principal`);
    S.busy=false;render();return;
  }
  if(t.id==='ac-ref'&&S.dr&&S.dr.kind==='acct'){S.dr.draft.ref=t.value;S.dr.err='';renderDrawer();return;}
  if(t.id==='pf-who'){if(S.role==='teacher')S.teacher=t.value;else{S.student=t.value;const e=byId(S.data.eleves,t.value);if(e)S.group=e.groupe;}savePrefs();render();return;}
  if(t.id==='f-filtre'){S.filtre=t.value;savePrefs();render();}
  else if(t.id==='sel-teacher'){S.teacher=t.value;savePrefs();render();}
  else if(t.id==='sel-group'){S.group=t.value;savePrefs();render();}
  else if(t.id==='s-g'||t.id==='x-g'){S.pg.g=t.value;render();}
  else if(t.id==='s-ff'||t.id==='s-so'){S.pg[t.id.slice(2)]=t.value;render();}
  else if(t.dataset&&t.dataset.assign){const id=t.dataset.assign,v=t.value,c0=byId(S.data.cours,id),up={enseignant:v};
    /* le nouvel enseignant vaut à partir de maintenant : les séances déjà données restent au précédent (heures, paie) */
    if(c0&&!modOf(c0)&&(c0.enseignant||'')!==v){const h=ensHistAdd(c0.ensHist,c0.enseignant||'',v,s=>s.c.id===id);if(h)up.ensHist=h;else if(c0.ensHist)up.ensHist=null;}
    S.busy=true;render();await write(()=>col('cours').doc(id).update(up),v?W('Responsable assigné','Enseignant assigné'):W('Activité sans responsable','Cours à assigner'));S.busy=false;render();}
  else if(t.name==='c-color'&&S.dr&&S.dr.kind==='course'){S.dr.draft.couleur=+t.value;}
  else if(t.dataset&&t.dataset.slotp!=null&&S.dr&&S.dr.kind==='course'){
    const sl=S.dr.draft.creneaux[+t.dataset.slotp];if(!sl)return;
    if(t.value==='autre')sl.custom=true;else{const p=PERIODES.find(x=>x.k===t.value);sl.custom=false;sl.debut=p.debut;sl.fin=p.fin;}
    S.dr.err='';S.dr.warn=null;renderDrawer();
  }
  else if(t.dataset&&t.dataset.af==='assign'){
    const se=findSess(t.dataset.date,t.dataset.key);if(!se||!t.value)return;
    const tv=t.value;
    if(await affSetStatus(se,tv,'approuve',`${tName(tv)} est attribué à ${W('cette séance','ce cours')}`,{par:'admin'})) logEv('aff',`a attribué ${tName(tv)} à la séance`,sObj(se),se);
  }
  else if(t.dataset&&t.dataset.mc==='type'){
    /* le type d’un cours du module : les séances de toutes les classes suivent */
    const id=t.dataset.id, code=t.dataset.code, v=t.value;
    if(!await editModule(code,m=>{const c=m.cours.find(x=>x.id===id);if(!c||c.type===v)return false;c.type=v;},'Type du cours modifié'))return;
    await syncSeances(code,x=>{if((x.cours||[])[0]!==id||(x.examens||[]).length)return false;const tg=withAct(x.tags,v);if(JSON.stringify(tg)===JSON.stringify(x.tags||[]))return false;x.tags=tg;return true;});
  }
  else if(t.dataset&&t.dataset.me==='type'){
    const id=t.dataset.id, code=t.dataset.code, v=t.value;if(!EXAM_T[v])return;
    if(!await editModule(code,m=>{const x=m.examens.find(y=>y.id===id);if(!x||x.type===v)return false;x.type=v;},'Type de l’examen modifié'))return;
    await syncSeances(code,x=>{if((x.examens||[])[0]!==id)return false;const tg=withAct(x.tags,v==='t'?'examen-t':'examen-p');if(JSON.stringify(tg)===JSON.stringify(x.tags||[]))return false;x.tags=tg;return true;});
  }
  else if(t.dataset&&t.dataset.mod==='type'){
    const c0=byId(S.data.cours,t.dataset.c);if(!c0||S.busy)return;
    const doc=courseDoc(c0), x=doc.extras.find(e=>e.id===t.dataset.x);if(!x)return;
    x.tags=withAct(x.tags,t.value);
    await affWrite(()=>putCours(c0.id,doc),'Type de la séance modifié');
  }
  else if(t.id==='x-per'&&S.dr&&S.dr.kind==='exam'){const dx=S.dr;if(t.value==='autre')dx.customT=true;else{const p=PERIODES.find(y=>y.k===t.value);dx.customT=false;dx.draft.debut=p.debut;dx.draft.fin=p.fin;}dx.err='';dx.warn=null;renderDrawer();}
  else if(t.id==='af-hz'){S.pg.hz=t.value;S.pg.lim='';render();}
  else if(t.id==='md-g'){S.pg.mg=t.value;S.pg.askx='';S.pg.pick=null;render();}
  else if(t.dataset&&t.dataset.sb&&S.dr&&S.dr.kind==='course'&&S.dr.sess&&!S.busy){
    const d=S.dr, se=findSess(d.sess.date,d.sess.key);if(!se)return;
    if(t.dataset.sb==='menage'){await setChoreDay(se.grp,se.date,t.checked);return;}
    if(!se.extra)return;
    if(t.dataset.sb==='per'&&t.value==='autre'){openMove(se.key,se.date,se.date,null);return;}
    const c=byId(S.data.cours,se.c.id);if(!c)return;
    const doc=courseDoc(c), x=doc.extras.find(e=>e.id===se.extra.id);if(!x)return;
    if(t.dataset.sb==='per'){const p=PERIODES.find(y=>y.k===t.value);x.debut=p.debut;x.fin=p.fin;}
    else x.tags=withAct(x.tags,t.value);
    S.busy=true;renderDrawer();await write(()=>putCours(c.id,doc),acad()?'Séance modifiée':'Cours modifié');S.busy=false;render();
  }
  else if(t.id==='c-nom-sel'&&S.dr&&S.dr.kind==='course'){
    const d=S.dr,f=d.draft;d.err='';d.warn=null;
    if(t.value==='__autre'){d.customName=true;if(comps().some(k=>k.nom===f.titre))f.titre='';renderDrawer();const i=$('#c-titre');if(i)i.focus();}
    else if(t.value===''){d.customName=false;f.titre='';renderDrawer();}
    else{const k=comps().find(x=>String(x.code)===t.value);if(k){d.customName=false;f.titre=k.nom;f.code='M'+k.code;f.couleur=(+k.code)%8;if(k.heures)f.heures=String(k.heures);}renderDrawer();}
  }
  else if(S.dr&&S.dr.kind==='move'&&(t.name==='mv-scope'||t.dataset.mv)){if(t.name==='mv-scope')S.dr.scope=t.value;else S.dr[t.dataset.mv]=t.value;S.dr.err='';renderDrawer();}
});
$('#scrim').addEventListener('click',()=>closeDrawer());
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('xm-row')&&e.target.dataset.act){e.preventDefault();e.target.click();return;}
  if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('st-row')){e.preventDefault();openFiche('eleves',e.target.dataset.id);return;}
  if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('cl-row')){e.preventDefault();openFiche('classes',e.target.dataset.id);return;}
  if(e.key==='Escape'&&DRAG){e.preventDefault();endDrag(false);return;}
  if(e.key==='Escape'&&S.dr){e.preventDefault();closeDrawer();return;}
  if(!S.dr&&S.pg&&S.pg.fiche&&(S.page==='eleves'||S.page==='personnel'||S.page==='classes'||S.page==='modules')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|SELECT|TEXTAREA)$/.test((e.target&&e.target.tagName)||'')){
    if(e.key==='ArrowLeft'){e.preventDefault();ficheStep(-1);return;}
    if(e.key==='ArrowRight'){e.preventDefault();ficheStep(1);return;}
    if(e.key==='Escape'){e.preventDefault();closeFiche();return;}
  }
  if(S.dr||S.page!=='calendar'||e.altKey||e.ctrlKey||e.metaKey) return;
  if(/^(INPUT|SELECT|TEXTAREA)$/.test((e.target&&e.target.tagName)||'')) return;
  if(e.key==='ArrowLeft'&&!e.shiftKey){e.preventDefault();if(dayMode())stepDay(-1);else setWeek(addDays(S.week,-7));}
  else if(e.key==='ArrowRight'&&!e.shiftKey){e.preventDefault();if(dayMode())stepDay(1);else setWeek(addDays(S.week,7));}
  else if((e.key==='+'||e.key==='=')&&S.compact){S.compact=false;savePrefs();render();}
  else if((e.key==='-'||e.key==='_')&&!S.compact){S.compact=true;savePrefs();render();}
});

/* ---------- Espace élève : ses styles (dans son ombre, voir 27-eleve.js) ----------
   Repris de la démo « PompierNote Élève » (Examens : la mise en page A, comme l’accueil). Clair seulement. */
const EE_CSS=`[hidden]{display:none!important}
/* Espace élève de PompierNote, toute la largeur : bandeau marine (comme le menu du site), onglets avec la pastille rouge du site,
   grille de 12 colonnes qui passe en une colonne sur téléphone (les onglets descendent alors en bas). Couleurs du site de base. Clair seulement. */
:host{display:block;
  --marine:#0E1A2B; --marine-2:#162539; --marine-3:#1F2E44; --sur-marine:#E9EEF5; --sur-marine-2:#B9C4D3; --sur-marine-3:#8D9AAE;
  --bg:#F3F5F8; --surface:#FFFFFF; --surface-2:#F8FAFC; --line:#E3E8EF; --line-2:#EDF1F6; --line-strong:#CBD4E0;
  --ink:#0E1A2B; --ink-2:#334256; --muted:#596880;
  --rouge:#C62F2A; --rouge-fonce:#AD2722; --rose:#F3A19D;
  --ok:#17784E; --ok-bg:#DDF5E8; --warn:#93580C; --warn-bg:#FFEDCC; --bad:#B42F3A; --bad-bg:#FDE3E4; --info:#245C9A; --info-bg:#DFEBFC; --off:#5A6676; --off-bg:#E7EAEE;
  --serie:#2F5A8F; --piste:#DCE4F0;
  --ambre-fond:#FFF7EA; --ambre-ligne:#F1DDB9; --bleu-fond:#F1F6FD; --bleu-ligne:#D8E4F5;
  --c-present:#3E9C6B; --c-retard:#B8740F; --c-motive:#4B7BC4; --c-absent:#C24A52; --c-nonpris:#E3E8EF;
  --f-titre:"Barlow Condensed","Arial Narrow",system-ui,sans-serif;
  --f-texte:"Barlow",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  --r:14px; --gout:clamp(0px,1.6vw,24px); --onglets:70px;
  color-scheme:light;
}
.k0{--card:#EDF4FE;--chip:#DCEAFD;--chip-ink:#275F9D;--bar:#7AA9E3}
.k1{--card:#FFF6E6;--chip:#FFEBC7;--chip-ink:#995D12;--bar:#E5A84B}
.k2{--card:#F5EFFE;--chip:#EADCFC;--chip-ink:#7043A5;--bar:#A982DB}
.k3{--card:#FDF0F6;--chip:#FBDCEC;--chip-ink:#A3326B;--bar:#DA7BA8}
.k4{--card:#F8F6E8;--chip:#F0EAC2;--chip-ink:#6F6311;--bar:#C2B04A}
.k5{--card:#EBF8F6;--chip:#D2F1EC;--chip-ink:#146C62;--bar:#4DB3A5}
.k6{--card:#EDF9F2;--chip:#D7F6E6;--chip-ink:#1C7951;--bar:#56B486}
.k7{--card:#F0F3F8;--chip:#E1E7F2;--chip-ink:#4B6185;--bar:#9AA8BD}
*{box-sizing:border-box}
.ee{margin:0;min-height:100vh;background:var(--bg);color:var(--ink);font:1rem/1.45 var(--f-texte);-webkit-text-size-adjust:100%;
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));
  padding-bottom:calc(var(--onglets) + 28px + env(safe-area-inset-bottom,0px))}
button{font:inherit;color:inherit;cursor:pointer}
h1,h2,h3{margin:0;text-wrap:balance}
p{margin:0}
:focus-visible{outline:3px solid #2563EB;outline-offset:2px;border-radius:6px}
.ic{width:20px;height:20px;flex:none}
.tnum{font-variant-numeric:tabular-nums}

/* ---------- bandeau marine ---------- */
.bandeau{margin:0 calc(-1 * max(16px,env(safe-area-inset-right,0px))) 0 calc(-1 * max(16px,env(safe-area-inset-left,0px)));
  padding:0 calc(max(16px,env(safe-area-inset-right,0px)) + var(--gout)) 0 calc(max(16px,env(safe-area-inset-left,0px)) + var(--gout));background:var(--marine);color:var(--sur-marine)}
.bandeau-in{display:flex;align-items:center;gap:14px;min-height:64px}
.marque{display:flex;align-items:center;gap:10px;color:#FFFFFF}
.marque img{width:34px;height:34px}
.marque b{font:700 1.25rem/1 var(--f-titre);letter-spacing:.01em}
.marque b i{font-style:normal;color:var(--rose)}
.marque small{display:block;margin-top:2px;color:var(--sur-marine-3);font-size:.75rem;letter-spacing:.06em;text-transform:uppercase}
.qui{margin-left:auto;display:flex;align-items:center;gap:10px}
.qui .date{color:var(--sur-marine-2);font-size:.9375rem}
.qui .av{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--rouge);color:#FFFFFF;font:700 .9375rem var(--f-texte)}
.qui .nom{color:#FFFFFF;font-weight:600}
.demo{padding:2px 8px;border-radius:999px;background:var(--marine-3);color:var(--sur-marine-2);font-size:.75rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase}

/* ---------- onglets : dans le bandeau (ordinateur), en bas (téléphone) ---------- */
.onglets{display:flex;gap:4px;padding:0 0 10px}
.onglets button{position:relative;display:flex;align-items:center;gap:8px;height:40px;padding:0 14px;border:0;border-radius:10px;background:none;color:var(--sur-marine-2);font-weight:600}
.pastille{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--rouge);color:#FFFFFF;font:700 .75rem/1 var(--f-texte)}
.onglets button[aria-current="page"] .pastille{background:#FFFFFF;color:var(--rouge-fonce)}
.onglets button:hover{background:var(--marine-2);color:#FFFFFF}
.onglets button[aria-current="page"]{background:var(--rouge);color:#FFFFFF;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}

/* ---------- page ---------- */
.page{padding:22px var(--gout) 8px;display:flex;flex-direction:column;gap:20px}
.titre{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:10px 24px}
.titre h1{font:700 2.25rem/1.05 var(--f-titre);letter-spacing:.005em}
.titre .sous{color:var(--ink-2);margin-top:4px}
.grille{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:18px;align-items:start}
.s3{grid-column:span 3}.s4{grid-column:span 4}.s5{grid-column:span 5}.s6{grid-column:span 6}.s7{grid-column:span 7}.s8{grid-column:span 8}.s12{grid-column:span 12}
.carte{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);min-width:0}
.carte>h2,.carte .ent h2{font:700 1.25rem/1.15 var(--f-titre);letter-spacing:.01em}
.carte>h2{padding:16px 18px 0}
.ent{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px 0}
.ent small{color:var(--muted);font-size:.875rem}
.corps{padding:12px 18px 18px}
.liste{list-style:none;margin:0;padding:0}
.liste>li+li{border-top:1px solid var(--line-2)}
.ligne{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;padding:11px 18px;border:0;background:none;text-align:left}
button.ligne:hover{background:var(--surface-2)}
.ligne .t{display:block;font-weight:600;line-height:1.25}
.ligne .s{display:block;color:var(--muted);font-size:.875rem;margin-top:1px}
.vide{padding:14px 18px;color:var(--muted)}
.code{display:inline-grid;place-items:center;min-width:44px;height:40px;padding:0 6px;border-radius:10px;background:var(--chip,var(--off-bg));color:var(--chip-ink,var(--ink));font:700 1rem/1 var(--f-titre)}
.code.exam{background:var(--bad-bg);color:var(--bad)}
.code.neutre{background:var(--off-bg);color:var(--ink-2)}
.puce{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;font-size:.8125rem;font-weight:600;white-space:nowrap;background:var(--off-bg);color:var(--off)}
.puce.ok{background:var(--ok-bg);color:var(--ok)} .puce.warn{background:var(--warn-bg);color:var(--warn)} .puce.bad{background:var(--bad-bg);color:var(--bad)} .puce.info{background:var(--info-bg);color:var(--info)}
.puce.rouge{background:var(--rouge);color:#FFFFFF}

/* tuiles de chiffres */
.tuiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.tuile{padding:16px 18px;display:flex;flex-direction:column;gap:4px}
.tuile .lbl{color:var(--muted);font-size:.875rem;font-weight:500}
.tuile .val{font:600 2rem/1.05 var(--f-texte);letter-spacing:-.01em}
.tuile .val small{font-size:1rem;font-weight:500;color:var(--muted);margin-left:4px}
.tuile .det{color:var(--ink-2);font-size:.875rem}
button.tuile{border:1px solid var(--line);text-align:left;background:var(--surface)}
button.tuile:hover{border-color:var(--line-strong)}

/* jauges (une teinte, piste plus pâle de la même) */
.jauge{height:8px;border-radius:999px;background:var(--piste);overflow:hidden}
.jauge>span{display:block;height:100%;border-radius:999px;background:var(--serie)}
.jauge.ok>span{background:var(--ok)}

/* ---------- carte du jour (marine, la seule sombre de la page) ---------- */
.jour{background:var(--marine);color:var(--sur-marine);border-color:var(--marine)}
.jour .ent h2{color:#FFFFFF}
.jour .ent small{color:var(--sur-marine-2)}
.seance-j{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;width:100%;padding:14px 18px 18px;border:0;background:none;color:inherit;text-align:left}
.seance-j+.seance-j{border-top:1px solid var(--marine-3)}
.seance-j:hover{background:var(--marine-2)}
.seance-j .heure{grid-row:span 3;display:flex;flex-direction:column;gap:2px;min-width:64px;font:700 1.75rem/1 var(--f-titre);color:#FFFFFF}
.seance-j .heure small{font:500 .875rem var(--f-texte);color:var(--sur-marine-2)}
.seance-j h3{font:700 1.75rem/1.1 var(--f-titre);color:#FFFFFF}
.seance-j h3 span{color:var(--rose)}
.seance-j .detail{color:var(--sur-marine-2)}
.seance-j .etis{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.seance-j .etis .puce{background:var(--marine-3);color:var(--sur-marine)}
.seance-j .etis .puce.rouge{background:var(--rouge);color:#FFFFFF}
.jour .rien{padding:14px 18px 20px;font:600 1.5rem/1.2 var(--f-titre);color:#FFFFFF}
.jour .rien small{display:block;margin-top:4px;font:400 1rem var(--f-texte);color:var(--sur-marine-2)}

/* ---------- semaine ---------- */
.sem{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.sj{display:flex;flex-direction:column;gap:6px;min-width:0}
.sj>h3{display:flex;align-items:baseline;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:10px;background:var(--surface-2);border-top:3px solid transparent;font:700 1rem/1.1 var(--f-titre);color:var(--ink-2)}
.sj.auj>h3{border-top-color:var(--rouge);color:var(--ink);background:var(--surface)}
.sj.passe>h3{color:var(--muted)}
.cc{display:flex;flex-direction:column;gap:2px;width:100%;padding:8px 10px;border:1px solid transparent;border-left:4px solid var(--bar,#9AA8BD);border-radius:10px;background:var(--card,#F0F3F8);text-align:left;min-width:0}
.cc:hover{border-color:var(--line-strong);border-left-color:var(--bar,#9AA8BD)}
.cc .h{font-size:.8125rem;font-weight:600;color:var(--chip-ink,var(--ink-2))}
.cc .n{font-weight:700;line-height:1.2;color:var(--ink)}
.cc .n b{color:var(--chip-ink)}
.cc .m{font-size:.8125rem;color:var(--ink-2)}
.cc.exam{--card:#FFF0F1;--bar:#E26A70;--chip-ink:#B1353F}
.cc .p{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.cc.annule .n{text-decoration:line-through;color:var(--muted)}
.sj .conge{padding:10px;border-radius:10px;border:1px dashed var(--line-strong);color:var(--muted);font-size:.875rem}
.sj .rien{padding:10px;color:var(--muted);font-size:.875rem}

/* ---------- contrôles de l’horaire ---------- */
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.nav{width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.nav:hover{border-color:var(--line-strong)}
.periode{min-width:12ch;text-align:center;font:700 1.25rem/1 var(--f-titre)}
.seg{display:inline-flex;padding:3px;gap:3px;border-radius:10px;background:var(--line-2)}
.seg button{height:34px;padding:0 14px;border:0;border-radius:8px;background:none;color:var(--ink-2);font-weight:600}
.seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(14,26,43,.12)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:var(--surface);font-weight:600}
.btn:hover{border-color:var(--line-strong)}
.btn.primaire{background:var(--rouge);border-color:var(--rouge);color:#FFFFFF}
.btn.primaire:hover{background:var(--rouge-fonce)}

/* mois */
.mois{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.mois .ent-j{padding:4px 8px;color:var(--muted);font-size:.8125rem;font-weight:600;text-transform:uppercase;letter-spacing:.04em}
.mj{min-height:92px;display:flex;flex-direction:column;gap:4px;padding:6px 8px;border:1px solid var(--line);border-radius:10px;background:var(--surface);text-align:left;min-width:0}
.mj:hover{border-color:var(--line-strong)}
.mj .d{font-weight:700;font-size:.9375rem}
.mj.hors{background:transparent;border-style:dashed;color:var(--muted)}
.mj.auj{border-color:var(--rouge);box-shadow:inset 0 3px 0 var(--rouge)}
.mj .mc{display:flex;flex-wrap:wrap;gap:4px}
.mj .mc span{padding:1px 6px;border-radius:6px;background:var(--chip);color:var(--chip-ink);font:700 .8125rem/1.3 var(--f-titre)}
.mj .mc span.exam{background:var(--bad-bg);color:var(--bad)}
.mj .cg{font-size:.75rem;color:var(--muted);line-height:1.2}

/* bulle d’information (calendrier des présences) */
.bulle{position:absolute;pointer-events:none;z-index:5;min-width:150px;padding:8px 12px;border-radius:10px;background:var(--marine);color:var(--sur-marine);box-shadow:0 10px 24px rgba(14,26,43,.25);font-size:.875rem}
.bulle strong{display:block;font-size:1.125rem;color:#FFFFFF}

/* calendrier des présences */
.cal{display:grid;grid-auto-flow:column;grid-template-rows:auto repeat(5,16px);grid-auto-columns:16px;gap:4px;padding:6px 0 4px}
.cal .mo{grid-row:1;font-size:.75rem;color:var(--muted);white-space:nowrap}
.cal .jl{font-size:.75rem;color:var(--muted);line-height:16px;width:16px}
.cal i{display:block;width:16px;height:16px;border-radius:4px;background:var(--c-nonpris);outline:none}
.cal i.P{background:var(--c-present)} .cal i.R{background:var(--c-retard)} .cal i.M{background:var(--c-motive)} .cal i.A{background:var(--c-absent)}
.cal i.cg{background:transparent;border:1px dashed var(--line-strong)}
.cal i.x{visibility:hidden}
.cal i[tabindex]:hover,.cal i[tabindex]:focus{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--ink-2)}
.cal-wrap{overflow-x:auto;padding-bottom:4px}
.legende{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;color:var(--ink-2);font-size:.8125rem}
.legende span{display:inline-flex;align-items:center;gap:6px}
.legende i{width:12px;height:12px;border-radius:3px;display:inline-block;background:var(--c-nonpris)}
.legende i.P{background:var(--c-present)} .legende i.R{background:var(--c-retard)} .legende i.M{background:var(--c-motive)} .legende i.A{background:var(--c-absent)} .legende i.cg{background:transparent;border:1px dashed var(--line-strong)}

/* modules */
.mod-l{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(90px,140px) auto;align-items:center;gap:12px;width:100%;padding:10px 18px;border:0;background:none;text-align:left}
.mod-l:hover{background:var(--surface-2)}
.mod-l .h{font-size:.8125rem;color:var(--muted);margin-top:3px;text-align:right}

/* fiche d’identité */
.ident{display:flex;flex-direction:column;gap:14px;padding:18px}
.ident .haut{display:flex;align-items:center;gap:14px}
.ident .avatar{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--marine);color:#FFFFFF;font:700 1.5rem var(--f-titre)}
.ident h2{font:700 1.625rem/1.1 var(--f-titre)}
.ident .haut p{color:var(--ink-2)}
.kv{display:grid;grid-template-columns:minmax(7rem,auto) minmax(0,1fr);gap:8px 14px;margin:0}
.kv dt{color:var(--muted);font-size:.875rem;padding-top:1px}
.kv dd{margin:0;font-weight:600;min-width:0;overflow-wrap:anywhere}
.coord span{user-select:all}

/* ---------- feuille de détail ---------- */
.voile{position:fixed;inset:0;z-index:30;background:rgba(14,26,43,.45)}
.feuille{position:fixed;z-index:31;left:50%;top:8vh;transform:translateX(-50%);width:min(620px,calc(100% - 32px));max-height:84vh;overflow-y:auto;background:var(--surface);border-radius:18px;
  padding:18px 20px 20px;box-shadow:0 24px 64px rgba(14,26,43,.3);animation:apparait .18s ease-out}
@keyframes apparait{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translateX(-50%)}}
.feuille .haut{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.feuille h2{font:700 1.75rem/1.1 var(--f-titre)}
.feuille .haut p{color:var(--muted);margin-top:2px}
.fermer{width:40px;height:40px;flex:none;display:grid;place-items:center;border:0;border-radius:10px;background:var(--line-2)}
.feuille .remarque{margin-top:14px;padding:12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line);color:var(--ink-2)}
.feuille .liste{margin:12px -20px 0;border-top:1px solid var(--line-2)}
.feuille .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.pied{color:var(--muted);font-size:.8125rem;text-align:center;padding-block:4px}
.feuille.large{width:min(880px,calc(100% - 32px))}

/* ---------- ajouts : actions de l’élève ---------- */
.sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ic.petit{width:16px;height:16px}
a{color:var(--info);text-underline-offset:2px}
.ok-t{color:var(--ok)} .bad-t{color:var(--bad)}
.ent-act{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.voir-passes{display:none;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;border:1px dashed var(--line-strong);border-radius:10px;background:none;color:var(--ink-2);font-weight:600}
.carte.avis{border-left:4px solid var(--warn)}
.corps-p{padding:6px 18px 0;color:var(--ink-2)}
.sous-t{margin-top:18px;margin-bottom:6px;font:700 1.125rem/1.2 var(--f-titre);letter-spacing:.01em}
.lbl-champ{display:block;font-weight:600;margin-bottom:6px}
.sel{height:40px;max-width:100%;padding:0 10px;border:1px solid var(--line-strong);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit}
/* signature d’une évaluation */
.resume{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.etapes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.etapes li{display:flex;align-items:flex-start;gap:10px}
.etapes li .ic{margin-top:3px}
.etapes .fait .ic{color:var(--ok)} .etapes .manque .ic{color:var(--bad)} .etapes .manque{font-weight:600}
.confirm{display:flex;align-items:center;gap:8px;margin-top:14px;padding:12px;border-radius:10px;background:var(--ok-bg);color:var(--ok);font-weight:600}
/* présence par code */
.code-in{width:min(100%,12ch);height:52px;padding:0 12px;border:1px solid var(--line-strong);border-radius:10px;background:var(--surface);color:var(--ink);font:700 1.5rem/1 var(--f-titre);letter-spacing:.18em;text-transform:uppercase}
.code-in[aria-invalid="true"]{border-color:var(--bad)}
.aide{margin-top:8px;color:var(--ink-2);font-size:.9375rem}
.erreur{margin-top:8px;color:var(--bad);font-weight:600}
.note-demo{margin-top:10px;color:var(--muted);font-size:.8125rem}
/* examen blanc */
.q-tete{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 12px;color:var(--ink-2)}
.chrono{font:700 1.375rem/1 var(--f-titre);color:var(--ink)}
.chrono.urgent{color:var(--bad)}
.qf{margin:12px 0 0;padding:0;border:0;min-width:0}
.qf legend,.q-txt{padding:0;margin:12px 0;font-weight:600;font-size:1.125rem;line-height:1.35}
.qf legend{margin-top:0}
.opt{display:grid;grid-template-columns:auto auto minmax(0,1fr);align-items:center;gap:10px;padding:11px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer}
.opt+.opt{margin-top:8px}
.opt:hover{border-color:var(--line-strong)}
.opt:has(input:checked){border-color:var(--serie);background:#EEF3FA;box-shadow:inset 0 0 0 1px var(--serie)}
.opt input{width:18px;height:18px;margin:0;accent-color:var(--serie)}
.opt b,.rep b{font:700 1.0625rem/1 var(--f-titre);color:var(--ink-2)}
.q-nav{display:flex;justify-content:space-between;gap:8px;margin-top:14px}
.points{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.points button{width:36px;height:36px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink-2);font-weight:600;font-size:.875rem}
.points button.fait{background:var(--piste);border-color:var(--piste);color:var(--ink)}
.points button[aria-current="step"]{border:2px solid var(--ink);color:var(--ink)}
.q-fin{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line-2)}
.q-fin p{flex:1 1 100%}
.q-fin .actions{margin-top:0}
.score{font-size:1.125rem}
.score b{font:700 2rem/1 var(--f-titre)}
.cor{list-style:none;margin:12px 0 0;padding:0}
.cor li{display:flex;gap:10px;padding:10px 0;border-top:1px solid var(--line-2)}
.cor li .ic{margin-top:3px}
.cor li.bon .ic{color:var(--ok)} .cor li.mauvais .ic{color:var(--bad)}
.cor .s{color:var(--ink-2);font-size:.9375rem;margin-top:2px}
/* s’entraîner */
.reps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.rep{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-align:left}
.rep:hover:not(:disabled){border-color:var(--line-strong)}
.rep:disabled{cursor:default;color:var(--ink);opacity:1}
.rep.bonne{border-color:var(--ok);background:var(--ok-bg)} .rep.bonne .ic{color:var(--ok)}
.rep.mauvaise{border-color:var(--bad);background:var(--bad-bg)} .rep.mauvaise .ic{color:var(--bad)}
.retour-q{margin-top:12px;padding:12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line)}
.retour-q.bon b{color:var(--ok)} .retour-q.mauvais b{color:var(--bad)}
.retour-q p+p{margin-top:4px;color:var(--ink-2)}
/* annonces */
.ann{padding:12px 18px}
.ann .tt{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.ann p{margin-top:4px;color:var(--ink-2)}
.ann small{display:block;margin-top:4px;color:var(--muted);font-size:.8125rem}
/* raccourcis de Moi (téléphone) */
.raccourcis{display:none;flex-wrap:wrap;gap:6px}
.raccourcis button{height:36px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink-2);font-weight:600;font-size:.875rem}
[id^="moi-"]{scroll-margin-top:12px}
/* tableaux : relevé, horaire à imprimer */
.tab-wrap{overflow-x:auto;margin-top:6px}
.tab{width:100%;border-collapse:collapse;font-size:.875rem}
.tab th,.tab td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.tab thead th{color:var(--muted);font-weight:600;font-size:.8125rem;white-space:nowrap}
.tab tbody th{font-weight:600}
.tab .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.tab tfoot th,.tab tfoot td{border-bottom:0;border-top:2px solid var(--line-strong)}
.remis{margin-top:16px;color:var(--ink-2);font-size:.875rem}
.note-impr{margin-top:10px;color:var(--muted);font-size:.8125rem}

/* ---------- Examens : comme l’accueil (cartes de couleur à faire, prochains examens en colonnes, résultats, s’entraîner) ---------- */
.grille.examens{align-items:stretch}
.examens .liste{margin-top:8px}
.rien-a{color:var(--muted)}
.txt{color:var(--ink-2)}
.ent-act small{margin-right:6px}
/* à faire : une carte par chose, ambre pour un examen blanc, rouge pâle pour une reprise */
.ta-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.ta{display:flex;flex-direction:column;gap:3px;min-width:0;padding:12px 14px 14px;border-left:4px solid var(--bar);border-radius:10px;background:var(--card)}
.ta.blanc{--card:#FFF6E6;--bar:#E5A84B;--chip-ink:#995D12}
.ta.grille,.ta.reprise{--card:#FFF0F1;--bar:#E26A70;--chip-ink:#B1353F}
.ta .h{font-size:.8125rem;font-weight:600;color:var(--chip-ink)}
.ta .n{font-weight:700;line-height:1.25}
.ta .m{font-size:.875rem;color:var(--ink-2)}
.ta .m.proche{color:var(--bad);font-weight:600}
.ta .b{margin-top:auto;padding-top:10px}
/* prochains examens : les colonnes de la semaine, le premier marqué en rouge */
.sem.ex4{grid-template-columns:repeat(4,minmax(0,1fr))}
.sem.ex4 .sj>.cc{flex:1}
.sj>h3 .dans-c{font:500 .8125rem/1.2 var(--f-texte);color:var(--muted)}
.sj.premier>h3{border-top-color:var(--rouge);color:var(--ink);background:var(--surface)}
.sj.premier>h3 .dans-c{color:var(--bad);font-weight:600}
/* derniers résultats */
.ra-l{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;padding:10px 18px}
.ra-t{min-width:0}
.ra-t .t{display:block;font-weight:600;line-height:1.25}
.ra-t .s{display:block;margin-top:1px;color:var(--muted);font-size:.875rem}
.ra-v{display:flex;align-items:center;gap:12px}
.ra-v b{min-width:3.25rem;font-size:1.0625rem;text-align:right}
/* s’entraîner : le menu en pleine largeur, Commencer dessous, en bas de la carte */
.entr{display:flex;flex-direction:column}
.entr .corps{display:flex;flex-direction:column;gap:14px;flex:1}
.entr-champ{margin-top:auto}
.entr-row{display:flex;flex-wrap:wrap;gap:8px}
.entr-row .sel{flex:1 1 100%;min-width:0}
.faits{border-top:1px solid var(--line-2)}
.faits .sous-t{margin:0;padding:14px 18px 0}
.fait-l{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;padding:12px 18px}
.fait-t{flex:1 1 220px;min-width:0}
.fait-t .t{display:block;font-weight:600;line-height:1.3}
.fait-t .s{display:block;margin-top:2px;color:var(--ink-2);font-size:.9375rem}
/* fenêtre « Mes résultats » */
.re-l{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;padding:12px 20px}
.re-t{min-width:0}
.re-t .t{display:block;font-weight:600;line-height:1.3}
.re-t .s{display:block;margin-top:2px;color:var(--muted);font-size:.875rem}
.re-v{display:flex;align-items:center;gap:14px}
.re-v b{min-width:3.5rem;font-size:1.125rem;text-align:right}
.re-v .puce{min-width:4.75rem;justify-content:center}

@media (max-width:1100px){.sem.ex4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){
  .sem.ex4{grid-template-columns:minmax(0,1fr)}
  .sem.ex4>.sj:nth-child(n+4){display:none}
  .ra-v,.re-v{flex-direction:column;align-items:flex-end;gap:4px}
  .ra-v b,.re-v b{min-width:0}
}

/* ---------- sur le site : aperçu de l’administration, déconnexion, photo ---------- */
.apercu{margin:0 calc(-1 * max(16px,env(safe-area-inset-right,0px))) 0 calc(-1 * max(16px,env(safe-area-inset-left,0px)));
  padding:8px calc(max(16px,env(safe-area-inset-right,0px)) + var(--gout)) 8px calc(max(16px,env(safe-area-inset-left,0px)) + var(--gout));background:var(--ambre-fond);border-bottom:1px solid var(--ambre-ligne)}
.apercu-in{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.apercu-t{font-weight:700;color:var(--warn)}
.apercu-l .sel{min-width:min(100%,260px)}
.apercu-r{display:flex;flex-wrap:wrap;gap:8px;margin-left:auto}
.apercu .btn{min-height:36px}
.sortir{width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--marine-3);border-radius:10px;background:none;color:var(--sur-marine)}
.sortir:hover{background:var(--marine-2);color:#FFFFFF}
.bandeau :focus-visible{outline-color:#FFFFFF}
.qui img.av{object-fit:cover;background:var(--marine-3)}
.ident img.avatar{object-fit:cover}
.mt8{margin-top:8px} .mb8{margin-bottom:8px} .mt0{margin-top:0}
.pile{display:flex;flex-direction:column;gap:18px;min-width:0}
.pied.gauche{text-align:left;margin-top:10px}
.bord-h{border-top:1px solid var(--line-2)}
.pre{white-space:pre-line}
.nw{white-space:nowrap}
.mod-t{min-width:0}
.mod-t .t{display:block;font-weight:600;line-height:1.25}
.mod-t .s{display:block;color:var(--muted);font-size:.875rem}
.mod-l .h{display:block}
.tuiles.t3{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:14px}
.tuiles.t3 .tuile{padding:0}
@media (max-width:760px){.marque-e{display:none}.apercu-r{margin-left:0}}

/* ---------- moyen et téléphone ---------- */
@media (max-width:1100px){.tuiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:900px){
  .grille>*{grid-column:span 12}
  .sem{grid-template-columns:minmax(0,1fr)}
  .sem:not(.montre) .sj.passe{display:none}
  .voir-passes{display:flex}
  .raccourcis{display:flex}
  .mois{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  .mj{min-height:64px;padding:4px 5px}
  .mj .cg{display:none}
}
@media (max-width:760px){
  .qui .date,.qui .nom{display:none}
  .onglets{position:fixed;left:0;right:0;bottom:0;z-index:20;display:grid;grid-template-columns:repeat(5,1fr);gap:2px;
    padding:6px max(6px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px));background:var(--marine);border-top:1px solid var(--marine-3)}
  .onglets button{flex-direction:column;justify-content:center;gap:3px;height:56px;padding:0 2px;font-size:.75rem}
  .onglets button .ic{width:22px;height:22px}
  .onglets .pastille{position:absolute;top:3px;left:calc(50% + 5px);min-width:19px;height:19px;padding:0 5px;font-size:.75rem;box-shadow:0 0 0 2px var(--marine)}
  .onglets button[aria-current="page"] .pastille{box-shadow:0 0 0 2px var(--rouge)}
  .feuille.large{width:auto}
  .ligne.action{grid-template-columns:auto minmax(0,1fr)}
  .ligne.action>.btn{grid-column:2;justify-self:start}
  .ident .kv{grid-template-columns:minmax(0,1fr);gap:2px}
  .ident .kv dd+dt{margin-top:8px}
  .titre h1{font-size:1.875rem}
  .tuile .val{font-size:1.625rem}
  .mod-l{grid-template-columns:auto minmax(0,1fr) auto}
  .mod-l .mj2{grid-column:2/-1;grid-row:2}
  .mod-l .puce{grid-column:3;grid-row:1}
  .feuille{top:auto;bottom:0;left:0;right:0;transform:none;width:auto;max-height:88vh;border-radius:20px 20px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));animation:monte .2s ease-out}
  @keyframes monte{from{opacity:.6;transform:translateY(24px)}to{opacity:1;transform:none}}
}
@media (min-width:761px){.ee{padding-bottom:40px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
/* impression : seulement le contenu de la fenêtre (relevé, horaire de la semaine) */
@media print{
  .ee{background:#FFFFFF;padding:0;min-height:0}
  .ee>*:not(#feuille){display:none!important}
  .feuille{position:static;transform:none;width:auto!important;max-height:none;overflow:visible;box-shadow:none;border-radius:0;padding:0;animation:none}
  .feuille .fermer,.feuille .actions,.feuille .note-impr{display:none!important}
  .tab-wrap{overflow:visible}
  .tab{font-size:10pt}
  .tab tr{break-inside:avoid}
}
`;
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
  return {ecole:{nom:c.nom||'',programme:c.programme||g.description||'',annee:c.annee||'',debut,fin,conges:(c.conges||[]).filter(k=>k&&k.du).map(k=>({nom:k.nom||'Congé',du:k.du,au:k.au||k.du})),
      tel:c.tel||'',courriel:c.courriel||'',adresse:c.adresse||'',seuil:seuil(),progH:progH(),presR:c.retardPresent!==false,presM:c.motivePresent===true},
    eleve:{id:sid,nom:e.nom||'Élève',numero:e.numero==null||e.numero===''?'':e.numero,grade:e.fonction||'',courriel:e.courriel||'',tel:e.telephone||'',
      photo:e.photo||(locked()&&S.me&&S.me.avatarUrl)||'',
      classe:g.nom||gName(gid),programme:g.description||'',principal:principalOf(gid)?tName(principalOf(gid)):'',service:svc?svc.nom:'',
      docs:DOCS_ADM.map(([k,n])=>({nom:n,recu:(e.docs||{})[k]||''}))},
    modules:mods,seances,menage,pres,res,attente,prealables,grilles,evals,certs,pieces,equip,frais,blancs,tent,questions,ann,aujourdhui:t};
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
const genre=s=>estExam(s)?'Examen':(s.tags.find(t=>['Théorie','Pratique','Visite','Simulation','Stage','Reprise'].includes(t))||'');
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
R.innerHTML=`<style>${EE_CSS}</style><div class="ee" id="ee-app">
<section class="apercu" id="apercu" aria-label="Aperçu de l’administration" hidden></section>
<header class="bandeau">
  <div class="bandeau-in"><span class="marque"><img src="site/embleme-blanc.svg" alt="" width="34" height="34"><span><b>Pompier<i>Note</i></b><small id="marque-s">Espace élève</small></span></span>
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

/* ---------- bandeau et onglets ---------- */
const VUES=[['accueil','Accueil','auj'],['horaire','Horaire','horaire'],['examens','Examens','examens'],['formation','Formation','formation'],['moi','Moi','moi']];
function bandeau(){
  const nm=(cfg().nomCourt||cfg().nom||'').trim();$('#marque-s').innerHTML=nm?`<span class="marque-e">${esc(nm)} · </span>espace élève`:'Espace élève';
  $('#pill-demo').hidden=!window.__DEMO_LOCAL;
  const av=D.eleve.photo?`<img class="av photo" src="${esc(D.eleve.photo)}" alt="">`:`<span class="av" aria-hidden="true">${esc(initiales())}</span>`;
  $('#qui').innerHTML=`<span class="date">${esc(cap(jourLong(AUJ)))}</span><span class="nom">${esc(D.eleve.nom)}</span>${av}${locked()&&siteMode()?`<button type="button" class="sortir" data-sortir title="Se déconnecter">${ic('sortir')}<span class="sr">Se déconnecter</span></button>`:''}`;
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
  const droite=s.annule?'<span class="puce bad">Annulé</span>':p?`<span class="puce ${PRES[p][0]}">${PRES[p][1]}</span>`:ex?'<span class="puce bad">Examen</span>':(genre(s)?`<span class="puce">${genre(s)}</span>`:'');
  return `<li><button type="button" class="ligne ${s.mod?ton(s.mod):''}" data-seance="${esc(s.id)}"><span class="code${ex?' exam':s.mod?'':' neutre'}">${codeM(s.mod)}</span>
    <span><span class="t">${esc(s.titre)}</span><span class="s">${date?esc(cap(jourLong(s.date)))+' · ':''}${h(s.debut)} à ${h(s.fin)}${s.ens?' · '+esc(s.ens):''}</span></span>${droite}</button></li>`;
}
/* une séance en carte de couleur (semaine) */
function carteSeance(s){
  const ex=estExam(s), p=s.date<AUJ?presence(s):s.date===AUJ&&presenceSignalee()&&!s.annule?'S':null;
  return `<button type="button" class="cc ${s.mod?ton(s.mod):'k7'}${ex?' exam':''}${s.annule?' annule':''}" data-seance="${esc(s.id)}"><span class="h">${h(s.debut)} à ${h(s.fin)}${ex?' · Examen':genre(s)?' · '+genre(s):''}</span>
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
      <section class="carte s12"><div class="ent"><h2>Modules en cours</h2><button type="button" class="btn" data-vue-cible="formation">Tous les modules</button></div>${modsEnCours.length?`<ul class="liste mt8">${modsEnCours.map(ligneModule).join('')}</ul>`:'<p class="vide">Aucun module en cours cette semaine.</p>'}</section></div>`;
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
  return titre('Formation',esc(D.ecole.programme),`<button type="button" class="btn" data-releve>${ic('imprimer')}Mon relevé</button>`)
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
  const RAC=[['moi-annonces','Annonces'],['moi-presences','Présences'],Fr?['moi-frais','Frais']:null,['moi-documents','Documents'],D.equip?['moi-equipement','Équipement']:null,['moi-ecole','L’école']].filter(Boolean);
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
      <section class="carte s4" id="moi-ecole"><div class="ent"><h2 tabindex="-1">L’école</h2></div><div class="corps"><dl class="kv"><dt>Nom</dt><dd>${esc(D.ecole.nom||'—')}</dd>${D.ecole.adresse?`<dt>Adresse</dt><dd>${esc(D.ecole.adresse)}</dd>`:''}${D.ecole.tel?`<dt>Téléphone</dt><dd class="tnum"><a href="${esc(telLien(D.ecole.tel))}">${esc(D.ecole.tel)}</a></dd>`:''}${D.ecole.courriel?`<dt>Courriel</dt><dd><a href="mailto:${esc(D.ecole.courriel)}">${esc(D.ecole.courriel)}</a></dd>`:''}</dl><p class="mt8"><a href="#confidentialite" data-cf="conf">Confidentialité et renseignements personnels</a></p></div></section></div>`;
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
  if('sortir' in d){if(window.__AUTH)window.__AUTH.signOut();return;}
  if(d.vue){allerA(d.vue,true);return;}
  if(d.vueCible){fermerFeuille();allerA(d.vueCible,true);return;}
  if(d.seance){feuilleSeance(d.seance);return;}
  if(d.module){feuilleModule(d.module);return;}
  if(d.eval){feuilleEval(d.eval);return;}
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
    if(nd.eleve.id!==qui){qui=nd.eleve.id;fermerFeuille();ETAT=nouvelEtat();semaine='';moisVu='';
      ETAT.lues=new Set(lire('pn-ee-lues:'+qui,[]));ETAT.presence=lire('pn-ee-pres:'+qui,null);}
    const k=JSON.stringify(nd);
    if(k===cle&&!premiere) return;
    cle=k;calc(nd);
    if(premiere){premiere=false;const x=location.hash.slice(1);vue=VUES.some(y=>y[0]===x)?x:'accueil';}
    rendre(false);
    if(toutesTent().some(t=>!t.fin)) lancerMinuterie();
  },
  quitte(){fermerFeuille();premiere=true;cle='';}
};
}
/* ---------- Glisser-déposer (administration), à la souris ----------
   Géré avec les événements du pointeur plutôt qu’avec le glisser-déposer du navigateur : pas d’animation
   de retour qui bloque la page, et la carte est toujours remise en place, même en lâchant très vite. */
let DRAG=null, dropEl=null, pendingMain=false, swallowClick=false;
function clearDrop(){if(dropEl){dropEl.classList.remove('drop-ok','drop-swap');dropEl=null;}}
function dropAt(x,y){
  if(!DRAG) return null;
  const el=document.elementFromPoint(x,y);
  if(!el||!el.closest) return null;
  const cell=el.closest('.wk-cell[data-date]');
  if(!cell||cell.dataset.off||cell.dataset.grp!==DRAG.grp) return null;
  const card=el.closest('.cc[data-key]');
  if(card&&card.dataset.key===DRAG.key) return null;
  if(card&&card.dataset.drag==='1') return {type:'swap',el:card,key:card.dataset.key,date:card.dataset.date};
  return {type:'cell',el:cell,date:cell.dataset.date};
}
function endDrag(apply,x,y){
  const d=DRAG;if(!d)return;
  const t=apply&&d.active?dropAt(x,y):null;
  DRAG=null;
  if(d.ghost) d.ghost.remove();
  document.querySelectorAll('.cc.dragging').forEach(n=>n.classList.remove('dragging'));
  document.body.classList.remove('is-dragging');
  clearDrop();
  if(d.active){swallowClick=true;setTimeout(()=>{swallowClick=false;},0);}
  if(pendingMain){pendingMain=false;renderMain();}
  if(t) openMove(d.key,d.date,t.date,t.type==='swap'?t.key:null);
}
document.addEventListener('pointerdown',e=>{
  if(DRAG) endDrag(false);
  if(e.button!==0||e.pointerType==='touch'||S.dr) return;
  const card=e.target&&e.target.closest&&e.target.closest('.cc[data-drag="1"]');
  if(!card) return;
  DRAG={key:card.dataset.key,date:card.dataset.date,grp:card.dataset.grp,x0:e.clientX,y0:e.clientY,active:false,src:card};
});
window.addEventListener('pointermove',e=>{
  const d=DRAG;if(!d)return;
  if(!d.active){
    if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6) return;
    if(!d.src.isConnected){DRAG=null;return;}
    d.active=true;
    const r=d.src.getBoundingClientRect();d.dx=d.x0-r.left;d.dy=d.y0-r.top;
    const g=d.src.cloneNode(true);g.removeAttribute('id');g.removeAttribute('data-act');g.classList.add('drag-ghost');g.setAttribute('aria-hidden','true');g.style.width=r.width+'px';
    document.body.appendChild(g);d.ghost=g;
    d.src.classList.add('dragging');document.body.classList.add('is-dragging');
  }
  e.preventDefault();
  d.ghost.style.transform=`translate(${e.clientX-d.dx}px,${e.clientY-d.dy}px) rotate(1.5deg)`;
  if(e.clientY>window.innerHeight-48) window.scrollBy(0,14); else if(e.clientY<48) window.scrollBy(0,-14);
  const t=dropAt(e.clientX,e.clientY);
  if(!t){clearDrop();return;}
  if(dropEl!==t.el){clearDrop();dropEl=t.el;dropEl.classList.add(t.type==='swap'?'drop-swap':'drop-ok');}
});
window.addEventListener('pointerup',e=>{if(DRAG)endDrag(true,e.clientX,e.clientY);});
window.addEventListener('pointercancel',()=>endDrag(false));
window.addEventListener('blur',()=>endDrag(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag(false);});
// le clic qui suit un glisser ne doit pas ouvrir le cours
document.addEventListener('click',e=>{if(swallowClick){swallowClick=false;e.preventDefault();e.stopPropagation();}},true);
setInterval(()=>{if(S.conn==='shared')renderMain();},60000);

/* ---------- Données partagées ---------- */
/* Une lecture refusée ou impossible : un message clair, une seule fois par sorte d’erreur.
   need : une lecture que tout membre de l’école a le droit de faire (réglages, classes, cours, personnel, examens) ;
   un refus ailleurs est normal (un élève ne lit pas la liste des élèves ni les présences de la classe). */
const _errSeen=new Set();
function onErr(e,need){
  const c=e&&e.code;
  if(c==='revoked'||c==='unavailable'||c==='not_granted'||c==='capability_disabled'){S.conn='off';schedule();return;}
  /* un compte « Service incendie » ne lit que les réglages et son rapport */
  if(S.role==='service') need=false;
  const msg=c==='quota_exceeded'?'La base de données a atteint sa limite pour le moment : certaines données ne se chargent pas. Réessayez plus tard.'
    :c==='invalid_argument'&&need?'Lecture refusée : votre compte n’a pas accès à certaines données de l’école. Demandez à l’administration de vérifier votre compte, puis rechargez la page.'
    :need&&c?'Certaines données n’ont pas pu être chargées. Rechargez la page.':'';
  if(msg&&!_errSeen.has(msg)){_errSeen.add(msg);try{toast(msg,'bad');}catch(x){}}
}
/* Ce qui arrive de la base : les null écrits pour retirer une clé (update qui fusionne) sont ignorés */
const presIn=d=>d&&d.statuts?Object.assign({},d,{statuts:dropNulls(d.statuts)}):d;
function subWeek(){
  if(!DB||S.archive)return;
  if(unsubPres){unsubPres();unsubPres=null;}
  S.data.presences={};
  const from=iso(S.week), to=iso(addDays(S.week,6));
  try{
    unsubPres=col('presences').where('date','>=',from).where('date','<=',to).onSnapshot(q=>{
      const m={};for(const d of q.docs)m[d.id]=presIn(d.data());LIVE().presences=m;schedule();
    },onErr);
  }catch(e){onErr(e);}
}
/* Présences passées : on ne charge que la période que la page affiche (le mois en cours par défaut), et on l’élargit
   quand une page en demande plus (« Depuis la rentrée », la fiche d’un élève). Une fois élargie, elle le reste. */
function ensureTerm(from){
  if(!DB||S.archive)return;
  const t=todayISO(), now=new Date(), want=from||iso(new Date(now.getFullYear(),now.getMonth(),1)), f=S.termFrom&&S.termFrom<=want?S.termFrom:want, k=f+'|'+t;
  if(S.termKey===k)return;
  if(unsubTerm){unsubTerm();unsubTerm=null;}
  S.termKey=k;S.termFrom=f;S.termLoaded=false;
  try{
    unsubTerm=col('presences').where('date','>=',f).where('date','<=',t).onSnapshot(q=>{
      const m={};for(const d of q.docs)m[d.id]=presIn(d.data());const D=LIVE();D.presTerm=Object.assign({},D.presOne,m);if(!S.archive)S.termLoaded=true;schedule();
    },e=>{S.termLoaded=true;onErr(e);});
  }catch(e){onErr(e);}
}
/* Les présences d’une séance hors de la période chargée (ouverte depuis l’historique ou les examens) se lisent à la demande,
   pour ne jamais ouvrir une feuille vide par-dessus des présences déjà prises. */
const _pw=new Set();
function loadPres(key,date){
  if(!DB||S.archive||!key||!date||S.role==='student'||presDoc(key)||_pw.has(key)) return;
  if(date>todayISO()||(date>=iso(S.week)&&date<=iso(addDays(S.week,6)))||(S.termLoaded&&S.termFrom&&date>=S.termFrom)) return;
  _pw.add(key);
  col('presences').doc(key).get().then(s=>{
    if(!s.exists) return;
    const D=LIVE(), v=presIn(s.data());D.presOne[key]=v;
    if(!D.presTerm[key]) D.presTerm=Object.assign({},D.presTerm,{[key]:v});
    schedule();
  }).catch(()=>{_pw.delete(key);});
}
function subscribe(){
  DB.doc('config/ecole').onSnapshot(s=>{LIVE().config=s.exists?dropNulls(s.data()):null;S.loaded.config=true;if(!S.archive)S.data.cours=normCours(RAWC);schedule();},e=>{S.loaded.config=true;onErr(e,true);schedule();});
  for(const k of ['cours','enseignants','groupes','eleves','examens']){
    col(k).onSnapshot(q=>{const a=q.docs.map(d=>{const o=Object.assign({},d.data(),{id:d.id});return k==='cours'?coursIn(o):k==='groupes'?groupeIn(o):o;});if(k==='cours'){if(S.archive)S.liveRawc=a;else{RAWC=a;S.data.cours=normCours(a);}}else LIVE()[k]=a;S.loaded[k]=true;schedule();},e=>{S.loaded[k]=true;onErr(e,k!=='eleves');schedule();});
  }
  col('dossiers-personnel').onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=d.data();LIVE().dossiers=m;schedule();},()=>{});
  col('resultats').onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=dropNulls(d.data());LIVE().resultats=m;schedule();},()=>{});
  for(const k of ['candidatures','remplacements']) col(k).onSnapshot(q=>{LIVE()[k]=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{});
  col('disponibilites').onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=d.data();LIVE().dispos=m;schedule();},()=>{});
  col('profs-absents').onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=(d.data().ids||[]);LIVE().absProfs=m;schedule();},()=>{});
  col('presences-personnel').onSnapshot(q=>{const m={};for(const d of q.docs)m[d.id]=d.data();LIVE().staffPres=m;schedule();},()=>{});
  if(S.me.id) DB.doc('comptes/'+S.me.id).onSnapshot(x=>{S.myAcct=x.exists?Object.assign({},x.data(),{id:x.id}):null;schedule();},()=>{});
  if(S.canAdmin!==false) col('demandes').onSnapshot(q=>{LIVE().demandes=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{LIVE().demandes=[];});
  if(S.canAdmin!==false) col('comptes').onSnapshot(q=>{LIVE().comptes=q.docs.map(d=>Object.assign({},d.data(),{id:d.id}));schedule();},()=>{LIVE().comptes=[];});
  for(const o of optAll()) if(o.listen) o.listen();
  /* années clôturées (administration seulement) */
  if(S.canAdmin!==false) col('archives').onSnapshot(q=>{LIVE().archives=q.docs.map(d=>Object.assign({},d.data(),{id:d.id})).sort((x,y)=>String(y.cloture||'').localeCompare(String(x.cloture||'')));schedule();},()=>{LIVE().archives=[];});
  foSubscribe();
  subWeek();
}
async function init(){
  S.day=defaultDay();
  render();
  await optLoad();
  const C=window.claude;
  if(!C||typeof C.use!=='function'){S.conn='off';render();return;}
  let db=null,user=null;
  try{[db,user]=await Promise.all([C.use('db'),C.use('user')]);}catch(e){db=null;}
  if(user){
    try{S.canAdmin=await user.canEdit();}catch(e){S.canAdmin=null;}
    try{S.canWrite=await user.can('data.write');}catch(e){S.canWrite=null;}
    USER=user;
    try{const m=await user.me();S.me={id:m.id||null,name:m.name||'',avatarUrl:m.avatarUrl||''};S.isOwner=!!m.isOwner;}catch(e){}
  }
  if(!db){S.conn='off';render();return;}
  DB=db;S.conn='shared';
  subscribe();
  render();
  // Les personnes qui ont la page ouverte : l’administration peut leur créer un compte.
  C.use('room').then(r=>{ROOM=r||null;if(r)r.onPeers(ch=>{S.peers=ch.peers.filter(p=>p.kind==='viewer'&&p.by).map(p=>({by:p.by,isMe:p.isMe,guest:p.guest}));if(S.page==='comptes'||(S.dr&&S.dr.kind==='acct'))schedule();},()=>{});schedule();}).catch(()=>{ROOM=null;});
}
init();
/* ---------- Téléphone : coquille mobile ----------
   Sur un écran étroit (jusqu’à 760 px, comme les styles de téléphone), le menu de gauche cède la place à :
   - des onglets en bas (4 pages selon le rôle + « Plus ») ;
   - « Plus » : une feuille qui monte du bas avec tout le menu, le profil, la recherche et la déconnexion ;
   - les sections des pages à sous-menu (Paramètres, Stock, Compta, Formation) en pastilles sous le titre.
   Le menu de gauche reste rendu (caché) : c’est lui que le site met à jour, on le relit ici. Styles : 20-mobile.css.
   Sur un grand écran, rien ne change. */
const M={more:false,close:false,mq:matchMedia('(max-width:760px)')};
const mOn=()=>M.mq.matches;
/* Les 4 onglets de chaque rôle (s’ils sont dans son menu) ; le reste va dans « Plus » */
const M_TABS={admin:['accueil','calendar','classes','eleves'],teacher:['accueil','calendar','mescours','examens'],student:['accueil','calendar','examens','formation'],service:['recrues']};
const M_SHORT={calendar:'Horaire',eleves:'Élèves',modules:'Modules',mescours:'Séances',recrues:'Recrues',accueil:'Accueil',examens:'Examens',classes:'Classes'};
const M_IC={
  more:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'
};
const mIcon=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${M_IC[k]||IC[k]||''}</svg>`;
const mShort=(k,l)=>k==='formation'?(S.role==='teacher'?'Évaluations':'Formation'):M_SHORT[k]||navLbl(k,l);
function mEls(){
  if($('#mtabs')) return;
  const tabs=document.createElement('nav');tabs.id='mtabs';tabs.className='mtabs';tabs.setAttribute('aria-label','Menu principal');
  const more=document.createElement('div');more.id='mmore';more.className='mmore';more.hidden=true;
  const sub=document.createElement('nav');sub.id='msub';sub.className='msub';sub.hidden=true;sub.setAttribute('aria-label','Sections');
  document.body.appendChild(tabs);document.body.appendChild(more);
  $('#heading').after(sub);
}
function mTabs(){
  const shown=navShown(), keys=shown.map(n=>n[0]);
  const pick=(M_TABS[S.role]||[]).filter(k=>keys.includes(k));
  for(const k of keys){if(pick.length>=4)break;if(!pick.includes(k))pick.push(k);}
  return {shown,pick:pick.slice(0,4).map(k=>shown.find(n=>n[0]===k))};
}
function mMoreHTML(shown,cur){
  const secs=[];let sec={t:'',items:[]};
  for(const n of shown){if(n[3]&&sec.items.length){secs.push(sec);sec={t:n[3],items:[]};}else if(n[3])sec.t=n[3];sec.items.push(n);}
  if(sec.items.length) secs.push(sec);
  const person=(($('#person')||{}).innerHTML||'').replace(/\sid="[^"]*"/g,'');
  return `<div class="mm-in" role="dialog" aria-modal="true" aria-label="Menu"><div class="mm-grab"></div>
    <div class="mm-top"><span class="mm-brand"><span class="lg"><img src="site/embleme-blanc.svg" alt=""></span><span><b>Pompier<i>Note</i></b><small>${esc(($('#ws-label')||{}).textContent||'')}</small></span></span><button type="button" class="mm-x" data-act="m-close" aria-label="Fermer le menu">${icon('x')}</button></div>
    <div class="mm-person">${person}</div>
    <button type="button" class="mm-search" data-act="cmdk">${mIcon('search')}<span>Rechercher une page, un élève, un cours…</span></button>
    ${secs.map(s=>`${s.t?`<div class="mm-sec">${esc(s.t)}</div>`:''}<div class="mm-grid">${s.items.map(([k,l,i,,,todo])=>`<button type="button" data-act="nav" data-page="${k}"${cur===k?' aria-current="page"':''}>${icon(i)}<span>${esc(navLbl(k,l))}</span>${todo?`<i class="mm-todo">${esc(todo)}</i>`:''}${k==='nouveautes'&&nvUnseen()?`<i class="mm-todo">${nvUnseen()>9?'9+':nvUnseen()}</i>`:''}</button>`).join('')}</div>`).join('')}
    ${siteMode()?`<button type="button" class="mm-out" data-act="logout">${mIcon('out')}Se déconnecter</button>`:''}</div>`;
}
/* Sous-menu de la page : on reprend les entrées que le site a mises dans le menu de gauche (sans leurs id) */
function mSubHTML(){
  const nav=$('#nav');if(!nav||!nav.querySelector('.nav-back')) return '';
  return [...nav.querySelectorAll('li>button:not(.nav-back)')].map(b=>{
    const attrs=[...b.attributes].filter(a=>a.name.startsWith('data-')||a.name==='aria-current'||a.name==='title').map(a=>` ${a.name}="${esc(a.value)}"`).join('');
    return `<button type="button"${attrs}>${b.innerHTML}</button>`;
  }).join('');
}
function mRender(){
  if(!$('#heading')) return;
  const html=document.documentElement;
  if(!mOn()){
    /* grand écran : la coquille mobile disparaît, le menu de gauche revient */
    if(html.classList.contains('m')){html.classList.remove('m');$('#mtabs').hidden=true;$('#msub').hidden=true;const mm=$('#mmore');mm.hidden=true;mm.innerHTML='';mm._h='';if(!S.dr)document.body.classList.remove('lock');}
    M.more=false;return;
  }
  mEls();html.classList.add('m');$('#mtabs').hidden=false;
  const {shown,pick}=mTabs(), cur=(navGroup(S.page)||[])[0]||S.page, inPick=pick.some(n=>n&&n[0]===cur);
  const restTodo=shown.some(n=>n[5]&&!pick.some(p=>p&&p[0]===n[0]));
  setHTML($('#mtabs'),pick.filter(Boolean).map(([k,l,i,,,todo])=>`<button type="button" data-act="nav" data-page="${k}"${cur===k&&!M.more?' aria-current="page"':''}>${icon(i)}<span>${esc(mShort(k,l))}</span>${todo?'<i class="m-dot"></i>':''}</button>`).join('')
    +`<button type="button" id="m-more" data-act="m-more" aria-expanded="${M.more}" aria-controls="mmore"${!inPick||M.more?' aria-current="page"':''}>${mIcon('more')}<span>Plus</span>${restTodo||nvUnseen()?'<i class="m-dot"></i>':''}</button>`);
  const sub=$('#msub'), sh=mSubHTML();
  sub.hidden=!sh;setHTML(sub,sh);
  const mm=$('#mmore');
  if(M.more){setHTML(mm,mMoreHTML(shown,cur));if(mm.hidden){mm.hidden=false;document.body.classList.add('lock');const x=mm.querySelector('.mm-x');if(x)x.focus({preventScroll:true});}}
  else if(!mm.hidden){mm.hidden=true;mm.innerHTML='';mm._h='';if(!S.dr)document.body.classList.remove('lock');}
  const c=sub.querySelector('[aria-current="page"]');if(c&&sub._cur!==c.dataset.v){sub._cur=c.dataset.v;c.scrollIntoView({block:'nearest',inline:'center'});}
}
/* Aperçu de l’espace élève sur téléphone (un administrateur qui choisit « Élève » dans le bandeau) : un élève est dans
   une classe, on choisit donc l’ÉLÈVE affiché (sa classe suit), et non une classe. Avec un vrai compte élève, rien à choisir. */
{const _idSel=identitySelect;identitySelect=function(){
  if(!mOn()||S.role!=='student'||locked()) return _idSel();
  const o=groups().map(g=>{const els=studentsOf(g.id);return els.length?`<optgroup label="${esc(g.nom)}">${els.map(e=>`<option value="${esc(e.id)}"${e.id===S.student?' selected':''}>${esc(e.nom)}</option>`).join('')}</optgroup>`:'';}).join('');
  return o?`<label class="m-apercu"><span>Aperçu</span><select id="m-sel-eleve" aria-label="Élève affiché (aperçu)">${o}</select></label>`:'';
};}
document.addEventListener('change',e=>{
  if(e.target.id!=='m-sel-eleve') return;
  S.student=e.target.value;const el=byId(S.data.eleves,e.target.value);if(el)S.group=el.groupe;savePrefs();render();
});
/* Horaire de l’élève sur téléphone : pas de bloc « Prochains examens » (ils sont dans l’onglet Examens) */
{const _sm=studentMain;studentMain=function(){const h=_sm();return mOn()?h.replace(/<section class="panel"><h2>Prochains examens<\/h2>[\s\S]*?<\/section>/,''):h;};}
/* Le site redessine son menu dans renderSide ; on redessine les onglets juste après */
{const _side=renderSide;renderSide=function(){_side();try{mRender();}catch(e){console.error(e);}};}
/* Un choix dans « Plus » (ou un toucher à côté) ferme la feuille. On le note avant que le site redessine
   la page (le bouton touché n’est alors plus dans la feuille), puis on ferme après son traitement. */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');
  M.close=M.more&&(e.target.id==='mmore'||!!(b&&b.closest('#mmore')&&b.dataset.act!=='m-more'));
},true);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');
  if(b&&b.dataset.act==='m-more'){M.more=!M.more;mRender();return;}
  if(M.close){M.close=false;M.more=false;mRender();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M.more){M.more=false;mRender();const t=$('#m-more');if(t)t.focus();}});
/* on passe de l’ordinateur au téléphone (fenêtre rétrécie, tablette tournée) : tout est redessiné */
if(M.mq.addEventListener) M.mq.addEventListener('change',()=>render());else if(M.mq.addListener) M.mq.addListener(()=>render());
try{mRender();}catch(e){}
