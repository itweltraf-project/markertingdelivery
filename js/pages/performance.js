/* =========================================================
   PT SYMPHOS ELECTRIC — Sales Performance Module
   Target & Pencapaian | Rekap DO | Laporan
   ========================================================= */

(function () {
  /* ---------- 1. TARGET & PENCAPAIAN ---------- */
  window.Pages['perf-target'] = function (container) {
    function render() {
      const salesList = Store.isOwnDataOnly()
        ? Store.state.salesTeam.filter(s => s.id === Store.currentUser.salesId)
        : Store.state.salesTeam;

      const rows = salesList.map(s => {
        const allDos = Store.state.deliveryOrders.filter(d => d.salesId === s.id);
        const approvedDos = allDos.filter(d => d.approvalStatus === 'Approved');
        const completedDos = approvedDos.filter(d => d.shippingStatus === 'Selesai');
        const actual = approvedDos.length;
        const pct = s.monthlyTarget > 0 ? Math.round((actual / s.monthlyTarget) * 100) : 0;
        return {
          sales: s,
          allCount: allDos.length,
          approvedCount: approvedDos.length,
          completedCount: completedDos.length,
          actual,
          pct
        };
      });

      const totalTarget = rows.reduce((a, r) => a + (Number(r.sales.monthlyTarget) || 0), 0);
      const totalActual = rows.reduce((a, r) => a + r.actual, 0);
      const totalPct = totalTarget > 0 ? Math.round((totalActual / totalTarget) * 100) : 0;

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Sales Performance — Target &amp; Pencapaian</h2>
            <p>Tahap 6 Alur Proses: Monitoring pencapaian target berdasarkan jumlah Delivery Order yang disetujui.</p>
          </div>
          <div class="page-actions">
            ${Store.isOwnDataOnly() ? `<span class="badge badge-blue">Menampilkan Data Sendiri</span>` : ''}
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Total Target DO Bulanan</div>
            <div class="kpi-value">${UI.formatNum(totalTarget)} DO</div>
            <div class="kpi-sub">Periode Tahun ${Store.state.company.fiscalYear}</div>
          </div>
          <div class="kpi-card kpi-green">
            <div class="kpi-label">Total Realisasi (DO Approved)</div>
            <div class="kpi-value">${UI.formatNum(totalActual)} DO</div>
            <div class="kpi-sub">${totalPct}% tercapai dari target</div>
          </div>
          <div class="kpi-card kpi-blue">
            <div class="kpi-label">Sisa Gap Target DO</div>
            <div class="kpi-value">${UI.formatNum(Math.max(0, totalTarget - totalActual))} DO</div>
            <div class="kpi-sub">${rows.reduce((a, r) => a + r.completedCount, 0)} DO telah selesai POD</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Rincian Target vs Pencapaian Per Sales</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sales</th>
                  <th>Tipe Pelanggan</th>
                  <th>DO Approved / Selesai</th>
                  <th>Target DO / Bulan</th>
                  <th>Realisasi DO</th>
                  <th style="min-width:170px;">Pencapaian</th>
                  ${Store.can('masterWrite') ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => `
                  <tr>
                    <td><strong>${UI.esc(r.sales.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(r.sales.code)}</small></td>
                    <td>${UI.esc(r.sales.area)}</td>
                    <td><strong>${r.approvedCount}</strong> approved / <span style="color:var(--green);font-weight:700;">${r.completedCount} selesai</span></td>
                    <td>${UI.formatNum(r.sales.monthlyTarget)} DO</td>
                    <td><strong>${UI.formatNum(r.actual)} DO</strong></td>
                    <td>
                      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px;">
                        <span>${r.pct}%</span>
                        <span style="color:${r.pct >= 80 ? 'var(--green)' : 'var(--red-primary)'};">${r.pct >= 100 ? 'Tercapai' : r.pct >= 80 ? 'On Track' : 'Perlu Boost'}</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill ${r.pct >= 80 ? 'green' : ''}" style="width:${Math.min(100, r.pct)}%"></div>
                      </div>
                    </td>
                    ${Store.can('masterWrite') ? `
                      <td>
                        <button class="btn btn-secondary btn-sm" data-edit-target="${UI.esc(r.sales.id)}">Ubah Target</button>
                      </td>
                    ` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-edit-target]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = Store.state.salesTeam.find(x => x.id === btn.dataset.editTarget);
          if (!s) return;
          UI.openModal({
            title: `Atur Target DO — ${s.name}`,
            bodyHtml: `
              <div class="form-group">
                <label>Target DO Bulanan (Jumlah DO)</label>
                <input id="new-target-val" type="number" min="1" step="1" value="${s.monthlyTarget}" />
              </div>
            `,
            footerHtml: `
              <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
              <button class="btn btn-primary" id="save-target-btn">Simpan Target</button>
            `,
            onMount() {
              document.getElementById('save-target-btn').addEventListener('click', () => {
                s.monthlyTarget = Math.max(1, Number(document.getElementById('new-target-val').value) || 1);
                Store.commit();
                UI.closeModal();
                UI.toast(`Target DO ${s.name} diperbarui.`, 'success');
                render();
              });
            }
          });
        });
      });
    }

    render();
  };

  /* ---------- 2. REKAP DO ---------- */
  window.Pages['perf-rekap'] = function (container) {
    let salesFilter = 'ALL';
    let shipFilter = 'ALL';
    let query = '';

    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d => {
        const cust = Store.getCustomer(d.customerId);
        const matchQ = !query || [d.id, d.orderId, cust.name].join(' ').toLowerCase().includes(query);
        const matchS = salesFilter === 'ALL' || d.salesId === salesFilter;
        const matchSh = shipFilter === 'ALL' || d.shippingStatus === shipFilter;
        return matchQ && matchS && matchSh;
      });

      const totalQty = dos.reduce((sum, d) => sum + Store.calcItemsQty(d.items), 0);

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Sales Performance — Rekap DO</h2>
            <p>Rekapitulasi seluruh Delivery Order lengkap dengan filter sales, status pengiriman, dan ekspor CSV.</p>
          </div>
          <div class="page-actions">
            <button class="btn btn-outline-red" id="export-rekap-csv">Export CSV</button>
            <button class="btn btn-secondary" onclick="window.print()">Cetak Rekap</button>
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="rekap-search" class="search-input" placeholder="Cari No. DO, SO, atau customer..." value="${UI.esc(query)}" />
              ${!Store.isOwnDataOnly() ? `
                <select id="rekap-sales" class="filter-select">
                  <option value="ALL">Semua Sales</option>
                  ${Store.state.salesTeam.map(s => `<option value="${UI.esc(s.id)}" ${salesFilter === s.id ? 'selected' : ''}>${UI.esc(s.name)}</option>`).join('')}
                </select>
              ` : ''}
              <select id="rekap-ship" class="filter-select">
                <option value="ALL">Semua Status Kirim</option>
                <option value="Belum Dikirim" ${shipFilter === 'Belum Dikirim' ? 'selected' : ''}>Belum Dikirim</option>
                <option value="Dikirim" ${shipFilter === 'Dikirim' ? 'selected' : ''}>Dikirim</option>
                <option value="Dalam Perjalanan" ${shipFilter === 'Dalam Perjalanan' ? 'selected' : ''}>Dalam Perjalanan</option>
                <option value="Tiba di Tujuan" ${shipFilter === 'Tiba di Tujuan' ? 'selected' : ''}>Tiba di Tujuan</option>
                <option value="Selesai" ${shipFilter === 'Selesai' ? 'selected' : ''}>Selesai</option>
              </select>
            </div>
            <div style="font-size:13px;">Total Rekap: <strong style="color:var(--red-primary);">${dos.length} DO</strong> (${UI.formatNum(totalQty)} unit)</div>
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
                  <th>Gudang</th>
                  <th>Pengiriman</th>
                  <th>Total Qty</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="8" class="empty-state">Tidak ada data rekap.</td></tr>` : dos.map(d => `
                  <tr>
                    <td><strong>${UI.esc(d.id)}</strong></td>
                    <td>${UI.esc(d.date)}</td>
                    <td>${UI.esc(Store.getCustomer(d.customerId).name)}</td>
                    <td>${UI.esc(Store.getSales(d.salesId).name)}</td>
                    <td>${UI.statusBadge(d.approvalStatus)}</td>
                    <td>${UI.statusBadge(d.warehouseStatus)}</td>
                    <td>${UI.statusBadge(d.shippingStatus)}</td>
                    <td><strong>${UI.formatNum(Store.calcItemsQty(d.items))} unit</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('rekap-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      const slsSel = document.getElementById('rekap-sales');
      if (slsSel) slsSel.addEventListener('change', e => { salesFilter = e.target.value; render(); });
      document.getElementById('rekap-ship').addEventListener('change', e => { shipFilter = e.target.value; render(); });

      document.getElementById('export-rekap-csv').addEventListener('click', () => {
        UI.exportCsv(
          `rekap_do_symphos_${UI.todayISO()}.csv`,
          ['No DO', 'Ref SO', 'Tanggal', 'Customer', 'Sales', 'Approval', 'Gudang', 'Pengiriman', 'Total Qty'],
          dos.map(d => [
            d.id, d.orderId, d.date, Store.getCustomer(d.customerId).name,
            Store.getSales(d.salesId).name, d.approvalStatus, d.warehouseStatus,
            d.shippingStatus, Store.calcItemsQty(d.items)
          ])
        );
        UI.toast('File CSV Rekap DO berhasil diunduh.', 'success');
      });
    }

    render();
  };

  /* ---------- 3. LAPORAN ---------- */
  window.Pages['perf-laporan'] = function (container) {
    const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d => d.approvalStatus === 'Approved');
    const totalUnits = dos.reduce((a, d) => a + Store.calcItemsQty(d.items), 0);
    const completedCount = dos.filter(d => d.shippingStatus === 'Selesai').length;
    const completionRate = dos.length ? Math.round((completedCount / dos.length) * 100) : 0;

    // Top customers by DO count
    const custMap = {};
    dos.forEach(d => {
      custMap[d.customerId] = (custMap[d.customerId] || 0) + 1;
    });
    const topCustomers = Object.entries(custMap)
      .map(([id, count]) => ({ name: Store.getCustomer(id).name, count }))
      .sort((a, b) => b.count - a.count);
    const maxCustCount = topCustomers[0]?.count || 1;

    // Top products by Qty
    const prodMap = {};
    dos.forEach(d => {
      d.items.forEach(it => {
        if (!prodMap[it.productId]) prodMap[it.productId] = { qty: 0 };
        prodMap[it.productId].qty += Number(it.qty) || 0;
      });
    });
    const topProducts = Object.entries(prodMap)
      .map(([id, stat]) => ({ prod: Store.getProduct(id), ...stat }))
      .sort((a, b) => b.qty - a.qty);
    const maxProdQty = topProducts[0]?.qty || 1;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h2>Sales Performance — Laporan Analitik</h2>
          <p>Ringkasan aktivitas Delivery Order, kontribusi pelanggan utama, produk terlaris, dan tingkat penyelesaian pengiriman.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-outline-red" id="export-laporan-csv">Export CSV</button>
          <button class="btn btn-primary" onclick="window.print()">Cetak Laporan</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total DO Approved</div>
          <div class="kpi-value">${dos.length} DO</div>
          <div class="kpi-sub">Disetujui &amp; masuk alur pengiriman</div>
        </div>
        <div class="kpi-card kpi-green">
          <div class="kpi-label">Tingkat Penyelesaian POD</div>
          <div class="kpi-value">${completionRate}%</div>
          <div class="kpi-sub">${completedCount} dari ${dos.length} DO telah selesai</div>
        </div>
        <div class="kpi-card kpi-blue">
          <div class="kpi-label">Total Unit Barang Terkirim</div>
          <div class="kpi-value">${UI.formatNum(totalUnits)} unit</div>
          <div class="kpi-sub">Akumulasi seluruh item DO disetujui</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>Top Customer Berdasarkan Jumlah DO</h3></div>
          <div class="card-body">
            ${topCustomers.length === 0 ? `<div class="empty-state">Belum ada data.</div>` : topCustomers.map(c => `
              <div class="bar-row">
                <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${UI.esc(c.name)}">${UI.esc(c.name)}</div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.count / maxCustCount) * 100)}%"></div></div>
                <div style="text-align:right;font-weight:700;">${c.count} DO</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>Produk Listrik Terlaris (Qty)</h3></div>
          <div class="card-body">
            ${topProducts.length === 0 ? `<div class="empty-state">Belum ada data.</div>` : topProducts.map(item => `
              <div class="bar-row">
                <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${UI.esc(item.prod.name)}">${UI.esc(item.prod.name)}</div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.round((item.qty / maxProdQty) * 100)}%;background:linear-gradient(90deg,#16A34A,#22C55E);"></div></div>
                <div style="text-align:right;font-weight:700;">${UI.formatNum(item.qty)} ${UI.esc(item.prod.unit)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('export-laporan-csv').addEventListener('click', () => {
      UI.exportCsv(
        `laporan_produk_symphos_${UI.todayISO()}.csv`,
        ['SKU', 'Nama Produk', 'Satuan', 'Qty Terkirim'],
        topProducts.map(item => [item.prod.sku, item.prod.name, item.prod.unit, item.qty])
      );
      UI.toast('Laporan produk diunduh (CSV).', 'success');
    });
  };
})();
