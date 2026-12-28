import sharp from 'sharp';
const original = 'public/assets/nuvik-labs.webp';
const brand = () => sharp(original).extract({ left: 188, top: 294, width: 1680, height: 446 });
await brand().resize(560, 149).webp({ quality: 96 }).toFile('public/assets/brand.webp');
await sharp(original)
  .extract({ left: 172, top: 255, width: 520, height: 520 })
  .resize(512)
  .png()
  .toFile('public/icon.png');
await sharp('public/icon.png').resize(180).png().toFile('public/apple-touch-icon.png');
const eclipse = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="a"><stop stop-color="#ffdb9c"/><stop offset=".155" stop-color="#ff6319"/><stop offset=".43" stop-color="#9c3209"/><stop offset="1" stop-color="#080808"/></radialGradient>
    <linearGradient id="b" x2="0" y2="1"><stop stop-color="#281207"/><stop offset=".12" stop-color="#080808"/></linearGradient>
    <linearGradient id="c"><stop stop-color="#080808"/><stop offset=".5" stop-color="#ffe1b6"/><stop offset="1" stop-color="#080808"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#080808"/>
  <ellipse cx="600" cy="540" rx="672" ry="155" fill="url(#a)"/>
  <ellipse cx="600" cy="898" rx="842" ry="379" fill="url(#b)" stroke="url(#c)" stroke-width="2"/>
</svg>`);
await sharp(eclipse)
  .composite([{ input: await brand().resize(710).png().toBuffer(), left: 245, top: 151 }])
  .jpeg({ quality: 94, chromaSubsampling: '4:4:4' })
  .toFile('public/og-nuvik.jpg');
