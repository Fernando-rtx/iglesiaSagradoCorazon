import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const inputFile = 'logo.jpg';
const outputDir = 'public';

if (!fs.existsSync(outputDir)){
    fs.mkdirSync(outputDir);
}

// Generar iconos PWA
sharp(inputFile)
  .resize(192, 192)
  .toFile(path.join(outputDir, 'pwa-192x192.png'))
  .then(() => console.log('192x192 generated'));

sharp(inputFile)
  .resize(512, 512)
  .toFile(path.join(outputDir, 'pwa-512x512.png'))
  .then(() => console.log('512x512 generated'));

// Generar favicon
sharp(inputFile)
  .resize(64, 64)
  .toFile(path.join(outputDir, 'favicon.ico'))
  .then(() => console.log('favicon generated'));

// Generar apple-touch-icon
sharp(inputFile)
  .resize(180, 180)
  .toFile(path.join(outputDir, 'apple-touch-icon.png'))
  .then(() => console.log('apple-touch-icon generated'));
