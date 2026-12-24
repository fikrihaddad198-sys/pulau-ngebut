# Pulau Ngebut · elevenlabs.io

Game mobil dunia terbuka dengan dua mode.

- **Mode Anak:** bebas jalan-jalan, kumpulkan bintang, misi, hias mobil, dan balapan ringan. Semua petunjuk penting dibacakan.
- **Mode Dewasa:** karier, kejuaraan, kejar waktu, garis balap, ban aus, kerusakan, kredit, XP, papan waktu, dan pencapaian.

Dua mode punya progres sendiri. Keduanya bisa main bareng lewat beberapa HP.

Main di: https://fikrihaddad198-sys.github.io/pulau-ngebut/

## Balapan di mode Anak

Pencet **Balapan** di layar awal. Petanya bergambar: 12 balapan, dan tiap tiga balapan ada piala. Semuanya bisa dimainkan tanpa baca.

- Jalur warna di aspal: hijau ngebut, kuning pelan sedikit, merah pelan.
- Di atas layar: medali posisi, bendera putaran, dan waktu.
- Setir dan remnya dibantu, jadi pencet GAS saja sudah bisa sampai finis. Banyaknya bantuan diatur di pengaturan orang tua.
- Selesai balapan mobilnya naik podium. Bintang, misi, stiker, dan balapan menaikkan level.
- Gambar mobil di bawah peta kecil menunjukkan ban dan bodi. Mobilnya tidak jadi lambat. Dibetulkan lewat servis di bengkel.
- Batas waktu main tetap berlaku.

## Mode Dewasa

Pencet **Dewasa** di layar awal, lalu jawab soal hitungannya. Balik ke mode Anak: pencet **Mode Anak**, tanpa soal.

- **Garis balap** di aspal: hijau gas, kuning pelan sedikit, merah rem. Bisa dibuat penuh, di tikungan saja, atau mati. Garisnya dihitung dari lengkungan jalan, kecepatan idealnya dari kemampuan mobil yang dipakai.
- **12 sirkuit**, 1,2 sampai 8,9 km, masing-masing bisa dua arah.
- **Karier** 5 seri, 20 balapan. Emas 3 poin, perak 2, perunggu 1. Butuh 6 poin untuk membuka seri berikutnya.
- **Kejuaraan** 5 piala, tiap piala 3 atau 4 balapan dengan poin 10, 7, 5, 3, 2, 1.
- **Kejar waktu** sendirian, lap sepuasnya. **Papan waktu** membandingkan rekor dengan 8 lawan buatan game, dan disimpan di HP masing-masing.
- Ban aus dan bodi rusak mengurangi cengkeraman dan tenaga sedikit. Servis di halaman persiapan balapan atau di bengkel.

## Garasi dan drift

Bintang dipakai di garasi untuk mesin (top speed), turbo (akselerasi), transmisi (gigi lebih banyak, opernya lebih cepat), kaki-kaki (handling), bodykit, sayap, ban, velg, gambar, lampu, dan klakson. Tiga batang di atas mobil menunjukkan kemampuannya.

Cara drift: pencet panah belok, lalu pencet **DRIFT** sekali. Mobil terus drift selama gasnya ditahan, walau panahnya sudah dilepas. Berhenti drift: lepas gas, atau pencet panah lawannya sebentar. Panah lawan ditahan = ekornya dilempar ke sisi lain. Selama DRIFT ditahan, mobil melambat. DRIFT ditahan waktu pelan sambil belok = putar balik.

## Kereta dan palang pintu

Tiga kereta keliling pulau: kereta penumpang, kereta kebun binatang, dan kereta barang. Di 11 perlintasan ada lampu, bel, dan palang. Mobil ngerem sendiri di depan palang yang tutup. Yang mau nunggu dapat 10 bintang. Kereta selalu berhenti kalau ada mobil di rel.

## Main bareng

Buka link di atas di semua HP, pencet **Bareng**, lalu pencet 3 gambar yang sama di tiap HP. Urutannya bebas. Maksimal 4 HP. HP saling terhubung langsung (WebRTC). Kalau jaringannya tidak mengizinkan, misalnya lewat hotspot, datanya dititipkan lewat papan pesan umum (MQTT). Yang dikirim cuma gerak mobil dan klakson, tidak ada nama dan tidak ada obrolan.

## Kalau gambarnya patah-patah

Buka pengaturan orang tua, lalu cek baris **Gambar**.

- **Otomatis** (bawaan): game mengukur kelancaran di HP itu, lalu menurunkan atau menaikkan mutu gambarnya sendiri. Waktu balapan mutunya cuma bisa turun, tidak naik.
- **Paling ringan** sampai **Bagus**: mutunya dikunci di pilihan itu.
- **Angka kelancaran**: menampilkan jumlah gambar per detik di bawah layar. Berguna untuk mencari penyebab kalau masih berat.

## Kredit

- Model mobil dasar: Car Concept, Khronos Group (CC BY 4.0), diubah
- Suara pemandu: ElevenLabs (elevenlabs.io), suara "Lia", dibuat dengan akun gratis. Tidak untuk dipakai komersial
- Suara ban selip: Kenney (CC0)
- three.js (MIT)
- Server untuk saling menemukan: PeerServer Cloud milik PeerJS
- Papan pesan umum untuk cadangan dan titipan: EMQX, HiveMQ, Eclipse Mosquitto
