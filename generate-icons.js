const sharp = require('sharp');
const fs = require('fs');

async function generateIcons() {
  const svgBuffer = fs.readFileSync('icons/logo-clean.svg');
  
  await sharp(svgBuffer)
    .resize(128, 128)
    .png()
    .toFile('icons/icon128.png');
  
  await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toFile('icons/icon48.png');
  
  await sharp(svgBuffer)
    .resize(16, 16)
    .png()
    .toFile('icons/icon16.png');
  
  console.log('✅ Icons generated: 128, 48, 16');
}

generateIcons().catch(console.error);
