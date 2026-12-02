import os
from PIL import Image

assets_dir = 'C:/Users/gramg/.gemini/antigravity/scratch/npc-type-test/assets'

# Aria (Image 2 - aria.png)
# Looking at typical sprite sheets, if it's 3 characters side-by-side:
aria_path = os.path.join(assets_dir, 'aria.png')
if os.path.exists(aria_path):
    img = Image.open(aria_path)
    width, height = img.size
    # 3rd character is the one with the staff. Crop the right 33% roughly.
    w3 = width // 3
    aria_crop = img.crop((w3 * 2, 0, width, height))
    aria_crop.save(os.path.join(assets_dir, 'aria_staff.png'))
    print("Aria cropped")

# Bunny (Image 3 - bunny.jpg)
# 4 frames side-by-side. 3rd frame is front view.
bunny_path = os.path.join(assets_dir, 'bunny.jpg')
if os.path.exists(bunny_path):
    img = Image.open(bunny_path)
    width, height = img.size
    w4 = width // 4
    bunny_crop = img.crop((w4 * 2, 0, w4 * 3, height))
    bunny_crop.save(os.path.join(assets_dir, 'bunny_front.png')) # Save as PNG even if original is JPG
    print("Bunny cropped")

# Clown (Image 4 - clown.png)
# The image shows "정연" (Clown body 2 poses) and "표정 끝" (4 faces).
# The first sprite is the full body front view.
# I will try to crop the left-most full body sprite.
clown_path = os.path.join(assets_dir, 'clown.png')
if os.path.exists(clown_path):
    img = Image.open(clown_path)
    width, height = img.size
    # Let's say we cut the left 25% or 30% for the first sprite.
    clown_crop = img.crop((0, 0, int(width * 0.25), height))
    clown_crop.save(os.path.join(assets_dir, 'clown_front.png'))
    print("Clown cropped")
