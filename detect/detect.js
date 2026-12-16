(function () {
  const KNOWN_RESOURCES = [
    // Ad blockers & Privacy
    { name: 'AdBlock', id: 'gighmmpiobklfepjocnamgkkbiglidom', paths: ['icons/adblock-24.png', 'adblock-uiscripts-adblock-wizard.css', 'icon24.png'] },
    { name: 'Adblock Plus', id: 'cfhdojbkjhnklbpkdaibdccddilifddb', paths: ['skin/icons/abp-16.png', 'include.preload.js'] },
    { name: 'uBlock Origin', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm', paths: ['web_accessible_resources/noop.js', 'web_accessible_resources/1x1.gif'] },
    { name: 'uBlock Origin Lite', id: 'ddkjiahejlhfcafbddmgiahcphecmpfh', paths: ['rulesets/main/default.json', 'img/icon_16.png'] },
    { name: 'AdGuard AdBlocker', id: 'bgnkhhnnamicmpeenaelnjfhikgbkllg', paths: ['web-accessible-resources/redirects/noopjs.js', 'assets/icons/on-16.png'] },
    { name: 'Privacy Badger', id: 'pkehgijcmpdhfbdbbnkijodmdjhbjlgp', paths: ['data/web_accessible_resources/noop.js', 'icons/badger-16.png'] },
    { name: 'Ghostery', id: 'mlomiejdfkolichcflejclcbmpeaniij', paths: ['app/images/icon16.png', 'dist/assets/icon16.png'] },
    { name: 'DuckDuckGo Privacy Essentials', id: 'bkdgflcldnnnapblkhphbgpggdiikppg', paths: ['public/js/content-scripts/autofill.js', 'img/icon_16.png'] },

    // Writing, AI & Translation
    { name: 'Grammarly', id: 'kbfnbcaeplbcioakkpcpgfkobkghlhen', paths: ['src/images/1f44b.png', 'src/css/Grammarly.styles.css'] },
    { name: 'QuillBot', id: 'iidnbdjijdkbmajdffnidomddglmieko', paths: ['assets/icon-16.png', 'content.css'] },
    { name: 'LanguageTool', id: 'oldceeleldhonbafppcapldpdifcinji', paths: ['assets/images/icon16.png', 'content/styles.css'] },
    { name: 'Google Translate', id: 'aapbdbdomjkkjkaonfhkkikfgjllcleb', paths: ['popup_css_compiled.css', 'icon16.png'] },
    { name: 'DeepL Translate', id: 'cofdbpoegempjloogbagkncekinflcnj', paths: ['images/icon16.png', 'content.css'] },

    // Password Managers
    { name: 'LastPass', id: 'hdokiejnpimakedhajhdlcegeplioahd', paths: ['overlay.html', 'images/icon16.png'] },
    { name: 'Bitwarden', id: 'nngceckbapebfimnlniiiahkandclblb', paths: ['notification/bar.html'] },
    { name: '1Password', id: 'aeblfdkhhhdcdjpifhhbdiojplfjncoa', paths: ['images/icons/app_icon-light_bg-16.png', 'inline/menu/menu.html'] },
    { name: 'Dashlane', id: 'fdjamakpfbbddfjaooikfcpapjohcfmg', paths: ['index.html', 'assets/images/logo.svg'] },
    { name: 'Keeper Password Manager', id: 'bfogiafebfohielmmehodmfbbebbbpei', paths: ['images/icon16.png', 'content_scripts/autofill.css'] },
    { name: 'Proton Pass', id: 'ghmbeldphafepmbegfdlkpapadhbakde', paths: ['dropdown.html', 'assets/icon-16.png'] },
    { name: 'NordPass', id: 'fooolghllnmhmmndgjiamiiodkpenpbb', paths: ['injected.js', 'icon-16.png'] },
    { name: 'RoboForm', id: 'pnlccmojcmeohlpggmfnbbiapkmbliob', paths: ['icon-16.png', 'injected.css'] },

    // DevTools & Userscripts
    { name: 'React Developer Tools', id: 'fmkadmapgofadopljbjfkapdkoienihi', paths: ['main.html'] },
    { name: 'Redux DevTools', id: 'lmhkpmbekcpmknklioeibfkpmmfibljd', paths: ['page.bundle.js'] },
    { name: 'Vue.js devtools', id: 'nhdogjmejiglipccpnnnanhbledajbpd', paths: ['devtools.html', 'build/backend.js'] },
    { name: 'Angular DevTools', id: 'ienfalfjdbdpebioblfackkekamfmbnh', paths: ['app/backend_bundle.js'] },
    { name: 'Svelte Devtools', id: 'kfidecgcdjjfpeckbhmfkhgckaoeijdo', paths: ['build/panel.html'] },
    { name: 'JSON Formatter', id: 'bcjindcccaagfpapjjmafapmmgkkhgoa', paths: ['icons/16.png'] },
    { name: 'Wappalyzer', id: 'gppongmhjkpfnbhagpmjfkannfbllamg', paths: ['js/js.js', 'images/icons/icon16.png'] },
    { name: 'Tampermonkey', id: 'dhdgffkkebhmkfjojejmpbldmpobfkfo', paths: ['images/icon.png'] },
    { name: 'Violentmonkey', id: 'jinjaccalgkegednnccohejagnlnfdag', paths: ['public/images/icon16.png'] },
    { name: 'Stylus', id: 'clngdbkpkpeebahjckkjfobafhncgmne', paths: ['images/icon/16.png'] },

    // Wallets
    { name: 'MetaMask', id: 'nkbihfbeogaeaoehlefnkodbefgpgknn', paths: ['inpage.js', 'images/icon-16.png'] },
    { name: 'Phantom', id: 'bfnaelmomeimhlpmgjnjophhpkkoljpa', paths: ['contentScript.js', 'solana.js'] },
    { name: 'Coinbase Wallet', id: 'hnfanknocfeofbddgcijnmhnfnkdnaad', paths: ['inpage.js', 'icons/icon-16.png'] },
    { name: 'Rabby Wallet', id: 'acmacodkjbdgmoleebolmdjonilkdbch', paths: ['pageProvider.js'] },
    { name: 'Keplr', id: 'dmkamcknogkgcdfhhbddcghachkejeap', paths: ['injectedScript.bundle.js'] },

    // Appearance, Productivity, Media & Shopping
    { name: 'Dark Reader', id: 'eimadpbcbfnmbkopoojfekhnkhdbieeh', paths: ['icons/dr_active_19.png'] },
    { name: 'Honey', id: 'bmnlcjabgnpnenekpadlanbbkooimhnj', paths: ['paypal/checkout.js', 'assets/icon-16.png'] },
    { name: 'Rakuten', id: 'chhjbpecpncaggjpdakmflnfcopglcmi', paths: ['img/ebates-16.png', 'content/popup.html'] },
    { name: 'Loom', id: 'liecbddmkiiihnedobmlmillhodjkdmb', paths: ['css/content.css', 'img/icons/icon-16.png'] },
    { name: 'Screencastify', id: 'mmeijimgabbpbgpdklnllpncmdofkcpn', paths: ['assets/icons/icon-16.png'] },
    { name: 'Awesome Screenshot', id: 'nlipoenfbbikpbjkfpfillcgkoblgpmj', paths: ['images/icon16.png'] },
    { name: 'Momentum', id: 'laookkfknpbbblfpciffpaejjkokdgca', paths: ['dashboard.html', 'icon16.png'] },
    { name: 'ColorZilla', id: 'bhlhnicpbhignbdhedgjhgdocnmhomnp', paths: ['images/icon16.png'] },
    { name: 'ColorPick Eyedropper', id: 'ohcpnigalekghcmgcdcenkpelffpdolg', paths: ['img/icon16.png'] },
    { name: 'SponsorBlock', id: 'mnjggcdmjocbbbhaepdhchncahnbgone', paths: ['icons/IconSponsorBlocker16px.png'] },
    { name: 'Return YouTube Dislike', id: 'gebbhagfogifgggkldgodflihgfeippi', paths: ['icons/icon16.png'] },
    { name: 'Enhancer for YouTube', id: 'ponfpcnoihfmfllpaingbgckeeldkhle', paths: ['images/icon16.png'] },
    { name: 'Video Speed Controller', id: 'nffaoalbilbmmfgbnbgppjihopabppdk', paths: ['inject.css'] },
    { name: 'Picture-in-Picture', id: 'hkgfoiooedgoejojocmhlaklaeopbecg', paths: ['assets/icon16.png'] },
    { name: 'OneTab', id: 'chphlpgkkbolifaimnlloiipkdnihall', paths: ['images/extension-icon16.png'] },
    { name: 'Vimium', id: 'dbepggeogbaibhgnhhndojpepiihcmeb', paths: ['pages/hud.html', 'icons/icon16.png'] },
    { name: 'Evernote Web Clipper', id: 'pioclpoplcdbaefihamjohnefbikjilc', paths: ['images/icon_16.png'] },
    { name: 'Save to Pocket', id: 'niloccemoadcdkdjlinkgdfekeahmflj', paths: ['icons/icon16.png'] },
  ];

  const DOM_ATTR_PREFIXES = [
    'data-grammarly',
    'data-lt-',
    'data-quillbot',
    'data-lastpass',
    'data-bitwarden',
    'data-dashlane',
    'data-1p',
    'data-keeper',
    'data-protonpass',
    'data-nordpass',
    'data-darkreader',
    'data-vimium',
    'data-wappalyzer',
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
          if (
            node.id === 'ad-banner' ||
            node.id === 'gate-overlay' ||
            node.dataset?.catchyBait ||
            node.closest?.('#gate-overlay, [data-catchy-bait="1"]')
          ) {
            continue;
          }
          const tag = node.tagName.toLowerCase();
          if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag.includes('-') || node.shadowRoot) {
            mutationHits.add(`Unexpected DOM node injected: <${tag}>`);
          }
        }
        if (m.type === 'attributes' && m.target instanceof Element) {
          const target = m.target;
          if (
            target.id === 'page-content' ||
            target.id === 'gate-overlay' ||
            target.id === 'ad-banner' ||
            target.dataset?.catchyBait ||
            target.closest?.('[data-catchy-bait="1"]')
          ) {
            continue;
          }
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

  const runtimeHits = new Set();

  function startSecurityAndErrorWatchers() {
    if (window.__catchySecStarted) return;
    window.__catchySecStarted = true;

    const extSchemeRe = /(chrome|moz|safari|safari-web|ms-browser)-extension:\/\//i;

    document.addEventListener('securitypolicyviolation', (e) => {
      const uri = e.blockedURI || e.sourceFile || '';
      if (extSchemeRe.test(uri)) {
        runtimeHits.add(`CSP violation from extension resource: ${uri.split('/').slice(0, 3).join('/')}`);
      }
    });

    window.addEventListener('error', (e) => {
      if (e.filename && extSchemeRe.test(e.filename)) {
        runtimeHits.add(`Uncaught error from extension script: ${e.filename.split('/').slice(0, 3).join('/')}`);
      }
    });
  }

  function checkPrototypeIntegrity() {
    const hits = [];
    const checks = [
      ['window.fetch', window.fetch],
      ['XMLHttpRequest.prototype.open', XMLHttpRequest.prototype.open],
      ['XMLHttpRequest.prototype.send', XMLHttpRequest.prototype.send],
      ['EventTarget.prototype.addEventListener', EventTarget.prototype.addEventListener],
      ['Element.prototype.attachShadow', Element.prototype.attachShadow],
      ['document.createElement', document.createElement],
      ['MutationObserver', window.MutationObserver],
      ['HTMLCanvasElement.prototype.toDataURL', HTMLCanvasElement.prototype.toDataURL],
      ['CanvasRenderingContext2D.prototype.getImageData', CanvasRenderingContext2D.prototype.getImageData],
      ['navigator.clipboard.readText', navigator.clipboard?.readText],
      ['navigator.clipboard.writeText', navigator.clipboard?.writeText],
    ];

    for (const [label, fn] of checks) {
      if (typeof fn !== 'function') continue;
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

  function checkGlobalInjections() {
    const hits = [];
    const knownGlobals = [
      ['ethereum', 'Crypto wallet (window.ethereum)'],
      ['solana', 'Crypto wallet (window.solana)'],
      ['phantom', 'Phantom wallet'],
      ['tronWeb', 'TronLink wallet'],
      ['keplr', 'Keplr wallet'],
      ['coinbaseWalletExtension', 'Coinbase Wallet'],
      ['__REACT_DEVTOOLS_GLOBAL_HOOK__', 'React Developer Tools'],
      ['__REDUX_DEVTOOLS_EXTENSION__', 'Redux DevTools'],
      ['__REDUX_DEVTOOLS_EXTENSION_COMPOSE__', 'Redux DevTools'],
      ['__VUE_DEVTOOLS_GLOBAL_HOOK__', 'Vue.js devtools'],
      ['__APOLLO_DEVTOOLS_GLOBAL_HOOK__', 'Apollo Client Devtools'],
      ['__GRAMMARLY__', 'Grammarly'],
      ['GM_info', 'Userscript manager (Tampermonkey/Violentmonkey)'],
    ];

    for (const [prop, label] of knownGlobals) {
      if (prop in window && window[prop] !== undefined) {
        hits.push(`Extension global injected: ${label} (window.${prop})`);
      }
    }
    return hits;
  }

  function checkStylesheetsAndPerformance() {
    const hits = [];
    const extSchemeRe = /^(chrome|moz|safari|safari-web|ms-browser)-extension:\/\//i;
    const styleSignatureRe = /darkreader|stylus|grammarly|lastpass|bitwarden|ublock|adblock/i;

    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.href && extSchemeRe.test(sheet.href)) {
          hits.push(`Extension stylesheet injected: ${sheet.href.split('/').slice(0, 3).join('/')}`);
          continue;
        }
        const owner = sheet.ownerNode;
        if (owner instanceof Element) {
          const sig = `${owner.id || ''} ${owner.className || ''}`;
          if (styleSignatureRe.test(sig)) {
            hits.push(`Extension <style> tag detected: ${sig.trim()}`);
          }
        }
      } catch {
      }
    }

    for (const entry of performance.getEntriesByType('resource')) {
      if (extSchemeRe.test(entry.name)) {
        hits.push(`Extension resource in Performance timeline: ${entry.name.split('/').slice(0, 3).join('/')}`);
      }
    }

    return Array.from(new Set(hits));
  }

  async function checkResourceProbes() {
    const hits = [];
    const params = new URLSearchParams(location.search);
    const customIds = (params.get('ids') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((id) => ({ name: `Custom (${id.slice(0, 8)}…)`, id, paths: ['manifest.json', 'icon.png', 'icons/icon16.png'] }));

    const extraResources = Array.isArray(window.CATCHY_KNOWN_RESOURCES) ? window.CATCHY_KNOWN_RESOURCES : [];
    const targets = [...KNOWN_RESOURCES, ...extraResources, ...customIds];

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

        if (/(chrome|moz|safari|safari-web|ms-browser)-extension:\/\//i.test(val) && !seen.has(val)) {
          seen.add(val);
          hits.push(`DOM extension:// reference on <${el.tagName.toLowerCase()}>`);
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
    bait.dataset.catchyBait = '1';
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

  async function checkThemeTampering() {
    const bait = document.createElement('div');
    bait.dataset.catchyBait = '1';
    bait.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;background-color:rgb(255,255,255) !important;color:rgb(0,0,0) !important;';
    bait.textContent = 'theme-check';
    document.body.appendChild(bait);

    await sleep(150);

    const hits = [];
    const cs = window.getComputedStyle(bait);
    if (cs.backgroundColor !== 'rgb(255, 255, 255)' || cs.color !== 'rgb(0, 0, 0)') {
      hits.push(`Theme/dark-mode extension altered colors (bg: ${cs.backgroundColor}, fg: ${cs.color})`);
    }
    if (document.querySelector('meta[name="darkreader"]')) {
      hits.push('Dark Reader <meta> tag detected');
    }

    bait.remove();
    return hits;
  }

  async function checkFormBait() {
    const form = document.createElement('form');
    form.dataset.catchyBait = '1';
    form.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none;';

    const userInput = document.createElement('input');
    userInput.type = 'text';
    userInput.name = 'username';
    userInput.autocomplete = 'username';

    const passInput = document.createElement('input');
    passInput.type = 'password';
    passInput.name = 'password';
    passInput.autocomplete = 'current-password';

    const textarea = document.createElement('textarea');
    textarea.name = 'notes';

    form.append(userInput, passInput, textarea);
    document.body.appendChild(form);

    await sleep(350);

    const hits = [];
    if (form.children.length !== 3) {
      hits.push('Password manager / writing extension injected elements into form bait');
    }

    for (const field of [userInput, passInput, textarea]) {
      const extraAttrs = Array.from(field.attributes)
        .map((a) => a.name.toLowerCase())
        .filter((n) => !['type', 'name', 'autocomplete'].includes(n));
      if (extraAttrs.length > 0) {
        hits.push(`Extension modified <${field.tagName.toLowerCase()}> attributes: ${extraAttrs.join(', ')}`);
      }
      if (field.style.backgroundImage && field.style.backgroundImage !== 'none') {
        hits.push(`Extension injected icon/background into <${field.tagName.toLowerCase()}>`);
      }
    }

    form.remove();
    return Array.from(new Set(hits));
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
    trap.dataset.catchyBait = '1';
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

    const [
      resourceHits,
      domHits,
      cssHits,
      themeHits,
      formHits,
      blockedHits,
      protoHits,
      globalHits,
      stylePerfHits,
      copyTrapHits,
    ] = await Promise.all([
      checkResourceProbes(),
      Promise.resolve(checkDomArtifacts()),
      checkCssBait(),
      checkThemeTampering(),
      checkFormBait(),
      checkBlockedRequests(),
      Promise.resolve(checkPrototypeIntegrity()),
      Promise.resolve(checkGlobalInjections()),
      Promise.resolve(checkStylesheetsAndPerformance()),
      checkCopyEnableTrap(),
    ]);

    const allHits = [
      ...resourceHits,
      ...domHits,
      ...cssHits,
      ...themeHits,
      ...formHits,
      ...blockedHits,
      ...protoHits,
      ...globalHits,
      ...stylePerfHits,
      ...copyTrapHits,
      ...Array.from(mutationHits),
      ...Array.from(inputAnomalyHits),
      ...Array.from(runtimeHits),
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
      statusText.textContent = 'All clear - No extensions detected. You may proceed.';
    }
  }

  startMutationWatcher();
  startInputAnomalyWatcher();
  startSecurityAndErrorWatchers();

  document.getElementById('recheck-btn')?.addEventListener('click', () => {
    void runAllChecks();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void runAllChecks());
  } else {
    void runAllChecks();
  }
})();
