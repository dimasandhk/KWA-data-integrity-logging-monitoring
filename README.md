# Sistem Monitoring Integritas File

Proyek ini merupakan simulasi sederhana untuk mendeteksi perubahan mencurigakan pada folder sensitif. Aplikasi memantau folder `secure_files/`, menjaga baseline hash setiap file, mencatat aktivitas ke `logs/security.log`, dan menyediakan ringkasan baik melalui CLI maupun dashboard web mini berbasis Express.

## Fitur Utama

- **Verifikasi integritas** menggunakan hash SHA-256 yang tersimpan pada `hash_db.json`.
- **Pemantauan perubahan real-time** (penambahan, pengubahan, penghapusan) dengan sistem log bertingkat: `INFO`, `WARNING`, `ALERT`.
- **Logging komprehensif** ke `logs/security.log` dengan format `[YYYY-MM-DD HH:mm:ss] LEVEL: Pesan`.
- **Ringkasan cepat** jumlah file aman, jumlah masalah, dan waktu anomali terakhir lewat perintah CLI.
- **Dashboard web mini** (`/` dan `/api/summary`) menampilkan status terkini.

## Struktur Proyek

```
├── hash_db.json            # Baseline hash file (di-update otomatis)
├── logs/
│   └── security.log        # Riwayat aktivitas keamanan
├── secure_files/           # Folder yang diawasi
│   ├── config.json
│   └── data.txt
├── src/
│   ├── fileScanner.js      # Utilitas pemindaian file rekursif
│   ├── hashManager.js      # Baca/tulis baseline hash
│   ├── logSummary.js       # Parser & ringkasan security.log
│   ├── logger.js           # Helper logging ter-format
│   ├── monitor.js          # Script utama monitoring
│   ├── report.js           # CLI ringkasan log
│   └── server.js           # Dashboard web Express
└── package.json
```

## Persiapan

1. Pastikan Node.js sudah terpasang (v18+ direkomendasikan).
2. Instal dependensi:

```powershell
npm install
```

## Cara Menggunakan

### 1. Pemeriksaan Sekali Jalan

Menjalankan pemeriksaan integritas, memperbarui baseline, lalu berhenti.

```powershell
npm run monitor:once
```

### 2. Mode Pemantauan Berkelanjutan

Menjalankan monitoring dan watcher untuk mendeteksi perubahan secara real-time. Tekan `Ctrl+C` untuk berhenti.

```powershell
npm run monitor
```

### 3. Ringkasan Log

Menampilkan jumlah file aman, jumlah masalah, dan waktu anomali terbaru berdasarkan `security.log`.

```powershell
npm run report
```

### 4. Dashboard Web Opsional

Menjalankan server Express pada `http://localhost:3000` dengan tampilan dashboard dan endpoint JSON.

```powershell
npm run web
```

## Simulasi Alert

Aplikasi mensimulasikan pengiriman alert dengan mencetak pesan ke konsol (`[ALERT-SIMULATION] ...`). Integrasikan ke sistem notifikasi sesungguhnya dengan mengganti fungsi tersebut pada `src/monitor.js`.

## Pengujian

- **Menambahkan file baru** ke `secure_files/` akan tercatat sebagai `ALERT`.
- **Mengubah isi file** memicu `WARNING` dan pembaruan hash baseline.
- **Menghapus file baseline** memicu `ALERT` "missing".
- Hapus `hash_db.json` bila ingin memulai baseline baru dari awal.
