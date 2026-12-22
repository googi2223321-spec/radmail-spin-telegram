(function () {
  'use strict';
  var tg = window.Telegram && window.Telegram.WebApp;
  var button = document.getElementById('tgFullscreenButton');
  if (!tg) { if (button) button.hidden = true; return; }
  document.documentElement.classList.add('tg-miniapp');
  var platform = String(tg.platform || '').toLowerCase();
  if (/tdesktop|macos|windows|linux/.test(platform)) {
    document.documentElement.classList.add('tg-desktop');
  } else {
    document.documentElement.classList.add('tg-mobile');
  }
  function syncViewport() {
    var height = tg.viewportStableHeight || tg.viewportHeight || window.innerHeight;
    if (height) document.documentElement.style.setProperty('--tg-viewport-height', height + 'px');
  }
  try {
    if (typeof tg.ready === 'function') tg.ready();
    if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#050916');
    if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#050916');
    if (typeof tg.expand === 'function') tg.expand();
    syncViewport();
    if (typeof tg.onEvent === 'function') {
      tg.onEvent('viewportChanged', syncViewport);
      tg.onEvent('fullscreenChanged', syncViewport);
    }
  } catch (e) { /* Continue with the normal responsive website layout. */ }
  function toggleFullscreen() {
    if (typeof tg.expand === 'function') tg.expand();
    var action;
    try {
      if (typeof tg.requestFullscreen === 'function' && !tg.isFullscreen) action = tg.requestFullscreen();
      else if (document.fullscreenElement && document.exitFullscreen) action = document.exitFullscreen();
      else {
        var root = document.documentElement;
        var fn = root.requestFullscreen || root.webkitRequestFullscreen;
        if (fn) action = fn.call(root);
      }
    } catch (e) { action = Promise.reject(e); }
    Promise.resolve(action).catch(function () {
      if (button) button.textContent = 'Полный экран недоступен в этом Telegram';
    });
  }
  if (button) {
    button.addEventListener('click', toggleFullscreen);
    if (typeof tg.onEvent === 'function') tg.onEvent('fullscreenChanged', function () {
      button.textContent = tg.isFullscreen ? '⤢ ВЫЙТИ ИЗ ПОЛНОГО ЭКРАНА' : '⛶ НА ВЕСЬ ЭКРАН';
    });
  }
})();
