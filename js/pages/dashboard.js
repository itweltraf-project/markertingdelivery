/* =========================================================
   PT SYMPHOS ELECTRIC — Dashboard (Ringkasan Data & Notifikasi)
   ========================================================= */

window.Pages.dashboard = function renderDashboard(container) {
  const orders = Store.filterOwned(Store.state.orders);
  const dos = Store.filterOwned(Store.state.deliveryOrders);
  const role = Store.getRole();

  const pendingOrders = orders.filter(o => o.status === 'Confirmed' || o.status === 'Draft').length;
  const pendingApproval = dos.filter(d => d.approvalStatus === 'Pending Approval').length;
  const warehousePending = dos.filter(d => d.approvalStatus === 'Approved' && d.warehouseStatus !== 'Siap Kirim').length;
  const inTransit = dos.filter(d => d.shippingStatus === 'Dikirim' || d.shippingStatus === 'Dalam Perjalanan' || d.shippingStatus === 'Tiba di Tujuan').length;
  const completedDos = dos.filter(d => d.shippingStatus === 'Selesai');
  const approvedDosCount = dos.filter(d => d.approvalStatus === 'Approved').length;

  // Sales team target calculation (berdasarkan jumlah DO)
  const salesList = Store.isOwnDataOnly()
    ? Store.state.salesTeam.filter(s => s.id === Store.currentUser.salesId)
    : Store.state.salesTeam;

  const totalTarget = salesList.reduce((sum, s) => sum + (Number(s.monthlyTarget) || 0), 0);
  const targetPct = totalTarget > 0 ? Math.min(100, Math.round((approvedDosCount / totalTarget) * 100)) : 0;

  const unreadNotifs = Store.state.notifications.slice(0, 5);

  const roleAlert = Store.isOwnDataOnly()
    ? `<div class="badge badge-blue" style="padding:6px 12px;">Mode Sales: Menampilkan Data Sendiri (${UI.esc(Store.currentUser.name)})</div>`
    : Store.can('readOnly')
      ? `<div class="badge badge-green" style="padding:6px 12px;">Mode Viewer: Hanya Lihat (Read-Only)</div>`
      : '';

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-info">
        <h2>Dashboard — Ringkasan Data &amp; Notifikasi</h2>
        <p>Selamat datang, <strong>${UI.esc(Store.currentUser.name)}</strong> (${UI.esc(role.label)} &bull; ${UI.esc(role.desc)})</p>
      </div>
      <div class="page-actions">
        ${roleAlert}
        ${Store.can('orderCreate') ? `<button class="btn btn-primary" id="dash-new-order">+ Input Pesanan Baru</button>` : ''}
      </div>
    </div>

    <!-- KPI Grid -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Total Pesanan Customer</div>
        <div class="kpi-value">${orders.length}</div>
        <div class="kpi-sub">${pendingOrders} pesanan siap dibuatkan DO</div>
      </div>
      <div class="kpi-card kpi-amber">
        <div class="kpi-label">Menunggu Approval DO</div>
        <div class="kpi-value">${pendingApproval}</div>
        <div class="kpi-sub">Dari total ${dos.length} Delivery Order</div>
      </div>
      <div class="kpi-card kpi-blue">
        <div class="kpi-label">Pengiriman Berjalan</div>
        <div class="kpi-value">${inTransit}</div>
        <div class="kpi-sub">${warehousePending} dalam persiapan gudang</div>
      </div>
      <div class="kpi-card kpi-green">
        <div class="kpi-label">DO Selesai (POD)</div>
        <div class="kpi-value">${completedDos.length} / ${dos.length}</div>
        <div class="kpi-sub">${approvedDosCount} DO disetujui (${targetPct}% dari target ${totalTarget} DO)</div>
      </div>
    </div>

    <!-- Alur Proses Utama (End-to-End) -->
    <section class="e2e-banner">
      <div class="e2e-header">
        <div class="e2e-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="#C8102E" stroke-width="2.2" width="22" height="22">
            <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
          </svg>
          <div>
            <h3>Alur Proses Utama (End-to-End)</h3>
            <span>Klik tahapan di bawah untuk langsung menuju modul terkait</span>
          </div>
        </div>
        <span class="badge badge-red">Terintegrasi 6 Tahap</span>
      </div>

      <div class="e2e-steps">
        <div class="e2e-step" data-route="orders-customer">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 1</span>
            <span class="e2e-step-count">${orders.length}</span>
          </div>
          <div class="e2e-step-title">1. Input Pesanan Customer</div>
          <div class="e2e-step-actor">(oleh Sales)</div>
        </div>

        <div class="e2e-step" data-route="orders-approval">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 2</span>
            <span class="e2e-step-count">${pendingApproval}</span>
          </div>
          <div class="e2e-step-title">2. Pembuatan &amp; Approval DO</div>
          <div class="e2e-step-actor">(oleh Admin/Manager)</div>
        </div>

        <div class="e2e-step" data-route="shipping-prep">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 3</span>
            <span class="e2e-step-count">${warehousePending}</span>
          </div>
          <div class="e2e-step-title">3. Persiapan Barang</div>
          <div class="e2e-step-actor">(oleh Gudang/Produksi)</div>
        </div>

        <div class="e2e-step" data-route="shipping-dispatch">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 4</span>
            <span class="e2e-step-count">${inTransit}</span>
          </div>
          <div class="e2e-step-title">4. Pengiriman</div>
          <div class="e2e-step-actor">(oleh Ekspedisi)</div>
        </div>

        <div class="e2e-step" data-route="shipping-pod">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 5</span>
            <span class="e2e-step-count">${completedDos.length}</span>
          </div>
          <div class="e2e-step-title">5. POD &amp; Selesai</div>
          <div class="e2e-step-actor">(oleh Admin/Logistics)</div>
        </div>

        <div class="e2e-step step-final" data-route="perf-target">
          <div class="e2e-step-top">
            <span class="e2e-step-num">Tahap 6</span>
            <span class="e2e-step-count">${targetPct}%</span>
          </div>
          <div class="e2e-step-title">6. Laporan &amp; Monitoring</div>
          <div class="e2e-step-actor">(oleh Admin/Manager)</div>
        </div>
      </div>
    </section>

    <div class="grid-2" style="margin-bottom:20px;">
      <!-- Pencapaian Sales -->
      <div class="card">
        <div class="card-header">
          <h3>Pencapaian Target Sales</h3>
          <button class="btn-link" data-route="perf-target">Detail Performa &rarr;</button>
        </div>
        <div class="card-body">
          ${salesList.map(s => {
            const actual = Store.state.deliveryOrders
              .filter(d => d.salesId === s.id && d.approvalStatus === 'Approved').length;
            const pct = s.monthlyTarget > 0 ? Math.min(100, Math.round((actual / s.monthlyTarget) * 100)) : 0;
            return `
              <div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:4px;">
                  <span>${UI.esc(s.name)} <small style="color:var(--slate-500);font-weight:400;">(${UI.esc(s.area)})</small></span>
                  <span>${pct}% &bull; ${actual} DO</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${pct >= 80 ? 'green' : ''}" style="width:${pct}%"></div>
                </div>
                <div style="font-size:11px;color:var(--slate-500);margin-top:3px;">Target: ${UI.formatNum(s.monthlyTarget)} DO / bulan</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Notifikasi Terbaru -->
      <div class="card">
        <div class="card-header">
          <h3>Notifikasi &amp; Aktivitas Terbaru</h3>
          <button class="btn-link" data-route="settings-notifications">Semua Notifikasi &rarr;</button>
        </div>
        <div class="card-body" style="padding:0;">
          ${unreadNotifs.length === 0 ? `<div class="empty-state">Tidak ada notifikasi.</div>` : unreadNotifs.map(n => `
            <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${UI.esc(n.id)}" data-route="${UI.esc(n.route)}">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <div class="notif-item-title">${UI.esc(n.title)}</div>
                ${n.read ? '' : '<span class="badge badge-red">Baru</span>'}
              </div>
              <div class="notif-item-desc">${UI.esc(n.desc)}</div>
              <div class="notif-item-time">${UI.esc(n.time)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Ringkasan DO Terbaru -->
    <div class="card">
      <div class="card-header">
        <h3>Delivery Order Terbaru</h3>
        <button class="btn-link" data-route="orders-do">Kelola Semua DO &rarr;</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No. DO</th>
              <th>Tanggal</th>
              <th>Customer</th>
              <th>Sales</th>
              <th>Approval</th>
              <th>Persiapan Gudang</th>
              <th>Status Kirim</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${dos.slice(0, 6).map(d => {
              const cust = Store.getCustomer(d.customerId);
              const sls = Store.getSales(d.salesId);
              return `
                <tr>
                  <td><strong>${UI.esc(d.id)}</strong><br><small style="color:var(--slate-500);">${UI.esc(d.orderId)}</small></td>
                  <td>${UI.esc(d.date)}</td>
                  <td>${UI.esc(cust.name)}</td>
                  <td>${UI.esc(sls.name)}</td>
                  <td>${UI.statusBadge(d.approvalStatus)}</td>
                  <td>${UI.statusBadge(d.warehouseStatus)}</td>
                  <td>${UI.statusBadge(d.shippingStatus)}</td>
                  <td><button class="btn btn-outline-red btn-sm" data-dash-print-do="${UI.esc(d.id)}">Cetak DO</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const newOrderBtn = document.getElementById('dash-new-order');
  if (newOrderBtn) {
    newOrderBtn.addEventListener('click', () => {
      window.AppRouter.navigate('orders-customer');
    });
  }

  container.querySelectorAll('[data-dash-print-do]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.dashPrintDo);
      if (d && typeof window.openDOPrintModal === 'function') {
        window.openDOPrintModal(d);
      }
    });
  });

  container.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', () => {
      const nid = el.getAttribute('data-notif-id');
      if (nid) {
        const n = Store.state.notifications.find(item => item.id === nid);
        if (n) { n.read = true; Store.commit(); window.refreshTopbarBadges(); }
      }
      window.AppRouter.navigate(el.getAttribute('data-route'));
    });
  });
};
