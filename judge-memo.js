(() => {
  'use strict';

  const prefix = 'mumeis:koc2026:judging:v1:';
  const temporary = new Map();
  let enabled = false;
  let editor;
  let activeId;
  let launcher;

  function articleId(work) {
    try {
      const url = new URL(work.url);
      const article = url.pathname.match(/^\/[\w]+\/n\/(n[\da-f]+)\/?$/);
      if (url.origin === 'https://note.com' && article) return article[1];
    } catch {}
    return /^n[\da-f]+$/.test(work.id || '') ? work.id : '';
  }

  function read(field, id) {
    const key = prefix + field + ':' + id;
    if (temporary.has(key)) return temporary.get(key);
    try { return localStorage.getItem(key) || ''; }
    catch { return ''; }
  }

  function write(field, value) {
    if (!enabled || !activeId || !editor?.open) return;
    const key = prefix + field + ':' + activeId;
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      temporary.delete(key);
    } catch {
      temporary.set(key, value);
    }
    showStatus();
    refreshButtons(activeId);
  }

  function hasTemporaryChanges() {
    return ['memo', 'candidate'].some(field => temporary.has(prefix + field + ':' + activeId));
  }

  function showStatus() {
    editor.querySelector('[role="status"]').textContent = hasTemporaryChanges()
      ? 'このブラウザに保存できません。編集内容はこのページを開いている間だけ保持します。'
      : 'このブラウザに自動保存しました。';
  }

  function setButtonState(button) {
    const id = button.dataset.judgeMemo;
    const hasMemo = Boolean(read('memo', id));
    const candidate = read('candidate', id) === '1';
    button.toggleAttribute('data-has-memo', hasMemo);
    button.toggleAttribute('data-is-candidate', candidate);
    const status = [hasMemo && '記入済み', candidate && '審査候補'].filter(Boolean).join('・');
    const label = '審査メモ' + (status ? '（' + status + '）' : '') + '：' + button.dataset.workTitle;
    button.textContent = (candidate ? '審査候補' : '審査メモ') + (hasMemo ? ' ✎' : '');
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function refreshButtons(id) {
    const buttons = document.querySelectorAll(id ? '[data-judge-memo="' + id + '"]' : '[data-judge-memo]');
    buttons.forEach(setButtonState);
  }

  function buildEditor() {
    const dialog = document.createElement('dialog');
    dialog.id = 'judge-memo-dialog';
    dialog.setAttribute('aria-labelledby', 'judge-memo-heading');
    dialog.setAttribute('aria-describedby', 'judge-memo-work');
    dialog.innerHTML = `
      <div class="judge-memo-top">
        <h2 id="judge-memo-heading">審査メモ</h2>
        <button type="button" class="judge-memo-close">閉じる ×</button>
      </div>
      <div class="judge-memo-content">
        <div id="judge-memo-work">
          <p class="judge-memo-author"></p>
          <p class="judge-memo-title"></p>
        </div>
        <label class="judge-memo-candidate"><input type="checkbox">審査候補にする</label>
        <label for="judge-memo-text" class="judge-memo-label">作品のメモ</label>
        <textarea id="judge-memo-text" rows="4" autofocus></textarea>
        <p class="judge-memo-status" role="status"></p>
      </div>`;
    document.body.append(dialog);
    dialog.querySelector('.judge-memo-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('textarea').addEventListener('input', event => write('memo', event.target.value));
    dialog.querySelector('input').addEventListener('change', event => {
      write('candidate', event.target.checked ? '1' : '');
      document.dispatchEvent(new Event('koc-candidates-changed'));
    });
    dialog.addEventListener('close', () => {
      if (dialog !== editor || dialog.open) return;
      const fallback = document.querySelector('[data-filter][aria-pressed="true"]');
      (launcher?.isConnected ? launcher : fallback)?.focus({preventScroll: true});
      activeId = null;
      launcher = null;
      dialog.querySelector('textarea').value = '';
    });
    return dialog;
  }

  function open(button, work) {
    if (!enabled || !button.isConnected) return;
    activeId = button.dataset.judgeMemo;
    launcher = button;
    editor.querySelector('.judge-memo-author').textContent = work.author;
    editor.querySelector('.judge-memo-title').textContent = work.title;
    editor.querySelector('input').checked = read('candidate', activeId) === '1';
    editor.querySelector('textarea').value = read('memo', activeId);
    editor.querySelector('[role="status"]').textContent = 'メモと審査候補は、このブラウザにだけ自動保存されます。';
    if (hasTemporaryChanges()) showStatus();
    window.kocDialogs.show(editor, () => {
      document.querySelector('[data-judge-memo="' + button.dataset.judgeMemo + '"]')?.click();
    });
    editor.scrollTop = 0;
  }

  function createButton(work) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'judge-memo-trigger';
    button.textContent = '審査メモ';
    button.dataset.judgeMemo = articleId(work);
    button.dataset.workTitle = work.title;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'judge-memo-dialog');
    if (!button.dataset.judgeMemo) {
      button.hidden = true;
      return button;
    }
    setButtonState(button);
    button.addEventListener('click', () => open(button, work));
    return button;
  }

  window.addEventListener('storage', event => {
    if (!enabled) return;
    if (event.key !== null && !event.key.startsWith(prefix)) return;
    const [field, id] = event.key?.slice(prefix.length).split(':') || [];
    if (event.key && (!['memo', 'candidate'].includes(field) || !/^n[\da-f]+$/.test(id))) return;
    refreshButtons(id);
    if (activeId && (!id || activeId === id)) {
      if (!field || field === 'memo') editor.querySelector('textarea').value = read('memo', activeId);
      if (!field || field === 'candidate') editor.querySelector('input').checked = read('candidate', activeId) === '1';
    }
    if (!field || field === 'candidate') document.dispatchEvent(new Event('koc-candidates-changed'));
  });

  function setEnabled(value) {
    if (enabled === value) return;
    enabled = value;
    if (enabled) {
      editor = buildEditor();
    } else {
      if (editor.open) editor.close();
      editor.remove();
      editor = null;
      activeId = null;
      launcher = null;
    }
  }

  window.kocJudgeMemo = {
    get enabled() { return enabled; },
    setEnabled,
    createButton,
    isCandidate: work => enabled && read('candidate', articleId(work)) === '1'
  };
})();
