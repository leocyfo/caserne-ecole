/* ---------- Photos d’une évaluation pratique ----------
   eval-photos/<id> : { eval, eleve, groupe, data (image JPEG en dataURL), le, par, uid } — un document par photo, jamais
   dans l’évaluation : une évaluation reste loin de la limite de 1 Mo d’un document. Trois photos au plus par évaluation.
   La photo est prise avec l’appareil (ou choisie), puis réduite dans le navigateur : 1280 px au plus, JPEG vers 0,7,
   moins de 200 Ko (la qualité, puis la taille baissent jusqu’à y arriver).
   Lecture à la demande, jamais toute la collection : les photos d’une évaluation (where eval ==) pour le personnel,
   celles d’un élève (where eleve ==) pour son espace (un compte élève ne lit que les siennes).
   Supprimer : la personne qui a pris la photo, ou l’administration. Pas de vidéo : il faudrait Firebase Storage. */
const EP_MAX=3, EP_PX=1280, EP_KO=200*1024;
const EP={subs:new Map(),data:{}};
/* Les photos où field == val ; null pendant le chargement. Huit lectures ouvertes au plus : la plus ancienne se ferme. */
function epWatch(field,val){
  if(!DB||S.archive||!val) return [];
  const k=field+':'+val;
  if(EP.subs.has(k)){const u=EP.subs.get(k);EP.subs.delete(k);EP.subs.set(k,u);return EP.data[k];}
  if(EP.subs.size>=8){const [k0,u0]=EP.subs.entries().next().value;try{u0();}catch(e){}EP.subs.delete(k0);delete EP.data[k0];}
  EP.data[k]=null;
  try{EP.subs.set(k,col('eval-photos').where(field,'==',val).onSnapshot(q=>{EP.data[k]=q.docs.map(d=>Object.assign({},d.data(),{id:d.id})).sort((a,b)=>String(a.le).localeCompare(String(b.le)));schedule();},()=>{EP.data[k]=[];schedule();}));}
  catch(e){EP.data[k]=[];}
  return EP.data[k];
}
/* Taille réelle d’une image en dataURL (base64) */
const epBytes=u=>{const s=String(u||''), i=s.indexOf(',');return Math.floor((s.length-i-1)*3/4);};
/* Réduire une image : 1280 px au plus sur le grand côté, JPEG 0,7 ; si c’est encore trop lourd, la qualité puis la taille baissent */
function epReduce(file){
  return new Promise((ok,ko)=>{
    if(!file||!/^image\//.test(file.type)) return ko(new Error('Choisissez une photo (JPEG, PNG…).'));
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const w0=img.naturalWidth, h0=img.naturalHeight;if(!w0||!h0) return ko(new Error('Cette image ne peut pas être lue.'));
      let px=EP_PX, q=.7, out='';
      for(let i=0;i<12;i++){
        const s=Math.min(1,px/Math.max(w0,h0)), w=Math.max(1,Math.round(w0*s)), h=Math.max(1,Math.round(h0*s)), c=document.createElement('canvas');
        c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#FFFFFF';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);
        out=c.toDataURL('image/jpeg',q);
        if(epBytes(out)<EP_KO) return ok(out);
        if(q>.45) q=Math.round((q-.1)*100)/100; else px=Math.round(px*.8);
      }
      ko(new Error('Cette photo reste trop lourde, même réduite.'));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);ko(new Error('Cette image ne peut pas être lue.'));};
    img.src=url;
  });
}
const epCanDel=p=>S.conn==='shared'&&!S.archive&&(isAdmin()||(!!p.uid&&p.uid===S.me.id&&S.role!=='student'));
const epDoc=(ev,data)=>({eval:ev.id,eleve:ev.eleve,groupe:ev.groupe||'',data,le:new Date().toISOString(),par:whoAmI(),uid:S.me.id||''});
/* Les vignettes : chaque photo s’agrandit (bouton) ; « Supprimer » pour l’auteur ou l’administration ; « Ajouter une photo » */
function epBlock(list,o){
  const L=list||[], n=L.length, add=o.add&&n<EP_MAX&&S.conn==='shared'&&!S.archive;
  const th=L.map((p,i)=>`<li class="ep-th"><button type="button" class="ep-open" data-act="ep-open" data-i="${i}" data-src="${esc(o.src)}" aria-label="${esc(`Agrandir la photo ${i+1} sur ${n}`)}"><img src="${esc(p.data)}" alt=""></button>
    ${o.del&&(p.local||epCanDel(p))?`<button type="button" class="btn sm ghost" id="ep-del-${i}" data-act="ep-del" data-i="${i}" data-src="${esc(o.src)}" aria-label="${esc(`Supprimer la photo ${i+1}`)}">Supprimer</button>`:''}</li>`).join('');
  return `<section class="ep" aria-labelledby="ep-h"><h3 class="sb-h3" id="ep-h">Photos <small class="muted">${list==null?'chargement…':n+' sur '+EP_MAX}</small></h3>
    ${n?`<ul class="ep-list">${th}</ul>`:list==null?'':'<p class="help">Aucune photo.</p>'}
    ${add?`<label class="btn sm ep-add">${icon('cam')}Ajouter une photo<input type="file" accept="image/*" capture="environment" class="vh" id="ep-file" data-ep="${esc(o.src)}"></label><p class="help">Prise avec l’appareil, puis allégée (moins de 200 Ko). Trois photos au plus.</p>`:''}
    ${o.busy?'<p class="help" role="status">Préparation de la photo…</p>':''}</section>`;
}
/* Les photos d’une évaluation : le personnel les lit par évaluation ; un compte élève, toutes les siennes (filtrées ici) */
function epFor(x){
  if(!x) return [];
  if(foFull()) return epWatch('eval',x.id);
  const L=epWatch('eleve',x.eleve);return L&&L.filter(p=>p.eval===x.id);
}
/* Les photos de la fenêtre ouverte : celles de la grille en cours (pas encore enregistrées) ou celles de l’évaluation */
function epOf(src){
  const d=S.dr;if(!d) return [];
  if(src==='sheet') return (d.photos||[]).map(data=>({data,local:true}));
  return epFor(foEvs().find(v=>v.id===d.id))||[];
}
/* L’agrandissement : une fenêtre <dialog> (Échap ou « Fermer » la ferme ; le focus revient à la vignette) */
function epShow(list,i){
  let dl=document.getElementById('ep-dlg');
  if(!dl){
    dl=document.createElement('dialog');dl.id='ep-dlg';dl.className='ep-dlg';dl.setAttribute('aria-labelledby','ep-dlg-t');document.body.appendChild(dl);
    dl.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dl.close();}});
    dl.addEventListener('click',e=>{if(e.target===dl)dl.close();const b=e.target.closest('[data-ep-nav]');if(b){const j=+b.dataset.epNav;epShow(dl._list,j);}if(e.target.closest('[data-ep-close]'))dl.close();});
  }
  const p=list[i];if(!p) return;
  dl._list=list;
  dl.innerHTML=`<div class="ep-dlg-top"><h2 id="ep-dlg-t">Photo ${i+1} sur ${list.length}</h2><button type="button" class="icon-btn" data-ep-close aria-label="Fermer">×</button></div>
    <img src="${esc(p.data)}" alt="${esc(`Photo ${i+1} de l’évaluation${p.par?', prise par '+p.par:''}${p.le?' le '+shortDate(new Date(p.le)):''}`)}">
    <div class="row">${i>0?`<button type="button" class="btn sm" data-ep-nav="${i-1}">${icon('left')}Précédente</button>`:''}<span class="grow"></span>${i<list.length-1?`<button type="button" class="btn sm" data-ep-nav="${i+1}">Suivante${icon('right')}</button>`:''}</div>`;
  if(!dl.open){try{dl.showModal();}catch(e){dl.setAttribute('open','');}}
  const c=dl.querySelector('[data-ep-close]');if(c)c.focus();
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act^="ep-"]');if(!b||b.disabled) return;
  const a=b.dataset.act, src=b.dataset.src, i=+b.dataset.i, L=epOf(src), d=S.dr;
  if(a==='ep-open'){epShow(L,i);return;}
  if(a==='ep-del'){
    const p=L[i];if(!p||!d) return;
    if(src==='sheet'){d.photos.splice(i,1);foSheetGrab(d);renderDrawer();return;}
    if(!epCanDel(p)||S.busy) return;
    S.busy=true;renderDrawer();await write(()=>col('eval-photos').doc(p.id).delete(),'Photo supprimée');S.busy=false;renderDrawer();
  }
});
document.addEventListener('change',async e=>{
  const t=e.target;if(!t||!t.dataset||t.dataset.ep==null) return;
  const f=t.files&&t.files[0], src=t.dataset.ep, d=S.dr;t.value='';if(!f||!d) return;
  if(epOf(src).length>=EP_MAX){toast('Trois photos au plus par évaluation.','bad');return;}
  if(src==='sheet') foSheetGrab(d);
  d.epBusy=true;renderDrawer();
  let data='';
  try{data=await epReduce(f);}catch(err){d.epBusy=false;renderDrawer();toast(err.message,'bad');return;}
  d.epBusy=false;
  if(S.dr!==d) return;
  if(src==='sheet'){(d.photos=d.photos||[]).push(data);renderDrawer();return;}
  const ev=foEvs().find(v=>v.id===d.id);if(!ev){renderDrawer();return;}
  await write(()=>col('eval-photos').doc(foId('p')).set(Object.assign(epDoc(ev,data),ev.exemple?{exemple:true}:{})),'Photo ajoutée');
  renderDrawer();
});
