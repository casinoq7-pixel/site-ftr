/* Un logo blanc sur fond uni devient noir sur fond transparent, sans rien redessiner.
   node outils/logo-noir.mjs src/logos/alema.webp src/logos/alema-noir.webp */
import sharp from 'sharp';
const [, , de, vers] = process.argv, { data: d, info: { width: w, height: h } } = await sharp(de).resize(1200).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const fond = [0, 1, 2].map(c => d[(20 * w + 20) * 3 + c]), force = fond.reduce((a, f) => a + 255 - f, 0), o = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) { const a = [0, 1, 2].reduce((s, c) => s + d[i * 3 + c] - fond[c], 0) / force; o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = 17; o[i * 4 + 3] = Math.max(0, Math.min(255, (a - .08) * 1.12 * 255)); }
const r = await sharp(o, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 40 }).webp({ quality: 95 }).toFile(vers); console.log(r.width, r.height);
