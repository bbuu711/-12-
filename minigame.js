document.addEventListener('DOMContentLoaded', () => {
  const gameContainer = document.getElementById('game-container');
  const enemySprite = document.getElementById('enemy-sprite');
  const bossInfo = document.getElementById('boss-info');
  const hpBar = document.getElementById('hp-bar');
  const currentHpText = document.getElementById('current-hp');
  const hitEffect = document.getElementById('hit-effect');
  const winScreen = document.getElementById('win-screen');
  const btnBack = document.getElementById('btn-back');

  let bossHp = 100;
  let isTransformed = false;
  let isGameOver = false;

  // Animations: initially hide them by moving them out, or just attach the slide-in class
  enemySprite.parentElement.classList.add('slide-in-right');
  
  // Aria appears after a slight delay
  setTimeout(() => {
    document.getElementById('player-sprite-container').classList.add('slide-in-right');
  }, 500);

  // Wait 3 seconds, then transform Bunny to Clown
  setTimeout(() => {
    transformToClown();
  }, 3000);

  function transformToClown() {
    isTransformed = true;
    
    // Change background to night mode
    gameContainer.classList.add('night-mode');
    
    // Change sprite class
    enemySprite.classList.remove('bunny');
    enemySprite.classList.add('clown');
    
    // Show HP bar
    bossInfo.classList.remove('hidden');
    
    // Add a flash effect to the container
    gameContainer.style.background = '#fff';
    setTimeout(() => {
      gameContainer.style.background = ''; // reset to CSS default
    }, 100);
  }

  // 2. Click / Spacebar handler
  function attack() {
    if (!isTransformed || isGameOver) return;

    bossHp--;
    if (bossHp < 0) bossHp = 0;

    // Update UI
    hpBar.style.width = `${bossHp}%`;
    currentHpText.textContent = bossHp;

    // Visual Effects
    enemySprite.parentElement.classList.remove('shake');
    void enemySprite.parentElement.offsetWidth; // trigger reflow
    enemySprite.parentElement.classList.add('shake');

    hitEffect.classList.remove('active');
    void hitEffect.offsetWidth;
    
    // random position for hit effect
    const rx = Math.random() * 40 - 20;
    const ry = Math.random() * 40 - 20;
    hitEffect.style.left = `calc(50% + ${rx}px)`;
    hitEffect.style.top = `calc(50% + ${ry}px)`;
    hitEffect.classList.add('active');

    // Check Win
    if (bossHp <= 0) {
      winGame();
    }
  }

  function winGame() {
    isGameOver = true;
    
    // Fade out enemy
    enemySprite.parentElement.style.transition = "opacity 1s";
    enemySprite.parentElement.style.opacity = 0;
    bossInfo.classList.add('hidden');

    setTimeout(() => {
      winScreen.classList.remove('hidden');
    }, 1000);
  }

  // Event Listeners for Attack
  gameContainer.addEventListener('mousedown', attack);
  gameContainer.addEventListener('touchstart', (e) => {
    // prevent mouse emulated events
    e.preventDefault();
    attack();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      attack();
    }
  });

  // Back button
  btnBack.addEventListener('click', (e) => {
    e.stopPropagation();
    // Restart the minigame
    window.location.reload();
  });
});
