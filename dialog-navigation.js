/* Each open dialog owns one same-URL history entry, including a memo opened inside the list. */
(() => {
  'use strict';
  const key = 'kocGalleryDialog';
  const page = crypto.randomUUID?.() || String(Math.random());
  let active = [];
  let trail = [];
  let traversing = false;
  let restoring = false;
  let replay;

  function stateDepth() {
    const state = history.state?.[key];
    return state?.page === page ? state.depth : 0;
  }

  function alignHistory() {
    active = active.filter(frame => frame.dialog.open);
    if (traversing || restoring) return;
    const depth = stateDepth();
    let common = 0;
    while (common < depth && common < active.length && trail[common] === active[common]) common++;
    if (common < depth) {
      traversing = true;
      history.go(common - depth);
      return;
    }
    if (common === active.length) return;
    // A new opening after Back replaces the old forward branch.
    trail = active.slice();
    for (let i = common; i < active.length; i++) {
      history.pushState({...history.state, [key]: {page, depth: i + 1}}, '');
    }
  }

  function show(dialog, reopen) {
    if (dialog.open) return;
    dialog.showModal();
    active = active.filter(frame => frame.dialog.open);
    active.push(replay || {dialog, reopen});
    alignHistory();
  }

  window.kocDialogs = {show};
  document.addEventListener('close', alignHistory, true);
  window.addEventListener('popstate', () => {
    if (traversing) {
      traversing = false;
      alignHistory();
      return;
    }
    const target = stateDepth();
    restoring = true;
    try {
      while (active.length > target) active.pop().dialog.close();
      while (active.length < target) {
        const index = active.length;
        replay = trail[index];
        if (!replay) break;
        replay.reopen();
        // A filter or disabled judging mode can make a former opener unavailable.
        if (active.length === index) break;
      }
    } finally {
      replay = undefined;
      restoring = false;
    }
    alignHistory();
  });

  // Reloaded pages start with their ordinary gallery state. Discard previous-document
  // dialog depth so closing the next dialog leaves normal Back navigation available.
  const inherited = history.state?.[key];
  if (inherited?.depth > 0 && inherited.page !== page) {
    traversing = true;
    history.go(-inherited.depth);
  }
})();
