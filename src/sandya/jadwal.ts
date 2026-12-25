import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { tr } from '@/bahasa';
import { cekIzinBerubah } from '@/pengingat/izin';
import { SANDYA_TAMPIL } from '@/toko';
import { FILE_SUARA, NAMA_SESI, rencanaNotifikasi, type KanalSandya, type PengaturanSandya } from './rencana';

/** Penanda data notifikasi Tri Sandya, supaya hanya jadwal ini yang dihapus saat diatur ulang. */
export const JENIS = 'tri-sandya';
const GETAR = [0, 400, 250, 400];

/** Dipanggil bila alarm Tri Sandya berbunyi saat aplikasi sedang terbuka (dipasang oleh SinkronSandya). */
let saatBerbunyiDiDepan: (() => void) | null = null;
export function pantauBerbunyiDiDepan(f: () => void): () => void {
  saatBerbunyiDiDepan = f;
  return () => {
    if (saatBerbunyiDiDepan === f) saatBerbunyiDiDepan = null;
  };
}

Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    const d = n.request.content.data;
    // Aplikasi sedang terbuka saat alarm Tri Sandya: pemutar di aplikasi langsung memutar mantram
    // lengkap, jadi suara notifikasi yang terpotong tidak ikut berbunyi bersamaan.
    const putarSendiri = d?.jenis === JENIS && !!saatBerbunyiDiDepan && d?.bunyi !== false;
    if (putarSendiri) saatBerbunyiDiDepan?.();
    return {
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: !putarSendiri,
      shouldSetBadge: false,
    };
  },
});

async function siapkanKanal() {
  if (Platform.OS !== 'android') return;
  const kanal: { id: KanalSandya; nama: string; suara: string | null }[] = [
    { id: 'sandya-normal', nama: 'Puja Tri Sandya', suara: FILE_SUARA.android.Normal },
    { id: 'sandya-pelan', nama: 'Puja Tri Sandya (pelan)', suara: FILE_SUARA.android.Pelan },
    { id: 'sandya-senyap', nama: 'Puja Tri Sandya (senyap)', suara: null },
  ];
  for (const k of kanal)
    await Notifications.setNotificationChannelAsync(k.id, {
      name: k.nama,
      importance: Notifications.AndroidImportance.HIGH,
      sound: k.suara,
      vibrationPattern: GETAR,
      enableVibrate: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
}

/** Minta izin notifikasi. true bila diizinkan. */
export async function mintaIzin(): Promise<boolean> {
  const ada = await Notifications.getPermissionsAsync();
  if (ada.granted) return true;
  if (!ada.canAskAgain) return false;
  const baru = await Notifications.requestPermissionsAsync();
  // Jadwal yang tadi dilewati karena belum diizinkan dipasang sekarang.
  await cekIzinBerubah();
  return baru.granted;
}

let antrean: Promise<void> = Promise.resolve();
/**
 * Hapus semua jadwal Tri Sandya lalu jadwalkan ulang sesuai pengaturan (harian, di HP sendiri).
 * Berurutan: jam yang diubah dengan ketukan cepat tidak meninggalkan alarm ganda.
 */
export function aturJadwalSandya(s: PengaturanSandya): Promise<void> {
  antrean = antrean.catch(() => {}).then(() => atur(s));
  return antrean;
}

async function atur(s: PengaturanSandya): Promise<void> {
  const lama = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    lama
      .filter((n) => n.content.data?.jenis === JENIS)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  // Alarm dari versi uji lama sudah dihapus di atas, dan tidak dijadwalkan lagi.
  if (!SANDYA_TAMPIL) return;
  const rencana = rencanaNotifikasi(s, Platform.OS === 'android' ? 'android' : 'ios');
  if (!rencana.length) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await siapkanKanal();
  for (const r of rencana)
    await Notifications.scheduleNotificationAsync({
      identifier: `${JENIS}-${r.sesi}`,
      content: {
        title: tr('Puja Tri Sandya {sesi}', { sesi: tr(NAMA_SESI[r.sesi]) }),
        body: tr('Ketuk untuk memutar Puja Tri Sandya lengkap'),
        sound: r.suara ?? false,
        vibrate: GETAR,
        data: { jenis: JENIS, bunyi: !!r.suara },
      },
      // alarmClock: Android tidak menggeser jam alarm ini walau mode hemat baterai (butuh izin alarm tepat waktu;
      // tanpa izin itu otomatis kembali ke jadwal biasa). iOS mengabaikannya.
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.jam, minute: r.menit, channelId: r.kanal, delivery: 'alarmClock' },
    });
}

const sudahDitangani = new Set<string>();

/** Pantau ketukan notifikasi Tri Sandya (termasuk yang membuka aplikasi dari keadaan tertutup). */
export function pantauKetukan(buka: () => void): () => void {
  const tangani = (r: Notifications.NotificationResponse | null) => {
    if (!r) return;
    // Notifikasi yang sama tidak dibuka dua kali (mis. getLastNotificationResponseAsync saat layar dipasang ulang).
    const id = `${r.notification.request.identifier}@${r.notification.date}`;
    if (sudahDitangani.has(id)) return;
    sudahDitangani.add(id);
    const d = r.notification.request.content.data;
    if (d?.jenis === JENIS) buka();
  };
  Notifications.getLastNotificationResponseAsync().then(tangani).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(tangani);
  return () => sub.remove();
}

export const jadwalTersedia = true;
