<p align="center">
  <img src="docs/banner.png" alt="Likgram" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Android-9%2B-3ddc84?style=for-the-badge&logo=android&logoColor=white" alt="Android 9+">
  <img src="https://img.shields.io/badge/Based%20on-Cherrygram-ef4444?style=for-the-badge" alt="Based on Cherrygram">
  <img src="https://img.shields.io/badge/License-GPL-7c3aed?style=for-the-badge" alt="GPL">
</p>

# Likgram

Klien Telegram tidak resmi dengan tampilan kaca (liquid glass) ala iOS, berbasis [Cherrygram](https://github.com/arsLan4k1390/Cherrygram).

- Package: `com.likgram.android`
- Channel: [@likgramm](https://t.me/likgramm) · Grup: [@likgramchat](https://t.me/likgramchat)

## Cara build

Build berjalan lewat GitHub Actions (`.github/workflows/android-build.yml`), otomatis setiap push ke `main` atau manual dari tab Actions.

Secret yang perlu ditambahkan di **Settings > Secrets and variables > Actions**:

| Secret | Isi |
|---|---|
| `TG_API_ID` | API ID dari https://my.telegram.org (wajib) |
| `TG_API_HASH` | API hash dari my.telegram.org (wajib) |
| `KEYSTORE_B64`, `KEY_ALIAS`, `KEY_PASSWORD` | Kunci tanda tangan sendiri (opsional; kalau kosong memakai kunci debug sementara) |

Hasil build ada di artifact `apk` pada halaman run.

## Cara kerja

Workflow mengambil source Cherrygram yang dikunci ke satu commit yang terbukti bisa dibuild (11.4.0), lalu menerapkan patch dari `.github/patches/`, font Inter, nama dan logo Likgram, dan tautan channel/grup. Tampilan dikelola sebagai patch, bukan salinan seluruh source.

## Catatan

- Cherrygram versi terbaru (11.7.0) belum bisa dibuild dari source publiknya karena sebagian file sengaja tidak diunggah pembuatnya. Pin akan dinaikkan setelah itu diperbaiki.
- Notifikasi push (FCM) memerlukan proyek Firebase untuk package `com.likgram.android`; konfigurasi saat ini masih milik package lama.

## Kredit dan lisensi

Likgram tidak berafiliasi dengan Telegram maupun Cherrygram. Mengikuti lisensi GPL-3.0-or-later beserta ketentuan tambahan Cherrygram; pemberitahuan hak cipta dan atribusi upstream dipertahankan.

- Cherrygram: https://github.com/arsLan4k1390/Cherrygram
- Telegram untuk Android: https://github.com/DrKLO/Telegram
