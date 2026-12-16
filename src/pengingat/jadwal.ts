import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { tr } from '@/bahasa';
import { keKunci } from '@/mesin';
import type { RencanaPengingat } from './rencana';

/** Penanda data notifikasi pengingat, supaya hanya jadwal ini yang dihapus saat diatur ulang (Tri Sandya tidak). */
export const JENIS = 'pengingat';
const KANAL = 'pengingat';

async function siapkanKanal() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(KANAL, {
    name: tr('Pengingat rahinan, otonan, dan libur'),
    importance: Notifications.AndroidImportance.HIGH,
    enableVibrate: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

/** Status izin notifikasi: 'ya', 'belum' (masih bisa diminta), 'tolak' (harus lewat pengaturan HP). */
export async function statusIzin(): Promise<'ya' | 'belum' | 'tolak'> {
  const s = await Notifications.getPermissionsAsync();
  return s.granted ? 'ya' : s.canAskAgain ? 'belum' : 'tolak';
}

let antrean: Promise<void> = Promise.resolve();
/** Hapus jadwal pengingat lama lalu jadwalkan jendela baru (berurutan, supaya dua pemanggilan tidak bercampur). */
export function aturJadwalPengingat(rencana: RencanaPengingat[]): Promise<void> {
  antrean = antrean.catch(() => {}).then(() => atur(rencana));
  return antrean;
}

async function atur(rencana: RencanaPengingat[]): Promise<void> {
  const lama = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    lama
      .filter((n) => n.content.data?.jenis === JENIS)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  if (!rencana.length) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await siapkanKanal();
  for (const r of rencana)
    await Notifications.scheduleNotificationAsync({
      identifier: `${JENIS}-${r.id}`,
      content: {
        title: r.judul,
        body: r.isi,
        sound: 'default',
        data: { jenis: JENIS, tanggal: keKunci(r.tanggal) },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.waktu, channelId: KANAL },
    });
}

const sudahDitangani = new Set<string>();

/** Ketuk notifikasi pengingat = buka beranda di tanggal acaranya. */
export function pantauKetukanPengingat(buka: (tanggal: string) => void): () => void {
  const tangani = (r: Notifications.NotificationResponse | null) => {
    if (!r) return;
    const id = `${r.notification.request.identifier}@${r.notification.date}`;
    if (sudahDitangani.has(id)) return;
    sudahDitangani.add(id);
    const d = r.notification.request.content.data;
    if (d?.jenis === JENIS && typeof d.tanggal === 'string') buka(d.tanggal);
  };
  Notifications.getLastNotificationResponseAsync().then(tangani).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(tangani);
  return () => sub.remove();
}

export const pengingatTersedia = true;
