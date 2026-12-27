/* =========================================================
   Uni Hub · flags.js
   Lets you flag any exercise, formula, table, graph, command,
   cheat-sheet line, exam question or flashcard you want to come
   back to, and add a short note. Flags are kept in this browser
   (localStorage) and listed together on flagged.html.

   Which elements can be flagged is set in RULES below. Each rule:
     sel     CSS selector
     kind    label shown on the review page
     title   (optional) function el -> title text
     href    (optional) function el -> link to the item, for
             panels whose content changes (one question at a time)
   ========================================================= */
(function () {
  const KEY = 'unihub-flags-v1';
  const body = document.body;
  const root = body.dataset.root || '';
  const course = body.dataset.course || '';
  const page = body.dataset.page || 'index';
  const pageFile = page === 'index' ? 'index.html' : page + '.html';

  /* ---------- storage ---------- */
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  };
  const save = data => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  };
  let flags = load();

  /* ---------- text helpers ---------- */
  // Plain text of an element, with rendered KaTeX turned back into \( TeX \)
  // so the review page can typeset it again.
  function texText(el, strip) {
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('.flag-ui, .flag-note, .code-head, button, script, style' + (strip ? ', ' + strip : '')).forEach(n => n.remove());
    c.querySelectorAll('.katex-display, .katex').forEach(k => {
      if (!k.isConnected && !c.contains(k)) return;
      const ann = k.querySelector('annotation[encoding="application/x-tex"]');
      const display = k.classList.contains('katex-display');
      const tex = ann ? ann.textContent.trim() : k.textContent;
      k.replaceWith(document.createTextNode(display ? ` \\[${tex}\\] ` : `\\(${tex}\\)`));
    });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  // Shorten text without cutting a \( … \) or \[ … \] in half.
  function clip(text, max) {
    if (text.length <= max) return text;
    const parts = text.split(/(\\\(.*?\\\)|\\\[.*?\\\])/);
    let out = '';
    for (const p of parts) {
      if ((out + p).length > max) {
        if (!p.startsWith('\\(') && !p.startsWith('\\[')) out += p.slice(0, Math.max(0, max - out.length)).replace(/\s+\S*$/, '');
        return out.trim() + ' …';
      }
      out += p;
    }
    return out;
  }
  const first = (el, sels) => {
    for (const s of sels) { const f = el.querySelector(s); if (f) return f; }
    return null;
  };
  // heading text without its tags and numbers
  const headText = el => texText(first(el, [':scope > h3', ':scope > header h3', 'h3', 'h2', 'h4']), '.tag, .num');
  const tagText = el => texText(el.querySelector('.tag'));
  const hash = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  };

  /* ---------- what can be flagged ---------- */
  const RULES = [
    {sel: 'article.exercise, div.exercise', kind: 'Exercise',
     title: el => [tagText(el), texText(el.querySelector('.exercise-head h3, :scope > h3'))].filter(Boolean).join(' · ')},
    {sel: 'article.ex', kind: 'Exercise',
     title: el => [tagText(el), texText(el.querySelector('header h3'))].filter(Boolean).join(' · ')},
    {sel: 'article.formula, div.formula', kind: 'Formula'},
    {sel: 'div.table-card', kind: 'Table'},
    {sel: 'figure.graph-card, figure.graph', kind: 'Graph',
     title: el => headText(el) || texText(el.querySelector('figcaption')).slice(0, 80)},
    {sel: 'div.rule-card', kind: 'Rule of thumb'},
    {sel: 'figure.schematic:not(.exercise-body figure)', kind: 'Schematic',
     title: el => texText(el.querySelector('h3')) || clip(texText(el.querySelector('figcaption')), 70)},
    {sel: 'section.method-card', kind: 'Method'},
    {sel: 'section.recipe', kind: 'Solving recipe', title: el => texText(el.querySelector('h3')),
     preview: el => [...el.querySelectorAll('.rs-body > h4')].map((h, i) => (i + 1) + '. ' + h.textContent).join('   ')},
    {sel: 'article.ref-card', kind: 'Command'},
    {sel: 'article.syn-card', kind: 'Syntax'},
    {sel: 'section.lab-step', kind: 'Lab step', title: el => el.dataset.title || headText(el),
     preview: el => texText(el.querySelector('h2'), '.tag, .num')},
    {sel: 'table.cheat tbody tr:not(.grp)', kind: 'Cheat sheet', title: el => texText(el.querySelector('.c-what a')),
     preview: el => [...el.querySelectorAll('.c-syn code')].map(c => c.textContent).join('   ·   ')},
    {sel: 'article.qa', kind: 'Theory question', title: el => texText(el.querySelector('h3'), '.qa-num'),
     preview: el => texText(el.querySelector('.qa-body'))},
    {sel: '.check-block', kind: 'Checklist', title: el => texText(el.querySelector('h3'))},
    {sel: 'div.dbsec', kind: 'Topic table',
     preview: el => [...el.querySelectorAll('tbody tr')].map(r => texText(r.cells[0])).join(' · ')},
    {sel: '#qdetail', kind: 'Exam question', dynamic: true,
     title: el => [tagText(el), texText(el.querySelector('.qhead h2'))].filter(Boolean).join(' · '),
     preview: el => texText(el.querySelector('.model-answer')),
     href: el => { const m = /(\d+)/.exec(tagText(el)); return m ? pageFile + '#q' + m[1] : pageFile; }},
    {sel: '#card.flashcard', kind: 'Flashcard', dynamic: true,
     title: el => texText(el.querySelector('.term')),
     preview: el => texText(el.querySelector('.def'))},
  ];
  const ALL = RULES.map(r => r.sel).join(', ');

  const PREVIEW = ['.exercise-body', '.given p', '.eqs', ':scope > .eq', '.eq', '.syn-list', '.syntax', '.what',
                   'figcaption', '.model-answer p', 'ul', 'ol', 'td:nth-child(2)', 'table', 'p'];
  const previewOf = (el, rule) => clip(rule.preview ? rule.preview(el) : texText(first(el, PREVIEW)), 240);

  /* ---------- one flag button per item ---------- */
  const FLAG_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 14.5V2"/><path d="M3.5 2.5h8.2l-1.9 3 1.9 3H3.5"/></svg>';

  function describe(el, rule, seen) {
    const title = (rule.title ? rule.title(el) : headText(el)) || clip(texText(el), 60) || rule.kind;
    // ids starting with f- are the build's copy of the automatic anchors below: key by title as usual
    let base = el.id && !rule.dynamic && !el.id.startsWith('f-') ? '#' + el.id : rule.kind + '::' + title;
    const n = (seen[base] = (seen[base] || 0) + 1);
    if (n > 1) base += '::' + n;
    const key = course + '/' + page + '::' + base;
    let href;
    if (rule.href) href = rule.href(el);
    else {
      if (!el.id) el.id = 'f-' + hash(key);
      href = pageFile + '#' + el.id;
    }
    return {key, title, href};
  }

  // table rows hold the button in their last cell and the note in their middle cell
  const uiHost = el => el.tagName === 'TR' ? el.cells[el.cells.length - 1] : el;
  const noteHost = el => el.tagName === 'TR' ? (el.cells[1] || el.cells[0]) : el;
  const uiOf = el => uiHost(el).querySelector(':scope > .flag-ui');
  const noteOf = el => noteHost(el).querySelector(':scope > .flag-note');

  function attach(el, rule, info) {
    el.dataset.flagKey = info.key;
    let ui = uiOf(el);
    if (!ui) {
      ui = document.createElement('div');
      ui.className = 'flag-ui';
      ui.innerHTML = `<button type="button" class="flag-btn" aria-pressed="false">${FLAG_SVG}<span class="sr">Flag</span></button>`;
      // keep clicks and keys on the flag away from the item (flashcards flip on click)
      for (const ev of ['click', 'keydown', 'keyup', 'mousedown', 'pointerdown']) ui.addEventListener(ev, e => e.stopPropagation());
      ui.querySelector('.flag-btn').addEventListener('click', () => toggle(el));
      el.classList.add('flaggable');
      if (el.tagName === 'TR') { el.classList.add('flag-row'); uiHost(el).appendChild(ui); } else el.prepend(ui);
    }
    paint(el);
  }

  function paint(el) {
    const f = flags[el.dataset.flagKey];
    const on = !!f;
    el.classList.toggle('flagged', on);
    const ui = uiOf(el);
    const btn = ui && ui.querySelector('.flag-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? 'Flagged: click to remove the flag' : 'Flag this to revise later';
      btn.querySelector('.sr').textContent = on ? 'Remove flag' : 'Flag';
    }
    let note = noteOf(el);
    if (on && !note) {
      note = document.createElement('div');
      note.className = 'flag-note';
      note.innerHTML = '<span class="flag-note-label">Flagged</span><input type="text" placeholder="Add a note: what is tricky here? (optional)" aria-label="Note for this flag">';
      for (const ev of ['click', 'keydown', 'keyup', 'mousedown', 'pointerdown']) note.addEventListener(ev, e => e.stopPropagation());
      const input = note.querySelector('input');
      input.addEventListener('input', () => {
        const k = el.dataset.flagKey;
        if (!flags[k]) return;
        flags[k].note = input.value;
        save(flags);
      });
      noteHost(el).appendChild(note);
    }
    if (note) {
      if (!on) note.remove();
      else {
        const input = note.querySelector('input');
        if (document.activeElement !== input) input.value = f.note || '';
      }
    }
  }

  function toggle(el) {
    flags = load();
    const k = el.dataset.flagKey;
    if (flags[k]) delete flags[k];
    else {
      const rule = RULES.find(r => el.matches(r.sel));
      flags[k] = {
        course, page, href: el.dataset.flagHref, kind: rule.kind,
        title: el.dataset.flagTitle, preview: previewOf(el, rule), note: '', t: Date.now(),
      };
    }
    save(flags);
    paint(el);
    if (flags[k]) { const n = noteOf(el); if (n) n.querySelector('input').focus({preventScroll: true}); }
    refreshDock();
  }

  /* ---------- scan the page (again when page scripts change it) ---------- */
  let items = [];
  function scan() {
    const seen = {};
    items = [];
    for (const el of document.querySelectorAll('.page ' + ALL.split(', ').join(', .page '))) {
      if (el.closest('.flag-ui, .flag-note')) continue;
      const rule = RULES.find(r => el.matches(r.sel));
      const info = describe(el, rule, seen);
      el.dataset.flagHref = info.href;
      el.dataset.flagTitle = info.title;
      if (el.dataset.flagKey !== info.key || !uiOf(el)) attach(el, rule, info);
      items.push(el);
    }
    refreshDock();
  }

  /* ---------- top bar link to the review page ---------- */
  const topbar = document.querySelector('.topbar');
  let topLink = null;
  if (topbar) {
    topLink = document.createElement('a');
    topLink.className = 'flags-link';
    topLink.href = root + 'flagged.html';
    topLink.innerHTML = FLAG_SVG + '<span class="n">0</span><span class="sr"> flagged items</span>';
    topLink.title = 'Everything you flagged';
    if (page === 'flagged') topLink.classList.add('on');
    const menu = topbar.querySelector('.menu-btn');
    topbar.insertBefore(topLink, menu || null);
  }

  /* ---------- dock: flagged on this page, jump between them, show only flagged ---------- */
  let dock = null, onlyFlagged = false, cursor = -1;
  function buildDock() {
    dock = document.createElement('div');
    dock.className = 'flag-dock';
    dock.innerHTML = `
      <span class="fd-count">${FLAG_SVG}<b>0</b> here</span>
      <button type="button" class="fd-prev" title="Previous flagged item" aria-label="Previous flagged item">↑</button>
      <button type="button" class="fd-next" title="Next flagged item" aria-label="Next flagged item">↓</button>
      <button type="button" class="fd-only" aria-pressed="false" title="Hide everything you have not flagged">Only flagged</button>
      <a class="fd-all" href="${root}flagged.html">All flags</a>`;
    body.appendChild(dock);
    const flagged = () => items.filter(el => el.classList.contains('flagged') && el.offsetParent !== null);
    const go = d => {
      const list = flagged();
      if (!list.length) return;
      // start from the item nearest the top of the screen
      if (cursor < 0 || cursor >= list.length) {
        const y = 100;
        cursor = d > 0 ? list.findIndex(el => el.getBoundingClientRect().top > y + 4) : -1;
        if (d < 0) { for (let i = list.length - 1; i >= 0; i--) if (list[i].getBoundingClientRect().top < y - 4) { cursor = i; break; } }
        if (cursor < 0) cursor = d > 0 ? 0 : list.length - 1;
      } else cursor = (cursor + d + list.length) % list.length;
      const el = list[cursor];
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
      el.classList.remove('flag-pulse'); void el.offsetWidth; el.classList.add('flag-pulse');
    };
    dock.querySelector('.fd-prev').addEventListener('click', () => go(-1));
    dock.querySelector('.fd-next').addEventListener('click', () => go(1));
    window.addEventListener('scroll', () => { cursor = -1; }, {passive: true});
    dock.querySelector('.fd-only').addEventListener('click', e => {
      onlyFlagged = !onlyFlagged;
      e.currentTarget.setAttribute('aria-pressed', String(onlyFlagged));
      body.classList.toggle('only-flagged', onlyFlagged);
      refreshDock();
    });
  }
  function refreshDock() {
    const total = Object.keys(flags).length;
    if (topLink) {
      topLink.querySelector('.n').textContent = total;
      topLink.classList.toggle('has', total > 0);
    }
    if (!items.length) { if (dock) dock.hidden = true; return; }
    if (!dock) buildDock();
    dock.hidden = false;
    const here = items.filter(el => el.classList.contains('flagged')).length;
    dock.querySelector('.fd-count b').textContent = here;
    dock.classList.toggle('has', here > 0);
    dock.querySelector('.fd-prev').disabled = here === 0;
    dock.querySelector('.fd-next').disabled = here === 0;
  }

  /* ---------- start ---------- */
  let pending = false;
  const later = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; scan(); });
  };
  function start() {
    scan();
    // content built or replaced by page scripts (workbook, midterm tools, reference)
    new MutationObserver(muts => {
      for (const m of muts) {
        if (m.target.closest && m.target.closest('.flag-ui, .flag-note')) continue;
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && !n.classList.contains('flag-ui') && !n.classList.contains('flag-note')) { later(); return; }
        }
      }
    }).observe(document.querySelector('.page') || body, {childList: true, subtree: true});
    // a flag link from the review page: scroll to the item and pulse it
    const id = decodeURIComponent(location.hash.slice(1));
    if (id.startsWith('f-')) {
      const el = document.getElementById(id);
      if (el) setTimeout(() => {
        el.scrollIntoView({block: 'start'});
        el.classList.add('flag-pulse');
      }, 60);
    }
    // flags changed in another tab
    window.addEventListener('storage', e => {
      if (e.key !== KEY) return;
      flags = load();
      items.forEach(paint);
      refreshDock();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // the review page uses the same storage and text helpers
  window.UniHubFlags = {
    KEY, load, save, clip,
    count: () => Object.keys(load()).length,
    refresh: () => { flags = load(); items.forEach(paint); refreshDock(); },
  };
})();
