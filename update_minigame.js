const fs = require('fs');

let css = fs.readFileSync('minigame.css', 'utf8');

// 1. Change background to bg_day.jpg and bg_night.jpg
const oldBg = `  /* Desert sky gradient */
  background: linear-gradient(to bottom, #f3a683 0%, #f7d794 50%, #e1b12c 50%, #e1b12c 100%);`;
const newBg = `  background-image: url('bg_day.jpg');
  background-size: cover;
  background-position: center;
  transition: background-image 0.5s ease-in-out;`;
css = css.replace(oldBg, newBg);

const oldGround = `/* Sandy path */
#game-container::before {
  content: '';
  position: absolute;
  bottom: 0; left: 50%;
  width: 200px;
  height: 50%;
  transform: translateX(-50%);
  background: #fbc531;
  clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%);
  z-index: 0;
}`;
const newGround = `#game-container.night-mode {
  background-image: url('bg_night.jpg');
}

/* Semi-transparent dark overlay to make characters pop */
#game-container::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.2);
  z-index: 0;
  pointer-events: none;
}`;
css = css.replace(oldGround, newGround);

// 2. Remove mix-blend-mode and update image URLs
css = css.replace('  mix-blend-mode: multiply; /* Removes white background */', '');
css = css.replace("url('assets/bunny.jpg')", "url('assets/transparent_bunny.png')");
css = css.replace("url('assets/clown.png')", "url('assets/transparent_clown.png')");
css = css.replace("url('assets/aria.png')", "url('assets/transparent_aria.png')");

// 3. Increase character sizes
css = css.replace('width: 150px;\n  height: 150px;', 'width: 250px;\n  height: 250px;'); // enemy
css = css.replace('width: 120px;\n  height: 120px;', 'width: 200px;\n  height: 200px;'); // aria

// 4. Slide-in animations
const animCode = `
.slide-in-right {
  animation: slideInRight 1s ease-out forwards;
}

@keyframes slideInRight {
  from { transform: translateX(100vw); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.slide-out-left {
  animation: slideOutLeft 0.5s ease-in forwards;
}

@keyframes slideOutLeft {
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(-100vw); opacity: 0; }
}
`;
css += animCode;

fs.writeFileSync('minigame.css', css, 'utf8');

// Now update minigame.js
let js = fs.readFileSync('minigame.js', 'utf8');

const oldTransform = `  // 1. Wait 3 seconds, then transform Bunny to Clown
  setTimeout(() => {
    transformToClown();
  }, 3000);`;

const newTransform = `  // Animations: initially hide them by moving them out, or just attach the slide-in class
  enemySprite.parentElement.classList.add('slide-in-right');
  
  // Aria appears after a slight delay
  setTimeout(() => {
    document.getElementById('player-sprite-container').classList.add('slide-in-right');
  }, 500);

  // Wait 3 seconds, then transform Bunny to Clown
  setTimeout(() => {
    transformToClown();
  }, 3000);`;

js = js.replace(oldTransform, newTransform);

const oldTransformLogic = `    // Change sprite class
    enemySprite.classList.remove('bunny');
    enemySprite.classList.add('clown');`;

const newTransformLogic = `    // Change background to night mode
    gameContainer.classList.add('night-mode');
    
    // Change sprite class
    enemySprite.classList.remove('bunny');
    enemySprite.classList.add('clown');`;

js = js.replace(oldTransformLogic, newTransformLogic);

fs.writeFileSync('minigame.js', js, 'utf8');
console.log('Update complete');
