const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldIntro = `<div class="card intro-card">
          <img class="game-logo" src="logo.png" alt="틈 프로젝트 비밀">
          
          <img id="btn-start" class="start-btn-img" src="start-btn-brown.png" alt="START">
          
          <div class="system-box intro-system-box" id="intro-system-box" style="display:none;">`;

const newIntro = `<div class="card intro-card" style="background: none; box-shadow: none;">
          <!-- Logo and start button image removed. Using background door_bg.jpg in CSS -->
          <button id="btn-start" class="door-btn">🗝️ 지금, 그 문을 열어보세요 ▶</button>
          
          <div class="system-box intro-system-box" id="intro-system-box" style="display:none; margin-top: 20px;">`;

html = html.replace(oldIntro, newIntro);

// Also remove character jump logic in playIntroSequence from script.js
let js = fs.readFileSync('script.js', 'utf8');

// Replace playIntroSequence with a much simpler one
const startIntroFunc = 'function playIntroSequence() {';
const endIntroFunc = '// --------------------------------------------------\n// Story Sequence Logic';

const introFuncIdx = js.indexOf(startIntroFunc);
const endIntroIdx = js.indexOf(endIntroFunc);

if (introFuncIdx !== -1 && endIntroIdx !== -1) {
  const newIntroFunc = `function playIntroSequence() {
  introTypingDone = false;
  
  // Show intro text box and type immediately
  btnStart.style.display = 'none'; 
  introSystemBox.style.display = 'block';
  
  // Ensure game character is hidden in intro
  if (gameCharacter) gameCharacter.style.display = 'none';

  typeText(introSystemText, introText, () => {
    introTypingDone = true;
  });
}

`;
  js = js.substring(0, introFuncIdx) + newIntroFunc + js.substring(endIntroIdx);
}

// Update btn-to-intro logic to start quiz without character jump
// The playIntroSequence() is called when clicking "btn-to-intro"
// Also the start button on intro screen is clicked to trigger playIntroSequence? No, wait.
// Looking at script.js: playIntroSequence() is called when moving from screenForm to screenIntro.
// Then btnStart click listener... wait, where is btnStart click listener?
// In the original script.js, playIntroSequence() clicked the btnStart programmatically.
// Let's add an explicit click listener to btnStart.
const btnStartLogic = `
btnStart.addEventListener('click', () => {
  sound.playConfirm();
  playIntroSequence();
});
`;
js += btnStartLogic;

fs.writeFileSync('script.js', js, 'utf8');
fs.writeFileSync('index.html', html, 'utf8');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

css += `
#screen-intro {
  background-image: url('assets/door_bg.jpg');
  background-size: cover;
  background-position: center;
  position: relative;
}

#screen-intro::before {
  content: '';
  position: absolute;
  top:0; left:0; right:0; bottom:0;
  background: rgba(0,0,0,0.4);
  z-index: 0;
}

#screen-intro .intro-card {
  z-index: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  padding-bottom: 50px;
}

.door-btn {
  background: rgba(29, 9, 54, 0.8);
  border: 2px solid #9b59b6;
  border-radius: 8px;
  color: #e0d6eb;
  font-family: 'NeoDunggeunmo', sans-serif;
  font-size: 18px;
  padding: 15px 30px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(155, 89, 182, 0.4);
  animation: pulseBtn 2s infinite;
}

.door-btn:hover {
  background: rgba(155, 89, 182, 0.8);
  color: #fff;
  transform: translateY(-2px);
}

@keyframes pulseBtn {
  0% { box-shadow: 0 0 0 0 rgba(155, 89, 182, 0.7); }
  70% { box-shadow: 0 0 0 15px rgba(155, 89, 182, 0); }
  100% { box-shadow: 0 0 0 0 rgba(155, 89, 182, 0); }
}
`;
fs.writeFileSync('style.css', css, 'utf8');

console.log('Intro screen updated');
