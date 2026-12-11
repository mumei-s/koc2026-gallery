'use strict';
function mountPromptComposer(root,copyFn){
 if(!root)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
 const form=el('form');form.className='prefill-prompt prompt-direct-editor';
 const title=el('h3','企画プロンプト入力画面');
 const guide=el('p','企画の原本を入力済みです。この欄を直接編集し、下のボタンで全文をコピーできます。編集せずそのままコピーしても参加できます。');
 const label=el('label','プロンプト本文');label.htmlFor='editableProjectPrompt';
 const editor=el('textarea');editor.id='editableProjectPrompt';editor.value=PROMPT;editor.rows=12;editor.spellcheck=false;editor.setAttribute('aria-label','企画プロンプト本文・直接編集可能');
 const copy=el('button','プロンプトをコピー');copy.type='submit';copy.className='personal-prompt-copy';
 const reset=el('button','原本に戻す');reset.type='button';reset.className='secondary prompt-reset';
 const status=el('p','');status.className='status';status.setAttribute('role','status');
 reset.onclick=()=>{if(editor.value!==PROMPT&&!confirm('編集内容を消して、企画の原本に戻しますか？'))return;editor.value=PROMPT;editor.scrollTop=0;status.textContent='原本に戻しました。';copy.disabled=false};
 editor.addEventListener('input',()=>{copy.disabled=!editor.value.trim();status.textContent=''});
 form.addEventListener('submit',async e=>{e.preventDefault();if(!editor.value.trim())return;try{await copyFn(editor.value);status.textContent='プロンプト全文をコピー用に用意しました。ChatGPTへ貼り付けてください。'}catch(x){status.textContent=x.message||'コピーできませんでした。本文を長押ししてコピーしてください。'}});
 form.append(title,guide,label,editor,copy,reset,status);root.replaceChildren(form);
}
function makerShareUrl(href){
 const base='https://mumei-s.github.io/koc2026-gallery/';
 const query=String(href).split('#')[0].split('?')[1]||'';
 return base+(query.split('&').includes('demo=1')?'?demo=1':'')+'#maker';
}
function mountMakerShare(button,status,copyFn){
 if(!button||!status)return;
 button.addEventListener('click',async()=>{
 const url=makerShareUrl(location.href);
 status.textContent='';
 if(typeof navigator.share==='function'){
  try{await navigator.share({title:'黄金世代・参戦プロンプトメーカー',url});return}
  catch(e){if(e&&e.name==='AbortError')return}
 }
 try{await copyFn(url);status.textContent='共有リンクを用意しました。コピーして送ってください。'}
 catch(e){status.textContent='共有リンク：'+url}
 });
}
