// Dipanggil di GitHub Action setelah `eas init` (yang menulis extra.eas.projectId ke app.json):
// isi alamat EAS Update supaya build bisa menerima pembaruan OTA (`eas update`).
// projectId tidak disimpan di repo, jadi alamatnya diisi saat build/update, bukan di app.json.
import { readFileSync, writeFileSync } from 'node:fs';

const berkas = new URL('../app.json', import.meta.url);
const app = JSON.parse(readFileSync(berkas, 'utf8'));
const id = app.expo?.extra?.eas?.projectId;
if (!id) {
  console.error('extra.eas.projectId kosong: jalankan `eas init` dulu.');
  process.exit(1);
}
app.expo.updates = { ...(app.expo.updates || {}), url: `https://u.expo.dev/${id}` };
writeFileSync(berkas, JSON.stringify(app, null, 2) + '\n');
console.log(`EAS Update: https://u.expo.dev/${id}`);
