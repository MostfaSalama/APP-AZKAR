const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const SVG_PATH = path.join(__dirname, '..', 'public', 'icon.svg');
const RES_DIR = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

const ICON_SIZES = [
  { density: 'mipmap-mdpi', size: 48 },
  { density: 'mipmap-hdpi', size: 72 },
  { density: 'mipmap-xhdpi', size: 96 },
  { density: 'mipmap-xxhdpi', size: 144 },
  { density: 'mipmap-xxxhdpi', size: 192 },
];

const ADAPTIVE_SIZES = [
  { density: 'mipmap-mdpi', size: 108 },
  { density: 'mipmap-hdpi', size: 162 },
  { density: 'mipmap-xhdpi', size: 216 },
  { density: 'mipmap-xxhdpi', size: 324 },
  { density: 'mipmap-xxxhdpi', size: 432 },
];

async function generateIcons() {
  if (!fs.existsSync(SVG_PATH)) {
    console.log('SVG icon not found, skipping icon generation');
    return;
  }

  const svgBuffer = fs.readFileSync(SVG_PATH);

  // Generate launcher icons
  for (const { density, size } of ICON_SIZES) {
    const dir = path.join(RES_DIR, density);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(dir, 'ic_launcher.png'));

    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(dir, 'ic_launcher_round.png'));

    console.log(`Generated ${density}: ${size}x${size}`);
  }

  // Generate adaptive icon foreground
  for (const { density, size } of ADAPTIVE_SIZES) {
    const dir = path.join(RES_DIR, density);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));

    console.log(`Generated adaptive foreground ${density}: ${size}x${size}`);
  }

  // Generate play store icon (512x512)
  const playDir = path.join(__dirname, '..', 'public');
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(playDir, 'icon-512.png'));

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);
