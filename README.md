# CampRush v6.3 — Programme banners and moderated Public Q&A

## What is new
- Upload one programme photo/banner during Create event or Edit event.
- Preview before saving; replace or remove the image later.
- JPG/PNG/WebP inputs, maximum 8 MB. Images are resized and stored as JPEG to fit the browser demo.
- Uploaded images appear on event details, event cards, featured-event artwork and organiser listings.
- Existing private conversations remain separate from Public Q&A.
- Students can optionally allow an anonymous version of a question to be published. The checkbox starts unticked; older questions remain private.
- Only the event's organiser can select an allowed question, edit its public wording, write the public answer and publish it after review.
- Public Q&A shows the reviewed question and answer without the student's name. It never publishes the whole private conversation.
- The organiser can edit, hide or republish answers. Other students cannot post directly into Public Q&A.

## Try it
1. Open index.html using a static server (or the same hosting method as the previous ZIP).
2. Choose Organizer + Student. The University Admin + Organizer view is also retained.
3. Organiser: Create event, or Manage event > Edit event. Select a photo/banner and complete the event form.
4. Student: open that event > Ask the organizer privately. Type a question. If you allow anonymous publication, tick the permission checkbox before sending.
5. Organiser: open the event > Student questions > Use in public Q&A.
6. Review the question, write an answer, tick the review checkbox, then Publish Q&A.
7. Students see the published answer under Public Q&A. The organiser can Edit, Hide from students or Republish.
8. The single-file alternative is CampRush-v6.3-single.html. index.html is the side-by-side demonstration.

## Important prototype limits
This is still a browser-local demonstration. Role filtering is for prototype behaviour, not secure server-side access control: records reside in the browser. Do not use real private information. Separate phones do not share data until a backend is connected. Programme photos use browser storage, so storage limits apply. A failed image save reports an error and restores the previous event.

## Verification
node check.cjs
node check-v63.cjs

---

# CampRush v6.3 — Kod penuh yang disusun semula

Versi ini menggunakan HTML, CSS dan JavaScript biasa. Tiada framework, pemasangan
npm atau proses build diperlukan untuk membuka aplikasi.

## Cara buka

1. Extract semua kandungan ZIP dahulu.
2. Buka **index.html** dalam Chrome atau Edge untuk demo beberapa skrin.
3. Pilih **Organizer + Student** untuk demo interaksi dua akaun.
4. Pilih **Start from sign-in** untuk mulakan demo daripada login.
5. Untuk satu aplikasi sahaja, buka **app.html**.
6. Jika mahu satu fail HTML sahaja, buka **CampRush-v6.3-single.html**.

Kekalkan susunan folder asal. Jangan buka index.html terus dari dalam ZIP.
Jika pelayar menghadkan fail tempatan, buka folder ini di terminal dan jalankan:

```sh
python -m http.server 8000
```

Kemudian buka http://localhost:8000/ dalam pelayar.

## Akaun demo

| Peranan | Email / matric | Password |
|---|---|---|
| Student | alif@student.uitm.edu.my atau 2026123456 | password123 |
| Student kedua | danish@student.uitm.edu.my atau 2026654321 | password123 |
| Club Organizer | cosmic@camprush.my | club1234 |
| University Administrator | admin@camprush.my | Admin@123 |

## Fungsi setiap fail

| Fail | Tujuan |
|---|---|
| index.html | Struktur demo tiga telefon dan butang pilihan paparan |
| demo.css | Reka bentuk bingkai telefon dan halaman demo |
| demo.js | Menyelaraskan data antara skrin dalam demo |
| app.html | Struktur asas satu aplikasi |
| styles.css | Semua warna, saiz tulisan, jarak, komponen dan responsive styling |
| data.js | Data contoh, senarai kategori/fakulti/kelab dan simpanan pelayar |
| ui.js | Ikon SVG, pemformatan tarikh dan komponen HTML kecil |
| views.js | Kandungan setiap halaman seperti Home, Profile, Calendar dan Event Details |
| app.js | Tindakan pengguna, validasi borang, login, RSVP dan peringatan |
| assets/ | Ilustrasi kampus, robot dan avatar |
| CampRush-v6.3-single.html | Versi satu fail yang dijana daripada kod di atas |
| build_single.py | Skrip pilihan untuk menjana semula versi satu fail |
| check.cjs | Semakan automatik pilihan; jalankan `node check.cjs` |
| FEATURE-CHECKLIST.md | Fungsi yang tersedia dan batasan demo |
| BACKEND-REQUIREMENTS.md | Keperluan untuk menjadikannya sistem sebenar |

## Panduan edit yang paling mudah

**Tukar warna:** buka styles.css dan ubah pemboleh ubah dalam `:root`, contohnya
`--purple`, `--orange`, `--ink`, `--background` dan `--line`.

**Tukar paparan Home:** cari `function home(A)` dalam views.js. Bahagian ini
mengandungi header, greeting, carian, shortcut, kategori dan kad acara utama.

**Tukar data contoh:** buka data.js dan cari `seed()`. Tarikh acara dijana relatif
kepada hari data contoh mula dicipta. Selepas mengubah seed, tekan Reset demo
untuk memuatkan data contoh yang baru.

**Tukar cara tindakan berfungsi:** dalam app.js, `actions` mengurus klik butang
manakala `forms` mengurus penghantaran borang. Contoh: `actions.register`
mengurus RSVP dan `forms.profile` menyimpan perubahan profil.

**Tukar tempoh popup:** cari `showToast()` dalam app.js. Event popup menggunakan
4500 ms; notis lain menggunakan 9000 ms. Sejarahnya kekal di Alerts.

**Tukar peraturan cadangan:** cari `recommendationScore()` dalam app.js.
Interests +5, followed club +3, preferred format +2, joined/saved category +2,
matching faculty +1 dan popularity sehingga +1.

**Tukar peringatan:** cari `reminderCheck()` dalam app.js. Ia diperiksa setiap
30 saat ketika demo terbuka; tempoh peringatan ialah 24 jam sebelum acara atau
deadline yang berkaitan. Pilihan on/off tersedia di Profile → Settings.

Selepas mengedit fail berasingan, index.html dan app.html menggunakan perubahan
tersebut secara langsung. Jalankan `python build_single.py` jika mahu menjana
semula CampRush-v6.3-single.html juga.

## Aliran profil

Profile membuka ringkasan profil dahulu. Edit profile membuka borang.
Save profile menyimpan perubahan dan kembali ke ringkasan. Kembali tanpa
menyimpan membuang perubahan borang yang belum disimpan.

## Aliran demo acara

1. Organizer mencipta acara dengan masa mula/tamat, venue dan deadline.
2. Student yang follow kelab menerima popup dan rekod dalam Alerts.
3. Student membuka acara, menyemak butiran dan mendaftar.
4. Organizer menerima notifikasi dan nama student muncul dalam senarai peserta.
5. Acara berdaftar muncul dalam Calendar dan My Events.
6. Jika masa bertindih, aplikasi memberi amaran sebelum pendaftaran diteruskan.
7. Organizer membuka check-in dan memaparkan kod di venue.
8. Student memasukkan kod dan attendance dikemas kini.

## Perubahan reka bentuk

- Tajuk lebih seimbang dan kurang besar.
- Warna, border, radius, ikon dan jarak menggunakan gaya yang konsisten.
- Home mengikut susunan mockup terbaru: branding, greeting, headline, search,
  shortcut, kategori, featured event dan personalized suggestions.
- Teks acara, jumlah peserta dan tarikh menggunakan data sebenar dalam demo;
  nombor tidak di-hard-code hanya untuk menyerupai mockup.
- Ilustrasi ialah SVG tempatan yang boleh diedit; tiada font atau CDN luar.

## Batasan

Ini ialah prototype browser-local. Pengesahan email dan reset password disimulasikan;
kod dipaparkan pada skrin. Google sign-in, email sebenar, background push dan
perkongsian antara peranti belum disambungkan. SHA-256 dalam demo bukan pengganti
servis authentication production. Jangan gunakan password sebenar atau data sensitif.

V6 menggunakan simpanan demo berasingan daripada V5.1; rekod lama tidak dipadam,
tetapi tidak dimigrasikan ke versi ini. Attendance berfungsi, tetapi e-merit rasmi
memerlukan peraturan dan integrasi yang diluluskan universiti.

## Kemas kini kad acara V6.1

Kad discovery, recommendations dan My Events kini mempunyai ikon kategori,
warna pastel berbeza, ikon tarikh/lokasi, progress kapasiti, badge status dan
butang View event. Versi ini menggunakan rekod V6 yang sama.

## Kemas kini V6.2 — Admin, background dan notifikasi

- Empat skrin: Sign in, Student, Club Organizer dan University Admin.
- Butang **University Admin** di bahagian atas membuka paparan admin sahaja.
- Admin masuk secara automatik pada skrin demo; akaun manual masih
  `admin@camprush.my` / `Admin@123`.
- Dashboard admin memaparkan statistik, kelulusan akaun kelab, pengumuman
  rasmi, senarai acara dan Alerts.
- Background luar telefon kini berwarna ungu gelap / navy supaya skrin
  telefon yang cerah lebih menonjol.
- Pada desktop biasa, All interfaces menyusun empat telefon sebagai dua
  lajur. Pada skrin besar, empat telefon boleh muncul dalam satu baris.
  Pada telefon, paparan disusun satu lajur.
- Alerts menggunakan ikon dan warna mengikut jenis, masa relatif, badge
  belum dibaca serta tarikh dan lokasi bagi notifikasi acara.
- Penapis All / Unread / Events dan Mark all read disertakan.
- Membuka Alerts tidak terus menandakan semua mesej sebagai dibaca.
  Klik notifikasi untuk membacanya, atau gunakan Mark all read.
- Popup mempunyai ikon jenis, warna, maklumat, butang tutup dan progress
  masa. Event popup kekal 4.5 saat, notis lain 9 saat.
- Data contoh baharu mengandungi rekod RSVP yang berkaitan dengan acara
  demo dan satu permohonan Arts Society untuk dicuba oleh admin.
- Simpanan V6 yang sedia ada dikekalkan. Jika data lama tiada permohonan
  kelab atau notifikasi, rekod contoh tidak ditambah secara automatik.
  Reset demo memuatkan data contoh baharu, tetapi memadam perubahan demo
  yang telah dibuat; gunakan hanya jika anda mahu bermula semula.
- Ini kekal browser-local. Skrin University Admin ialah akaun demo, bukan
  akses pentadbir production. Tiada backend atau perkongsian antara peranti.
