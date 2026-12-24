// Generates the abstract placeholder image used by the test fixtures.
// Run once: node scripts/make-fixture-images.mjs
import sharp from 'sharp';

const w = 1600;
const h = 1000;
const bands = Array.from({ length: 24 }, (_, i) => {
  const y = (i * h) / 24;
  const shade = 60 + ((i * 37) % 140);
  return `<rect x="0" y="${y}" width="${w}" height="${h / 24 + 1}" fill="rgb(${shade},${shade},${shade - 6})"/>`;
}).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${bands}</svg>`;
await sharp(Buffer.from(svg)).png().toFile('fixtures/recipients/images/fixture-work-1.png');
console.log('Wrote fixtures/recipients/images/fixture-work-1.png');
