// Browser test for A11y Panel.
// Usage: npm i -D playwright axe-core && npx playwright install chromium && node test/run.cjs
// Optional env: PLAYWRIGHT (module path), CHROME (browser executable), AXE (axe.min.js path), OUT (screenshot folder).
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const EXE = process.env.CHROME || undefined;
const AXE = process.env.AXE || require.resolve('axe-core/axe.min.js');
const OUT = process.env.OUT || path.join(__dirname, 'shots');
const DEMO = 'file:///' + path.join(__dirname, '..', 'demo', 'index.html').replace(/\\/g, '/');

let failed = 0;
const check = (name, ok, extra) => { if (!ok) failed++; console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); };
const sh = (p, fn, arg) => p.evaluate(fn, arg);
const cls = (p) => sh(p, () => document.documentElement.className);
const click = (p, sel) => sh(p, (sel) => document.querySelector('.a11yp-host').shadowRoot.querySelector(sel).click(), sel);
const sw = (p, key) => click(p, `[data-key="${key}"]`);
const checked = (p, key) => sh(p, (key) => document.querySelector('.a11yp-host').shadowRoot.querySelector(`[data-key="${key}"]`).getAttribute('aria-checked'), key);

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: EXE });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(DEMO); await p.waitForTimeout(300);

  check('button exists', await sh(p, () => !!document.querySelector('.a11yp-host').shadowRoot.querySelector('.fab')));
  await click(p, '.fab'); await p.waitForTimeout(200);
  check('panel opens', await sh(p, () => !document.querySelector('.a11yp-host').shadowRoot.querySelector('.panel').hidden));
  check('focus moves to title', await sh(p, () => document.querySelector('.a11yp-host').shadowRoot.activeElement?.tagName === 'H2'));
  await p.screenshot({ path: `${OUT}/01_panel.png` });

  for (let i = 0; i < 6; i++) await sw(p, 'larger');
  check('text size caps at 150', (await sh(p, () => getComputedStyle(document.documentElement).getPropertyValue('--a11yp-zoom'))).trim() === '1.5');
  check('larger button disabled at max', await sh(p, () => document.querySelector('.a11yp-host').shadowRoot.querySelector('[data-key="larger"]').disabled));
  const map = { spacing: 'a11yp-spacing', readableFont: 'a11yp-readable', contrast: 'a11yp-contrast', stopAnimations: 'a11yp-still', bigCursor: 'a11yp-cursor', highlightFocus: 'a11yp-focus' };
  for (const [k, c] of Object.entries(map)) { await sw(p, k); check(`${k} on`, (await cls(p)).includes(c) && (await checked(p, k)) === 'true'); }
  await p.screenshot({ path: `${OUT}/02_all_on.png` });
  check('spinner frozen', await sh(p, () => parseFloat(getComputedStyle(document.querySelector('.spin')).animationDuration) < 0.01));

  await sw(p, 'darkMode');
  const c1 = await cls(p);
  check('dark on turns contrast off', c1.includes('a11yp-dark-fallback') && !c1.includes('a11yp-contrast'));
  await sw(p, 'contrast');
  const c2 = await cls(p);
  check('contrast on turns dark off', c2.includes('a11yp-contrast') && !c2.includes('a11yp-dark-fallback'));

  await sw(p, 'readingGuide');
  await p.mouse.move(400, 300); await p.waitForTimeout(100);
  check('reading guide follows pointer', await sh(p, () => { const g = document.querySelector('.a11yp-host').shadowRoot.querySelectorAll('.guide'); return !g[0].hidden && Math.abs(parseFloat(g[0].style.height) - 268) < 2; }));

  await p.reload(); await p.waitForTimeout(300);
  const c3 = await cls(p);
  check('settings kept after reload', c3.includes('a11yp-contrast') && c3.includes('a11yp-spacing') && c3.includes('a11yp-text'));

  await click(p, '.fab'); await p.waitForTimeout(100);
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('Escape closes and returns focus to button', await sh(p, () => { const s = document.querySelector('.a11yp-host').shadowRoot; return s.querySelector('.panel').hidden && s.activeElement?.classList.contains('fab'); }));

  await click(p, '.fab'); await click(p, '.foot .btn'); await p.waitForTimeout(100);
  check('reset clears everything', (await cls(p)).trim() === '' && (await sh(p, () => JSON.parse(localStorage.getItem('a11y-panel')).textSize)) === 100);

  await sw(p, 'darkMode'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.screenshot({ path: `${OUT}/03_dark_fallback.png` });
  await click(p, '.fab'); await sw(p, 'darkMode');

  // site with its own dark theme
  await sh(p, () => { window.A11yPanel.init({ darkMode: { attribute: 'data-theme', on: 'dark', off: 'light' }, storageKey: 't2' }); });
  await sw(p, 'darkMode');
  check('site dark theme hook used', await sh(p, () => document.documentElement.getAttribute('data-theme') === 'dark' && !document.documentElement.classList.contains('a11yp-dark-fallback')));
  await sw(p, 'darkMode');
  check('site dark theme hook off', await sh(p, () => document.documentElement.getAttribute('data-theme') === 'light'));
  check('only one panel after re-init', await sh(p, () => document.querySelectorAll('.a11yp-host').length === 1));

  // icon-only + features subset
  await sh(p, () => { window.A11yPanel.init({ showLabel: false, features: ['textSize', 'contrast'], storageKey: 't3', position: 'top-left' }); });
  check('features subset', await sh(p, () => document.querySelector('.a11yp-host').shadowRoot.querySelectorAll('.switch').length === 1));
  check('icon button has a name', await sh(p, () => document.querySelector('.a11yp-host').shadowRoot.querySelector('.fab').getAttribute('aria-label') === 'Accessibility'));

  // axe on the open panel (light, contrast, dark)
  await sh(p, () => { window.A11yPanel.init({ storageKey: 't4' }); });
  await p.addScriptTag({ path: AXE });
  for (const mode of ['light', 'contrast', 'darkMode']) {
    await click(p, '.fab'); await p.waitForTimeout(100);
    if (mode !== 'light') { await sw(p, mode); }
    const v = await sh(p, async () => { const r = await axe.run(document.querySelector('.a11yp-host').shadowRoot.querySelector('.root')); return r.violations.map((x) => x.id + ': ' + x.nodes.length); });
    check(`axe: panel has no violations (${mode})`, v.length === 0, v.join(', '));
    if (mode !== 'light') await sw(p, mode);
    await p.keyboard.press('Escape');
  }

  // data-auto
  const p2 = await (await b.newContext()).newPage();
  await p2.goto(DEMO.replace('index.html', 'auto.html'));
  await p2.waitForTimeout(300);
  check('data-auto starts the panel', await p2.evaluate(() => { const f = document.querySelector('.a11yp-host')?.shadowRoot.querySelector('.fab'); return !!f && f.style.left === '20px'; }));

  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
