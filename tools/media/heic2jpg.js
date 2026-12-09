// usage: node heic2jpg.js <works_root> <out_dir> <folder_containing_node_modules_with_heic-convert>
// Mirrors every .heic as .jpg. Uses heic-convert (wasm) because Windows App Control blocks the pillow-heif DLL.
// Some .heic files in Works are really JPEG; those fail here and sheets.py reads them directly.
const fs = require('fs'); const path = require('path');
const convert = require(path.join(process.argv[4], 'node_modules', 'heic-convert'));
const root = process.argv[2], out = process.argv[3];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
(async () => {
  const files = walk(root).filter(f => /\.heic$/i.test(f));
  for (const f of files) {
    const rel = path.relative(root, f).replace(/\.heic$/i, '.jpg');
    const dest = path.join(out, rel);
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try {
      const buf = await convert({ buffer: fs.readFileSync(f), format: 'JPEG', quality: 0.92 });
      fs.writeFileSync(dest, Buffer.from(buf));
      console.log('ok', rel);
    } catch (e) { console.log('ERR', rel, e.message); }
  }
  console.log('done', files.length);
})();
