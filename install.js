'use strict';
(()=>{
const isDemo=new URLSearchParams(location.search).get('demo')==='1';
const manifest=document.getElementById('siteManifest');if(manifest&&isDemo)manifest.href='./manifest-demo.webmanifest?v=30';
let pending=null;
const button=document.getElementById('installHome'),dialog=document.getElementById('installGuide'),message=document.getElementById('installGuideText');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event});
window.addEventListener('appinstalled',()=>{pending=null;if(button){const icon=button.querySelector('img');button.replaceChildren(...(icon?[icon]:[]),document.createTextNode('追加済み'))}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./install-worker.js').catch(()=>{});
if(!button||!dialog||!message)return;
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function guide(){if(installed()){message.textContent='すでにホーム画面から開いています。';}
else if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){message.textContent='Safariでこのページを開き、下の「共有する」またはSafariの共有ボタンから「ホーム画面に追加」→「追加」を選んでください。共有メニューに表示されない場合はSafariの共有ボタンを使ってください。';}
else{message.textContent='ブラウザのメニュー（︙または…）から「ホーム画面に追加」「アプリをインストール」などを選んでください。表示されない場合はChromeまたはEdgeでこのページを開いてください。';}
if(isDemo&&!installed())message.textContent+='\n見本を追加する場合は、見本のURL（?demo=1）を開いたまま追加してください。';
dialog.showModal()}
button.addEventListener('click',async()=>{if(installed()||!pending){guide();return}const event=pending;pending=null;try{await event.prompt();await event.userChoice}catch{guide()}});
async function shareHome(){
 const url='https://mumei-s.github.io/koc2026-gallery/'+(isDemo?'?demo=1':'');
 if(typeof navigator.share==='function'){try{await navigator.share({title:'わかまこ企画HP',url});return}catch(e){if(e?.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);message.textContent='HPのURLをコピーしました。';if(!dialog.open)dialog.showModal()}catch{const copy=document.getElementById('copyDialog'),field=document.getElementById('copyText');if(dialog.open)dialog.close();field.value=url;if(!copy.open)copy.showModal();field.select()}
}
document.getElementById('shareHome').onclick=shareHome;
document.getElementById('installGuideShare').onclick=shareHome;
document.getElementById('installClose').onclick=()=>dialog.close();
})()