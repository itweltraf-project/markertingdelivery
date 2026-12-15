/* =========================================================
   PT SYMPHOS ELECTRIC — Pengaturan Module
   User & Role | Notifikasi | System Setting
   ========================================================= */

(function () {
  /* ---------- 1. USER & ROLE ---------- */
  window.Pages['settings-users'] = function (container) {
    const canManage = Store.can('settingsManage');

    function render() {
      const rolesArr = Object.values(Store.state.roles);
      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengaturan — User &amp; Role</h2>
            <p>Kelola akun pengguna serta matriks hak akses sesuai Legenda Akses Pengguna PT Symphos Electric.</p>
          </div>
          <div class="page-actions">
            ${canManage ? `<button class="btn btn-primary" id="btn-add-user">+ Tambah User</button>` : `<span class="badge badge-gray">Hanya Super Admin dapat mengelola User</span>`}
          </div>
        </div>

        <!-- Legenda Akses Pengguna -->
        <div class="card" style="margin-bottom:18px;">
          <div class="card-header">
            <h3>Legenda Akses Pengguna &amp; Matriks Izin</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Tingkat Akses</th>
                  <th>Master Data</th>
                  <th>Input Pesanan</th>
                  <th>Buat &amp; Approve DO</th>
                  <th>Gudang &amp; Ekspedisi</th>
                  <th>Sales Performance</th>
                  <th>Pengaturan</th>
                </tr>
              </thead>
              <tbody>
                ${rolesArr.map(r => `
                  <tr>
                    <td>
                      <span style="display:inline-flex;align-items:center;gap:8px;font-weight:700;">
                        <span class="role-dot ${r.dotClass}"></span>
                        ${UI.esc(r.label)}
                      </span>
                    </td>
                    <td><span class="badge ${r.badgeClass}">${UI.esc(r.desc)}</span></td>
                    <td>${r.permissions.masterWrite ? 'Kelola' : 'Lihat'}</td>
                    <td>${r.permissions.orderCreate ? (r.permissions.ownDataOnly ? 'Data Sendiri' : 'Semua') : 'Lihat'}</td>
                    <td>${r.permissions.doApprove ? 'Ya' : 'Tidak'}</td>
                    <td>${r.permissions.warehouseUpdate ? 'Ya' : 'Lihat'}</td>
                    <td>${r.permissions.ownDataOnly ? 'Data Sendiri' : 'Semua'}</td>
                    <td>${r.permissions.settingsManage ? 'Full' : 'Terbatas'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Daftar User -->
        <div class="card">
          <div class="card-header"><h3>Daftar Pengguna Sistem</h3></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Lengkap</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role Akses</th>
                  <th>Status</th>
                  ${canManage ? '<th>Aksi</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${Store.state.users.map(u => {
                  const r = Store.state.roles[u.role] || Store.state.roles.viewer;
                  return `
                    <tr>
                      <td><strong>${UI.esc(u.name)}</strong></td>
                      <td><code>${UI.esc(u.username)}</code></td>
                      <td>${UI.esc(u.email)}</td>
                      <td>
                        <span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;">
                          <span class="role-dot ${r.dotClass}"></span>
                          ${UI.esc(r.label)} (${UI.esc(r.desc)})
                        </span>
                      </td>
                      <td>${UI.statusBadge(u.active ? 'Aktif' : 'Nonaktif')}</td>
                      ${canManage ? `
                        <td>
                          <div class="td-actions">
                            <button class="btn btn-secondary btn-sm" data-edit-user="${UI.esc(u.id)}">Edit</button>
                            ${u.id !== Store.currentUser.id ? `<button class="btn btn-outline-red btn-sm" data-toggle-user="${UI.esc(u.id)}">${u.active ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}
                          </div>
                        </td>
                      ` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      const addBtn = document.getElementById('btn-add-user');
      if (addBtn) addBtn.addEventListener('click', () => openUserModal(null));

      container.querySelectorAll('[data-edit-user]').forEach(btn => {
        btn.addEventListener('click', () => {
          const u = Store.state.users.find(x => x.id === btn.dataset.editUser);
          if (u) openUserModal(u);
        });
      });

      container.querySelectorAll('[data-toggle-user]').forEach(btn => {
        btn.addEventListener('click', () => {
          const u = Store.state.users.find(x => x.id === btn.dataset.toggleUser);
          if (u) {
            u.active = !u.active;
            Store.commit();
            UI.toast(`User ${u.username} ${u.active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'info');
            render();
          }
        });
      });
    }

    function openUserModal(existing) {
      const isEdit = Boolean(existing);
      const data = existing || { username: '', password: '123456', name: '', role: 'admin', salesId: '', email: '', active: true };
      UI.openModal({
        title: isEdit ? `Edit User (${data.username})` : 'Tambah User Baru',
        bodyHtml: `
          <form id="user-form" class="form-grid">
            <div class="form-group">
              <label>Nama Lengkap</label>
              <input name="name" value="${UI.esc(data.name)}" required />
            </div>
            <div class="form-group">
              <label>Username</label>
              <input name="username" value="${UI.esc(data.username)}" ${isEdit ? 'readonly' : 'required'} />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input name="email" type="email" value="${UI.esc(data.email)}" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input name="password" type="text" value="${UI.esc(data.password)}" required />
            </div>
            <div class="form-group">
              <label>Role Pengguna</label>
              <select name="role">
                ${Object.values(Store.state.roles).map(r => `<option value="${r.key}" ${data.role === r.key ? 'selected' : ''}>${UI.esc(r.label)} (${UI.esc(r.desc)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Link ke Profil Sales (Khusus Role Sales)</label>
              <select name="salesId">
                <option value="">-- Tidak Ada --</option>
                ${Store.state.salesTeam.map(s => `<option value="${UI.esc(s.id)}" ${data.salesId === s.id ? 'selected' : ''}>${UI.esc(s.name)}</option>`).join('')}
              </select>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-user-btn">Simpan User</button>
        `,
        onMount() {
          document.getElementById('save-user-btn').addEventListener('click', () => {
            const form = document.getElementById('user-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const payload = {
              id: isEdit ? existing.id : Store.nextId('U-', Store.state.users, 2),
              name: fd.get('name').trim(),
              username: fd.get('username').trim(),
              email: fd.get('email').trim(),
              password: fd.get('password'),
              role: fd.get('role'),
              salesId: fd.get('salesId') || null,
              active: isEdit ? existing.active : true
            };
            if (isEdit) Object.assign(existing, payload);
            else Store.state.users.push(payload);
            Store.commit();
            if (typeof window.refreshRoleSwitcher === 'function') window.refreshRoleSwitcher();
            UI.closeModal();
            UI.toast('Data user disimpan.', 'success');
            render();
          });
        }
      });
    }

    render();
  };

  /* ---------- 2. NOTIFIKASI ---------- */
  window.Pages['settings-notifications'] = function (container) {
    function render() {
      const ns = Store.state.notifSettings;
      const list = Store.state.notifications;

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengaturan — Notifikasi</h2>
            <p>Pusat notifikasi aktivitas pesanan, approval DO, ekspedisi, serta preferensi peringatan sistem.</p>
          </div>
          <div class="page-actions">
            <button class="btn btn-secondary" id="notif-read-all">Tandai Semua Dibaca</button>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3>Riwayat Notifikasi (${list.length})</h3></div>
            <div class="card-body" style="padding:0;max-height:460px;overflow-y:auto;">
              ${list.length === 0 ? `<div class="empty-state">Tidak ada notifikasi.</div>` : list.map(n => `
                <div class="notif-item ${n.read ? '' : 'unread'}" data-open-notif="${UI.esc(n.id)}" data-route="${UI.esc(n.route)}">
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

          <div class="card">
            <div class="card-header"><h3>Preferensi Pemicu Notifikasi</h3></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
              <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--slate-200);border-radius:8px;cursor:pointer;">
                <span>Pesanan Customer Baru (Input Sales)</span>
                <input type="checkbox" class="ns-chk" data-key="onNewOrder" ${ns.onNewOrder ? 'checked' : ''} />
              </label>
              <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--slate-200);border-radius:8px;cursor:pointer;">
                <span>DO Menunggu Approval Manager</span>
                <input type="checkbox" class="ns-chk" data-key="onPendingApproval" ${ns.onPendingApproval ? 'checked' : ''} />
              </label>
              <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--slate-200);border-radius:8px;cursor:pointer;">
                <span>Barang Siap Kirim dari Gudang</span>
                <input type="checkbox" class="ns-chk" data-key="onWarehouseReady" ${ns.onWarehouseReady ? 'checked' : ''} />
              </label>
              <label style="display:flex;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--slate-200);border-radius:8px;cursor:pointer;">
                <span>POD Selesai &amp; Diterima Customer</span>
                <input type="checkbox" class="ns-chk" data-key="onPodCompleted" ${ns.onPodCompleted ? 'checked' : ''} />
              </label>
            </div>
          </div>
        </div>
      `;

      document.getElementById('notif-read-all').addEventListener('click', () => {
        Store.state.notifications.forEach(n => { n.read = true; });
        Store.commit();
        if (typeof window.refreshTopbarBadges === 'function') window.refreshTopbarBadges();
        render();
      });

      container.querySelectorAll('.ns-chk').forEach(chk => {
        chk.addEventListener('change', () => {
          Store.state.notifSettings[chk.dataset.key] = chk.checked;
          Store.commit();
          UI.toast('Preferensi notifikasi disimpan.', 'success');
        });
      });

      container.querySelectorAll('[data-open-notif]').forEach(el => {
        el.addEventListener('click', () => {
          const n = Store.state.notifications.find(x => x.id === el.dataset.openNotif);
          if (n) { n.read = true; Store.commit(); if (typeof window.refreshTopbarBadges === 'function') window.refreshTopbarBadges(); }
          window.AppRouter.navigate(el.dataset.route);
        });
      });
    }

    render();
  };

  /* ---------- 3. SYSTEM SETTING ---------- */
  window.Pages['settings-system'] = function (container) {
    const canManage = Store.can('settingsManage');
    const c = Store.state.company;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h2>Pengaturan — System Setting</h2>
          <p>Konfigurasi profil perusahaan, format penomoran dokumen DO/SO, metadata cetak, dan reset data demo.</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>Profil Perusahaan &amp; Penomoran</h3></div>
          <div class="card-body">
            <form id="sys-form" class="form-grid">
              <div class="form-group full">
                <label>Nama Perusahaan</label>
                <input name="name" value="${UI.esc(c.name)}" ${canManage ? '' : 'disabled'} required />
              </div>
              <div class="form-group full">
                <label>Alamat Kantor / Gudang</label>
                <textarea name="address" rows="2" ${canManage ? '' : 'disabled'}>${UI.esc(c.address)}</textarea>
              </div>
              <div class="form-group">
                <label>Telepon</label>
                <input name="phone" value="${UI.esc(c.phone)}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Email</label>
                <input name="email" value="${UI.esc(c.email)}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Prefix Nomor SO</label>
                <input name="soPrefix" value="${UI.esc(c.soPrefix)}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Prefix Nomor DO</label>
                <input name="doPrefix" value="${UI.esc(c.doPrefix)}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Tahun Fiskal</label>
                <input name="fiscalYear" type="number" value="${Number(c.fiscalYear)}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>No. Dokumen Cetak DO</label>
                <input name="docNo" value="${UI.esc(c.docNo || 'FR/MK.02.02')}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>No. Revisi Dokumen</label>
                <input name="revNo" value="${UI.esc(c.revNo || '01')}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Tgl. Revisi Dokumen</label>
                <input name="revDate" value="${UI.esc(c.revDate || '10/02/2026')}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group">
                <label>Kota Terbit Surat DO</label>
                <input name="city" value="${UI.esc(c.city || 'Tangerang')}" ${canManage ? '' : 'disabled'} />
              </div>
              <div class="form-group full">
                <label>Tagline Header Cetak DO</label>
                <input name="taglinePrint" value="${UI.esc(c.taglinePrint || 'Selalu lebih baik')}" ${canManage ? '' : 'disabled'} />
              </div>
              ${canManage ? `
                <div class="form-group full" style="margin-top:6px;">
                  <button type="submit" class="btn btn-primary">Simpan System Setting</button>
                </div>
              ` : ''}
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>Pemeliharaan Data Demo</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p style="color:var(--slate-600);font-size:13px;">
              Seluruh perubahan yang Anda buat di aplikasi ini tersimpan otomatis di browser (<code>localStorage</code>). Anda dapat mengembalikan seluruh data transaksi &amp; master ke kondisi awal kapan saja.
            </p>
            <div>
              <button class="btn btn-outline-red" id="reset-demo-btn">Reset Data Demo ke Awal</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const form = document.getElementById('sys-form');
    if (form && canManage) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(form);
        c.name = fd.get('name').trim();
        c.address = fd.get('address').trim();
        c.phone = fd.get('phone').trim();
        c.email = fd.get('email').trim();
        c.soPrefix = fd.get('soPrefix').trim();
        c.doPrefix = fd.get('doPrefix').trim();
        c.fiscalYear = Number(fd.get('fiscalYear')) || 2026;
        c.docNo = (fd.get('docNo') || '').trim() || 'FR/MK.02.02';
        c.revNo = (fd.get('revNo') || '').trim() || '01';
        c.revDate = (fd.get('revDate') || '').trim() || '10/02/2026';
        c.city = (fd.get('city') || '').trim() || 'Tangerang';
        c.taglinePrint = (fd.get('taglinePrint') || '').trim() || 'Selalu lebih baik';
        Store.commit();
        UI.toast('System Setting berhasil disimpan.', 'success');
      });
    }

    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      Store.resetDemo();
      UI.toast('Data demo dikembalikan ke kondisi awal.', 'info');
      window.AppRouter.navigate('dashboard');
    });
  };
})();
