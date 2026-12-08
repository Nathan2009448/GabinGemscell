// GemsCell - logika tampilan, hiasan latar, dan meja kasir
// ===== 1. Hiasan latar & ikon =====
// Hiasan latar (gunung, awan, burung, semak, bunga, kilau, daun) + ikon bersama.
(function () {
  const sprite = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <symbol id="gem" viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M13 4h22l10 11-21 25L3 15z"/><path d="M3 15h42"/><path d="M13 4l6 11 5 25 5-25 6-11"/><path d="M19 15l5-11 5 11"/>
      </symbol>
      <symbol id="spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
        <path d="M12 2c.8 5.4 4.6 9.2 10 10-5.4.8-9.2 4.6-10 10-.8-5.4-4.6-9.2-10-10 5.4-.8 9.2-4.6 10-10z"/>
      </symbol>
      <symbol id="i-bag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></symbol>
      <symbol id="i-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></symbol>
      <symbol id="i-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.1"/></symbol>
      <symbol id="i-gift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="5" rx="1"/><path d="M5 14v6h14v-6M12 9v11M12 9c-2-4-6-4-5-1s5 1 5 1zM12 9c2-4 6-4 5-1s-5 1-5 1z"/></symbol>
      <symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></symbol>
      <symbol id="i-store" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 12v8h14v-8"/></symbol>
      <symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></symbol>
      <symbol id="i-out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></symbol>
      <symbol id="i-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.7.8 3 2.6 3 5.6"/></symbol>
      <symbol id="i-stamp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6v6l2 3H7l2-3z"/><path d="M5 17h14v3H5z"/></symbol>
      <symbol id="leaf" viewBox="0 0 24 24"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#8bab7a"/><path d="M4 20L15 9" stroke="#5f8452" stroke-width="1.2" fill="none"/></symbol>
      <symbol id="bush" viewBox="0 0 220 170">
        <g opacity=".95">
          <path d="M110 160C96 120 70 96 62 58c22 6 38 22 48 50 10-34 28-60 56-72-2 38-18 70-40 96 10-8 28-16 52-18-14 22-40 38-76 46z" fill="#9dbb8b"/>
          <path d="M110 160C100 128 96 96 100 60c10 24 14 50 10 100z" fill="#7da06e" opacity=".8"/>
          <path d="M36 164c-6-24 0-48 16-66 4 22 2 44-6 66z" fill="#b9d0a8" opacity=".9"/>
          <path d="M184 164c8-22 6-44-6-62-8 20-8 42-2 62z" fill="#8fb07e" opacity=".85"/>
          <path d="M0 166c50-8 120-10 220 0v4H0z" fill="#b7cd9f" opacity=".7"/>
        </g>
      </symbol>
      <symbol id="bush-b" viewBox="0 0 220 170">
        <path d="M110 164C94 130 70 108 66 72c20 6 34 18 44 40 8-30 22-54 46-66 0 34-12 60-30 82 10-6 24-10 44-10-12 20-34 36-60 46z" fill="#9ccbc0"/>
        <path d="M110 164c-6-30-6-56 0-88 8 30 8 58 0 88z" fill="#7fb3a7" opacity=".8"/>
        <path d="M30 168c-4-22 2-42 18-58 2 20-2 40-10 58z" fill="#b8ddd3" opacity=".9"/>
        <path d="M0 168c60-8 130-8 220 0v2H0z" fill="#bcd8c6" opacity=".7"/>
      </symbol>
      <symbol id="flower" viewBox="0 0 40 60">
        <path d="M20 58V26" stroke="#6f9660" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M20 46c-8-2-10-8-10-12 6 0 10 4 10 12zM20 40c8-2 10-8 10-12-6 0-10 4-10 12z" fill="#8fb27e"/>
        <g transform="translate(20 20)"><circle r="3.4" fill="#e8b039"/>
          <g fill="#f7dfa0" stroke="#e4c070" stroke-width=".6">
            <ellipse cx="0" cy="-8" rx="4" ry="5.5"/><ellipse cx="0" cy="8" rx="4" ry="5.5"/>
            <ellipse cx="-8" cy="0" rx="5.5" ry="4"/><ellipse cx="8" cy="0" rx="5.5" ry="4"/>
          </g><circle r="3.4" fill="#e8b039"/></g>
      </symbol>
    </defs>
  </svg>`;

  const cloud = (cls) => `<svg class="sc-cloud ${cls}" viewBox="0 0 120 50"><path d="M20 40c-10 0-16-6-16-13s6-13 15-12C22 7 31 2 41 4c7-8 24-6 28 6 12-4 26 2 26 14 0 8-5 12-12 12z" fill="#fffaf0" opacity=".9"/></svg>`;
  const bird = (cls) => `<svg class="sc-bird ${cls}" viewBox="0 0 30 14" fill="none" stroke="#8a7458" stroke-width="1.6" stroke-linecap="round"><path d="M2 8c4-6 9-6 13 0 4-6 9-6 13 0"/></svg>`;
  const spark = (top, left, size, delay) =>
    `<svg class="sc-spark" style="top:${top};left:${left};width:${size}px;animation-delay:${delay}s"><use href="#spark"/></svg>`;
  const leaf = (cls) => `<svg class="sc-leaf ${cls}"><use href="#leaf"/></svg>`;

  const mountain = `
  <svg class="sc-mountain" viewBox="0 0 900 260" preserveAspectRatio="xMidYMax meet">
    <defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3cdb8"/><stop offset="1" stop-color="#f7eed8" stop-opacity="0"/></linearGradient></defs>
    <path d="M0 260L180 120l70 60 130-130 120 120 80-60 160 140 160-120v130z" fill="url(#mg)"/>
    <path d="M380 50l-40 56 30-16 20 14 24-18z" fill="#fffaf0" opacity=".7"/>
  </svg>`;

  const flowers = (cls) => `<svg class="sc-flowers ${cls}" viewBox="0 0 130 60">
    <use href="#flower" x="0" y="4" width="40" height="56"/><use href="#flower" x="42" y="0" width="44" height="60"/><use href="#flower" x="92" y="8" width="36" height="52"/></svg>`;

  const butterfly = `<svg class="sc-butterfly" viewBox="0 0 30 24">
    <path d="M15 12C9 2 2 4 4 11c1 4 7 3 11 1z" fill="#e9b45a" opacity=".85"/><path d="M15 12c6-10 13-8 11-1-1 4-7 3-11 1z" fill="#f0c97b" opacity=".85"/>
    <path d="M15 12C9 22 4 19 6 15c2-3 6-2 9-3zM15 12c6 10 11 7 9 3-2-3-6-2-9-3z" fill="#d9993a" opacity=".7"/>
    <path d="M15 8v10" stroke="#6b4a1f" stroke-width="1.2" stroke-linecap="round"/></svg>`;

  const grass = `<svg class="sc-grass" viewBox="0 0 800 70" preserveAspectRatio="none">
    <path d="M0 70V44c20 4 30-14 44-14s18 12 34 12 22-18 38-18 22 14 40 14 28-12 44-12 20 16 40 16 24-16 40-16 22 12 40 12 24-14 42-14 20 12 38 12 26-16 42-16 20 14 40 14 24-12 40-12 24 14 40 14 24-14 40-14 24 12 40 12 20-10 34-10 20 10 36 10V70z" fill="#c4d6a8" opacity=".55"/></svg>`;

  const scenery = document.createElement('div');
  scenery.className = 'scenery';
  scenery.setAttribute('aria-hidden', 'true');
  scenery.innerHTML =
    mountain +
    cloud('c1') + cloud('c2') + cloud('c3') +
    bird('b1') + bird('b2') +
    spark('28%', '90%', 14, 0) + spark('46%', '4%', 12, 1.5) + spark('62%', '92%', 16, 2.4) + spark('78%', '30%', 11, 3.1) + spark('18%', '56%', 10, .8) +
    leaf('l1') + leaf('l2') + leaf('l3') +
    butterfly +
    grass +
    `<svg class="sc-bush left" viewBox="0 0 220 170"><use href="#bush"/></svg>` +
    `<svg class="sc-bush mid1" viewBox="0 0 220 170"><use href="#bush-b"/></svg>` +
    `<svg class="sc-bush mid2" viewBox="0 0 220 170"><use href="#bush"/></svg>` +
    `<svg class="sc-bush right" viewBox="0 0 220 170"><use href="#bush-b"/></svg>` +
    flowers('') + flowers('f2');

  document.body.insertAdjacentHTML('afterbegin', sprite);
  document.body.insertBefore(scenery, document.body.children[1] || null);
})();

// Util bersama
window.gemIcon = (cls) => `<svg class="${cls || ''}" viewBox="0 0 48 44"><use href="#gem"/></svg>`;
window.icon = (id) => `<svg viewBox="0 0 24 24"><use href="#${id}"/></svg>`;
window.rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
window.toast = function (text) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2600);
};

// ===== 2. Aplikasi =====
(function () {
  const $ = (id) => document.getElementById(id);
  const CFG = window.GEMS_CONFIG;
  const AUTH_KEY = 'gemscell_kasir_ok';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function drawStamps(el, n) {
    el.innerHTML = '';
    for (let i = 1; i <= CFG.maxStamps; i++) {
      const d = document.createElement('div');
      d.className = 'stamp' + (i <= n ? ' on' : '') + (i === CFG.maxStamps ? ' last' : '');
      d.innerHTML = `<div class="ring">${window.gemIcon()}<span>${i}</span></div>`;
      if (i <= n) d.firstChild.style.animationDelay = (i * 0.07) + 's';
      el.appendChild(d);
    }
  }

  // ---------- Routing (#kasir) ----------
  function route() {
    const kasir = location.hash === '#kasir';
    const authed = sessionStorage.getItem(AUTH_KEY) === '1';
    $('viewCard').hidden = kasir;
    $('viewLogin').hidden = !(kasir && !authed);
    $('viewCashier').hidden = !(kasir && authed);
    if (kasir && authed) renderRows();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ---------- Pelanggan: cek kartu ----------
  drawStamps($('stamps'), 0);
  $('checkForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = Store.normPhone($('phone').value);
    const msg = $('checkMsg');
    msg.className = 'msg';
    msg.textContent = '';
    if (!Store.validPhone(phone)) {
      msg.className = 'msg err';
      msg.textContent = 'Nomor HP tidak valid. Contoh: 08123456789';
      return;
    }
    const c = Store.get(phone);
    if (!c) {
      drawStamps($('stamps'), 0);
      $('count').textContent = 0;
      $('holder').innerHTML = '';
      $('rewardBanner').classList.remove('show');
      $('stampNote').textContent = 'Nomor ini belum terdaftar. Berikan nomor HP ke kasir saat membeli untuk mulai mengumpulkan stempel.';
      return;
    }
    drawStamps($('stamps'), c.stamps);
    $('count').textContent = c.stamps;
    const masked = c.phone.slice(0, 4) + '****' + c.phone.slice(-3);
    $('holder').innerHTML = `Halo, <b>${esc(c.name)}</b> · ${masked}`;
    $('rewardBanner').classList.toggle('show', c.rewardReady);
    $('stampNote').textContent = c.rewardReady
      ? 'Kartu penuh! Hadiahmu siap ditukar.'
      : `Tinggal ${CFG.maxStamps - c.stamps} stempel lagi untuk 1 gabin gratis.` + (c.rewardsClaimed ? ` (Hadiah ditukar: ${c.rewardsClaimed}×)` : '');
    $('stampCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ---------- Kasir: login ----------
  $('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('pw').value === CFG.kasirPassword) {
      sessionStorage.setItem(AUTH_KEY, '1');
      $('pw').value = '';
      $('loginMsg').textContent = '';
      route();
    } else {
      $('loginMsg').className = 'msg err';
      $('loginMsg').textContent = 'Password salah.';
    }
  });
  $('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_KEY);
    route();
  });

  // ---------- Kasir: detail kartu ----------
  let selected = null;
  function showDetail(c) {
    selected = c.phone;
    $('detailEmpty').hidden = true;
    $('detail').hidden = false;
    $('dName').textContent = c.name;
    $('dPhone').textContent = c.phone;
    $('dCount').textContent = c.stamps;
    drawStamps($('dStamps'), c.stamps);
    $('redeemBtn').hidden = !c.rewardReady;
    $('redeemMsg').className = 'msg';
    $('redeemMsg').textContent = c.rewardReady ? 'Kartu penuh! Hadiah siap ditukar.' : '';
  }

  // ---------- Kasir: beri stempel ----------
  $('stampForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('stampMsg');
    try {
      const variant = document.querySelector('input[name=variant]:checked').value;
      const c = Store.stamp($('sPhone').value, $('sName').value, variant);
      msg.className = 'msg ok';
      msg.textContent = c.rewardReady ? 'Stempel ke-10! Kartu penuh 🎉' : `Stempel ditambahkan (${c.stamps}/${CFG.maxStamps}).`;
      window.toast('Stempel berhasil diberikan');
      showDetail(c);
      $('sName').value = '';
      renderRows();
    } catch (err) {
      msg.className = 'msg err';
      msg.textContent = err.message;
      if (err.card) showDetail(err.card);
    }
  });

  // ---------- Kasir: tukar hadiah ----------
  $('redeemBtn').addEventListener('click', () => {
    if (!selected || !confirm('Tukarkan hadiah dan reset kartu ke 0?')) return;
    try {
      showDetail(Store.redeem(selected));
      window.toast('Hadiah ditukar. Kartu direset.');
      renderRows();
    } catch (err) {
      $('redeemMsg').className = 'msg err';
      $('redeemMsg').textContent = err.message;
    }
  });

  // ---------- Kasir: daftar pembeli ----------
  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
  function renderRows() {
    const all = Store.list();
    const q = $('q').value.trim().toLowerCase();
    const list = all.filter((c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q));
    $('total').textContent = `(${all.length})`;
    $('rows').innerHTML = list.map((c) => `
      <tr data-phone="${esc(c.phone)}">
        <td><b>${esc(c.name)}</b><div class="mini-sub">${esc(c.phone)}</div></td>
        <td><span class="badge ${c.rewardReady ? 'full' : ''}">${c.stamps}/${CFG.maxStamps}</span></td>
        <td>${c.rewardsClaimed}×</td>
        <td class="mini-sub">${fmtDate(c.last)}</td>
      </tr>`).join('');
    $('rowsEmpty').hidden = list.length > 0;
    $('rowsEmpty').textContent = all.length ? 'Tidak ada hasil.' : 'Belum ada pembeli.';
  }
  $('q').addEventListener('input', renderRows);
  $('rows').addEventListener('click', (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return;
    showDetail(Store.get(tr.dataset.phone));
    window.scrollTo({ top: $('detailCard').offsetTop - 80, behavior: 'smooth' });
  });

  // ---------- Kasir: cadangan ----------
  $('exportBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' }));
    a.download = 'gemscell-cadangan-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (!confirm('Data saat ini akan diganti dengan isi file cadangan. Lanjutkan?')) return;
      Store.importJSON(await f.text());
      renderRows();
      window.toast('Data berhasil dipulihkan');
    } catch (err) {
      window.toast(err.message || 'File tidak valid');
    } finally {
      e.target.value = '';
    }
  });

  route();
})();
