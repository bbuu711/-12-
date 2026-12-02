const Jimp = require('jimp');
const path = require('path');

const userUploadedDir = 'C:\\Users\\gramg\\.gemini\\antigravity\\brain\\83d42ae7-4a22-4580-9d38-2bd449ea51e6\\.user_uploaded';

async function cropAssets() {
  try {
    // 1. Process Male Walking Sprite (1st photo: media__1785461579420.jpg)
    // We want to detect the bounding box of the sprites on the black background, crop it, and make black transparent.
    const img1 = await Jimp.read(path.join(userUploadedDir, 'media__1785461579420.jpg'));
    
    // Find bounding box of non-black pixels
    let minX = img1.bitmap.width, maxX = 0, minY = img1.bitmap.height, maxY = 0;
    img1.scan(0, 0, img1.bitmap.width, img1.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      // If not black
      if (r > 15 || g > 15 || b > 15) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    });

    console.log('Detected Walking Bounding Box:', minX, minY, maxX, maxY);
    
    // Crop the walking sprites
    const walkWidth = maxX - minX + 1;
    const walkHeight = maxY - minY + 1;
    const walkingSprites = img1.clone().crop(minX, minY, walkWidth, walkHeight);
    
    // Make black background transparent
    walkingSprites.scan(0, 0, walkingSprites.bitmap.width, walkingSprites.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      if (r <= 20 && g <= 20 && b <= 20) {
        this.bitmap.data[idx + 3] = 0; // Transparent
      }
    });
    
    await walkingSprites.writeAsync('assets/male_walking.png');
    console.log('Saved assets/male_walking.png');


    // 2. Process Female Knight (2nd photo: media__1785461703708.jpg)
    const img2 = await Jimp.read(path.join(userUploadedDir, 'media__1785461703708.jpg'));
    
    // Crop front pixel sprite (approx X: 795, Y: 85, W: 60, H: 125)
    // We will clear the light background color
    const femalePixel = img2.clone().crop(790, 85, 70, 130);
    const bgColor = femalePixel.getPixelColor(2, 2); // Sample background color near top-left
    const { r: bgR, g: bgG, b: bgB } = Jimp.intToRGBA(bgColor);
    
    femalePixel.scan(0, 0, femalePixel.bitmap.width, femalePixel.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
      if (diff < 35) {
        this.bitmap.data[idx + 3] = 0; // Transparent
      }
    });
    await femalePixel.writeAsync('assets/knight_female_pixel.png');
    console.log('Saved assets/knight_female_pixel.png');
    
    // Crop In-game Illustration (approx X: 682, Y: 325, W: 308, H: 195)
    const femaleIllust = img2.clone().crop(680, 320, 312, 205);
    await femaleIllust.writeAsync('assets/knight_female_illust.jpg');
    console.log('Saved assets/knight_female_illust.jpg');


    // 3. Process Male Knight (3rd photo: media__1785461714959.jpg)
    const img3 = await Jimp.read(path.join(userUploadedDir, 'media__1785461714959.jpg'));
    
    // Crop front pixel sprite (same template coordinates)
    const malePixel = img3.clone().crop(790, 85, 70, 130);
    const bgColor3 = malePixel.getPixelColor(2, 2);
    const { r: bgR3, g: bgG3, b: bgB3 } = Jimp.intToRGBA(bgColor3);
    
    malePixel.scan(0, 0, malePixel.bitmap.width, malePixel.bitmap.height, function(x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      const diff = Math.abs(r - bgR3) + Math.abs(g - bgG3) + Math.abs(b - bgB3);
      if (diff < 35) {
        this.bitmap.data[idx + 3] = 0;
      }
    });
    await malePixel.writeAsync('assets/knight_male_pixel.png');
    console.log('Saved assets/knight_male_pixel.png');
    
    // Crop In-game Illustration (same template coordinates)
    const maleIllust = img3.clone().crop(680, 320, 312, 205);
    await maleIllust.writeAsync('assets/knight_male_illust.jpg');
    console.log('Saved assets/knight_male_illust.jpg');

  } catch (e) {
    console.error('Error cropping assets:', e);
  }
}

cropAssets();
