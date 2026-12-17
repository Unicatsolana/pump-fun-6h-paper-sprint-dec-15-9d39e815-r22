# Test results — entry 22 (e22), konsentrasi sizing untuk forward 6h

Verdict: **submit.** Mekanisme berubah nyata dari e21 ke arah bentuk
cutoff board: mint lebih sedikit, ukuran per mint lebih besar, stub
winner lebih besar. Prediksi hanya dari data server; angka lokal di
bawah ini alat iterasi internal, bukan gap, bukan prediksi rank,
bukan klaim kandidat.

## Board server yang dilawan

- Bounty u-bryanphan-pump-fun-6h-paper-sprint-dec-15-9d39e815,
  deadline 2026-12-17T10:40Z, paid 10, free, Force_Last.
- Board 2026-12-17T03:58Z: rank1 +430,720 SOL, fills 10823,
  mints 141. Cutoff rank10 +110,201 SOL, fills 760, mints 29,
  PnL/mint 3,8. Kita e20 rank14 +89,673 SOL, fills 2675,
  mints 124, PnL/mint 0,72, gap board -20,528 SOL.
- e21 tersubmit 02:47Z belum tampil di board saat cek 03:58Z.
- Skor hadiah: net PnL forward 6h segar (final 10:40-16:40Z),
  board dev adalah sampel 24h. Rank14 dan rank500 sama-sama $0,
  yang menentukan ekor kanan distribusi 6h, bukan median dev.

## Kenapa e20/e21 kalah dari cutoff

Breadth kita sudah dekat rank1, fills per mint dekat cutoff,
PnL per mint jauh di bawah keduanya. Kas tersebar ke 124 mint
dengan seed 0,25 equity dan bank rung mengambil 0,4 posisi,
jadi mint yang jalan tidak pernah memegang ukuran cukup untuk
menutup -20,528 SOL. Gate entry bukan masalahnya: ronde e17-e21
melonggarkan gate, lane idle, add-on-dip, hold-winner, semua
runtuh. Yang belum digerakkan bersamaan: ukuran seed naik,
bank diperlambat, mint tambahan wave dimatikan.

## Varian compound gate dibuang

Versi pertama e22: compounding menyala di equity >= 50 SOL.
Di 13 window 6h internal hasilnya identik persis e21, gate tidak
pernah menyala di window sepanjang window final. Di dev 24h
sim turun. Mekanisme yang tidak menyala di window penentu
bukan perubahan metode, jadi dibuang sebelum submit.

## Yang terpasang

Basis e21 persis, lima angka berubah: seedFrac 0,25 ke 0,38,
earlySeedFrac 0,4 ke 0,52, bankFrac 0,4 ke 0,25, breadthTarget
10 ke 5, waveExtra 5 ke 0. Causal, tanpa lookahead: semua
keputusan dari slot dan event batch yang sudah lewat.

## Tes internal (alat iterasi, bukan prediksi)

- 13 window 6h tumpang tindih dari dev, 4 failed-tx key:
  mean e22 9,80/10,60/10,66/9,93 lawan e21 8,13/9,00/8,59/8,75;
  max window e22 32,61/35,93/37,17/31,27 lawan e21
  26,77/27,16/26,35/25,78. Median campur, ekor kanan naik di
  semua key. Guardrail lolos 12/13, 12/13, 12/13, 11/13;
  window gagal yang sama dengan e21 (drawdown di atas 50%
  di window runtuh), drawdown e22 lebih dalam di window itu.
- Rolling resmi 7 window: pass 7/7, med 7,53, q3 29,35
  (e21 med 15,30 q3 19,69). Median turun, q3 naik: itu
  pertukaran yang disengaja untuk top-10 dari 3404 entry.
- Dev 24h sim: 63,99, fills 2046, mints 88. Turun dari e21
  karena kas terkunci lebih lama di mint lebih sedikit
  sepanjang 24h. Board dev akan menunjukkan angka lebih
  rendah dari e20; hadiah tidak dibayar dari board dev.
- Seed 0,55 ke atas runtuh (pass guardrail 7/13), seed 0,38
  di bawah tebing itu. Brake drawdown lebih ketat diuji dan
  menurunkan mean, tidak dipasang.

## Risiko yang diakui

Drawdown lebih dalam: window final yang runtuh seperti window
gagal internal menggugurkan guardrail, sama seperti e21 di
window yang sama. Round trip tetap 22-27 per window internal,
di atas minimum 20, margin tipis kalau window final sepi.
