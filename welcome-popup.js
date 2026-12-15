/* "I Am A…" welcome popup (Dec 11, 2026).
   Shows once per browser, 5 seconds after a page loads, pointing visitors to the role pages in the "I Am A…" menu.
   Closes with the buttons, the ×, Esc or a click outside. "Show me" opens the I Am A… menu. */
(function () {
  var KEY = 'cpc-iam-welcome-v1', DELAY = 5000;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  function seen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  var css = '.cpcw-back{position:fixed;inset:0;background:rgba(0,20,51,.55);z-index:9998;display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .2s ease}'
    + '.cpcw-back.on{opacity:1}'
    + '.cpcw{position:relative;background:#FFFFFF;color:#1F2933;max-width:480px;width:100%;border-radius:14px;border-top:6px solid #ce1126;box-shadow:0 24px 60px rgba(0,20,51,.35);padding:30px 28px 26px;font-family:inherit;transform:translateY(12px);transition:transform .2s ease}'
    + '.cpcw-back.on .cpcw{transform:none}'
    + '.cpcw h2{margin:0 0 10px;font-size:30px;line-height:1.05;color:#003366;text-transform:uppercase}'
    + '.cpcw p{margin:0 0 20px;font-size:17px;line-height:1.55}'
    + '.cpcw-row{display:flex;flex-wrap:wrap;gap:10px}'
    + '.cpcw-go{background:#ce1126;color:#FFFFFF;border:0;font:inherit;font-weight:700;font-size:16px;padding:13px 22px;border-radius:6px;cursor:pointer}'
    + '.cpcw-no{background:transparent;color:#003366;border:2px solid #003366;font:inherit;font-weight:700;font-size:16px;padding:11px 20px;border-radius:6px;cursor:pointer}'
    + '.cpcw-x{position:absolute;top:10px;right:12px;background:transparent;border:0;font-size:28px;line-height:1;color:#515354;cursor:pointer;padding:4px 8px}'
    + '.cpcw button:focus-visible{outline:3px solid #003366;outline-offset:2px}'
    + '@keyframes cpcwPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.9)}50%{box-shadow:0 0 0 8px rgba(255,255,255,0)}}'
    + '.cpcw-glow{border-radius:6px;animation:cpcwPulse 1s ease 3}'
    + '@media (prefers-reduced-motion:reduce){.cpcw-back,.cpcw{transition:none}.cpcw-glow{animation:none;outline:3px solid #FFFFFF}}';

  function show() {
    if (document.querySelector('.cpcw-back')) return;
    if (document.querySelector('.w10-back')) { setTimeout(show, 1000); return; }  // wait for the Why 10 Essentials popup
    var trigger = document.querySelector('[data-nav="iam"] .iam-btn');
    if (!trigger) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var back = document.createElement('div'); back.className = 'cpcw-back';
    back.innerHTML = '<div class="cpcw" role="dialog" aria-modal="true" aria-labelledby="cpcw-t" aria-describedby="cpcw-d">'
      + '<button type="button" class="cpcw-x" aria-label="Close">×</button>'
      + '<h2 id="cpcw-t">Welcome!</h2>'
      + '<p id="cpcw-d">If you’re interested in Scouting, a new parent or volunteer, check out the new pages under <strong>“I Am A…”</strong> in the navigation.</p>'
      + '<div class="cpcw-row"><button type="button" class="cpcw-go">Show me</button><button type="button" class="cpcw-no">No thanks</button></div></div>';
    document.body.appendChild(back);
    var last = document.activeElement;
    requestAnimationFrame(function () { back.classList.add('on'); });
    var go = back.querySelector('.cpcw-go'), no = back.querySelector('.cpcw-no'), x = back.querySelector('.cpcw-x');
    go.focus();
    function close(openMenu) {
      seen();
      document.removeEventListener('keydown', onKey, true);
      back.remove();
      if (openMenu) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () {
          trigger.focus();  // the menu opens on focus
          trigger.classList.add('cpcw-glow');
          setTimeout(function () { trigger.classList.remove('cpcw-glow'); }, 3200);
        }, 250);
      } else if (last && last.focus) { try { last.focus(); } catch (e) {} }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      if (e.key === 'Tab') {  // keep focus inside the popup
        var f = [x, go, no], i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    document.addEventListener('keydown', onKey, true);
    go.addEventListener('click', function () { close(true); });
    no.addEventListener('click', function () { close(false); });
    x.addEventListener('click', function () { close(false); });
    back.addEventListener('click', function (e) { if (e.target === back) close(false); });
  }
  setTimeout(show, DELAY);
})();
