/* =========================================================
   PT SYMPHOS ELECTRIC — Pesanan & DO Module
   Pesanan Customer | Delivery Order (DO) | Approval DO
   ========================================================= */

(function () {
  function defaultPrintMeta(orderOrDo) {
    const sls = Store.getSales(orderOrDo.salesId);
    return {
      deliveryType: 'KIRIM',
      poNumber: '-',
      scheduleText: `${UI.formatIndoDate(orderOrDo.shippedDate || orderOrDo.date)}`,
      nsk: '',
      nsp: '',
      packing: {
        petiKayu: true,
        palet: false,
        wrapping: true,
        onTruck: false,
        penurunan: false,
        note: '(plus terpal + wrapping plastic after terpal)'
      },
      paymentNote: 'PAYMENT SESUAI PO / KONTRAK',
      specialNoticePage2: '** PENGAMBILAN TRAFO ARMADA WAJIB BAK TERBUKA SAMPING **',
      signers: {
        dibuat: 'VELDA',
        diketahui: sls.name !== '-' ? sls.name.toUpperCase() : '',
        diperiksa: '',
        disetujui: 'HANIKE ADISTA PUTRI'
      }
    };
  }

  function convertOrderToDO(order) {
    if (!Store.can('doCreate')) {
      UI.toast('Anda tidak memiliki izin membuat DO.', 'error');
      return;
    }
    const prefix = Store.state.company.doPrefix || 'DO-2026-';
    const doId = Store.nextId(prefix, Store.state.deliveryOrders, 4);
    const newDO = {
      id: doId,
      orderId: order.id,
      date: UI.todayISO(),
      customerId: order.customerId,
      salesId: order.salesId,
      approvalStatus: 'Pending Approval',
      approvedBy: null,
      approvedAt: null,
      approvalNotes: '',
      warehouseStatus: 'Menunggu Approval',
      warehouseChecked: false,
      warehouseNotes: '',
      shippingStatus: 'Belum Dikirim',
      vendorId: null,
      driverName: '',
      vehicleNo: '',
      trackingNumber: '',
      shippedDate: '',
      etaDate: '',
      pod: null,
      trackingLogs: [
        { time: UI.nowTimestamp(), status: 'DO Dibuat', note: `Dibuat oleh ${Store.currentUser.name} dari ${order.id}` }
      ],
      items: JSON.parse(JSON.stringify(order.items)),
      printMeta: defaultPrintMeta(order)
    };
    Store.state.deliveryOrders.unshift(newDO);
    order.status = 'Converted to DO';
    Store.commit();
    Store.pushNotification(
      'DO Baru Menunggu Approval',
      `${doId} untuk ${Store.getCustomer(order.customerId).name} siap direview.`,
      'orders-approval'
    );
    UI.toast(`Delivery Order ${doId} berhasil dibuat!`, 'success');
  }

  function symphosSwirlSvg() {
    return `
      <svg viewBox="0 0 80 80" width="60" height="60" aria-hidden="true">
        <path d="M46 10 C22 10, 14 26, 26 36 C34 43, 44 43, 38 56 C35 62, 26 66, 18 65 C30 72, 52 70, 56 54 C60 40, 44 34, 36 27 C31 22, 36 15, 46 10 Z" fill="#1F2937"/>
        <path d="M56 16 C40 12, 30 22, 38 31 C45 38, 60 41, 56 58 C53 66, 44 71, 34 72 C52 74, 68 62, 66 44 C64 31, 52 25, 56 16 Z" fill="#9CA3AF" opacity="0.85"/>
      </svg>
    `;
  }

  function renderISODocHeader(pageNum, totalPages) {
    const comp = Store.state.company;
    return `
      <table class="do-iso-table">
        <tr>
          <td rowspan="3" class="do-iso-logo">${symphosSwirlSvg()}</td>
          <td colspan="2" class="do-iso-title">
            <small>FORMULIR</small>
            DELIVERY ORDER INTERNAL
          </td>
        </tr>
        <tr>
          <td>No. Dokumen &nbsp;&nbsp;: <strong>${UI.esc(comp.docNo || 'FR/MK.02.02')}</strong></td>
          <td>Tgl. Revisi &nbsp;: ${UI.esc(comp.revDate || '10/02/2026')}</td>
        </tr>
        <tr>
          <td>No. Revisi &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ${UI.esc(comp.revNo || '01')}</td>
          <td>Halaman &nbsp;&nbsp;: ${pageNum} / ${totalPages}</td>
        </tr>
      </table>
      <div class="do-tagline">${UI.esc(comp.taglinePrint || 'Selalu lebih baik')}</div>
    `;
  }

  function renderChk(checked, label) {
    return `<span class="do-chk-item"><span class="do-chk-box">${checked ? '&#10003;' : ''}</span><span>${UI.esc(label)}</span></span>`;
  }

  function renderTembusan() {
    return `
      <div class="do-tembusan">
        <div>TEMBUSAN</div>
        <ul>
          <li>PPIC + GUDANG <em>(Salinan)</em></li>
          <li>PURCHASING <em>(Salinan)</em></li>
          <li>QC <em>(Salinan)</em></li>
        </ul>
      </div>
    `;
  }

  function showDODetailModal(d) {
    if (!d.printMeta) {
      d.printMeta = defaultPrintMeta(d);
    }
    const cust = Store.getCustomer(d.customerId);
    const comp = Store.state.company;

    function buildPaperHtml() {
      const pm = d.printMeta;
      const pk = pm.packing || {};
      const sg = pm.signers || {};
      const cityDate = `${UI.esc(comp.city || 'Tangerang')}, ${UI.formatIndoDate(d.date)}`;

      return `
        <!-- HALAMAN 1 -->
        <div class="do-page">
          <div>
            ${renderISODocHeader(1, 2)}
            <div class="do-city-date">${cityDate}</div>

            <div class="do-doc-heading">
              <h2>DELIVERY ORDER INTERNAL</h2>
              <div class="do-num-line">DO: ${UI.esc(d.id)}</div>
            </div>

            <div class="do-meta-grid">
              <div class="do-meta-left">
                <div class="do-field-gap">
                  <div>Nama PT:</div>
                  <strong>${UI.esc(cust.name.toUpperCase())}</strong>
                </div>
                <div class="do-field-gap">
                  <div><em>Tanggal Pengiriman :</em></div>
                  <div>${UI.nl2br(pm.scheduleText || UI.formatIndoDate(d.shippedDate || d.date))}</div>
                </div>
                <div class="do-chk-row" style="margin:8px 0;">
                  ${renderChk(pm.deliveryType === 'KIRIM', 'KIRIM')}
                  ${renderChk(pm.deliveryType === 'DIAMBIL', 'DIAMBIL')}
                </div>
                <div class="do-field-gap">
                  <div><strong>No SO</strong></div>
                  <div>${UI.esc(d.orderId)}</div>
                </div>
                <div class="do-field-gap">
                  <div><strong>Nomor PO/Kontrak :</strong></div>
                  <div>${UI.esc(pm.poNumber || '-')}</div>
                </div>
              </div>

              <div>
                <table class="do-nsk-table">
                  <thead>
                    <tr>
                      <th style="width:50%;">NSK</th>
                      <th style="width:50%;">NSP</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>${UI.nl2br(pm.nsk || '')}</td>
                      <td>${UI.nl2br(pm.nsp || '')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="do-chk-row">
              ${renderChk(Boolean(pk.petiKayu), 'PETI KAYU')}
              ${renderChk(Boolean(pk.palet), 'PALET')}
              ${renderChk(Boolean(pk.wrapping), 'WRAPPING')}
              ${renderChk(Boolean(pk.onTruck), 'On Truck')}
              ${renderChk(Boolean(pk.penurunan), 'Penurunan')}
            </div>
            ${pk.note ? `<div style="font-size:9.5pt;margin-bottom:8px;">${UI.esc(pk.note)}</div>` : ''}

            <div style="font-size:10pt;margin-top:4px;">Harap diterima barang-barang di bawah ini :</div>

            <table class="do-items-table">
              <thead>
                <tr>
                  <th class="col-no">NO</th>
                  <th>NAMA PRODUCT</th>
                  <th class="col-qty">QTY</th>
                  <th class="col-note">CATATAN</th>
                </tr>
              </thead>
              <tbody>
                ${d.items.map((it, idx) => {
                  const p = Store.getProduct(it.productId);
                  return `
                    <tr>
                      <td class="col-no">${idx + 1}.</td>
                      <td>
                        <strong>${UI.esc(p.name)}</strong>
                        ${p.spec ? `<div style="margin-top:3px;font-size:9pt;line-height:1.35;">${UI.nl2br(p.spec)}</div>` : ''}
                      </td>
                      <td class="col-qty">${UI.formatNum(it.qty)}</td>
                      ${idx === 0 ? `<td class="col-note" rowspan="${d.items.length}">${UI.nl2br(pm.paymentNote || '')}</td>` : ''}
                    </tr>
                  `;
                }).join('')}
                <tr>
                  <td colspan="4" class="do-ship-dest">
                    Di kirim ke ${UI.esc(cust.address || '-')}${cust.city ? ', ' + UI.esc(cust.city) : ''}
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="do-notices">
              <div>** ANGKUTAN DI HARUSKAN MEMILIKI STNK DAN SURAT IJIN MENGEMUDI YANG MASIH BERLAKU**</div>
              <div>** DELIVERY ORDER WAJIB DIBAWA PADA SAAT PENGAMBILAN BARANG**</div>
            </div>
          </div>

          ${renderTembusan()}
        </div>

        <!-- HALAMAN 2 -->
        <div class="do-page">
          <div>
            ${renderISODocHeader(2, 2)}

            <div class="do-notices" style="margin:18px 0 8px;">
              <div>${UI.esc(pm.specialNoticePage2 || '** PENGAMBILAN TRAFO ARMADA WAJIB BAK TERBUKA SAMPING **')}</div>
            </div>

            <table class="do-sign-table">
              <thead>
                <tr>
                  <th>DIBUAT</th>
                  <th>DIKETAHUI</th>
                  <th>DIPERIKSA</th>
                  <th>DISETUJUI</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="do-sign-space"></td>
                  <td class="do-sign-space"></td>
                  <td class="do-sign-space"></td>
                  <td class="do-sign-space">
                    ${d.approvalStatus === 'Approved' ? `<span style="font-size:8pt;color:#166534;border:1px solid #16A34A;padding:2px 6px;border-radius:4px;font-weight:700;">APPROVED<br>${UI.esc(d.approvedAt || '')}</span>` : ''}
                  </td>
                </tr>
                <tr>
                  <td class="do-sign-footer">
                    ${sg.dibuat ? `<span class="do-sign-name">${UI.esc(sg.dibuat)}</span>` : ''}
                    ADMIN MARKETING
                  </td>
                  <td class="do-sign-footer">
                    ${sg.diketahui ? `<span class="do-sign-name">${UI.esc(sg.diketahui)}</span>` : ''}
                    SALES MARKETING
                  </td>
                  <td class="do-sign-footer">
                    ${sg.diperiksa ? `<span class="do-sign-name">${UI.esc(sg.diperiksa)}</span>` : ''}
                    FINANCE
                  </td>
                  <td class="do-sign-footer">
                    ${sg.disetujui ? `<span class="do-sign-name">${UI.esc(sg.disetujui)}</span>` : ''}
                    DIREKTUR MARKETING
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="do-received-wrap">
              <div class="do-received-title">DITERIMA OLEH</div>
              <div class="do-received-boxes">
                <div class="do-received-box">
                  ${d.pod && d.pod.signatureData ? `<img src="${d.pod.signatureData}" alt="TTD Penerima" style="max-height:70px;max-width:100%;" />` : ''}
                  ${d.pod ? `<div style="font-weight:700;">${UI.esc(d.pod.receiverName)}</div><div style="color:#4B5563;">${UI.esc(d.pod.receivedAt)}</div>` : ''}
                </div>
                <div class="do-received-box"></div>
              </div>
            </div>
          </div>

          ${renderTembusan()}
        </div>
      `;
    }

    const pm = d.printMeta;
    const pk = pm.packing || {};
    const sg = pm.signers || {};

    UI.openModal({
      title: `Format Cetak Delivery Order Internal (${comp.docNo || 'FR/MK.02.02'}) — ${d.id}`,
      size: 'xl',
      bodyHtml: `
        <div id="do-print-root">
          <div class="do-editor-panel no-print">
            <div class="do-editor-header">
              <div>
                <strong style="font-size:13.5px;color:var(--slate-900);">Sesuaikan Data Cetak DO Internal (Otomatis Tersimpan)</strong>
                <div style="font-size:11.5px;color:var(--slate-500);">Edit keterangan di bawah ini untuk memperbarui pratinjau 2 halaman A4 sebelum mencetak.</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btn-print-do-now">Cetak DO (2 Halaman A4)</button>
            </div>

            <div class="do-editor-grid" style="margin-bottom:10px;">
              <div class="form-group">
                <label>Nomor PO / Kontrak</label>
                <input id="pm-po" value="${UI.esc(pm.poNumber || '')}" placeholder="PO-2600979 TGL 23 JULI 2026" />
              </div>
              <div class="form-group">
                <label>NSK (Serial Number)</label>
                <textarea id="pm-nsk" rows="2" placeholder="26ABYJ00001,&#10;26ABYJ00002">${UI.esc(pm.nsk || '')}</textarea>
              </div>
              <div class="form-group">
                <label>NSP</label>
                <textarea id="pm-nsp" rows="2" placeholder="-">${UI.esc(pm.nsp || '')}</textarea>
              </div>
              <div class="form-group">
                <label>Jadwal / Tanggal Pengiriman</label>
                <textarea id="pm-schedule" rows="2">${UI.esc(pm.scheduleText || '')}</textarea>
              </div>
              <div class="form-group">
                <label>Catatan Pembayaran (Kolom CATATAN)</label>
                <textarea id="pm-payment" rows="2">${UI.esc(pm.paymentNote || '')}</textarea>
              </div>
              <div class="form-group">
                <label>Catatan Halaman 2 (Armada / Khusus)</label>
                <textarea id="pm-notice2" rows="2">${UI.esc(pm.specialNoticePage2 || '')}</textarea>
              </div>
            </div>

            <div class="do-editor-grid" style="margin-bottom:10px;grid-template-columns:repeat(4,minmax(0,1fr));">
              <div class="form-group">
                <label>Dibuat (Admin Marketing)</label>
                <input id="pm-sig-dibuat" value="${UI.esc(sg.dibuat || '')}" />
              </div>
              <div class="form-group">
                <label>Diketahui (Sales Marketing)</label>
                <input id="pm-sig-diketahui" value="${UI.esc(sg.diketahui || '')}" />
              </div>
              <div class="form-group">
                <label>Diperiksa (Finance)</label>
                <input id="pm-sig-diperiksa" value="${UI.esc(sg.diperiksa || '')}" />
              </div>
              <div class="form-group">
                <label>Disetujui (Direktur Marketing)</label>
                <input id="pm-sig-disetujui" value="${UI.esc(sg.disetujui || '')}" />
              </div>
            </div>

            <div class="do-editor-checks">
              <span style="font-size:11.5px;font-weight:700;color:var(--slate-500);">METODE:</span>
              <label><input type="radio" name="pm-dtype" value="KIRIM" ${pm.deliveryType === 'KIRIM' ? 'checked' : ''} /> KIRIM</label>
              <label><input type="radio" name="pm-dtype" value="DIAMBIL" ${pm.deliveryType === 'DIAMBIL' ? 'checked' : ''} /> DIAMBIL</label>
              <span style="color:var(--slate-300);">|</span>
              <span style="font-size:11.5px;font-weight:700;color:var(--slate-500);">PACKING:</span>
              <label><input type="checkbox" id="pm-pk-peti" ${pk.petiKayu ? 'checked' : ''} /> PETI KAYU</label>
              <label><input type="checkbox" id="pm-pk-palet" ${pk.palet ? 'checked' : ''} /> PALET</label>
              <label><input type="checkbox" id="pm-pk-wrap" ${pk.wrapping ? 'checked' : ''} /> WRAPPING</label>
              <label><input type="checkbox" id="pm-pk-truck" ${pk.onTruck ? 'checked' : ''} /> On Truck</label>
              <label><input type="checkbox" id="pm-pk-turun" ${pk.penurunan ? 'checked' : ''} /> Penurunan</label>
              <input id="pm-pk-note" style="flex:1;min-width:200px;padding:4px 8px;border:1px solid var(--slate-300);border-radius:6px;font-size:12px;" value="${UI.esc(pk.note || '')}" placeholder="Catatan packing..." />
            </div>
          </div>

          <div class="do-paper-wrap" id="do-paper-preview">
            ${buildPaperHtml()}
          </div>
        </div>
      `,
      footerHtml: `
        <button class="btn btn-secondary" onclick="UI.closeModal()">Tutup</button>
        <button class="btn btn-primary" id="btn-print-do-footer">Cetak DO (2 Halaman A4)</button>
      `,
      onMount() {
        document.body.classList.add('do-modal-open');

        function syncAndRefresh() {
          d.printMeta.poNumber = document.getElementById('pm-po').value;
          d.printMeta.nsk = document.getElementById('pm-nsk').value;
          d.printMeta.nsp = document.getElementById('pm-nsp').value;
          d.printMeta.scheduleText = document.getElementById('pm-schedule').value;
          d.printMeta.paymentNote = document.getElementById('pm-payment').value;
          d.printMeta.specialNoticePage2 = document.getElementById('pm-notice2').value;
          d.printMeta.deliveryType = document.querySelector('input[name="pm-dtype"]:checked')?.value || 'KIRIM';
          d.printMeta.packing = {
            petiKayu: document.getElementById('pm-pk-peti').checked,
            palet: document.getElementById('pm-pk-palet').checked,
            wrapping: document.getElementById('pm-pk-wrap').checked,
            onTruck: document.getElementById('pm-pk-truck').checked,
            penurunan: document.getElementById('pm-pk-turun').checked,
            note: document.getElementById('pm-pk-note').value
          };
          d.printMeta.signers = {
            dibuat: document.getElementById('pm-sig-dibuat').value,
            diketahui: document.getElementById('pm-sig-diketahui').value,
            diperiksa: document.getElementById('pm-sig-diperiksa').value,
            disetujui: document.getElementById('pm-sig-disetujui').value
          };
          Store.commit();
          document.getElementById('do-paper-preview').innerHTML = buildPaperHtml();
        }

        document.querySelectorAll('#do-print-root input, #do-print-root textarea').forEach(el => {
          el.addEventListener('input', syncAndRefresh);
          el.addEventListener('change', syncAndRefresh);
        });

        const triggerPrint = () => {
          syncAndRefresh();
          window.print();
        };
        document.getElementById('btn-print-do-now').addEventListener('click', triggerPrint);
        document.getElementById('btn-print-do-footer').addEventListener('click', triggerPrint);
      }
    });
  }

  window.openDOPrintModal = showDODetailModal;

  /* ---------- 1. PESANAN CUSTOMER ---------- */
  window.Pages['orders-customer'] = function (container) {
    let query = '';
    let statusFilter = 'ALL';

    function render() {
      const orders = Store.filterOwned(Store.state.orders).filter(o => {
        const cust = Store.getCustomer(o.customerId);
        const matchQ = !query || [o.id, cust.name, o.notes].join(' ').toLowerCase().includes(query);
        const matchS = statusFilter === 'ALL' || o.status === statusFilter;
        return matchQ && matchS;
      });

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pesanan &amp; DO — Pesanan Customer</h2>
            <p>Tahap 1 Alur Proses: Input dan kelola pesanan customer sebelum diproses menjadi Delivery Order.</p>
          </div>
          <div class="page-actions">
            ${Store.can('orderCreate') ? `<button class="btn btn-primary" id="btn-new-order">+ Input Pesanan Customer</button>` : `<span class="badge badge-gray">Mode Lihat Saja</span>`}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="order-search" class="search-input" placeholder="Cari No. SO, nama customer, catatan..." value="${UI.esc(query)}" />
              <select id="order-status" class="filter-select">
                <option value="ALL">Semua Status</option>
                <option value="Draft" ${statusFilter === 'Draft' ? 'selected' : ''}>Draft</option>
                <option value="Confirmed" ${statusFilter === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="Converted to DO" ${statusFilter === 'Converted to DO' ? 'selected' : ''}>Converted to DO</option>
              </select>
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Menampilkan <strong>${orders.length}</strong> pesanan</span>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. Pesanan (SO)</th>
                  <th>Tanggal</th>
                  <th>Customer</th>
                  <th>Sales</th>
                  <th>Item</th>
                  <th>Total Qty</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${orders.length === 0 ? `<tr><td colspan="8" class="empty-state">Belum ada pesanan customer.</td></tr>` : orders.map(o => {
                  const cust = Store.getCustomer(o.customerId);
                  const sls = Store.getSales(o.salesId);
                  const totalQty = Store.calcItemsQty(o.items);
                  return `
                    <tr>
                      <td><strong>${UI.esc(o.id)}</strong></td>
                      <td>${UI.esc(o.date)}</td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(o.notes)}</small></td>
                      <td>${UI.esc(sls.name)}</td>
                      <td>${o.items.length} jenis</td>
                      <td><strong>${UI.formatNum(totalQty)} unit</strong></td>
                      <td>${UI.statusBadge(o.status)}</td>
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-secondary btn-sm" data-view-order="${UI.esc(o.id)}">Detail</button>
                          ${o.status !== 'Converted to DO' && Store.can('doCreate') ? `<button class="btn btn-primary btn-sm" data-to-do="${UI.esc(o.id)}">Buat DO</button>` : ''}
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

      document.getElementById('order-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      document.getElementById('order-status').addEventListener('change', e => {
        statusFilter = e.target.value;
        render();
      });

      const newBtn = document.getElementById('btn-new-order');
      if (newBtn) newBtn.addEventListener('click', openNewOrderModal);

      container.querySelectorAll('[data-to-do]').forEach(btn => {
        btn.addEventListener('click', () => {
          const order = Store.state.orders.find(x => x.id === btn.dataset.toDo);
          if (order) {
            convertOrderToDO(order);
            render();
          }
        });
      });

      container.querySelectorAll('[data-view-order]').forEach(btn => {
        btn.addEventListener('click', () => {
          const o = Store.state.orders.find(x => x.id === btn.dataset.viewOrder);
          if (!o) return;
          const cust = Store.getCustomer(o.customerId);
          const sls = Store.getSales(o.salesId);
          UI.openModal({
            title: `Detail Pesanan ${o.id}`,
            bodyHtml: `
              <div style="margin-bottom:14px;font-size:13px;">
                <div><strong>Customer:</strong> ${UI.esc(cust.name)}${cust.city ? ` (${UI.esc(cust.city)})` : ''}</div>
                <div><strong>Sales:</strong> ${UI.esc(sls.name)} &bull; <strong>Tanggal:</strong> ${UI.esc(o.date)} &bull; ${UI.statusBadge(o.status)}</div>
                <div style="color:var(--slate-500);margin-top:4px;">Catatan: ${UI.esc(o.notes || '-')}</div>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>SKU</th><th>Produk</th><th>Qty</th></tr></thead>
                  <tbody>
                    ${o.items.map(it => {
                      const p = Store.getProduct(it.productId);
                      return `<tr><td><code>${UI.esc(p.sku)}</code></td><td>${UI.esc(p.name)}</td><td><strong>${it.qty} ${UI.esc(p.unit)}</strong></td></tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
              <div style="text-align:right;margin-top:12px;font-size:14px;">
                Total Qty Pesanan: <strong style="color:var(--red-primary);">${UI.formatNum(Store.calcItemsQty(o.items))} unit</strong>
              </div>
            `,
            footerHtml: `<button class="btn btn-primary" onclick="UI.closeModal()">Tutup</button>`
          });
        });
      });
    }

    function openNewOrderModal() {
      const ownSalesId = Store.isOwnDataOnly() ? Store.currentUser.salesId : Store.state.salesTeam[0]?.id;
      const draftItems = [{ productId: Store.state.products[0]?.id || '', qty: 1 }];

      function renderItemsHtml() {
        return draftItems.map((it, idx) => {
          const prod = Store.getProduct(it.productId);
          return `
            <div style="display:grid;grid-template-columns:2fr 90px 80px 40px;gap:8px;align-items:center;margin-bottom:8px;">
              <select class="item-prod" data-idx="${idx}">
                ${Store.state.products.map(p => `<option value="${UI.esc(p.id)}" ${p.id === it.productId ? 'selected' : ''}>${UI.esc(p.name)} (${UI.esc(p.sku)})</option>`).join('')}
              </select>
              <input type="number" min="1" class="item-qty" data-idx="${idx}" value="${it.qty}" />
              <div style="font-weight:600;font-size:12.5px;color:var(--slate-600);">${UI.esc(prod.unit)}</div>
              <button type="button" class="btn-icon-ghost item-del" data-idx="${idx}" title="Hapus Baris">&times;</button>
            </div>
          `;
        }).join('');
      }

      UI.openModal({
        title: 'Input Pesanan Customer Baru',
        size: 'lg',
        bodyHtml: `
          <form id="new-order-form" class="form-grid">
            <div class="form-group">
              <label>Customer</label>
              <select name="customerId" required>
                ${Store.state.customers.filter(c => c.status === 'Aktif').map(c => `<option value="${UI.esc(c.id)}">${UI.esc(c.name)} (${UI.esc(c.code)}${c.city ? ' • ' + UI.esc(c.city) : ''})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Sales Executive</label>
              <select name="salesId" ${Store.isOwnDataOnly() ? 'disabled' : ''}>
                ${Store.state.salesTeam.map(s => `<option value="${UI.esc(s.id)}" ${s.id === ownSalesId ? 'selected' : ''}>${UI.esc(s.name)} (${UI.esc(s.area)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Tanggal Pesanan</label>
              <input type="date" name="date" value="${UI.todayISO()}" required />
            </div>
            <div class="form-group">
              <label>Status Awal</label>
              <select name="status">
                <option value="Confirmed">Confirmed (Siap Dibuatkan DO)</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Daftar Produk / Barang</label>
              <div id="order-items-box" style="background:var(--slate-50);padding:12px;border-radius:8px;border:1px solid var(--slate-200);"></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                <button type="button" class="btn btn-secondary btn-sm" id="add-order-item">+ Tambah Baris Produk</button>
                <div style="font-size:14px;">Total Qty: <strong id="order-live-total" style="color:var(--red-primary);">0 unit</strong></div>
              </div>
            </div>
            <div class="form-group full">
              <label>Catatan Pengiriman / Proyek</label>
              <textarea name="notes" rows="2" placeholder="Contoh: Pengiriman tahap 1 ke lokasi proyek..."></textarea>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
          <button class="btn btn-primary" id="save-new-order-btn">Simpan Pesanan Customer</button>
        `,
        onMount() {
          function refreshItems() {
            const box = document.getElementById('order-items-box');
            box.innerHTML = renderItemsHtml();
            let totalQty = 0;
            draftItems.forEach(it => {
              totalQty += Number(it.qty) || 0;
            });
            document.getElementById('order-live-total').textContent = UI.formatNum(totalQty) + ' unit';

            box.querySelectorAll('.item-prod').forEach(sel => {
              sel.addEventListener('change', e => {
                draftItems[Number(e.target.dataset.idx)].productId = e.target.value;
                refreshItems();
              });
            });
            box.querySelectorAll('.item-qty').forEach(inp => {
              inp.addEventListener('input', e => {
                draftItems[Number(e.target.dataset.idx)].qty = Math.max(1, Number(e.target.value) || 1);
                refreshItems();
              });
            });
            box.querySelectorAll('.item-del').forEach(btn => {
              btn.addEventListener('click', e => {
                if (draftItems.length > 1) {
                  draftItems.splice(Number(e.target.dataset.idx), 1);
                  refreshItems();
                }
              });
            });
          }

          refreshItems();
          document.getElementById('add-order-item').addEventListener('click', () => {
            draftItems.push({ productId: Store.state.products[0]?.id || '', qty: 1 });
            refreshItems();
          });

          document.getElementById('save-new-order-btn').addEventListener('click', () => {
            const form = document.getElementById('new-order-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const prefix = Store.state.company.soPrefix || 'SO-2026-';
            const newId = Store.nextId(prefix, Store.state.orders, 4);
            const salesId = Store.isOwnDataOnly() ? Store.currentUser.salesId : fd.get('salesId');

            const orderObj = {
              id: newId,
              date: fd.get('date'),
              customerId: fd.get('customerId'),
              salesId,
              status: fd.get('status'),
              notes: (fd.get('notes') || '').trim(),
              items: draftItems.map(it => ({
                productId: it.productId,
                qty: Number(it.qty) || 1,
                price: Store.getProduct(it.productId).price || 0
              }))
            };
            Store.state.orders.unshift(orderObj);
            Store.commit();
            Store.pushNotification(
              'Pesanan Customer Baru',
              `${newId} diinput untuk ${Store.getCustomer(orderObj.customerId).name}.`,
              'orders-customer'
            );
            UI.closeModal();
            UI.toast(`Pesanan ${newId} berhasil disimpan!`, 'success');
            render();
          });
        }
      });
    }

    render();
  };

  /* ---------- 2. DELIVERY ORDER (DO) ---------- */
  window.Pages['orders-do'] = function (container) {
    let query = '';
    let approvalFilter = 'ALL';

    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d => {
        const cust = Store.getCustomer(d.customerId);
        const matchQ = !query || [d.id, d.orderId, cust.name].join(' ').toLowerCase().includes(query);
        const matchA = approvalFilter === 'ALL' || d.approvalStatus === approvalFilter;
        return matchQ && matchA;
      });
      const readyOrders = Store.state.orders.filter(o => o.status === 'Confirmed');

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pesanan &amp; DO — Delivery Order (DO)</h2>
            <p>Daftar dokumen Delivery Order yang terhubung dengan pesanan customer, gudang, dan pengiriman.</p>
          </div>
          <div class="page-actions">
            ${Store.can('doCreate') && readyOrders.length > 0 ? `<button class="btn btn-primary" id="btn-create-do-from-so">+ Buat DO dari Pesanan (${readyOrders.length})</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <input type="text" id="do-search" class="search-input" placeholder="Cari No. DO, No. SO, atau customer..." value="${UI.esc(query)}" />
              <select id="do-app-filter" class="filter-select">
                <option value="ALL">Semua Approval</option>
                <option value="Pending Approval" ${approvalFilter === 'Pending Approval' ? 'selected' : ''}>Pending Approval</option>
                <option value="Approved" ${approvalFilter === 'Approved' ? 'selected' : ''}>Approved</option>
                <option value="Rejected" ${approvalFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
              </select>
            </div>
            <span style="font-size:12px;color:var(--slate-500);">Total: <strong>${dos.length}</strong> DO</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. DO</th>
                  <th>Ref. SO</th>
                  <th>Customer &amp; Sales</th>
                  <th>Approval</th>
                  <th>Persiapan Gudang</th>
                  <th>Pengiriman</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="7" class="empty-state">Tidak ada data Delivery Order.</td></tr>` : dos.map(d => {
                  const cust = Store.getCustomer(d.customerId);
                  const sls = Store.getSales(d.salesId);
                  return `
                    <tr>
                      <td><strong>${UI.esc(d.id)}</strong><br><small style="color:var(--slate-500);">${UI.esc(d.date)}</small></td>
                      <td>${UI.esc(d.orderId)}</td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">Sales: ${UI.esc(sls.name)}</small></td>
                      <td>${UI.statusBadge(d.approvalStatus)}</td>
                      <td>${UI.statusBadge(d.warehouseStatus)}</td>
                      <td>${UI.statusBadge(d.shippingStatus)}</td>
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-outline-red btn-sm" data-view-do="${UI.esc(d.id)}">Cetak DO</button>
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

      document.getElementById('do-search').addEventListener('input', e => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
      document.getElementById('do-app-filter').addEventListener('change', e => {
        approvalFilter = e.target.value;
        render();
      });
      container.querySelectorAll('[data-view-do]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.viewDo);
          if (d) showDODetailModal(d);
        });
      });

      const createBtn = document.getElementById('btn-create-do-from-so');
      if (createBtn) {
        createBtn.addEventListener('click', () => {
          UI.openModal({
            title: 'Buat DO dari Pesanan Customer',
            bodyHtml: `
              <p style="font-size:13px;color:var(--slate-600);margin-bottom:12px;">Pilih pesanan customer berstatus <strong>Confirmed</strong> untuk dibuatkan Delivery Order:</p>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${readyOrders.map(o => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--slate-200);border-radius:8px;">
                    <div>
                      <strong>${UI.esc(o.id)}</strong> &bull; ${UI.esc(Store.getCustomer(o.customerId).name)}<br>
                      <small style="color:var(--slate-500);">${o.items.length} jenis (${UI.formatNum(Store.calcItemsQty(o.items))} unit) &bull; ${UI.esc(o.date)}</small>
                    </div>
                    <button class="btn btn-primary btn-sm" data-pick-so="${UI.esc(o.id)}">Generate DO</button>
                  </div>
                `).join('')}
              </div>
            `,
            onMount(bodyEl) {
              bodyEl.querySelectorAll('[data-pick-so]').forEach(b => {
                b.addEventListener('click', () => {
                  const ord = Store.state.orders.find(x => x.id === b.dataset.pickSo);
                  if (ord) {
                    convertOrderToDO(ord);
                    UI.closeModal();
                    render();
                  }
                });
              });
            }
          });
        });
      }
    }

    render();
  };

  /* ---------- 3. APPROVAL DO ---------- */
  window.Pages['orders-approval'] = function (container) {
    let tab = 'Pending Approval';

    function render() {
      const dos = Store.filterOwned(Store.state.deliveryOrders).filter(d =>
        tab === 'ALL' ? true : d.approvalStatus === tab
      );
      const pendingCount = Store.filterOwned(Store.state.deliveryOrders).filter(d => d.approvalStatus === 'Pending Approval').length;

      container.innerHTML = `
        <div class="page-header">
          <div class="page-header-info">
            <h2>Pesanan &amp; DO — Approval DO</h2>
            <p>Tahap 2 Alur Proses: Persetujuan Delivery Order oleh Admin / Manager sebelum diproses Gudang.</p>
          </div>
          <div class="page-actions">
            ${Store.can('doApprove')
              ? `<span class="badge badge-amber" style="padding:6px 12px;">${pendingCount} DO Menunggu Persetujuan</span>`
              : `<span class="badge badge-gray" style="padding:6px 12px;">Hanya Admin / Super Admin dapat Approve DO</span>`}
          </div>
        </div>

        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <button class="btn btn-sm ${tab === 'Pending Approval' ? 'btn-primary' : 'btn-secondary'}" data-tab="Pending Approval">Menunggu Approval (${pendingCount})</button>
              <button class="btn btn-sm ${tab === 'Approved' ? 'btn-primary' : 'btn-secondary'}" data-tab="Approved">Disetujui</button>
              <button class="btn btn-sm ${tab === 'Rejected' ? 'btn-primary' : 'btn-secondary'}" data-tab="Rejected">Ditolak</button>
              <button class="btn btn-sm ${tab === 'ALL' ? 'btn-primary' : 'btn-secondary'}" data-tab="ALL">Semua</button>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No. DO</th>
                  <th>Customer</th>
                  <th>Sales</th>
                  <th>Status Approval</th>
                  <th>Catatan / Approver</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${dos.length === 0 ? `<tr><td colspan="6" class="empty-state">Tidak ada DO pada kategori ini.</td></tr>` : dos.map(d => {
                  const cust = Store.getCustomer(d.customerId);
                  const sls = Store.getSales(d.salesId);
                  return `
                    <tr>
                      <td><strong>${UI.esc(d.id)}</strong><br><small style="color:var(--slate-500);">${UI.esc(d.date)}</small></td>
                      <td><strong>${UI.esc(cust.name)}</strong><br><small style="color:var(--slate-500);">${UI.esc(cust.city || cust.category || '-')}</small></td>
                      <td>${UI.esc(sls.name)}</td>
                      <td>${UI.statusBadge(d.approvalStatus)}</td>
                      <td>
                        ${d.approvedBy ? `<strong>${UI.esc(d.approvedBy)}</strong> (${UI.esc(d.approvedAt)})<br>` : ''}
                        <small style="color:var(--slate-500);">${UI.esc(d.approvalNotes || '-')}</small>
                      </td>
                      <td>
                        <div class="td-actions">
                          <button class="btn btn-outline-red btn-sm" data-view-do="${UI.esc(d.id)}">Cetak DO</button>
                          ${d.approvalStatus === 'Pending Approval' && Store.can('doApprove') ? `
                            <button class="btn btn-success btn-sm" data-approve="${UI.esc(d.id)}">Approve</button>
                            <button class="btn btn-danger btn-sm" data-reject="${UI.esc(d.id)}">Reject</button>
                          ` : ''}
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

      container.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => { tab = btn.dataset.tab; render(); });
      });
      container.querySelectorAll('[data-view-do]').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = Store.state.deliveryOrders.find(x => x.id === btn.dataset.viewDo);
          if (d) showDODetailModal(d);
        });
      });

      function handleDecision(doId, decision) {
        const d = Store.state.deliveryOrders.find(x => x.id === doId);
        if (!d) return;
        const isApprove = decision === 'Approved';
        UI.openModal({
          title: `${isApprove ? 'Setujui' : 'Tolak'} ${d.id}`,
          bodyHtml: `
            <p style="margin-bottom:12px;">Customer: <strong>${UI.esc(Store.getCustomer(d.customerId).name)}</strong> &bull; Ref SO: <strong>${UI.esc(d.orderId)}</strong></p>
            <div class="form-group">
              <label>Catatan ${isApprove ? 'Persetujuan' : 'Penolakan'}</label>
              <textarea id="app-note-input" rows="3" placeholder="${isApprove ? 'Contoh: Dokumen lengkap, lanjut persiapan gudang.' : 'Masukkan alasan penolakan...'}"></textarea>
            </div>
          `,
          footerHtml: `
            <button class="btn btn-secondary" onclick="UI.closeModal()">Batal</button>
            <button class="btn ${isApprove ? 'btn-success' : 'btn-danger'}" id="confirm-app-btn">${isApprove ? 'Konfirmasi Approve DO' : 'Konfirmasi Tolak DO'}</button>
          `,
          onMount() {
            document.getElementById('confirm-app-btn').addEventListener('click', () => {
              const note = document.getElementById('app-note-input').value.trim();
              d.approvalStatus = decision;
              d.approvedBy = Store.currentUser.name;
              d.approvedAt = UI.nowTimestamp();
              d.approvalNotes = note || (isApprove ? 'Disetujui' : 'Ditolak');
              if (isApprove) {
                d.warehouseStatus = 'Menunggu Picking';
                d.trackingLogs.push({ time: UI.nowTimestamp(), status: 'DO Disetujui', note: `Disetujui oleh ${Store.currentUser.name}` });
                Store.pushNotification('DO Disetujui — Siap Picking', `${d.id} telah disetujui dan masuk antrian Persiapan Barang.`, 'shipping-prep');
              } else {
                d.warehouseStatus = 'Dibatalkan';
                d.trackingLogs.push({ time: UI.nowTimestamp(), status: 'DO Ditolak', note: d.approvalNotes });
              }
              Store.commit();
              UI.closeModal();
              UI.toast(`${d.id} ${isApprove ? 'disetujui' : 'ditolak'}.`, isApprove ? 'success' : 'warning');
              render();
            });
          }
        });
      }

      container.querySelectorAll('[data-approve]').forEach(btn => {
        btn.addEventListener('click', () => handleDecision(btn.dataset.approve, 'Approved'));
      });
      container.querySelectorAll('[data-reject]').forEach(btn => {
        btn.addEventListener('click', () => handleDecision(btn.dataset.reject, 'Rejected'));
      });
    }

    render();
  };
})();
