if(new URLSearchParams(location.search).get('demo')==='1')(()=>{
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
let demoSettings={title:$('brand').textContent,headline:$('headline').textContent,description:$('description').textContent,requirements:'同期・先輩サポーターの参加を歓迎します。',official_name:'',announcement:'',theme:'purple',section_order:'maker,join,directory',host_link:$('hostLink').href,hero_url:'',join_url:'',maker_url:'',mako_embed_url:'https://mumei-s.github.io/koc2026-gallery/news/',magazine_embed_url:'https://mumei-s.github.io/mumei-adventure-creators/halloween/project-directory.html#pp-operated-magazines',site_options:clone(siteDefaults)};
let demoRows=[],demoAdmins=[{note_id:'ss_yr',role:'owner'},{note_id:'demo_organizer_1',role:'organizer'},{note_id:'demo_organizer_2',role:'organizer'}];
const makeMember=(id,name,approved,role)=>({note_id:id,display_name:name,approved,participation_role:role,generation_name:'',article_1:null,article_2:null,created_at:'2026-12-11T00:00:00Z'});
demoRows=[makeMember('demo_peer','見本｜同期参加者',true,'peer'),makeMember('demo_support','見本｜先輩サポーター',false,'support')];
let selectedId='',gateOpen=false,lastRoute='home';
const gate=$('previewGate');
function sampleStatus(msg){text('adminStatus','お試し：'+msg+'（本番には保存されません）')}
function localSettings(){settings=clone(demoSettings);applySettings(settings);const form=$('settingsForm');for(const el of form.elements)if(el.name&&Object.hasOwn(settings,el.name))el.value=settings[el.name]??'';fillExtraEditor(settings)}
function localDirectory(){entries=clone(demoRows.filter(x=>x.approved));adminEntries=clone(demoRows);render();if(adminRole)renderAdmin()}
loadSettings=async()=>localSettings();
loadDirectory=async()=>localDirectory();
loadIdentity=async()=>{if(adminRole==='owner')await loadOwners()};
refreshRole=async()=>{};
adminApi=async(action,data={})=>{
 if(!gateOpen)throw Error('管理室の入口を開いてください。');
 if(action==='role')return {role:'owner'};
 if(action==='settings'){demoSettings={...demoSettings,...clone(data)};return {ok:true}}
 if(action==='members')return clone(demoRows.slice(data.offset||0,(data.offset||0)+500));
 if(action==='member_update'){const row=demoRows.find(x=>x.note_id===data.note_id);if(!row)return {ok:false};Object.assign(row,clone(data));return {ok:true}}
 if(action==='member_delete'){demoRows=demoRows.filter(x=>x.note_id!==data.note_id);if(selectedId===data.note_id)selectedId='';return {ok:true}}
 if(action==='reset_password')return {ok:demoRows.some(x=>x.note_id===data.note_id)};
 if(action==='owners')return clone(demoAdmins);
 if(action==='owner_remove'){demoAdmins=demoAdmins.filter(x=>x.role==='owner'||x.note_id!==data.note_id);return {ok:true}}
 if(action==='owner_add'){if(demoAdmins.length>=3||demoAdmins.some(x=>x.note_id===data.note_id))return {ok:false};demoAdmins.push({note_id:data.note_id,role:'organizer'});return {ok:true}}
 throw Error('お試し対象外です。');
};
const sections=['account','join','directory','maker','generation','support','commentPanel','related','admin'];
function route(){let target=location.hash.slice(1)||'home';if(target==='admin-login')target='admin';if(target==='makoBlock'||target==='magazineBlock')target='related';if(target==='account'||target==='activate')target='join';if(target==='admin'&&!gateOpen){target=lastRoute==='admin'?'home':lastRoute;$('previewPass').value='';text('previewGateStatus','');if(!gate.open)gate.showModal()}if(!sections.includes(target))target='home';lastRoute=target;$('portalHome').hidden=target!=='home';document.querySelector('.hero').hidden=target!=='home';$('backHome').hidden=target==='home';$('announce').classList.toggle('not-home',target!=='home');for(const id of sections)$(id).hidden=id!==target&&!(id==='maker'&&target==='home');if(target==='maker')$('makerPocket').open=true;else if(target==='home')$('makerPocket').open=false;window.scrollTo(0,0)}
function memberUI(){const row=demoRows.find(x=>x.note_id===selectedId);own=row||null;$('noteid').readOnly=!!row;$('leave').hidden=!row;$('saveMember').textContent=row?'お試し内容を更新':'お試し登録';text('myStatus',row?'お試し登録済み｜編集できます。':'パスワードなしで登録を試せます。');if(row)fillOwn();$('newPasswordFields').hidden=true;for(const id of ['newPassword','newPasswordConfirm']){$(id).required=false;$(id).disabled=true}$('issuedBox').hidden=true}
$('demoNotice').hidden=false;$('demoReset').onclick=()=>location.reload();
$('existingMemberLink').hidden=true;$('codeHelp').textContent='お試し版ではパスワード不要。名簿の登録・編集を試せます。';$('agree').parentElement.lastChild.textContent='お試しデータの表示に同意する';$('registration').querySelector('p.muted').textContent='紹介記事は最大2本。入力内容はこのページ内のみで使用します。';
document.querySelector('nav a[href="#account"]').textContent='登録・編集';
$('admin').querySelector('p.muted').textContent='共有用のお試し管理画面です。操作は公開データに反映されません。';
$('adminStatus').nextElementSibling.textContent='お試しモード：設定、参加者、管理者の追加・解除を確認できます。実際の権限やパスワードは変更されません。';
$('saveSettings').textContent='お試し設定を反映';
$('settingsForm').addEventListener('submit',()=>{setTimeout(()=>{if($('adminStatus').textContent==='公開設定を保存しました。')sampleStatus('設定を反映しました。')},50)});
$('registration').onsubmit=e=>{e.preventDefault();try{const id=normalizeId($('noteid').value);const d=memberData(id,$('name').value,$('role').value,$('proposal').value,$('url1').value,$('url2').value);let row=demoRows.find(x=>x.note_id===id);if(row&&id!==selectedId)throw Error('見本名簿に登録済みです。別のIDを入力してください。');if(row)Object.assign(row,d);else{row={...makeMember(id,d.display_name,false,d.participation_role),...d};demoRows.push(row)}selectedId=id;memberUI();localDirectory();text('result','お試し登録しました。本番には保存されません。')}catch(x){text('result',err(x))}};
$('leave').onclick=()=>{if(!selectedId||!confirm('お試し登録を取り消しますか？'))return;demoRows=demoRows.filter(x=>x.note_id!==selectedId);selectedId='';own=null;$('registration').reset();memberUI();updateArticlePreviews();localDirectory();text('result','お試し登録を取り消しました。')};
const cancel=()=>{if(gate.open)gate.close();history.replaceState(null,'','#'+lastRoute);route()};
$('previewCancel').onclick=cancel;gate.addEventListener('cancel',e=>{e.preventDefault();cancel()});
$('previewGateForm').onsubmit=e=>{e.preventDefault();if($('previewPass').value!=='0000'){text('previewGateStatus','パスコードが違います。');return}gateOpen=true;adminRole='owner';gate.close();$('ownerTab').hidden=false;localSettings();localDirectory();loadOwners();sampleStatus('管理室を開きました。');route()};
document.querySelector('.main-menu a[href="#maker"]').addEventListener('click',()=>$('makerPocket').open=true);window.addEventListener('hashchange',route);
memberUI();localSettings();localDirectory();route();
text('connection','共有用お試しモード｜本番の登録・変更は行いません。');
})()