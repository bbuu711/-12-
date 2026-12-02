const Jimp = require('jimp');
const path = require('path');

const userUploadedDir = 'C:\\Users\\gramg\\.gemini\\antigravity\\brain\\83d42ae7-4a22-4580-9d38-2bd449ea51e6\\.user_uploaded';

async function inspect() {
  try {
    const img1 = await Jimp.read(path.join(userUploadedDir, 'media__1785461579420.jpg'));
    console.log('Image 1 (Walking):', img1.bitmap.width, 'x', img1.bitmap.height);

    const img2 = await Jimp.read(path.join(userUploadedDir, 'media__1785461703708.jpg'));
    console.log('Image 2 (Female Knight):', img2.bitmap.width, 'x', img2.bitmap.height);

    const img3 = await Jimp.read(path.join(userUploadedDir, 'media__1785461714959.jpg'));
    console.log('Image 3 (Male Knight):', img3.bitmap.width, 'x', img3.bitmap.height);
  } catch (e) {
    console.error('Error inspecting:', e);
  }
}

inspect();
