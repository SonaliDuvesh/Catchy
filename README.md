# Catchy - Zero Trust Browser Integrity & Extension Gate

> **Your exam portal is only as trustworthy as the browser running it.**  
> Catchy gives **exam-conducting agencies, educators, and blue-team defenders** an immediate, client-side enforcement layer that exposes unauthorized browser extensions before a single question is answered.

Modern assessments fail silently when candidates rely on AI writing assistants, copy/paste unlockers, DOM-rewriting tools, or stealthy content scripts. Catchy turns the browser into a **self-auditing security perimeter**-combining known-signature probing with live behavioral heuristics to lock down compromised sessions in milliseconds.

![Catchy Extension Gate - Lockdown Screen](assets/detected-gate.png)

---

## Architecture & Gate Flow

```mermaid
flowchart TD
    A["Candidate Opens Exam Portal"] --> B["Catchy Gate Initializes"]
    B --> C["Signature Probes (54+ Known Extensions + Custom IDs)"]
    B --> D["Behavioral Traps (DOM, Forms, Copy, Theme, Network)"]
    B --> E["Runtime Integrity (APIs, Globals, CSP, Performance)"]
    C --> F{"Any Anomaly Detected?"}
    D --> F
    E --> F
    F -- "Yes" --> G["Session Locked: Blur Page & Show Gate Modal"]
    G --> H["Candidate Disables Extensions & Clicks Re-check"]
    H --> B
    F -- "No" --> I["Environment Verified: Allow Exam Access"]
```

---

## Threat Coverage Matrix

| Vector | What It Catches | Mechanism in `detect.js` |
| :--- | :--- | :--- |
| **1. Known Extension Fingerprinting** | 54+ high-risk & common add-ons (AI/writing tools, ad/script blockers, password managers, DevTools, userscripts, wallets, recorders) | `checkResourceProbes` (`chrome-extension://` + `?ids=` + `window.CATCHY_KNOWN_RESOURCES`) |
| **2. Live DOM & Shadow-Root Surveillance** | Stealthy script/style/iframe injections, custom elements, and extension-tagged nodes | `checkDomArtifacts` & `startMutationWatcher` |
| **3. Form & Input Honeytraps** | Password managers, autofill bots, and AI assistants attaching icons, wrappers, or attributes to fields | `checkFormBait` |
| **4. Anti-Copy & Selection-Unlocker Traps** | Extensions overriding `user-select: none` or hijacking `oncopy`, `onselectstart`, and `oncontextmenu` | `checkCopyEnableTrap` & `startInputAnomalyWatcher` |
| **5. Native API & Prototype Integrity** | Extensions wrapping `fetch`, `XHR`, `addEventListener`, `attachShadow`, `MutationObserver`, `canvas`, or `clipboard` | `checkPrototypeIntegrity` |
| **6. Network & Script-Blocking Bait** | Filtering extensions dropping outbound ad/telemetry probes | `checkBlockedRequests` |
| **7. Cosmetic & Theme-Tampering Bait** | Cosmetic filters hiding elements and dark-mode extensions rewriting page colors | `checkCssBait` & `checkThemeTampering` |
| **8. Stylesheet & Performance Telemetry** | Injected `*-extension://` stylesheets and Performance timeline entries | `checkStylesheetsAndPerformance` |
| **9. Global `window` Surface Audit** | Extension-exposed globals (wallets, DevTools hooks, `__GRAMMARLY__`, `GM_info`) | `checkGlobalInjections` |
| **10. CSP & Runtime Error Forensics** | `securitypolicyviolation` and `error` events from `*-extension://` URIs | `startSecurityAndErrorWatchers` |

---

## Quick Deployment

Serve the directory over HTTP(S) and open `index.html`:

```bash
python3 -m http.server 8080
```

### Custom Extension Targeting

- **URL query parameter:** `?ids=ext_id_1,ext_id_2`
- **Global config before `detect.js` loads:**
  ```html
  <script>
    window.CATCHY_KNOWN_RESOURCES = [
      { name: 'Flagged Extension', id: 'your32charchromeextensionidhere', paths: ['icon.png'] }
    ];
  </script>
  <script src="detect.js"></script>
  ```

---

## Threat Model Boundaries

- **Silent / Isolated Add-ons:** Browsers forbid websites from enumerating installed extensions. An unlisted extension that runs purely in the background without touching the DOM, network, styles, forms, or page APIs cannot be observed from webpage JavaScript.
- **Randomized Schemes:** Firefox (`moz-extension://`) and Safari (`safari-web-extension://`) randomize extension UUIDs per install, so static ID probing targets Chromium browsers while behavioral checks remain cross-browser.
- **Environmental Signals:** DNS/Pi-hole/VPN blockers can trigger `checkBlockedRequests`, and built-in browser features (e.g., Brave Shields or Brave Wallet) can trigger network or global checks.
