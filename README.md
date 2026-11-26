# VITA: Vital Information and Tracking Application

Prototipe aplikasi screening retinopati diabetik berbasis foto fundus untuk Puskesmas.
Dibuat oleh Kelompok 5, Teknologi Kesehatan Digital, Fakultas Ilmu-Ilmu Kesehatan Unsoed.

## Struktur

```
vita/
├── index.html                  # Halaman utama (peran Kader dan Puskesmas)
├── css/style.css               # Tampilan, mengikuti desain Figma
├── js/app.js                   # Logika aplikasi
├── netlify/functions/analyze.js  # Fungsi server untuk analisis AI
├── netlify.toml                # Konfigurasi Netlify
└── README.md
```

## Menjalankan di komputer

Cukup buka `index.html` di browser. Fitur analisis AI akan memakai simulasi karena fungsi server belum berjalan.

Untuk mencoba fitur AI sungguhan, gunakan Netlify CLI:

```bash
npm install -g netlify-cli
netlify dev
```

Lalu buka alamat yang ditampilkan (biasanya http://localhost:8888).

## Deploy ke Netlify

1. Upload repositori ini ke GitHub.
2. Di Netlify, pilih **Add new site → Import an existing project**, lalu pilih repositori ini.
3. Biarkan build command kosong dan publish directory `.`.
4. Di **Site configuration → Environment variables**, tambahkan:
   - `ANTHROPIC_API_KEY`: kunci dari console.anthropic.com (wajib)
   - `ANTHROPIC_MODEL`: opsional, model yang dipakai (default `claude-sonnet-5-5`)
5. Deploy ulang situs agar variabel baru terbaca.

## Catatan

- Data pasien disimpan di `localStorage` browser, sehingga hanya ada di perangkat yang sama. Untuk data bersama antar perangkat, gunakan database seperti Supabase.
- Hasil AI adalah saran dan wajib ditinjau tenaga kesehatan. Prototipe ini belum divalidasi secara klinis.
- Gunakan data simulasi atau data pasien yang sudah mendapat izin dan persetujuan etik.
