/* "Why 10 Essentials?" popup (Dec 15, 2026) for the New Cub Scout Parent and New Scouts BSA Parent pages.
   Opens once per browser about 2 seconds after the page loads, and any time from the "Why 10 Essentials?" link in the hero.
   Closes with the button, the ×, Esc or a click outside. "Hear the Song" opens YouTube in a new window. */
(function () {
  var KEY = 'cpc-why10-v1', SONG = 'https://www.youtube.com/watch?v=MMfrtEHcdHk';
  var css = '.w10-back{position:fixed;inset:0;background:rgba(0,20,51,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .2s ease}'
    + '.w10-back.on{opacity:1}'
    + '.w10{position:relative;background:#FFFFFF;color:#1F2933;max-width:480px;width:100%;border-radius:14px;border-top:6px solid #ce1126;box-shadow:0 24px 60px rgba(0,20,51,.35);padding:30px 28px 26px;font-family:inherit;transform:translateY(12px);transition:transform .2s ease}'
    + '.w10-back.on .w10{transform:none}'
    + '.w10 h2{margin:0 0 10px;font-size:30px;line-height:1.05;color:#003366;text-transform:uppercase}'
    + '.w10 p{margin:0 0 20px;font-size:17px;line-height:1.55}'
    + '.w10-row{display:flex;flex-wrap:wrap;gap:10px}'
    + '.w10-go{display:inline-flex;align-items:center;gap:8px;background:#ce1126;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:16px;padding:13px 22px;border-radius:6px}'
    + '.w10-no{background:transparent;color:#003366;border:2px solid #003366;font:inherit;font-weight:700;font-size:16px;padding:11px 20px;border-radius:6px;cursor:pointer}'
    + '.w10-x{position:absolute;top:10px;right:12px;background:transparent;border:0;font-size:28px;line-height:1;color:#515354;cursor:pointer;padding:4px 8px}'
    + '.w10 a:focus-visible,.w10 button:focus-visible{outline:3px solid #003366;outline-offset:2px}'
    + '@media (prefers-reduced-motion:reduce){.w10-back,.w10{transition:none}}';

  function seen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  function show() {
    if (document.querySelector('.w10-back')) return;
    if (!document.getElementById('w10-css')) { var st = document.createElement('style'); st.id = 'w10-css'; st.textContent = css; document.head.appendChild(st); }
    var back = document.createElement('div'); back.className = 'w10-back';
    back.innerHTML = '<div class="w10" role="dialog" aria-modal="true" aria-labelledby="w10-t" aria-describedby="w10-d">'
      + '<button type="button" class="w10-x" aria-label="Close">×</button>'
      + '<h2 id="w10-t">Why 10 Essentials?</h2>'
      + '<p id="w10-d">This theme comes from the “10 Essentials” Scouts learn to carry with them to Be Prepared on outdoor adventures.</p>'
      + '<div class="w10-row"><a class="w10-go" href="' + SONG + '" target="_blank" rel="noopener">♪ Hear the Song <span aria-hidden="true">↗</span><span style="position:absolute;left:-9999px"> (opens in a new window)</span></a>'
      + '<button type="button" class="w10-no">Close</button></div></div>';
    document.body.appendChild(back);
    var last = document.activeElement;
    requestAnimationFrame(function () { back.classList.add('on'); });
    var go = back.querySelector('.w10-go'), no = back.querySelector('.w10-no'), x = back.querySelector('.w10-x');
    go.focus();
    function close() {
      seen();
      document.removeEventListener('keydown', onKey, true);
      back.remove();
      if (last && last.focus) { try { last.focus(); } catch (e) {} }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = [x, go, no], i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    }
    document.addEventListener('keydown', onKey, true);
    x.addEventListener('click', close);
    no.addEventListener('click', close);
    go.addEventListener('click', function () { seen(); });
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
  }

  // the hero link opens it any time (the page re-renders, so listen on the document)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-why10]');
    if (a) { e.preventDefault(); show(); }
  });

  // first visit: open once, after any other popup has closed
  var already = false; try { already = !!localStorage.getItem(KEY); } catch (e) {}
  if (!already) {
    var tries = 0;
    setTimeout(function wait() {
      if (document.querySelector('.cpcw-back') && tries++ < 120) { setTimeout(wait, 1000); return; }
      show();
    }, 2000);
  }
})();
