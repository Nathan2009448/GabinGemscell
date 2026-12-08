# GemsCell - Kartu Stempel Digital

## Cara menjalankan
Butuh Node.js 18+ (tanpa install paket apa pun).

    cd code
    node server.js

- Halaman pelanggan: http://localhost:3000
- Meja kasir:        http://localhost:3000/kasir  (password: Gabin2010)

Ubah password / port lewat environment variable:

    KASIR_PASSWORD=passwordBaru PORT=8080 node server.js

## Struktur
    code/
      server.js          server + API + cek password kasir
      package.json
      data/db.json       data pembeli (dibuat otomatis)
      public/
        index.html       halaman cek kartu
        kasir.html       meja kasir
        css/style.css    tampilan
        js/decor.js      hiasan latar & ikon
        js/card.js       logika halaman kartu
        js/kasir.js      logika kasir

Aturan: 1 pembelian = 1 stempel, 10 stempel = 1 Gabin Classic gratis.
Password dicek di server (bukan di browser) dan login dibatasi 5 percobaan salah per 5 menit.
