(function () {
  const KNOWN_RESOURCES = [
    { name: 'AdBlock', id: 'gighmmpiobklfepjocnamgkkbiglidom', paths: ['icons/adblock-24.png', 'adblock-uiscripts-adblock-wizard.css', 'icon24.png'] },
    { name: 'uBlock Origin', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm', paths: ['web_accessible_resources/noop.js', 'web_accessible_resources/1x1.gif'] },
    { name: 'Grammarly', id: 'kbfnbcaeplbcioakkpcpgfkobkghlhen', paths: ['src/images/1f44b.png', 'src/css/Grammarly.styles.css'] },
    { name: 'Dark Reader', id: 'eimadpbcbfnmbkopoojfekhnkhdbieeh', paths: ['icons/dr_active_19.png'] },
    { name: 'React Developer Tools', id: 'fmkadmapgofadopljbjfkapdkoienihi', paths: ['main.html'] },
    { name: 'Bitwarden', id: 'nngceckbapebfimnlniiiahkandclblb', paths: ['notification/bar.html'] },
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
      if (el.tagName.includes('-') && el.tagName.toLowerCase() !== 'grammarly-desktop-integration') {
        const tag = el.tagName.toLowerCase();
        if (!seen.has(tag)) {
          seen.add(tag);
          hits.push(`Injected custom element: <${tag}>`);
        }
      }

      if (el.tagName.toLowerCase() === 'grammarly-desktop-integration') {
        if (!seen.has('grammarly')) {
          seen.add('grammarly');
          hits.push('Injected DOM element: <grammarly-desktop-integration>');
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
      'https://www.googletagmanager.com/gtag/js?id=G-TEST',
    ];
    for (const url of baitUrls) {
      try {
        await fetch(url, { mode: 'no-cors', cache: 'no-store' });
      } catch {
        return [`Network request blocked by extension (ERR_BLOCKED_BY_CLIENT): ${new URL(url).hostname}`];
      }
    }
    return [];
  }

  async function runAllChecks() {
    const statusText = document.getElementById('status-text');
    const overlay = document.getElementById('gate-overlay');
    const reasonsList = document.getElementById('gate-reasons');
    const content = document.getElementById('page-content');

    statusText.textContent = 'Running browser environment checks…';

    await sleep(250);

    const [resourceHits, domHits, cssHits, blockedHits] = await Promise.all([
      checkResourceProbes(),
      Promise.resolve(checkDomArtifacts()),
      checkCssBait(),
      checkBlockedRequests(),
    ]);

    const allHits = [...resourceHits, ...domHits, ...cssHits, ...blockedHits];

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

  document.getElementById('recheck-btn')?.addEventListener('click', () => {
    void runAllChecks();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void runAllChecks());
  } else {
    void runAllChecks();
  }
})();
