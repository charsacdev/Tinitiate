/* ═══════════════════════════════════════════════════════════
   TESLA INITIATE — DASHBOARD SHARED SCRIPT
   Handles: sidebar, modals, tabs, inventory filter, deposit
            address display, copy-to-clipboard, toasts
═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ──────────────────────────────────────────
     SIDEBAR TOGGLE
  ────────────────────────────────────────── */
  const sidebar      = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const sidebarToggle  = document.getElementById('sidebarToggle');
  const dashWrap       = document.getElementById('dashWrap');

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add('mobile-open');
    if (sidebarOverlay) sidebarOverlay.classList.add('show');
  }
  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove('mobile-open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('show');
  }
  function isDesktop() { return window.innerWidth > 768; }

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      if (isDesktop()) {
        sidebar.classList.toggle('collapsed');
        if (dashWrap) dashWrap.classList.toggle('sidebar-collapsed');
      } else {
        sidebar.classList.contains('mobile-open') ? closeSidebar() : openSidebar();
      }
    });
  }
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);
  window.addEventListener('resize', () => { if (isDesktop()) closeSidebar(); });

  /* ──────────────────────────────────────────
     GENERIC MODAL SYSTEM
     Open:  data-modal="modalId"
     Close: .modal-close-btn inside .modal-overlay
  ────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    // Open triggers
    const openBtn = e.target.closest('[data-modal]');
    if (openBtn) {
      e.preventDefault();
      const id = openBtn.getAttribute('data-modal');
      openModal(id);
      // For inventory order modal — populate product data
      if (openBtn.dataset.product) populateOrderModal(openBtn);
      return;
    }
    // Close triggers
    const closeBtn = e.target.closest('.modal-close-btn');
    if (closeBtn) {
      const overlay = closeBtn.closest('.modal-overlay');
      if (overlay) closeModalEl(overlay);
      return;
    }
    // Click outside modal content
    if (e.target.classList.contains('modal-overlay')) {
      closeModalEl(e.target);
    }
  });

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }
  function closeModalEl(el) {
    el.classList.remove('open');
  }
  // Expose globally for inline use
  window.openModal  = openModal;
  window.closeModal = (id) => { const el = document.getElementById(id); if (el) closeModalEl(el); };

  /* ──────────────────────────────────────────
     DROPDOWN MENUS
  ────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-dropdown]');
    const allDropdowns = document.querySelectorAll('.dropdown.open');

    if (toggle) {
      const id  = toggle.getAttribute('data-dropdown');
      const ddEl = document.getElementById(id);
      const isOpen = ddEl && ddEl.classList.contains('open');
      // Close all first
      allDropdowns.forEach(d => d.classList.remove('open'));
      // Toggle target
      if (!isOpen && ddEl) ddEl.classList.add('open');
    } else {
      allDropdowns.forEach(d => d.classList.remove('open'));
    }
  });

  /* ──────────────────────────────────────────
     PROFILE TABS
  ────────────────────────────────────────── */
  const profileTabs = document.querySelectorAll('.profile-tab-btn');
  if (profileTabs.length) {
    profileTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-section');
        profileTabs.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.profile-section').forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
        const section = document.getElementById(target);
        if (section) section.classList.add('active');
      });
    });
  }

  /* ──────────────────────────────────────────
     INVENTORY FILTER
  ────────────────────────────────────────── */
  const filterBtns = document.querySelectorAll('.inv-filter-btn');
  const invCards   = document.querySelectorAll('.inv-card');

  /* ──────────────────────────────────────────
     AI TRADING BOTS FILTER
  ────────────────────────────────────────── */
  const botFilterBtns = document.querySelectorAll('.bot-filter-btn');
  const botCards      = document.querySelectorAll('.bot-card');

  if (botFilterBtns.length && botCards.length) {
    botFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        botFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        botCards.forEach(card => {
          const show = filter === 'all' || card.getAttribute('data-category') === filter;
          card.style.display = show ? '' : 'none';
        });
      });
    });
  }

  /* ──────────────────────────────────────────
     BOT ACTIVATE MODAL — POPULATE DATA
  ────────────────────────────────────────── */
  function populateBotModal(btn) {
    const name    = btn.getAttribute('data-bot-name');
    const plan    = btn.getAttribute('data-bot-plan');
    const min     = btn.getAttribute('data-bot-min');
    const nameEl  = document.getElementById('botActivateName');
    const planEl  = document.getElementById('botActivatePlan');
    const minEl   = document.getElementById('botActivateMin');
    if (nameEl) nameEl.value = name  || '';
    if (planEl) planEl.value = plan  || '';
    if (minEl)  minEl.value  = min   || '';
  }

  document.addEventListener('click', (e) => {
    const botBtn = e.target.closest('[data-bot-name]');
    if (botBtn && botBtn.hasAttribute('data-modal')) {
      populateBotModal(botBtn);
    }
  });

  if (filterBtns.length && invCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        invCards.forEach(card => {
          const show = filter === 'all' || card.getAttribute('data-category') === filter;
          card.style.display = show ? '' : 'none';
        });
      });
    });
  }

  /* ──────────────────────────────────────────
     DEPOSIT — ADDRESS DISPLAY
  ────────────────────────────────────────── */
  const DEPOSIT_ADDRESSES = {
    btc:   '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    eth:   '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    usdt:  'TRez8wLmkS1Bv9GNRjGBFbBCdVnAtT47cz',
    bnb:   'bnb1grpf0955h0ykzq3ar5nmum7y6gdfl6lxfn46h2',
    bank:  'Bank: JPMorgan Chase\nAccount Name: Tesla Initiate LLC\nAccount Number: 8876543210\nRouting Number: 021000021\nSwift/BIC: CHASUS33'
  };

  const depositMethodSelect = document.getElementById('depositMethod');
  const addressWrap         = document.getElementById('addressWrap');
  const addressContent      = document.getElementById('addressContent');

  if (depositMethodSelect) {
    depositMethodSelect.addEventListener('change', function () {
      const method = this.value;
      if (method && DEPOSIT_ADDRESSES[method]) {
        addressContent.innerText = DEPOSIT_ADDRESSES[method];
        addressWrap.style.display = 'block';
      } else {
        addressWrap.style.display = 'none';
      }
    });
  }

  /* ──────────────────────────────────────────
     WITHDRAWAL — METHOD INFO
  ────────────────────────────────────────── */
  const withdrawMethodSelect = document.getElementById('withdrawMethod');
  const withdrawInfo         = document.getElementById('withdrawInfo');

  if (withdrawMethodSelect) {
    withdrawMethodSelect.addEventListener('change', function () {
      if (!withdrawInfo) return;
      const method = this.value;
      const msgs = {
        btc:   'Send to your registered BTC wallet address. Typically processed within 30–60 minutes.',
        eth:   'Send to your registered ETH wallet address. Processed within 15–45 minutes.',
        usdt:  'Processed via TRC20 network. Ensure your address supports TRC20.',
        bank:  'Bank transfers are processed within 1–3 business days. Ensure your bank details are updated in your profile.'
      };
      if (method && msgs[method]) {
        withdrawInfo.textContent = msgs[method];
        withdrawInfo.style.display = 'block';
      } else {
        withdrawInfo.style.display = 'none';
      }
    });
  }

  /* ──────────────────────────────────────────
     INVENTORY ORDER MODAL — POPULATE DATA
  ────────────────────────────────────────── */
  function populateOrderModal(btn) {
    const name  = btn.getAttribute('data-product');
    const price = btn.getAttribute('data-price');
    const nameInput  = document.getElementById('orderProductName');
    const priceInput = document.getElementById('orderProductPrice');
    if (nameInput)  nameInput.value  = name  || '';
    if (priceInput) priceInput.value = price || '';
  }

  /* ──────────────────────────────────────────
     COPY TO CLIPBOARD
  ────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    const target  = copyBtn.getAttribute('data-copy');
    const textEl  = document.getElementById(target);
    const text    = textEl ? textEl.innerText : copyBtn.getAttribute('data-copy-text');
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      showToast('Copied to clipboard', 'success');
    }).catch(() => {
      showToast('Failed to copy', 'error');
    });
  });

  /* ──────────────────────────────────────────
     TOAST NOTIFICATIONS
  ────────────────────────────────────────── */
  function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 350);
    }, 3000);
  }
  window.showToast = showToast;

  /* ──────────────────────────────────────────
     FORM SUBMIT — generic loading state
  ────────────────────────────────────────── */
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form.classList.contains('ajax-form')) return;
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    if (!btn) return;
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing…';
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = original;
      showToast('Request submitted successfully!', 'success');
      const overlay = form.closest('.modal-overlay');
      if (overlay) closeModalEl(overlay);
    }, 1800);
  });

  /* ──────────────────────────────────────────
     ACTIVE NAV LINK (highlight current page)
  ────────────────────────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPage || href.includes(currentPage)) {
      link.classList.add('active');
    }
  });

  /* ──────────────────────────────────────────
     LIVE CRYPTO PRICES (CoinGecko)
  ────────────────────────────────────────── */
  async function fetchCryptoPrices() {
    try {
      const res  = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true'
      );
      const data = await res.json();
      const update = (idPrice, idChange, coin) => {
        const el  = document.getElementById(idPrice);
        const elC = document.getElementById(idChange);
        if (!el || !data[coin]) return;
        const price  = data[coin].usd;
        const change = data[coin].usd_24h_change;
        el.textContent  = '$' + price.toLocaleString('en-US', { maximumFractionDigits: 0 });
        if (elC) {
          const sign = change >= 0 ? '+' : '';
          elC.textContent = sign + change.toFixed(2) + '%';
          elC.className   = 'ticker-change ' + (change >= 0 ? 'up' : 'down');
        }
      };
      update('btcPrice', 'btcChange', 'bitcoin');
      update('ethPrice', 'ethChange', 'ethereum');
    } catch (_) { /* silent fail — prices stay as placeholders */ }
  }
  fetchCryptoPrices();
  setInterval(fetchCryptoPrices, 60000);

});
