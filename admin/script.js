/* ═══════════════════════════════════════════════════════════
   TESLA INITIATE — ADMIN DASHBOARD SCRIPT
   Requires: jQuery 3.7+, Bootstrap 5, DataTables 1.13+
═══════════════════════════════════════════════════════════ */

/* ── SIDEBAR TOGGLE ── */
(function () {
  const sidebar       = document.getElementById('sidebar');
  const overlay       = document.getElementById('sidebarOverlay');
  const toggleBtn     = document.getElementById('sidebarToggle');
  const dashWrap      = document.getElementById('dashWrap');

  function isDesktop() { return window.innerWidth > 768; }
  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('show');
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (isDesktop()) {
        sidebar.classList.toggle('collapsed');
        if (dashWrap) dashWrap.classList.toggle('sidebar-collapsed');
      } else {
        const open = sidebar.classList.contains('mobile-open');
        open ? closeSidebar() : (() => {
          sidebar.classList.add('mobile-open');
          if (overlay) overlay.classList.add('show');
        })();
      }
    });
  }
  if (overlay) overlay.addEventListener('click', closeSidebar);
  window.addEventListener('resize', () => { if (isDesktop()) closeSidebar(); });
}());

/* ── DROPDOWN MENUS ── */
(function () {
  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-dropdown]');
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    if (toggle) {
      const el = document.getElementById(toggle.getAttribute('data-dropdown'));
      if (el) el.classList.add('open');
    }
  });
}());

/* ── SETTINGS TABS ── */
(function () {
  const tabs = document.querySelectorAll('.settings-tab-btn');
  if (!tabs.length) return;
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.settings-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      const sec = document.getElementById(btn.dataset.section);
      if (sec) sec.classList.add('active');
    });
  });
}());

/* ── TOAST NOTIFICATIONS ── */
function showToast(msg, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast-notif ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 350);
  }, 3200);
}
window.showToast = showToast;

/* ── ACTIVE NAV LINK ── */
(function () {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = (link.getAttribute('href') || '').split('/').pop();
    if (href === page) link.classList.add('active');
  });
}());

/* ── LIVE CRYPTO TICKER ── */
async function fetchPrices() {
  try {
    const res  = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true');
    const data = await res.json();
    const upd  = (pid, cid, coin) => {
      const pe = document.getElementById(pid), ce = document.getElementById(cid);
      if (!pe || !data[coin]) return;
      pe.textContent = '$' + data[coin].usd.toLocaleString('en-US', { maximumFractionDigits: 0 });
      if (ce) { const ch = data[coin].usd_24h_change; ce.textContent = (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%'; ce.className = 'ticker-change ' + (ch >= 0 ? 'up' : 'down'); }
    };
    upd('btcPrice', 'btcChange', 'bitcoin');
    upd('ethPrice', 'ethChange', 'ethereum');
  } catch (_) {}
}
fetchPrices();
setInterval(fetchPrices, 60000);

/* ══════════════════════════════════════════
   DATATABLES — Initialized on DOMContentLoaded
══════════════════════════════════════════ */
$(document).ready(function () {

  const dtDefaults = {
    pageLength: 10,
    lengthMenu: [5, 10, 25, 50, 100],
    language: {
      search:         '',
      searchPlaceholder: 'Search…',
      lengthMenu:     'Show _MENU_ entries',
      info:           'Showing _START_–_END_ of _TOTAL_ entries',
      paginate: { previous: '<i class="fa-solid fa-chevron-left"></i>', next: '<i class="fa-solid fa-chevron-right"></i>' }
    },
    dom: '<"dt-top-row"lf>rt<"dt-bottom d-flex justify-content-between align-items-center pt-3 px-3 pb-3"ip>',
    responsive: true
  };

  /* ── USERS TABLE ── */
  if ($('#dtUsers').length) {
    $('#dtUsers').DataTable($.extend(true, {}, dtDefaults, {
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    // Populate view modal
    document.getElementById('viewUserModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('vu-name').textContent    = btn.dataset.name    || '—';
      document.getElementById('vu-email').textContent   = btn.dataset.email   || '—';
      document.getElementById('vu-balance').textContent = btn.dataset.balance || '—';
      document.getElementById('vu-status').textContent  = btn.dataset.status  || '—';
      document.getElementById('vu-kyc').textContent     = btn.dataset.kyc     || '—';
      document.getElementById('vu-vip').textContent     = btn.dataset.vip     || '—';
      document.getElementById('vu-joined').textContent  = btn.dataset.joined  || '—';
    });

    // Populate block modal
    document.getElementById('blockUserModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('bu-name').textContent = btn.dataset.name || '—';
    });

    // Populate delete modal
    document.getElementById('deleteUserModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('du-name').textContent = btn.dataset.name || '—';
    });

    // Populate top-account modal
    document.getElementById('topAccountModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('ta-name').textContent = btn.dataset.name || '—';
    });
  }

  /* ── DEPOSITS TABLE ── */
  if ($('#dtDeposits').length) {
    $('#dtDeposits').DataTable($.extend(true, {}, dtDefaults, {
      order: [[3, 'desc']],
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('reviewDepositModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('rd-id').textContent     = btn.dataset.id     || '—';
      document.getElementById('rd-user').textContent   = btn.dataset.user   || '—';
      document.getElementById('rd-method').textContent = btn.dataset.method || '—';
      document.getElementById('rd-amount').textContent = btn.dataset.amount || '—';
      document.getElementById('rd-date').textContent   = btn.dataset.date   || '—';
    });
  }

  /* ── WITHDRAWALS TABLE ── */
  if ($('#dtWithdrawals').length) {
    $('#dtWithdrawals').DataTable($.extend(true, {}, dtDefaults, {
      order: [[4, 'desc']],
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('reviewWithdrawalModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('rw-id').textContent     = btn.dataset.id     || '—';
      document.getElementById('rw-user').textContent   = btn.dataset.user   || '—';
      document.getElementById('rw-method').textContent = btn.dataset.method || '—';
      document.getElementById('rw-dest').textContent   = btn.dataset.dest   || '—';
      document.getElementById('rw-amount').textContent = btn.dataset.amount || '—';
      document.getElementById('rw-date').textContent   = btn.dataset.date   || '—';
    });
  }

  /* ── INVENTORY TABLE ── */
  if ($('#dtInventory').length) {
    $('#dtInventory').DataTable($.extend(true, {}, dtDefaults, {
      columnDefs: [{ orderable: false, targets: [0, -1] }]
    }));

    document.getElementById('editInventoryModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn || !btn.dataset.id) return;
      document.getElementById('ei-name').value     = btn.dataset.name     || '';
      document.getElementById('ei-category').value = btn.dataset.category || '';
      document.getElementById('ei-price').value    = btn.dataset.price    || '';
      document.getElementById('ei-stock').value    = btn.dataset.stock    || '';
      document.getElementById('ei-desc').value     = btn.dataset.desc     || '';
      document.getElementById('ei-specs').value    = btn.dataset.specs    || '';
    });
  }

  /* ── PLANS TABLE ── */
  if ($('#dtPlans').length) {
    $('#dtPlans').DataTable($.extend(true, {}, dtDefaults, {
      pageLength: 25,
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('editPlanModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn || !btn.dataset.id) return;
      document.getElementById('ep-name').value     = btn.dataset.name     || '';
      document.getElementById('ep-min').value      = btn.dataset.min      || '';
      document.getElementById('ep-max').value      = btn.dataset.max      || '';
      document.getElementById('ep-roi').value      = btn.dataset.roi      || '';
      document.getElementById('ep-duration').value = btn.dataset.duration || '';
      document.getElementById('ep-status').value   = btn.dataset.status   || '';
      document.getElementById('ep-desc').value     = btn.dataset.desc     || '';
    });
  }

  /* ── AI BOTS TABLE ── */
  if ($('#dtBots').length) {
    $('#dtBots').DataTable($.extend(true, {}, dtDefaults, {
      pageLength: 25,
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('editBotModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn || !btn.dataset.id) return;
      document.getElementById('eb-name').value     = btn.dataset.name     || '';
      document.getElementById('eb-market').value   = btn.dataset.market   || '';
      document.getElementById('eb-category').value = btn.dataset.category || '';
      document.getElementById('eb-roi').value      = btn.dataset.roi      || '';
      document.getElementById('eb-winrate').value  = btn.dataset.winrate  || '';
      document.getElementById('eb-drawdown').value = btn.dataset.drawdown || '';
      document.getElementById('eb-risk').value     = btn.dataset.risk     || '';
      document.getElementById('eb-min').value      = btn.dataset.min      || '';
      document.getElementById('eb-status').value   = btn.dataset.status   || '';
    });
  }

  /* ── MEMBERSHIP TABLE ── */
  if ($('#dtMembership').length) {
    $('#dtMembership').DataTable($.extend(true, {}, dtDefaults, {
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('reviewMemberModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('rm-name').textContent    = btn.dataset.name    || '—';
      document.getElementById('rm-email').textContent   = btn.dataset.email   || '—';
      document.getElementById('rm-current').textContent = btn.dataset.current || '—';
      document.getElementById('rm-applied').textContent = btn.dataset.applied || '—';
      document.getElementById('rm-date').textContent    = btn.dataset.date    || '—';
    });
  }

  /* ── KYC TABLE ── */
  if ($('#dtKyc').length) {
    $('#dtKyc').DataTable($.extend(true, {}, dtDefaults, {
      columnDefs: [{ orderable: false, targets: -1 }]
    }));

    document.getElementById('reviewKycModal')?.addEventListener('show.bs.modal', function (e) {
      const btn = e.relatedTarget;
      if (!btn) return;
      document.getElementById('rk-name').textContent    = btn.dataset.name    || '—';
      document.getElementById('rk-email').textContent   = btn.dataset.email   || '—';
      document.getElementById('rk-doctype').textContent = btn.dataset.doctype || '—';
      document.getElementById('rk-date').textContent    = btn.dataset.date    || '—';
    });
  }

  /* ── MESSAGES SENT TABLE ── */
  if ($('#dtMessages').length) {
    $('#dtMessages').DataTable($.extend(true, {}, dtDefaults, {}));
  }

  /* ── GENERIC FORM SUBMIT (simulate AJAX) ── */
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form.classList.contains('adm-form')) return;
    e.preventDefault();
    const submitBtn = form.querySelector('[type="submit"]');
    if (!submitBtn) return;
    const orig = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing…';
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = orig;
      showToast('Action completed successfully!', 'success');
      // Close modal if inside one
      const modalEl = form.closest('.modal');
      if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
    }, 1600);
  });

  /* ── IMAGE UPLOAD PREVIEW ── */
  document.querySelectorAll('.upload-zone input[type="file"]').forEach(input => {
    input.addEventListener('change', function () {
      const zone    = this.closest('.upload-zone');
      const preview = zone?.querySelector('.img-preview');
      const file    = this.files[0];
      if (!file || !preview) return;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = ev => { preview.src = ev.target.result; preview.style.display = 'block'; zone.classList.add('has-file'); };
        reader.readAsDataURL(file);
      } else {
        zone.classList.add('has-file');
        showToast('File selected: ' + file.name, 'info');
      }
    });
  });

  /* ── DELETE CONFIRM (inline action) ── */
  window.confirmDelete = function (label) {
    return confirm('Delete ' + label + '? This cannot be undone.');
  };

  /* ── APPROVE / DECLINE shortcuts ── */
  window.quickApprove = function (type, id) {
    showToast(type + ' #' + id + ' approved successfully.', 'success');
  };
  window.quickDecline = function (type, id) {
    showToast(type + ' #' + id + ' declined.', 'error');
  };

  /* ── PASSWORD EYE TOGGLE ── */
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', function () {
      const input = this.closest('.input-group')?.querySelector('.pw-field');
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      const icon = this.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-eye', !isHidden);
        icon.classList.toggle('fa-eye-slash', isHidden);
      }
    });
  });

  /* ── PAYMENT METHODS (Settings) ── */
  const addPaymentForm = document.getElementById('addPaymentForm');
  if (addPaymentForm) {
    // Init DataTable for payments
    if ($('#dtPayments').length) {
      $('#dtPayments').DataTable({
        pageLength: 10,
        lengthMenu: [5, 10, 25],
        language: { search: '', searchPlaceholder: 'Search…' },
        columnDefs: [{ orderable: false, targets: 3 }]
      });
    }

    addPaymentForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const asset   = document.getElementById('pmAssetName').value.trim();
      const network = document.getElementById('pmNetwork').value;
      const address = document.getElementById('pmAddress').value.trim();
      if (!asset || !network || !address) return;

      // Destroy, add row, re-init
      const dt = $('#dtPayments').DataTable();
      dt.row.add([
        '<strong>' + asset + '</strong>',
        '<span class="badge-muted">' + network + '</span>',
        '<span class="tx-id" style="font-size:0.75rem;">' + address + '</span>',
        '<div class="act-btns"><button class="act-btn edit" title="Edit" onclick="editPayment(this)"><i class="fa-solid fa-pen"></i></button><button class="act-btn del" title="Delete" onclick="deletePayment(this)"><i class="fa-solid fa-trash"></i></button></div>'
      ]).draw();

      showToast('Payment method "' + asset + '" added.', 'success');
      addPaymentForm.reset();
    });
  }

  window.deletePayment = function (btn) {
    if (!confirm('Remove this payment method?')) return;
    const dt = $('#dtPayments').DataTable();
    dt.row($(btn).closest('tr')).remove().draw();
    showToast('Payment method removed.', 'info');
  };

  window.editPayment = function (btn) {
    const row  = $(btn).closest('tr');
    const cells = row.find('td');
    const asset   = $(cells[0]).text().trim();
    const network = $(cells[1]).text().trim();
    const address = $(cells[2]).text().trim();
    const nameEl    = document.getElementById('pmAssetName');
    const networkEl = document.getElementById('pmNetwork');
    const addrEl    = document.getElementById('pmAddress');
    if (nameEl)    nameEl.value    = asset;
    if (networkEl) networkEl.value = network;
    if (addrEl)    addrEl.value    = address;
    // Remove the row so saving re-adds it
    const dt = $('#dtPayments').DataTable();
    dt.row(row).remove().draw();
    nameEl?.focus();
    showToast('Edit the fields and click "Add Method" to save.', 'info');
  };

});
