(() => {
  const scriptEl = document.currentScript;
  const baseUrl = new URL('./', scriptEl ? scriptEl.src : location.href);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('sw.js', baseUrl).href, {
        scope: baseUrl.href
      }).catch(() => {});
    });
  }

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const style = document.createElement('style');
  style.textContent = `
    .pwa-install {
      font: 700 15px/1.2 "Alegreya Sans", system-ui, sans-serif;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid var(--line, #d6dbd6);
      background: var(--panel, #fff);
      color: var(--ink, #1a1f1f);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: border-color .15s, color .15s;
    }
    .pwa-install[hidden] { display: none; }
    .pwa-install::before {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--acc, #b8134f);
    }
    .pwa-install:hover, .pwa-install:focus-visible {
      border-color: var(--acc, #b8134f);
      color: var(--acc, #b8134f);
      outline: none;
    }
    .pwa-dialog {
      max-width: min(420px, 90vw);
      padding: 20px 22px;
      border-radius: 14px;
      border: 1px solid var(--line, #d6dbd6);
      background: var(--panel, #fff);
      color: var(--ink, #1a1f1f);
      font: 16px/1.5 "Alegreya Sans", system-ui, sans-serif;
      box-shadow: 0 18px 42px rgba(0, 0, 0, .22);
    }
    .pwa-dialog::backdrop { background: rgba(0, 0, 0, .45); }
    .pwa-dialog h2 {
      font: 800 22px/1.15 "Alegreya", Georgia, serif;
      margin: 0 0 8px;
    }
    .pwa-dialog p { margin: 0 0 14px; color: var(--mute, #596260); }
    .pwa-dialog button {
      font: 700 15px/1.2 "Alegreya Sans", system-ui, sans-serif;
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--acc, #b8134f);
      background: var(--acc, #b8134f);
      color: #fff;
      cursor: pointer;
    }
    @media (display-mode: standalone) {
      body {
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
      }
    }
  `;
  document.head.appendChild(style);

  const installBtn = document.getElementById('pwa-install');
  if (!installBtn || isStandalone) return;

  let deferredPrompt = null;

  const isIosSafari = () => {
    const ua = navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return isIos && isSafari;
  };

  const openIosDialog = () => {
    let dlg = document.getElementById('pwa-ios-dialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'pwa-ios-dialog';
      dlg.className = 'pwa-dialog';
      dlg.innerHTML =
        '<h2>Install Historic Maps</h2>' +
        '<p>To install Historic Maps on iOS: tap the Share button in Safari, then tap <strong>Add to Home Screen</strong>.</p>' +
        '<button type="button">Got it</button>';
      dlg.querySelector('button').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
      document.body.appendChild(dlg);
    }
    if (typeof dlg.showModal === 'function') dlg.showModal();
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
      deferredPrompt = null;
      if (choice && choice.outcome === 'accepted') {
        installBtn.hidden = true;
      }
      return;
    }
    if (isIosSafari()) {
      openIosDialog();
    }
  });

  if (isIosSafari()) {
    installBtn.hidden = false;
  }
})();
