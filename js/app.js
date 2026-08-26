/* ============================================================
   CYBER SECURITY & NETWORKING — APP.JS
   ProgressManager + Quiz + Copy buttons + Tabs
   ============================================================ */

const TOTAL_MODULES = 29;

const ProgressManager = {
  KEY: 'cybersec_learn_progress',

  getData() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {};
    } catch (e) {
      return {};
    }
  },

  setData(d) {
    localStorage.setItem(this.KEY, JSON.stringify(d));
  },

  moduleKey(slug) {
    // slug = filename tanpa .html, e.g. "01-pengenalan"
    return slug;
  },

  markModuleComplete(slug) {
    const d = this.getData();
    if (!d[slug]) d[slug] = {};
    d[slug].completed = true;
    this.setData(d);
  },

  saveQuiz(slug, score, passed) {
    const d = this.getData();
    if (!d[slug]) d[slug] = {};
    d[slug].quizScore = score;
    d[slug].quizPassed = passed;
    if (passed) d[slug].completed = true;
    this.setData(d);
  },

  isComplete(slug) {
    const d = this.getData();
    return !!(d[slug] && d[slug].completed);
  },

  getOverallPercent() {
    const d = this.getData();
    let done = 0;
    Object.keys(d).forEach(k => { if (d[k] && d[k].completed) done++; });
    return Math.round((done / TOTAL_MODULES) * 100);
  },

  renderNavbarProgress() {
    const el = document.getElementById('progressChip');
    if (el) {
      el.textContent = '📊 ' + this.getOverallPercent() + '% selesai';
    }
  }
};

/* ---------- Quiz System ---------- */
function initQuiz(quizId, answers) {
  const container = document.getElementById(quizId);
  if (!container) return;

  const btn = container.querySelector('.quiz-btn');
  const result = container.querySelector('.quiz-result');

  btn.addEventListener('click', () => {
    const questions = container.querySelectorAll('.quiz-question');
    let score = 0;

    questions.forEach((q, qi) => {
      const selected = q.querySelector('input[type="radio"]:checked');
      if (selected && selected.value === answers[qi]) score++;
    });

    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    const passed = pct >= 60;

    result.classList.remove('pass', 'fail');
    result.classList.add(passed ? 'pass' : 'fail');
    result.innerHTML = (passed ? '✅ ' : '❌ ') +
      'Skor kamu: <strong>' + score + '/' + total + '</strong> (' + pct + '%). ' +
      (passed ? 'Lulus! Modul ditandai selesai.' : 'Belum lulus (min. 60%). Pelajari lagi lalu coba ulang.');

    const slug = container.getAttribute('data-slug');
    if (slug) ProgressManager.saveQuiz(slug, score, passed);
    if (typeof renderModuleProgress === 'function') renderModuleProgress();
    ProgressManager.renderNavbarProgress();

    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ---------- Code Copy Buttons ---------- */
function initCodeCopy() {
  document.querySelectorAll('.code-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.code-block');
      const pre = block ? block.querySelector('pre') : null;
      if (!pre) return;
      const text = pre.innerText;
      navigator.clipboard.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✅ Tersalin!';
        setTimeout(() => { btn.textContent = orig; }, 1500);
      }).catch(() => {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta);
        ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        const orig = btn.textContent;
        btn.textContent = '✅ Tersalin!';
        setTimeout(() => { btn.textContent = orig; }, 1500);
      });
    });
  });
}

/* ---------- Tabs ---------- */
function initTabs() {
  document.querySelectorAll('.tab-container').forEach(tc => {
    const btns = tc.querySelectorAll('.tab-btn');
    const panes = tc.querySelectorAll('.tab-pane');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        panes.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = tc.querySelector('.tab-pane[data-tab="' + btn.getAttribute('data-tab') + '"]');
        if (target) target.classList.add('active');
      });
    });
  });
}

/* ---------- Fade-in (IntersectionObserver + safety net) ---------- */
function initFadeIn() {
  const els = document.querySelectorAll('.fade-in');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(el => obs.observe(el));

  // Safety net: force visible after 3s if observer fails
  setTimeout(() => {
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => el.classList.add('visible'));
  }, 3000);
}

/* ---------- Mark Complete Button ---------- */
function initCompleteButton(slug) {
  const btn = document.getElementById('completeBtn');
  if (!btn) return;
  if (ProgressManager.isComplete(slug)) {
    btn.textContent = '✅ Modul Selesai';
    btn.classList.add('done');
  }
  btn.addEventListener('click', () => {
    ProgressManager.markModuleComplete(slug);
    btn.textContent = '✅ Modul Selesai';
    btn.classList.add('done');
    ProgressManager.renderNavbarProgress();
  });
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initCodeCopy();
  initTabs();
  initFadeIn();
  ProgressManager.renderNavbarProgress();
});
