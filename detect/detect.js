(function () {
  const KNOWN_RESOURCES = [
    { name: 'AdBlock', id: 'gighmmpiobklfepjocnamgkkbiglidom', paths: ['icons/adblock-24.png', 'adblock-uiscripts-adblock-wizard.css', 'icon24.png'] },
    { name: 'Adblock Plus', id: 'cfhdojbkjhnklbpkdaibdccddilifddb', paths: ['skin/icons/abp-16.png', 'include.preload.js'] },
    { name: 'uBlock Origin', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm', paths: ['web_accessible_resources/noop.js', 'web_accessible_resources/1x1.gif'] },
    { name: 'Privacy Badger', id: 'pkehgijcmpdhfbdbbnkijodmdjhbjlgp', paths: ['data/web_accessible_resources/noop.js', 'icons/badger-16.png'] },
    { name: 'Ghostery', id: 'mlomiejdfkolichcflejclcbmpeaniij', paths: ['app/images/icon16.png', 'dist/assets/icon16.png'] },
    { name: 'Grammarly', id: 'kbfnbcaeplbcioakkpcpgfkobkghlhen', paths: ['src/images/1f44b.png', 'src/css/Grammarly.styles.css'] },
    { name: 'LastPass', id: 'hdokiejnpimakedhajhdlcegeplioahd', paths: ['overlay.html', 'images/icon16.png'] },
    { name: 'Bitwarden', id: 'nngceckbapebfimnlniiiahkandclblb', paths: ['notification/bar.html'] },
    { name: '1Password', id: 'aeblfdkhhhdcdjpifhhbdiojplfjncoa', paths: ['images/icons/app_icon-light_bg-16.png', 'inline/menu/menu.html'] },
    { name: 'Dashlane', id: 'fdjamakpfbbddfjaooikfcpapjohcfmg', paths: ['index.html', 'assets/images/logo.svg'] },
    { name: 'Dark Reader', id: 'eimadpbcbfnmbkopoojfekhnkhdbieeh', paths: ['icons/dr_active_19.png'] },
    { name: 'Honey', id: 'bmnlcjabgnpnenekpadlanbbkooimhnj', paths: ['paypal/checkout.js', 'assets/icon-16.png'] },
    { name: 'Rakuten', id: 'chhjbpecpncaggjpdakmflnfcopglcmi', paths: ['img/ebates-16.png', 'content/popup.html'] },
    { name: 'React Developer Tools', id: 'fmkadmapgofadopljbjfkapdkoienihi', paths: ['main.html'] },
    { name: 'Redux DevTools', id: 'lmhkpmbekcpmknklioeibfkpmmfibljd', paths: ['page.bundle.js'] },
    { name: 'Vue.js devtools', id: 'nhdogjmejiglipccpnnnanhbledajbpd', paths: ['devtools.html', 'build/backend.js'] },
    { name: 'MetaMask', id: 'nkbihfbeogaeaoehlefnkodbefgpgknn', paths: ['inpage.js', 'images/icon-16.png'] },
    { name: 'Phantom', id: 'bfnaelmomeimhlpmgjnjophhpkkoljpa', paths: ['contentScript.js', 'solana.js'] },
    { name: 'Tampermonkey', id: 'dhdgffkkebhmkfjojejmpbldmpobfkfo', paths: ['images/icon.png'] },
    { name: 'Loom', id: 'liecbddmkiiihnedobmlmillhodjkdmb', paths: ['css/content.css', 'img/icons/icon-16.png'] },
    { name: 'Google Translate', id: 'aapbdbdomjkkjkaonfhkkikfgjllcleb', paths: ['popup_css_compiled.css', 'icon16.png'] },
    { name: 'Momentum', id: 'laookkfknpbbblfpciffpaejjkokdgca', paths: ['dashboard.html', 'icon16.png'] },
    { name: 'Wappalyzer', id: 'gppongmhjkpfnbhagpmjfkannfbllamg', paths: ['js/js.js', 'images/icons/icon16.png'] },
    { name: 'ColorZilla', id: 'bhlhnicpbhignbdhedgjhgdocnmhomnp', paths: ['images/icon16.png'] },
    { name: 'SponsorBlock', id: 'mnjggcdmjocbbbhaepdhchncahnbgone', paths: ['icons/IconSponsorBlocker16px.png'] },
    { name: 'Stylus', id: 'clngdbkpkpeebahjckkjfobafhncgmne', paths: ['images/icon/16.png'] },
  ];

  const DOM_ATTR_PREFIXES = [
    'data-grammarly',
    'data-lastpass',
    'data-bitwarden',
    'data-dashlane',
    'data-1p',
    'data-darkreader',
    'data-extension',
    'data-ext-',
  ];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mutationHits = new Set();
  const inputAnomalyHits = new Set();

  function startMutationWatcher() {
    if (window.__catchyObserverStarted) return;
    window.__catchyObserverStarted = true;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.id === 'ad-banner' || node.id === 'gate-overlay' || node.dataset?.catchyBait || node.closest?.('#gate-overlay')) {
            continue;
          }
          const tag = node.tagName.toLowerCase();
          if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag.includes('-') || node.shadowRoot) {
            mutationHits.add(`Unexpected DOM node injected: <${tag}>`);
          }
        }
        if (m.type === 'attributes' && m.target instanceof Element) {
          const target = m.target;
          if (target.id === 'page-content' || target.id === 'gate-overlay' || target.id === 'ad-banner') continue;
          const attrName = (m.attributeName || '').toLowerCase();
          if (DOM_ATTR_PREFIXES.some((p) => attrName.startsWith(p))) {
            mutationHits.add(`Unexpected attribute mutation: ${m.attributeName}`);
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
    });
  }

  function startInputAnomalyWatcher() {
    if (window.__catchyInputStarted) return;
    window.__catchyInputStarted = true;

    for (const evtName of ['copy', 'cut', 'paste', 'keydown']) {
      window.addEventListener(
        evtName,
        (e) => {
          if (e.defaultPrevented && e.isTrusted) {
            inputAnomalyHits.add(`Input event "${evtName}" intercepted/prevented externally`);
          }
        },
        false
      );
    }
  }

  function checkPrototypeIntegrity() {
    const hits = [];
    const checks = [
      ['window.fetch', window.fetch],
      ['EventTarget.prototype.addEventListener', EventTarget.prototype.addEventListener],
      ['Element.prototype.attachShadow', Element.prototype.attachShadow],
      ['document.createElement', document.createElement],
    ];

    for (const [label, fn] of checks) {
      try {
        const str = Function.prototype.toString.call(fn);
        if (!str.includes('[native code]')) {
          hits.push(`Non-native / wrapped browser API detected: ${label}`);
        }
      } catch {
        hits.push(`Inaccessible or tampered browser API: ${label}`);
      }
    }
    return hits;
  }

  async function checkResourceProbes() {
    const hits = [];
    const params = new URLSearchParams(location.search);
    const customIds = (params.get('ids') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((id) => ({ name: `Custom (${id.slice(0, 8)}…)`, id, paths: ['manifest.json', 'icon.png', 'icons/icon16.png'] }));

    const targets = [...KNOWN_RESOURCES, ...customIds];

    await Promise.all(
      targets.map(async (item) => {
        for (const p of item.paths) {
          const url = `chrome-extension://${item.id}/${p}`;
          try {
            const res = await fetch(url, { method: 'GET' });
            if (res.ok || res.type === 'opaque') {
              hits.push(`Resource probe succeeded: ${item.name} (${item.id})`);
              break;
            }
          } catch {
          }
        }
      })
    );
    return hits;
  }

  function checkDomArtifacts() {
    const hits = [];
    const seen = new Set();
    const elements = document.querySelectorAll('*');

    for (const el of elements) {
      if (el.tagName.includes('-')) {
        const tag = el.tagName.toLowerCase();
        if (!seen.has(tag)) {
          seen.add(tag);
          hits.push(`Injected custom element: <${tag}>`);
        }
      }

      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const val = (attr.value || '').toLowerCase();

        if (val.includes('chrome-extension://') && !seen.has(val)) {
          seen.add(val);
          hits.push(`DOM chrome-extension:// reference on <${el.tagName.toLowerCase()}>`);
        }

        if (DOM_ATTR_PREFIXES.some((prefix) => name.startsWith(prefix)) && !seen.has(name)) {
          seen.add(name);
          hits.push(`Injected DOM attribute: ${attr.name}`);
        }
      }
    }
    return hits;
  }

  async function checkCssBait() {
    const bait = document.createElement('div');
    bait.id = 'ad-banner';
    bait.className = 'adsbox ad-banner pub_300x250 ad-unit textAd';
    bait.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:250px;opacity:0.01;pointer-events:none;';
    bait.textContent = 'Advertisement';
    document.body.appendChild(bait);

    await sleep(300);

    const style = window.getComputedStyle(bait);
    const hidden =
      bait.offsetHeight === 0 ||
      bait.offsetWidth === 0 ||
      style.display === 'none' ||
      style.visibility === 'hidden';

    bait.remove();
    return hidden ? ['CSS / Ad-blocker cosmetic filter hid bait element'] : [];
  }

  async function checkBlockedRequests() {
    if (!navigator.onLine) return [];
    const baitUrls = [
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
      'https://googleads.g.doubleclick.net/pagead/id',
      'https://www.googletagmanager.com/gtag/js?id=G-TEST',
    ];
    for (const url of baitUrls) {
      try {
        await fetch(url, { mode: 'no-cors', cache: 'no-store' });
      } catch {
        return [`Network request blocked by extension: ${new URL(url).hostname}`];
      }
    }
    const scriptBlocked = await new Promise((resolve) => {
      const s = document.createElement('script');
      s.dataset.catchyBait = '1';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
      s.async = true;
      const timer = setTimeout(() => { s.remove(); resolve(false); }, 1500);
      s.onload = () => { clearTimeout(timer); s.remove(); resolve(false); };
      s.onerror = () => { clearTimeout(timer); s.remove(); resolve(true); };
      document.head.appendChild(s);
    });
    return scriptBlocked ? ['Ad script load blocked by extension (adsbygoogle.js)'] : [];
  }

  async function checkCopyEnableTrap() {
    const trap = document.createElement('div');
    trap.id = 'copy-trap';
    trap.textContent = 'protected';
    trap.style.cssText = 'position:fixed;left:-9999px;top:-9999px;user-select:none;-webkit-user-select:none;';
    const sentinel = () => false;
    trap.oncopy = sentinel;
    trap.onselectstart = sentinel;
    trap.oncontextmenu = sentinel;
    document.body.appendChild(trap);

    await sleep(300);

    const hits = [];
    const cs = window.getComputedStyle(trap);
    if (cs.userSelect && cs.userSelect !== 'none') {
      hits.push(`Copy/selection enabler detected: forced user-select "${cs.userSelect}"`);
    }
    if (trap.oncopy !== sentinel || trap.onselectstart !== sentinel || trap.oncontextmenu !== sentinel) {
      hits.push('Copy/contextmenu enabler detected: inline event handler overwritten');
    }

    trap.remove();
    return hits;
  }

  async function runAllChecks() {
    const statusText = document.getElementById('status-text');
    const overlay = document.getElementById('gate-overlay');
    const reasonsList = document.getElementById('gate-reasons');
    const content = document.getElementById('page-content');

    statusText.textContent = 'Running browser environment checks…';

    await sleep(250);

    const [resourceHits, domHits, cssHits, blockedHits, protoHits, copyTrapHits] = await Promise.all([
      checkResourceProbes(),
      Promise.resolve(checkDomArtifacts()),
      checkCssBait(),
      checkBlockedRequests(),
      Promise.resolve(checkPrototypeIntegrity()),
      checkCopyEnableTrap(),
    ]);

    const allHits = [
      ...resourceHits,
      ...domHits,
      ...cssHits,
      ...blockedHits,
      ...protoHits,
      ...copyTrapHits,
      ...Array.from(mutationHits),
      ...Array.from(inputAnomalyHits),
    ];

    if (allHits.length > 0) {
      reasonsList.innerHTML = '';
      for (const reason of allHits) {
        const li = document.createElement('li');
        li.textContent = reason;
        reasonsList.appendChild(li);
      }
      content.classList.add('blocked');
      overlay.style.display = 'flex';
      statusText.textContent = 'Access blocked: extension activity detected.';
    } else {
      content.classList.remove('blocked');
      overlay.style.display = 'none';
      statusText.textContent = 'All clear — No extensions detected. You may proceed.';
    }
  }

  startMutationWatcher();
  startInputAnomalyWatcher();

  document.getElementById('recheck-btn')?.addEventListener('click', () => {
    void runAllChecks();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void runAllChecks());
  } else {
    void runAllChecks();
  }
})();
