# Pulau Ngebut

Game mobil dunia terbuka untuk anak kecil. Bebas jalan-jalan, kumpulkan bintang, hias mobil, balapan, dan main bareng teman lewat beberapa HP.

Main di: https://fikrihaddad198-sys.github.io/pulau-ngebut/

## Main bareng

Buka link di atas di semua HP, pencet **Bareng**, lalu pencet 3 gambar yang sama di tiap HP. Urutannya bebas. Maksimal 4 HP. HP saling terhubung langsung (WebRTC). Kalau jaringannya tidak mengizinkan, misalnya lewat hotspot, datanya dititipkan lewat papan pesan umum (MQTT). Yang dikirim cuma gerak mobil dan klakson, tidak ada nama dan tidak ada obrolan.

## Kredit

- Model mobil dasar: Car Concept, Khronos Group (CC BY 4.0), diubah
- Suara ban selip: Kenney (CC0)
- three.js (MIT)
- Server untuk saling menemukan: PeerServer Cloud milik PeerJS
- Papan pesan umum untuk cadangan dan titipan: EMQX, HiveMQ, Eclipse Mosquitto
