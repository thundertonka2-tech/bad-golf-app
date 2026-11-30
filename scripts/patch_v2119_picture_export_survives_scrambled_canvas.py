#!/usr/bin/env python3
# v2119 (Tyler 11/30 11:39): "Still not sticking I am using the web version."
# Traced in his own Chrome on officialbadgolf.com (v2118, signed in): the save DID land - pin, roster and account row all
# held the same new picture - but the picture itself could not be decoded. In that browser every export from a normal
# canvas (toDataURL and toBlob; JPEG, PNG and WebP alike) comes out as bytes no image decoder accepts, while pixels read
# back correctly and OffscreenCanvas.convertToBlob is fine. So the app faithfully saved a broken picture and Home drew
# an empty square. (Something in that browser scrambles canvas export - the usual cause is a privacy / anti-fingerprint
# extension. Playwright Chromium does not do it.)
# Now: the downscalers check that what the canvas handed back actually decodes; if not they re-export through
# OffscreenCanvas and check again; if that is broken too they refuse, and the user is told why. A broken picture is
# never saved.
import sys
OLD_V, NEW_V = 'v2026.11.2118', 'v2026.11.2119'

HELPER = r'''/* v2119: a JPEG data URL from a canvas that is PROVEN to decode. Some browsers (privacy / anti-fingerprint extensions)
   scramble what a normal canvas exports; OffscreenCanvas is left alone, so it is the second try. Throws
   'bg-picture-export-blocked' when neither gives a usable picture - callers must not save anything then. */
function _bgPicDecodes(u) {
  return new Promise(res => { try { if (!u || u.length < 64 || u.indexOf('data:image/') !== 0) return res(false); const i = new Image(); const t = setTimeout(() => res(false), 4000); i.onload = () => { clearTimeout(t); res(i.naturalWidth > 0); }; i.onerror = () => { clearTimeout(t); res(false); }; i.src = u; } catch (e) { res(false); } });
}
async function bgCanvasToJpegDataUrl(canvas, quality) {
  let a = ''; try { a = canvas.toDataURL('image/jpeg', quality); } catch (e) { a = ''; }
  if (await _bgPicDecodes(a)) return a;
  try {
    if (typeof OffscreenCanvas === 'function') {
      const oc = new OffscreenCanvas(canvas.width, canvas.height); oc.getContext('2d').drawImage(canvas, 0, 0);
      const b = await oc.convertToBlob({ type: 'image/jpeg', quality: quality });
      const u = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result || '')); fr.onerror = rej; fr.readAsDataURL(b); });
      if (await _bgPicDecodes(u)) return u;
    }
  } catch (e) {}
  throw new Error('bg-picture-export-blocked');
}
function bgPicBlockedToast(err) { try { if (err && /bg-picture-export-blocked/.test(String(err.message || err))) { showToast('This browser is blocking the picture from being saved — turn off privacy or anti-tracking extensions for this site, or use the app'); return true; } } catch (e) {} return false; }

'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('helper', "async function downscaleImageToDataUrl(file, size, quality) {\n", HELPER + "async function downscaleImageToDataUrl(file, size, quality) {\n")
    rep('avatar-export', "    return canvas.toDataURL('image/jpeg', quality);\n", "    return await bgCanvasToJpegDataUrl(canvas, quality);   // v2119: proven to decode\n")
    rep('banner-export', "    return canvas.toDataURL('image/jpeg', quality || 0.82);\n", "    return await bgCanvasToJpegDataUrl(canvas, quality || 0.82);   // v2119\n")
    rep('photo-toast', "    console.warn('crew photo failed', err);\n    showToast(\"Couldn't process that image\");\n", "    console.warn('crew photo failed', err);\n    if (!bgPicBlockedToast(err)) showToast(\"Couldn't process that image\");\n")
    rep('avatar-toast', "    } catch (e) { console.warn('avatar pick', e); try { showToast('Couldn\\u2019t load that avatar'); } catch (e2) {} }\n", "    } catch (e) { console.warn('avatar pick', e); b.classList.remove('bg-av-picked'); try { if (!bgPicBlockedToast(e)) showToast('Couldn\\u2019t load that avatar'); } catch (e2) {} }\n")
    # the avatar picker's first try (the on-screen <img>) must not swallow the block and then repeat it silently: fine - the
    # fetch path runs the same export and throws the same error, which reaches the toast above.
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
