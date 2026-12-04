import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const targets = [
  'assets/clients/dental-house-logo.jpg',
  'assets/clients/elewon-logo.jpg',
  'assets/portfolio/dental-house-poster.jpg',
  'assets/portfolio/vintage-clothing-pos.png',
  'assets/portfolio/ats-cv-demo.png',
  'assets/portfolio/wedding-invite-demo.jpg'
];

for (const relPath of targets) {
  const absIn = path.resolve(relPath);
  const absOut = absIn.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  const meta = await sharp(absIn).metadata();
  await sharp(absIn).webp({ quality: 84, effort: 5 }).toFile(absOut);
  const inSize = fs.statSync(absIn).size;
  const outSize = fs.statSync(absOut).size;
  console.log(`${relPath} (${meta.width}x${meta.height}): ${inSize}B -> ${path.basename(absOut)} ${outSize}B`);
}
