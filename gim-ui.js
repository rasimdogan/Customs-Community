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
  if(typeof window.ccGimTopToast==='function'){window.ccGimTopToast(message,type);return}
  try{if(typeof window.ccToast==='function'){window.ccToast(message,type,4500);return}}catch(_){}
  window.alert(message);
}
async function client(){
  if(db)return db;
  db=await window.CC_AUTH?.getClient?.();
  return db;
}

function installTopToast(){
  if(window.ccGimTopToast)return;
  let timer;
  window.ccGimTopToast=function(message,type='info'){
    let el=document.getElementById('ccGimTopToast');
    if(!el){el=document.createElement('div');el.id='ccGimTopToast';el.setAttribute('role','alert');document.body.appendChild(el)}
    Object.assign(el.style,{position:'fixed',top:'max(16px, env(safe-area-inset-top))',left:'50%',transform:'translateX(-50%)',zIndex:'2147483647',maxWidth:'min(90vw, 580px)',width:'max-content',padding:'12px 18px',borderRadius:'10px',background:type==='err'?'#a82f3b':type==='ok'?'#256b47':'#254b69',color:'#fff',fontSize:'15px',fontWeight:'600',boxShadow:'0 6px 24px #0004',whiteSpace:'normal',pointerEvents:'none',display:'block'});
    el.textContent=String(message);clearTimeout(timer);timer=setTimeout(()=>{el.style.display='none'},4500);
  };
  const baseToast=window.ccToast;
  if(typeof baseToast==='function')window.ccToast=function(message,type,...rest){
    const field=$('ccqSimGrossKg');
    if(window.__ccGimGrossSubmitting||field?.getClientRects().length){window.ccGimTopToast(message,type);return}
    return baseToast.call(this,message,type,...rest);
  };
}
function installStyles(){
  if($('ccGimUi20261129Style'))return;
  const s=document.createElement('style');
  s.id='ccGimUi20261129Style';
  s.textContent=`
  [data-gim-state="pending"]{background:#fff1c4!important;color:#926400!important}
  [data-gim-state="disputed"]{background:#fce3e3!important;color:#b52929!important}
  [data-gim-state="working"]{background:#eee6fa!important;color:#6945a0!important}
  [data-gim-state="approved"]{background:#e2f3e7!important;color:#267344!important}
  [data-gim-state="refunded"]{background:#e9ecef!important;color:#626d77!important}
  .cc-gim-info-panel{margin:12px 0;padding:14px;border:1px solid #cadce7;border-radius:12px;background:#f5f8fa;color:#20384d}
  .cc-gim-info-panel p{font-size:14px;margin:8px 0;overflow-wrap:anywhere}
  .cc-gim-info-panel textarea{display:block;width:100%;min-height:90px;margin:10px 0;padding:10px;border:1px solid #cadce7;border-radius:8px}
  .cc-gim-decision-option{display:block;padding:10px;margin:6px 0;border:1px solid #cadce7;border-radius:8px;background:white}
  .cc-gim-stars{display:inline-flex;gap:4px}
  .cc-gim-stars button{background:transparent!important;border:0!important;color:#b48116!important;font-size:24px!important;padding:2px!important;cursor:pointer}
  .cc-gim-answer-choice{border:1px solid #d2e0e8;border-radius:10px;padding:12px;margin:10px 0;background:#fff}
  .cc-gim-answer-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .cc-gim-average{color:#926400;font-size:13px;font-weight:700}
  .cc-gim-answer-choice p{white-space:pre-wrap;overflow-wrap:anywhere}
  .cc-gim-winner{display:inline-block;color:#267344;background:#e2f3e7;padding:6px 9px;border-radius:7px;font-weight:700}
  .cc-gim-wallet-secured{display:block;font-size:13px;color:#926400;font-weight:700;margin-top:5px}
  .ccfm-tabs button[data-jobview="archive"]{display:none!important}
  .cc-gim-pending-count{display:inline-flex;align-items:center;justify-content:center;min-width:21px;height:21px;border-radius:999px;padding:0 6px;background:#c43a34;color:#fff;font-size:12px;font-weight:800;margin-left:5px;vertical-align:middle}
  .cc-gim-pending-count[hidden],.cc-gim-pending-panel[hidden]{display:none!important}
  .cc-gim-pending-panel{border:1px solid #e4bc56;border-left:4px solid #d19a1b;background:#fff6db;color:#624a16;border-radius:10px;padding:12px 15px;margin:12px 0}
  .cc-gim-pending-header{display:flex!important;align-items:center;gap:7px;width:100%;border:0!important;background:transparent!important;color:#765609!important;text-align:left;padding:0!important;font-size:16px!important;cursor:pointer}
  .cc-gim-pending-hint{margin-left:auto;font-size:13px}
  .cc-gim-pending-panel p{margin:7px 0;font-size:14px;overflow-wrap:anywhere}
  .cc-gim-pending-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid #e5d6a9;border-radius:8px;padding:12px;margin-top:8px}
  .cc-gim-pending-row>div{flex:1;min-width:180px}
  .cc-gim-pending-row small{display:block;color:#725f38}
  .cc-profile-enhanced{border:1px solid #d7e2eb;border-radius:14px;overflow:hidden;background:#fff;margin:0 0 15px;color:#243a4b}
  .cc-profile-cover{height:clamp(110px,20vw,220px);position:relative;background:linear-gradient(125deg,#173b57,#397c9e)}
  .cc-profile-cover img{width:100%;height:100%;object-fit:cover;display:block}
  .cc-profile-cover img[hidden],.cc-profile-custom-form[hidden]{display:none!important}
  .cc-profile-cover-edit{position:absolute;right:10px;bottom:10px;background:#fff!important;color:#25445b!important}
  .cc-profile-enhanced-body{padding:16px}
  .cc-profile-enhanced-body h3{font-size:18px;margin:0 0 8px}
  .cc-profile-headline{font-size:15px;margin:5px 0;overflow-wrap:anywhere}
  .cc-profile-specialties{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
  .cc-profile-specialties span{font-size:13px;background:#eaf1f6;color:#315b79;border-radius:16px;padding:5px 10px}
  .cc-profile-stats-grid,.cc-profile-wallet{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin-top:12px}
  .cc-profile-stats-grid>div,.cc-profile-wallet>div{padding:12px;border:1px solid #dbe5ec;border-radius:10px;background:#f6f9fb}
  .cc-profile-stats-grid small,.cc-profile-wallet small{display:block;font-size:12px;color:#597082;margin-bottom:6px}
  .cc-profile-stats-grid strong,.cc-profile-wallet b{font-size:22px}
  .cc-profile-wallet{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cc-profile-wallet>small{grid-column:1/-1}
  .cc-profile-wallet>div:nth-child(2){background:#fff6dc;border-color:#e7d4a1}
  .cc-profile-score{display:flex;gap:7px;align-items:center;flex-wrap:wrap;font-size:14px}
  .cc-profile-stars{position:relative;display:inline-block;white-space:nowrap;color:#cbd3dc;font-size:21px;line-height:1.1;letter-spacing:1px}
  .cc-profile-stars>span{position:absolute;top:0;left:0;overflow:hidden;white-space:nowrap;color:#d49b22}
  .cc-profile-custom-form{margin-top:14px;padding:12px;background:#f3f7fa;border-radius:10px}
  .cc-profile-custom-form label{display:block;margin:10px 0;font-weight:600;font-size:14px}
  .cc-profile-custom-form input:not([type=checkbox]),.cc-profile-custom-form textarea{display:block;width:100%;padding:9px;margin:5px 0;border:1px solid #c9d9e4;border-radius:7px;background:white;color:#243a4b}
  #ccxPublicProfile .ccx-li-cover.cc-profile-native-cover{height:155px!important;aspect-ratio:auto!important;min-height:0!important;max-height:none!important;position:relative;overflow:hidden;background:linear-gradient(120deg,#173b57,#397c9e)!important}
  #ccxPublicProfile .cc-profile-cover-image,#ccxPublicProfile .cc-profile-cover-blur{position:absolute;inset:0;width:100%;height:100%;display:block}
  #ccxPublicProfile .cc-profile-cover-image{object-fit:cover;z-index:1}
  @media(max-width:650px){#ccxPublicProfile .ccx-li-cover.cc-profile-native-cover{height:104px!important}}
  #ccxSocialLayout .ccx-profile-card .ccx-profile-cover{position:relative;overflow:hidden}
  #ccxSocialLayout .cc-mini-cover-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
  #ccxSocialLayout .ccx-profile-cover [hidden]{display:none!important}
  #ccxPublicProfile .ccx-inline-profile-editor{position:static!important;transform:none!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;overflow:visible!important;display:block!important;margin:12px 24px 20px;padding:18px;border:1px solid #dbe5ec;border-radius:12px;background:#fff;color:#243a4b;box-shadow:none!important}
  #ccxPublicProfile .ccx-inline-profile-editor .ccx-drawer-head{position:static!important;padding:0 0 12px!important}
  #ccxPublicProfile .cc-profile-combined-fields{margin:15px 0 0;padding:14px;border:1px solid #dbe5ec;border-radius:10px;background:#f6f9fb}
  #ccxPublicProfile .cc-profile-combined-fields h4{font-size:16px;margin:0 0 10px}
  #ccxPublicProfile .cc-profile-combined-fields label{display:block;font-size:14px;font-weight:650;margin:10px 0}
  #ccxPublicProfile .cc-profile-combined-fields input:not([type=checkbox]),#ccxPublicProfile .cc-profile-combined-fields textarea{display:block;width:100%;margin-top:6px;padding:8px;border:1px solid #c9d9e4;border-radius:7px;background:#fff;color:#243a4b}
  #ccxPublicProfile .cc-profile-combined-fields input[type=range]{padding:0;border:0}
  #ccxPublicProfile .cc-profile-position-preview{position:relative;height:155px;overflow:hidden;border-radius:8px;background:#315b79;touch-action:none;cursor:ns-resize}
  #ccxPublicProfile .cc-profile-position-preview img{display:block;width:100%;height:100%;object-fit:cover;user-select:none}
  #ccxPublicProfile .cc-profile-position-preview img[hidden]{display:none!important}
  #ccxPublicProfile .cc-profile-combined-fields p{font-size:13px;color:#526f80}
  @media(max-width:650px){#ccxPublicProfile .ccx-inline-profile-editor{margin:10px 12px 16px;padding:12px}#ccxPublicProfile .cc-profile-position-preview{height:104px}}
  body.dark #ccxPublicProfile .ccx-inline-profile-editor,body.dark #ccxPublicProfile .cc-profile-combined-fields{background:#142d43;color:#e1ebf3;border-color:#345068}
  #ccxPublicProfile .cc-profile-cover-blur{object-fit:cover;filter:blur(18px) brightness(.65);transform:scale(1.15)}
  #ccxPublicProfile .cc-profile-native-cover [hidden]{display:none!important}
  #ccxPublicProfile .cc-profile-cover-edit{z-index:3;top:8px;bottom:auto;right:8px;font-size:12px!important;padding:6px 10px!important}
  #ccxPublicProfile .cc-profile-native-cover.has-photo+.ccx-li-head{margin-top:0!important;padding-top:12px!important}
  #ccxPublicProfile .cc-profile-native-cover.has-photo+.ccx-li-head .ccx-li-title{padding-top:0!important}
  #ccxPublicProfile .cc-profile-integrated{margin:0 24px 16px;padding:0;border:0;background:none}
  #ccxPublicProfile .cc-profile-headline{font-size:15px;font-weight:650;line-height:1.4}
  #ccxPublicProfile .cc-profile-headline:empty,#ccxPublicProfile .cc-profile-specialties:empty{display:none}
  #ccxPublicProfile .cc-profile-inline-edit{display:block;margin-top:8px;font-size:13px!important}
  #ccxPublicProfile .cc-profile-cover-help{font-size:13px;color:#5e7283}
  @media(max-width:650px){#ccxPublicProfile .cc-profile-integrated{margin:0 12px 12px}#ccxPublicProfile .cc-profile-cover-edit{font-size:11px!important}}
  /* Job details: keep long content inside the viewport, independent of page scroll. */
  #ccjobsDetailModal:not([hidden]){
    position:fixed!important;inset:0!important;box-sizing:border-box!important;
    max-height:100vh!important;max-height:100dvh!important;
    overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;
    align-items:flex-start!important;justify-content:center!important;
    padding:12px!important;-webkit-overflow-scrolling:touch;
  }
  #ccjobsDetailModal:not([hidden]) > :first-child{
    box-sizing:border-box!important;min-height:0!important;height:auto!important;
    max-height:calc(100vh - 24px)!important;max-height:calc(100dvh - 24px)!important;
    overflow-y:auto!important;overflow-x:hidden!important;
    flex-shrink:0!important;margin-block:auto!important;
    overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
    touch-action:pan-y!important;
  }
  @media(max-width:600px){
    #ccjobsDetailModal:not([hidden]){padding:6px!important}
    #ccjobsDetailModal:not([hidden]) > :first-child{
      max-height:calc(100vh - 12px)!important;max-height:calc(100dvh - 12px)!important;
      max-width:100%!important;
    }
  }
  /* Hide the legacy GIM presentation before asynchronous metadata decoration. */
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.ccx-post:not(.cc-gim-request-card):has(.ccx-question-ribbon){visibility:hidden!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.ccx-post .ccx-question-ribbon{display:none!important}
  /* Dedicated GIM layout. Scope overrides to the feed, above the legacy #ccxOverlay rules. */
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card{
    --gim-accent:#286b96;--gim-line:#8bbbd7;--gim-tint:#eaf4fa;--gim-ink:#243a4b;--gim-muted:#657888;--gim-divider:#e5edf2;
    position:relative!important;display:flex!important;flex-direction:column!important;gap:0!important;
    padding:15px 16px 12px 18px!important;margin:0 0 12px!important;min-height:0!important;height:auto!important;
    box-sizing:border-box!important;border:1px solid var(--gim-line)!important;border-left:4px solid var(--gim-accent)!important;
    border-radius:12px!important;background:#fff!important;box-shadow:0 2px 7px rgba(31,56,73,.04)!important;
    overflow:hidden!important;transform:none!important;transition:none!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card.cc-gim-expert{
    --gim-accent:#956710;--gim-line:#d9b46b;--gim-tint:#fdf4df;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card:before,
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card:after,
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-question-ribbon,
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-topic,
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-comments{display:none!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-head{
    display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:9px!important;
    margin:0!important;padding:0!important;min-height:0!important;border:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-avatar-btn{
    flex:0 0 38px!important;width:38px!important;height:38px!important;padding:0!important;margin:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-avatar{
    width:38px!important;height:38px!important;max-width:38px!important;max-height:38px!important;
    border-width:1px!important;box-shadow:none!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-user-btn{
    flex:1 1 100px!important;min-width:0!important;padding:0!important;margin:0!important;text-align:left!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-user-btn b{
    font-size:14px!important;line-height:1.3!important;font-weight:750!important;color:var(--gim-ink)!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-user-btn small{
    font-size:11px!important;line-height:1.35!important;color:var(--gim-muted)!important;margin:2px 0 0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-follow-mini{
    flex:0 0 auto!important;font-size:11px!important;font-weight:650!important;
    color:var(--gim-accent)!important;padding:4px 0!important;margin:0!important;background:transparent!important;border:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-meta-row{
    display:flex!important;flex-direction:column!important;align-items:flex-end!important;justify-content:center!important;
    flex:0 1 auto!important;gap:4px!important;margin:0 0 0 auto!important;padding:0!important;min-height:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-meta-kind{
    display:inline-flex!important;align-items:center!important;gap:5px!important;
    font-size:11px!important;line-height:1.4!important;font-weight:700!important;
    border:0!important;border-radius:5px!important;padding:4px 7px!important;
    color:var(--gim-accent)!important;background:var(--gim-tint)!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-meta-topic{
    font-size:11px!important;font-weight:600!important;line-height:1.3!important;color:var(--gim-muted)!important;
    padding:0 1px!important;background:transparent!important;border:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-body{
    margin:13px 0 12px!important;padding:0!important;min-height:0!important;height:auto!important;
    border:0!important;border-radius:0!important;background:transparent!important;
    color:var(--gim-ink)!important;font-size:15px!important;line-height:1.55!important;overflow-wrap:anywhere!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-media{margin:0 0 12px!important;max-width:100%!important;border-radius:8px!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-actions{
    display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;flex-wrap:wrap!important;
    margin:0!important;padding:9px 0 0!important;border:0!important;border-top:1px solid var(--gim-divider)!important;
    min-height:0!important;height:auto!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-footer-info{
    display:flex!important;align-items:center!important;gap:9px!important;flex-wrap:wrap!important;
    font-size:11px!important;line-height:1.4!important;color:var(--gim-muted)!important;min-width:0!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-state{
    display:inline-flex!important;align-items:center!important;gap:5px!important;font-weight:650!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-state:before{
    content:'';width:6px;height:6px;border-radius:50%;background:var(--gim-accent);flex:none;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-state.is-solved{color:#277444!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-state.is-solved:before{background:#348653}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-cost{padding-left:9px;border-left:1px solid var(--gim-divider);white-space:nowrap}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action{
    display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;
    width:auto!important;min-width:0!important;height:33px!important;min-height:33px!important;max-height:33px!important;
    padding:0 11px!important;margin:0 0 0 auto!important;box-sizing:border-box!important;
    font-family:inherit!important;font-size:12px!important;font-weight:700!important;line-height:1!important;
    border:1px solid var(--gim-line)!important;border-radius:7px!important;background:var(--gim-tint)!important;color:var(--gim-accent)!important;
    box-shadow:none!important;transform:none!important;animation:none!important;filter:none!important;transition:none!important;cursor:pointer!important;
  }
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-answer{background:var(--gim-accent)!important;color:#fff!important;border-color:var(--gim-accent)!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action:hover{background:var(--gim-accent)!important;color:#fff!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action:focus-visible{outline:2px solid var(--gim-accent)!important;outline-offset:3px!important}
  #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action svg{width:14px!important;height:14px!important;flex:none;stroke:currentColor;fill:none}
  body.dark #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card{
    --gim-ink:#e3edf5;--gim-muted:#a6b8c7;--gim-divider:#2c4356;--gim-accent:#92c5e6;--gim-line:#416984;--gim-tint:#213a50;background:#122438!important;
  }
  body.dark #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card.cc-gim-expert{--gim-accent:#e8c47a;--gim-line:#887040;--gim-tint:#3d3526}
  body.dark #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-answer,
  body.dark #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action:hover{color:#142638!important}
  body.dark #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-state.is-solved{color:#8ed2a5!important}
  @media(max-width:540px){
    #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) article.cc-gim-request-card{padding:12px 12px 10px 14px!important}
    #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-head{gap:8px!important}
    #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .cc-gim-meta-row{flex:1 0 100%!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;margin:0!important;gap:8px!important}
    #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card .ccx-post-body{margin:10px 0!important;font-size:14px!important}
    #ccxOverlay :is(#ccxFeed,#ccxProfilePosts) .cc-gim-request-card button.cc-gim-action{height:36px!important;min-height:36px!important;max-height:36px!important}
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

  $('ccqAskText').value=row.topic==='GTİP Sor'?'':(row.body||'');
  if(row.topic==='GTİP Sor')window.CCGimProductForm?.fill(row.product_data||{description:row.body||''});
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
  const product=topic==='GTİP Sor'?window.CCGimProductForm?.read():null;
  if(topic==='GTİP Sor'&&(!product||!window.CCGimProductForm.validate(product)))return;
  const sim=topic==='GTİP Sor'?product:editSimulationPayload(topic);
  if(topic!=='GTİP Sor'&&!validateEditForm(topic,sim))return;
  const body=product?product.commercial_name:($('ccqAskText')?.value.trim()||'');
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
    try{await window.CCCommunity?.refreshGimClarification?.()}catch(_){}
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
      args={...args,p_simulation:{...args.p_simulation,gross_kg:String(args.p_simulation.gross_kg||window.__ccGimGrossSubmitting||$('ccqSimGrossKg')?.value||'').trim()}};
    }
    return rpc(name,args,options);
  };
  c.__ccGimGrossRpcPatch=true;
}

async function goToJob(jobId){
  const c=window.CCCommunity;
  if(!c?.openJobs)return;
  try{
    if(!$('ccxUserProfilePage')?.hidden)c.closePublicProfile?.();
    await c.openJobs();
    await c.openJobDetail?.(Number(jobId));
  }catch(e){toast(e.message||'GİM açılamadı.','err')}
}

function gimPostCards(){return [...document.querySelectorAll('#ccxFeed article.ccx-post[id^="ccxPost"],#ccxProfilePosts article.ccx-post[id^="ccxProfilePost"]')]}
function gimPostId(card){return Number(card.id.replace(/^ccx(?:Profile)?Post/,''))}
function cardIds(){return gimPostCards().map(gimPostId).filter(id=>Number.isSafeInteger(id)&&id>0)}
function makeActions(row,card,own){
  const actions=card.querySelector('.ccx-post-actions');
  if(!actions)return;
  const info=document.createElement('div');info.className='cc-gim-footer-info';
  const state=document.createElement('span');state.className='cc-gim-state'+(row.solved?' is-solved':'');
  state.textContent=row.solved?'Çözüldü':row.status==='claimed'?'İş alındı':'Yanıt bekliyor';
  const cost=document.createElement('span');cost.className='cc-gim-cost';cost.textContent=(row.mode==='expert'?20:10)+' Token';
  info.append(state,cost);actions.replaceChildren(info);
  if(row.solved)return;
  const btn=document.createElement('button');btn.type='button';
  btn.className='cc-gim-action '+(own?'cc-gim-edit':'cc-gim-answer');
  if(own){
    btn.innerHTML='<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3l5 5L8 21H3v-5zM13 6l5 5"/></svg> İşi Düzenle';
    btn.onclick=()=>openEdit(row.job_id);
  }else{
    btn.innerHTML='Yanıtla <svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
    btn.onclick=()=>goToJob(row.job_id);
  }
  actions.appendChild(btn);
}
function ensureMetaRow(row,card){
  const head=card.querySelector('.ccx-post-head');if(!head)return;
  let meta=card.querySelector('.cc-gim-meta-row');
  if(!meta){meta=document.createElement('div');meta.className='cc-gim-meta-row'}
  const kind=document.createElement('span');kind.className='cc-gim-meta-kind';
  kind.textContent=row.mode==='expert'?'GİM · Uzman Sorusu':'GİM · Topluluk Sorusu';
  const topic=document.createElement('span');topic.className='cc-gim-meta-topic';topic.textContent=row.topic||'';
  meta.replaceChildren(kind,topic);
  head.appendChild(meta);
}
function decorateCard(row,card){
  if(!card)return;
  const own=String(row.asker_id)===String(uid())||(!uid()&&(card.dataset.ccGimOwn==='1'||!!card.querySelector('.ccx-post-actions button[onclick*="startEdit"]')));
  card.dataset.ccGimOwn=own?'1':'0';
  const key=[row.job_id,row.mode,row.topic,row.status,!!row.solved,own].join('|');
  if(card.dataset.ccGimRenderKey===key&&card.querySelector('.cc-gim-meta-row')&&card.querySelector('.cc-gim-footer-info'))return;
  card.classList.add('cc-gim-request-card');
  card.classList.toggle('cc-gim-community',row.mode!=='expert');
  card.classList.toggle('cc-gim-expert',row.mode==='expert');
  card.classList.toggle('is-gim-solved',!!row.solved);
  card.dataset.ccGimJobId=row.job_id;card.dataset.ccGimMode=row.mode||'community';
  const comments=card.querySelector('.ccx-comments');
  if(comments){comments.replaceChildren();comments.style.setProperty('display','none','important')}
  ensureMetaRow(row,card);makeActions(row,card,own);
  card.dataset.ccGimRenderKey=key;
}
async function decorate(){
  const ids=[...new Set(cardIds())];
  if(!ids.length)return;
  const c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_question_job_meta',{p_post_ids:ids});
  if(error)return;
  const jobPosts=new Set((data||[]).map(x=>Number(x.post_id)));
  const cards=gimPostCards();(data||[]).forEach(row=>cards.filter(card=>gimPostId(card)===Number(row.post_id)).forEach(card=>decorateCard(row,card)));
  document.querySelectorAll('.cc-gim-request-card').forEach(card=>{
    const id=gimPostId(card);
    if(!jobPosts.has(id)){
      card.classList.remove('cc-gim-request-card','cc-gim-community','cc-gim-expert','is-gim-solved');
      delete card.dataset.ccGimJobId;delete card.dataset.ccGimMode;
    }
  });
}
function scheduleDecorate(){
  clearTimeout(decorateTimer);
  decorateTimer=setTimeout(()=>{decorateTimer=null;decorate().catch(()=>{})},0);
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
    const anchor=document.querySelector('#ccjobsDetailModal .ccfm-detail-actions');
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

let reportJobId=null,reportBusy=false;
async function printExpandedReport(id){
  if(reportBusy)return;
  const win=window.open('','_blank');
  if(!win){toast('Rapor için açılır pencereye izin verin.','err');return}
  reportBusy=true;
  try{
    const c=await client();if(!c)throw Error('Oturum bağlantısı kurulamadı.');
    const first=x=>Array.isArray(x)?x[0]:x;
    const [a,b,j,r]=await Promise.all([
      c.rpc('cc_gim_clarification_state',{p_job_id:Number(id)}),
      c.rpc('cc_question_job_delivery',{p_job_id:Number(id)}),
      c.rpc('cc_gim_job_detail',{p_job_id:Number(id)}),
      c.rpc('cc_gim_review_state',{p_ids:[Number(id)]})
    ]);
    if(a.error||!a.data?.participant)throw Error('Rapor erişimi yok.');
    if(b.error||j.error||r.error)throw Error('Rapor bilgileri yüklenemedi.');
    const job=first(j.data),delivery=first(b.data),review=first(r.data);
    if(!job)throw Error('İş bulunamadı.');
    let identity=null;
    if(delivery?.responder_id){
      const x=await c.rpc('cc_public_identity',{p_target:delivery.responder_id});
      if(!x.error)identity=first(x.data);
    }
    const raw=String(identity?.professional_title||'').trim();
    const normalized=raw.toLocaleLowerCase('tr-TR');
    const title=({expert:'Uzman',uzman:'Uzman',practitioner:'Uygulayıcı',uygulayıcı:'Uygulayıcı',uygulayici:'Uygulayıcı'})[normalized]||raw||'Belirtilmemiş';
    const formatDate=v=>{if(!v)return '—';const d=new Date(v);return Number.isNaN(d.getTime())?'—':d.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})};
    const status=review?({pending:'Onay bekliyor',revision:'Revizyon istendi',approved:'Onaylandı',disputed:'Uyuşmazlık'}[review.state]||'Belirtilmemiş'):(job.solved?'Çözüldü':({open:'Açık',claimed:'Teslim alındı',cancelled:'İptal edildi',awaiting_info:'Ek bilgi bekleniyor',info_received:'Ek bilgi iletildi'}[job.effective_status]||'Devam ediyor'));
    const d=win.document;d.documentElement.lang='tr';d.title='GİM İş Raporu - '+id;
    const style=d.createElement('style');style.textContent='@page{size:A4;margin:17mm}*{box-sizing:border-box}body{font:12px/1.55 Arial,sans-serif;color:#20384d;margin:30px auto;max-width:780px;padding:0 12px}header{border-bottom:3px solid #294d67;padding-bottom:14px;margin-bottom:16px}h1{font-size:24px;margin:4px 0}h2{font-size:15px;border-bottom:1px solid #cfdce5;padding-bottom:6px;margin-top:22px;break-after:avoid}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}table{border-collapse:collapse;width:100%}td{border:1px solid #d9e3eb;padding:8px;vertical-align:top;overflow-wrap:anywhere}td:first-child{width:34%;font-weight:bold;background:#f1f5f8}tr{break-inside:avoid}small{color:#526a7b}button{padding:10px 18px;background:#294d67;color:#fff;border:0;border-radius:7px;cursor:pointer}@media print{body{margin:0;padding:0;max-width:none}button{display:none}}';d.head.append(style);
    const add=(tag,t,parent=d.body)=>{const e=d.createElement(tag);e.textContent=t??'';parent.append(e);return e};
    const table=rows=>{const t=d.createElement('table');for(const [k,v] of rows){const row=t.insertRow();row.insertCell().textContent=k;row.insertCell().textContent=String(v??'—')}d.body.append(t)};
    const head=d.createElement('header');d.body.append(head);add('small','CUSTOMS COMMUNITY · GÜMRÜK İŞ MERKEZİ',head);add('h1','İş ve Teslim Raporu',head);add('small','Rapor No: GİM-'+id+' · Düzenleme: '+formatDate(new Date()),head);
    add('h2','1. İş ve taraf bilgileri');
    table([['İş No',job.job_id],['İş kategorisi',job.topic],['İş türü',job.mode==='expert'?'Uzman işi':'Topluluk işi'],['İş veren',job.asker_name||job.username||'—'],['İşi tamamlayan',delivery?.responder_name||'Henüz teslim edilmedi'],['Mesleki unvan (güncel)',delivery?title:'—'],['İş bedeli',String(job.token_amount??0)+' Token'],['Oluşturulma tarihi',formatDate(job.created_at)],['Teslim tarihi',formatDate(delivery?.answered_at)],['İş durumu',status]]);
    add('h2','2. İş açıklaması');add('p',a.data.body||'—');
    add('h2','3. Ek bilgi talepleri ve yanıtları');
    if(!a.data.rounds?.length)add('p','Ek bilgi talebi bulunmuyor.');
    for(const [i,x] of (a.data.rounds||[]).entries()){
      add('p',(i+1)+'. Soru · '+(x.worker_name||'')+' · '+formatDate(x.asked_at)+'\n'+x.question);
      add('p','Yanıt · '+formatDate(x.replied_at)+'\n'+(x.reply||'Henüz yanıtlanmadı.'));
    }
    add('h2','4. Teslim sonucu');
    if(delivery){
      if(delivery.detected_gtip||delivery.basis)table([['Tespit edilen GTİP',delivery.detected_gtip],['Gümrük yorum kuralı',delivery.basis]]);
      add('p',delivery.answer_body||'—');
    }else add('p','Henüz teslim sonucu bulunmuyor.');
    add('h2','5. Onay ve revizyon bilgileri');
    table([['Onay durumu',status],['Revizyon sayısı',review?.revision_count??'Kayıt yok'],['Onay süresi sonu',formatDate(review?.deadline)],['Revizyon / uyuşmazlık gerekçesi',review?.reason||'—']]);
    add('small','Bu rapor, Gümrük İş Merkezi kayıtlarından oluşturulmuştur. Resmî gümrük belgesi niteliğinde değildir.');
    const btn=add('button','Yazdır / PDF olarak kaydet');btn.onclick=()=>win.print();
  }catch(e){win.close();toast(e.message||'Rapor oluşturulamadı.','err')}finally{reportBusy=false}
}
function bindExpandedReport(){
  const host=$('ccGimReviewPanel');if(!host)return;
  for(const b of host.querySelectorAll('button')){
    if(b.textContent.trim()!=='PDF İş Raporu'||b.dataset.expandedReport)continue;
    b.dataset.expandedReport='1';
    b.onclick=()=>{if(reportJobId!=null)printExpandedReport(reportJobId)};
  }
}

let activeGimDetail=null,activeProfile=null,decisionBusy=false;
const statusMap={pending:['Onayda','pending'],disputed:['Uyuşmazlık','disputed'],revision:['Revizyon İstendi','working'],approved:['Çözüldü','approved'],refunded:['İade ile Sonuçlandı','refunded']};
function paintGimStatus(el,state){
  if(!el)return;
  const value=statusMap[state];if(value){if(el.textContent!==value[0])el.textContent=value[0];el.dataset.gimState=value[1];return}
  const t=el.textContent.trim().toLocaleLowerCase('tr-TR');
  const k=t.includes('uyuşmazlık')?'disputed':t.includes('onay bekliyor')||t==='onayda'?'pending':/revizyon|ek bilgi|iş alındı|teslim alındı/.test(t)?'working':/çözüldü|onaylı çözüm/.test(t)?'approved':'';
  if(k)el.dataset.gimState=k;
}
function paintGimCards(){
  for(const el of document.querySelectorAll('#ccjobsList .ccjobs-status,#ccxFeed .cc-gim-state,#ccxProfilePosts .cc-gim-state,#ccfmDetailStatus'))paintGimStatus(el);
}
let pendingApprovals=[],pendingAccount='',pendingReady=false,pendingBusy=false,pendingTimer=null,pendingExpanded=false;
function renderPendingApprovals(){
  const tab=$('ccxTabJobs');
  if(tab){let badge=$('ccGimPendingNav');if(!badge){badge=document.createElement('span');badge.id='ccGimPendingNav';badge.className='cc-gim-pending-count';tab.append(badge)}badge.hidden=!pendingApprovals.length;badge.textContent=String(pendingApprovals.length);badge.title='Onay bekleyen işler'}
  const tabs=document.querySelector('#ccxJobsPanel .ccfm-tabs')||document.querySelector('.ccfm-tabs');if(!tabs)return;
  let box=$('ccGimPendingApprovals');if(!box){box=document.createElement('section');box.id='ccGimPendingApprovals';box.className='cc-gim-pending-panel';tabs.insertAdjacentElement('afterend',box)}
  box.hidden=!pendingApprovals.length;box.replaceChildren();
  if(!pendingApprovals.length)return;
  const top=document.createElement('button');top.type='button';top.className='cc-gim-pending-header';top.setAttribute('aria-expanded',String(pendingExpanded));
  const title=document.createElement('strong');title.textContent='Onay Bekleyen İşler';const count=document.createElement('span');count.className='cc-gim-pending-count';count.textContent=String(pendingApprovals.length);
  const hint=document.createElement('span');hint.textContent=pendingExpanded?'Gizle ▴':'İncele ▾';hint.className='cc-gim-pending-hint';top.append(title,count,hint);top.onclick=()=>{pendingExpanded=!pendingExpanded;renderPendingApprovals()};box.append(top);
  const message=document.createElement('p');message.textContent='Teslim edilen işler kararınızı bekliyor. Token, onay verene kadar güvence altında.';box.append(message);
  if(!pendingExpanded)return;
  for(const row of pendingApprovals){
    const item=document.createElement('article');item.className='cc-gim-pending-row';
    const copy=document.createElement('div');const name=document.createElement('b');name.textContent=row.topic+' · İş #'+row.job_id;const summary=document.createElement('p');summary.textContent=row.summary||'';const meta=document.createElement('small');meta.textContent=row.answer_count+' teslim · '+row.token_amount+' Token · '+new Date(row.last_delivery_at).toLocaleString('tr-TR');copy.append(name,summary,meta);
    if(row.deadline){const deadline=document.createElement('small');deadline.textContent='Onay süresi: '+new Date(row.deadline).toLocaleString('tr-TR');copy.append(deadline)}
    const button=document.createElement('button');button.type='button';button.textContent='Teslimi İncele';button.className='cc-gim-secondary';button.onclick=()=>window.CCCommunity.openJobDetail(Number(row.job_id));item.append(copy,button);box.append(item);
  }
}
async function refreshPendingApprovals(){
  const account=uid();if(!account){pendingApprovals=[];pendingAccount='';pendingReady=false;renderPendingApprovals();return}
  if(pendingBusy)return;pendingBusy=true;
  try{const c=await client();if(!c)return;const {data,error}=await c.rpc('cc_gim_pending_approvals');if(error||uid()!==account)return;
    const rows=data||[];const changed=JSON.stringify(rows)!==JSON.stringify(pendingApprovals)||pendingAccount!==account;
    if(pendingReady&&pendingAccount===account&&rows.some(x=>!pendingApprovals.some(y=>String(x.job_id)===String(y.job_id)&&x.last_delivery_at===y.last_delivery_at)))toast('GİM: Onayını bekleyen yeni bir teslim var.','info');
    pendingAccount=account;pendingReady=true;pendingApprovals=rows;
    if(changed||!$('ccGimPendingApprovals')||!$('ccGimPendingNav'))renderPendingApprovals();
  }catch(_){}finally{pendingBusy=false}
}
function schedulePendingApprovals(){clearTimeout(pendingTimer);pendingTimer=setTimeout(()=>refreshPendingApprovals(),150)}
async function labelDeliveryNotifications(){
  const c=await client();if(!c||!uid())return;const {data,error}=await c.rpc('cc_community_notifications',{p_limit:100});if(error)return;
  const rows=new Map((data||[]).filter(x=>x.kind==='gim_delivery_received').map(x=>[String(x.id),x]));
  for(const el of document.querySelectorAll('.ccx-notif-item')){const match=(el.getAttribute('onclick')||'').match(/openNotification\((\d+),/);const n=match&&rows.get(match[1]);if(!n)continue;const title=el.querySelector('.ccx-notif-copy b');if(title)title.textContent=(n.actor_display_name||n.actor_username||'Bir kullanıcı')+' GİM işinizi teslim etti. Onayınız bekleniyor.'}
}
let communityCardTimer,communityCardSerial=0;
function scheduleCommunityCards(){clearTimeout(communityCardTimer);communityCardTimer=setTimeout(()=>refreshCommunityCards().catch(()=>{}),70)}
async function refreshCommunityCards(){
  const cards=[...document.querySelectorAll('#ccjobsList .ccjobs-card')].map(card=>({card,id:Number(card.querySelector('[data-gim-job]')?.dataset.gimJob)})).filter(x=>Number.isSafeInteger(x.id)&&x.id>0);
  if(!cards.length||!uid())return;
  const seq=++communityCardSerial,c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_gim_community_card_state',{p_ids:[...new Set(cards.map(x=>x.id))]});if(error||seq!==communityCardSerial)return;
  const rows=new Map((data||[]).map(x=>[Number(x.job_id),x]));
  for(const {card,id} of cards){
    if(!card.isConnected)continue;const row=rows.get(id);if(!row)continue;
    const label=card.querySelector('.ccjobs-status'),token=card.querySelector('.ccjobs-token'),caption=card.querySelector('.ccfm-job-side small'),desc=card.querySelector('.ccfm-claimed');
    if(row.own_answer){
      if(!row.closed){if(label){label.textContent='Yanıt Seçimi Bekleniyor';label.dataset.gimState='pending'}if(caption)caption.textContent='GÜVENCEDEKİ TOKEN';if(token)token.textContent=token.textContent.replace(/^\+/,'');if(desc)desc.textContent='Yanıtınız teslim edildi. İş verenin seçimi bekleniyor.'}
      else if(row.chosen){if(label){label.textContent='Seçilen Yanıt';label.dataset.gimState='approved'}if(caption)caption.textContent='KAZANÇ';if(desc)desc.textContent='Yanıtınız seçildi. Token aktarıldı.'}
      else if(!/uyuşmazlık|onayda|onay bekliyor/i.test(label?.textContent||'')){if(label){label.textContent='Seçilmedi';label.dataset.gimState='refunded'}if(caption)caption.textContent='KAZANÇ';if(token)token.textContent='0 Token';if(desc)desc.textContent='İş sonuçlandı. Bu yanıt için token aktarılmadı.'}
    }else if(row.is_owner&&!row.closed&&row.answer_count>0){
      if(label){label.textContent='Yanıt Seçimi Bekleniyor';label.dataset.gimState='pending'}
      if(desc)desc.textContent=row.answer_count+' yanıt teslim edildi.';
      if(caption)caption.textContent='GÜVENCEDEKİ TOKEN';
    }
  }
}
async function refreshGimWallet(){
  const c=await client();if(!c||!uid())return;
  const {data,error}=await c.rpc('cc_gim_wallet');if(error)return;
  const row=Array.isArray(data)?data[0]:data;if(!row)return;
  const target=$('ccTokenBalanceMini');if(!target)return;
  let el=$('ccGimSecuredWallet');if(!el){el=document.createElement('span');el.id='ccGimSecuredWallet';el.className='cc-gim-wallet-secured';target.insertAdjacentElement('afterend',el)}
  el.textContent='Güvencedeki Token: '+row.secured;
}
let profileSerial=0;
function makeScore(value){
  const wrap=document.createElement('span');wrap.className='cc-profile-score';
  if(value==null){wrap.textContent='Henüz değerlendirme yok';return wrap}
  const n=Math.max(0,Math.min(5,Number(value)||0));
  const stars=document.createElement('span');stars.className='cc-profile-stars';stars.setAttribute('aria-hidden','true');stars.textContent='★★★★★';
  const fill=document.createElement('span');fill.textContent='★★★★★';fill.style.width=(n/5*100)+'%';stars.append(fill);
  const number=document.createElement('b');number.textContent=n.toFixed(1)+' / 5';wrap.append(stars,number);return wrap
}
async function showGimPerformance(id){
  if(!id)return;const serial=++profileSerial;
  const c=await client();if(!c)return;
  const own=String(id)===String(uid());
  const [perf,custom,wallet]=await Promise.all([c.rpc('cc_gim_performance',{p_worker:id}),c.from('cc_profile_customization').select('cover_path,headline,specialties,cover_position').eq('user_id',id).maybeSingle(),own?c.rpc('cc_gim_wallet'):Promise.resolve({data:null})]);
  if(serial!==profileSerial||String(activeProfile)!==String(id))return;
  const page=$('ccxUserProfilePage'),native=$('ccxPublicProfile');if(!page||page.hidden||!native)return;
  const cover=native.querySelector('.ccx-li-cover'),head=native.querySelector('.ccx-li-head'),identity=head?.querySelector('.ccx-li-title'),statsAnchor=native.querySelector('.ccx-li-stats');
  if(!cover||!head||!identity||!statsAnchor||String(window.CCCommunity?.currentUserId?.())!==String(id))return;
  const row=perf.data?.[0],details=custom.data||{},balance=wallet.data?.[0];
  $('ccGimProfilePerformance')?.remove();
  native.querySelectorAll('.cc-profile-added').forEach(e=>e.remove());
  const host=document.createElement('div');host.id='ccGimProfilePerformance';host.className='cc-profile-integrated';
  host.dataset.profileId=String(id);
  cover.classList.add('cc-profile-native-cover');
  const placeholder=cover.querySelector(':scope > span');
  const image=document.createElement('img');image.className='cc-profile-cover-image cc-profile-added';image.alt='Profil kapak fotoğrafı';image.hidden=true;cover.append(image);
  let savedUrl='';
  const displayCover=url=>{image.hidden=!url;cover.classList.toggle('has-photo',!!url);if(placeholder)placeholder.hidden=!!url;if(url){image.src=url;image.style.objectPosition='50% '+(details.cover_position??50)+'%'}else image.removeAttribute('src')};
  const setCover=async path=>{if(!path){savedUrl='';displayCover('');return}const signed=await c.storage.from('community-media').createSignedUrl(path,3600);if(serial!==profileSerial)return;if(!signed.error&&signed.data?.signedUrl){savedUrl=signed.data.signedUrl;displayCover(savedUrl)}};
  const body=host;
  const headline=document.createElement('p');headline.className='cc-profile-headline';headline.textContent=details.headline||'';
  const specialties=document.createElement('div');specialties.className='cc-profile-specialties';
  function showSpecialties(value){specialties.replaceChildren();for(const item of String(value||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean).slice(0,15)){const chip=document.createElement('span');chip.textContent=item;specialties.append(chip)}}
  headline.classList.add('cc-profile-added');specialties.classList.add('cc-profile-added');
  showSpecialties(details.specialties);
  const bio=identity.querySelector('p');if(bio){bio.before(headline,specialties)}else identity.append(headline,specialties);
  if(row){const stats=document.createElement('div');stats.className='cc-profile-stats-grid';
    const cell=(label,value)=>{const el=document.createElement('div');const l=document.createElement('small');l.textContent=label;el.append(l);if(value instanceof Node)el.append(value);else{const b=document.createElement('strong');b.textContent=value;el.append(b)}stats.append(el)};
    cell('Ortalama değerlendirme',makeScore(row.average_score));cell('Tamamlanan iş',String(row.completed));cell('Değerlendirme',String(row.review_count));body.append(stats)}
  if(own){const walletBox=document.createElement('div');walletBox.id='ccProfileWallet';walletBox.className='cc-profile-wallet';
    for(const [label,value] of [['Kullanılabilir Token',balance?.available],['Güvencedeki Token',balance?.secured]]){const cell=document.createElement('div');const l=document.createElement('small');l.textContent=label;const v=document.createElement('b');v.textContent=value==null?'—':String(value);cell.append(l,v);walletBox.append(cell)}
    const privateText=document.createElement('small');privateText.textContent='Yalnızca sen görebilirsin.';walletBox.append(privateText);body.append(walletBox);
    const edit=head.querySelector('.ccx-li-action button');if(edit){edit.textContent='Profilimi Düzenle';edit.onclick=()=>window.CCCommunity.openProfile()}

  }
  statsAnchor.insertAdjacentElement('afterend',host);await setCover(details.cover_path);
}
let miniCoverAccount='',miniCoverCache=null,miniCoverRequest=null,profileEditor=null;
function coverPosition(v){return Math.max(0,Math.min(100,Math.round(Number(v??50)||0)))}
async function ownCover(force=false){
  const id=uid();if(!id)return null;
  if(miniCoverAccount===id&&!force&&miniCoverCache&&Date.now()<miniCoverCache.expires)return miniCoverCache;
  if(miniCoverAccount===id&&miniCoverRequest&&!force)return miniCoverRequest;
  miniCoverAccount=id;
  const request=(async()=>{const c=await client();if(!c)return null;const result=await c.from('cc_profile_customization').select('cover_path,headline,specialties,cover_position').eq('user_id',id).maybeSingle();if(result.error)throw result.error;
    const details=result.data||{};let url='';if(details.cover_path){const signed=await c.storage.from('community-media').createSignedUrl(details.cover_path,3600);if(signed.error)throw signed.error;url=signed.data?.signedUrl||''}
    const value={id,details,url,expires:Date.now()+45*60000};if(String(uid())===String(id))miniCoverCache=value;return value})();
  miniCoverRequest=request;try{return await request}finally{if(miniCoverRequest===request)miniCoverRequest=null}
}
async function refreshMiniCover(force=false){
  const cover=document.querySelector('#ccxSocialLayout .ccx-profile-card .ccx-profile-cover');if(!cover)return;
  const placeholder=cover.querySelector(':scope > span');
  const id=uid();if(!id){cover.querySelector('.cc-mini-cover-image')?.remove();if(placeholder)placeholder.hidden=false;return}
  if(miniCoverAccount!==id){cover.querySelector('.cc-mini-cover-image')?.remove();if(placeholder)placeholder.hidden=false}
  try{const value=await ownCover(force);if(!value||String(uid())!==String(value.id))return;let img=cover.querySelector('.cc-mini-cover-image');
    if(!value.url){img?.remove();if(placeholder)placeholder.hidden=false;return}
    if(!img){img=document.createElement('img');img.className='cc-mini-cover-image';img.alt='';cover.prepend(img)}
    img.style.objectPosition='50% '+coverPosition(value.details.cover_position)+'%';if(img.getAttribute('src')!==value.url)img.src=value.url;if(placeholder)placeholder.hidden=true;
  }catch(e){console.warn('Kapak fotoğrafı:',e)}
}
function cancelProfileEditor(){
  if(profileEditor?.previewUrl)URL.revokeObjectURL(profileEditor.previewUrl);
  profileEditor=null;$('ccProfileCombinedFields')?.remove();
}
async function mountProfileEditor(){
  cancelProfileEditor();const id=uid();const c=await client();const fields=$('ccxProfBio')?.closest('.ccx-fields');if(!c||!id||!fields)throw Error('Profil düzenleme alanı bulunamadı.');
  const value=await ownCover(true);if(!value||String(uid())!==String(id))throw Error('Profil bilgileri alınamadı.');
  const details=value.details;const section=document.createElement('section');section.id='ccProfileCombinedFields';section.className='cc-profile-combined-fields';
  const title=document.createElement('h4');title.textContent='Kapak ve mesleki bilgiler';section.append(title);
  const label=(name,input)=>{const l=document.createElement('label');l.textContent=name;l.append(input);section.append(l)};
  const headline=document.createElement('input');headline.maxLength=120;headline.value=details.headline||'';headline.placeholder='Mesleki başlık';label('Mesleki başlık',headline);
  const specialties=document.createElement('textarea');specialties.maxLength=300;specialties.value=details.specialties||'';specialties.placeholder='Tarife, ithalat, ihracat';label('Uzmanlık alanları (virgülle ayır)',specialties);
  const file=document.createElement('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';label('Kapak fotoğrafı (en fazla 8 MB)',file);
  const preview=document.createElement('div');preview.className='cc-profile-position-preview';preview.setAttribute('aria-label','Kapak fotoğrafı konum önizlemesi');
  const img=document.createElement('img');img.alt='Kapak önizlemesi';img.draggable=false;preview.append(img);section.append(preview);
  const help=document.createElement('p');help.textContent='Görseli yukarı veya aşağı sürükle ya da kaydırıcıyı kullan. Görünen bölüm kaydedilecek.';section.append(help);
  const position=document.createElement('input');position.type='range';position.min='0';position.max='100';position.step='1';position.value=String(coverPosition(details.cover_position));label('Dikey konum',position);
  const remove=document.createElement('input');remove.type='checkbox';label('Kapak fotoğrafını kaldır',remove);
  const state={id,details,headline,specialties,file,position,remove,previewUrl:null};profileEditor=state;
  const update=()=>{img.style.objectPosition='50% '+position.value+'%';img.hidden=remove.checked||!img.getAttribute('src');preview.classList.toggle('has-photo',!img.hidden)};
  if(value.url)img.src=value.url;update();
  position.oninput=update;remove.onchange=update;
  file.onchange=()=>{const f=file.files?.[0];if(state.previewUrl){URL.revokeObjectURL(state.previewUrl);state.previewUrl=null}if(f&&(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8388608)){file.value='';toast('JPG, PNG veya WebP biçiminde en fazla 8 MB görsel seçin.','err')}
    if(file.files?.[0]){state.previewUrl=URL.createObjectURL(file.files[0]);img.src=state.previewUrl;remove.checked=false}else if(value.url)img.src=value.url;else img.removeAttribute('src');update()};
  let drag=null;preview.addEventListener('pointerdown',e=>{if(img.hidden)return;const scale=Math.max(preview.clientWidth/img.naturalWidth,preview.clientHeight/img.naturalHeight),overflow=img.naturalHeight*scale-preview.clientHeight;if(!Number.isFinite(overflow)||overflow<1)return;drag={y:e.clientY,position:Number(position.value),overflow};preview.setPointerCapture(e.pointerId);e.preventDefault()});
  preview.addEventListener('pointermove',e=>{if(!drag)return;position.value=String(coverPosition(drag.position-(e.clientY-drag.y)/drag.overflow*100));update()});for(const event of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(event,()=>{drag=null});
  fields.append(section);
}
async function saveProfileEditor(){
  const state=profileEditor;if(!state)return;if(String(state.id)!==String(uid()))throw Error('Oturum değişti.');
  const c=await client(),id=state.id,previous=state.details.cover_path||null;let uploaded=null,path=state.remove.checked?null:previous;
  try{const selected=state.file.files?.[0];if(selected&&!state.remove.checked){if(!['image/jpeg','image/png','image/webp'].includes(selected.type)||selected.size>8388608)throw Error('Geçersiz kapak fotoğrafı.');
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[selected.type];path='covers/'+id+'/'+crypto.randomUUID()+'.'+ext;const up=await c.storage.from('community-media').upload(path,selected,{contentType:selected.type,upsert:false});if(up.error)throw up.error;uploaded=path}
    const result=await c.from('cc_profile_customization').upsert({user_id:id,cover_path:path,headline:state.headline.value.trim(),specialties:state.specialties.value.trim(),cover_position:coverPosition(state.position.value),updated_at:new Date().toISOString()},{onConflict:'user_id'});if(result.error)throw result.error;
    uploaded=null;state.details.cover_path=path;miniCoverCache=null;if(previous&&previous!==path)await c.storage.from('community-media').remove([previous]);await refreshMiniCover(true);
  }catch(e){if(uploaded)await c.storage.from('community-media').remove([uploaded]);throw e}
}
window.CC_GIM_PROFILE={mountEditor:mountProfileEditor,saveEditor:saveProfileEditor,cancelEditor:cancelProfileEditor,refreshMiniCover};
function upgradeStars(){
  const host=$('ccGimReviewPanel');if(!host)return;
  for(const select of host.querySelectorAll('.cc-gim-rating select')){
    if(select.dataset.stars)continue;
    select.dataset.stars='1';select.style.display='none';select.value='';
    const group=document.createElement('span');group.className='cc-gim-stars';group.setAttribute('role','group');
    const buttons=[];for(let i=1;i<=5;i++){const b=document.createElement('button');b.type='button';b.textContent='☆';b.setAttribute('aria-label',i+' yıldız');b.setAttribute('aria-pressed','false');b.onclick=()=>{select.value=String(i);for(let n=0;n<buttons.length;n++){buttons[n].textContent=n<i?'★':'☆';buttons[n].setAttribute('aria-pressed',String(n<i))}};buttons.push(b);group.append(b)}
    select.insertAdjacentElement('afterend',group);
  }
  const save=[...host.querySelectorAll('button')].find(b=>b.textContent.trim()==='Değerlendirmeyi Kaydet');
  if(save&&!save.dataset.starGuard){save.dataset.starGuard='1';save.addEventListener('click',e=>{if([...host.querySelectorAll('.cc-gim-rating select')].some(s=>!s.value)){e.stopImmediatePropagation();e.preventDefault();toast('Her ölçüt için 1–5 yıldız seçin.','err')}},true)}
}
async function renderGimDecision(id,host,job,review){
  if(!review||review.state!=='disputed'||$('ccGimAdminDecision'))return;
  const admin=window.CC_AUTH?.getProfile?.()?.role==='admin';
  if(!admin)return;
  const primary=$('ccfmDetailPrimary');if(primary)primary.hidden=true;
  for(const b of host.querySelectorAll('button'))if(b.textContent.includes('Teslimi Onayla ve Tokenı Aktar'))b.hidden=true;
  const section=document.createElement('section');section.id='ccGimAdminDecision';section.className='cc-gim-info-panel';
  const h=document.createElement('b');h.textContent='Yönetici kararı · '+job.token_amount+' Token';section.append(h);
  const p=document.createElement('p');p.textContent='İş veren: '+job.asker_name+' · Uyuşmazlık gerekçesi: '+(review.reason||'—');section.append(p);
  if([String(job.asker_id),String(review.worker_id)].includes(String(uid()))){const x=document.createElement('p');x.textContent='Taraf olduğunuz uyuşmazlıkta karar veremezsiniz.';section.append(x);host.append(section);return}
  const choices=document.createElement('div');
  for(const [value,label] of [['refund','Tokeni İş Verene İade Et'],['pay','Tokeni İşi Teslim Edene Aktar']]){const l=document.createElement('label');l.className='cc-gim-decision-option';const input=document.createElement('input');input.type='radio';input.name='ccGimDecision';input.value=value;l.append(input,document.createTextNode(' '+label));choices.append(l)}section.append(choices);
  const reason=document.createElement('textarea');reason.placeholder='Karar gerekçesi (zorunlu)';reason.maxLength=3000;section.append(reason);
  const save=document.createElement('button');save.type='button';save.className='cc-gim-secondary';save.textContent='Kararı Onayla ve Uyuşmazlığı Kapat';
  save.onclick=async()=>{const value=choices.querySelector('input:checked')?.value;if(!value||reason.value.trim().length<3){toast('Kararı ve gerekçeyi girin.','err');return}if(decisionBusy||!confirm('Bu karar token işlemini sonuçlandıracaktır. Onaylıyor musunuz?'))return;decisionBusy=true;save.disabled=true;try{const c=await client();const {data,error}=await c.rpc('cc_gim_admin_decide',{p_job_id:Number(id),p_decision:value,p_reason:reason.value.trim()});if(error||data!==true)throw Error(error?.message||'Karar kaydedilemedi.');toast('Karar kaydedildi.','ok');window.CCCommunity.closeJobDetail();await window.CCCommunity.showGimDisputes();await window.CCCommunity.refreshTokenBalance()}catch(e){toast(e.message,'err')}finally{decisionBusy=false;save.disabled=false}};
  section.append(save);host.append(section);
}
function multiCommunity(job){return job?.mode==='community'&&job?.topic!=='İthalat–İhracat Simülasyonu'}
function communityRating(host,id){
  const panel=document.createElement('div');panel.className='cc-gim-info-panel cc-gim-rating';
  const title=document.createElement('b');title.textContent='Seçilen kişiyi değerlendir';panel.append(title);
  const values=[0,0,0,0];
  ['Mesleki bilgi','Yanıt yeterliliği','Teslim süresi','İletişim'].forEach((label,i)=>{
    const row=document.createElement('label');row.textContent=label;
    const group=document.createElement('span');group.className='cc-gim-stars';group.setAttribute('role','group');group.setAttribute('aria-label',label);
    const buttons=[];
    for(let n=1;n<=5;n++){const b=document.createElement('button');b.type='button';b.textContent='☆';b.setAttribute('aria-label',n+' yıldız');b.setAttribute('aria-pressed','false');b.onclick=()=>{values[i]=n;buttons.forEach((x,k)=>{x.textContent=k<n?'★':'☆';x.setAttribute('aria-pressed',String(k<n))})};buttons.push(b);group.append(b)}
    row.append(group);panel.append(row);
  });
  const note=document.createElement('textarea');note.placeholder='Değerlendirme notu (isteğe bağlı)';note.maxLength=2000;panel.append(note);
  const save=document.createElement('button');save.type='button';save.className='cc-gim-secondary';save.textContent='Puanı Kaydet';save.onclick=async()=>{if(values.some(v=>!v)){toast('Her ölçüt için yıldız seçin.','err');return}save.disabled=true;try{const c=await client();const {data,error}=await c.rpc('cc_gim_rate',{p_job_id:Number(id),p_knowledge:values[0],p_quality:values[1],p_timeliness:values[2],p_communication:values[3],p_comment:note.value});if(error||data!==true)throw Error(error?.message||'Puan kaydedilemedi');toast('Değerlendirme kaydedildi.','ok');save.textContent='✓ Puan kaydedildi'}catch(e){toast(e.message,'err')}finally{save.disabled=false}};panel.append(save);host.append(panel);
}
async function renderCommunityAnswers(id,job,review,anchor){
  $('ccGimCommunityAnswers')?.remove();
  if(!multiCommunity(job))return;
  const c=await client();if(!c)return;
  const {data,error}=await c.rpc('cc_gim_community_answers',{p_job_id:Number(id)});
  if(activeGimDetail!==id||$('ccjobsDetailModal')?.hidden)return;
  if(error){toast('Yanıtlar yüklenemedi: '+error.message,'err');return}
  const owner=String(job.asker_id)===String(uid());
  if(!owner&&!data?.length)return;
  const section=document.createElement('section');section.id='ccGimCommunityAnswers';section.className='cc-gim-info-panel';
  const head=document.createElement('b');head.textContent=(owner?'Gelen Yanıtlar':'Teslim Ettiğim Yanıt')+' ('+(data?.length||0)+')';section.append(head);
  const explain=document.createElement('p');explain.textContent=owner?'Birden fazla kişi yanıt verebilir. Yalnızca seçtiğiniz yanıtın sahibi '+job.token_amount+' Token kazanır.':'İş veren bir yanıtı seçtiğinde süreç sonuçlanır.';section.append(explain);
  if(!data?.length){const p=document.createElement('p');p.textContent='Henüz yanıt teslim edilmedi.';section.append(p)}
  let busy=false;
  for(const [i,row] of (data||[]).entries()){
    const card=document.createElement('article');card.className='cc-gim-answer-choice';
    const top=document.createElement('div');top.className='cc-gim-answer-top';
    const name=document.createElement('b');name.textContent=(i+1)+'. '+row.worker_name+' · '+(row.professional_title==='expert'?'Uzman':row.professional_title==='practitioner'?'Uygulayıcı':'Üye');
    const score=document.createElement('span');score.className='cc-gim-average';score.append(makeScore(row.average_score));
    top.append(name,score);card.append(top);
    const date=document.createElement('small');date.textContent=new Date(row.answered_at).toLocaleString('tr-TR');card.append(date);
    for(const [label,value] of [['Tespit edilen GTİP',row.detected_gtip],['Gümrük yorum kuralı',row.basis],['Yanıt',row.answer_body]])if(value){const p=document.createElement('p');const b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(value));card.append(p)}
    if(row.selected){const b=document.createElement('span');b.className='cc-gim-winner';b.textContent='✓ Seçilen yanıt · Token aktarıldı';card.append(b)}
    else if(job.solved){const b=document.createElement('small');b.textContent='Seçilmedi';card.append(b)}
    if(owner&&row.can_select){const b=document.createElement('button');b.type='button';b.className='cc-gim-secondary';b.textContent='Yanıtı Onayla ve Tokeni Aktar';b.onclick=async()=>{if(busy||!confirm(row.worker_name+' adlı kullanıcının yanıtı seçilecek ve '+job.token_amount+' Token aktarılacak. Diğer yanıtlar ödeme almayacak. Onaylıyor musunuz?'))return;busy=true;b.disabled=true;try{const {data,error}=await c.rpc('cc_gim_choose_community_answer',{p_job_id:Number(id),p_worker:row.worker_id});if(error||data!==true)throw Error(error?.message||'Yanıt seçilemedi');toast('Yanıt onaylandı, token aktarıldı.','ok');await window.CCCommunity.loadJobs();await window.CCCommunity.refreshTokenBalance();await window.CCCommunity.openJobDetail(id)}catch(e){toast(e.message,'err')}finally{busy=false;b.disabled=false}};card.append(b)}
    section.append(card);
  }
  if(owner&&review?.state==='approved'&&data?.some(x=>x.selected))communityRating(section,id);
  anchor.insertAdjacentElement('afterend',section);
  if(owner&&data?.length&&!review){const primary=$('ccfmDetailPrimary');if(primary)primary.hidden=true;const status=$('ccfmDetailStatus');if(status){status.textContent='Yanıt Seçimi Bekleniyor';status.dataset.gimState='pending'}}
}
async function augmentGimDetail(id){
  const c=await client();if(!c)return;
  const [a,b,t]=await Promise.all([c.rpc('cc_gim_job_detail',{p_job_id:Number(id)}),c.rpc('cc_gim_review_state',{p_ids:[Number(id)]}),c.rpc('cc_gim_timeline',{p_job_id:Number(id)})]);
  if(activeGimDetail!==id||$('ccjobsDetailModal')?.hidden)return;
  const job=a.data?.[0],review=b.data?.[0],host=$('ccGimReviewPanel');if(!job||!host)return;
  paintGimStatus($('ccfmDetailStatus'),review?.state);
  const primary=$('ccfmDetailPrimary');if(primary){primary.hidden=review?.state==='disputed'||review?.state==='pending'||review?.state==='approved'||review?.state==='refunded';}
  if(t.data?.length){let timeline=$('ccGimTimeline');if(!timeline){timeline=document.createElement('section');timeline.id='ccGimTimeline';timeline.className='cc-gim-info-panel';host.insertAdjacentElement('afterend',timeline)}timeline.replaceChildren();const h=document.createElement('b');h.textContent='İşlem Zaman Çizelgesi';timeline.append(h);for(const row of t.data){const p=document.createElement('p');p.textContent='● '+new Date(row.event_at).toLocaleString('tr-TR')+' · '+row.event_label;timeline.append(p)}}else $('ccGimTimeline')?.remove();
  if(review?.state==='disputed'){host.hidden=false;await renderGimDecision(id,host,job,review)}
  upgradeStars();
  await renderCommunityAnswers(id,job,review,host);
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
    c.openJobDetail=async function(id){
      reportJobId=id;
      activeGimDetail=id;$('ccGimTimeline')?.remove();$('ccGimCommunityAnswers')?.remove();if($('ccfmDetailPrimary'))$('ccfmDetailPrimary').hidden=false;
      const r=await base.apply(this,arguments);
      if(r!==false&&!$('ccjobsDetailModal')?.hidden)await fixDetailPrimary(id);
      bindExpandedReport();
      await augmentGimDetail(id);
      return r;
    };
  }
  if(typeof c.openAsk==='function'){
    const base=c.openAsk;
    c.openAsk=function(){
      if(!editLaunching&&currentEdit)cleanupEditState();
      const r=base.apply(this,arguments);
      ensureGrossKg();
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
      const previous=window.__ccGimGrossSubmitting;
      window.__ccGimGrossSubmitting=String(gross?.value||previous||'').trim();
      try{await patchRpc();return await base.apply(this,arguments)}finally{window.__ccGimGrossSubmitting=previous}
    };
  }
  if(typeof c.loadFeed==='function'){
    const base=c.loadFeed;
    c.loadFeed=async function(){const r=await base.apply(this,arguments);scheduleDecorate();return r};
  }

  if(typeof c.showGimDisputes==='function'){
    const base=c.showGimDisputes;
    c.showGimDisputes=async function(){
      const tab=$('ccGimDisputesTab');
      if(!tab||tab.hidden)return;
      document.querySelectorAll('.ccfm-tabs button').forEach(b=>b.classList.toggle('active',b===tab));
      const k=$('ccfmSectionKicker'),t=$('ccfmSectionTitle'),n=$('ccjobsViewNote');
      if(k)k.textContent='UYUŞMAZLIKLAR';
      if(t)t.textContent='Yönetici incelemesi bekleyen işler';
      if(n)n.textContent='Uyuşmazlık gerekçelerini ve teslim edilen işleri inceleyin.';
      return await base.apply(this,arguments);
    };
  }

  if(typeof c.loadJobs==='function'){const base=c.loadJobs;c.loadJobs=async function(){const r=await base.apply(this,arguments);scheduleCommunityCards();schedulePendingApprovals();return r}}
  if(typeof c.refreshTokenBalance==='function'){const base=c.refreshTokenBalance;c.refreshTokenBalance=async function(){const r=await base.apply(this,arguments);await refreshGimWallet();return r}}
  if(typeof c.openUser==='function'){const base=c.openUser;c.openUser=async function(id){activeProfile=String(id);const target=activeProfile;profileSerial++;$('ccGimProfilePerformance')?.remove();const r=await base.apply(this,arguments);if(target===activeProfile)await showGimPerformance(target);return r}}
  if(typeof c.openMe==='function')c.openMe=function(){const id=uid();if(id)return c.openUser(id)};
  if(typeof c.closePublicProfile==='function'){const base=c.closePublicProfile;c.closePublicProfile=function(){activeProfile=null;profileSerial++;return base.apply(this,arguments)}}
  if(typeof c.setJobsView==='function'){
    const base=c.setJobsView;
    c.setJobsView=function(view,button){
      if(view==='archive')return base.call(this,'delivered',document.querySelector('.ccfm-tabs button[data-jobview="delivered"]'));
      return base.apply(this,arguments);
    };
  }
  for(const method of ['openJobs','refreshNotificationBadge','closeJobDetail'])if(typeof c[method]==='function'){const base=c[method];c[method]=async function(){try{return await base.apply(this,arguments)}finally{schedulePendingApprovals()}}}
  if(typeof c.openNotifications==='function'){const base=c.openNotifications;c.openNotifications=async function(){const result=await base.apply(this,arguments);await labelDeliveryNotifications();return result}}
  if(typeof c.openNotification==='function'){const base=c.openNotification;c.openNotification=async function(id,kind,cardId,postId){if(kind!=='gim_delivery_received')return base.apply(this,arguments);const db=await client();if(!db)return;const result=await db.rpc('cc_community_mark_notification',{p_id:Number(id)});if(result.error){toast(result.error.message,'err');return}const jobs=await db.rpc('cc_gim_pending_approvals');const match=(jobs.data||[]).find(x=>String(x.post_id)===String(postId));c.closeNotifications?.();await c.refreshNotificationBadge?.();if(match)await goToJob(match.job_id);else if(postId)await c.openJobPost?.(postId);schedulePendingApprovals()}}
  c.openGimJob=goToJob;
  c.editGimJob=openEdit;
  wrapped=true;
  return true;
}

function observe(){
  observer?.disconnect();
  observer=new MutationObserver(records=>{
    if(records.some(r=>r.addedNodes.length)){
      ensureGrossKg();ensureGtipFields();wrapCommunity();
      bindExpandedReport();paintGimCards();upgradeStars();
      const review=$('ccGimReviewPanel');
      if(review)for(const b of review.querySelectorAll('button')){
        if(b.textContent.trim()==='Uyuşmazlık Aç')b.textContent='Yöneticiye İlet';
      }
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('#ccjobsList .ccjobs-card')||n.querySelector?.('#ccjobsList .ccjobs-card')))))scheduleCommunityCards();
      const selector='#ccxFeed article.ccx-post[id^="ccxPost"],#ccxProfilePosts article.ccx-post[id^="ccxProfilePost"]';
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector)||n.querySelector?.(selector)))))scheduleDecorate();
    }
  });
  observer.observe(document.body,{childList:true,subtree:true});
}

function init(){
  installTopToast();installStyles();ensureGrossKg();ensureGtipFields();
  patchRpc().catch(()=>{});
  wrapCommunity();observe();scheduleDecorate();schedulePendingApprovals();refreshMiniCover();setInterval(()=>{if(!document.hidden&&uid())refreshPendingApprovals()},45000);window.addEventListener('focus',schedulePendingApprovals);
  window.addEventListener('cc-authenticated',()=>{db=null;patchRpc().catch(()=>{});setTimeout(()=>{wrapCommunity();scheduleDecorate();schedulePendingApprovals()},80)});
  window.addEventListener('cc-logged-out',()=>{db=null;cleanupEditState();activeProfile=null;profileSerial++;cancelProfileEditor();miniCoverCache=null;miniCoverAccount='';refreshMiniCover();$('ccGimProfilePerformance')?.remove();pendingApprovals=[];pendingAccount='';pendingReady=false;renderPendingApprovals()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();