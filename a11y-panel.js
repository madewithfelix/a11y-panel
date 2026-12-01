/*! A11y Panel v0.1.0 | MIT License | https://github.com/madewithfelix/a11y-panel */
/*
 * A small accessibility settings panel for any website. One file, no dependencies, no outside
 * requests. Visitors choose text size, spacing, an easy-read font, high contrast, dark mode,
 * stopped animations, a big cursor, a focus highlight and a reading guide; the choice is kept in
 * their browser.
 *
 * It is a convenience for visitors, not a fix for an inaccessible site and not a compliance claim.
 *
 * Feature set studied from (no code copied): Sienna by bennyluk (MIT), accessibility by ranbuch
 * (MIT) and the All in One Accessibility widget by Skynet Technologies. Spacing values from
 * WCAG 2.2 SC 1.4.12 Text Spacing. See README.md.
 */
(function (global) {
  'use strict';

  var VERSION = '0.1.0';

  var ALL_FEATURES = ['textSize', 'spacing', 'readableFont', 'contrast', 'darkMode', 'stopAnimations', 'bigCursor', 'highlightFocus', 'readingGuide'];

  var DEFAULT_LABELS = {
    button: 'Accessibility',
    title: 'Accessibility',
    close: 'Close',
    reset: 'Reset',
    groupText: 'Text',
    groupColour: 'Colour',
    groupTools: 'Tools',
    textSize: 'Text size',
    smaller: 'Smaller text',
    larger: 'Larger text',
    spacing: 'Spacing',
    spacingHelp: 'More space between lines, letters and words.',
    readableFont: 'Easy-read font',
    readableFontHelp: 'A plainer font with clearer letter shapes.',
    contrast: 'High contrast',
    contrastHelp: 'Black text and lines on white.',
    darkMode: 'Dark mode',
    darkModeHelp: 'A dark background with light text.',
    stopAnimations: 'Stop animations',
    stopAnimationsHelp: 'Turns off moving effects.',
    bigCursor: 'Big cursor',
    bigCursorHelp: 'A larger mouse pointer.',
    highlightFocus: 'Highlight focus',
    highlightFocusHelp: 'A thick outline around the link or button you are on.',
    readingGuide: 'Reading guide',
    readingGuideHelp: 'Dims the page except a band that follows the pointer.'
  };

  var DEFAULT_SETTINGS = {
    textSize: 100, spacing: false, readableFont: false, contrast: false, darkMode: false,
    stopAnimations: false, bigCursor: false, highlightFocus: false, readingGuide: false
  };

  var TEXT_MIN = 100, TEXT_MAX = 150, TEXT_STEP = 10;

  // ---- page styles: every effect is a class on <html>, so the site's own CSS stays in charge ----
  var CURSOR_ARROW = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M6 4 L6 40 L15 31 L21 45 L28 42 L22 28 L34 28 Z' fill='%23000' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E\") 6 4, auto";
  var CURSOR_HAND = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M18 4c-2 0-3.5 1.5-3.5 3.5V26l-3-3c-1.5-1.5-4-1.5-5.5 0s-1.5 4 0 5.5L17 40c2 2 4.5 4 8 4h6c6 0 10-4.5 10-10V20c0-2-1.5-3.5-3.5-3.5S34 18 34 20v-1.5c0-2-1.5-3.5-3.5-3.5S27 16.5 27 18.5V17c0-2-1.5-3.5-3.5-3.5S21.5 15 21.5 17V7.5C21.5 5.5 20 4 18 4z' fill='%23000' stroke='%23fff' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E\") 18 4, pointer";
  var INTERACTIVE = 'a, button, [role=button], [role=link], [role=tab], [role=switch], [role=radio], [role=checkbox], summary, label, select, input[type=checkbox], input[type=radio], input[type=range], input[type=submit], input[type=button]';
  var NOT_ICON = ':not(i):not([class*="icon"]):not([class*="fa-"]):not(.material-icons):not(.material-symbols-outlined):not(svg):not(svg *)';

  function pageCss(o) {
    var scale = o.scaleSelector;
    return [
      // Text size: the chosen elements grow; the panel itself never does.
      'html.a11yp-text ' + scale + ' { zoom: var(--a11yp-zoom, 1); }',
      // WCAG 2.2 SC 1.4.12: line height 1.5, paragraph spacing 2x, letters 0.12em, words 0.16em.
      'html.a11yp-spacing body *:not(.a11yp-host) { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }',
      'html.a11yp-spacing body p { margin-bottom: 2em !important; }',
      // Easy-read font: fonts already on the device, nothing downloaded. Icon fonts are left alone.
      'html.a11yp-readable body *' + NOT_ICON + ':not(.a11yp-host) { font-family: ' + o.readableFontStack + ' !important; }',
      // High contrast: black on white, links blue and underlined.
      'html.a11yp-contrast body, html.a11yp-contrast body *:not(.a11yp-host) { background-color: #fff !important; color: #000 !important; border-color: #000 !important; text-shadow: none !important; box-shadow: none !important; }',
      'html.a11yp-contrast body a, html.a11yp-contrast body a * { color: #0000c8 !important; text-decoration: underline !important; }',
      'html.a11yp-contrast body :disabled, html.a11yp-contrast body [aria-disabled=true] { opacity: 1 !important; color: #444 !important; }',
      // Dark mode fallback for a site without its own dark theme: an inverted page with pictures
      // put back. A site with a dark theme should pass `darkMode` so its real theme is used.
      'html.a11yp-dark-fallback body { background: #121212 !important; }',
      'html.a11yp-dark-fallback ' + scale + ' { filter: invert(1) hue-rotate(180deg); }',
      'html.a11yp-dark-fallback ' + scale + ' :is(img, picture, video, canvas, iframe, svg[role=img], svg image, [style*="background-image"]) { filter: invert(1) hue-rotate(180deg); }',
      // Stop animations.
      'html.a11yp-still *, html.a11yp-still *::before, html.a11yp-still *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .001ms !important; transition-delay: 0s !important; scroll-behavior: auto !important; }',
      // Big cursor. Text boxes keep the text cursor.
      'html.a11yp-cursor, html.a11yp-cursor * { cursor: ' + CURSOR_ARROW + ' !important; }',
      'html.a11yp-cursor :is(' + INTERACTIVE + ') { cursor: ' + CURSOR_HAND + ' !important; }',
      'html.a11yp-cursor :is(input[type=text], input[type=email], input[type=search], input[type=number], input[type=tel], input[type=url], input[type=password], input:not([type]), textarea, [contenteditable=true]) { cursor: text !important; }',
      // Highlight focus.
      'html.a11yp-focus :focus-visible { outline: 4px solid ' + o.focusColour + ' !important; outline-offset: 3px !important; }',
      'html.a11yp-focus :is(' + INTERACTIVE + '):hover { outline: 3px dashed currentColor !important; outline-offset: 2px !important; }'
    ].join('\n');
  }

  // ---- the panel's own look, inside a shadow root so no site CSS can reach it ----
  var PANEL_CSS = [
    ':host { all: initial; }',
    '* { box-sizing: border-box; }',
    '.root { --accent: #1F4FD6; --accent-text: #fff; --bg: #fff; --text: #1a1a1a; --muted: #555; --line: #d0d0d0; --soft: #f2f2f2;',
    '  font: 16px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--text); }',
    '.root.contrast { --accent: #000; --accent-text: #fff; --muted: #000; --line: #000; --soft: #fff; }',
    '.root.dark { --bg: #1d1d1d; --text: #f2f2f2; --muted: #c8c8c8; --line: #444; --soft: #2a2a2a; }',
    '.root.readable { font-family: var(--readable); letter-spacing: .02em; }',
    '.fab { position: fixed; z-index: 2147483000; display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 16px 0 12px;',
    '  border: 2px solid var(--accent-text); border-radius: 999px; background: var(--accent); color: var(--accent-text); font: inherit; font-weight: 600; cursor: pointer;',
    '  box-shadow: 0 4px 14px rgba(0,0,0,.25); }',
    '.fab.icon-only { width: 52px; height: 52px; padding: 0; justify-content: center; }',
    '.fab:focus-visible, button:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }',
    '.fab svg { width: 26px; height: 26px; flex: none; }',
    '.panel { position: fixed; z-index: 2147483001; width: min(360px, calc(100vw - 24px)); max-height: min(640px, calc(100vh - 96px)); overflow: auto;',
    '  background: var(--bg); color: var(--text); border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 12px 40px rgba(0,0,0,.3); padding: 16px; }',
    '.panel[hidden] { display: none; }',
    '.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }',
    'h2 { margin: 0; font-size: 20px; }',
    'h2:focus { outline: none; }',
    'h3 { margin: 16px 0 6px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }',
    '.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; }',
    '.label { display: flex; flex-direction: column; }',
    '.help { font-size: 13px; color: var(--muted); }',
    '.switch { position: relative; flex: none; width: 52px; height: 30px; border-radius: 999px; border: 2px solid var(--muted); background: var(--soft); cursor: pointer; padding: 0; }',
    '.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--muted); transition: transform .15s; }',
    '.switch[aria-checked=true] { background: var(--accent); border-color: var(--accent); }',
    '.switch[aria-checked=true]::after { transform: translateX(22px); background: var(--accent-text); }',
    '.stepper { display: flex; align-items: center; gap: 6px; }',
    '.step { width: 40px; height: 40px; border-radius: 10px; border: 2px solid var(--line); background: var(--soft); color: var(--text); font: inherit; font-size: 20px; cursor: pointer; }',
    '.step:disabled { opacity: .4; cursor: default; }',
    '.value { min-width: 56px; text-align: center; font-weight: 600; }',
    '.btn { min-height: 40px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--line); background: var(--soft); color: var(--text); font: inherit; font-weight: 600; cursor: pointer; }',
    '.foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }',
    '.guide { position: fixed; left: 0; right: 0; z-index: 2147482999; pointer-events: none; background: rgba(0,0,0,.55); }',
    '.guide[hidden] { display: none; }',
    '@media (prefers-reduced-motion: reduce) { .switch::after { transition: none; } }'
  ].join('\n');

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="7" r="1.3" fill="currentColor"/><path d="M7 10l5 1 5-1M12 11v4M12 15l-2.5 4M12 15l2.5 4"/></svg>';

  function assign(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (src) for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined) target[k] = src[k];
    }
    return target;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'html') node.innerHTML = attrs[k];
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  var instance = null;

  /**
   * Start the panel. Returns { open, close, toggle, reset, getSettings, setSettings, destroy }.
   * Calling it again replaces the earlier panel.
   */
  function init(userOptions) {
    if (instance) instance.destroy();
    var o = assign({
      position: 'bottom-right',          // bottom-right | bottom-left | top-right | top-left
      offset: 20,                        // px from the corner
      colour: '#1F4FD6',                 // button and switch colour (white text on it)
      showLabel: true,                   // false = round icon button
      features: ALL_FEATURES.slice(),    // which features to offer, in this order
      storageKey: 'a11y-panel',
      scaleSelector: 'body > *:not(.a11yp-host)', // what grows with Text size and inverts in fallback dark mode
      readableFontStack: '"Atkinson Hyperlegible", Verdana, Tahoma, "Segoe UI", sans-serif',
      focusColour: '#1F4FD6',
      darkMode: null,                    // the site's own dark theme: { attribute: 'data-theme', on: 'dark', off: 'light' } or { className: 'dark' }
      labels: {},
      onChange: null                     // function (settings) {}
    }, userOptions || {});
    if (o.color && !(userOptions && userOptions.colour)) o.colour = o.color;
    var labels = assign({}, DEFAULT_LABELS, o.labels);
    var features = o.features.filter(function (f) { return ALL_FEATURES.indexOf(f) !== -1; });
    var root = document.documentElement;

    // ---- settings ----
    function load() {
      var s = assign({}, DEFAULT_SETTINGS);
      try { assign(s, JSON.parse(localStorage.getItem(o.storageKey) || '{}')); } catch (e) { /* private mode or bad JSON */ }
      s.textSize = Math.min(TEXT_MAX, Math.max(TEXT_MIN, Math.round(Number(s.textSize) / TEXT_STEP) * TEXT_STEP || TEXT_MIN));
      ALL_FEATURES.forEach(function (f) { if (features.indexOf(f) === -1) s[f] = DEFAULT_SETTINGS[f]; });
      if (s.contrast && s.darkMode) s.darkMode = false;
      return s;
    }
    var settings = load();
    var darkBefore = null; // the site's own theme value before we changed it

    function applyDark(on) {
      var d = o.darkMode;
      if (d && d.attribute) {
        if (darkBefore === null) darkBefore = root.getAttribute(d.attribute);
        if (on) root.setAttribute(d.attribute, d.on || 'dark');
        else if (d.off) root.setAttribute(d.attribute, d.off);
        else if (darkBefore != null) root.setAttribute(d.attribute, darkBefore);
        else root.removeAttribute(d.attribute);
      } else if (d && d.className) {
        root.classList.toggle(d.className, on);
      } else {
        root.classList.toggle('a11yp-dark-fallback', on);
      }
    }

    function apply() {
      root.style.setProperty('--a11yp-zoom', String(settings.textSize / 100));
      root.classList.toggle('a11yp-text', settings.textSize !== 100);
      root.classList.toggle('a11yp-spacing', settings.spacing);
      root.classList.toggle('a11yp-readable', settings.readableFont);
      root.classList.toggle('a11yp-contrast', settings.contrast);
      root.classList.toggle('a11yp-still', settings.stopAnimations);
      root.classList.toggle('a11yp-cursor', settings.bigCursor);
      root.classList.toggle('a11yp-focus', settings.highlightFocus);
      applyDark(settings.darkMode);
      guide.hidden = !settings.readingGuide;
      guideBottom.hidden = !settings.readingGuide;
      ui.classList.toggle('contrast', settings.contrast);
      ui.classList.toggle('dark', settings.darkMode);
      ui.classList.toggle('readable', settings.readableFont);
    }

    function save() {
      try { localStorage.setItem(o.storageKey, JSON.stringify(settings)); } catch (e) { /* still applies now */ }
    }

    function change(patch) {
      assign(settings, patch);
      if (patch.contrast) settings.darkMode = false;
      if (patch.darkMode) settings.contrast = false;
      save();
      apply();
      render();
      var snapshot = assign({}, settings);
      if (typeof o.onChange === 'function') { try { o.onChange(snapshot); } catch (e) { /* the site's handler */ } }
      document.dispatchEvent(new CustomEvent('a11y-panel:change', { detail: snapshot }));
    }

    // ---- DOM ----
    var style = el('style', { id: 'a11y-panel-page' });
    style.textContent = pageCss(o);
    document.head.appendChild(style);

    var host = el('div', { 'class': 'a11yp-host' });
    var shadow = host.attachShadow({ mode: 'open' });
    var panelStyle = document.createElement('style');
    panelStyle.textContent = PANEL_CSS;
    var ui = el('div', { 'class': 'root' });
    ui.style.setProperty('--accent', o.colour);
    ui.style.setProperty('--readable', o.readableFontStack);

    var vertical = o.position.indexOf('top') === 0 ? 'top' : 'bottom';
    var horizontal = /left$/.test(o.position) ? 'left' : 'right';
    var panelId = 'a11yp-panel';
    var titleId = 'a11yp-title';

    var fab = el('button', {
      'class': 'fab' + (o.showLabel ? '' : ' icon-only'), type: 'button',
      'aria-expanded': 'false', 'aria-controls': panelId,
      'aria-label': o.showLabel ? null : labels.button,
      html: ICON + (o.showLabel ? '<span></span>' : '')
    });
    if (o.showLabel) fab.querySelector('span').textContent = labels.button;
    fab.style[vertical] = o.offset + 'px';
    fab.style[horizontal] = o.offset + 'px';

    var body = el('div');
    var panel = el('div', { 'class': 'panel', id: panelId, role: 'dialog', 'aria-labelledby': titleId, hidden: true }, [
      el('div', { 'class': 'head' }, [
        el('h2', { id: titleId, tabindex: '-1', text: labels.title }),
        el('button', { 'class': 'btn', type: 'button', text: labels.close, onclick: function () { close(); } })
      ]),
      body,
      el('div', { 'class': 'foot' }, [
        el('button', { 'class': 'btn', type: 'button', text: labels.reset, onclick: function () { reset(); } })
      ])
    ]);
    panel.style[vertical] = (o.offset + 60) + 'px';
    panel.style[horizontal] = o.offset + 'px';

    // Reading guide: two shades, a clear band between them that follows the pointer.
    var guide = el('div', { 'class': 'guide', hidden: true, 'aria-hidden': 'true' });
    var guideBottom = el('div', { 'class': 'guide', hidden: true, 'aria-hidden': 'true' });
    guide.style.top = '0';
    guideBottom.style.bottom = '0';
    function moveGuide(y) {
      var band = 64;
      guide.style.height = Math.max(0, y - band / 2) + 'px';
      guideBottom.style.height = Math.max(0, window.innerHeight - y - band / 2) + 'px';
    }
    moveGuide(window.innerHeight / 2);
    function onPointer(e) { if (settings.readingGuide) moveGuide(e.clientY); }
    window.addEventListener('pointermove', onPointer, { passive: true });

    ui.appendChild(guide);
    ui.appendChild(guideBottom);
    ui.appendChild(fab);
    ui.appendChild(panel);
    shadow.appendChild(panelStyle);
    shadow.appendChild(ui);
    document.body.appendChild(host);

    function switchRow(key) {
      var helpId = 'a11yp-help-' + key;
      var labelId = 'a11yp-label-' + key;
      return el('div', { 'class': 'row' }, [
        el('span', { 'class': 'label' }, [
          el('span', { id: labelId, text: labels[key] }),
          labels[key + 'Help'] ? el('span', { 'class': 'help', id: helpId, text: labels[key + 'Help'] }) : null
        ]),
        el('button', {
          'class': 'switch', type: 'button', role: 'switch', 'data-key': key,
          'aria-checked': settings[key] ? 'true' : 'false',
          'aria-labelledby': labelId, 'aria-describedby': labels[key + 'Help'] ? helpId : null,
          onclick: function () { change(assign({}, (function () { var p = {}; p[key] = !settings[key]; return p; })())); }
        })
      ]);
    }

    function textRow() {
      return el('div', { 'class': 'row' }, [
        el('span', { 'class': 'label', id: 'a11yp-label-textSize', text: labels.textSize }),
        el('div', { 'class': 'stepper', role: 'group', 'aria-labelledby': 'a11yp-label-textSize' }, [
          el('button', { 'class': 'step', type: 'button', 'data-key': 'smaller', 'aria-label': labels.smaller, text: '−', disabled: settings.textSize <= TEXT_MIN,
            onclick: function () { change({ textSize: Math.max(TEXT_MIN, settings.textSize - TEXT_STEP) }); } }),
          el('span', { 'class': 'value', 'aria-live': 'polite', text: settings.textSize + '%' }),
          el('button', { 'class': 'step', type: 'button', 'data-key': 'larger', 'aria-label': labels.larger, text: '+', disabled: settings.textSize >= TEXT_MAX,
            onclick: function () { change({ textSize: Math.min(TEXT_MAX, settings.textSize + TEXT_STEP) }); } })
        ])
      ]);
    }

    var GROUPS = [
      ['groupText', ['textSize', 'spacing', 'readableFont']],
      ['groupColour', ['contrast', 'darkMode']],
      ['groupTools', ['stopAnimations', 'bigCursor', 'highlightFocus', 'readingGuide']]
    ];

    function render() {
      var focusedKey = shadow.activeElement && shadow.activeElement.getAttribute('data-key');
      body.textContent = '';
      GROUPS.forEach(function (g) {
        var keys = g[1].filter(function (k) { return features.indexOf(k) !== -1; });
        if (!keys.length) return;
        body.appendChild(el('h3', { text: labels[g[0]] }));
        keys.forEach(function (k) { body.appendChild(k === 'textSize' ? textRow() : switchRow(k)); });
      });
      if (focusedKey) {
        var again = body.querySelector('[data-key="' + focusedKey + '"]');
        if (again && !again.disabled) again.focus();
      }
    }

    function open() {
      panel.hidden = false;
      fab.setAttribute('aria-expanded', 'true');
      panel.querySelector('h2').focus();
    }
    function close(returnFocus) {
      if (panel.hidden) return;
      panel.hidden = true;
      fab.setAttribute('aria-expanded', 'false');
      if (returnFocus !== false) fab.focus();
    }
    function toggle() { if (panel.hidden) open(); else close(); }
    function reset() { change(assign({}, DEFAULT_SETTINGS)); }

    fab.addEventListener('click', toggle);
    function onKey(e) { if (e.key === 'Escape' && !panel.hidden) close(); }
    function onOutside(e) { if (!panel.hidden && e.composedPath().indexOf(host) === -1) close(false); }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);

    render();
    apply();

    instance = {
      version: VERSION,
      open: open,
      close: close,
      toggle: toggle,
      reset: reset,
      getSettings: function () { return assign({}, settings); },
      setSettings: function (patch) { change(patch || {}); },
      destroy: function () {
        window.removeEventListener('pointermove', onPointer);
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('pointerdown', onOutside);
        ['a11yp-text', 'a11yp-spacing', 'a11yp-readable', 'a11yp-contrast', 'a11yp-still', 'a11yp-cursor', 'a11yp-focus', 'a11yp-dark-fallback']
          .forEach(function (c) { root.classList.remove(c); });
        if (settings.darkMode) applyDark(false);
        root.style.removeProperty('--a11yp-zoom');
        host.remove();
        style.remove();
        instance = null;
      }
    };
    return instance;
  }

  var api = { init: init, version: VERSION };
  global.A11yPanel = api;

  // <script src="a11y-panel.js" data-auto data-position="bottom-left" data-colour="#0b6e4f"></script>
  var script = document.currentScript;
  if (script && script.hasAttribute('data-auto')) {
    var start = function () {
      var d = script.dataset;
      init({
        position: d.position || undefined,
        colour: d.colour || d.color || undefined,
        showLabel: d.label !== 'false',
        storageKey: d.storageKey || undefined,
        features: d.features ? d.features.split(',').map(function (s) { return s.trim(); }) : undefined
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(typeof window !== 'undefined' ? window : this);
