/**
 * Suara notifikasi Tri Sandya per platform.
 *
 * Plugin bawaan expo-notifications menyalin SEMUA file `sounds` ke iOS dan Android sekaligus,
 * sehingga iOS ikut membawa file .ogg (tidak dipakai) dan Android ikut membawa file .wav
 * (tidak dipakai, ~1,8 MB). Plugin ini menyalin tiap file hanya ke platform yang memakainya.
 * Nama file harus sama dengan yang dipakai di src/sandya/rencana.ts.
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod, withXcodeProject, IOSConfig } = require('expo/config-plugins');

const withSuaraNotifikasi = (config, { ios = [], android = [] } = {}) => {
  config = withDangerousMod(config, [
    'android',
    (c) => {
      const raw = path.resolve(c.modRequest.projectRoot, 'android/app/src/main/res/raw');
      fs.mkdirSync(raw, { recursive: true });
      for (const f of android) {
        fs.copyFileSync(path.resolve(c.modRequest.projectRoot, f), path.join(raw, path.basename(f)));
      }
      // Suara dipanggil lewat nama dari JS, bukan dari kode Java/Kotlin, jadi penyusut resource
      // (enableShrinkResourcesInReleaseBuilds) tidak melihatnya. Tandai supaya tidak dibuang.
      const simpan = android.map((f) => `@raw/${path.parse(f).name}`).join(',');
      fs.writeFileSync(
        path.join(raw, 'simpan_suara.xml'),
        `<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="${simpan}" />\n`,
      );
      return c;
    },
  ]);
  config = withXcodeProject(config, (c) => {
    const { projectRoot, projectName } = c.modRequest;
    const sourceRoot = IOSConfig.Paths.getSourceRoot(projectRoot);
    let project = c.modResults;
    for (const f of ios) {
      const nama = path.basename(f);
      fs.copyFileSync(path.resolve(projectRoot, f), path.resolve(sourceRoot, nama));
      if (!project.hasFile(`${projectName}/${nama}`)) {
        project = IOSConfig.XcodeUtils.addResourceFileToGroup({
          filepath: `${projectName}/${nama}`,
          groupName: projectName,
          isBuildFile: true,
          project,
        });
      }
    }
    c.modResults = project;
    return c;
  });
  return config;
};

module.exports = withSuaraNotifikasi;
