/* =========================================================
   SciEng · lecture.js
   - adds a header with a Copy button to every example
   - filters the cheat sheet as you type
   ========================================================= */
(function () {
  /* ---------- code block header + copy ---------- */
  for (const wrap of document.querySelectorAll('.code')) {
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = '<span>MATLAB</span><button type="button" class="copy">Copy</button>';
    wrap.prepend(head);
    const btn = head.querySelector('.copy');
    const code = wrap.querySelector('code');
    btn.addEventListener('click', () => {
      const done = () => {
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1400);
      };
      const fallback = () => {
        const r = document.createRange();
        r.selectNodeContents(code);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        btn.textContent = 'Selected, press Ctrl+C';
      };
      try {
        navigator.clipboard.writeText(code.innerText).then(done, fallback);
      } catch (e) {
        fallback();
      }
    });
  }

  /* ---------- cheat-sheet filter ---------- */
  const input = document.getElementById('cheat-search');
  const table = document.getElementById('cheat');
  if (!input || !table) return;
  const rows = [...table.tBodies[0].rows];
  const empty = document.getElementById('cheat-empty');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    let group = null;
    let groupHits = 0;
    const closeGroup = () => {
      if (group) group.hidden = q !== '' && groupHits === 0;
    };
    for (const r of rows) {
      if (r.classList.contains('grp')) {
        closeGroup();
        group = r;
        groupHits = 0;
        continue;
      }
      const hit = q === '' || r.dataset.search.includes(q) || r.textContent.toLowerCase().includes(q);
      r.hidden = !hit;
      if (hit) {
        shown++;
        groupHits++;
      }
    }
    closeGroup();
    empty.hidden = shown > 0;
  });
})();
