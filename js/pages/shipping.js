/* =========================================================
   PT SYMPHOS ELECTRIC — Pengiriman Module
   Persiapan Barang | Ekspedisi | Tracking | POD (Bukti Terima)
   ========================================================= */

(function () {
  /* ---------- 1. PERSIAPAN BARANG ---------- */
  window.Pages['shipping-prep'] = function (container) {
    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d => d.approvalStatus === 'Approved');

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengiriman — Persiapan Barang</h2>
            <p>Tahap 3 Alur Proses (oleh Gudang/Produksi): Picking, quality control, dan packing barang untuk DO yang telah disetujui.</p>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. DO</th>
                  <th>Customer</th>
                  <th>Daftar Barang</th>
                  <th>Status Gudang</th>
                  <th>Catatan Gudang</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="6" class="empty-state">Belum ada DO yang disetujui untuk disiapkan.</td></tr>` : dos.map(d => {
                  const cust = Store.getCustomer(d.customerId);
                  return `
                    <tr>
                      <td><strong>${UI.esc(d.id)}</strong><br><small style="color:var(--slate-500);">${UI.esc(d.date)}</small></td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(cust.city || cust.category || '-')}</small></td>
                      <td>
                        ${d.items.map(it => {
                          const p = Store.getProduct(it.productId);
                          return `<div style="font-size:12px;">&bull; ${UI.esc(p.name)} (<strong>${it.qty} ${UI.esc(p.unit)}</strong>)</div>`;
                        }).join('')}
                      </td>
                      <td>${UI.statusBadge(d.warehouseStatus)}</td>
                      <td><small style="color:var(--slate-600);">${UI.esc(d.warehouseNotes || '-')}</small></td>
                      <td>
                        ${Store.can('warehouseUpdate') && d.warehouseStatus !== 'Siap Kirim' ? `
                          <button class="btn btn-primary btn-sm" data-prep="${UI.esc(d.id)}">Update Persiapan</button>
                        ` : `<span style="font-size:12px;color:var(--slate-400);">${d.warehouseStatus === 'Siap Kirim' ? 'Selesai Picking' : 'Lihat Saja'}</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-prep]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.prep);
          if (!d) return;
          UI.openModal({
            title: `Persiapan Barang — ${d.id}`,
            bodyHtml: `
              <form id="prep-form" class="form-grid">
                <div class="form-group full">
                  <label>Checklist Barang (${d.items.length} item)</label>
                  <div style="background:var(--slate-50);padding:12px;border-radius:8px;border:1px solid var(--slate-200);">
                    ${d.items.map(it => {
                      const p = Store.getProduct(it.productId);
                      return `
                        <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-weight:500;cursor:pointer;">
                          <input type="checkbox" class="prep-chk" ${d.warehouseChecked ? 'checked' : ''} style="width:auto;" />
                          <span>${UI.esc(p.sku)} — ${UI.esc(p.name)} (<strong>${it.qty} ${UI.esc(p.unit)}</strong>)</span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                </div>
                <div class="form-group full">
                  <label>Status Persiapan Gudang</label>
                  <select name="warehouseStatus">
                    <option value="Menunggu Picking" ${d.warehouseStatus === 'Menunggu Picking' ? 'selected' : ''}>Menunggu Picking</option>
                    <option value="Sedang Disiapkan" ${d.warehouseStatus === 'Sedang Disiapkan' ? 'selected' : ''}>Sedang Disiapkan</option>
                    <option value="Siap Kirim" ${d.warehouseStatus === 'Siap Kirim' ? 'selected' : ''}>Siap Kirim (Lanjut ke Ekspedisi)</option>
                  </select>
                </div>
                <div class="form-group full">
                  <label>Catatan QC / Packing</label>
                  <textarea name="warehouseNotes" rows="2" placeholder="Contoh: Packing kayu selesai, segel utuh.">${UI.esc(d.warehouseNotes)}</textarea>
                </div>
              </form>
            `,
            footerHtml: `
              <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
              <button class="btn btn-primary" id="save-prep-btn">Simpan Status Gudang</button>
            `,
            onMount() {
              document.getElementById('save-prep-btn').addEventListener('click', () => {
                const form = document.getElementById('prep-form');
                const fd = new FormData(form);
                const newStatus = fd.get('warehouseStatus');
                const notes = (fd.get('warehouseNotes') || '').trim();
                const allChecked = Array.from(document.querySelectorAll('.prep-chk')).every(c => c.checked);
                if (newStatus === 'Siap Kirim' && !allChecked) {
                  UI.toast('Centang seluruh checklist barang sebelum menandai Siap Kirim.', 'warning');
                  return;
                }
                d.warehouseStatus = newStatus;
                d.warehouseChecked = allChecked;
                d.warehouseNotes = notes;
                d.trackingLogs.push({
                  time: UI.nowTimestamp(),
                  status: newStatus,
                  note: notes || `Status gudang diperbarui oleh ${Store.currentUser.name}`
                });
                Store.commit();
                if (newStatus === 'Siap Kirim') {
                  Store.pushNotification('Barang Siap Kirim', `${d.id} telah selesai dipacking dan siap dikirim ekspedisi.`, 'shipping-dispatch');
                }
                UI.closeModal();
                UI.toast(`Status gudang ${d.id}: ${newStatus}`, 'success');
                render();
              });
            }
          });
        });
      });
    }

    render();
  };

  /* ---------- 2. EKSPEDISI ---------- */
  window.Pages['shipping-dispatch'] = function (container) {
    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(
        d => d.approvalStatus === 'Approved' && d.warehouseStatus === 'Siap Kirim'
      );

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengiriman — Ekspedisi</h2>
            <p>Tahap 4 Alur Proses (oleh Ekspedisi): Penugasan vendor ekspedisi, armada, driver, dan nomor resi pengiriman.</p>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. DO</th>
                  <th>Tujuan Customer</th>
                  <th>Vendor Ekspedisi</th>
                  <th>Driver / Kendaraan</th>
                  <th>No. Resi / AWB</th>
                  <th>Tgl Kirim &amp; ETA</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="8" class="empty-state">Belum ada DO berstatus Siap Kirim.</td></tr>` : dos.map(d => {
                  const cust = Store.getCustomer(d.customerId);
                  const vnd = d.vendorId ? Store.getVendor(d.vendorId) : null;
                  return `
                    <tr>
                      <td><strong>${UI.esc(d.id)}</strong></td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(cust.city || cust.category || '-')}</small></td>
                      <td>${vnd ? `<strong>${UI.esc(vnd.name)}</strong>` : '<span style="color:var(--slate-400);">Belum Ditugaskan</span>'}</td>
                      <td>${d.driverName ? `${UI.esc(d.driverName)}<br><small>${UI.esc(d.vehicleNo)}</small>` : '-'}</td>
                      <td><code>${UI.esc(d.trackingNumber || '-')}</code></td>
                      <td>${d.shippedDate ? `${UI.esc(d.shippedDate)}<br><small>ETA: ${UI.esc(d.etaDate || '-')}</small>` : '-'}</td>
                      <td>${UI.statusBadge(d.shippingStatus)}</td>
                      <td>
                        ${Store.can('dispatchUpdate') && d.shippingStatus !== 'Selesai' ? `
                          <button class="btn btn-primary btn-sm" data-dispatch="${UI.esc(d.id)}">${d.vendorId ? 'Edit Ekspedisi' : 'Atur Pengiriman'}</button>
                        ` : `<button class="btn btn-secondary btn-sm" data-track="${UI.esc(d.id)}">Tracking</button>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-track]').forEach(b => {
        b.addEventListener('click', () => window.AppRouter.navigate('shipping-tracking'));
      });

      container.querySelectorAll('[data-dispatch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.dispatch);
          if (!d) return;
          UI.openModal({
            title: `Penugasan Ekspedisi — ${d.id}`,
            bodyHtml: `
              <form id="dispatch-form" class="form-grid">
                <div class="form-group full">
                  <label>Pilih Vendor Ekspedisi</label>
                  <select name="vendorId" required>
                    ${Store.state.vendors.filter(v => v.status === 'Aktif').map(v => `<option value="${UI.esc(v.id)}" ${d.vendorId === v.id ? 'selected' : ''}>${UI.esc(v.name)} (${UI.esc(v.type)} - SLA ${v.slaDays}h)</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label>Nama Driver / Kurir</label>
                  <input name="driverName" value="${UI.esc(d.driverName)}" placeholder="Contoh: Slamet Riyadi" required />
                </div>
                <div class="form-group">
                  <label>No. Polisi Kendaraan</label>
                  <input name="vehicleNo" value="${UI.esc(d.vehicleNo)}" placeholder="Contoh: B 9412 SYM" required />
                </div>
                <div class="form-group">
                  <label>No. Resi / Surat Jalan</label>
                  <input name="trackingNumber" value="${UI.esc(d.trackingNumber || 'RESI-' + d.id.slice(-4))}" required />
                </div>
                <div class="form-group">
                  <label>Status Pengiriman</label>
                  <select name="shippingStatus">
                    <option value="Dikirim" ${d.shippingStatus === 'Dikirim' ? 'selected' : ''}>Dikirim (Pickup)</option>
                    <option value="Dalam Perjalanan" ${d.shippingStatus === 'Dalam Perjalanan' ? 'selected' : ''}>Dalam Perjalanan</option>
                    <option value="Tiba di Tujuan" ${d.shippingStatus === 'Tiba di Tujuan' ? 'selected' : ''}>Tiba di Tujuan</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Tanggal Kirim</label>
                  <input type="date" name="shippedDate" value="${UI.esc(d.shippedDate || UI.todayISO())}" required />
                </div>
                <div class="form-group">
                  <label>Estimasi Tiba (ETA)</label>
                  <input type="date" name="etaDate" value="${UI.esc(d.etaDate || UI.todayISO())}" required />
                </div>
              </form>
            `,
            footerHtml: `
              <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
              <button class="btn btn-primary" id="save-dispatch-btn">Simpan &amp; Berangkatkan</button>
            `,
            onMount() {
              document.getElementById('save-dispatch-btn').addEventListener('click', () => {
                const form = document.getElementById('dispatch-form');
                if (!form.reportValidity()) return;
                const fd = new FormData(form);
                d.vendorId = fd.get('vendorId');
                d.driverName = fd.get('driverName').trim();
                d.vehicleNo = fd.get('vehicleNo').trim();
                d.trackingNumber = fd.get('trackingNumber').trim();
                d.shippingStatus = fd.get('shippingStatus');
                d.shippedDate = fd.get('shippedDate');
                d.etaDate = fd.get('etaDate');

                const vnd = Store.getVendor(d.vendorId);
                d.trackingLogs.push({
                  time: UI.nowTimestamp(),
                  status: d.shippingStatus,
                  note: `${vnd.name} (${d.vehicleNo}) - Resi: ${d.trackingNumber}`
                });
                Store.commit();
                Store.pushNotification(
                  'Pengiriman Dijadwalkan',
                  `${d.id} dikirim melalui ${vnd.name} (Resi: ${d.trackingNumber}).`,
                  'shipping-tracking'
                );
                UI.closeModal();
                UI.toast(`Pengiriman ${d.id} diperbarui.`, 'success');
                render();
              });
            }
          });
        });
      });
    }

    render();
  };

  /* ---------- 3. TRACKING PENGIRIMAN ---------- */
  window.Pages['shipping-tracking'] = function (container) {
    let query = '';

    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d => {
        const cust = Store.getCustomer(d.customerId);
        return !query || [d.id, d.trackingNumber, cust.name].join(' ').toLowerCase().includes(query);
      });

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengiriman — Tracking Pengiriman</h2>
            <p>Pantau posisi dan riwayat milestone setiap Delivery Order secara real-time.</p>
          </div>
        </div>

        <div class="card" style="margin-bottom:18px;">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="track-search" class="search-input" placeholder="Cari No. DO, No. Resi, atau nama customer..." value="${UI.esc(query)}" />
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Menampilkan <strong>${dos.length}</strong> pengiriman</span>
          </div>
        </div>

        <div class="grid-2">
          ${dos.length === 0 ? `<div class="card"><div class="empty-state">Tidak ditemukan data tracking.</div></div>` : dos.map(d => {
            const cust = Store.getCustomer(d.customerId);
            const vnd = d.vendorId ? Store.getVendor(d.vendorId) : null;
            return `
              <div class="card">
                <div class="card-header">
                  <div>
                    <h3>${UI.esc(d.id)} &bull; ${UI.esc(cust.name)}</h3>
                    <small style="color:var(--slate-500);">Resi: <code>${UI.esc(d.trackingNumber || '-')}</code> &bull; ${vnd ? UI.esc(vnd.name) : 'Belum ada vendor'}</small>
                  </div>
                  ${UI.statusBadge(d.shippingStatus)}
                </div>
                <div class="card-body">
                  <div class="timeline">
                    ${d.trackingLogs.map((log, i) => `
                      <div class="timeline-item ${i === d.trackingLogs.length - 1 && d.shippingStatus === 'Selesai' ? 'done' : ''}">
                        <div style="font-size:12.5px;font-weight:700;color:var(--slate-800);">${UI.esc(log.status)}</div>
                        <div style="font-size:12px;color:var(--slate-600);">${UI.esc(log.note)}</div>
                        <div style="font-size:11px;color:var(--slate-400);">${UI.esc(log.time)}</div>
                      </div>
                    `).join('')}
                  </div>
                  ${Store.can('dispatchUpdate') && d.vendorId && d.shippingStatus !== 'Selesai' ? `
                    <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--slate-100);display:flex;gap:8px;justify-content:flex-end;">
                      <button class="btn btn-outline-red btn-sm" data-add-log="${UI.esc(d.id)}">+ Update Milestone</button>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      document.getElementById('track-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });

      container.querySelectorAll('[data-add-log]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.addLog);
          if (!d) return;
          UI.openModal({
            title: `Update Tracking — ${d.id}`,
            bodyHtml: `
              <form id="track-log-form" class="form-grid">
                <div class="form-group full">
                  <label>Status Pengiriman</label>
                  <select name="shippingStatus">
                    <option value="Dikirim" ${d.shippingStatus === 'Dikirim' ? 'selected' : ''}>Dikirim</option>
                    <option value="Dalam Perjalanan" ${d.shippingStatus === 'Dalam Perjalanan' ? 'selected' : ''}>Dalam Perjalanan</option>
                    <option value="Tiba di Tujuan" ${d.shippingStatus === 'Tiba di Tujuan' ? 'selected' : ''}>Tiba di Tujuan</option>
                  </select>
                </div>
                <div class="form-group full">
                  <label>Keterangan Lokasi / Milestone</label>
                  <input name="note" placeholder="Contoh: Paket telah tiba di Hub Bekasi / Lokasi proyek" required />
                </div>
              </form>
            `,
            footerHtml: `
              <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
              <button class="btn btn-primary" id="save-track-log">Simpan Log</button>
            `,
            onMount() {
              document.getElementById('save-track-log').addEventListener('click', () => {
                const form = document.getElementById('track-log-form');
                if (!form.reportValidity()) return;
                const fd = new FormData(form);
                d.shippingStatus = fd.get('shippingStatus');
                d.trackingLogs.push({
                  time: UI.nowTimestamp(),
                  status: d.shippingStatus,
                  note: fd.get('note').trim()
                });
                Store.commit();
                UI.closeModal();
                UI.toast('Milestone tracking ditambahkan.', 'success');
                render();
              });
            }
          });
        });
      });
    }

    render();
  };

  /* ---------- 4. POD (BUKTI TERIMA) ---------- */
  window.Pages['shipping-pod'] = function (container) {
    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(
        d => d.approvalStatus === 'Approved' && (d.vendorId || d.shippingStatus === 'Selesai')
      );

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pengiriman — POD (Bukti Terima)</h2>
            <p>Tahap 5 Alur Proses (oleh Admin/Logistics): Pencatatan serah terima barang, tanda tangan penerima, dan foto bukti kirim.</p>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. DO</th>
                  <th>Customer</th>
                  <th>Status Kirim</th>
                  <th>Penerima &amp; Waktu POD</th>
                  <th>Kondisi Barang</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="6" class="empty-state">Belum ada DO yang masuk tahap pengiriman / POD.</td></tr>` : dos.map(d => {
                  const cust = Store.getCustomer(d.customerId);
                  return `
                    <tr>
                      <td><strong>${UI.esc(d.id)}</strong><br><small style="color:var(--slate-500);">Resi: ${UI.esc(d.trackingNumber || '-')}</small></td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(cust.city || cust.category || '-')}</small></td>
                      <td>${UI.statusBadge(d.shippingStatus)}</td>
                      <td>${d.pod ? `<strong>${UI.esc(d.pod.receiverName)}</strong><br><small style="color:var(--slate-500);">${UI.esc(d.pod.receivedAt)}</small>` : '<span style="color:var(--slate-400);">Belum ada POD</span>'}</td>
                      <td>${d.pod ? `<span class="badge badge-green">${UI.esc(d.pod.condition)}</span>` : '-'}</td>
                      <td>
                        <div class="td-actions">
                          ${d.pod ? `<button class="btn btn-secondary btn-sm" data-view-pod="${UI.esc(d.id)}">Lihat POD</button>` : ''}
                          ${!d.pod && Store.can('podUpload') ? `<button class="btn btn-primary btn-sm" data-upload-pod="${UI.esc(d.id)}">Input POD</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-view-pod]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.viewPod);
          if (!d || !d.pod) return;
          UI.openModal({
            title: `Bukti Terima (POD) — ${d.id}`,
            bodyHtml: `
              <div style="display:flex;flex-direction:column;gap:12px;font-size:13px;">
                <div><strong>Customer:</strong> ${UI.esc(Store.getCustomer(d.customerId).name)}</div>
                <div><strong>Diterima Oleh:</strong> ${UI.esc(d.pod.receiverName)}</div>
                <div><strong>Waktu Terima:</strong> ${UI.esc(d.pod.receivedAt)}</div>
                <div><strong>Kondisi:</strong> <span class="badge badge-green">${UI.esc(d.pod.condition)}</span></div>
                <div><strong>Catatan:</strong> ${UI.esc(d.pod.notes || '-')}</div>
                ${d.pod.signatureData ? `
                  <div>
                    <strong>Tanda Tangan Penerima:</strong>
                    <div style="border:1px solid var(--slate-200);border-radius:8px;padding:8px;margin-top:6px;background:#fff;">
                      <img src="${d.pod.signatureData}" alt="Tanda tangan penerima" style="max-height:130px;" />
                    </div>
                  </div>` : ''}
                ${d.pod.photoData ? `
                  <div>
                    <strong>Foto Bukti Terima:</strong>
                    <div style="margin-top:6px;"><img src="${d.pod.photoData}" alt="Foto POD" style="max-width:100%;max-height:240px;border-radius:8px;border:1px solid var(--slate-200);" /></div>
                  </div>` : `<div style="color:var(--slate-500);">Lampiran file: ${UI.esc(d.pod.photoName || 'Terverifikasi')}</div>`}
              </div>
            `,
            footerHtml: `<button class="btn btn-primary" onclick="UI.closeModal()">Tutup</button>`
          });
        });
      });

      container.querySelectorAll('[data-upload-pod]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.uploadPod);
          if (!d) return;
          let photoData = null;
          let photoName = '';

          UI.openModal({
            title: `Input POD (Bukti Terima) — ${d.id}`,
            bodyHtml: `
              <form id="pod-form" class="form-grid">
                <div class="form-group">
                  <label>Nama Penerima di Lokasi</label>
                  <input name="receiverName" required placeholder="Contoh: Bpk. Ahmad (Logistik Proyek)" />
                </div>
                <div class="form-group">
                  <label>Kondisi Barang</label>
                  <select name="condition">
                    <option value="Baik & Lengkap">Baik &amp; Lengkap</option>
                    <option value="Baik (Parsial)">Baik (Parsial)</option>
                    <option value="Ada Catatan Kerusakan">Ada Catatan Kerusakan</option>
                  </select>
                </div>
                <div class="form-group full">
                  <label>Tanda Tangan Digital Penerima</label>
                  <div class="signature-box">
                    <canvas id="sig-canvas" width="580" height="140"></canvas>
                  </div>
                  <div style="display:flex;justify-content:flex-end;margin-top:4px;">
                    <button type="button" class="btn-link" id="clear-sig-btn">Hapus Tanda Tangan</button>
                  </div>
                </div>
                <div class="form-group full">
                  <label>Upload Foto Bukti Terima (Opsional)</label>
                  <input type="file" id="pod-photo-input" accept="image/*" />
                </div>
                <div class="form-group full">
                  <label>Catatan Serah Terima</label>
                  <textarea name="notes" rows="2" placeholder="Catatan penerimaan barang..."></textarea>
                </div>
              </form>
            `,
            footerHtml: `
              <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
              <button class="btn btn-success" id="save-pod-btn">Simpan POD &amp; Selesaikan DO</button>
            `,
            onMount() {
              const canvas = document.getElementById('sig-canvas');
              const ctx = canvas.getContext('2d');
              ctx.strokeStyle = '#0F172A';
              ctx.lineWidth = 2.2;
              ctx.lineCap = 'round';
              let drawing = false;
              let hasStroke = false;

              function getPos(ev) {
                const rect = canvas.getBoundingClientRect();
                const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
                const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
                return {
                  x: (clientX - rect.left) * (canvas.width / rect.width),
                  y: (clientY - rect.top) * (canvas.height / rect.height)
                };
              }

              const start = ev => { drawing = true; hasStroke = true; const p = getPos(ev); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
              const move = ev => { if (!drawing) return; ev.preventDefault(); const p = getPos(ev); ctx.lineTo(p.x, p.y); ctx.stroke(); };
              const end = () => { drawing = false; };

              canvas.addEventListener('mousedown', start);
              canvas.addEventListener('mousemove', move);
              window.addEventListener('mouseup', end);
              canvas.addEventListener('touchstart', start, { passive: false });
              canvas.addEventListener('touchmove', move, { passive: false });
              canvas.addEventListener('touchend', end);

              document.getElementById('clear-sig-btn').addEventListener('click', () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                hasStroke = false;
              });

              document.getElementById('pod-photo-input').addEventListener('change', e => {
                const file = e.target.files[0];
                if (!file) return;
                photoName = file.name;
                const reader = new FileReader();
                reader.onload = () => { photoData = reader.result; };
                reader.readAsDataURL(file);
              });

              document.getElementById('save-pod-btn').addEventListener('click', () => {
                const form = document.getElementById('pod-form');
                if (!form.reportValidity()) return;
                const fd = new FormData(form);
                d.shippingStatus = 'Selesai';
                d.pod = {
                  receiverName: fd.get('receiverName').trim(),
                  receivedAt: UI.nowTimestamp(),
                  condition: fd.get('condition'),
                  notes: (fd.get('notes') || '').trim(),
                  signatureData: hasStroke ? canvas.toDataURL('image/png') : null,
                  photoData,
                  photoName: photoName || 'pod_verified.png'
                };
                d.trackingLogs.push({
                  time: UI.nowTimestamp(),
                  status: 'Selesai (POD)',
                  note: `Diterima oleh ${d.pod.receiverName} (${d.pod.condition})`
                });
                Store.commit();
                Store.pushNotification(
                  'POD Selesai Dicatat',
                  `${d.id} telah selesai dan diterima oleh ${d.pod.receiverName}.`,
                  'shipping-pod'
                );
                UI.closeModal();
                UI.toast(`POD ${d.id} tersimpan. Status DO: Selesai!`, 'success');
                render();
              });
            }
          });
        });
      });
    }

    render();
  };
})();
