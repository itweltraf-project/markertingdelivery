/* =========================================================
   PT SYMPHOS ELECTRIC — Application Router, Shell & Sitemap
   ========================================================= */

(function () {
  const ICONS = {
    monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
  };

  const NAV_PILLARS = [
    {
      title: 'Master Data',
      icon: 'file',
      items: [
        { route: 'master-customer', label: 'Customer', icon: 'user' },
        { route: 'master-sales', label: 'Sales', icon: 'users' },
        { route: 'master-product', label: 'Produk / Barang', icon: 'box' },
        { route: 'master-vendor', label: 'Vendor Ekspedisi', icon: 'truck' }
      ]
    },
    {
      title: 'Pesanan & DO',
      icon: 'file',
      items: [
        { route: 'orders-customer', label: 'Pesanan Customer', icon: 'clipboard' },
        { route: 'orders-do', label: 'Delivery Order (DO)', icon: 'file' },
        { route: 'orders-approval', label: 'Approval DO', icon: 'check', countFn: () => Store.filterOwned(Store.state.deliveryOrders).filter(d => d.approvalStatus === 'Pending Approval').length }
      ]
    },
    {
      title: 'Pengiriman',
      icon: 'truck',
      items: [
        { route: 'shipping-prep', label: 'Persiapan Barang', icon: 'box', countFn: () => Store.filterOwned(Store.state.deliveryOrders).filter(d => d.approvalStatus === 'Approved' && d.warehouseStatus !== 'Siap Kirim').length },
        { route: 'shipping-dispatch', label: 'Ekspedisi', icon: 'truck' },
        { route: 'shipping-tracking', label: 'Tracking Pengiriman', icon: 'pin' },
        { route: 'shipping-pod', label: 'POD (Bukti Terima)', icon: 'image' }
      ]
    },
    {
      title: 'Sales Performance',
      icon: 'chart',
      items: [
        { route: 'perf-target', label: 'Target & Pencapaian', icon: 'target' },
        { route: 'perf-rekap', label: 'Rekap DO', icon: 'list' },
        { route: 'perf-laporan', label: 'Laporan', icon: 'chart' }
      ]
    },
    {
      title: 'Pengaturan',
      icon: 'cog',
      items: [
        { route: 'settings-users', label: 'User & Role', icon: 'user' },
        { route: 'settings-notifications', label: 'Notifikasi', icon: 'bell', countFn: () => Store.state.notifications.filter(n => !n.read).length },
        { route: 'settings-system', label: 'System Setting', icon: 'cog' }
      ]
    }
  ];

  function findMeta(route) {
    if (route === 'dashboard') return { pillar: 'Utama', label: 'Dashboard' };
    for (const p of NAV_PILLARS) {
      const found = p.items.find(i => i.route === route);
      if (found) return { pillar: p.title, label: found.label };
    }
    return { pillar: 'Utama', label: 'Dashboard' };
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    const cur = Store.currentRoute;
    nav.innerHTML = `
      <button class="nav-dashboard-btn ${cur === 'dashboard' ? 'active' : ''}" data-route="dashboard">
        ${ICONS.monitor}
        <span>Dashboard</span>
      </button>
      ${NAV_PILLARS.map(pillar => `
        <div class="nav-group">
          <div class="nav-group-header">
            ${ICONS[pillar.icon]}
            <span>${UI.esc(pillar.title)}</span>
          </div>
          <div class="nav-items">
            ${pillar.items.map(it => {
              const cnt = typeof it.countFn === 'function' ? it.countFn() : 0;
              return `
                <button class="nav-item ${cur === it.route ? 'active' : ''}" data-route="${it.route}">
                  <span class="nav-item-left">
                    ${ICONS[it.icon]}
                    <span>${UI.esc(it.label)}</span>
                  </span>
                  ${cnt > 0 ? `<span class="nav-count">${cnt}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `).join('')}
    `;

    nav.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.route);
        closeMobileSidebar();
      });
    });
  }

  function refreshTopbarUser() {
    const u = Store.currentUser;
    if (!u) return;
    const role = Store.getRole();
    const initials = u.name.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    document.getElementById('user-avatar').textContent = initials || 'U';
    document.getElementById('user-display-name').textContent = u.name;
    document.getElementById('user-role-pill').innerHTML = `<span class="role-dot ${role.dotClass}"></span><span>${UI.esc(role.label)} &bull; ${UI.esc(role.desc)}</span>`;
  }

  window.refreshRoleSwitcher = function () {
    const sel = document.getElementById('quick-role-select');
    if (!sel || !Store.currentUser) return;
    sel.innerHTML = Store.state.users.filter(u => u.active).map(u => {
      const r = Store.state.roles[u.role];
      return `<option value="${UI.esc(u.id)}" ${u.id === Store.currentUser.id ? 'selected' : ''}>Switch: ${UI.esc(r.label)} (${UI.esc(u.name)})</option>`;
    }).join('');
  };

  window.refreshTopbarBadges = function () {
    const unread = Store.state.notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notif-badge');
    if (unread > 0) {
      badge.textContent = unread;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    const ddList = document.getElementById('notif-dd-list');
    if (ddList) {
      ddList.innerHTML = Store.state.notifications.slice(0, 5).map(n => `
        <div class="notif-item ${n.read ? '' : 'unread'}" data-dd-notif="${UI.esc(n.id)}" data-route="${UI.esc(n.route)}">
          <div class="notif-item-title">${UI.esc(n.title)}</div>
          <div class="notif-item-desc">${UI.esc(n.desc)}</div>
          <div class="notif-item-time">${UI.esc(n.time)}</div>
        </div>
      `).join('');

      ddList.querySelectorAll('[data-dd-notif]').forEach(el => {
        el.addEventListener('click', () => {
          const item = Store.state.notifications.find(x => x.id === el.dataset.ddNotif);
          if (item) { item.read = true; Store.commit(); window.refreshTopbarBadges(); }
          document.getElementById('notif-dropdown').classList.add('hidden');
          navigate(el.dataset.route);
        });
      });
    }
    if (Store.currentUser) renderSidebar();
  };

  function navigate(route) {
    if (!window.Pages[route]) route = 'dashboard';
    Store.currentRoute = route;
    const meta = findMeta(route);
    document.getElementById('breadcrumb-pillar').textContent = meta.pillar;
    document.getElementById('page-title').textContent = meta.label;
    renderSidebar();
    const main = document.getElementById('main-content');
    window.Pages[route](main);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.AppRouter = { navigate };

  function openInteractiveSitemap() {
    UI.openModal({
      title: 'Sitemap Aplikasi (Interactive) — PT Symphos Electric',
      size: 'xl',
      bodyHtml: `
        <div class="sitemap-canvas">
          <div class="sitemap-top-row">
            <div>
              <strong style="font-size:15px;color:var(--slate-900);">DO Management &amp; Sales Performance System</strong>
              <div style="font-size:12px;color:var(--slate-500);">Klik modul mana saja di bawah ini untuk langsung membuka halamannya.</div>
            </div>
            <div class="sitemap-legend">
              <span class="legend-item"><span class="role-dot dot-red"></span> Super Admin (Full Access)</span>
              <span class="legend-item"><span class="role-dot dot-amber"></span> Admin / Staff (Akses Terbatas)</span>
              <span class="legend-item"><span class="role-dot dot-blue"></span> Sales (Data Sendiri)</span>
              <span class="legend-item"><span class="role-dot dot-green"></span> Viewer (Hanya Lihat)</span>
            </div>
          </div>

          <div class="sitemap-center-nodes">
            <div class="sitemap-node-login">Login <small style="display:block;font-weight:400;color:var(--slate-500);">(Username &amp; Password)</small></div>
            <div style="color:var(--slate-400);font-weight:700;">&darr;</div>
            <div class="sitemap-node-dash" data-sm-route="dashboard">
              Dashboard
              <small style="display:block;font-weight:400;opacity:0.9;">Ringkasan Data &amp; Notifikasi</small>
            </div>
          </div>

          <div class="sitemap-pillars">
            ${NAV_PILLARS.map(p => `
              <div class="sitemap-pillar-card">
                <div class="sitemap-pillar-head">${UI.esc(p.title)}</div>
                <div class="sitemap-pillar-list">
                  ${p.items.map(it => `
                    <button class="sitemap-sub-btn" data-sm-route="${it.route}">${UI.esc(it.label)}</button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="e2e-banner" style="margin-bottom:0;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:10px;color:var(--red-primary);">Alur Proses Utama (End-to-End)</div>
            <div class="e2e-steps">
              <div class="e2e-step" data-sm-route="orders-customer"><div class="e2e-step-title">1. Input Pesanan Customer</div><div class="e2e-step-actor">(oleh Sales)</div></div>
              <div class="e2e-step" data-sm-route="orders-approval"><div class="e2e-step-title">2. Pembuatan &amp; Approval DO</div><div class="e2e-step-actor">(oleh Admin/Manager)</div></div>
              <div class="e2e-step" data-sm-route="shipping-prep"><div class="e2e-step-title">3. Persiapan Barang</div><div class="e2e-step-actor">(oleh Gudang/Produksi)</div></div>
              <div class="e2e-step" data-sm-route="shipping-dispatch"><div class="e2e-step-title">4. Pengiriman</div><div class="e2e-step-actor">(oleh Ekspedisi)</div></div>
              <div class="e2e-step" data-sm-route="shipping-pod"><div class="e2e-step-title">5. POD &amp; Selesai</div><div class="e2e-step-actor">(oleh Admin/Logistics)</div></div>
              <div class="e2e-step step-final" data-sm-route="perf-laporan"><div class="e2e-step-title">6. Laporan &amp; Monitoring</div><div class="e2e-step-actor">(oleh Admin/Manager)</div></div>
            </div>
          </div>
        </div>
      `,
      onMount(bodyEl) {
        bodyEl.querySelectorAll('[data-sm-route]').forEach(el => {
          el.addEventListener('click', () => {
            UI.closeModal();
            navigate(el.dataset.smRoute);
          });
        });
      }
    });
  }

  function showAppShell() {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    refreshTopbarUser();
    window.refreshRoleSwitcher();
    window.refreshTopbarBadges();
    navigate('dashboard');
  }

  function showLoginView() {
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-view').classList.remove('hidden');
  }

  function closeMobileSidebar() {
    document.getElementById('app-shell').classList.remove('sidebar-open');
    document.getElementById('sidebar-backdrop').classList.add('hidden');
  }

  document.addEventListener('DOMContentLoaded', () => {
    Store.initSession();

    // Login Form
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const passInput = document.getElementById('login-password');

    document.getElementById('toggle-password').addEventListener('click', () => {
      passInput.type = passInput.type === 'password' ? 'text' : 'password';
    });

    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const uname = document.getElementById('login-username').value;
      const pwd = passInput.value;
      const res = Store.login(uname, pwd);
      if (!res.ok) {
        loginError.textContent = res.message;
        loginError.classList.remove('hidden');
        return;
      }
      loginError.classList.add('hidden');
      showAppShell();
      UI.toast(`Selamat datang, ${res.user.name}!`, 'success');
    });

    // Quick Demo Login buttons
    document.querySelectorAll('.demo-role-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const uname = btn.dataset.username;
        const res = Store.login(uname, '123456');
        if (res.ok) {
          showAppShell();
          UI.toast(`Masuk sebagai ${res.user.name} (${Store.getRole().label})`, 'success');
        }
      });
    });

    // Sidebar Toggle
    document.getElementById('sidebar-toggle-btn').addEventListener('click', () => {
      const shell = document.getElementById('app-shell');
      if (window.innerWidth <= 860) {
        shell.classList.toggle('sidebar-open');
        document.getElementById('sidebar-backdrop').classList.toggle('hidden', !shell.classList.contains('sidebar-open'));
      } else {
        shell.classList.toggle('sidebar-collapsed');
      }
    });
    document.getElementById('sidebar-close-btn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    document.querySelector('.sidebar-brand').addEventListener('click', () => navigate('dashboard'));

    // Quick Role Switcher in Topbar
    document.getElementById('quick-role-select').addEventListener('change', e => {
      if (Store.switchUserById(e.target.value)) {
        refreshTopbarUser();
        window.refreshTopbarBadges();
        navigate(Store.currentRoute);
        UI.toast(`Beralih ke ${Store.currentUser.name} (${Store.getRole().label})`, 'info');
      }
    });

    // Interactive Sitemap button
    document.getElementById('open-sitemap-btn').addEventListener('click', openInteractiveSitemap);

    // Notifications Dropdown
    const notifBtn = document.getElementById('notif-bell-btn');
    const notifDd = document.getElementById('notif-dropdown');
    notifBtn.addEventListener('click', e => {
      e.stopPropagation();
      notifDd.classList.toggle('hidden');
    });
    document.getElementById('mark-all-read-btn').addEventListener('click', () => {
      Store.state.notifications.forEach(n => { n.read = true; });
      Store.commit();
      window.refreshTopbarBadges();
    });
    notifDd.querySelector('.notif-dd-footer button').addEventListener('click', () => {
      notifDd.classList.add('hidden');
      navigate('settings-notifications');
    });
    document.addEventListener('click', e => {
      if (!notifDd.contains(e.target) && e.target !== notifBtn) {
        notifDd.classList.add('hidden');
      }
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      Store.logout();
      showLoginView();
      UI.toast('Anda telah keluar dari sistem.', 'info');
    });

    // Modal controls
    document.getElementById('modal-close-btn').addEventListener('click', UI.closeModal);
    document.getElementById('app-modal').addEventListener('click', e => {
      if (e.target.id === 'app-modal') UI.closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') UI.closeModal();
    });

    // Initial Route
    if (Store.currentUser) {
      showAppShell();
    } else {
      showLoginView();
    }
  });
})();
