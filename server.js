'use strict';
/*
 * GemsCell - Kartu Stempel Digital
 * Server + API + database Neon (Postgres).
 *
 * Environment variable:
 *   DATABASE_URL    connection string Neon (wajib)
 *   KASIR_PASSWORD  password meja kasir (wajib)
 *   PORT            port server (opsional, default 3000)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const KASIR_PASSWORD = process.env.KASIR_PASSWORD;
const DATABASE_URL = process.env.DATABASE_URL;

if (!KASIR_PASSWORD) {
  console.error('KASIR_PASSWORD belum diatur. Isi lewat environment variable.');
  process.exit(1);
}
if (!DATABASE_URL) {
  console.error('DATABASE_URL belum diatur. Isi dengan connection string Neon.');
  process.exit(1);
}

const STEMPEL_PER_GRATIS = 10;
const MAKS_SALAH = 5;
const JENDELA_MS = 5 * 60 * 1000;
const TOKEN_MS = 12 * 60 * 60 * 1000;

// Library pg kadang bermasalah dengan channel_binding, jadi dibuang.
const connectionString = DATABASE_URL
  .replace(/&channel_binding=[^&]*/, '')
  .replace(/\?channel_binding=[^&]*&?/, '?');

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 5,
});
pool.on('error', (err) => console.error('Error pool database:', err.message));

async function siapkanTabel() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pembeli (
      id SERIAL PRIMARY KEY,
      kode TEXT UNIQUE NOT NULL,
      nama TEXT,
      stempel INT NOT NULL DEFAULT 0,
      gratis_diambil INT NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS riwayat (
      id SERIAL PRIMARY KEY,
      pembeli_id INT REFERENCES pembeli(id),
      jenis TEXT NOT NULL,
      waktu TIMESTAMPTZ DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS riwayat_pembeli_idx ON riwayat (pembeli_id, waktu DESC);
  `);
}

async function transaksi(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await fn(client);
    await client.query('COMMIT');
    return hasil;
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (_) { /* abaikan */ }
    throw e;
  } finally {
    client.release();
  }
}

// ---------- Password, token, pembatasan percobaan ----------

const SECRET = crypto.createHash('sha256').update('gemscell:' + KASIR_PASSWORD).digest();

function samaAman(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function buatToken() {
  const exp = String(Date.now() + TOKEN_MS);
  const sig = crypto.createHmac('sha256', SECRET).update(exp).digest('hex');
  return exp + '.' + sig;
}

function tokenValid(token) {
  if (typeof token !== 'string') return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const benar = crypto.createHmac('sha256', SECRET).update(exp).digest('hex');
  return sig.length === benar.length && samaAman(sig, benar);
}

const percobaan = new Map(); // ip -> { n, mulai }

function sisaKunci(ip) {
  const p = percobaan.get(ip);
  if (!p) return 0;
  if (Date.now() - p.mulai > JENDELA_MS) {
    percobaan.delete(ip);
    return 0;
  }
  return p.n >= MAKS_SALAH ? p.mulai + JENDELA_MS - Date.now() : 0;
}

function catatGagal(ip) {
  const p = percobaan.get(ip);
  if (!p || Date.now() - p.mulai > JENDELA_MS) {
    percobaan.set(ip, { n: 1, mulai: Date.now() });
  } else {
    p.n += 1;
  }
}

setInterval(() => {
  const sekarang = Date.now();
  for (const [ip, p] of percobaan) {
    if (sekarang - p.mulai > JENDELA_MS) percobaan.delete(ip);
  }
}, 60 * 1000).unref();

function ambilIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

// ---------- Helper HTTP ----------

function kirimJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function bacaBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 10 * 1024) {
        reject(new Error('Body terlalu besar'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (_) { reject(new Error('JSON tidak valid')); }
    });
    req.on('error', reject);
  });
}

function bersihkanKode(v) {
  if (typeof v !== 'string') return null;
  const k = v.trim().toLowerCase();
  if (k.length < 1 || k.length > 40) return null;
  return k;
}

function bersihkanNama(v) {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, 60);
}

function ringkas(p) {
  const gratisTotal = Math.floor(p.stempel / STEMPEL_PER_GRATIS);
  return {
    kode: p.kode,
    nama: p.nama || '',
    stempel_total: p.stempel,
    stempel_kartu: p.stempel % STEMPEL_PER_GRATIS,
    stempel_per_gratis: STEMPEL_PER_GRATIS,
    gratis_tersedia: gratisTotal - p.gratis_diambil,
    gratis_diambil: p.gratis_diambil,
  };
}

function wajibKasir(req, res) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!tokenValid(token)) {
    kirimJson(res, 401, { error: 'Belum login atau sesi habis' });
    return false;
  }
  return true;
}

// ---------- API ----------

async function tanganiApi(req, res, url) {
  const rute = url.pathname;
  const metode = req.method;

  // Halaman pelanggan: cek kartu
  if (metode === 'GET' && rute.startsWith('/api/kartu/')) {
    const kode = bersihkanKode(decodeURIComponent(rute.slice('/api/kartu/'.length)));
    if (!kode) return kirimJson(res, 400, { error: 'Kode tidak valid' });
    const r = await pool.query('SELECT * FROM pembeli WHERE kode = $1', [kode]);
    if (!r.rows.length) return kirimJson(res, 404, { error: 'Kartu tidak ditemukan' });
    const p = r.rows[0];
    const h = await pool.query(
      'SELECT jenis, waktu FROM riwayat WHERE pembeli_id = $1 ORDER BY waktu DESC LIMIT 20',
      [p.id]
    );
    return kirimJson(res, 200, { ...ringkas(p), riwayat: h.rows });
  }

  // Login kasir
  if (metode === 'POST' && rute === '/api/kasir/login') {
    const ip = ambilIp(req);
    const sisa = sisaKunci(ip);
    if (sisa > 0) {
      return kirimJson(res, 429, {
        error: 'Terlalu banyak percobaan salah. Coba lagi nanti.',
        coba_lagi_detik: Math.ceil(sisa / 1000),
      });
    }
    const body = await bacaBody(req);
    if (typeof body.password === 'string' && samaAman(body.password, KASIR_PASSWORD)) {
      percobaan.delete(ip);
      return kirimJson(res, 200, { token: buatToken() });
    }
    catatGagal(ip);
    return kirimJson(res, 401, { error: 'Password salah' });
  }

  // Semua rute di bawah ini khusus kasir
  if (rute.startsWith('/api/kasir/')) {
    if (!wajibKasir(req, res)) return;

    if (metode === 'POST' && rute === '/api/kasir/stempel') {
      const body = await bacaBody(req);
      const kode = bersihkanKode(body.kode);
      if (!kode) return kirimJson(res, 400, { error: 'Kode pembeli tidak valid' });
      const nama = bersihkanNama(body.nama);
      const p = await transaksi(async (c) => {
        const r = await c.query(
          `INSERT INTO pembeli (kode, nama, stempel) VALUES ($1, NULLIF($2, ''), 1)
           ON CONFLICT (kode) DO UPDATE
             SET stempel = pembeli.stempel + 1,
                 nama = COALESCE(NULLIF($2, ''), pembeli.nama)
           RETURNING *`,
          [kode, nama]
        );
        await c.query("INSERT INTO riwayat (pembeli_id, jenis) VALUES ($1, 'stempel')", [r.rows[0].id]);
        return r.rows[0];
      });
      return kirimJson(res, 200, ringkas(p));
    }

    if (metode === 'POST' && rute === '/api/kasir/tukar') {
      const body = await bacaBody(req);
      const kode = bersihkanKode(body.kode);
      if (!kode) return kirimJson(res, 400, { error: 'Kode pembeli tidak valid' });
      const hasil = await transaksi(async (c) => {
        const r = await c.query('SELECT * FROM pembeli WHERE kode = $1 FOR UPDATE', [kode]);
        if (!r.rows.length) return { status: 404, data: { error: 'Pembeli tidak ditemukan' } };
        const p = r.rows[0];
        if (ringkas(p).gratis_tersedia < 1) {
          return { status: 400, data: { error: 'Belum ada Gabin Classic gratis yang bisa ditukar', ...ringkas(p) } };
        }
        const u = await c.query(
          'UPDATE pembeli SET gratis_diambil = gratis_diambil + 1 WHERE id = $1 RETURNING *',
          [p.id]
        );
        await c.query("INSERT INTO riwayat (pembeli_id, jenis) VALUES ($1, 'tukar_gratis')", [p.id]);
        return { status: 200, data: ringkas(u.rows[0]) };
      });
      return kirimJson(res, hasil.status, hasil.data);
    }

    if (metode === 'GET' && rute === '/api/kasir/pembeli') {
      const kode = bersihkanKode(url.searchParams.get('kode') || '');
      if (kode) {
        const r = await pool.query('SELECT * FROM pembeli WHERE kode = $1', [kode]);
        if (!r.rows.length) return kirimJson(res, 404, { error: 'Pembeli tidak ditemukan' });
        return kirimJson(res, 200, ringkas(r.rows[0]));
      }
      const r = await pool.query('SELECT * FROM pembeli ORDER BY id DESC LIMIT 200');
      return kirimJson(res, 200, r.rows.map(ringkas));
    }

    if (metode === 'GET' && rute === '/api/kasir/riwayat') {
      const kode = bersihkanKode(url.searchParams.get('kode') || '');
      const batas = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 50, 1), 200);
      const r = kode
        ? await pool.query(
            `SELECT p.kode, p.nama, h.jenis, h.waktu FROM riwayat h
             JOIN pembeli p ON p.id = h.pembeli_id
             WHERE p.kode = $1 ORDER BY h.waktu DESC LIMIT $2`,
            [kode, batas]
          )
        : await pool.query(
            `SELECT p.kode, p.nama, h.jenis, h.waktu FROM riwayat h
             JOIN pembeli p ON p.id = h.pembeli_id
             ORDER BY h.waktu DESC LIMIT $1`,
            [batas]
          );
      return kirimJson(res, 200, r.rows);
    }
  }

  return kirimJson(res, 404, { error: 'Rute tidak ditemukan' });
}

// ---------- File statis ----------

const BASE = __dirname;
const PUBLIK = fs.existsSync(path.join(BASE, 'public')) ? path.join(BASE, 'public') : BASE;
const PAKAI_DAFTAR_IZIN = PUBLIK === BASE;
// Kalau file web ada di root repo, hanya yang ini yang boleh dibuka.
const DAFTAR_IZIN = new Set(['index.html', 'kasir.html', 'css', 'js']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function kirimFile(req, res, pathname) {
  let rel = pathname;
  if (rel === '/') rel = '/index.html';
  if (rel === '/kasir') rel = '/kasir.html';

  let dekode;
  try { dekode = decodeURIComponent(rel); } catch (_) { dekode = null; }
  if (!dekode || dekode.includes('\0')) {
    res.writeHead(400);
    return res.end('Bad request');
  }

  const penuh = path.normalize(path.join(PUBLIK, dekode));
  if (penuh !== PUBLIK && !penuh.startsWith(PUBLIK + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (PAKAI_DAFTAR_IZIN) {
    const bagianPertama = path.relative(PUBLIK, penuh).split(path.sep)[0];
    if (!DAFTAR_IZIN.has(bagianPertama)) {
      res.writeHead(404);
      return res.end('Tidak ditemukan');
    }
  }

  fs.stat(penuh, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Tidak ditemukan');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(penuh).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(penuh).pipe(res);
  });
}

// ---------- Server ----------

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      await tanganiApi(req, res, url);
    } else if (req.method === 'GET' || req.method === 'HEAD') {
      kirimFile(req, res, url.pathname);
    } else {
      res.writeHead(405);
      res.end('Method not allowed');
    }
  } catch (e) {
    console.error('Error:', e.message);
    if (!res.headersSent) {
      const salah = e.message === 'JSON tidak valid' || e.message === 'Body terlalu besar';
      kirimJson(res, salah ? 400 : 500, { error: salah ? e.message : 'Terjadi kesalahan di server' });
    }
  }
});

siapkanTabel()
  .then(() => {
    server.listen(PORT, () => console.log('GemsCell jalan di port ' + PORT));
  })
  .catch((e) => {
    console.error('Gagal menyiapkan database:', e.message);
    process.exit(1);
  });
