/* =========================================================
   PT SYMPHOS ELECTRIC — Store, RBAC & UI Utilities
   ========================================================= */

(function () {
  const STORAGE_KEY = 'symphos_do_system_v1';
  const SESSION_KEY = 'symphos_current_user_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.company && Array.isArray(parsed.deliveryOrders)) {
          parsed.company = Object.assign({}, window.SYMPHOS_SEED.company, parsed.company);
          if (Array.isArray(parsed.products)) {
            parsed.products.forEach(p => {
              if (!p.spec) {
                const seedP = window.SYMPHOS_SEED.products.find(sp => sp.id === p.id);
                if (seedP && seedP.spec) p.spec = seedP.spec;
              }
            });
          }
          parsed.deliveryOrders.forEach(d => {
            if (!d.printMeta) {
              const seedD = window.SYMPHOS_SEED.deliveryOrders.find(sd => sd.id === d.id);
              if (seedD && seedD.printMeta) d.printMeta = deepClone(seedD.printMeta);
            }
            if (d.approvedBy === 'Hendra Wijaya') d.approvedBy = 'Jodi Setiawan';
            if (Array.isArray(d.trackingLogs)) {
              d.trackingLogs.forEach(log => {
                if (log.note === 'Disetujui oleh Hendra Wijaya') log.note = 'Disetujui oleh Jodi Setiawan';
              });
            }
          });
          if (Array.isArray(parsed.users)) {
            parsed.users.forEach(u => {
              if (u.id === 'U-01' && u.name === 'Hendra Wijaya') {
                u.name = 'Jodi Setiawan';
                if (u.email === 'hendra@symphoselectric.co.id') u.email = 'jodi@symphoselectric.co.id';
              }
            });
          }
          if (Array.isArray(parsed.customers)) {
            const existingIds = new Set(parsed.customers.map(c => c.id));
            parsed.customers.forEach(c => {
              if (!c.category) c.category = 'SWASTA';
            });
            window.SYMPHOS_SEED.customers.forEach(sc => {
              if (!existingIds.has(sc.id)) {
                parsed.customers.push(deepClone(sc));
              }
            });
          } else {
            parsed.customers = deepClone(window.SYMPHOS_SEED.customers);
          }
          if (Array.isArray(parsed.salesTeam)) {
            const legacyAreas = [
              'Jabodetabek', 'Jawa Barat & Banten', 'Jawa Tengah & Timur',
              'Konstruksi & Properti', 'Industri & Manufaktur', 'Energi & Utilitas'
            ];
            parsed.salesTeam.forEach(s => {
              const seedS = window.SYMPHOS_SEED.salesTeam.find(ss => ss.id === s.id);
              if ((Number(s.monthlyTarget) || 0) > 1000) {
                s.monthlyTarget = seedS ? seedS.monthlyTarget : 5;
              }
              if (seedS && legacyAreas.includes(s.area)) {
                s.area = seedS.area;
              }
            });
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Gagal membaca localStorage, menggunakan seed default.', e);
    }
    const fresh = deepClone(window.SYMPHOS_SEED);
    saveState(fresh);
    return fresh;
  }

  function saveState(stateObj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateObj));
    } catch (e) {
      console.warn('Gagal menyimpan ke localStorage:', e);
    }
  }

  const Store = {
    state: loadState(),
    currentUser: null,
    currentRoute: 'dashboard',
    onNavigate: null,

    initSession() {
      try {
        const uid = localStorage.getItem(SESSION_KEY);
        if (uid) {
          const found = this.state.users.find(u => u.id === uid && u.active);
          if (found) this.currentUser = found;
        }
      } catch (e) { /* ignore */ }
    },

    login(username, password) {
      const u = this.state.users.find(
        usr => usr.username.toLowerCase() === username.trim().toLowerCase() && usr.password === password
      );
      if (!u) return { ok: false, message: 'Username atau password tidak sesuai.' };
      if (!u.active) return { ok: false, message: 'Akun dinonaktifkan oleh Super Admin.' };
      this.currentUser = u;
      localStorage.setItem(SESSION_KEY, u.id);
      return { ok: true, user: u };
    },

    switchUserById(userId) {
      const u = this.state.users.find(usr => usr.id === userId && usr.active);
      if (!u) return false;
      this.currentUser = u;
      localStorage.setItem(SESSION_KEY, u.id);
      return true;
    },

    logout() {
      this.currentUser = null;
      localStorage.removeItem(SESSION_KEY);
    },

    commit() {
      saveState(this.state);
    },

    resetDemo() {
      this.state = deepClone(window.SYMPHOS_SEED);
      this.commit();
      if (this.currentUser) {
        this.currentUser = this.state.users.find(u => u.id === this.currentUser.id) || this.state.users[0];
        localStorage.setItem(SESSION_KEY, this.currentUser.id);
      }
    },

    getRole() {
      if (!this.currentUser) return window.SYMPHOS_SEED.roles.viewer;
      return this.state.roles[this.currentUser.role] || window.SYMPHOS_SEED.roles.viewer;
    },

    can(permKey) {
      const role = this.getRole();
      return Boolean(role && role.permissions && role.permissions[permKey]);
    },

    isOwnDataOnly() {
      return this.can('ownDataOnly') && Boolean(this.currentUser && this.currentUser.salesId);
    },

    filterOwned(list, salesField = 'salesId') {
      if (!this.isOwnDataOnly()) return list;
      return list.filter(item => item[salesField] === this.currentUser.salesId);
    },

    getCustomer(id) {
      return this.state.customers.find(c => c.id === id) || { name: '-', category: '-', city: '-', pic: '-', phone: '-', email: '-', address: '-' };
    },

    getSales(id) {
      return this.state.salesTeam.find(s => s.id === id) || { name: '-', area: '-', monthlyTarget: 0 };
    },

    getProduct(id) {
      return this.state.products.find(p => p.id === id) || { sku: '-', name: 'Produk Tidak Ditemukan', unit: 'Unit', price: 0, stock: 0 };
    },

    getVendor(id) {
      return this.state.vendors.find(v => v.id === id) || { name: '-', type: '-', slaDays: 0 };
    },

    calcItemsQty(items) {
      if (!Array.isArray(items)) return 0;
      return items.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
    },

    calcItemsTotal(items) {
      if (!Array.isArray(items)) return 0;
      return items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
    },

    calcOrderGrandTotal(items) {
      const sub = this.calcItemsTotal(items);
      const ppn = sub * ((Number(this.state.company.ppnPercent) || 0) / 100);
      return { sub, ppn, grand: sub + ppn };
    },

    nextId(prefix, list, numDigits = 4) {
      let maxNum = 0;
      list.forEach(item => {
        const m = String(item.id || '').match(/(\d+)$/);
        if (m) {
          const val = parseInt(m[1], 10);
          if (val > maxNum) maxNum = val;
        }
      });
      return prefix + String(maxNum + 1).padStart(numDigits, '0');
    },

    pushNotification(title, desc, route) {
      this.state.notifications.unshift({
        id: 'NTF-' + Date.now(),
        title,
        desc,
        time: UI.nowTimestamp(),
        route: route || 'dashboard',
        read: false
      });
      if (this.state.notifications.length > 40) {
        this.state.notifications = this.state.notifications.slice(0, 40);
      }
      this.commit();
      if (typeof window.refreshTopbarBadges === 'function') {
        window.refreshTopbarBadges();
      }
    }
  };

  const UI = {
    esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    formatRp(num) {
      const val = Math.round(Number(num) || 0);
      return 'Rp ' + val.toLocaleString('id-ID');
    },

    formatNum(num) {
      return (Number(num) || 0).toLocaleString('id-ID');
    },

    formatIndoDate(isoStr) {
      if (!isoStr) return '-';
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      const parts = String(isoStr).slice(0, 10).split('-');
      if (parts.length !== 3) return isoStr;
      const y = parts[0];
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      if (!m || !d || m < 1 || m > 12) return isoStr;
      return `${d} ${months[m - 1]} ${y}`;
    },

    nl2br(str) {
      return this.esc(str).replace(/\r?\n/g, '<br>');
    },

    todayISO() {
      const d = new Date();
      return d.toISOString().slice(0, 10);
    },

    nowTimestamp() {
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    },

    toast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      el.className = `toast toast-${type}`;
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => {
        el.remove();
      }, 3200);
    },

    openModal({ title, bodyHtml, footerHtml = '', size = 'md', onMount = null }) {
      document.body.classList.remove('do-modal-open');
      const overlay = document.getElementById('app-modal');
      const dialog = document.getElementById('modal-dialog');
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      const footerEl = document.getElementById('modal-footer');

      dialog.className = 'modal-dialog' + (size === 'xl' ? ' modal-xl' : '');
      titleEl.textContent = title;
      bodyEl.innerHTML = bodyHtml;

      if (footerHtml) {
        footerEl.innerHTML = footerHtml;
        footerEl.classList.remove('hidden');
      } else {
        footerEl.innerHTML = '';
        footerEl.classList.add('hidden');
      }

      overlay.classList.remove('hidden');
      if (typeof onMount === 'function') {
        onMount(bodyEl, footerEl);
      }
    },

    closeModal() {
      document.body.classList.remove('do-modal-open');
      document.getElementById('app-modal').classList.add('hidden');
    },

    exportCsv(filename, headers, rows) {
      const escapeCell = cell => `"${String(cell ?? '').replace(/"/g, '""')}"`;
      const lines = [headers.map(escapeCell).join(',')];
      rows.forEach(r => lines.push(r.map(escapeCell).join(',')));
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    statusBadge(status) {
      const map = {
        'Aktif': 'badge-green',
        'Nonaktif': 'badge-gray',
        'Draft': 'badge-gray',
        'Confirmed': 'badge-blue',
        'Converted to DO': 'badge-purple',
        'Pending Approval': 'badge-amber',
        'Approved': 'badge-green',
        'Rejected': 'badge-red',
        'Menunggu Approval': 'badge-gray',
        'Menunggu Picking': 'badge-amber',
        'Sedang Disiapkan': 'badge-blue',
        'Siap Kirim': 'badge-green',
        'Belum Dikirim': 'badge-gray',
        'Dikirim': 'badge-blue',
        'Dalam Perjalanan': 'badge-amber',
        'Tiba di Tujuan': 'badge-purple',
        'Selesai': 'badge-green'
      };
      return `<span class="badge ${map[status] || 'badge-gray'}">${UI.esc(status)}</span>`;
    }
  };

  window.Store = Store;
  window.UI = UI;
  window.Pages = window.Pages || {};
})();
