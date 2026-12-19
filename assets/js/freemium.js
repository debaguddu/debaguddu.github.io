/* ══════════════════════════════════════════════════════════════════
   Shared Freemium Config, Upgrade Modal & Copy-Code Helper
   Flip accessMode: 'preview' -> 'locked' to gate Pro pages.
   ══════════════════════════════════════════════════════════════════ */

const HUB_FREEMIUM = {
  'masterclass': {
    title: 'Databricks Interview Masterclass',
    tier: 'free',
    accessMode: 'open',
    description: '18+ deep-dive Databricks & Spark interview guides.'
  },
  'question-bank': {
    title: 'Data Engineering Question Bank',
    tier: 'premium',
    accessMode: 'preview',
    description: 'Full access to 103+ jargon-free Q&A across Azure, AWS, GCP, Databricks, SQL, PySpark, Python, and 15 sample architecture blueprints.'
  },
  'ccaf-exam': {
    title: 'CCA-F Practice Exam Simulator',
    tier: 'premium',
    accessMode: 'preview',
    description: 'Timed certification exam simulator and study bank for Anthropic Claude Certified Architect – Foundations.'
  },
  'resume-builder': {
    title: 'Interactive Resume Builder',
    tier: 'premium',
    accessMode: 'preview',
    description: 'Executive two-column A4 resume builder with live preview and instant ATS-friendly PDF export.'
  }
};

function getFreemiumConfig(pageId) {
  return HUB_FREEMIUM[pageId] || { title: 'Pro Resource', tier: 'premium', accessMode: 'preview', description: '' };
}

function ensureUpgradeModal() {
  if (document.getElementById('upgrade-modal')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div id="upgrade-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="upgrade-modal-title" hidden>
      <div class="modal-panel">
        <div class="modal-header">
          <span class="tier-pill is-pro">PRO</span>
          <button type="button" id="upgrade-modal-close" class="modal-close-btn" aria-label="Close modal">
            <i class="fas fa-times" aria-hidden="true"></i>
          </button>
        </div>
        <h3 id="upgrade-modal-title">Pro Member Access Required</h3>
        <p id="upgrade-modal-desc">This resource is exclusive to Pro members.</p>
        <div class="modal-actions">
          <a id="upgrade-modal-cta" href="mailto:debaranjanb1991@gmail.com?subject=Pro%20Access%20Inquiry" class="modal-btn-primary">
            Request Pro Access
          </a>
          <button type="button" id="upgrade-modal-cancel" class="modal-btn-secondary">Maybe Later</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap.firstElementChild);

  const modal = document.getElementById('upgrade-modal');
  document.getElementById('upgrade-modal-close')?.addEventListener('click', closeUpgradeModal);
  document.getElementById('upgrade-modal-cancel')?.addEventListener('click', closeUpgradeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeUpgradeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeUpgradeModal();
  });
}

let _lastModalTrigger = null;

function openUpgradeModal(pageId, triggerEl) {
  ensureUpgradeModal();
  const cfg = getFreemiumConfig(pageId);
  _lastModalTrigger = triggerEl || document.activeElement;
  const modal = document.getElementById('upgrade-modal');
  document.getElementById('upgrade-modal-title').textContent = `Unlock ${cfg.title}`;
  document.getElementById('upgrade-modal-desc').textContent = cfg.description || 'This resource is exclusive to Pro members.';
  document.getElementById('upgrade-modal-cta').href = `mailto:debaranjanb1991@gmail.com?subject=${encodeURIComponent('Pro Access Request: ' + cfg.title)}`;
  modal.hidden = false;
  document.getElementById('upgrade-modal-close')?.focus();
}

function closeUpgradeModal() {
  const modal = document.getElementById('upgrade-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (_lastModalTrigger && typeof _lastModalTrigger.focus === 'function') {
    _lastModalTrigger.focus();
  }
}

function initPageTierBadge(pageId) {
  const cfg = getFreemiumConfig(pageId);
  document.querySelectorAll('[data-page-tier]').forEach(el => {
    if (cfg.tier === 'free') {
      el.textContent = 'FREE';
      el.className = 'tier-pill is-free';
    } else if (cfg.accessMode === 'locked') {
      el.textContent = 'PRO · LOCKED';
      el.className = 'tier-pill is-pro';
    } else {
      el.textContent = 'PRO · FREE PREVIEW';
      el.className = 'tier-pill is-pro';
    }
  });
}

function attachCopyButtons(root = document) {
  root.querySelectorAll('pre').forEach(pre => {
    if (pre.parentElement && pre.parentElement.classList.contains('code-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code-btn';
    btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copy';
    btn.addEventListener('click', async () => {
      const codeEl = pre.querySelector('code');
      const text = (codeEl ? codeEl.innerText : pre.innerText).trim();
      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('is-copied');
        btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied';
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copy';
        }, 1800);
      } catch (_) {}
    });
    wrap.appendChild(btn);
  });
}
