const Jimp = require('jimp');
const path = require('path');

async function processImage(filename, bgTolerance = 5) {
  const filepath = path.join('assets', filename);
  try {
    const img = await Jimp.read(filepath);
    
    // Assume top-left pixel is the background color
    const bgColor = img.getPixelColor(0, 0);
    const { r: bgR, g: bgG, b: bgB, a: bgA } = Jimp.intToRGBA(bgColor);

    img.scan(0, 0, img.bitmap.width, img.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      
      const rDiff = Math.abs(r - bgR);
      const gDiff = Math.abs(g - bgG);
      const bDiff = Math.abs(b - bgB);
      
      if (rDiff <= bgTolerance && gDiff <= bgTolerance && bDiff <= bgTolerance) {
        this.bitmap.data[idx + 3] = 0; // Set alpha to 0 (transparent)
      }
    });

    const outname = 'transparent_' + filename.replace('.jpg', '.png');
    await img.writeAsync(path.join('assets', outname));
    console.log('Processed', filename, 'to', outname);
  } catch (e) {
    console.error('Failed to process', filename, e);
  }
}

async function run() {
  await processImage('aria.png', 10);
  await processImage('bunny.jpg', 15);
  await processImage('clown.png', 10);
}

run();
