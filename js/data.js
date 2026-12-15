/* =========================================================
   PT SYMPHOS ELECTRIC — Seed Data & Schema
   ========================================================= */

window.SYMPHOS_SEED = {
  company: {
    name: 'PT Symphos Electric',
    tagline: 'Mudah Digunakan, Efisien, dan Terintegrasi',
    footerTagline: 'Lebih Sederhana, Lebih Fokus, Lebih Efektif',
    address: 'Jl. Industri Raya Kav. 18, Cikarang Barat, Bekasi 17530',
    phone: '(021) 8910-4422',
    email: 'cs@symphoselectric.co.id',
    doPrefix: 'DO-2026-',
    soPrefix: 'SO-2026-',
    ppnPercent: 11,
    fiscalYear: 2026,
    city: 'Tangerang',
    docNo: 'FR/MK.02.02',
    revNo: '01',
    revDate: '10/02/2026',
    taglinePrint: 'Selalu lebih baik'
  },

  roles: {
    super_admin: {
      key: 'super_admin',
      label: 'Super Admin',
      desc: 'Full Access',
      dotClass: 'dot-red',
      badgeClass: 'badge-red',
      permissions: {
        masterWrite: true,
        orderCreate: true,
        doCreate: true,
        doApprove: true,
        warehouseUpdate: true,
        dispatchUpdate: true,
        podUpload: true,
        performanceAll: true,
        settingsManage: true,
        ownDataOnly: false,
        readOnly: false
      }
    },
    admin: {
      key: 'admin',
      label: 'Admin / Staff',
      desc: 'Akses Terbatas',
      dotClass: 'dot-amber',
      badgeClass: 'badge-amber',
      permissions: {
        masterWrite: true,
        orderCreate: true,
        doCreate: true,
        doApprove: true,
        warehouseUpdate: true,
        dispatchUpdate: true,
        podUpload: true,
        performanceAll: true,
        settingsManage: false,
        ownDataOnly: false,
        readOnly: false
      }
    },
    sales: {
      key: 'sales',
      label: 'Sales',
      desc: 'Data Sendiri',
      dotClass: 'dot-blue',
      badgeClass: 'badge-blue',
      permissions: {
        masterWrite: false,
        orderCreate: true,
        doCreate: false,
        doApprove: false,
        warehouseUpdate: false,
        dispatchUpdate: false,
        podUpload: false,
        performanceAll: false,
        settingsManage: false,
        ownDataOnly: true,
        readOnly: false
      }
    },
    viewer: {
      key: 'viewer',
      label: 'Viewer',
      desc: 'Hanya Lihat',
      dotClass: 'dot-green',
      badgeClass: 'badge-green',
      permissions: {
        masterWrite: false,
        orderCreate: false,
        doCreate: false,
        doApprove: false,
        warehouseUpdate: false,
        dispatchUpdate: false,
        podUpload: false,
        performanceAll: true,
        settingsManage: false,
        ownDataOnly: false,
        readOnly: true
      }
    }
  },

  users: [
    { id: 'U-01', username: 'superadmin', password: '123456', name: 'Hendra Wijaya', role: 'super_admin', salesId: null, email: 'hendra@symphoselectric.co.id', active: true },
    { id: 'U-02', username: 'admin', password: '123456', name: 'Rina Kusuma', role: 'admin', salesId: null, email: 'rina.ops@symphoselectric.co.id', active: true },
    { id: 'U-03', username: 'sales1', password: '123456', name: 'Budi Santoso', role: 'sales', salesId: 'SLS-01', email: 'budi.sales@symphoselectric.co.id', active: true },
    { id: 'U-04', username: 'sales2', password: '123456', name: 'Siti Rahma', role: 'sales', salesId: 'SLS-02', email: 'siti.sales@symphoselectric.co.id', active: true },
    { id: 'U-05', username: 'viewer', password: '123456', name: 'Dewi Lestari (Audit)', role: 'viewer', salesId: null, email: 'dewi.audit@symphoselectric.co.id', active: true }
  ],

  customers: [
    { id: 'CUST-01', category: 'SWASTA', code: 'C-001', name: 'PT Jaya Konstruksi Elektrik', pic: 'Bpk. Darmawan', phone: '0812-8834-1102', email: '', city: 'Jakarta Selatan', address: 'Jl. TB Simatupang Kav. 35, Jakarta Selatan', creditLimit: 750000000, status: 'Aktif' },
    { id: 'CUST-02', category: 'SWASTA', code: 'C-002', name: 'PT Panelindo Utama Mandiri', pic: 'Ibu Melati', phone: '0811-9022-4511', email: '', city: 'Bekasi', address: 'Kawasan Industri Jababeka II Blok C-12, Bekasi', creditLimit: 500000000, status: 'Aktif' },
    { id: 'CUST-03', category: 'SWASTA', code: 'C-003', name: 'PT Sinar Baja Industri', pic: 'Bpk. Hendri', phone: '0813-7745-2280', email: '', city: 'Tangerang', address: 'Jl. Raya Serang Km 14, Cikupa, Tangerang', creditLimit: 600000000, status: 'Aktif' },
    { id: 'CUST-04', category: 'SWASTA', code: 'C-004', name: 'CV Cahaya Teknik Nusantara', pic: 'Bpk. Agus Salim', phone: '0815-9910-3344', email: '', city: 'Bandung', address: 'Jl. Soekarno Hatta No. 412, Bandung', creditLimit: 250000000, status: 'Aktif' },
    { id: 'CUST-05', category: 'SWASTA', code: 'C-005', name: 'PT Mega Energi Sentosa', pic: 'Ibu Kartika', phone: '0812-3300-7821', email: '', city: 'Surabaya', address: 'Jl. Rungkut Industri III No. 28, Surabaya', creditLimit: 850000000, status: 'Aktif' },
    ...(window.SYMPHOS_IMPORTED_CUSTOMERS || [])
  ],

  salesTeam: [
    { id: 'SLS-01', code: 'SL-01', name: 'Budi Santoso', area: 'Kontraktor / EPC', phone: '0812-1001-2201', monthlyTarget: 5, status: 'Aktif' },
    { id: 'SLS-02', code: 'SL-02', name: 'Siti Rahma', area: 'Panel Maker & Distributor', phone: '0812-1001-2202', monthlyTarget: 4, status: 'Aktif' },
    { id: 'SLS-03', code: 'SL-03', name: 'Andi Pratama', area: 'Industri / End User', phone: '0812-1001-2203', monthlyTarget: 4, status: 'Aktif' }
  ],

  products: [
    {
      id: 'PRD-01', sku: 'EL-MCCB-400', name: 'MCCB 3P 400A 36kA Industrial', category: 'Switchgear', unit: 'Unit', price: 6850000, stock: 42,
      spec: '• Rated Current: 400A, 3-Pole\n• Breaking Capacity: 36kA @ 415VAC\n• Standard: IEC 60947-2'
    },
    {
      id: 'PRD-02', sku: 'EL-PNL-LVMDP', name: 'Panel LVMDP 1600A Custom', category: 'Panel Listrik', unit: 'Set', price: 48500000, stock: 8,
      spec: '• Main Busbar: Cu 1600A, IP42 Indoor\n• Incoming: ACB 1600A 3P Motorized\n• Metering: Digital Power Meter + CT Class 0.5'
    },
    {
      id: 'PRD-03', sku: 'EL-KBL-NYY416', name: 'Kabel Power NYY 4x16mm (Roll 100m)', category: 'Kabel', unit: 'Roll', price: 11200000, stock: 65,
      spec: '• Conductor: Plain Annealed Copper 4x16 mm²\n• Voltage Rating: 0.6/1 kV, PVC Insulated'
    },
    {
      id: 'PRD-04', sku: 'EL-TRF-1000', name: 'Trafo Distribusi 1000 kVA 20kV/400V', category: 'Transformator', unit: 'Unit', price: 135000000, stock: 3,
      spec: '• 3-Phase Oil-Immersed Power Transformer for outdoor installation, complying with IEC 60076 standards.\n• Capacity (Rating): 1,000 kVA\n• Primary Voltage (HV): 20,000 VAC\n• Secondary Voltage (LV): 400 VAC\n• Frequency: 50 Hz\n• Vector Group: Dyn5\n• Winding Material: Cu-Cu\n• Cooling System: ONAN'
    },
    {
      id: 'PRD-05', sku: 'EL-INV-15KW', name: 'Inverter VFD 15kW 3-Phase', category: 'Otomasi', unit: 'Unit', price: 12400000, stock: 19,
      spec: '• Input/Output: 3-Phase 380-480VAC\n• Built-in EMC Filter & Modbus RTU'
    },
    {
      id: 'PRD-06', sku: 'EL-MCB-3P32', name: 'MCB 3P 32A 10kA DIN Rail', category: 'Proteksi', unit: 'Pcs', price: 425000, stock: 240,
      spec: '• Curve C, 32A 3-Pole, 10kA Breaking Capacity'
    }
  ],

  vendors: [
    { id: 'VND-01', code: 'EXP-01', name: 'Armada Internal Symphos', type: 'Armada Sendiri', pic: 'Bpk. Slamet', phone: '0812-4411-9001', slaDays: 1, status: 'Aktif' },
    { id: 'VND-02', code: 'EXP-02', name: 'JNE Trucking (JTR Cargo)', type: 'Ekspedisi 3PL', pic: 'CS Korporat', phone: '021-2927-8888', slaDays: 3, status: 'Aktif' },
    { id: 'VND-03', code: 'EXP-03', name: 'Indah Logistik Cargo', type: 'Ekspedisi 3PL', pic: 'Bpk. Wahyu', phone: '0811-7788-5500', slaDays: 2, status: 'Aktif' },
    { id: 'VND-04', code: 'EXP-04', name: 'Dakota Cargo Express', type: 'Ekspedisi 3PL', pic: 'Ibu Sinta', phone: '021-8899-3311', slaDays: 3, status: 'Aktif' }
  ],

  orders: [
    {
      id: 'SO-2026-0101',
      date: '2026-12-02',
      customerId: 'CUST-01',
      salesId: 'SLS-01',
      status: 'Converted to DO',
      notes: 'Proyek Gedung Perkantoran Simatupang Fase 2',
      items: [
        { productId: 'PRD-02', qty: 2, price: 48500000 },
        { productId: 'PRD-01', qty: 6, price: 6850000 }
      ],
      printMeta: {
        deliveryType: 'KIRIM',
        poNumber: 'PO-2600812 TGL 15 NOV 2026',
        scheduleText: '04 Desember 2026 (pagi)\n(onsite: Simatupang Fase 2)',
        nsk: '26ABYJ00011,\n26ABYJ00012',
        nsp: '',
        packing: { petiKayu: true, palet: false, wrapping: true, onTruck: false, penurunan: false, note: '(plus terpal + wrapping plastic after terpal)' },
        paymentNote: 'PAYMENT 30% DP\n70% SETELAH MATERIAL DIKIRIM 30 HARI (BISA TAGIH SETELAH BAST)',
        specialNoticePage2: '** PENGAMBILAN BARANG / PANEL ARMADA WAJIB BAK TERBUKA / BOX TERTUTUP RAPI **',
        signers: { dibuat: 'VELDA', diketahui: 'BUDI SANTOSO', diperiksa: 'FINANCE', disetujui: 'HANIKE ADISTA PUTRI' }
      }
    },
    {
      id: 'SO-2026-0102',
      date: '2026-12-05',
      customerId: 'CUST-02',
      salesId: 'SLS-02',
      status: 'Converted to DO',
      notes: 'Pengiriman ke Workshop Jababeka II',
      items: [
        { productId: 'PRD-03', qty: 8, price: 11200000 },
        { productId: 'PRD-06', qty: 40, price: 425000 }
      ]
    },
    {
      id: 'SO-2026-0103',
      date: '2026-12-09',
      customerId: 'CUST-05',
      salesId: 'SLS-03',
      status: 'Converted to DO',
      notes: 'Urgent replacement trafo pabrik',
      items: [
        { productId: 'PRD-04', qty: 1, price: 135000000 }
      ],
      printMeta: {
        deliveryType: 'KIRIM',
        poNumber: 'PO-2600979 TGL 23 JULI 2026',
        scheduleText: '14 Desember 2026 (pagi)\n(onsite: Rungkut Industri, Surabaya)',
        nsk: '26ABYJ00001',
        nsp: '',
        packing: { petiKayu: true, palet: false, wrapping: true, onTruck: false, penurunan: false, note: '(plus terpal + wrapping plastic after terpal)' },
        paymentNote: 'PAYMENT 30% DP (COVER BANK GARANSI) 70% SETELAH MATERIAL DIKIRIM 30 HARI (BISA TAGIH SETELAH BA FAT)',
        specialNoticePage2: '** PENGAMBILAN TRAFO ARMADA WAJIB BAK TERBUKA SAMPING **',
        signers: { dibuat: 'VELDA', diketahui: 'ANDI PRATAMA', diperiksa: 'FINANCE', disetujui: 'HANIKE ADISTA PUTRI' }
      }
    },
    {
      id: 'SO-2026-0104',
      date: '2026-12-11',
      customerId: 'CUST-03',
      salesId: 'SLS-01',
      status: 'Converted to DO',
      notes: 'Kebutuhan line produksi baja baru',
      items: [
        { productId: 'PRD-05', qty: 5, price: 12400000 },
        { productId: 'PRD-01', qty: 4, price: 6850000 }
      ]
    },
    {
      id: 'SO-2026-0105',
      date: '2026-12-13',
      customerId: 'CUST-04',
      salesId: 'SLS-02',
      status: 'Confirmed',
      notes: 'Menunggu pembuatan DO oleh Admin',
      items: [
        { productId: 'PRD-03', qty: 5, price: 11200000 },
        { productId: 'PRD-05', qty: 2, price: 12400000 }
      ]
    }
  ],

  deliveryOrders: [
    {
      id: 'DO-2026-0041',
      orderId: 'SO-2026-0101',
      date: '2026-12-03',
      customerId: 'CUST-01',
      salesId: 'SLS-01',
      approvalStatus: 'Approved',
      approvedBy: 'Rina Kusuma',
      approvedAt: '2026-12-03 10:15',
      approvalNotes: 'Kredit limit aman, lanjut proses gudang.',
      warehouseStatus: 'Siap Kirim',
      warehouseChecked: true,
      warehouseNotes: 'QC & packing kayu selesai.',
      shippingStatus: 'Selesai',
      vendorId: 'VND-01',
      driverName: 'Slamet Riyadi',
      vehicleNo: 'B 9412 SYM',
      trackingNumber: 'SYM-INT-8821',
      shippedDate: '2026-12-04',
      etaDate: '2026-12-04',
      pod: {
        receiverName: 'Darmawan (Site Manager)',
        receivedAt: '2026-12-04 15:40',
        condition: 'Baik & Lengkap',
        notes: 'Semua panel & MCCB diterima sesuai surat jalan.',
        signatureData: null,
        photoName: 'pod_do41.jpg'
      },
      trackingLogs: [
        { time: '2026-12-03 10:15', status: 'DO Disetujui', note: 'Disetujui oleh Rina Kusuma' },
        { time: '2026-12-03 16:00', status: 'Siap Kirim', note: 'Packing kayu & QC selesai di Gudang Cikarang' },
        { time: '2026-12-04 08:30', status: 'Dalam Perjalanan', note: 'Armada Internal Symphos (B 9412 SYM) berangkat' },
        { time: '2026-12-04 15:40', status: 'Selesai (POD)', note: 'Diterima oleh Darmawan dalam kondisi baik' }
      ],
      items: [
        { productId: 'PRD-02', qty: 2, price: 48500000 },
        { productId: 'PRD-01', qty: 6, price: 6850000 }
      ],
      printMeta: {
        deliveryType: 'KIRIM',
        poNumber: 'PO-2600812 TGL 15 NOV 2026',
        scheduleText: '04 Desember 2026 (pagi)\n(onsite: Simatupang Fase 2)',
        nsk: '26ABYJ00011,\n26ABYJ00012',
        nsp: '',
        packing: { petiKayu: true, palet: false, wrapping: true, onTruck: false, penurunan: false, note: '(plus terpal + wrapping plastic after terpal)' },
        paymentNote: 'PAYMENT 30% DP\n70% SETELAH MATERIAL DIKIRIM 30 HARI (BISA TAGIH SETELAH BAST)',
        specialNoticePage2: '** PENGAMBILAN BARANG / PANEL ARMADA WAJIB BAK TERBUKA / BOX TERTUTUP RAPI **',
        signers: { dibuat: 'VELDA', diketahui: 'BUDI SANTOSO', diperiksa: 'FINANCE', disetujui: 'HANIKE ADISTA PUTRI' }
      }
    },
    {
      id: 'DO-2026-0042',
      orderId: 'SO-2026-0102',
      date: '2026-12-06',
      customerId: 'CUST-02',
      salesId: 'SLS-02',
      approvalStatus: 'Approved',
      approvedBy: 'Hendra Wijaya',
      approvedAt: '2026-12-06 09:20',
      approvalNotes: 'Prioritas kirim minggu ini.',
      warehouseStatus: 'Siap Kirim',
      warehouseChecked: true,
      warehouseNotes: '8 roll NYY + 40 pcs MCB terverifikasi.',
      shippingStatus: 'Dalam Perjalanan',
      vendorId: 'VND-03',
      driverName: 'Armada Indah Cargo',
      vehicleNo: 'B 9033 KRG',
      trackingNumber: 'IND-2026-77412',
      shippedDate: '2026-12-12',
      etaDate: '2026-12-14',
      pod: null,
      trackingLogs: [
        { time: '2026-12-06 09:20', status: 'DO Disetujui', note: 'Disetujui oleh Hendra Wijaya' },
        { time: '2026-12-11 14:10', status: 'Siap Kirim', note: 'Barang selesai disiapkan oleh Tim Gudang' },
        { time: '2026-12-12 09:45', status: 'Dalam Perjalanan', note: 'Resi IND-2026-77412 menuju Jababeka II' }
      ],
      items: [
        { productId: 'PRD-03', qty: 8, price: 11200000 },
        { productId: 'PRD-06', qty: 40, price: 425000 }
      ]
    },
    {
      id: 'DO-2026-0043',
      orderId: 'SO-2026-0103',
      date: '2026-12-10',
      customerId: 'CUST-05',
      salesId: 'SLS-03',
      approvalStatus: 'Approved',
      approvedBy: 'Rina Kusuma',
      approvedAt: '2026-12-10 11:05',
      approvalNotes: 'Kirim via cargo berat ke Surabaya.',
      warehouseStatus: 'Sedang Disiapkan',
      warehouseChecked: false,
      warehouseNotes: 'Menunggu uji insulasi akhir di area produksi.',
      shippingStatus: 'Belum Dikirim',
      vendorId: null,
      driverName: '',
      vehicleNo: '',
      trackingNumber: '',
      shippedDate: '',
      etaDate: '',
      pod: null,
      trackingLogs: [
        { time: '2026-12-10 11:05', status: 'DO Disetujui', note: 'Disetujui oleh Rina Kusuma' },
        { time: '2026-12-12 08:30', status: 'Persiapan Barang', note: 'Proses pengujian & crating oleh Gudang/Produksi' }
      ],
      items: [
        { productId: 'PRD-04', qty: 1, price: 135000000 }
      ],
      printMeta: {
        deliveryType: 'KIRIM',
        poNumber: 'PO-2600979 TGL 23 JULI 2026',
        scheduleText: '14 Desember 2026 (pagi)\n(onsite: Rungkut Industri, Surabaya)',
        nsk: '26ABYJ00001',
        nsp: '',
        packing: { petiKayu: true, palet: false, wrapping: true, onTruck: false, penurunan: false, note: '(plus terpal + wrapping plastic after terpal)' },
        paymentNote: 'PAYMENT 30% DP (COVER BANK GARANSI) 70% SETELAH MATERIAL DIKIRIM 30 HARI (BISA TAGIH SETELAH BA FAT)',
        specialNoticePage2: '** PENGAMBILAN TRAFO ARMADA WAJIB BAK TERBUKA SAMPING **',
        signers: { dibuat: 'VELDA', diketahui: 'ANDI PRATAMA', diperiksa: 'FINANCE', disetujui: 'HANIKE ADISTA PUTRI' }
      }
    },
    {
      id: 'DO-2026-0044',
      orderId: 'SO-2026-0104',
      date: '2026-12-12',
      customerId: 'CUST-03',
      salesId: 'SLS-01',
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
        { time: '2026-12-12 14:20', status: 'DO Dibuat', note: 'Menunggu persetujuan Admin/Manager' }
      ],
      items: [
        { productId: 'PRD-05', qty: 5, price: 12400000 },
        { productId: 'PRD-01', qty: 4, price: 6850000 }
      ]
    }
  ],

  notifications: [
    { id: 'NTF-01', title: 'DO Menunggu Approval', desc: 'DO-2026-0044 (PT Sinar Baja Industri) perlu persetujuan.', time: '12 Des 2026, 14:20', route: 'orders-approval', read: false },
    { id: 'NTF-02', title: 'Pesanan Baru Siap Dibuatkan DO', desc: 'SO-2026-0105 dari CV Cahaya Teknik Nusantara telah dikonfirmasi.', time: '13 Des 2026, 10:05', route: 'orders-customer', read: false },
    { id: 'NTF-03', title: 'Pengiriman Dalam Perjalanan', desc: 'DO-2026-0042 sedang dikirim via Indah Logistik (Resi: IND-2026-77412).', time: '12 Des 2026, 09:45', route: 'shipping-tracking', read: true },
    { id: 'NTF-04', title: 'POD Diterima & Selesai', desc: 'DO-2026-0041 telah diterima oleh Darmawan (PT Jaya Konstruksi Elektrik).', time: '04 Des 2026, 15:40', route: 'shipping-pod', read: true }
  ],

  notifSettings: {
    onNewOrder: true,
    onPendingApproval: true,
    onWarehouseReady: true,
    onPodCompleted: true,
    emailDigest: false
  }
};
