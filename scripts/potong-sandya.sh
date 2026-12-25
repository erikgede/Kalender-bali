#!/usr/bin/env bash
# Membuat berkas audio Puja Tri Sandya untuk app dari MP3 Dwi Setyawan (berlisensi; surat dan MP3 asli tidak di repo).
# Pakai: scripts/potong-sandya.sh <mantram.mp3>
# Hanya memotong, mengecilkan volume, dan mengubah format. Lafal, urutan, dan tempo tidak diubah (Pasal 4 lisensi).
set -euo pipefail
SUMBER=$1
KE="$(dirname "$0")/../assets/audio"
# Detik di MP3 asli. Semua batas jatuh di jeda hening antarbaris.
LENGKAP_MULAI=74.3  LENGKAP_AKHIR=311.6   # pemilik: mantram mulai 1:13 (sebelumnya pembukaan); suara pertama di 1:14,5
GAYATRI_MULAI=74.3   GAYATRI_AKHIR=119.6
IOS_AKHIR=100.4                            # dua baris pertama Gayatri; iOS menolak suara notifikasi > 30 dtk
NORMAL=-3dB                                # puncak MP3 asli +0,6 dBTP
PELAN=-13dB

potong() { # mulai akhir volume berkas opsi-encoder...
  local mulai=$1 akhir=$2 vol=$3 berkas=$4; shift 4
  local lama; lama=$(awk "BEGIN{print $akhir-$mulai}")
  ffmpeg -v error -y -i "$SUMBER" -map_metadata -1 \
    -af "pan=mono|c0=0.5*c0+0.5*c1,atrim=$mulai:$akhir,asetpts=PTS-STARTPTS,volume=$vol,afade=t=in:d=0.1,afade=t=out:st=$(awk "BEGIN{print $lama-0.3}"):d=0.3" \
    "$@" "$KE/$berkas"
}
potong $LENGKAP_MULAI $LENGKAP_AKHIR $NORMAL tri-sandya.m4a -c:a aac -b:a 64k -ar 44100 -movflags +faststart
potong $GAYATRI_MULAI $GAYATRI_AKHIR $NORMAL gayatri.m4a -c:a aac -b:a 64k -ar 44100 -movflags +faststart
potong $GAYATRI_MULAI $IOS_AKHIR $NORMAL tri_sandya_normal.wav -c:a pcm_s16le -ar 22050
potong $GAYATRI_MULAI $IOS_AKHIR $PELAN tri_sandya_pelan.wav -c:a pcm_s16le -ar 22050
potong $GAYATRI_MULAI $GAYATRI_AKHIR $NORMAL tri_sandya_normal_android.ogg -c:a libvorbis -q:a 3 -ar 32000
potong $GAYATRI_MULAI $GAYATRI_AKHIR $PELAN tri_sandya_pelan_android.ogg -c:a libvorbis -q:a 3 -ar 32000
