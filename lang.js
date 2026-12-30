/* Adds "all subjects" and "switch language" to the header of every module page.
   Arabic lives in <module>/, English in <module>/en/. */
(() => {
  'use strict';
  const top = document.querySelector('header.top');
  if (!top) return;
  const en = document.documentElement.lang === 'en';
  const make = (cls, href, text, label) => {
    const a = document.createElement('a');
    a.className = cls; a.href = href; a.textContent = text; a.setAttribute('aria-label', label); a.title = label;
    return a;
  };

  const home = make('allmod', en ? '../../index.html' : '../index.html', '⌂', en ? 'All subjects' : 'كل المواد');
  const swap = make('swaplang', '', en ? 'العربية' : 'English', en ? 'اقرأ بالعربية' : 'Read in English');
  swap.lang = en ? 'ar' : 'en';
  const other = () => (en ? '../index.html' : 'en/index.html') + location.hash;
  swap.href = other();
  addEventListener('hashchange', () => { swap.href = other(); });
  swap.addEventListener('click', () => { try { localStorage.setItem('m1-lang', en ? 'ar' : 'en'); } catch (e) { } });

  const css = document.createElement('style');
  css.textContent = '.top .allmod{flex:none;font-size:22px;line-height:56px;padding:0 4px}' +
    '.top .swaplang{flex:none;margin-inline-start:auto;font-size:14px;font-weight:600;line-height:1;padding:9px 14px;border:1.5px solid #fff8;border-radius:999px}' +
    '.top .swaplang:hover,.top .allmod:hover{background:#ffffff26}' +
    '.top nav{flex:1 1 0}' +
    '@media(max-width:560px){.top{gap:10px}.top .brand{display:none}}';
  document.head.append(css);
  top.prepend(home);
  top.append(swap);
})();
