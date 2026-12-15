(function () {
  const KNOWN_RESOURCES = [
    { name: 'AdBlock', id: 'gighmmpiobklfepjocnamgkkbiglidom', path: 'icon24.png' },
    { name: 'uBlock Origin', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm', path: 'web_accessible_resources/noop.js' },
    { name: 'Grammarly', id: 'kbfnbcaeplbcioakkpcpgfkobkghlhen', path: 'src/images/1f44b.png' },
    { name: 'Dark Reader', id: 'eimadpbcbfnmbkopoojfekhnkhdbieeh', path: 'icons/dr_active_19.png' },
    { name: 'React Developer Tools', id: 'fmkadmapgofadopljbjfkapdkoienihi', path: 'main.html' },
    { name: 'Bitwarden', id: 'nngceckbapebfimnlniiiahkandclblb', path: 'notification/bar.html' },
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

  async function checkResourceProbes() {
    const hits = [];
    const params = new URLSearchParams(location.search);
    const customIds = (params.get('ids') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((id) => ({ name: `Custom (${id.slice(0, 8)}…)`, id, path: 'manifest.json' }));

    const targets = [...KNOWN_RESOURCES, ...customIds];

    await Promise.all(
      targets.map(async (item) => {
        const url = `chrome-extension://${item.id}/${item.path}`;
        try {
          const res = await fetch(url, { method: 'GET' });
          if (res.ok || res.type === 'opaque') {
            hits.push(`Resource probe succeeded: ${item.name} (${item.id})`);
          }
        } catch {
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

  function checkCssBait() {
    const bait = document.createElement('div');
    bait.className = 'adsbox ad-banner pub_300x250';
    bait.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:10px;height:10px;';
    bait.textContent = 'ad';
    document.body.appendChild(bait);

    const style = window.getComputedStyle(bait);
    const hidden =
      bait.offsetHeight === 0 ||
      bait.offsetParent === null ||
      style.display === 'none' ||
      style.visibility === 'hidden';

    bait.remove();
    return hidden ? ['CSS / Ad-blocker bait element was hidden'] : [];
  }

  async function runAllChecks() {
    const statusText = document.getElementById('status-text');
    const overlay = document.getElementById('gate-overlay');
    const reasonsList = document.getElementById('gate-reasons');
    const content = document.getElementById('page-content');

    statusText.textContent = 'Running browser environment checks…';

    const [resourceHits, domHits, cssHits] = await Promise.all([
      checkResourceProbes(),
      Promise.resolve(checkDomArtifacts()),
      Promise.resolve(checkCssBait()),
    ]);

    const allHits = [...resourceHits, ...domHits, ...cssHits];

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

