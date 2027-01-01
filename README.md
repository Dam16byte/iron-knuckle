# Iron Knuckle

Game lawan 3D. Pilih Shwe Tha, Mahakan, Belang, Apolaki atau Yeak.

- `site/` game dan versi web yang boleh dipasang
- `android/` app Android: game ada di dalam, dan ia ambil versi baru dari laman awam
- `tools/build.py` masukkan game terbaru ke dalam `site/`
- `tools/stamp.py` cap jari setiap fail, supaya telefon hanya muat turun yang berubah
- `.github/workflows/release.yml` setiap push ke `main` terbitkan laman dan APK

Nombor versi ada dalam fail `VERSION`.

Kod dalam `site/lib` ialah three.js, lesen MIT (`site/lib/LICENSE-three.txt`). Fon Anton dan Saira Condensed di bawah lesen SIL Open Font License.

Rakaman harimau, penonton, robot dan pengacara semuanya CC0. Senarainya ada dalam `site/CREDITS-BUNYI.txt`.
