/* =========================================================
   PT SYMPHOS ELECTRIC — Master Data Module
   Customer | Sales | Produk / Barang | Vendor Ekspedisi
   ========================================================= */

(function () {
  function canEditMaster() {
    return Store.can('masterWrite');
  }

  function readOnlyNote() {
    if (canEditMaster()) return '';
    return `<span class="badge badge-gray">Mode Lihat Saja (${UI.esc(Store.getRole().label)})</span>`;
  }

  /* ---------- 1. CUSTOMER ---------- */
  window.Pages['master-customer'] = function (container) {
    let query = '';
    let statusFilter = 'ALL';
    let categoryFilter = 'ALL';
    let currentPage = 1;
    const pageSize = 50;

    function render(preserveSearchFocus = false) {
      const searchElPrev = preserveSearchFocus ? document.getElementById('cust-search') : null;
      const selStart = searchElPrev ? searchElPrev.selectionStart : null;
      const selEnd = searchElPrev ? searchElPrev.selectionEnd : null;

      const categories = Array.from(new Set(Store.state.customers.map(c => c.category || 'Umum'))).sort();
      const qLower = query.trim().toLowerCase();
      const list = Store.state.customers.filter(c => {
        const matchQ = !qLower || [c.code, c.name, c.category, c.pic, c.phone, c.email, c.city].join(' ').toLowerCase().includes(qLower);
        const matchS = statusFilter === 'ALL' || c.status === statusFilter;
        const matchC = categoryFilter === 'ALL' || (c.category || 'Umum') === categoryFilter;
        return matchQ && matchS && matchC;
      });

      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIdx = (currentPage - 1) * pageSize;
      const pageItems = list.slice(startIdx, startIdx + pageSize);

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Master Data — Customer</h2>
            <p>Kelola database pelanggan korporat, kategori, kontak PIC, email, dan alamat pengiriman.</p>
          </div>
          <div class="page-actions">
            ${readOnlyNote()}
            ${canEditMaster() ? `<button class="btn btn-primary" id="btn-add-customer">+ Tambah Customer</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="cust-search" class="search-input" placeholder="Cari ID pelanggan, nama, kategori, kontak, telp, email..." value="${UI.esc(query)}" />
              <select id="cust-category" class="filter-select">
                <option value="ALL">Semua Kategori</option>
                ${categories.map(cat => `<option value="${UI.esc(cat)}" ${categoryFilter === cat ? 'selected' : ''}>${UI.esc(cat)}</option>`).join('')}
              </select>
              <select id="cust-status" class="filter-select">
                <option value="ALL">Semua Status</option>
                <option value="Aktif" ${statusFilter === 'Aktif' ? 'selected' : ''}>Aktif</option>
                <option value="Nonaktif" ${statusFilter === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Total: <strong>${UI.formatNum(list.length)}</strong> customer</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID Pelanggan</th>
                  <th>Kategori</th>
                  <th>Nama Customer</th>
                  <th>Kontak &amp; Telp / Email</th>
                  <th>Kota / Alamat</th>
                  <th>Status</th>
                  ${canEditMaster() ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${pageItems.length === 0 ? `<tr><td colspan="${canEditMaster() ? 7 : 6}" class="empty-state">Tidak ada data customer.</td></tr>` : pageItems.map(c => `
                  <tr>
                    <td><strong>${UI.esc(c.code)}</strong></td>
                    <td><span class="badge badge-blue">${UI.esc(c.category || 'Umum')}</span></td>
                    <td><strong>${UI.esc(c.name)}</strong></td>
                    <td>
                      ${c.pic ? UI.esc(c.pic) : '<span style="color:var(--slate-400);">-</span>'}
                      ${c.phone ? `<br><small style="color:var(--slate-600);">${UI.esc(c.phone)}</small>` : ''}
                      ${c.email ? `<br><small style="color:var(--slate-500);">${UI.esc(c.email)}</small>` : ''}
                    </td>
                    <td>
                      ${c.city ? `<strong>${UI.esc(c.city)}</strong>` : '<span style="color:var(--slate-400);">-</span>'}
                      ${c.address ? `<br><small style="color:var(--slate-500);">${UI.esc(c.address)}</small>` : ''}
                    </td>
                    <td>${UI.statusBadge(c.status)}</td>
                    ${canEditMaster() ? `
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-secondary btn-sm" data-edit="${UI.esc(c.id)}">Edit</button>
                          <button class="btn btn-outline-red btn-sm" data-del="${UI.esc(c.id)}">Hapus</button>
                        </div>
                      </td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${totalPages > 1 ? `
            <div class="toolbar" style="border-top:1px solid var(--slate-200);border-bottom:none;">
              <span style="font-size:12px;color:var(--slate-500);">
                Menampilkan ${UI.formatNum(startIdx + 1)}–${UI.formatNum(Math.min(startIdx + pageSize, list.length))} dari ${UI.formatNum(list.length)} pelanggan (Hal. ${currentPage}/${totalPages})
              </span>
              <div class="td-actions">
                <button class="btn btn-secondary btn-sm" id="cust-prev-page" ${currentPage <= 1 ? 'disabled' : ''}>&larr; Sebelumnya</button>
                <button class="btn btn-secondary btn-sm" id="cust-next-page" ${currentPage >= totalPages ? 'disabled' : ''}>Berikutnya &rarr;</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      const searchInput = document.getElementById('cust-search');
      if (preserveSearchFocus && searchInput) {
        searchInput.focus();
        if (selStart !== null && selEnd !== null) {
          searchInput.setSelectionRange(selStart, selEnd);
        }
      }
      searchInput.addEventListener('input', e => {
        query = e.target.value;
        currentPage = 1;
        render(true);
      });
      document.getElementById('cust-category').addEventListener('change', e => {
        categoryFilter = e.target.value;
        currentPage = 1;
        render();
      });
      document.getElementById('cust-status').addEventListener('change', e => {
        statusFilter = e.target.value;
        currentPage = 1;
        render();
      });
      const prevBtn = document.getElementById('cust-prev-page');
      if (prevBtn) prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; render(); } });
      const nextBtn = document.getElementById('cust-next-page');
      if (nextBtn) nextBtn.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; render(); } });

      const addBtn = document.getElementById('btn-add-customer');
      if (addBtn) addBtn.addEventListener('click', () => openCustomerModal(null));

      container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = Store.state.customers.find(x => x.id === btn.dataset.edit);
          if (item) openCustomerModal(item);
        });
      });
      container.querySelectorAll('[data-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.del;
          Store.state.customers = Store.state.customers.filter(x => x.id !== id);
          Store.commit();
          UI.toast('Data customer dihapus.', 'warning');
          render();
        });
      });
    }

    function openCustomerModal(existing) {
      const isEdit = Boolean(existing);
      const data = existing || {
        code: Store.nextId('CTR-', Store.state.customers, 4),
        category: 'SWASTA',
        name: '', pic: '', phone: '', email: '', city: '', address: '', status: 'Aktif'
      };
      UI.openModal({
        title: isEdit ? `Edit Customer (${data.code})` : 'Tambah Customer Baru',
        bodyHtml: `
          <form id="cust-form" class="form-grid">
            <div class="form-group">
              <label>ID Pelanggan / Kode</label>
              <input name="code" value="${UI.esc(data.code)}" required />
            </div>
            <div class="form-group">
              <label>Kategori</label>
              <input name="category" list="cust-cat-options" value="${UI.esc(data.category || 'SWASTA')}" required />
              <datalist id="cust-cat-options">
                <option value="SWASTA"></option>
                <option value="Umum"></option>
                <option value="PLN"></option>
                <option value="SWASTA BUMN"></option>
                <option value="SWASTA KONSULTAN"></option>
              </datalist>
            </div>
            <div class="form-group full">
              <label>Nama Perusahaan / Customer</label>
              <input name="name" value="${UI.esc(data.name)}" placeholder="PT ..." required />
            </div>
            <div class="form-group">
              <label>Kontak / Nama PIC</label>
              <input name="pic" value="${UI.esc(data.pic || '')}" />
            </div>
            <div class="form-group">
              <label>No. Telp / Handphone</label>
              <input name="phone" value="${UI.esc(data.phone || '')}" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input name="email" type="email" value="${UI.esc(data.email || '')}" />
            </div>
            <div class="form-group">
              <label>Status</label>
              <select name="status">
                <option value="Aktif" ${data.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                <option value="Nonaktif" ${data.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Kota</label>
              <input name="city" value="${UI.esc(data.city || '')}" />
            </div>
            <div class="form-group full">
              <label>Alamat Lengkap</label>
              <textarea name="address" rows="2">${UI.esc(data.address || '')}</textarea>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-cust-btn">${isEdit ? 'Simpan Perubahan' : 'Simpan Customer'}</button>
        `,
        onMount() {
          document.getElementById('save-cust-btn').addEventListener('click', () => {
            const form = document.getElementById('cust-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const payload = {
              id: isEdit ? existing.id : Store.nextId('CUST-', Store.state.customers, 4),
              code: fd.get('code').trim(),
              category: fd.get('category').trim() || 'Umum',
              name: fd.get('name').trim(),
              pic: fd.get('pic').trim(),
              phone: fd.get('phone').trim(),
              email: fd.get('email').trim(),
              city: fd.get('city').trim(),
              address: fd.get('address').trim(),
              status: fd.get('status')
            };
            if (isEdit) {
              Object.assign(existing, payload);
            } else {
              Store.state.customers.unshift(payload);
            }
            Store.commit();
            UI.closeModal();
            UI.toast(isEdit ? 'Customer diperbarui.' : 'Customer baru ditambahkan.', 'success');
            render();
          });
        }
      });
    }

    render();
  };

  /* ---------- 2. SALES ---------- */
  window.Pages['master-sales'] = function (container) {
    let query = '';

    function render() {
      const list = Store.state.salesTeam.filter(s => {
        if (Store.isOwnDataOnly() && s.id !== Store.currentUser.salesId) return false;
        return !query || [s.code, s.name, s.area].join(' ').toLowerCase().includes(query);
      });

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Master Data — Sales</h2>
            <p>Kelola tim sales executive, tipe pelanggan, dan target penjualan bulanan.</p>
          </div>
          <div class="page-actions">
            ${readOnlyNote()}
            ${canEditMaster() ? `<button class="btn btn-primary" id="btn-add-sales">+ Tambah Sales</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="sales-search" class="search-input" placeholder="Cari kode, nama sales, atau tipe pelanggan..." value="${UI.esc(query)}" />
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Total: <strong>${list.length}</strong> sales</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Sales</th>
                  <th>Tipe Pelanggan</th>
                  <th>Telepon</th>
                  <th>Target DO / Bulan</th>
                  <th>Status</th>
                  ${canEditMaster() ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="7" class="empty-state">Tidak ada data sales.</td></tr>` : list.map(s => `
                  <tr>
                    <td><strong>${UI.esc(s.code)}</strong></td>
                    <td><strong>${UI.esc(s.name)}</strong></td>
                    <td>${UI.esc(s.area)}</td>
                    <td>${UI.esc(s.phone)}</td>
                    <td><strong>${UI.formatNum(s.monthlyTarget)} DO</strong></td>
                    <td>${UI.statusBadge(s.status)}</td>
                    ${canEditMaster() ? `
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-secondary btn-sm" data-edit="${UI.esc(s.id)}">Edit</button>
                          <button class="btn btn-outline-red btn-sm" data-del="${UI.esc(s.id)}">Hapus</button>
                        </div>
                      </td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('sales-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      const addBtn = document.getElementById('btn-add-sales');
      if (addBtn) addBtn.addEventListener('click', () => openSalesModal(null));

      container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = Store.state.salesTeam.find(x => x.id === btn.dataset.edit);
          if (item) openSalesModal(item);
        });
      });
      container.querySelectorAll('[data-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.state.salesTeam = Store.state.salesTeam.filter(x => x.id !== btn.dataset.del);
          Store.commit();
          UI.toast('Data sales dihapus.', 'warning');
          render();
        });
      });
    }

    function openSalesModal(existing) {
      const isEdit = Boolean(existing);
      const data = existing || {
        code: Store.nextId('SL-', Store.state.salesTeam, 2),
        name: '', area: '', phone: '', monthlyTarget: 5, status: 'Aktif'
      };
      UI.openModal({
        title: isEdit ? `Edit Sales (${data.code})` : 'Tambah Sales Baru',
        bodyHtml: `
          <form id="sales-form" class="form-grid">
            <div class="form-group">
              <label>Kode Sales</label>
              <input name="code" value="${UI.esc(data.code)}" required />
            </div>
            <div class="form-group">
              <label>Status</label>
              <select name="status">
                <option value="Aktif" ${data.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                <option value="Nonaktif" ${data.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Nama Lengkap</label>
              <input name="name" value="${UI.esc(data.name)}" required />
            </div>
            <div class="form-group">
              <label>Tipe Pelanggan</label>
              <input name="area" value="${UI.esc(data.area)}" placeholder="Contoh: Kontraktor / EPC" required />
            </div>
            <div class="form-group">
              <label>No. HP</label>
              <input name="phone" value="${UI.esc(data.phone)}" required />
            </div>
            <div class="form-group full">
              <label>Target DO Bulanan (Jumlah DO)</label>
              <input name="monthlyTarget" type="number" min="1" step="1" value="${Number(data.monthlyTarget) || 5}" required />
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-sales-btn">${isEdit ? 'Simpan Perubahan' : 'Simpan Sales'}</button>
        `,
        onMount() {
          document.getElementById('save-sales-btn').addEventListener('click', () => {
            const form = document.getElementById('sales-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const payload = {
              id: isEdit ? existing.id : Store.nextId('SLS-', Store.state.salesTeam, 2),
              code: fd.get('code').trim(),
              name: fd.get('name').trim(),
              area: fd.get('area').trim(),
              phone: fd.get('phone').trim(),
              monthlyTarget: Number(fd.get('monthlyTarget')) || 0,
              status: fd.get('status')
            };
            if (isEdit) Object.assign(existing, payload);
            else Store.state.salesTeam.unshift(payload);
            Store.commit();
            UI.closeModal();
            UI.toast('Data sales disimpan.', 'success');
            render();
          });
        }
      });
    }

    render();
  };

  /* ---------- 3. PRODUK / BARANG ---------- */
  window.Pages['master-product'] = function (container) {
    let query = '';
    let catFilter = 'ALL';

    function render() {
      const categories = Array.from(new Set(Store.state.products.map(p => p.category)));
      const list = Store.state.products.filter(p => {
        const matchQ = !query || [p.sku, p.name, p.category].join(' ').toLowerCase().includes(query);
        const matchC = catFilter === 'ALL' || p.category === catFilter;
        return matchQ && matchC;
      });

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Master Data — Produk / Barang</h2>
            <p>Katalog peralatan kelistrikan PT Symphos Electric beserta SKU, spesifikasi teknis, dan stok gudang.</p>
          </div>
          <div class="page-actions">
            ${readOnlyNote()}
            ${canEditMaster() ? `<button class="btn btn-primary" id="btn-add-prod">+ Tambah Produk</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="prod-search" class="search-input" placeholder="Cari SKU, nama produk, atau kategori..." value="${UI.esc(query)}" />
              <select id="prod-cat" class="filter-select">
                <option value="ALL">Semua Kategori</option>
                ${categories.map(c => `<option value="${UI.esc(c)}" ${catFilter === c ? 'selected' : ''}>${UI.esc(c)}</option>`).join('')}
              </select>
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Total: <strong>${list.length}</strong> produk</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Nama Produk / Barang</th>
                  <th>Kategori</th>
                  <th>Satuan</th>
                  <th>Stok</th>
                  ${canEditMaster() ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="6" class="empty-state">Tidak ada data produk.</td></tr>` : list.map(p => `
                  <tr>
                    <td><code>${UI.esc(p.sku)}</code></td>
                    <td><strong>${UI.esc(p.name)}</strong></td>
                    <td><span class="badge badge-gray">${UI.esc(p.category)}</span></td>
                    <td>${UI.esc(p.unit)}</td>
                    <td>
                      <span class="badge ${p.stock <= 5 ? 'badge-red' : 'badge-green'}">${UI.formatNum(p.stock)} ${UI.esc(p.unit)}</span>
                    </td>
                    ${canEditMaster() ? `
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-secondary btn-sm" data-edit="${UI.esc(p.id)}">Edit</button>
                          <button class="btn btn-outline-red btn-sm" data-del="${UI.esc(p.id)}">Hapus</button>
                        </div>
                      </td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('prod-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      document.getElementById('prod-cat').addEventListener('change', e => {
        catFilter = e.target.value;
        render();
      });
      const addBtn = document.getElementById('btn-add-prod');
      if (addBtn) addBtn.addEventListener('click', () => openProductModal(null));

      container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = Store.state.products.find(x => x.id === btn.dataset.edit);
          if (item) openProductModal(item);
        });
      });
      container.querySelectorAll('[data-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.state.products = Store.state.products.filter(x => x.id !== btn.dataset.del);
          Store.commit();
          UI.toast('Produk dihapus.', 'warning');
          render();
        });
      });
    }

    function openProductModal(existing) {
      const isEdit = Boolean(existing);
      const data = existing || { sku: '', name: '', category: 'Switchgear', unit: 'Unit', stock: 10, spec: '' };
      UI.openModal({
        title: isEdit ? `Edit Produk (${data.sku})` : 'Tambah Produk Baru',
        bodyHtml: `
          <form id="prod-form" class="form-grid">
            <div class="form-group">
              <label>Kode SKU</label>
              <input name="sku" value="${UI.esc(data.sku)}" placeholder="EL-..." required />
            </div>
            <div class="form-group">
              <label>Kategori</label>
              <input name="category" value="${UI.esc(data.category)}" required />
            </div>
            <div class="form-group full">
              <label>Nama Produk / Barang</label>
              <input name="name" value="${UI.esc(data.name)}" required />
            </div>
            <div class="form-group">
              <label>Satuan</label>
              <input name="unit" value="${UI.esc(data.unit)}" required />
            </div>
            <div class="form-group">
              <label>Stok Tersedia</label>
              <input name="stock" type="number" min="0" value="${Number(data.stock) || 0}" required />
            </div>
            <div class="form-group full">
              <label>Spesifikasi Teknis (Ditampilkan di Cetak DO Internal)</label>
              <textarea name="spec" rows="3" placeholder="Contoh: • Capacity: ...">${UI.esc(data.spec || '')}</textarea>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-prod-btn">${isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}</button>
        `,
        onMount() {
          document.getElementById('save-prod-btn').addEventListener('click', () => {
            const form = document.getElementById('prod-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const payload = {
              id: isEdit ? existing.id : Store.nextId('PRD-', Store.state.products, 2),
              sku: fd.get('sku').trim(),
              name: fd.get('name').trim(),
              category: fd.get('category').trim(),
              unit: fd.get('unit').trim(),
              price: isEdit ? (existing.price || 0) : 0,
              stock: Number(fd.get('stock')) || 0,
              spec: (fd.get('spec') || '').trim()
            };
            if (isEdit) Object.assign(existing, payload);
            else Store.state.products.unshift(payload);
            Store.commit();
            UI.closeModal();
            UI.toast('Data produk disimpan.', 'success');
            render();
          });
        }
      });
    }

    render();
  };

  /* ---------- 4. VENDOR EKSPEDISI ---------- */
  window.Pages['master-vendor'] = function (container) {
    let query = '';

    function render() {
      const list = Store.state.vendors.filter(v =>
        !query || [v.code, v.name, v.type, v.pic].join(' ').toLowerCase().includes(query)
      );

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Master Data — Vendor Ekspedisi</h2>
            <p>Daftar mitra ekspedisi logistik dan armada internal untuk pengiriman DO.</p>
          </div>
          <div class="page-actions">
            ${readOnlyNote()}
            ${canEditMaster() ? `<button class="btn btn-primary" id="btn-add-vendor">+ Tambah Vendor</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="vendor-search" class="search-input" placeholder="Cari kode, nama vendor, atau PIC..." value="${UI.esc(query)}" />
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Total: <strong>${list.length}</strong> vendor</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Vendor Ekspedisi</th>
                  <th>Tipe Layanan</th>
                  <th>PIC &amp; Kontak</th>
                  <th>Estimasi SLA</th>
                  <th>Status</th>
                  ${canEditMaster() ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="7" class="empty-state">Tidak ada data vendor.</td></tr>` : list.map(v => `
                  <tr>
                    <td><strong>${UI.esc(v.code)}</strong></td>
                    <td><strong>${UI.esc(v.name)}</strong></td>
                    <td><span class="badge badge-blue">${UI.esc(v.type)}</span></td>
                    <td>${UI.esc(v.pic)}<br><small style="color:var(--slate-500);">${UI.esc(v.phone)}</small></td>
                    <td>${UI.esc(v.slaDays)} Hari</td>
                    <td>${UI.statusBadge(v.status)}</td>
                    ${canEditMaster() ? `
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-secondary btn-sm" data-edit="${UI.esc(v.id)}">Edit</button>
                          <button class="btn btn-outline-red btn-sm" data-del="${UI.esc(v.id)}">Hapus</button>
                        </div>
                      </td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('vendor-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      const addBtn = document.getElementById('btn-add-vendor');
      if (addBtn) addBtn.addEventListener('click', () => openVendorModal(null));

      container.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = Store.state.vendors.find(x => x.id === btn.dataset.edit);
          if (item) openVendorModal(item);
        });
      });
      container.querySelectorAll('[data-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.state.vendors = Store.state.vendors.filter(x => x.id !== btn.dataset.del);
          Store.commit();
          UI.toast('Vendor ekspedisi dihapus.', 'warning');
          render();
        });
      });
    }

    function openVendorModal(existing) {
      const isEdit = Boolean(existing);
      const data = existing || {
        code: Store.nextId('EXP-', Store.state.vendors, 2),
        name: '', type: 'Ekspedisi 3PL', pic: '', phone: '', slaDays: 2, status: 'Aktif'
      };
      UI.openModal({
        title: isEdit ? `Edit Vendor (${data.code})` : 'Tambah Vendor Ekspedisi',
        bodyHtml: `
          <form id="vendor-form" class="form-grid">
            <div class="form-group">
              <label>Kode Vendor</label>
              <input name="code" value="${UI.esc(data.code)}" required />
            </div>
            <div class="form-group">
              <label>Tipe Layanan</label>
              <select name="type">
                <option value="Armada Sendiri" ${data.type === 'Armada Sendiri' ? 'selected' : ''}>Armada Sendiri</option>
                <option value="Ekspedisi 3PL" ${data.type === 'Ekspedisi 3PL' ? 'selected' : ''}>Ekspedisi 3PL</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Nama Vendor Ekspedisi</label>
              <input name="name" value="${UI.esc(data.name)}" required />
            </div>
            <div class="form-group">
              <label>Nama PIC</label>
              <input name="pic" value="${UI.esc(data.pic)}" required />
            </div>
            <div class="form-group">
              <label>Kontak / Telepon</label>
              <input name="phone" value="${UI.esc(data.phone)}" required />
            </div>
            <div class="form-group">
              <label>SLA Pengiriman (Hari)</label>
              <input name="slaDays" type="number" min="1" value="${Number(data.slaDays) || 1}" required />
            </div>
            <div class="form-group">
              <label>Status</label>
              <select name="status">
                <option value="Aktif" ${data.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                <option value="Nonaktif" ${data.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-vendor-btn">${isEdit ? 'Simpan Perubahan' : 'Simpan Vendor'}</button>
        `,
        onMount() {
          document.getElementById('save-vendor-btn').addEventListener('click', () => {
            const form = document.getElementById('vendor-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const payload = {
              id: isEdit ? existing.id : Store.nextId('VND-', Store.state.vendors, 2),
              code: fd.get('code').trim(),
              name: fd.get('name').trim(),
              type: fd.get('type'),
              pic: fd.get('pic').trim(),
              phone: fd.get('phone').trim(),
              slaDays: Number(fd.get('slaDays')) || 1,
              status: fd.get('status')
            };
            if (isEdit) Object.assign(existing, payload);
            else Store.state.vendors.unshift(payload);
            Store.commit();
            UI.closeModal();
            UI.toast('Data vendor disimpan.', 'success');
            render();
          });
        }
      });
    }

    render();
  };
})();
