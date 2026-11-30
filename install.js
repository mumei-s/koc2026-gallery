(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const trigger = document.querySelector('.install-home');
  const dialog = el('install-guide');
  const nativeButton = el('install-native');
  const platform = el('install-platform');
  const status = el('install-status');
  const pageURL = new URL('./', location.href);
  const standalone = matchMedia('(display-mode: standalone)');
  const ua = navigator.userAgent;
  const android = /Android/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let added = false;
  let prompting = false;

  const routes = {
    'android-edge': ['Android · Edge', 'Edgeの「☰」または「…」を開き、「電話に追加」「スマートフォンに追加」「ホーム画面に追加」のいずれかを選びます。見つからないときはメニューの次のページも確認してください。', '「インストール」または「追加」をタップします。'],
    'android-chrome': ['Android · Chrome', '右上の「︙」から「インストールしてショートカットを作成」または「ホーム画面に追加」を選びます。', '「インストール」か「ショートカットを作成」を選び、追加を確定します。'],
    'android-firefox': ['Android · Firefox', '「︙」メニューを開き、「インストール」または「ホーム画面に追加」を選びます。', '「自動的に追加」をタップするか、アイコンをホーム画面に置きます。'],
    'android-samsung': ['Android · Samsung Internet', '「☰」を開き、「ページを追加」から「ホーム画面」を選びます。', '「追加」をタップします。'],
    'ios': ['iPhone・iPad', 'Safari・Chrome・Edge・Firefoxでこのページを開き、「共有」から「ホーム画面に追加」を選びます。', '「Webアプリとして開く」が表示されたらオンにして「追加」をタップします。'],
    'desktop-edge': ['パソコン · Edge', '「…」→「その他のツール」→「アプリ」から「このサイトをアプリとしてインストール」を選びます。', '「インストール」で確定します。アドレスバーのインストールアイコンも使えます。'],
    'desktop-chrome': ['パソコン · Chrome', '「︙」→「キャスト、保存、共有」→「ページをアプリとしてインストール」を選びます。', '「インストール」をクリックします。'],
    'mac-safari': ['Mac · Safari', 'macOS Sonoma 14以降のSafariで「ファイル」→「Dockに追加」を選びます。', '「追加」をクリックします。'],
    'windows-firefox': ['Windows · Firefox', 'アドレスバーのウェブアプリボタンをクリックします。', 'タスクバーに追加された大会ガイドから開けます。ボタンが見つからない場合は、下のURLをEdgeで開けます。'],
    'desktop-firefox': ['Mac・Linux · Firefox', 'デスクトップが見えるようにFirefoxのウィンドウを小さくします。', 'アドレスバー左側のサイトアイコンをデスクトップへドラッグすると、大会ガイドのショートカットを作れます。'],
    'other': ['その他のブラウザ', '下のURLをコピーして、端末のブラウザのアドレス欄に貼り付けます。', '使うブラウザを上の一覧で選ぶと、そのブラウザの追加手順が表示されます。']
  };

  function detectedRoute() {
    if (ios) return 'ios';
    if (android) {
      if (/EdgA?\//.test(ua)) return 'android-edge';
      if (/Firefox\//.test(ua)) return 'android-firefox';
      if (/SamsungBrowser\//.test(ua)) return 'android-samsung';
      return /Chrome\//.test(ua) ? 'android-chrome' : 'other';
    }
    if (/Edg\//.test(ua)) return 'desktop-edge';
    if (/Windows/i.test(ua) && /Firefox\//.test(ua)) return 'windows-firefox';
    if (/Firefox\//.test(ua)) return 'desktop-firefox';
    if (/Chrome\//.test(ua)) return 'desktop-chrome';
    if (/Macintosh.*Safari\//.test(ua)) return 'mac-safari';
    return 'other';
  }

  for (const [key, [name]] of Object.entries(routes)) platform.add(new Option(name, key));
  platform.value = detectedRoute();
  function showSteps() {
    const [, ...steps] = routes[platform.value];
    if (platform.value === 'ios') steps.push('「ホーム画面に追加」が見つからないときは、下のURLをSafariで開き、「共有」の下部にある「アクションを編集」を確認してください。');
    el('install-steps').replaceChildren(...steps.map(line => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    }));
  }
  showSteps();
  platform.addEventListener('change', showSteps);

  const linkField = el('install-address');
  linkField.value = pageURL.href;
  const openEdge = el('install-edge');
  const mobile = ios || android;
  el('install-external-help').hidden = !mobile;
  openEdge.hidden = !android;
  if (android) {
    openEdge.href = 'intent://' + pageURL.host + pageURL.pathname
      + '#Intent;scheme=' + pageURL.protocol.slice(0, -1) + ';package=com.microsoft.emmx;S.browser_fallback_url='
      + encodeURIComponent(pageURL.href) + ';end';
  }
  el('install-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pageURL.href);
      status.textContent = '大会ガイドのURLをコピーしました。';
    } catch {
      linkField.focus();
      linkField.select();
      status.textContent = '選択したURLをコピーしてください。';
    }
  });

  function reflect() {
    const running = standalone.matches || navigator.standalone === true;
    trigger.disabled = running || added;
    trigger.lastChild.textContent = running ? ' ホーム画面から起動中' : added ? ' 追加しました' : ' ホーム画面に追加';
    nativeButton.hidden = !window.kocInstallPrompt || running || added;
  }
  function guide(message) {
    status.textContent = message || '';
    reflect();
    if (!dialog.open) window.kocDialogs.show(dialog, () => guide());
  }
  async function install() {
    if (prompting) return;
    const offer = window.kocInstallPrompt;
    if (!offer) { guide(); return; }
    window.kocInstallPrompt = null;
    prompting = true;
    reflect();
    try {
      const result = await offer.prompt();
      const choice = result || await offer.userChoice;
      if (choice?.outcome === 'accepted') {
        if (dialog.open) dialog.close();
      } else if (!added) {
        guide('もう一度追加するには、下のブラウザの手順を使えます。');
      }
    } catch {
      guide();
    } finally {
      prompting = false;
    }
  }
  trigger.addEventListener('click', install);
  nativeButton.addEventListener('click', install);
  window.addEventListener('beforeinstallprompt', reflect);
  window.addEventListener('appinstalled', () => {
    added = true;
    window.kocInstallPrompt = null;
    if (dialog.open) dialog.close();
    reflect();
  });
  standalone.addEventListener?.('change', reflect);
  reflect();

  if (window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./install-worker.js').catch(() => {});
  }
})();
