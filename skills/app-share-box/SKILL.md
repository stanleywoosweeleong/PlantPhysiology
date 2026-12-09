---
name: app-share-box
description: Adds the standard Woo Brothers share box to a web app or PWA - an offline QR code of the app's address, a WhatsApp share button, a Copy link button (with a fallback when the clipboard is blocked), the phone's own Share sheet where available, and a crawlable "More apps: Woo Brothers · woobrothers.my" link back to https://woobrothers.my/ for search ranking and traffic. Use whenever building or updating any Woo Brothers app (Stanley's or Bryan's), or when the user asks for a share page, share dialog, QR code, WhatsApp share, copy link, "share this app", a link back to woobrothers.my, or SEO for the woobrothers.my site. Works in multilingual apps (English, Chinese, Malay and others).
---

# App share box (Woo Brothers standard)

Every Woo Brothers app has one share box. It does two jobs:

1. **Spread the app** — people scan, WhatsApp or copy its link.
2. **Feed woobrothers.my** — every app links back to the website, so Google learns that the
   apps belong to Woo Brothers and ranks woobrothers.my above the unrelated WOOBROTHERS
   clothing brand. This follows sections 3 and 7 of
   `bryanwoo988/woobrothers.my/APP-STANDARDS.md`.

Files in this skill:

- `assets/share-box.html` — a working three-language demo: markup, styles and script to copy.
- `assets/make_qr.py` — writes the QR code as an inline SVG into the page, offline (needs `pip install segno`).
- `assets/share-box-test.js` — Playwright checks that an app meets this standard.
- `references/pitfalls.md` — what went wrong in Soil Recovery and Plant Physiology, and the fix.

## The five parts, top to bottom

| # | Part | Rules |
|---|---|---|
| 1 | **QR code** | Opens the app's public address. Generated offline at build time (`make_qr.py`), embedded as inline SVG so it works with no network. Never an external QR service. Always **pure white** behind it (`#fff`), even in paper-white or dark themes, or phones may not scan it. |
| 2 | **More apps: Woo Brothers · woobrothers.my** | See the next section. This line is **not optional**. Put it **right under the QR code** (after its one-line "scan this" hint), above the address and buttons, so it is on screen without scrolling on every phone. |
| 3 | **App address** as text | Shown in full, selectable, `data-noi18n` (never translated). |
| 4 | **Share on WhatsApp** | A real `<a href="https://wa.me/?text=...">` with `target="_blank" rel="noopener"`. The text is one translated sentence about the app, then a space, then the address. Set the `href` when the box opens, so it uses the current language. |
| 5 | **Copy link** (and **More…**) | Copy uses `navigator.clipboard.writeText`; if that fails, select the address text and try `document.execCommand('copy')`; if that fails too, say "the link is selected, copy it from there". Show the result in a `role="status"` line. Show a **More…** button for `navigator.share` only when it exists and the page is not in an iframe. |

## The woobrothers.my link: exact rules

```html
<p class="wb-row"><span class="wb-more">More apps:</span> <a class="wb-link" href="https://woobrothers.my/">Woo Brothers · woobrothers.my</a></p>
```

- A **plain `<a href="https://woobrothers.my/">`** in the page's HTML. Not an image only, not a
  `<button>` with a script redirect, not added only by JavaScript after load: Google must be able to see it.
- **No `rel="nofollow"`** (or `ugc`/`sponsored`). `target="_blank"` is optional; leave it off so it is a normal link.
- The link text is always **`Woo Brothers · woobrothers.my`** in every language. Never translate
  it: mark the `<a>` with the app's no-translate flag (`data-noi18n`, `translate="no"`, or keep it
  out of the language packs).
- **"More apps:" is translated** (更多应用： / 更多應用： / Lagi aplikasi:). In Chinese the full-width
  colon already has its own space, so put no space between it and the link; in English and Malay keep one space.
- Put it **in the share box** — the same place as the QR code. If the app has an About or
  Settings page and a page footer, repeat it there too: more pages with the link, more chances
  Google sees it. Never only in a place people rarely open (see pitfalls).
- Style it as an ordinary link in the app's link colour: it must look tappable, but not like a
  big button that competes with "Share on WhatsApp".
- Optional but recommended: end the page's `<meta name="description">` with "By Woo Brothers."

## Where the box lives

- **App with a header Share button** (Soil Recovery): a modal dialog — `role="dialog"`,
  `aria-modal="true"`, labelled by its title, close button, Escape and backdrop close, focus
  goes to the close button on open and back to the Share button on close, the rest of the page `inert` while open.
- **App with a start page** (Plant Physiology): an inline card on the start page, QR on the left
  (on top on phones) and the text and buttons beside it.
- Either way the box must be reachable from the first screen in one tap or one scroll.

## Checklist before publishing

1. `python3 make_qr.py <app-url> <page.html>` has run and the QR in the page opens the right address.
2. The share box shows all five parts in every language the app has.
3. `node share-box-test.js <url-or-file>` passes (exact link, no nofollow, not translated,
   present in the HTML before scripts run, QR present, WhatsApp text contains the address,
   link visible in the same box as the QR). Examples that pass today:
   ```
   # inline card (Plant Physiology)
   node share-box-test.js index.html
   # dialog behind a button, with a first-launch language picker (Soil Recovery)
   node share-box-test.js https://stanleywoosweeleong.github.io/soilimprovement/ --open '#shareBtn' \
     --langs en,zh-Hans,ms --set-lang "document.querySelector('#langPick [data-pick=\"'+L+'\"]')?.click()"
   ```
4. On a real phone: scan the QR, send to WhatsApp, Copy and paste, tap the Woo Brothers link.
5. Publish. Installed copies only show the change after the app's update prompt (or a full
   close and reopen), so check on the phone after updating.

## Adapting

- The script in `share-box.html` is about 40 lines of plain JavaScript with no library. Copy it and
  change `APP_URL`, `SHARE_MSG` and the element ids if the app already uses others.
- For an app whose text comes from language packs, put `SHARE_MSG`, the button labels, the status
  messages and "More apps:" in the packs; never the Woo Brothers link text.
- New apps for woobrothers.my also need at least 3 portrait screenshots (780 px wide WebP) for the
  homepage (APP-STANDARDS section 6). That is separate from this box.
