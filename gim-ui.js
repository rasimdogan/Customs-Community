/* Customs Community · GİM feed cards, structured delivery and job edit · 2026-11-29 */
(function(){
'use strict';
if(window.__CC_GIM_UI_20261129)return;
window.__CC_GIM_UI_20261129=true;

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.CC_AUTH?.getSession?.()?.user?.id||'';
let db=null,observer=null,decorateTimer=null,currentEdit=null,wrapped=false,editLaunching=false,editNewFiles=[],editExistingFiles=[],editOriginalFileHandler=null;

function toast(message,type='info'){
  try{if(typeof window.ccToast==='function'){window.ccToast(message,type,4500);return}}catch(_){}
  window.alert(message);
}
async function client(){
  if(db)return db;
  db=await window.CC_AUTH?.getClient?.();
  return db;
}

function installStyles(){
  if($('ccGimUi20261129Style'))return;
  const s=document.createElement('style');
  s.id='ccGimUi20261129Style';
  s.textContent=`
  .cc-gim-request-card{
    position:relative!important;
    border:1px solid #e0e7ec!important;
    border-left:4px solid #6ea5c8!important;
    border-radius:16px!important;
    overflow:hidden!important;
    background:#fff!important;
    box-shadow:0 3px 12px rgba(31,56,73,.055)!important;
  }
  .cc-gim-request-card.cc-gim-expert{border-left-color:#c9a253!important}
  .cc-gim-request-card:before{display:none!important}
  .cc-gim-request-card .ccx-question-ribbon{display:none!important}

  .cc-gim-meta-row{
    display:flex;align-items:center;gap:7px;min-height:28px;
    margin:16px 18px 2px;padding:0;
  }
  .cc-gim-meta-pill{
    display:inline-flex;align-items:center;height:27px;padding:0 9px;border-radius:999px;
    font-size:10px;font-weight:850;line-height:1;white-space:nowrap;
  }
  .cc-gim-community .cc-gim-meta-kind{background:#edf6fb;color:#3d7190;border:1px solid #d8e9f3}
  .cc-gim-expert .cc-gim-meta-kind{background:#fff7e8;color:#806225;border:1px solid #eadab5}
  .cc-gim-meta-topic{background:#f4f6f8;color:#526b7b;border:1px solid #e5eaed}
  .cc-gim-meta-status{
    margin-left:auto;font-size:9.8px;font-weight:750;color:#8797a2;white-space:nowrap;
  }
  .cc-gim-meta-solved{
    margin-left:auto;background:#edf8f1;color:#34724a;border:1px solid #cce4d4!important;
  }

  .cc-gim-request-card .ccx-post-head{
    padding:11px 18px 0!important;align-items:center!important;gap:11px!important;
  }
  .cc-gim-request-card .ccx-post-avatar-btn .ccx-avatar{
    width:48px!important;height:48px!important;border-width:2px!important;
  }
  .cc-gim-request-card .ccx-user-btn{min-width:0!important}
  .cc-gim-request-card .ccx-user-btn b{
    font-size:15.5px!important;line-height:1.2!important;font-weight:850!important;color:#263f52!important;
  }
  .cc-gim-request-card .ccx-user-btn small{
    font-size:10.8px!important;line-height:1.35!important;color:#82919c!important;margin-top:3px!important;
  }
  .cc-gim-request-card .ccx-follow-mini{
    margin-left:auto!important;border:0!important;background:transparent!important;color:#2d69b4!important;
    font-size:10.5px!important;font-weight:800!important;padding:5px 3px!important;border-radius:7px!important;
    box-shadow:none!important;transform:none!important;animation:none!important;
  }
  .cc-gim-request-card .ccx-follow-mini:hover{
    background:#f2f6fa!important;color:#245998!important;box-shadow:none!important;transform:none!important;animation:none!important;
  }
  .cc-gim-request-card .ccx-topic{display:none!important}

  .cc-gim-request-card .ccx-post-body{
    margin:14px 18px 12px!important;padding:13px 15px!important;
    border:1px solid #edf1f4!important;border-radius:11px!important;background:#f9fbfc!important;
    font-size:15px!important;line-height:1.52!important;color:#334d5e!important;
  }
  .cc-gim-request-card .ccx-post-media{
    margin:0 18px 12px!important;max-width:calc(100% - 36px)!important;border-radius:10px!important;
  }

  .cc-gim-request-card .ccx-post-actions{
    margin:0 18px 15px!important;padding:0!important;border:0!important;
    display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:7px!important;min-height:36px!important;
  }
  .cc-gim-request-card .ccx-comments{display:none!important}

  .cc-gim-action{
    border-radius:9px!important;min-width:0!important;height:36px!important;padding:0 13px!important;
    font-family:inherit!important;font-size:11.5px!important;font-weight:850!important;line-height:1!important;
    display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;
    cursor:pointer!important;animation:none!important;transform:none!important;filter:none!important;
    box-shadow:none!important;will-change:auto!important;
    transition:background-color .14s ease,border-color .14s ease,color .14s ease!important;
  }
  .cc-gim-action:hover,.cc-gim-action:focus,.cc-gim-action:active{
    animation:none!important;transform:none!important;filter:none!important;box-shadow:none!important;
  }
  .cc-gim-community .cc-gim-answer{
    background:#4e82a7!important;color:#fff!important;border:1px solid #4e82a7!important;
  }
  .cc-gim-community .cc-gim-answer:hover{background:#447493!important;border-color:#447493!important}
  .cc-gim-expert .cc-gim-answer{
    background:#b78b3d!important;color:#fff!important;border:1px solid #b78b3d!important;
  }
  .cc-gim-expert .cc-gim-answer:hover{background:#a67d35!important;border-color:#a67d35!important}
  .cc-gim-edit{
    background:#fff!important;color:#496577!important;border:1px solid #d5e0e6!important;
  }
  .cc-gim-edit:hover{background:#f5f8fa!important;border-color:#c3d3dc!important}
  .cc-gim-solved-button{display:none!important}

  .cc-gim-request-card.is-gim-solved{
    border-left-color:#78a989!important;
  }

  @media(max-width:760px){
    .cc-gim-meta-row{margin:13px 13px 2px!important;flex-wrap:wrap!important}
    .cc-gim-meta-status{width:100%;margin-left:0!important;margin-top:1px!important}
    .cc-gim-meta-solved{margin-left:0!important}
    .cc-gim-request-card .ccx-post-head{padding:10px 13px 0!important}
    .cc-gim-request-card .ccx-post-body{margin:12px 13px 10px!important;padding:12px 13px!important;font-size:14.5px!important}
    .cc-gim-request-card .ccx-post-actions{margin:0 13px 13px!important}
    .cc-gim-action{width:auto!important}
  }

  #ccqAskModal.cc-gim-edit-mode .ccq-job-create-dialog{border:1px solid #d3e1e9!important}
  #ccqAskModal.cc-gim-edit-mode #ccqAskCost{color:#667f90!important}
  #ccGimDeleteJobBtn{
    border:1px solid #e2bfc2!important;background:#fff7f7!important;color:#a3484e!important;
    border-radius:9px!important;padding:9px 12px!important;font-size:11px!important;font-weight:850!important;cursor:pointer!important;
    margin-right:auto!important;
  }
  #ccGimDeleteJobBtn:hover{background:#fceced!important}
  .cc-gim-existing-head{
    width:100%;font-size:9.5px;font-weight:900;color:#778b99;letter-spacing:.04em;margin:3px 0 2px;
  }
  .cc-gim-existing-file,.cc-gim-new-file{
    display:inline-flex;align-items:center;gap:6px;padding:7px 9px;border-radius:9px;
    background:#f4f8fa;border:1px solid #dbe6ec;font-size:10.5px;color:#3f5d70;
  }
  .cc-gim-existing-file button,.cc-gim-new-file button{
    border:0;background:transparent;color:#51758b;font-weight:850;cursor:pointer;padding:1px 3px;
  }
  .cc-gim-new-file{background:#eef7fb;border-color:#d0e4ef}
  @media(max-width:760px){
    .cc-gim-request-card .ccx-question-ribbon{grid-template-columns:1fr!important;gap:7px!important;margin:12px 12px 5px!important;padding:10px!important}
    .cc-gim-request-card .ccx-question-ribbon>span{justify-self:start!important}
    .cc-gim-request-card .ccx-question-ribbon>small{justify-self:start!important;text-align:left!important;max-width:none!important}
    .cc-gim-request-card .ccx-post-head,.cc-gim-request-card .ccx-post-body{padding-left:13px!important;padding-right:13px!important}
    .cc-gim-request-card .ccx-post-body{font-size:14.5px!important}
    .cc-gim-request-card .ccx-post-actions{margin:8px 13px 12px!important}
    .cc-gim-action{width:100%!important}
  }

  #ccGimEditModal{
    position:fixed;inset:0;z-index:2147482900;background:rgba(9,27,43,.62);
    display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px);
  }
  #ccGimEditModal[hidden]{display:none!important}
  #ccGimEditModal .cc-gim-edit-dialog{
    width:min(820px,96vw);max-height:92vh;overflow:auto;background:#fff;border-radius:22px;padding:24px;
    box-shadow:0 28px 90px rgba(0,0,0,.28);color:#274459;box-sizing:border-box;
  }
  #ccGimEditModal .cc-gim-edit-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:14px}
  #ccGimEditModal .cc-gim-edit-head small{font-size:10px;font-weight:900;letter-spacing:.09em;color:#7790a1}
  #ccGimEditModal .cc-gim-edit-head h3{font-size:23px;margin:4px 0 0;color:#263f53}
  #ccGimEditModal .cc-gim-close{border:0;width:38px;height:38px;border-radius:10px;background:#f0f4f6;font-size:23px;cursor:pointer}
  #ccGimEditModal .cc-gim-edit-topic{display:inline-flex;padding:7px 10px;border-radius:999px;background:#eef5f9;font-size:11px;font-weight:850;margin-bottom:12px}
  #ccGimEditModal label{display:grid;gap:6px;font-size:11px;font-weight:850;margin-top:11px}
  #ccGimEditModal label em{font-style:normal;color:#c84450}
  #ccGimEditModal textarea,#ccGimEditModal input,#ccGimEditModal select{
    width:100%;box-sizing:border-box;border:1px solid #cbdbe5;border-radius:10px;background:#fff;color:#29495d;
    padding:11px 12px;font:inherit;font-size:13px;outline:none;
  }
  #ccGimEditModal textarea{min-height:120px;resize:vertical}
  #ccGimEditModal input:focus,#ccGimEditModal textarea:focus,#ccGimEditModal select:focus{
    border-color:#4c8cb3;box-shadow:0 0 0 3px rgba(76,140,179,.11)
  }
  #ccGimEditModal .cc-gim-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #ccGimEditModal .cc-gim-edit-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:18px;padding-top:15px;border-top:1px solid #e3e9ed}
  #ccGimEditModal .cc-gim-edit-actions button{border-radius:10px;padding:10px 15px;font-size:12px;font-weight:850;cursor:pointer}
  #ccGimEditCancel{border:1px solid #cad9e2;background:#fff;color:#476477}
  #ccGimEditSave{border:0;background:#347da7;color:#fff}
  #ccGimEditSimulation[hidden]{display:none!important}
  #ccGimDelivery{margin:15px 0;padding:15px;border:1px solid #cfe2d5;border-radius:14px;background:#f2faf5}
  #ccGimDelivery[hidden]{display:none!important}
  #ccGimDelivery .cc-gim-delivery-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
  #ccGimDelivery .cc-gim-delivery-head b{font-size:13px;color:#2d6341}
  #ccGimDelivery .cc-gim-delivery-head small{font-size:9.5px;color:#6e8978}
  #ccGimDelivery .cc-gim-delivery-grid{display:grid;grid-template-columns:.7fr 1.3fr;gap:9px}
  #ccGimDelivery .cc-gim-delivery-cell{background:#fff;border:1px solid #d9e9de;border-radius:10px;padding:10px}
  #ccGimDelivery .cc-gim-delivery-cell.full{grid-column:1/-1}
  #ccGimDelivery .cc-gim-delivery-cell small{display:block;font-size:9px;font-weight:850;color:#779083;margin-bottom:4px}
  #ccGimDelivery .cc-gim-delivery-cell b,#ccGimDelivery .cc-gim-delivery-cell p{font-size:11.5px;line-height:1.55;color:#315440;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
  #ccGimEditSimulation{margin-top:14px;padding:14px;border:1px solid #d4e2ea;border-radius:13px;background:#f8fbfd}
  #ccGimEditSimulation h4{margin:0 0 4px;font-size:14px}
  #ccGimEditSimulation>small{font-size:10px;color:#78909e}

  #ccjobsStructuredGtipFields{
    display:grid;grid-template-columns:minmax(180px,.85fr) minmax(220px,1.15fr);gap:10px;
    margin:10px 0;padding:10px 11px;border:1px solid #d4e3eb;border-radius:11px;background:#f8fbfd;
  }
  #ccjobsStructuredGtipFields[hidden]{display:none!important}
  #ccjobsStructuredGtipFields label{display:grid;gap:5px;font-size:10.5px;font-weight:850;color:#38586c}
  #ccjobsStructuredGtipFields label span{display:flex;align-items:center;gap:4px;white-space:nowrap}
  #ccjobsStructuredGtipFields em{font-style:normal;color:#c84450}
  #ccjobsStructuredGtipFields input{
    width:100%;height:42px;box-sizing:border-box;border:1px solid #c9dbe5;border-radius:9px;background:#fff;
    padding:0 11px;font:inherit;font-size:12px;color:#29495d;outline:none
  }
  #ccjobsStructuredGtipFields input::placeholder{color:#8b9aa4;font-weight:600}
  #ccjobsStructuredGtipFields input:focus{border-color:#6aa0bd;box-shadow:0 0 0 3px rgba(74,135,168,.08)}
  #ccjobsStructuredGtipFields .cc-gim-invalid,#ccqSimGrossKg.ccq-invalid{border-color:#cf5961!important;box-shadow:0 0 0 3px rgba(207,89,97,.10)!important}

  @media(min-width:761px){
    #ccqSimulationFields .ccq-sim-grid-three{grid-template-columns:1.1fr .8fr .8fr 1fr!important}
  }
  @media(max-width:760px){
    .cc-gim-request-card .ccx-question-ribbon{margin:14px 13px 6px!important;padding:11px!important}
    .cc-gim-request-card .ccx-post-head,.cc-gim-request-card .ccx-post-body{padding-left:14px!important;padding-right:14px!important}
    .cc-gim-request-card .ccx-post-body{font-size:15px!important}
    .cc-gim-request-card .ccx-post-actions{margin:10px 14px 14px!important}
    .cc-gim-action{width:100%;font-size:12.5px}
    #ccjobsStructuredGtipFields,#ccGimEditModal .cc-gim-edit-grid{grid-template-columns:1fr}
  }`;
  document.head.appendChild(s);
}

function validEditFile(f){
  return !!f&&['application/pdf','image/jpeg','image/png','image/webp'].includes(f.type)&&f.size>0&&f.size<=15*1024*1024;
}
function resetEditControls(){
  const modal=$('ccqAskModal');
  modal?.classList.remove('cc-gim-edit-mode');
  document.querySelectorAll('.ccq-question-types button,.ccq-audience-options button').forEach(b=>{
    b.disabled=false;b.style.opacity='';b.removeAttribute('title');
  });
  const del=$('ccGimDeleteJobBtn');if(del)del.remove();
  const send=$('ccqAskSend');if(send){send.disabled=false;send.innerHTML='<span>➤</span> İşi Oluştur'}
  const input=$('ccqAskFiles');
  if(input&&editOriginalFileHandler){input.onchange=editOriginalFileHandler}
  editOriginalFileHandler=null;
  editNewFiles=[];editExistingFiles=[];
}
function cleanupEditState(){
  resetEditControls();
  currentEdit=null;
}
function ensureDeleteButton(){
  let btn=$('ccGimDeleteJobBtn');
  if(btn)return btn;
  btn=document.createElement('button');
  btn.id='ccGimDeleteJobBtn';btn.type='button';btn.textContent='İşi Sil';
  btn.onclick=deleteCurrentJob;
  const send=$('ccqAskSend');
  send?.parentElement?.insertBefore(btn,send);
  return btn;
}
function renderEditFiles(){
  const box=$('ccqAskFileList');if(!box)return;
  box.innerHTML='';
  if(editExistingFiles.length){
    const head=document.createElement('div');head.className='cc-gim-existing-head';head.textContent='MEVCUT BELGELER';box.appendChild(head);
    editExistingFiles.forEach(file=>{
      const row=document.createElement('span');row.className='cc-gim-existing-file';
      const ico=document.createElement('span');ico.textContent=file.mime_type==='application/pdf'?'📄':'🖼️';
      const name=document.createElement('span');name.textContent=file.file_name||'Belge';
      row.append(ico,name);
      if(file.signed_url){
        const open=document.createElement('button');open.type='button';open.textContent='Aç';
        open.onclick=()=>window.open(file.signed_url,'_blank','noopener');
        row.appendChild(open);
      }
      box.appendChild(row);
    });
  }
  if(editNewFiles.length){
    const head=document.createElement('div');head.className='cc-gim-existing-head';head.textContent='EKLENECEK YENİ BELGELER';box.appendChild(head);
    editNewFiles.forEach((file,i)=>{
      const row=document.createElement('span');row.className='cc-gim-new-file';
      const ico=document.createElement('span');ico.textContent=file.type==='application/pdf'?'📄':'🖼️';
      const name=document.createElement('span');name.textContent=file.name;
      const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','Belgeyi kaldır');
      del.onclick=()=>{editNewFiles.splice(i,1);renderEditFiles()};
      row.append(ico,name,del);box.appendChild(row);
    });
  }
}
async function loadExistingEditFiles(jobId){
  const c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_question_attachments_list',{p_job_id:Number(jobId)});
  if(error)return;
  editExistingFiles=[];
  for(const a of (data||[]).filter(x=>x.attachment_role==='question')){
    let signed_url='';
    try{
      const signed=await c.storage.from('question-files').createSignedUrl(a.storage_path,600);
      signed_url=signed.data?.signedUrl||'';
    }catch(_){}
    editExistingFiles.push({...a,signed_url});
  }
  renderEditFiles();
}
function setupEditFilePicker(){
  const input=$('ccqAskFiles');if(!input)return;
  if(!editOriginalFileHandler)editOriginalFileHandler=input.onchange;
  input.onchange=function(){
    const incoming=Array.from(input.files||[]);
    const bad=incoming.find(f=>!validEditFile(f));
    if(bad){toast('Yalnızca PDF/JPG/PNG/WEBP ve dosya başına en fazla 15 MB kullanabilirsin.','err');input.value='';return}
    editNewFiles=[...editNewFiles,...incoming].slice(0,5);
    input.value='';renderEditFiles();
  };
}
async function uploadEditFiles(jobId,files){
  if(!files.length)return [];
  const c=await client();if(!c)return files.map(f=>f.name);
  const failed=[];
  for(const file of files){
    const safe=(file.name||'dosya').replace(/[^a-zA-Z0-9._-]+/g,'_').slice(-120);
    const path=uid()+'/'+jobId+'/question/'+(crypto.randomUUID?crypto.randomUUID():Date.now()+'_'+Math.random().toString(36).slice(2))+'_'+safe;
    const up=await c.storage.from('question-files').upload(path,file,{contentType:file.type,upsert:false});
    if(up.error){failed.push(file.name);continue}
    const reg=await c.rpc('cc_question_attachment_add',{
      p_job_id:Number(jobId),p_comment_id:null,p_role:'question',p_storage_path:path,
      p_file_name:file.name,p_mime_type:file.type,p_file_size:file.size
    });
    if(reg.error){
      failed.push(file.name);
      try{await c.storage.from('question-files').remove([path])}catch(_){}
    }
  }
  return failed;
}
function editSimulationPayload(topic){
  if(topic!=='İthalat–İhracat Simülasyonu')return null;
  return {
    trade_type:document.querySelector('.ccq-trade-types button.active')?.dataset.tradeType||'',
    origin_country:$('ccqSimCountry')?.value.trim()||'',
    quantity:$('ccqSimQuantity')?.value.trim()||'',
    gross_kg:$('ccqSimGrossKg')?.value.trim()||'',
    amount:$('ccqSimAmount')?.value.trim()||'',
    gtip:$('ccqSimGtip')?.value.trim()||'',
    product_name:$('ccqSimProductName')?.value.trim()||''
  };
}
function validateEditForm(topic,sim){
  const body=$('ccqAskText')?.value.trim()||'';
  if(!body){toast('İş açıklamasını yazmalısın.','err');return false}
  if(topic!=='İthalat–İhracat Simülasyonu')return true;
  if($('ccqSimGtipUnknown')?.checked){toast('Simülasyon işinde GTİP zorunludur.','err');return false}
  const missing=[];
  [['ccqSimGtip','GTİP',sim.gtip],['ccqSimProductName','Ürün Ticari Tanımı',sim.product_name],
   ['ccqSimCountry','Eşyanın Geldiği Ülke',sim.origin_country],['ccqSimQuantity','Miktar',sim.quantity],
   ['ccqSimGrossKg','Brüt KG',sim.gross_kg],['ccqSimAmount','Tutar',sim.amount]].forEach(([id,label,value])=>{
    const el=$(id);if(!value){missing.push(label);el?.classList.add('ccq-invalid')}else el?.classList.remove('ccq-invalid');
  });
  if(!sim.trade_type)missing.push('İşlem Türü');
  const digits=(sim.gtip||'').replace(/\D/g,'');
  if(sim.gtip&&(digits.length<4||digits.length>12)){toast('GTİP 4-12 haneli olmalıdır.','err');return false}
  if(missing.length){toast('Zorunlu alanları tamamla: '+missing.join(', ')+'.','err');return false}
  return true;
}
async function openEdit(jobId){
  const c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_question_job_context',{p_job_id:Number(jobId)});
  if(error){toast(error.message||'İş bilgisi alınamadı.','err');return}
  const row=Array.isArray(data)?data[0]:data;
  if(!row){toast('İş bulunamadı.','err');return}
  if(!row.is_owner){toast('Bu işi yalnızca iş sahibi düzenleyebilir.','err');return}
  if(row.solved){toast('Çözülen iş düzenlenemez.','err');return}

  currentEdit=row;editNewFiles=[];editExistingFiles=[];editLaunching=true;
  try{await window.CCCommunity?.openAsk?.(row.mode)}finally{editLaunching=false}
  ensureGrossKg();

  const topicBtn=document.querySelector('.ccq-question-types button[data-topic="'+CSS.escape(row.topic)+'"]');
  if(topicBtn)window.CCCommunity?.selectAskTopic?.(topicBtn);
  if(row.topic!=='İthalat–İhracat Simülasyonu'){
    const audience=document.querySelector('.ccq-audience-options button[data-ask-mode="'+CSS.escape(row.mode)+'"]');
    if(audience)window.CCCommunity?.selectAskAudience?.(audience);
  }

  $('ccqAskText').value=row.body||'';
  const sim=row.simulation_data||{};
  if(row.topic==='İthalat–İhracat Simülasyonu'){
    const trade=document.querySelector('.ccq-trade-types button[data-trade-type="'+CSS.escape(sim.trade_type||'')+'"]');
    if(trade)window.CCCommunity?.selectTradeType?.(trade);
    $('ccqSimGtip').value=sim.gtip||'';
    $('ccqSimProductName').value=sim.product_name||'';
    $('ccqSimCountry').value=sim.origin_country||'';
    $('ccqSimQuantity').value=sim.quantity||'';
    $('ccqSimGrossKg').value=sim.gross_kg||'';
    $('ccqSimAmount').value=sim.amount||'';
  }

  $('ccqAskModal')?.classList.add('cc-gim-edit-mode');
  if($('ccqAskOverline'))$('ccqAskOverline').textContent='İŞİ DÜZENLE';
  if($('ccqAskTitle'))$('ccqAskTitle').textContent='İş bilgilerini güncelle';
  if($('ccqAskCost'))$('ccqAskCost').textContent='Mevcut iş bedeli: '+Number(row.token_amount||0)+' Token · Paket değişirse yalnızca fark uygulanır.';
  if($('ccqAskSend'))$('ccqAskSend').innerHTML='<span>✓</span> Değişiklikleri Kaydet';
  ensureDeleteButton();
  setupEditFilePicker();

  if(Number(row.claim_count||0)>0){
    document.querySelectorAll('.ccq-question-types button,.ccq-audience-options button').forEach(b=>{
      b.disabled=true;b.style.opacity='.62';b.title='İş alındığı için iş türü ve konu değiştirilemez.';
    });
  }
  await loadExistingEditFiles(row.job_id);
}
async function submitEditFromAsk(){
  if(!currentEdit)return;
  const topic=document.querySelector('.ccq-question-types button.active')?.dataset.topic||currentEdit.topic;
  const mode=topic==='İthalat–İhracat Simülasyonu'
    ?'community'
    :(document.querySelector('.ccq-audience-options button.active')?.dataset.askMode||currentEdit.mode);
  const sim=editSimulationPayload(topic);
  if(!validateEditForm(topic,sim))return;
  const body=$('ccqAskText')?.value.trim()||'';
  const btn=$('ccqAskSend'),old=btn?.innerHTML||'';
  if(btn){btn.disabled=true;btn.textContent='Kaydediliyor…'}
  const jobId=Number(currentEdit.job_id),newFiles=[...editNewFiles];
  try{
    const c=await client();
    const {error}=await c.rpc('cc_question_update',{
      p_job_id:jobId,p_mode:mode,p_topic:topic,p_body:body,p_simulation:sim
    });
    if(error)throw error;
    const failed=await uploadEditFiles(jobId,newFiles);
    window.CCCommunity?.closeAsk?.();
    toast(failed.length?'İş güncellendi; bazı yeni belgeler yüklenemedi: '+failed.join(', '):'İş güncellendi.','ok');
    try{await window.CCCommunity?.loadFeed?.(true)}catch(_){}
    try{await window.CCCommunity?.loadJobs?.()}catch(_){}
    try{await window.CCCommunity?.refreshTokenBalance?.()}catch(_){}
    scheduleDecorate();
  }catch(e){toast(e.message||'İş güncellenemedi.','err')}
  finally{if(btn?.isConnected){btn.disabled=false;if(currentEdit)btn.innerHTML=old}}
}
async function deleteCurrentJob(){
  if(!currentEdit)return;
  const token=Number(currentEdit.token_amount||0);
  const extra=Number(currentEdit.claim_count||0)>0?' Bu iş daha önce bir kullanıcı tarafından alınmış; onun çalışma alanından da kaldırılacak.':'';
  if(!window.confirm('Bu işi silmek istediğine emin misin? İş ana akıştan ve GİM’den kaldırılacak, '+token+' Token hesabına iade edilecek.'+extra))return;
  const jobId=Number(currentEdit.job_id);
  const c=await client();if(!c)return;
  let paths=[];
  try{
    const files=await c.rpc('cc_question_attachments_list',{p_job_id:jobId});
    paths=(files.data||[]).map(x=>x.storage_path).filter(Boolean);
    const {data,error}=await c.rpc('cc_question_delete',{p_job_id:jobId});
    if(error)throw error;
    if(paths.length){try{await c.storage.from('question-files').remove(paths)}catch(_){}}
    const row=Array.isArray(data)?data[0]:data;
    window.CCCommunity?.closeAsk?.();
    toast('İş silindi. '+Number(row?.refunded_tokens||token)+' Token hesabına iade edildi.','ok');
    try{await window.CCCommunity?.loadFeed?.(true)}catch(_){}
    try{await window.CCCommunity?.loadJobs?.()}catch(_){}
    try{await window.CCCommunity?.refreshTokenBalance?.()}catch(_){}
    scheduleDecorate();
  }catch(e){toast(e.message||'İş silinemedi.','err')}
}

function ensureGtipFields(){
  const answer=$('ccjobsAnswerText');
  if(!answer)return null;
  let box=$('ccjobsStructuredGtipFields');
  if(!box){
    box=document.createElement('div');
    box.id='ccjobsStructuredGtipFields';box.hidden=true;
    box.innerHTML=
      '<label><span>Tespit Edilen GTİP <em>*</em></span><input id="ccjobsDetectedGtip" inputmode="numeric" maxlength="20" placeholder="Örn. 8504.40.95.90.00"></label>'+
      '<label><span>Gümrük Yorum Kuralı <em>*</em></span><input id="ccjobsGtipBasis" maxlength="160" placeholder="Örn. GYK 1 ve 6"></label>';
    answer.insertAdjacentElement('beforebegin',box);
  }
  return box;
}
function showGtipFields(show){
  const box=ensureGtipFields();if(!box)return;
  box.hidden=!show;
  if(show){
    $('ccjobsDetectedGtip').value='';
    $('ccjobsGtipBasis').value='';
    $('ccjobsDetectedGtip').classList.remove('cc-gim-invalid');
    $('ccjobsGtipBasis').classList.remove('cc-gim-invalid');
  }
}

function ensureGrossKg(){
  const q=$('ccqSimQuantity');if(!q)return;
  q.placeholder='Örn. 1.250 adet';
  q.required=true;
  let gross=$('ccqSimGrossKg');
  if(!gross){
    const field=document.createElement('div');
    field.className='ccq-sim-field';
    field.id='ccqSimGrossKgField';
    field.innerHTML='<label>Brüt KG <em>*</em></label><input id="ccqSimGrossKg" inputmode="decimal" maxlength="80" required placeholder="Örn. 500 kg">';
    q.closest('.ccq-sim-field')?.insertAdjacentElement('afterend',field);
    gross=$('ccqSimGrossKg');
  }
  if(gross)gross.required=true;
}
async function patchRpc(){
  const c=await client();
  if(!c||c.__ccGimGrossRpcPatch)return;
  const rpc=c.rpc.bind(c);
  c.rpc=function(name,args,options){
    if(name==='cc_question_create'&&args?.p_simulation){
      ensureGrossKg();
      args={...args,p_simulation:{...args.p_simulation,gross_kg:$('ccqSimGrossKg')?.value.trim()||''}};
    }
    return rpc(name,args,options);
  };
  c.__ccGimGrossRpcPatch=true;
}

async function goToJob(jobId){
  const c=window.CCCommunity;
  if(!c?.openJobs)return;
  try{
    await c.openJobs();
    setTimeout(()=>{try{c.openJobDetail?.(Number(jobId))}catch(_){}},80);
  }catch(e){toast(e.message||'GİM açılamadı.','err')}
}

function cardIds(){
  return [...document.querySelectorAll('[id^="ccxPost"]')]
    .map(el=>Number(String(el.id).replace('ccxPost','')))
    .filter(Number.isFinite);
}
function makeActions(row,card){
  const actions=card.querySelector('.ccx-post-actions');
  if(!actions)return;
  actions.innerHTML='';
  if(row.solved){actions.style.display='none';return}
  actions.style.removeProperty('display');
  const own=String(row.asker_id)===String(uid());
  const btn=document.createElement('button');
  btn.type='button';
  if(own){
    btn.className='cc-gim-action cc-gim-edit';
    btn.textContent='İşi Düzenle';
    btn.onclick=()=>openEdit(row.job_id);
  }else{
    btn.className='cc-gim-action cc-gim-answer';
    btn.textContent='GİM’de Yanıtla';
    btn.onclick=()=>goToJob(row.job_id);
  }
  actions.appendChild(btn);
}
function ensureMetaRow(row,card){
  let meta=card.querySelector('.cc-gim-meta-row');
  if(!meta){
    meta=document.createElement('div');
    meta.className='cc-gim-meta-row';
    const head=card.querySelector('.ccx-post-head');
    if(head)card.insertBefore(meta,head);else card.prepend(meta);
  }
  meta.innerHTML='';

  const kind=document.createElement('span');
  kind.className='cc-gim-meta-pill cc-gim-meta-kind';
  kind.textContent=row.mode==='expert'?'Uzman Sorusu':'Topluluk Sorusu';

  const topic=document.createElement('span');
  topic.className='cc-gim-meta-pill cc-gim-meta-topic';
  topic.textContent=(row.topic==='GTİP Sor'?'🔎 ':row.topic==='Mevzuat Sorunu'?'⚖️ ':row.topic==='Uygulamadaki Sorunlar'?'🛠️ ':row.topic==='İthalat–İhracat Simülasyonu'?'↔️ ':'')+(row.topic||'');

  meta.append(kind,topic);

  if(row.solved){
    const solved=document.createElement('span');
    solved.className='cc-gim-meta-pill cc-gim-meta-solved';
    solved.textContent='✓ Çözüldü';
    meta.appendChild(solved);
  }else{
    const status=document.createElement('span');
    status.className='cc-gim-meta-status';
    status.textContent='GİM üzerinden yanıtlanır';
    meta.appendChild(status);
  }
}
function decorateCard(row){
  const card=$('ccxPost'+row.post_id);if(!card)return;
  card.classList.add('cc-gim-request-card');
  card.classList.toggle('cc-gim-community',row.mode!=='expert');
  card.classList.toggle('cc-gim-expert',row.mode==='expert');
  card.classList.toggle('is-gim-solved',!!row.solved);
  card.dataset.ccGimJobId=row.job_id;
  card.dataset.ccGimMode=row.mode||'community';

  const ribbon=card.querySelector('.ccx-question-ribbon');
  if(ribbon)ribbon.style.setProperty('display','none','important');

  ensureMetaRow(row,card);

  const comments=card.querySelector('.ccx-comments');
  if(comments){comments.innerHTML='';comments.style.setProperty('display','none','important')}
  makeActions(row,card);
}
async function decorate(){
  const ids=[...new Set(cardIds())];
  if(!ids.length)return;
  const c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_question_job_meta',{p_post_ids:ids});
  if(error)return;
  const jobPosts=new Set((data||[]).map(x=>Number(x.post_id)));
  (data||[]).forEach(decorateCard);
  document.querySelectorAll('.cc-gim-request-card').forEach(card=>{
    const id=Number(String(card.id||'').replace('ccxPost',''));
    if(!jobPosts.has(id)){
      card.classList.remove('cc-gim-request-card','cc-gim-community','cc-gim-expert','is-gim-solved');
      delete card.dataset.ccGimJobId;delete card.dataset.ccGimMode;
    }
  });
}
function scheduleDecorate(){
  clearTimeout(decorateTimer);
  decorateTimer=setTimeout(()=>{decorateTimer=null;decorate().catch(()=>{})},90);
}

async function appendGrossToDetail(jobId){
  const c=await client();if(!c)return;
  try{
    const {data,error}=await c.rpc('cc_question_job_context',{p_job_id:Number(jobId)});
    if(error)return;
    const row=Array.isArray(data)?data[0]:data;
    const s=row?.simulation_data;
    if(!s?.gross_kg)return;
    const grid=document.querySelector('#ccfmDetailSimulation .ccfm-sim-grid');
    if(!grid||grid.querySelector('[data-cc-grosskg]'))return;
    const div=document.createElement('div');div.dataset.ccGrosskg='1';
    div.innerHTML='<small>Brüt KG</small><b>'+esc(s.gross_kg)+'</b>';
    grid.appendChild(div);
  }catch(_){}
}
async function showDelivery(jobId,row){
  const c=await client();if(!c)return;
  let host=$('ccGimDelivery');
  if(!host){
    host=document.createElement('section');
    host.id='ccGimDelivery';host.hidden=true;
    const anchor=document.querySelector('#ccjobsDetailModal .ccfm-detail-trust');
    if(anchor)anchor.insertAdjacentElement('beforebegin',host);
  }
  if(!host)return;
  host.hidden=true;host.innerHTML='';
  try{
    const {data,error}=await c.rpc('cc_question_job_delivery',{p_job_id:Number(jobId)});
    if(error)return;
    const d=Array.isArray(data)?data[0]:data;
    if(!d)return;
    const head=document.createElement('div');head.className='cc-gim-delivery-head';
    const title=document.createElement('b');title.textContent='✓ Teslim Sonucu';
    const who=document.createElement('small');who.textContent=d.responder_name?'Yanıtlayan: '+d.responder_name:'Yanıt teslim edildi';
    head.append(title,who);host.appendChild(head);
    const grid=document.createElement('div');grid.className='cc-gim-delivery-grid';
    const add=(label,value,full=false)=>{
      if(!value)return;
      const cell=document.createElement('div');cell.className='cc-gim-delivery-cell'+(full?' full':'');
      const l=document.createElement('small');l.textContent=label;
      const v=document.createElement(label==='Değerlendirme'?'p':'b');v.textContent=value;
      cell.append(l,v);grid.appendChild(cell);
    };
    if(row?.topic==='GTİP Sor'){
      add('Tespit Edilen GTİP',d.detected_gtip||'—');
      add('Gümrük Yorum Kuralı',d.basis||'—');
      add('Değerlendirme',d.answer_body||'—',true);
    }else{
      add('Değerlendirme',d.answer_body||'—',true);
    }
    host.appendChild(grid);host.hidden=false;
  }catch(_){}
}

async function fixDetailPrimary(jobId){
  const c=await client();if(!c)return;
  try{
    const {data,error}=await c.rpc('cc_question_job_context',{p_job_id:Number(jobId)});
    if(error)return;
    const row=Array.isArray(data)?data[0]:data;
    if(!row)return;
    if(row.topic==='İthalat–İhracat Simülasyonu')setTimeout(()=>appendGrossToDetail(jobId),80);
    if(row.solved)setTimeout(()=>showDelivery(jobId,row),70);
    else{const delivery=$('ccGimDelivery');if(delivery){delivery.hidden=true;delivery.innerHTML=''}}
    if(!row.is_owner)return;
    const p=$('ccfmDetailPrimary');if(!p)return;
    p.disabled=!!row.solved;
    p.removeAttribute('title');
    p.textContent=row.solved?'✓ Çözüldü':'İşi Düzenle';
    p.onclick=row.solved?null:()=>openEdit(jobId);
  }catch(_){}
}

function wrapCommunity(){
  const c=window.CCCommunity;
  if(!c||wrapped)return false;

  if(typeof c.openJobAnswer==='function'){
    const base=c.openJobAnswer;
    c.openJobAnswer=function(id){
      const r=base.apply(this,arguments);
      Promise.resolve(client()).then(x=>x?.rpc('cc_question_job_context',{p_job_id:Number(id)})).then(res=>{
        const row=Array.isArray(res?.data)?res.data[0]:res?.data;
        showGtipFields(row?.topic==='GTİP Sor');
      }).catch(()=>{});
      return r;
    };
  }
  if(typeof c.closeJobAnswer==='function'){
    const base=c.closeJobAnswer;
    c.closeJobAnswer=function(){showGtipFields(false);return base.apply(this,arguments)};
  }
  if(typeof c.submitJobAnswer==='function'){
    const base=c.submitJobAnswer;
    c.submitJobAnswer=async function(){
      const box=$('ccjobsStructuredGtipFields'),answer=$('ccjobsAnswerText');
      if(box&&!box.hidden){
        const g=$('ccjobsDetectedGtip'),b=$('ccjobsGtipBasis');
        const digits=(g?.value||'').replace(/\D/g,''),basis=(b?.value||'').trim(),body=(answer?.value||'').trim();
        let bad=false;
        if(digits.length<4||digits.length>12){g?.classList.add('cc-gim-invalid');bad=true}else g?.classList.remove('cc-gim-invalid');
        if(basis.length<5){b?.classList.add('cc-gim-invalid');bad=true}else b?.classList.remove('cc-gim-invalid');
        if(bad){toast('Tespit Edilen GTİP ve Gümrük Yorum Kuralı alanları zorunludur.','err');return}
        if(!body){toast('Değerlendirme alanını doldurmalısın.','err');return}
        const original=answer.value;
        answer.value='Tespit Edilen GTİP: '+digits+'\nGümrük Yorum Kuralı: '+basis+'\n\nDeğerlendirme:\n'+body;
        try{
          const result=await base.apply(this,arguments);
          scheduleDecorate();
          return result;
        }finally{if(answer?.isConnected)answer.value=original}
      }
      const result=await base.apply(this,arguments);scheduleDecorate();return result;
    };
  }
  if(typeof c.openJobDetail==='function'){
    const base=c.openJobDetail;
    c.openJobDetail=function(id){
      const r=base.apply(this,arguments);
      setTimeout(()=>fixDetailPrimary(id),35);
      return r;
    };
  }
  if(typeof c.openAsk==='function'){
    const base=c.openAsk;
    c.openAsk=function(){
      if(!editLaunching&&currentEdit)cleanupEditState();
      const r=base.apply(this,arguments);
      setTimeout(()=>{ensureGrossKg();if(!currentEdit&&$('ccqSimGrossKg'))$('ccqSimGrossKg').value=''},20);
      return r;
    };
  }
  if(typeof c.closeAsk==='function'){
    const base=c.closeAsk;
    c.closeAsk=function(){
      const r=base.apply(this,arguments);
      if($('ccqSimGrossKg'))$('ccqSimGrossKg').value='';
      cleanupEditState();
      return r;
    };
  }
  if(typeof c.submitAsk==='function'){
    const base=c.submitAsk;
    c.submitAsk=async function(){
      ensureGrossKg();
      if(currentEdit)return await submitEditFromAsk();
      const sim=$('ccqSimulationFields'),gross=$('ccqSimGrossKg');
      if(sim&&!sim.hidden&&!String(gross?.value||'').trim()){
        gross?.classList.add('ccq-invalid');
        toast('Zorunlu alanları tamamla: Brüt KG.','err');
        return;
      }
      gross?.classList.remove('ccq-invalid');
      return await base.apply(this,arguments);
    };
  }
  if(typeof c.loadFeed==='function'){
    const base=c.loadFeed;
    c.loadFeed=async function(){const r=await base.apply(this,arguments);scheduleDecorate();return r};
  }

  c.openGimJob=goToJob;
  c.editGimJob=openEdit;
  wrapped=true;
  return true;
}

function observe(){
  observer?.disconnect();
  observer=new MutationObserver(records=>{
    if(records.some(r=>r.addedNodes.length)){
      ensureGrossKg();ensureGtipFields();wrapCommunity();scheduleDecorate();
    }
  });
  observer.observe(document.body,{childList:true,subtree:true});
}

function init(){
  installStyles();ensureGrossKg();ensureGtipFields();
  patchRpc().catch(()=>{});
  wrapCommunity();observe();scheduleDecorate();
  window.addEventListener('cc-authenticated',()=>{db=null;patchRpc().catch(()=>{});setTimeout(()=>{wrapCommunity();scheduleDecorate()},80)});
  window.addEventListener('cc-logged-out',()=>{db=null;cleanupEditState()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();