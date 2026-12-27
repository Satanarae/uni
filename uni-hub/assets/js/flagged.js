/* =========================================================
   Uni Hub · flagged.js
   The review page: every flagged item from every course,
   grouped by course and page, with its note. Filter, edit
   notes, remove flags, and move flags to another browser
   with Export / Import.
   ========================================================= */
function initFlaggedPage() {
  const F = window.UniHubFlags;
  const hub = window.UNI_HUB;
  const list = document.getElementById('flag-list');
  const search = document.getElementById('flag-search');
  const chips = document.getElementById('flag-chips');
  const FLAG_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 14.5V2"/><path d="M3.5 2.5h8.2l-1.9 3 1.9 3H3.5"/></svg>';
  let courseFilter = '';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const courseOf = id => hub.courses.find(c => c.id === id);
  const pageTitle = (c, pid) => {
    if (!c) return pid;
    for (const g of c.groups) for (const p of g.pages) if (p.id === pid) return p.title;
    return pid;
  };
  const itemUrl = f => {
    const c = courseOf(f.course);
    return (c ? c.path : '') + f.href;
  };
  const when = t => t ? new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'short'}) : '';

  function render() {
    const flags = F.load();
    const q = search.value.trim().toLowerCase();
    const entries = Object.entries(flags);

    // course chips with counts
    const per = {};
    for (const [, f] of entries) per[f.course] = (per[f.course] || 0) + 1;
    chips.innerHTML = `<button type="button" class="chip${courseFilter ? '' : ' on'}" data-c="">All <span>${entries.length}</span></button>` +
      hub.courses.filter(c => per[c.id]).map(c =>
        `<button type="button" class="chip${courseFilter === c.id ? ' on' : ''}" data-c="${c.id}">${esc(c.short)} <span>${per[c.id]}</span></button>`).join('');

    if (!entries.length) {
      list.innerHTML = `<div class="flag-empty">Nothing flagged yet. On any course page, hover over an exercise, formula, table, command or question and click the ${FLAG_SVG} in its corner. Flagged items show up here.</div>`;
      return;
    }

    const shown = entries.filter(([, f]) =>
      (!courseFilter || f.course === courseFilter) &&
      (!q || [f.title, f.preview, f.note, f.kind].join(' ').toLowerCase().includes(q)));
    if (!shown.length) {
      list.innerHTML = '<div class="flag-empty">No flags match the filter.</div>';
      return;
    }

    // course order as in the top bar; pages in sidebar order
    const order = {};
    hub.courses.forEach((c, ci) => {
      let pi = 0;
      for (const g of c.groups) for (const p of g.pages) order[c.id + '/' + p.id] = ci * 1000 + pi++;
    });
    shown.sort((a, b) => ((order[a[1].course + '/' + a[1].page] ?? 9e9) - (order[b[1].course + '/' + b[1].page] ?? 9e9)) || (a[1].t - b[1].t));

    let html = '', lastCourse = null, lastPage = null;
    for (const [key, f] of shown) {
      if (f.course !== lastCourse) {
        if (lastCourse !== null) html += '</div></div></section>';
        const c = courseOf(f.course);
        const n = shown.filter(([, x]) => x.course === f.course).length;
        html += `<section class="flag-course"><h2>${esc(c ? c.title : 'Other')} <span class="count">${n} flagged</span></h2>`;
        lastCourse = f.course; lastPage = null;
      }
      if (f.page !== lastPage) {
        if (lastPage !== null) html += '</div></div>';
        const c = courseOf(f.course);
        const pageHref = (c ? c.path : '') + (f.page === 'index' ? 'index.html' : f.page + '.html');
        html += `<div class="flag-pagegrp"><h3><a href="${esc(pageHref)}">${esc(pageTitle(c, f.page))}</a></h3><div class="flag-list">`;
        lastPage = f.page;
      }
      html += `<article class="flag-item" data-key="${esc(key)}">
        <div>
          <span class="fi-kind">${esc(f.kind)}</span>
          <a class="fi-title" href="${esc(itemUrl(f))}">${esc(f.title)}</a>
          ${f.preview ? `<p class="fi-preview">${esc(f.preview)}</p>` : ''}
          <label class="fi-note"><span class="sr">Note</span><input type="text" value="${esc(f.note)}" placeholder="Add a note…"></label>
        </div>
        <div class="fi-side">
          <a href="${esc(itemUrl(f))}">Open →</a>
          <button type="button" class="fi-remove">Remove flag</button>
          <span class="fi-date">${esc(when(f.t))}</span>
        </div>
      </article>`;
    }
    html += '</div></div></section>';
    list.innerHTML = html;
    if (window.UniHubMath) window.UniHubMath.typeset(list);
  }

  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    courseFilter = b.dataset.c;
    render();
  });
  search.addEventListener('input', render);

  list.addEventListener('input', e => {
    const input = e.target.closest('.fi-note input');
    if (!input) return;
    const key = input.closest('.flag-item').dataset.key;
    const flags = F.load();
    if (flags[key]) { flags[key].note = input.value; F.save(flags); }
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('.fi-remove');
    if (!b) return;
    const key = b.closest('.flag-item').dataset.key;
    const flags = F.load();
    delete flags[key];
    F.save(flags);
    F.refresh();
    render();
  });

  /* ---------- export / import / clear ---------- */
  document.getElementById('flag-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(F.load(), null, 2)], {type: 'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'uni-hub-flags.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  const file = document.getElementById('flag-file');
  document.getElementById('flag-import').addEventListener('click', () => file.click());
  const status = document.getElementById('flag-status');
  file.addEventListener('change', () => {
    const f = file.files[0];
    if (!f) return;
    f.text().then(txt => {
      const incoming = JSON.parse(txt);
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) throw new Error('not a flag file');
      const flags = F.load();
      let added = 0;
      for (const [k, v] of Object.entries(incoming)) {
        if (!v || typeof v !== 'object' || !v.course || !v.href) continue;
        if (!flags[k]) added++;
        flags[k] = Object.assign({}, flags[k] || {}, v);
      }
      F.save(flags);
      F.refresh();
      status.textContent = `Imported: ${added} new flag${added === 1 ? '' : 's'}.`;
      render();
    }).catch(() => { status.textContent = 'That file is not a Uni Hub flag export.'; })
      .finally(() => { file.value = ''; });
  });
  const clear = document.getElementById('flag-clear');
  let armed = null;
  clear.addEventListener('click', () => {
    if (!clear.classList.contains('armed')) {
      clear.classList.add('armed');
      clear.textContent = 'Click again to remove all';
      armed = setTimeout(() => { clear.classList.remove('armed'); clear.textContent = 'Remove all'; }, 4000);
      return;
    }
    clearTimeout(armed);
    F.save({});
    F.refresh();
    clear.classList.remove('armed');
    clear.textContent = 'Remove all';
    status.textContent = 'All flags removed.';
    render();
  });

  window.addEventListener('storage', e => { if (e.key === F.KEY) render(); });
  render();
}
// flags.js (loaded after this file) provides window.UniHubFlags
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFlaggedPage);
else initFlaggedPage();
