/** Versi web: unduh file lewat browser, pilih file lewat <input type="file">. */
export async function bagikanFile(nama: string, teks: string, _judul: string): Promise<'dibagikan' | 'tidak-bisa'> {
  if (typeof document === 'undefined') return 'tidak-bisa';
  const url = URL.createObjectURL(new Blob([teks], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'dibagikan';
}

export function pilihFile(): Promise<FileTerpilih | null> {
  return new Promise((selesai, gagal) => {
    if (typeof document === 'undefined') return selesai(null);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.style.display = 'none';
    let beres = false;
    input.onchange = () => {
      beres = true;
      const f = input.files?.[0];
      input.remove();
      if (!f) return selesai(null);
      if (f.size > 1_000_000) return selesai({ nama: f.name, teks: '', besar: true });
      f.text().then((teks) => selesai({ nama: f.name, teks }), gagal);
    };
    // Browser modern memberi tahu bila dialog dibatalkan.
    input.addEventListener('cancel', () => {
      if (!beres) selesai(null);
      input.remove();
    });
    document.body.appendChild(input);
    input.click();
  });
}

export interface FileTerpilih {
  nama: string;
  teks: string;
  /** File terlalu besar untuk sebuah cadangan; isinya tidak dibaca. */
  besar?: boolean;
}
