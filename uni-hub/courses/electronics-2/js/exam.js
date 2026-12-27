/* =========================================================
   Electronics 2 · exam.js
   - checklist with saved ticks and progress bars (exam-prep)
   - lecture filter chips and "show all answers" (exam-questions)
   - the self-test quiz (exam-quiz, data in quiz-data.js)
   ========================================================= */
(function () {
  const typeset = el => {
    if (window.UniHubMath) window.UniHubMath.typeset(el);
  };
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    }
  };

  /* ---------- checklist ---------- */
  const CHECK_KEY = 'unihub-e2-exam-checklist';
  const boxes = [...document.querySelectorAll('.checklist input[type="checkbox"]')];
  if (boxes.length) {
    let ticks = store.get(CHECK_KEY, {});
    const refresh = () => {
      let done = 0;
      for (const block of document.querySelectorAll('.check-block')) {
        const l = block.dataset.l;
        const own = [...block.querySelectorAll('input')];
        const n = own.filter(b => b.checked).length;
        done += n;
        block.querySelector(`[data-count="${l}"]`).textContent = `${n} / ${own.length}`;
        block.querySelector(`[data-bar="${l}"]`).style.width = (100 * n) / own.length + '%';
        block.classList.toggle('complete', n === own.length);
      }
      document.getElementById('check-total').textContent = `${done} / ${boxes.length}`;
    };
    for (const b of boxes) {
      b.checked = !!ticks[b.dataset.key];
      b.addEventListener('change', () => {
        if (b.checked) ticks[b.dataset.key] = 1;
        else delete ticks[b.dataset.key];
        store.set(CHECK_KEY, ticks);
        refresh();
      });
    }
    document.getElementById('check-reset').addEventListener('click', () => {
      ticks = {};
      store.set(CHECK_KEY, ticks);
      boxes.forEach(b => {
        b.checked = false;
      });
      refresh();
    });
    refresh();
  }

  /* ---------- lecture filter chips (questions and quiz) ---------- */
  let lectureFilter = '';
  const chips = document.querySelector('.qa-tools .chips');
  const onFilter = [];
  if (chips) {
    chips.addEventListener('click', e => {
      const c = e.target.closest('.chip');
      if (!c) return;
      chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c));
      lectureFilter = c.dataset.l;
      onFilter.forEach(f => f());
    });
  }

  /* ---------- theory questions ---------- */
  const groups = [...document.querySelectorAll('.qa-group')];
  if (groups.length) {
    onFilter.push(() =>
      groups.forEach(g => {
        g.hidden = !!lectureFilter && g.dataset.l !== lectureFilter;
      })
    );
    const reveal = document.getElementById('qa-reveal');
    reveal.addEventListener('click', () => {
      const open = reveal.getAttribute('aria-pressed') !== 'true';
      reveal.setAttribute('aria-pressed', String(open));
      reveal.textContent = open ? 'Hide all answers' : 'Show all answers';
      document.querySelectorAll('details.qa-answer').forEach(d => {
        d.open = open;
      });
    });
  }

  /* ---------- quiz ---------- */
  const box = document.getElementById('quiz');
  if (!box || !window.E2_QUIZ) return;
  const DATA = window.E2_QUIZ;
  const BEST_KEY = 'unihub-e2-quiz-best';
  let order = [],
    pos = 0,
    score = 0,
    wrong = [],
    answered = false,
    retrying = false;

  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pool = () =>
    DATA.questions.map((q, i) => i).filter(i => !lectureFilter || DATA.questions[i].l === lectureFilter);

  function start(indices, isRetry) {
    order = shuffle(indices.slice());
    pos = 0;
    score = 0;
    wrong = [];
    retrying = !!isRetry;
    show();
  }

  function show() {
    if (pos >= order.length) return finish();
    answered = false;
    const q = DATA.questions[order[pos]];
    const opts = shuffle(q.o.map((text, i) => ({ text, i })));
    box.innerHTML = `
      <div class="quiz-top"><span>${retrying ? 'Retry · ' : ''}Question ${pos + 1} of ${order.length}</span><span class="quiz-lecture">${DATA.lectures[q.l]}</span><span>Score ${score}</span></div>
      <div class="quiz-bar"><span style="width:${(100 * pos) / order.length}%"></span></div>
      <h3 class="quiz-q">${q.q}</h3>
      <div class="quiz-options">${opts.map(o => `<button type="button" class="quiz-opt" data-i="${o.i}">${o.text}</button>`).join('')}</div>
      <div class="quiz-feedback" hidden></div>
      <div class="quiz-nav"><button type="button" class="quiz-next" hidden>${pos + 1 === order.length ? 'See result' : 'Next question'} →</button></div>`;
    typeset(box);
    box.querySelectorAll('.quiz-opt').forEach(b => b.addEventListener('click', () => answer(b, q)));
    box.querySelector('.quiz-next').addEventListener('click', () => {
      pos++;
      show();
    });
  }

  function answer(btn, q) {
    if (answered) return;
    answered = true;
    const ok = +btn.dataset.i === q.a;
    if (ok) score++;
    else wrong.push(order[pos]);
    box.querySelectorAll('.quiz-opt').forEach(b => {
      b.disabled = true;
      if (+b.dataset.i === q.a) b.classList.add('right');
      else if (b === btn) b.classList.add('wrong');
    });
    const fb = box.querySelector('.quiz-feedback');
    fb.hidden = false;
    fb.className = 'quiz-feedback ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = `<b>${ok ? 'Correct' : 'Not quite'}</b>${q.why}`;
    typeset(fb);
    box.querySelector('.quiz-top span:last-child').textContent = `Score ${score}`;
    const next = box.querySelector('.quiz-next');
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  function finish() {
    const pct = Math.round((100 * score) / order.length);
    const best = store.get(BEST_KEY, {});
    const key = lectureFilter || 'all';
    if (!retrying && (best[key] == null || pct > best[key])) {
      best[key] = pct;
      store.set(BEST_KEY, best);
    }
    const verdict =
      pct >= 90
        ? 'Exam-ready on this set.'
        : pct >= 70
          ? 'Solid: go over the ones you missed.'
          : 'Worth another pass through the theory pages.';
    box.innerHTML = `
      <div class="quiz-result">
        <div class="quiz-score"><b>${score}</b><span>/ ${order.length}</span></div>
        <p>${pct} % · ${verdict}${best[key] != null ? ` Best on this set: ${best[key]} %.` : ''}</p>
        ${wrong.length ? `<h3>Missed</h3><ul class="quiz-missed">${wrong.map(i => `<li>${DATA.questions[i].q}<span>${DATA.questions[i].o[DATA.questions[i].a]}</span></li>`).join('')}</ul>` : ''}
        <div class="quiz-nav">
          ${wrong.length ? '<button type="button" class="quiz-next" id="quiz-retry">Retry the ones I missed</button>' : ''}
          <button type="button" class="quiz-ghost" id="quiz-again">Start again</button>
        </div>
      </div>`;
    typeset(box);
    const retry = document.getElementById('quiz-retry');
    if (retry) retry.addEventListener('click', () => start(wrong, true));
    document.getElementById('quiz-again').addEventListener('click', () => start(pool()));
  }

  onFilter.push(() => start(pool()));
  start(pool());
})();
