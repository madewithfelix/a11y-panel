# A11y Panel

A small accessibility settings panel for any website. One JavaScript file, no dependencies, no outside requests, no account.

Visitors open the **Accessibility** button and choose what helps them. Their choice is kept in their own browser.

| Group | Setting | What it does |
|---|---|---|
| Text | Text size | 100% to 150% in steps of 10 |
| Text | Spacing | WCAG 2.2 SC 1.4.12 values: line height 1.5, paragraph spacing 2x, letters 0.12em, words 0.16em |
| Text | Easy-read font | A plainer font already on the device (Atkinson Hyperlegible if installed, then Verdana, Tahoma) |
| Colour | High contrast | Black text and lines on white, links blue and underlined |
| Colour | Dark mode | Your site's own dark theme if you have one, otherwise an inverted page with pictures (img, video, canvas, svg role="img") put back |
| Tools | Stop animations | Freezes CSS animations and transitions |
| Tools | Big cursor | A 48 px pointer and hand; text boxes keep the text cursor |
| Tools | Highlight focus | A thick outline on the focused link or button |
| Tools | Reading guide | Dims the page except a band that follows the pointer |

High contrast and Dark mode never run together: turning one on turns the other off.

## Install

```html
<script src="a11y-panel.js" data-auto></script>
```

Or with options:

```html
<script src="a11y-panel.js"></script>
<script>
  A11yPanel.init({
    position: 'bottom-left',          // bottom-right (default) | bottom-left | top-right | top-left
    colour: '#0b6e4f',                // button colour, white text on it
    showLabel: true,                  // false = round icon button
    features: ['textSize', 'spacing', 'readableFont', 'contrast', 'darkMode',
               'stopAnimations', 'bigCursor', 'highlightFocus', 'readingGuide'],
    darkMode: { attribute: 'data-theme', on: 'dark', off: 'light' }, // or { className: 'dark' }
    scaleSelector: 'body > *:not(.a11yp-host)', // what grows with Text size
    labels: { button: 'Accessibility' },        // rename any text
    onChange: function (settings) { /* ... */ }
  });
</script>
```

The `data-auto` script tag also reads `data-position`, `data-colour`, `data-label="false"`, `data-features="textSize,contrast"` and `data-storage-key`.

### API

`A11yPanel.init()` returns `{ open, close, toggle, reset, getSettings, setSettings, destroy }`.
Every change also fires `a11y-panel:change` on `document` with the settings in `event.detail`.

## How it works

- Each setting is a class on `<html>` (`a11yp-text`, `a11yp-contrast`, ...) with one small stylesheet, so your own CSS stays in charge and is easy to fine-tune.
- The panel lives in a Shadow DOM, so your site's CSS cannot break it and its CSS cannot touch your site.
- Text size uses CSS `zoom` on `scaleSelector`. It works in current Chrome, Edge, Safari and Firefox (126 and later).
- Settings are stored in `localStorage` under `a11y-panel` (change it with `storageKey`). Nothing is sent anywhere.

## Please read: what this is and is not

This panel is a convenience. It does **not** make an inaccessible site accessible, and it is **not** a compliance tool. Accessibility experts rightly criticise overlay widgets that promise that. Build the site accessibly first (real labels, real headings, keyboard access, enough contrast); this panel is the extra on top. Most people who rely on assistive technology already have their own settings, and those always win.

Australian guidance on wording, if you write about disability on your site: the [Australian Government Style Manual](https://www.stylemanual.gov.au/accessible-and-inclusive-content/inclusive-language/disability-and-neurodiversity) and the [PWDA Language Guide](https://pwd.org.au/wp-content/uploads/2021/12/PWDA-Language-Guide-v2-2021.pdf).

## Credits and attribution

The feature set was chosen by studying widgets that are already proven in use. No code was copied from any of them; this is our own code.

- **[Sienna Accessibility Widget](https://github.com/bennyluk/Sienna-Accessibility-Widget)** by bennyluk, MIT License: feature set and grouping (content, colour, tools).
- **[accessibility](https://github.com/ranbuch/accessibility)** by ranbuch, MIT License: feature set (text size, line height, reading guide, big cursor, suppress animations).
- **All in One Accessibility** by Skynet Technologies (closed source): features observed on a public website only.
- **[WCAG 2.2](https://www.w3.org/TR/WCAG22/)** by W3C: SC 1.4.12 Text Spacing values and the focus and contrast guidance.

Made by [Made with Felix](https://madewithfelix.com.au), Sydney.

## Licence

MIT. See [LICENSE](LICENSE).
