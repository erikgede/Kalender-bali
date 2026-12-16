import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import { tr } from '@/bahasa';
import { kenaliMerek, type Merek } from './tepat-waktu';

/**
 * Pemeriksaan & tombol untuk layar "Agar pengingat tidak telat".
 * Semua di sini memakai modul yang sudah ada di build (expo-notifications, Linking bawaan React Native),
 * jadi bisa dikirim lewat OTA. Izin alarm tepat waktu baru bisa diminta setelah build yang
 * mendeklarasikan SCHEDULE_EXACT_ALARM; sebelum itu barisnya disembunyikan.
 */
export type StatusIzin = 'ya' | 'belum' | 'tolak';
/** 'tidak-perlu' = iPhone / Android < 12 / build lama yang belum mendeklarasikan izinnya. */
export type StatusAlarmTepat = 'ya' | 'belum' | 'tidak-perlu';

export const tepatWaktuTersedia = true;

export function merekHp(): Merek | null {
  if (Platform.OS !== 'android') return null;
  const c = Platform.constants as { Manufacturer?: string; Brand?: string };
  return kenaliMerek(c.Manufacturer, c.Brand);
}

export async function statusNotifikasi(): Promise<StatusIzin> {
  const s = await Notifications.getPermissionsAsync();
  return s.granted ? 'ya' : s.canAskAgain ? 'belum' : 'tolak';
}

/** Minta izin notifikasi; bila sudah ditolak permanen, buka info aplikasi. */
export async function izinkanNotifikasi(): Promise<void> {
  const s = await Notifications.getPermissionsAsync();
  if (s.granted) return;
  if (s.canAskAgain) {
    await Notifications.requestPermissionsAsync();
    return;
  }
  await bukaInfoAplikasi();
}

export async function statusAlarmTepat(): Promise<StatusAlarmTepat> {
  if (Platform.OS !== 'android' || typeof Notifications.getExactAlarmPermissionsAsync !== 'function') return 'tidak-perlu';
  try {
    const s = await Notifications.getExactAlarmPermissionsAsync();
    if (s.granted) return 'ya';
    // canAskAgain false = build ini belum mendeklarasikan SCHEDULE_EXACT_ALARM.
    return s.canAskAgain ? 'belum' : 'tidak-perlu';
  } catch {
    return 'tidak-perlu';
  }
}

/** Buka halaman sistem "Alarm & pengingat" untuk Kalender Bali. Kembali saat pengguna kembali ke app. */
export async function izinkanAlarmTepat(): Promise<void> {
  try {
    await Notifications.requestExactAlarmPermissionsAsync();
  } catch {
    await bukaInfoAplikasi();
  }
}

/** Info aplikasi Kalender Bali di pengaturan HP (di sana ada Baterai, Mulai otomatis, Notifikasi). */
export async function bukaInfoAplikasi(): Promise<void> {
  await Linking.openSettings().catch(() => {});
}

/** Daftar optimasi baterai (Android). Bila HP tidak punya halaman ini, buka info aplikasi. */
export async function bukaPengaturanBaterai(): Promise<void> {
  if (Platform.OS !== 'android') return bukaInfoAplikasi();
  try {
    await Linking.sendIntent('android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS');
  } catch {
    await bukaInfoAplikasi();
  }
}

/** Notifikasi uji beberapa saat lagi, untuk dicoba dengan HP dikunci. */
export async function kirimUji(detik: number): Promise<boolean> {
  if ((await statusNotifikasi()) !== 'ya') return false;
  if (Platform.OS === 'android')
    await Notifications.setNotificationChannelAsync('pengingat', {
      name: tr('Pengingat rahinan, otonan, dan libur'),
      importance: Notifications.AndroidImportance.HIGH,
      enableVibrate: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  await Notifications.scheduleNotificationAsync({
    identifier: 'uji-tepat-waktu',
    content: {
      title: tr('Uji pengingat Kalender Bali'),
      body: tr('Notifikasi ini dijadwalkan pukul {jam}. Kalau datangnya tepat, pengingat Anda aman.', {
        jam: jamMenit(new Date(Date.now() + detik * 1000)),
      }),
      sound: 'default',
      data: { jenis: 'uji' },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + detik * 1000), channelId: 'pengingat' },
  });
  return true;
}

function jamMenit(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
}
