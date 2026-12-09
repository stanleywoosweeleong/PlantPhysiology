# Pitfalls (found while adding the share box to Soil Recovery and Plant Physiology)

1. **Link hidden where nobody looks.** Plant Physiology first got the woobrothers.my link only in
   the "About this app" box at the bottom of Sources. The owner opened the app and reported
   "not showing". Fix: the link goes **in the share box, next to the QR code**, on the first
   screen; About and footer are extra places, not the only one.

2. **"More apps, please visit https://woobrothers.my" as the link text.** It reads well but leaves
   the brand name out of the link, which is the part that helps Google tie "Woo Brothers" to the
   site. Fix: translated label "More apps:" + untranslated link text "Woo Brothers · woobrothers.my".

3. **The translator translated the link.** Apps that translate the page by walking the DOM will
   happily turn "Woo Brothers" into something else. Fix: `data-noi18n` (or the app's own
   no-translate flag) on the `<a>`, and keep the label in its own element so it still translates.

4. **Double space in Chinese.** "更多应用： Woo Brothers" — the full-width colon already includes
   its space. Fix: no space after the label in Chinese, one space in English and Malay (put the
   space in the English and Malay strings, or drop it in code when the language is Chinese).

5. **A link added only by JavaScript.** If the `<a>` exists only after a script runs, some crawlers
   miss it. Fix: write the `<a>` in the HTML; scripts may fill in the label text only.

6. **`rel="nofollow"` copied from the WhatsApp link.** External links often carry
   `rel="noopener nofollow"`; the woobrothers.my link must not. `noopener` is only needed with
   `target="_blank"`, which this link does not need.

7. **QR on paper white.** Changing the card colour to paper white (`#FBFAF5`) must not change the
   QR background: keep `#fff` on the QR box, black modules, a 2-module quiet border.

8. **External QR generators.** They need the network, can change or disappear, and leak the URL.
   Generate the SVG at build time (`make_qr.py`) and embed it.

9. **`navigator.share` inside an iframe.** It throws or does nothing in embedded previews. Show
   the More… button only when `navigator.share` exists and `window.top === window`.

10. **Clipboard blocked.** `navigator.clipboard` needs a secure context and user gesture, and some
    in-app browsers (Facebook, WeChat) block it. Fall back to selecting the address and
    `execCommand('copy')`, and if that fails, tell the user the link is selected.

11. **"The change isn't showing."** Installed PWAs open their saved copy first. The new version
    appears after the app's "new version is ready" prompt or a full close and reopen. Check the
    live HTML (`curl -s <url> | grep woobrothers`) before assuming the change did not publish.

12. **The link split in two on a phone.** In the Chinese share sheet on an iPhone the link broke
    after "Woo Brothers ·", leaving "woobrothers.my" alone on the next line, half hidden at the
    bottom. Fix: `white-space:nowrap` on the link, so the label wraps and the link stays whole;
    and give a scrolling sheet `max-height:92dvh` (after `92vh` as a fallback), because on
    iPhone `vh` counts the space behind Safari's toolbar and the last line falls off screen.

13. **The link at the bottom of the sheet.** Placed after the buttons, it sat below the fold on an
    iPhone once Safari's bars and the More… button took their space, so nobody saw it. Fix: put
    it right under the QR code and its hint, above the address and buttons.
