/* Customs Community · GİM feed cards, structured delivery and job edit · 2026-11-29 */
(function(){
'use strict';
if(window.__CC_GIM_UI_20261129)return;
window.__CC_GIM_UI_20261129=true;

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.CC_AUTH?.getSession?.()?.user?.id||'';
let db=null,observer=null,decorateTimer=null,currentEdit=null,wrapped=false;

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
    border:2px solid transparent!important;
    border-radius:22px!important;
    overflow:hidden!important;
    background:#fff!important;
    box-shadow:0 8px 24px rgba(24,62,90,.075)!important;
  }
  .cc-gim-request-card.cc-gim-community{border-color:#6faed6!important}
  .cc-gim-request-card.cc-gim-expert{border-color:#d9b155!important}
  .cc-gim-request-card:before{
    content:'';display:block;height:5px;position:absolute;left:-1px;right:-1px;top:-1px;z-index:2;
  }
  .cc-gim-request-card.cc-gim-community:before{background:#438bb8}
  .cc-gim-request-card.cc-gim-expert:before{background:#bd8b2a}

  .cc-gim-request-card .ccx-question-ribbon{
    display:grid!important;
    grid-template-columns:auto auto minmax(220px,1fr)!important;
    align-items:center!important;
    gap:16px!important;
    margin:18px 18px 8px!important;
    padding:13px 16px!important;
    min-height:64px!important;
    box-sizing:border-box!important;
    border-radius:15px!important;
  }
  .cc-gim-request-card.cc-gim-community .ccx-question-ribbon{
    background:#edf7fd!important;border:1px solid #bfdeee!important;color:#315d78!important;
  }
  .cc-gim-request-card.cc-gim-expert .ccx-question-ribbon{
    background:#fff7e7!important;border:1px solid #ead7a9!important;color:#755a26!important;
  }
  .cc-gim-request-card .ccx-question-ribbon>span{
    display:inline-flex!important;align-items:center!important;justify-content:center!important;
    min-height:40px!important;padding:0 15px!important;border-radius:11px!important;
    font-size:11.5px!important;font-weight:950!important;letter-spacing:.035em!important;white-space:nowrap!important;
  }
  .cc-gim-request-card.cc-gim-community .ccx-question-ribbon>span{background:#417fa9!important;color:#fff!important}
  .cc-gim-request-card.cc-gim-expert .ccx-question-ribbon>span{background:#b9811f!important;color:#fff!important}
  .cc-gim-request-card .ccx-question-ribbon>b{
    font-size:16px!important;font-weight:900!important;line-height:1.25!important;white-space:nowrap!important;
    color:#31516a!important;
  }
  .cc-gim-request-card.cc-gim-expert .ccx-question-ribbon>b{color:#765724!important}
  .cc-gim-request-card .ccx-question-ribbon>small{
    justify-self:end!important;max-width:470px!important;text-align:right!important;
    font-size:11.5px!important;font-weight:700!important;line-height:1.45!important;color:#647f91!important;
  }

  .cc-gim-request-card .ccx-post-head{
    padding:8px 18px 0!important;align-items:center!important;
  }
  .cc-gim-request-card .ccx-user-btn b{font-size:17px!important;line-height:1.25!important}
  .cc-gim-request-card .ccx-user-btn small{font-size:12px!important;line-height:1.4!important}
  .cc-gim-request-card .ccx-topic{font-size:11.5px!important;padding:7px 11px!important}
  .cc-gim-request-card .ccx-post-body{
    padding:14px 18px 2px!important;
    font-size:17px!important;line-height:1.52!important;color:#314b60!important;
  }
  .cc-gim-request-card .ccx-post-actions{
    margin:14px 18px 18px!important;padding:14px 0 0!important;
    border-top:1px solid #e3eaef!important;
    display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:9px!important;
    min-height:52px!important;
  }
  .cc-gim-request-card .ccx-comments{display:none!important}

  .cc-gim-action{
    border:0!important;border-radius:12px!important;
    min-width:150px!important;height:46px!important;padding:0 18px!important;
    font-family:inherit!important;font-size:13.5px!important;font-weight:900!important;
    display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;
    cursor:pointer!important;
    animation:none!important;transform:none!important;filter:none!important;
    transition:background-color .14s ease,border-color .14s ease,color .14s ease!important;
    box-shadow:none!important;will-change:auto!important;
  }
  .cc-gim-action:hover,.cc-gim-action:focus,.cc-gim-action:active{
    animation:none!important;transform:none!important;filter:none!important;box-shadow:none!important;
  }
  .cc-gim-community .cc-gim-answer{background:#477fa9!important;color:#fff!important}
  .cc-gim-community .cc-gim-answer:hover{background:#3c7097!important;color:#fff!important}
  .cc-gim-expert .cc-gim-answer{background:#b98424!important;color:#fff!important}
  .cc-gim-expert .cc-gim-answer:hover{background:#a4741e!important;color:#fff!important}
  .cc-gim-edit{background:#eef4f7!important;color:#35566d!important;border:1px solid #cadbe5!important}
  .cc-gim-edit:hover{background:#e4edf2!important;border-color:#b8cedb!important;color:#2f526a!important}
  .cc-gim-solved-button{background:#e9f7ee!important;color:#247143!important;border:1px solid #b9ddc5!important;cursor:default!important}
  .cc-gim-solved-badge{
    display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:6px 10px;
    background:#e7f7ec;color:#277244;border:1px solid #b6ddc3;font-size:10.5px;font-weight:900;white-space:nowrap;
  }
  .cc-gim-request-card.is-gim-solved{border-color:#66aa7d!important}
  .cc-gim-request-card.is-gim-solved:before{background:#489362!important}
  .cc-gim-request-card.is-gim-solved .ccx-question-ribbon{background:#eff9f2!important;border-color:#c8e5d1!important}
  .cc-gim-request-card.is-gim-solved .ccx-question-ribbon>span{background:#408a59!important}
  .cc-gim-request-card.is-gim-solved .ccx-solved-flag{font-size:11px!important}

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
    display:grid;grid-template-columns:minmax(190px,.72fr) minmax(280px,1.28fr);gap:11px;
    margin:13px 0;padding:14px;border:1px solid #cbdfe9;border-radius:13px;background:#f5fafc;
  }
  #ccjobsStructuredGtipFields[hidden]{display:none!important}
  #ccjobsStructuredGtipFields label{display:grid;gap:6px;font-size:11px;font-weight:900;color:#34566b}
  #ccjobsStructuredGtipFields label span{display:flex;gap:4px}
  #ccjobsStructuredGtipFields em{font-style:normal;color:#c84450}
  #ccjobsStructuredGtipFields input,#ccjobsStructuredGtipFields textarea{
    width:100%;box-sizing:border-box;border:1px solid #c8dae5;border-radius:10px;background:#fff;
    padding:10px 11px;font:inherit;font-size:12.5px;color:#29495d;outline:none
  }
  #ccjobsStructuredGtipFields textarea{min-height:80px;resize:vertical}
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

function ensureEditModal(){
  if($('ccGimEditModal'))return;
  const el=document.createElement('section');
  el.id='ccGimEditModal';el.hidden=true;
  el.innerHTML=`
    <div class="cc-gim-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="ccGimEditTitle">
      <div class="cc-gim-edit-head"><div><small>GÜMRÜK İŞ MERKEZİ</small><h3 id="ccGimEditTitle">İşi Düzenle</h3></div><button class="cc-gim-close" type="button" aria-label="Kapat">×</button></div>
      <div id="ccGimEditTopic" class="cc-gim-edit-topic"></div>
      <label>İş açıklaması <em>*</em><textarea id="ccGimEditBody" maxlength="3000"></textarea></label>
      <section id="ccGimEditSimulation" hidden>
        <h4>Simülasyon Bilgileri</h4><small>Miktar ve Brüt KG ayrı ve zorunlu alanlardır.</small>
        <div class="cc-gim-edit-grid">
          <label>İşlem Türü <em>*</em><select id="ccGimEditTrade"><option value="">Seçin</option><option>İthalat</option><option>İhracat</option><option>Transit Ticaret</option><option>Diğer</option></select></label>
          <label>GTİP <em>*</em><input id="ccGimEditGtip" inputmode="numeric" maxlength="20"></label>
          <label>Ürün Ticari Tanımı <em>*</em><input id="ccGimEditProduct" maxlength="180"></label>
          <label>Eşyanın Geldiği Ülke <em>*</em><input id="ccGimEditCountry" maxlength="100"></label>
          <label>Miktar <em>*</em><input id="ccGimEditQuantity" maxlength="80" placeholder="Örn. 1.250 adet"></label>
          <label>Brüt KG <em>*</em><input id="ccGimEditGross" maxlength="80" placeholder="Örn. 500 kg"></label>
          <label>Tutar <em>*</em><input id="ccGimEditAmount" maxlength="80" placeholder="Örn. 25.000 USD"></label>
        </div>
      </section>
      <div class="cc-gim-edit-actions"><button id="ccGimEditCancel" type="button">Vazgeç</button><button id="ccGimEditSave" type="button">Değişiklikleri Kaydet</button></div>
    </div>`;
  document.body.appendChild(el);
  el.querySelector('.cc-gim-close').onclick=closeEdit;
  $('ccGimEditCancel').onclick=closeEdit;
  $('ccGimEditSave').onclick=saveEdit;
  el.addEventListener('click',e=>{if(e.target===el)closeEdit()});
  el.addEventListener('keydown',e=>{if(e.key==='Escape')closeEdit()});
}
function closeEdit(){
  const m=$('ccGimEditModal');if(m)m.hidden=true;currentEdit=null;
}
function simulationPayloadFromEdit(){
  return {
    trade_type:$('ccGimEditTrade')?.value||'',
    gtip:$('ccGimEditGtip')?.value.trim()||'',
    product_name:$('ccGimEditProduct')?.value.trim()||'',
    origin_country:$('ccGimEditCountry')?.value.trim()||'',
    quantity:$('ccGimEditQuantity')?.value.trim()||'',
    gross_kg:$('ccGimEditGross')?.value.trim()||'',
    amount:$('ccGimEditAmount')?.value.trim()||''
  };
}
async function openEdit(jobId){
  ensureEditModal();
  const c=await client();
  if(!c)return;
  const {data,error}=await c.rpc('cc_question_job_context',{p_job_id:Number(jobId)});
  if(error){toast(error.message||'İş bilgisi alınamadı.','err');return}
  const row=Array.isArray(data)?data[0]:data;
  if(!row){toast('İş bulunamadı.','err');return}
  if(!row.is_owner){toast('Bu işi yalnızca iş sahibi düzenleyebilir.','err');return}
  if(row.solved){toast('Çözülen iş düzenlenemez.','err');return}
  currentEdit=row;
  $('ccGimEditTopic').textContent=(row.mode==='expert'?'Uzman Sorusu · ':'Topluluk Sorusu · ')+(row.topic||'');
  $('ccGimEditBody').value=row.body||'';
  const sim=$('ccGimEditSimulation'),s=row.simulation_data||{};
  sim.hidden=row.topic!=='İthalat–İhracat Simülasyonu';
  if(!sim.hidden){
    $('ccGimEditTrade').value=s.trade_type||'';
    $('ccGimEditGtip').value=s.gtip||'';
    $('ccGimEditProduct').value=s.product_name||'';
    $('ccGimEditCountry').value=s.origin_country||'';
    $('ccGimEditQuantity').value=s.quantity||'';
    $('ccGimEditGross').value=s.gross_kg||'';
    $('ccGimEditAmount').value=s.amount||'';
  }
  $('ccGimEditModal').hidden=false;
  setTimeout(()=>$('ccGimEditBody')?.focus(),30);
}
async function saveEdit(){
  if(!currentEdit)return;
  const body=$('ccGimEditBody')?.value.trim()||'';
  if(body.length<5){toast('İş açıklamasını doldurmalısın.','err');return}
  let simulation=null;
  if(currentEdit.topic==='İthalat–İhracat Simülasyonu'){
    simulation=simulationPayloadFromEdit();
    const missing=[];
    if(!simulation.trade_type)missing.push('İşlem Türü');
    if(!simulation.gtip)missing.push('GTİP');
    if(!simulation.product_name)missing.push('Ürün Ticari Tanımı');
    if(!simulation.origin_country)missing.push('Eşyanın Geldiği Ülke');
    if(!simulation.quantity)missing.push('Miktar');
    if(!simulation.gross_kg)missing.push('Brüt KG');
    if(!simulation.amount)missing.push('Tutar');
    if(missing.length){toast('Zorunlu alanları tamamla: '+missing.join(', ')+'.','err');return}
  }
  const btn=$('ccGimEditSave'),old=btn.textContent;btn.disabled=true;btn.textContent='Kaydediliyor…';
  try{
    const c=await client();
    const {error}=await c.rpc('cc_question_update',{p_job_id:Number(currentEdit.job_id),p_body:body,p_simulation:simulation});
    if(error)throw error;
    closeEdit();
    toast('İş güncellendi.','ok');
    try{await window.CCCommunity?.loadFeed?.(true)}catch(_){}
    try{await window.CCCommunity?.loadJobs?.()}catch(_){}
    scheduleDecorate();
  }catch(e){toast(e.message||'İş güncellenemedi.','err')}
  finally{btn.disabled=false;btn.textContent=old}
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
      '<label><span>Gümrük Yorum Kuralı <em>*</em></span><textarea id="ccjobsGtipBasis" maxlength="2500" placeholder="Uygulanan Gümrük Yorum Kuralını ve sınıflandırma gerekçesini yazın."></textarea></label>';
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
  const own=String(row.asker_id)===String(uid());
  if(row.solved){
    const solved=document.createElement('span');
    solved.className='cc-gim-action cc-gim-solved-button';
    solved.textContent='✓ Çözüldü';
    actions.appendChild(solved);
    return;
  }
  const btn=document.createElement('button');
  btn.type='button';
  if(own){
    btn.className='cc-gim-action cc-gim-edit';
    btn.textContent='✎ İşi Düzenle';
    btn.onclick=()=>openEdit(row.job_id);
  }else{
    btn.className='cc-gim-action cc-gim-answer';
    btn.textContent='Yanıtla →';
    btn.onclick=()=>goToJob(row.job_id);
  }
  actions.appendChild(btn);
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
  if(ribbon){
    const label=ribbon.querySelector(':scope > span');
    if(label)label.textContent=row.mode==='expert'?'★ UZMAN SORUSU':'● TOPLULUK SORUSU';
    const oldSolved=ribbon.querySelector('.cc-gim-solved-badge');
    if(row.solved&&!oldSolved){
      const badge=document.createElement('strong');
      badge.className='cc-gim-solved-badge';
      badge.textContent='✓ ÇÖZÜLDÜ';
      ribbon.appendChild(badge);
    }
  }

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
      const r=base.apply(this,arguments);
      setTimeout(()=>{ensureGrossKg();if($('ccqSimGrossKg'))$('ccqSimGrossKg').value=''},20);
      return r;
    };
  }
  if(typeof c.closeAsk==='function'){
    const base=c.closeAsk;
    c.closeAsk=function(){if($('ccqSimGrossKg'))$('ccqSimGrossKg').value='';return base.apply(this,arguments)};
  }
  if(typeof c.submitAsk==='function'){
    const base=c.submitAsk;
    c.submitAsk=async function(){
      ensureGrossKg();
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
  installStyles();ensureEditModal();ensureGrossKg();ensureGtipFields();
  patchRpc().catch(()=>{});
  wrapCommunity();observe();scheduleDecorate();
  window.addEventListener('cc-authenticated',()=>{db=null;patchRpc().catch(()=>{});setTimeout(()=>{wrapCommunity();scheduleDecorate()},80)});
  window.addEventListener('cc-logged-out',()=>{db=null;currentEdit=null;closeEdit()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();