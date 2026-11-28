/* Public library folder navigation and follow label sync. */
(function(){
'use strict';
if(window.CC_SOCIAL_V2)return;
window.CC_SOCIAL_V2=true;
const CC_PRO_TOPICS=[
 {name:'Uygulamadaki Sorunlar',icon:'🛠️',desc:'Beyanname, gümrük uygulaması, operasyon, sistem ve sahada yaşanan problemler'},
 {name:'Mevzuat Sorunu',icon:'⚖️',desc:'Kanun, yönetmelik, tebliğ, genelge ve mevzuat yorumları'},
 {name:'Gümrük Gündemi',icon:'📰',desc:'Yeni düzenlemeler, sektör gelişmeleri ve tartışmalar'},
 {name:'GTİP Sor',icon:'🔎',desc:'Tarife sınıflandırması konusunda görüş alışverişi'}
];
let ccProTopic='Gümrük Gündem',ccProDb=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v??'').toLocaleLowerCase('tr-TR').replace(/\s+/g,' ').trim();
const me=()=>window.CC_AUTH?.getSession?.()?.user?.id;
let db=null, owner=null,folders=[],cards=[];
function css(){
 if(document.getElementById('ccSocialV2Css'))return;
 const s=document.createElement('style');s.id='ccSocialV2Css';
 s.textContent='#ccPublicFolders{display:flex;flex-wrap:wrap;gap:7px;padding:12px 0;margin:9px 0;border-top:1px solid #dce7ef}#ccPublicFolders button{background:#f2f8fc;border:1px solid #c6d8e6;border-radius:10px;padding:9px 11px;color:#254a65;cursor:pointer;font-weight:700;font-size:12px}#ccFolderBrowse{position:fixed;inset:0;z-index:100500;background:#061a2bb8;display:flex;align-items:center;justify-content:center;padding:14px}#ccFolderBrowse[hidden]{display:none!important}#ccFolderBrowse *{box-sizing:border-box}#ccFolderBrowse>section{width:min(820px,100%);max-height:88vh;overflow:auto;background:#f7fafc;color:#253f55;border-radius:18px;padding:20px}#ccFolderBrowse header{display:flex;align-items:center;justify-content:space-between;gap:10px}#ccFolderBrowse h2{font-size:20px;margin:0}#ccFolderBrowse .ccf-grid{display:grid;grid-template-columns:170px 1fr;gap:14px;margin-top:17px}#ccFolderBrowse .ccf-nav{display:flex;flex-direction:column;gap:7px}#ccFolderBrowse button{cursor:pointer;background:#f0f6fa;color:#214963;border:1px solid #c6d9e5;border-radius:9px;padding:9px;font-weight:750}#ccFolderBrowse button[aria-pressed=true]{background:#286a92;color:white}#ccFolderBrowse .ccf-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px;align-content:start}#ccFolderBrowse article{border:1px solid #d9e6ef;border-radius:11px;background:#fff;padding:13px;overflow-wrap:anywhere}#ccFolderBrowse article h3{font-size:14px;margin:0 0 7px;color:#203b51}#ccFolderBrowse article p{font-size:12px;line-height:1.6;color:#52687b;white-space:pre-wrap}#ccFolderBrowse article small{color:#58748a}@media(max-width:600px){#ccFolderBrowse .ccf-grid{grid-template-columns:1fr}#ccFolderBrowse .ccf-nav{flex-direction:row;overflow-x:auto}#ccFolderBrowse .ccf-nav button{white-space:nowrap}}';
 document.head.appendChild(s);
}
function header(){
 return [...document.querySelectorAll('h2,h3,h4,strong,span')].find(n=>n.children.length===0&&!n.closest('#ccFolderBrowse,#ccPublicFolders')&&/^(kart kütüphanesi|kart kütüphanem|kütüphanesi|kartları)$/.test(norm(n.textContent)));
}
function mount(){
 if(!owner||owner===me())return;
 const h=header();if(!h)return;
 let bar=document.getElementById('ccPublicFolders');
 if(!bar){bar=document.createElement('nav');bar.id='ccPublicFolders';bar.setAttribute('aria-label','Üyenin kart klasörleri');}
 if(!h.parentElement?.contains(bar))h.insertAdjacentElement('afterend',bar);
 const signature=owner+':'+folders.map(f=>f.folder_id+f.card_count).join(',');
 if(bar.dataset.signature===signature)return;bar.dataset.signature=signature;
 bar.innerHTML='<button type="button" data-ccfolder="all">📚 Tüm kartlar ('+cards.length+')</button>'+
 folders.map(f=>'<button type="button" data-ccfolder="'+esc(f.folder_id)+'">📁 '+esc(f.folder_name)+' ('+f.card_count+')</button>').join('')+
 (cards.some(c=>!c.folder_id)?'<button type="button" data-ccfolder="other">📁 Klasörsüz ('+cards.filter(c=>!c.folder_id).length+')</button>':'');
 bar.querySelectorAll('button').forEach(b=>b.onclick=()=>browse(b.dataset.ccfolder));
}
function browse(selected){
 let root=document.getElementById('ccFolderBrowse');
 if(!root){
  root=document.createElement('div');root.id='ccFolderBrowse';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.innerHTML='<section><header><h2>📁 Kart Kütüphanesi</h2><button type="button" id="ccfClose">Kapat ✕</button></header><div class="ccf-grid"><nav class="ccf-nav"></nav><div class="ccf-cards"></div></div></section>';
  document.body.appendChild(root);
  root.querySelector('#ccfClose').onclick=()=>root.hidden=true;
  root.addEventListener('click',e=>{if(e.target===root)root.hidden=true});
  root.addEventListener('keydown',e=>{if(e.key==='Escape')root.hidden=true});
 }
 const options=[{id:'all',name:'Tüm kartlar',count:cards.length},...folders.map(x=>({id:x.folder_id,name:x.folder_name,count:x.card_count}))];
 if(cards.some(x=>!x.folder_id))options.push({id:'other',name:'Klasörsüz',count:cards.filter(x=>!x.folder_id).length});
 root.querySelector('.ccf-nav').innerHTML=options.map(x=>'<button type="button" data-folder="'+esc(x.id)+'" aria-pressed="'+(selected===x.id)+'">'+esc(x.name)+' ('+x.count+')</button>').join('');
 root.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>browse(b.dataset.folder));
 const shown=cards.filter(x=>selected==='all'||(selected==='other'?!x.folder_id:x.folder_id===selected));
 root.querySelector('.ccf-cards').innerHTML=shown.length?shown.map(x=>'<article><h3>'+esc(x.title)+'</h3>'+(x.code?'<small>'+esc(x.code)+'</small>':'')+'<p>'+esc(x.body||'Kart açıklaması bulunmuyor.')+'</p></article>').join(''):'<p>Bu klasörde görüntülenebilen kart bulunmuyor.</p>';
 root.hidden=false;
}
async function loadOwner(p_owner){
 if(!db||!p_owner||p_owner===me())return;
 owner=p_owner;
 try{
  const [a,b]=await Promise.all([db.rpc('cc_public_library_folders',{p_owner}),db.rpc('cc_public_library_folder_cards',{p_owner})]);
  if(a.error)throw a.error;if(b.error)throw b.error;
  if(owner!==p_owner)return;
  folders=a.data||[];cards=b.data||[];
  document.getElementById('ccPublicFolders')?.remove();mount();
 }catch(e){console.warn('Klasör bilgileri alınamadı',e)}
}
async function setup(){
 try{
  db=await window.CC_AUTH?.getClient?.();
  if(!db||db.__ccFolderReaderWrapped)return;
  const orig=db.rpc.bind(db);
  // Read-only folder extension. Follow controls are managed directly by CCCommunity.
  db.rpc=function(name,args,options){
   const result=orig(name,args,options);
   if(name==='cc_card_public_library'&&args?.p_owner&&args.p_owner!==me()){
    Promise.resolve(result).then(()=>loadOwner(args.p_owner)).catch(()=>{});
   }
   return result;
  };
  db.__ccFolderReaderWrapped=true;
  installProfessionalTopics(db);
 }catch(e){console.warn('Klasör bağlantısı kurulamadı',e)}
}

/* Hide post-header category/follow-status chips without changing the feed, follow state or post data. */
function hidePostHeaderChips(){
 const matches=[...document.querySelectorAll('span,small,strong,button,a,div')].filter(node=>
  node.children.length===0 && /^(Genel|Takiptesin)$/i.test((node.textContent||'').trim()));
 for(const node of matches){
  if(node.dataset.ccHiddenPostChip==='1')continue;
  let parent=node.parentElement,card=null;
  for(let depth=0;parent&&depth<9;depth++,parent=parent.parentElement){
   const text=parent.textContent||'';
   if(text.length>7000)break;
   if(/@[^\s]+/.test(text) && /\bYorum\b/i.test(text) && text.length>35){card=parent;break;}
  }
  if(!card)continue;
  const chipRect=node.getBoundingClientRect(),cardRect=card.getBoundingClientRect();
  if(chipRect.top-cardRect.top>230)continue;
  node.dataset.ccHiddenPostChip='1';
  node.style.setProperty('display','none','important');
 }
}
function watchPostHeaderChips(){
 let queued=false;
 const run=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;hidePostHeaderChips()})};
 run();
 const main=document.getElementById('view-community')||document.body;
 new MutationObserver(run).observe(main,{subtree:true,childList:true});
 window.addEventListener('cc-authenticated',run);
}

function installProfessionalTopics(client){
 if(!client||client.__ccProTopicsWrapped)return;
 const rpc=client.rpc.bind(client);ccProDb=client;
 client.rpc=function(name,args,options){
  if((name==='cc_community_publish'||name==='cc_community_edit_post')&&args){args={...args,p_topic:ccProTopic};}
  const out=rpc(name,args,options);
  if((name==='cc_community_comments'||name==='cc_community_comments_v2')&&args?.p_post_id){Promise.resolve(out).then(async res=>{if(res?.error)return;try{const st=await rpc('cc_community_solution_status',{p_post_id:args.p_post_id});setTimeout(()=>decorateSolutionComments(args.p_post_id,res.data||[],st.data?.[0]||st.data||{}),80)}catch(_){}})}
  return out;
 };
 client.__ccProTopicsWrapped=true;
 mountProfessionalTopics();
}
function proCss(){if(document.getElementById('ccProTopicCss'))return;const s=document.createElement('style');s.id='ccProTopicCss';s.textContent=`#ccProTopics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 12px}#ccProTopics button{display:grid;grid-template-columns:25px 1fr;text-align:left;gap:1px 8px;border:1px solid #d4e0ea;background:#f8fbfd;color:#35556d;border-radius:12px;padding:9px 10px;cursor:pointer}#ccProTopics button .i{grid-row:1/3;font-size:17px}#ccProTopics button b{font:800 12px/1.25 inherit;color:#24465f}#ccProTopics button small{font:500 10px/1.35 inherit;color:#6b8192}#ccProTopics button[aria-pressed=true]{background:#e8f3ff;border-color:#77aee5;color:#0b5fa8}#ccProTopics button[aria-pressed=true] b{color:#0b5fa8}.cc-pro-feedtag{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:4px 8px;background:#edf5fb;border:1px solid #cfe0ed;color:#28556f;font-size:10px;font-weight:850;letter-spacing:.03em;margin:0 0 7px}.cc-pro-feedtag.solved{background:#eaf9ef;border-color:#a8dcb7;color:#19723b}.cc-pro-summary{font-size:11px;color:#657b8d;margin-left:7px}@media(max-width:600px){#ccProTopics{grid-template-columns:1fr}}.cc-solution-btn{border:1px solid #9bd9ad;background:#f0fff4;color:#16733a;border-radius:8px;padding:5px 8px;font-weight:750;font-size:11px;cursor:pointer;margin-left:6px}.cc-solution-badge{display:inline-flex;align-items:center;gap:4px;background:#e9fbef;color:#16733a;border:1px solid #9bd9ad;border-radius:999px;padding:4px 8px;font-weight:800;font-size:11px;margin-left:6px}`;document.head.appendChild(s)}
function composerTextarea(){return [...document.querySelectorAll('#view-community textarea,textarea')].find(x=>{const ph=(x.placeholder||'').toLocaleLowerCase('tr-TR');return !x.closest('#ccFolderBrowse')&&(/gönderi|paylaş|aklından|ne düşün/.test(ph)||/bir gönderi başlat/.test(ph))})}
function mountProfessionalTopics(){proCss();const ta=composerTextarea();if(!ta)return;let bar=document.getElementById('ccProTopics');if(!bar){bar=document.createElement('div');bar.id='ccProTopics';bar.setAttribute('aria-label','Paylaşım türü');bar.innerHTML=CC_PRO_TOPICS.map(x=>`<button type="button" data-pro-topic="${x.name}" title="${esc(x.desc)}"><span class="i">${x.icon}</span><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></button>`).join('');bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{ccProTopic=b.dataset.proTopic;paintProTopics()})}if(!ta.parentElement.contains(bar))ta.insertAdjacentElement('afterend',bar);paintProTopics()}
function paintProTopics(){document.querySelectorAll('#ccProTopics button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.proTopic===ccProTopic)))}
function decorateSolutionComments(postId,rows,status){if(!rows?.length)return;const accepted=Number(status?.accepted_comment_id||0),can=!!status?.can_accept;for(const row of rows){const candidates=[...document.querySelectorAll('#view-community p,#view-community div,#view-community span')].filter(n=>n.children.length===0&&(n.textContent||'').trim()===(row.body||'').trim());for(const n of candidates){let box=n.parentElement;for(let i=0;box&&i<4;i++,box=box.parentElement){if((box.textContent||'').includes(row.display_name||row.username||''))break}if(!box)continue;if(box.querySelector(`[data-solution-comment="${row.id}"]`))break;const el=document.createElement(accepted===Number(row.id)?'span':'button');el.dataset.solutionComment=row.id;if(accepted===Number(row.id)){el.className='cc-solution-badge';el.textContent='✓ Çözüm';}else if(can&&!accepted){el.type='button';el.className='cc-solution-btn';el.textContent='✓ Çözüm olarak işaretle';el.onclick=async()=>{el.disabled=true;const r=await ccProDb.rpc('cc_community_accept_solution',{p_post_id:postId,p_comment_id:row.id});if(r.error){alert(r.error.message||'Çözüm işaretlenemedi.');el.disabled=false;return}decorateSolutionComments(postId,rows,{accepted_comment_id:row.id,can_accept:true})};}else continue;n.insertAdjacentElement('afterend',el);break;}}}
async function decorateFeedKnowledge(){if(!ccProDb)return;const topicNames=CC_PRO_TOPICS.map(x=>x.name);const leaves=[...document.querySelectorAll('#view-community span,#view-community small,#view-community div')].filter(n=>n.children.length===0&&topicNames.includes((n.textContent||'').trim()));for(const node of leaves){if(node.dataset.ccProDecorated)return;let card=node.parentElement;for(let i=0;card&&i<8;i++,card=card.parentElement){if(/\bYorum\b/i.test(card.textContent||'')&&(card.textContent||'').length>40)break}if(!card)continue;const postId=Number(card.dataset?.postId||card.getAttribute?.('data-id')||0);node.dataset.ccProDecorated='1';const info=CC_PRO_TOPICS.find(x=>x.name===node.textContent.trim());node.textContent=(info?.icon||'')+' '+node.textContent.trim().toLocaleUpperCase('tr-TR');node.classList.add('cc-pro-feedtag');if(postId){try{const k=await ccProDb.rpc('cc_community_post_knowledge',{p_post_id:postId});const z=k.data?.[0];if(z){if(z.solved){node.classList.add('solved');node.textContent+=' · ÇÖZÜLDÜ ✓'}const sm=document.createElement('span');sm.className='cc-pro-summary';sm.textContent=z.answer_count+' cevap · '+z.solution_count+' çözüm';node.insertAdjacentElement('afterend',sm)}}catch(_){}}}}
function watchProfessionalTopics(){let q=false;const run=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;mountProfessionalTopics();decorateFeedKnowledge()})};run();new MutationObserver(run).observe(document.getElementById('view-community')||document.body,{subtree:true,childList:true})}

function init(){
 css();setup();watchPostHeaderChips();watchProfessionalTopics();
 if(!document.getElementById('ccNotesBoardLoader')){
  const script=document.createElement('script');script.id='ccNotesBoardLoader';script.src='cc-notes-board.js?v=20261126-head7';script.defer=true;document.head.appendChild(script);
 }
 const profile=document.getElementById('ccxUserProfilePage');
 if(profile){
  let scheduled=false;
  new MutationObserver(()=>{
   if(scheduled)return;
   scheduled=true;
   setTimeout(()=>{scheduled=false;if(!profile.hidden&&owner)mount()},500);
  }).observe(profile,{childList:true,subtree:true});
 }
 window.addEventListener('cc-authenticated',setup);
 window.addEventListener('cc-logged-out',()=>{
  owner=null;folders=[];cards=[];
  document.getElementById('ccPublicFolders')?.remove();
  document.getElementById('ccFolderBrowse')?.remove();
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* GIM request card + structured delivery patch · 2026-11-29 */
(function(){
'use strict';
if(window.__ccGimRequestUiV3)return;
window.__ccGimRequestUiV3=true;

const $=id=>document.getElementById(id);
let db=null,decorateTimer=null,lastDetailJobId=null;

function toast(message,type='err'){
  if(typeof window.ccGimTopToast==='function'){window.ccGimTopToast(message,type);return}
  try{if(typeof window.ccToast==='function'){window.ccToast(message,type,4500);return}}catch(_){}
  window.alert(message);
}
function installStyle(){
  if($('ccGimRequestUiStyle'))return;
  const s=document.createElement('style');
  s.id='ccGimRequestUiStyle';
  s.textContent=`
  #view-community .cc-gim-request-card{
    border-width:2px!important;
    border-style:solid!important;
    border-radius:22px!important;
    overflow:hidden;
    transition:border-color .15s ease,box-shadow .15s ease;
  }
  #view-community .cc-gim-request-card.cc-gim-community{
    border-color:#4b9ccc!important;
    box-shadow:0 8px 26px rgba(49,124,169,.10)!important;
  }
  #view-community .cc-gim-request-card.cc-gim-expert{
    border-color:#d3a33b!important;
    box-shadow:0 8px 26px rgba(170,122,25,.11)!important;
  }
  #view-community .cc-gim-request-card.cc-gim-community:before,
  #view-community .cc-gim-request-card.cc-gim-expert:before{
    content:'';
    display:block;
    height:5px;
    margin:-1px -1px 0;
  }
  #view-community .cc-gim-request-card.cc-gim-community:before{background:#4b9ccc}
  #view-community .cc-gim-request-card.cc-gim-expert:before{background:#d3a33b}
  #view-community .cc-gim-request-card [data-cc-gim-comment-control="1"]{display:none!important}

  #ccjobsStructuredGtipFields{
    display:grid;
    grid-template-columns:minmax(180px,.7fr) minmax(260px,1.3fr);
    gap:10px;
    margin:13px 0 10px;
    padding:13px;
    border:1px solid #cddfea;
    background:#f6fafc;
    border-radius:13px;
  }
  #ccjobsStructuredGtipFields[hidden]{display:none!important}
  #ccjobsStructuredGtipFields label{display:grid;gap:5px;font-size:10px;font-weight:900;color:#36566b}
  #ccjobsStructuredGtipFields label span{display:flex;align-items:center;gap:4px}
  #ccjobsStructuredGtipFields em{font-style:normal;color:#c7434d}
  #ccjobsStructuredGtipFields input,
  #ccjobsStructuredGtipFields textarea{
    width:100%;box-sizing:border-box;border:1px solid #cbdbe5;border-radius:9px;background:#fff;
    padding:10px 11px;font:inherit;font-size:12px;color:#28465a;outline:none;
  }
  #ccjobsStructuredGtipFields textarea{min-height:78px;resize:vertical}
  #ccjobsStructuredGtipFields input:focus,
  #ccjobsStructuredGtipFields textarea:focus{border-color:#4c8fb8;box-shadow:0 0 0 3px rgba(76,143,184,.10)}
  #ccjobsStructuredGtipFields .cc-gim-invalid{border-color:#d05760!important;box-shadow:0 0 0 3px rgba(208,87,96,.10)!important}

  #ccqSimGrossKg.ccq-invalid{border-color:#d85b64!important;box-shadow:0 0 0 3px #d85b6412!important}
  @media(min-width:761px){
    #ccqSimulationFields .ccq-sim-grid-three{grid-template-columns:1.15fr .8fr .8fr 1fr!important}
  }
  @media(max-width:760px){
    #ccjobsStructuredGtipFields{grid-template-columns:1fr}
  }`;
  document.head.appendChild(s);
}

function ensureSimulationGrossKg(){
  const quantity=$('ccqSimQuantity');
  if(!quantity)return;
  quantity.placeholder='Örn. 1.250 adet';
  quantity.setAttribute('required','required');
  let gross=$('ccqSimGrossKg');
  if(!gross){
    const field=document.createElement('div');
    field.className='ccq-sim-field';
    field.id='ccqSimGrossKgField';
    field.innerHTML='<label>Brüt KG <em>*</em></label><input id="ccqSimGrossKg" inputmode="decimal" maxlength="80" required placeholder="Örn. 500 kg">';
    const quantityField=quantity.closest('.ccq-sim-field');
    if(quantityField?.parentElement) quantityField.insertAdjacentElement('afterend',field);
    gross=$('ccqSimGrossKg');
  }
  gross?.setAttribute('required','required');
}

function ensureGtipAnswerFields(){
  const modal=$('ccjobsAnswerModal'),answer=$('ccjobsAnswerText');
  if(!modal||!answer)return null;
  let box=$('ccjobsStructuredGtipFields');
  if(!box){
    box=document.createElement('div');
    box.id='ccjobsStructuredGtipFields';
    box.hidden=true;
    box.innerHTML=
      '<label><span>Tespit Edilen GTİP <em>*</em></span><input id="ccjobsDetectedGtip" inputmode="numeric" maxlength="20" placeholder="Örn. 8504.40.95.90.00"></label>'+
      '<label><span>Dayanak <em>*</em></span><textarea id="ccjobsGtipBasis" maxlength="2500" placeholder="İzahname, tarife pozisyonu metni, GYK/BTI, fasıl notu veya diğer dayanağı yazın."></textarea></label>';
    answer.insertAdjacentElement('beforebegin',box);
  }
  return box;
}
function setGtipFieldsVisible(show){
  const box=ensureGtipAnswerFields();
  if(!box)return;
  box.hidden=!show;
  if(show){
    const g=$('ccjobsDetectedGtip'),b=$('ccjobsGtipBasis');
    if(g){g.value='';g.classList.remove('cc-gim-invalid')}
    if(b){b.value='';b.classList.remove('cc-gim-invalid')}
  }
}

async function getDb(){
  if(db)return db;
  try{db=await window.CC_AUTH?.getClient?.()}catch(_){}
  return db;
}
async function installRpcPatch(){
  const client=await getDb();
  if(!client||client.__ccGimStructuredPatch)return;
  const base=client.rpc.bind(client);
  client.rpc=function(name,args,options){
    if(name==='cc_question_create'&&args?.p_simulation){
      ensureSimulationGrossKg();
      const gross=String(args.p_simulation.gross_kg||window.__ccGimGrossSubmitting||$('ccqSimGrossKg')?.value||'').trim();
      args={...args,p_simulation:{...args.p_simulation,gross_kg:gross}};
    }
    return base(name,args,options);
  };
  client.__ccGimStructuredPatch=true;
}

function postIds(){
  const out=[];
  document.querySelectorAll('#view-community [id^="ccxPost"]').forEach(el=>{
    const m=String(el.id||'').match(/^ccxPost(\d+)$/);
    if(m)out.push(Number(m[1]));
  });
  return [...new Set(out)].filter(Boolean);
}
function hideCommentControls(card){
  if(!card)return;
  const selectors=[
    '[onclick*="toggleComments"]','[onclick*="addComment"]',
    '[data-action*="comment"]','[data-cc-action*="comment"]'
  ];
  card.querySelectorAll(selectors.join(',')).forEach(el=>{
    el.dataset.ccGimCommentControl='1';
  });
  card.querySelectorAll('button,a,[role="button"],span').forEach(el=>{
    const t=(el.textContent||'').replace(/\s+/g,' ').trim();
    if(!/\bYorum\b/i.test(t))return;
    if(t.length>55)return;
    const target=el.closest('button,a,[role="button"]')||el;
    target.dataset.ccGimCommentControl='1';
  });
}
async function decorateRequestCards(){
  const ids=postIds();
  if(!ids.length)return;
  const client=await getDb();
  if(!client)return;
  const {data,error}=await client.rpc('cc_question_job_meta',{p_post_ids:ids});
  if(error)return;
  const seen=new Set();
  for(const row of data||[]){
    const id=Number(row.post_id||0),card=$('ccxPost'+id);
    if(!card)continue;
    seen.add(id);
    card.classList.add('cc-gim-request-card');
    card.classList.toggle('cc-gim-community',row.mode!=='expert');
    card.classList.toggle('cc-gim-expert',row.mode==='expert');
    card.dataset.ccGimMode=row.mode||'community';
    hideCommentControls(card);
  }
  document.querySelectorAll('#view-community .cc-gim-request-card').forEach(card=>{
    const m=String(card.id||'').match(/^ccxPost(\d+)$/);
    if(m&&!seen.has(Number(m[1]))){
      card.classList.remove('cc-gim-request-card','cc-gim-community','cc-gim-expert');
      delete card.dataset.ccGimMode;
    }
  });
}
function scheduleDecorate(){
  clearTimeout(decorateTimer);
  decorateTimer=setTimeout(()=>{decorateTimer=null;decorateRequestCards().catch(()=>{})},120);
}

async function showStructuredFieldsForJob(id){
  if(String(id).startsWith('demo:'))return;
  const client=await getDb();
  if(!client)return;
  try{
    const {data,error}=await client.rpc('cc_question_job_context',{p_job_id:Number(id)});
    if(error)return;
    const row=Array.isArray(data)?data[0]:data;
    setGtipFieldsVisible(row?.topic==='GTİP Sor');
  }catch(_){}
}

async function addGrossKgToDetail(jobId){
  if(!jobId)return;
  const client=await getDb();
  if(!client)return;
  try{
    const {data,error}=await client.rpc('cc_question_simulation_data',{p_job_id:Number(jobId)});
    if(error||!data?.gross_kg)return;
    const grid=document.querySelector('#ccfmDetailSimulation .ccfm-sim-grid');
    if(!grid||grid.querySelector('[data-cc-grosskg]'))return;
    const cell=document.createElement('div');
    cell.dataset.ccGrosskg='1';
    cell.innerHTML='<small>Brüt KG</small><b></b>';
    cell.querySelector('b').textContent=data.gross_kg;
    grid.appendChild(cell);
  }catch(_){}
}

function wrapCommunity(){
  const c=window.CCCommunity;
  if(!c||c.__ccGimUiWrapped)return false;

  if(typeof c.openJobAnswer==='function'){
    const base=c.openJobAnswer;
    c.openJobAnswer=function(id){
      const r=base.apply(this,arguments);
      setTimeout(()=>showStructuredFieldsForJob(id),20);
      return r;
    };
  }
  if(typeof c.openDemoJobAnswer==='function'){
    const base=c.openDemoJobAnswer;
    c.openDemoJobAnswer=function(){
      const r=base.apply(this,arguments);
      setTimeout(()=>{
        const q=($('ccjobsAnswerQuestion')?.textContent||'').toLocaleLowerCase('tr-TR');
        setGtipFieldsVisible(/gtip|tarife|sınıflandır/.test(q));
      },20);
      return r;
    };
  }
  if(typeof c.closeJobAnswer==='function'){
    const base=c.closeJobAnswer;
    c.closeJobAnswer=function(){setGtipFieldsVisible(false);return base.apply(this,arguments)};
  }
  if(typeof c.submitJobAnswer==='function'){
    const base=c.submitJobAnswer;
    c.submitJobAnswer=async function(){
      const box=$('ccjobsStructuredGtipFields'),answer=$('ccjobsAnswerText');
      if(box&&!box.hidden){
        const g=$('ccjobsDetectedGtip'),b=$('ccjobsGtipBasis');
        const gtip=(g?.value||'').replace(/\D/g,''),basis=(b?.value||'').trim(),body=(answer?.value||'').trim();
        let bad=false;
        if(gtip.length<4||gtip.length>12){g?.classList.add('cc-gim-invalid');bad=true}else g?.classList.remove('cc-gim-invalid');
        if(basis.length<5){b?.classList.add('cc-gim-invalid');bad=true}else b?.classList.remove('cc-gim-invalid');
        if(bad){toast('GTİP işini teslim etmek için Tespit Edilen GTİP ve Dayanak alanlarını doldurmalısın.');return}
        if(!body){toast('Değerlendirme alanını doldurmalısın.');return}
        const original=answer.value;
        answer.value='Tespit Edilen GTİP: '+gtip+'\nDayanak: '+basis+'\n\nDeğerlendirme:\n'+body;
        try{return await base.apply(this,arguments)}
        finally{if(answer?.isConnected)answer.value=original}
      }
      return await base.apply(this,arguments);
    };
  }
  if(typeof c.openAsk==='function'){
    const base=c.openAsk;
    c.openAsk=function(){
      const r=base.apply(this,arguments);
      ensureSimulationGrossKg();
      return r;
    };
  }
  if(typeof c.closeAsk==='function'){
    const base=c.closeAsk;
    c.closeAsk=function(){const x=$('ccqSimGrossKg');if(x)x.value='';return base.apply(this,arguments)};
  }
  if(typeof c.submitAsk==='function'){
    const base=c.submitAsk;
    c.submitAsk=async function(){
      ensureSimulationGrossKg();
      const sim=$('ccqSimulationFields'),gross=$('ccqSimGrossKg');
      if(sim&&!sim.hidden){
        const value=(gross?.value||'').trim();
        if(!value){gross?.classList.add('ccq-invalid');toast('Zorunlu alanları tamamla: Brüt KG.');return}
        gross?.classList.remove('ccq-invalid');
      }
      const previous=window.__ccGimGrossSubmitting;
      window.__ccGimGrossSubmitting=String(gross?.value||previous||'').trim();
      try{await installRpcPatch();return await base.apply(this,arguments)}finally{window.__ccGimGrossSubmitting=previous}
    };
  }
  if(typeof c.openJobDetail==='function'){
    const base=c.openJobDetail;
    c.openJobDetail=function(id){
      lastDetailJobId=Number(id)||null;
      const r=base.apply(this,arguments);
      setTimeout(()=>{
        addGrossKgToDetail(lastDetailJobId);
        const primary=$('ccfmDetailPrimary');
        if(primary&&/İşi Yönet/i.test(primary.textContent||'')){
          primary.disabled=false;
          primary.removeAttribute('disabled');
          primary.style.pointerEvents='auto';
          primary.onclick=async()=>{
            try{c.closeJobDetail?.()}catch(_){}
            const givenBtn=document.querySelector('.ccfm-tabs [data-jobview="given"],[data-jobview="given"]');
            if(typeof c.setJobsView==='function'){
              await c.setJobsView('given',givenBtn||null);
              setTimeout(()=>{
                const list=$('ccjobsList');
                if(list)list.scrollIntoView({behavior:'smooth',block:'start'});
              },120);
            }
          };
        }
      },180);
      return r;
    };
  }
  c.__ccGimUiWrapped=true;
  return true;
}

function init(){
  installStyle();
  ensureSimulationGrossKg();
  ensureGtipAnswerFields();
  installRpcPatch().catch(()=>{});
  wrapCommunity();
  scheduleDecorate();

  const root=$('ccxOverlay')||$('view-community')||document.body;
  const observer=new MutationObserver(records=>{
    if(records.some(r=>r.addedNodes.length)){
      ensureSimulationGrossKg();
      wrapCommunity();
      scheduleDecorate();
      if(lastDetailJobId)setTimeout(()=>addGrossKgToDetail(lastDetailJobId),80);
    }
  });
  observer.observe(root,{childList:true,subtree:true});

  document.addEventListener('click',e=>{
    const card=e.target?.closest?.('.cc-gim-request-card');
    if(!card)return;
    const control=e.target?.closest?.('[data-cc-gim-comment-control="1"],[onclick*="toggleComments"],[data-action*="comment"]');
    if(control){e.preventDefault();e.stopImmediatePropagation()}
  },true);

  window.addEventListener('cc-authenticated',()=>{
    db=null;installRpcPatch().catch(()=>{});setTimeout(()=>{wrapCommunity();scheduleDecorate()},100);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
