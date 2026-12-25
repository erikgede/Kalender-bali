import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ izin: false, jadwal: new Map<string, { jam: number; menit: number }>(), aktif: [] as ((s: string) => void)[] }));
const tunda = () => new Promise((r) => setTimeout(r, 1));

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  Linking: {},
  AppState: { addEventListener: (_: string, f: (s: string) => void) => (h.aktif.push(f), { remove() {} }) },
}));
vi.mock('expo-notifications', () => ({
  setNotificationHandler() {},
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getPermissionsAsync: async () => (await tunda(), { granted: h.izin, canAskAgain: true }),
  requestPermissionsAsync: async () => ({ granted: (h.izin = true) }),
  getAllScheduledNotificationsAsync: async () => (
    await tunda(), [...h.jadwal.keys()].map((identifier) => ({ identifier, content: { data: { jenis: 'tri-sandya' } } }))
  ),
  cancelScheduledNotificationAsync: async (id: string) => (await tunda(), void h.jadwal.delete(id)),
  scheduleNotificationAsync: async (n: { identifier?: string; trigger: { hour: number; minute: number } }) => {
    await tunda();
    h.jadwal.set(n.identifier ?? `acak-${Math.random()}`, { jam: n.trigger.hour, menit: n.trigger.minute });
  },
}));

import { pantauIzin } from '@/pengingat/izin';
import { aturJadwalSandya, mintaIzin } from '../jadwal';
import { SANDYA_BAWAAN, type PengaturanSandya } from '../rencana';

const pagi = (jam: string): PengaturanSandya => ({ ...SANDYA_BAWAAN, pagi: { nyala: true, jam } });

describe('jadwal alarm Tri Sandya', () => {
  beforeEach(() => {
    h.izin = false;
    h.jadwal.clear();
  });

  it('alarm yang dinyalakan sebelum izin diberikan tetap terpasang setelah diizinkan', async () => {
    let selesai = Promise.resolve();
    const lepas = pantauIzin(() => (selesai = aturJadwalSandya(pagi('06:00'))));
    await aturJadwalSandya(pagi('06:00'));
    expect(h.jadwal.size).toBe(0);
    await mintaIzin();
    await selesai;
    expect([...h.jadwal.values()]).toEqual([{ jam: 6, menit: 0 }]);
    lepas();
  });

  it('ketukan cepat pada jam tidak meninggalkan alarm ganda', async () => {
    h.izin = true;
    await Promise.all(['06:05', '06:10', '06:15'].map((j) => aturJadwalSandya(pagi(j))));
    expect([...h.jadwal.values()]).toEqual([{ jam: 6, menit: 15 }]);
  });
});
