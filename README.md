# Pulau Ngebut · elevenlabs.io

Game mobil dunia terbuka untuk anak kecil. Bebas jalan-jalan, kumpulkan bintang, hias mobil, balapan, dan main bareng teman lewat beberapa HP.

Main di: https://fikrihaddad198-sys.github.io/pulau-ngebut/

## Garasi dan drift

Bintang dipakai di garasi untuk mesin (top speed), turbo (akselerasi), transmisi (gigi lebih banyak, opernya lebih cepat), kaki-kaki (handling), bodykit, sayap, ban, velg, gambar, lampu, dan klakson. Tiga batang di atas mobil menunjukkan kemampuannya.

Cara drift: pencet panah belok, lalu pencet **DRIFT** sekali. Mobil terus drift selama gasnya ditahan, walau panahnya sudah dilepas. Berhenti drift: lepas gas, atau pencet panah lawannya sebentar. Panah lawan ditahan = ekornya dilempar ke sisi lain. Selama DRIFT ditahan, mobil melambat. DRIFT ditahan waktu pelan sambil belok = putar balik.

## Kereta dan palang pintu

Tiga kereta keliling pulau: kereta penumpang, kereta kebun binatang, dan kereta barang. Di 11 perlintasan ada lampu, bel, dan palang. Mobil ngerem sendiri di depan palang yang tutup. Yang mau nunggu dapat 10 bintang. Kereta selalu berhenti kalau ada mobil di rel.

## Main bareng

Buka link di atas di semua HP, pencet **Bareng**, lalu pencet 3 gambar yang sama di tiap HP. Urutannya bebas. Maksimal 4 HP. HP saling terhubung langsung (WebRTC). Kalau jaringannya tidak mengizinkan, misalnya lewat hotspot, datanya dititipkan lewat papan pesan umum (MQTT). Yang dikirim cuma gerak mobil dan klakson, tidak ada nama dan tidak ada obrolan.

## Kredit

- Model mobil dasar: Car Concept, Khronos Group (CC BY 4.0), diubah
- Suara pemandu: ElevenLabs (elevenlabs.io), suara "Lia", dibuat dengan akun gratis. Tidak untuk dipakai komersial
- Suara ban selip: Kenney (CC0)
- three.js (MIT)
- Server untuk saling menemukan: PeerServer Cloud milik PeerJS
- Papan pesan umum untuk cadangan dan titipan: EMQX, HiveMQ, Eclipse Mosquitto
