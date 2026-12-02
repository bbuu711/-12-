const Jimp = require('jimp');
const path = require('path');

const userUploadedDir = 'C:\\Users\\gramg\\.gemini\antigravity\\brain\\83d42ae7-4a22-4580-9d38-2bd449ea51e6\\.user_uploaded';

async function inspect() {
  try {
    const list = [
      'media__1785472451442.jpg',
      'media__1785472451453.jpg',
      'media__1785472458925.jpg',
      'media__1785472458932.jpg'
    ];
    for (let i = 0; i < list.length; i++) {
      const img = await Jimp.read(path.join(userUploadedDir, list[i]));
      console.log(`Image ${i+1} (${list[i]}):`, img.bitmap.width, 'x', img.bitmap.height);
    }
  } catch (e) {
    console.error('Error inspecting:', e);
  }
}

inspect();
