// Penyimpanan data pembeli (localStorage di browser kasir).
window.Store = (() => {
  const KEY = 'gemscell_db_v1';
  const MAX = () => window.GEMS_CONFIG.maxStamps;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { customers: {} }; }
    catch (e) { return { customers: {} }; }
  }
  function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }

  function normPhone(p) {
    let s = String(p || '').replace(/[^\d+]/g, '');
    if (s.startsWith('+62')) s = '0' + s.slice(3);
    else if (s.startsWith('62')) s = '0' + s.slice(2);
    return s;
  }
  const validPhone = (p) => /^08\d{8,12}$/.test(p);

  function view(c) {
    return {
      name: c.name, phone: c.phone, stamps: c.stamps, rewardReady: c.stamps >= MAX(),
      rewardsClaimed: c.rewardsClaimed, totalPurchases: c.totalPurchases, last: c.last,
    };
  }

  return {
    normPhone, validPhone,
    get(phone) {
      const c = load().customers[normPhone(phone)];
      return c ? view(c) : null;
    },
    list() {
      return Object.values(load().customers)
        .sort((a, b) => (b.last || '').localeCompare(a.last || '')).map(view);
    },
    stamp(phone, name, variant) {
      phone = normPhone(phone);
      if (!validPhone(phone)) throw new Error('Nomor HP tidak valid. Contoh: 08123456789');
      if (!window.GEMS_CONFIG.variants[variant]) throw new Error('Pilih varian gabin.');
      const db = load();
      let c = db.customers[phone];
      if (!c) {
        c = db.customers[phone] = { phone, name: String(name || '').trim().slice(0, 40) || 'Pelanggan',
          stamps: 0, rewardsClaimed: 0, totalPurchases: 0, history: [], last: null };
      } else if (name && c.name === 'Pelanggan') c.name = String(name).trim().slice(0, 40);
      if (c.stamps >= MAX()) {
        const e = new Error('Kartu sudah penuh. Tukarkan hadiah dulu sebelum menambah stempel.');
        e.card = view(c); throw e;
      }
      c.stamps++; c.totalPurchases++; c.last = new Date().toISOString();
      c.history.push({ at: c.last, variant, price: window.GEMS_CONFIG.variants[variant].price });
      save(db);
      return view(c);
    },
    redeem(phone) {
      const db = load();
      const c = db.customers[normPhone(phone)];
      if (!c) throw new Error('Pembeli tidak ditemukan.');
      if (c.stamps < MAX()) throw new Error('Stempel belum cukup.');
      c.stamps = 0; c.rewardsClaimed++; c.last = new Date().toISOString();
      c.history.push({ at: c.last, reward: true });
      save(db);
      return view(c);
    },
    exportJSON() { return JSON.stringify(load(), null, 2); },
    importJSON(text) {
      const d = JSON.parse(text);
      if (!d || typeof d.customers !== 'object') throw new Error('File backup tidak valid.');
      save(d);
    },
  };
})();
