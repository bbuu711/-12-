// --- Audio Effects System (Web Audio API) ---
class GameSound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTyping() {
    if (this.muted || !this.ctx) return;
    this.init();
    
    // Resume context if suspended (browser security)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150 + Math.random() * 80, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.015, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playClick() {
    if (this.muted || !this.ctx) return;
    this.init();
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(850, this.ctx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playConfirm() {
    if (this.muted || !this.ctx) return;
    this.init();
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    
    // Play a dual note chime
    [523.25, 659.25].forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.06);
      
      gain.gain.setValueAtTime(0.06, now + index * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.06 + 0.25);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + index * 0.06);
      osc.stop(now + index * 0.06 + 0.3);
    });
  }

  playSuccess() {
    if (this.muted || !this.ctx) return;
    this.init();
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major Chord Arpeggio
    
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.1);
      
      gain.gain.setValueAtTime(0.05, now + index * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.1 + 0.4);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + index * 0.1);
      osc.stop(now + index * 0.1 + 0.5);
    });
  }
}

const sound = new GameSound();

// --- Ambient Particle System ---
function initParticles() {
  const container = document.getElementById('particles');
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    
    // Randomize properties
    const size = Math.random() * 8 + 4;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}vw`;
    
    const duration = Math.random() * 10 + 10;
    particle.style.animationDuration = `${duration}s`;
    
    const delay = Math.random() * 10;
    particle.style.animationDelay = `-${delay}s`;
    
    container.appendChild(particle);
  }
}

// --- Quiz Data ---
const quizData = [
  {
    type: 'gender',
    systemMessage: "[모닥불] \"마을로 들어가기 전에, 네 영혼의 성별을 먼저 선택할게.\"",
    title: "STEP 0. 성별 설정",
    question: "당신의 성별을 선택해주세요.",
    options: [
      { text: "👩 여자 (Female)", gender: "female", scores: {} },
      { text: "👨 남자 (Male)", gender: "male", scores: {} }
    ]
  },
  {
    type: 'likert',
    typeNum: 2,
    letter: 'A',
    systemMessage: "[모닥불] \"좋아, 이제 본격적으로 네 마음을 들여다볼게.\\n솔직하게 골라줘!\"",
    title: "STEP 1. 마음의 조각 A",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 친구들이 나에게 의지할 때 기분이 좋다.","나는 타인의 호감을 얻기 위해 노력한다."]
  },
  {
    type: 'likert',
    typeNum: 3,
    letter: 'B',
    systemMessage: "[모닥불] \"잘하고 있어. 다음 질문이야.\"",
    title: "STEP 2. 마음의 조각 B",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["성공만이 애정을 획득할 수 있다고 믿는다.","과정보다 결과를 중시한다."]
  },
  {
    type: 'likert',
    typeNum: 4,
    letter: 'C',
    systemMessage: "[모닥불] \"음... 흥미로운데? 계속 가보자.\"",
    title: "STEP 3. 마음의 조각 C",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["다른 사람들과는 다른 독특한 감정을 가지고 있다.","이방인처럼 느낄 때가 많다."]
  },
  {
    type: 'likert',
    typeNum: 5,
    letter: 'D',
    systemMessage: "[모닥불] \"벌써 절반 가까이 왔어!\"",
    title: "STEP 4. 마음의 조각 D",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나의 관심사는 나를 둘러싼 세계를 이해하는 것이다.","나는 시간이나 돈을 아끼는 경향이 있다."]
  },
  {
    type: 'likert',
    typeNum: 6,
    letter: 'E',
    systemMessage: "[모닥불] \"네 NPC의 윤곽이 조금씩 보이기 시작해.\"",
    title: "STEP 5. 마음의 조각 E",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 모든 일에서 안정을 중요하게 생각한다.","나는 명확한 지침이 있을 때 일의 능률이 오른다."]
  },
  {
    type: 'likert',
    typeNum: 7,
    letter: 'F',
    systemMessage: "[모닥불] \"조금만 더 힘내!\"",
    title: "STEP 6. 마음의 조각 F",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 여러 가지 일들을 즐기며 새로운 경험을 갈망한다.","나는 한 가지 일에 정착하기가 어렵다."]
  },
  {
    type: 'likert',
    typeNum: 8,
    letter: 'G',
    systemMessage: "[모닥불] \"거의 다 왔어.\"",
    title: "STEP 7. 마음의 조각 G",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 늘 강해야 된다고 생각한다.","나는 다른 사람들이 말하기 어려워하는 것을 이야기한다."]
  },
  {
    type: 'likert',
    typeNum: 9,
    letter: 'H',
    systemMessage: "[모닥불] \"마지막 직전이야!\"",
    title: "STEP 8. 마음의 조각 H",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 안전한 해결책을 원하고 되도록 갈등을 피한다.","나는 감정의 동요가 많지 않은 원만한 사람이다."]
  },
  {
    type: 'likert',
    typeNum: 1,
    letter: 'I',
    systemMessage: "[모닥불] \"마지막 질문이야!\"",
    title: "STEP 9. 마음의 조각 I",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나의 행동은 원칙에 기초를 둔다.","나는 완벽을 위해 끝까지 참고 노력한다."]
  }
];

// Likert options: 아니다=1, 보통이다=3, 그렇다=5
const likertOptions = [
  { text: '아니다', score: 1 },
  { text: '보통이다', score: 3 },
  { text: '그렇다', score: 5 }
];

// Tie-break priority: F(7) > A(2) > H(9), then alphabetical B, C, D, E, G, I
const tiePriority = [7, 2, 9, 3, 4, 5, 6, 8, 1];

// --- Enneagram Type Mapping ---
const enneaTypes = {
  1: { name: '개혁가', badge: '⚖️', tagline: '#원칙주의 #완벽주의 #올곧음',
       description: '옳고 그름에 대한 단단한 내면의 기준을 가진 NPC입니다. 마을의 작은 흐트러짐도 그냥 지나치지 못하고, 끝까지 참고 노력해 더 나은 모습으로 다듬어냅니다.' },
  2: { name: '조력가', badge: '💝', tagline: '#다정함 #헌신 #함께하는마음',
       description: '누군가 자신에게 기댈 때 가장 빛나는 NPC입니다. 마을 사람들의 작은 변화도 먼저 알아채고 따뜻하게 손을 내밉니다.' },
  3: { name: '성취가', badge: '🏆', tagline: '#목표지향 #결과중심 #열정',
       description: '목표를 향해 누구보다 빠르게 달리는 NPC입니다. 결과로 증명하는 것을 중요하게 여기며, 마을에 활기찬 추진력을 불어넣습니다.' },
  4: { name: '예술가', badge: '🎨', tagline: '#고유함 #감수성 #특별함',
       description: '남들과는 다른 자신만의 감정과 색을 가진 NPC입니다. 때로는 이방인처럼 느끼지만, 그 독특함이 마을에 깊은 울림을 줍니다.' },
  5: { name: '관찰자', badge: '🔍', tagline: '#탐구 #객관적시선 #지식수집',
       description: '한 발짝 떨어져 세계를 관찰하고 이해하려는 NPC입니다. 조용히 기록하고 분석하며, 아무도 모르는 마을의 비밀을 알고 있을지도 모릅니다.' },
  6: { name: '충실가', badge: '🛡️', tagline: '#안정 #신뢰 #책임감',
       description: '안전과 신뢰를 무엇보다 소중히 여기는 NPC입니다. 명확한 길이 보이면 누구보다 성실하게 걸어가며, 마을을 든든하게 지켜줍니다.' },
  7: { name: '낙천가', badge: '🎈', tagline: '#호기심 #새로운경험 #자유로움',
       description: '새로운 경험과 즐거움을 찾아 마을 곳곳을 누비는 NPC입니다. 한곳에 머무르긴 어렵지만, 가는 곳마다 웃음과 설렘을 남깁니다.' },
  8: { name: '도전자', badge: '🔥', tagline: '#강인함 #솔직함 #리더십',
       description: '늘 강해야 한다고 믿는 NPC입니다. 남들이 망설이는 말도 거침없이 꺼내며, 위기의 순간 가장 먼저 앞장섭니다.' },
  9: { name: '평화주의자', badge: '🕊️', tagline: '#평온 #조화 #포용',
       description: '갈등보다 조화를 원하는 NPC입니다. 잔잔한 호수처럼 감정의 동요가 적고, 곁에 있으면 누구나 편안함을 느낍니다.' }
};

// Result images (place files at assets/types/type{N}.jpg)
function getTypeImage(n) {
  return `/assets/types/type${n}.jpg`;
}

// --- App State ---
let currentQuestionIndex = 0;
let userGender = 'female'; // Store user's selected gender
let dominantType = 7; // Store user's dominant enneagram type globally
let userChoices = []; // Store user's choices for each question
let introMsgIndex = 0; // Index for pre-gender quiz intro messages
let equippedItems = [];

let selectedOptionIndex = null;
let userScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
let likertAnswers = []; // per-statement selected option index for the current step
let isTyping = false;
let typingTimer = null;

// --- DOM Elements ---
const audioControl = document.getElementById('audioControl');
const screenIntro = document.getElementById('screen-intro');
const screenQuiz = document.getElementById('screen-quiz');
const screenResult = document.getElementById('screen-result');

const introSystemBox = document.getElementById('intro-system-box');
const introSystemText = document.getElementById('intro-system-text');
const btnStart = document.getElementById('btn-start');

const quizSystemBox = document.getElementById('quiz-system-box');
const quizSystemText = document.getElementById('quiz-system-text');
const dialogNextIndicator = document.getElementById('dialog-next-indicator');
const quizCard = document.getElementById('quiz-card');
const questionTitle = document.getElementById('question-title');
const optionsList = document.getElementById('options-list');
const btnNext = document.getElementById('btn-next');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

// Results elements
const resultBadge = document.getElementById('result-badge');
const resultNpcName = document.getElementById('result-npc-name');
const resultTagline = document.getElementById('result-tagline');
const resultDescription = document.getElementById('result-description');
const statEmotional = document.getElementById('stat-emotional');
const statRational = document.getElementById('stat-rational');
const statSocial = document.getElementById('stat-social');
const statOrderly = document.getElementById('stat-orderly');
const valEmotional = document.getElementById('val-emotional');
const valRational = document.getElementById('val-rational');
const valSocial = document.getElementById('val-social');
const valOrderly = document.getElementById('val-orderly');
const resultItem = document.getElementById('result-item');
const resultInteraction = document.getElementById('result-interaction');
const resultCompatPerfect = document.getElementById('result-compat-perfect');
const resultCompatWorst = document.getElementById('result-compat-worst');


const btnSubmit = document.getElementById('btn-submit');

// Character Element
const gameCharacter = document.getElementById('game-character');

// --- Helper Functions ---

// Audio toggle
audioControl.addEventListener('click', () => {
  const isMuted = sound.toggleMute();
  if (isMuted) {
    audioControl.classList.add('muted');
    audioControl.querySelector('.audio-icon').textContent = '🔇';
  } else {
    audioControl.classList.remove('muted');
    audioControl.querySelector('.audio-icon').textContent = '🔊';
    sound.init();
  }
});

// Dynamic typing effect
function typeText(element, text, callback) {
  element.textContent = '';
  isTyping = true;
  let index = 0;
  
  if (typingTimer) clearInterval(typingTimer);
  
  typingTimer = setInterval(() => {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      sound.playTyping();
      index++;
    } else {
      clearInterval(typingTimer);
      isTyping = false;
      if (callback) callback();
    }
  }, 35); // speed of typing
}

// Fast-forward typing
function skipTyping(element, text, callback) {
  clearInterval(typingTimer);
  element.textContent = text;
  isTyping = false;
  if (callback) callback();
}

// Particle init
initParticles();

// --- Main Quiz Flow Control ---

// Intro System Box Click:
// First click plays typing fast-forward. If typing is done, clicks start the quiz.
let introText = introSystemText.textContent.trim();
let introTypingDone = false;

// Trigger character walk on initial page load
function playIntroSequence() {
  introTypingDone = false;
  
  // Darken background immediately
  const introScreen = document.getElementById('screen-intro');
  introScreen.classList.add('darkened');
  
  // Hide start button immediately
  btnStart.style.display = 'none';
  
  // Hide Aria character if present
  const introChar = document.getElementById('intro-character');
  if (introChar) introChar.style.display = 'none';
  
  // Show intro system notice box immediately
  introSystemBox.style.display = 'block';
  introSystemBox.style.opacity = '1';
  introSystemBox.style.transform = 'translateY(0)';
  
  // Start typing the bonfire text
  typeText(introSystemText, introText, () => {
    introTypingDone = true;
  });
}

// --------------------------------------------------
// Story Sequence Logic
// --------------------------------------------------
const screenStory = document.getElementById('screen-story');
const screenForm = document.getElementById('screen-form');
const storySystemBox = document.getElementById('story-system-box');
const storySystemText = document.getElementById('story-system-text');
const storyNextIndicator = document.getElementById('story-next-indicator');
const btnToIntro = document.getElementById('btn-to-intro');

const betaName = document.getElementById('beta-name');
const betaContact = document.getElementById('beta-contact');
const betaAge = document.getElementById('beta-age');
const betaJob = document.getElementById('beta-job');
const betaAgree = document.getElementById('beta-agree');

const storyPages = [
  "평화로운 마을에 살던 주인공. 어느 날, 알 수 없는 이유로 모든 것이 엇갈려버린 '미스터리 마을'에 떨어지게 되었습니다.",
  "집으로 돌아가기 위해서는 흩어진 '조각'을 모두 모아야 합니다.",
  "미스터리 마을의 주민들을 치유하면서 점점 마을의 비밀에 다다르게 되는데..."
];
const finalStoryLine = "<br><br><span id='final-story-line'></span>";

let currentStoryIndex = 0;
let isStoryTypingDone = false;
let storyTimer = null;

function loadStoryPage(index) {
  isStoryTypingDone = false;
  storyNextIndicator.style.display = 'none';
  const text = storyPages[index];
  
  typeText(storySystemText, text, () => {
    if (index === 2) {
      storyTimer = setTimeout(() => {
        storySystemText.innerHTML += "<br><br><span id='final-story-line'></span>";
        const finalEl = document.getElementById('final-story-line');
        typeText(finalEl, "과연 주인공은 집으로 돌아갈 수 있을까요?", () => {
          isStoryTypingDone = true;
          storyNextIndicator.style.display = 'block';
        });
      }, 1200); // 1.2s pause
    } else {
      isStoryTypingDone = true;
      storyNextIndicator.style.display = 'block';
    }
  });
}

setTimeout(() => {
  if (document.getElementById('screen-story')) {
    loadStoryPage(currentStoryIndex);
  }
}, 500);

if (storySystemBox) {
  storySystemBox.addEventListener('click', () => {
    if (isTyping || (currentStoryIndex === 2 && !isStoryTypingDone)) {
      clearTimeout(storyTimer);
      skipTyping(storySystemText, storyPages[currentStoryIndex], () => {
        if (currentStoryIndex === 2) {
          storySystemText.innerHTML = storyPages[currentStoryIndex] + "<br><br>과연 주인공은 집으로 돌아갈 수 있을까요?";
        }
        isStoryTypingDone = true;
        storyNextIndicator.style.display = 'block';
      });
    } else if (isStoryTypingDone) {
      currentStoryIndex++;
      if (currentStoryIndex < storyPages.length) {
        loadStoryPage(currentStoryIndex);
      } else {
        sound.playClick();
        screenStory.classList.remove('active');
        const hasForm = document.getElementById('screen-form');
        if (hasForm) {
          screenForm.classList.add('active');
        } else {
          // Standard Version: Go straight to the start door screen
          screenIntro.classList.add('active');
        }
      }
    }
  });
}

function checkFormValidity() {
  if (betaName && betaAge && betaJob && betaContact && betaAgree) {
    if (betaName.value.trim() !== '' && betaAge.value.trim() !== '' && betaJob.value.trim() !== '' && betaContact.value.trim() !== '' && betaAgree.checked) {
      btnToIntro.disabled = false;
      btnToIntro.classList.remove('btn-disabled');
    } else {
      btnToIntro.disabled = true;
      btnToIntro.classList.add('btn-disabled');
    }
  }
}

if (betaName) {
  betaName.addEventListener('input', checkFormValidity);
  betaContact.addEventListener('input', checkFormValidity);
  betaAge.addEventListener('input', checkFormValidity);
  betaJob.addEventListener('input', checkFormValidity);
  betaAgree.addEventListener('change', checkFormValidity);
  
  btnToIntro.addEventListener('click', () => {
    if (btnToIntro.disabled) return;
    sound.playClick();
    screenForm.classList.remove('active');
    screenIntro.classList.add('active');
    // playIntroSequence();
  });
}


introSystemBox.addEventListener('click', () => {
  if (isTyping) {
    skipTyping(introSystemText, introText, () => {
      introTypingDone = true;
    });
  } else if (introTypingDone) {
    startQuiz(); // Go to quiz after intro text is acknowledged
  }
});

function startQuiz() {
  screenIntro.classList.remove('active');
  
  setTimeout(() => {
    screenQuiz.classList.add('active');
    
    // Move character to the top-half stage
    gameCharacter.style.display = 'block';
    document.getElementById('quiz-stage').appendChild(gameCharacter);
    gameCharacter.style.left = '15%';
    gameCharacter.style.transform = 'translateX(-50%)';
    
    loadQuestion(0);
  }, 400);
}

// Load Question step
let currentStepState = 'typing'; // typing -> waiting_click -> question
let selectedOptions = []; // Array to store multiple selections

function loadQuestion(index) {
  // Handle pink theme class for pre-gender intro messages
  if (index === 0) {
    quizSystemBox.classList.add('pink-system');
  } else {
    quizSystemBox.classList.remove('pink-system');
  }
  currentQuestionIndex = index;
  selectedOptions = [];
  btnNext.disabled = true;
  btnNext.className = 'btn btn-disabled';
  
  const qData = quizData[index];
  
  // Update progress bar (STEP 0 is excluded from step counting)
  let percentage = 0;
  if (index === 0) {
    progressBar.style.width = '0%';
    progressText.textContent = '준비 단계';
  } else {
    percentage = ((index - 1) / (quizData.length - 1)) * 100;
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${index} / ${quizData.length - 1}`;
    document.documentElement.style.setProperty('--progress-ratio', (index - 1) / (quizData.length - 2));
  }
  
  // Move character
  if (gameCharacter) {
    gameCharacter.classList.add('walking');
    gameCharacter.style.left = `${15 + percentage * 0.7}%`;
    setTimeout(() => {
      gameCharacter.classList.remove('walking');
    }, 600);
  }

  quizCard.style.display = 'none';
  dialogNextIndicator.style.display = 'none';
  currentStepState = 'typing';
  
  if (index === 0) {
    introMsgIndex = 0;
    const introMessages = [
      "[모닥불] \"이제부터 당신의 틈으로 들어가봅시다!\"",
      "[모닥불] \"당신은 어떤 NPC일까요?\"",
      "[모닥불] \"마을로 들어가기 전에, 네 영혼의 성별을 먼저 선택할게.\""
    ];
    typeText(quizSystemText, introMessages[0], () => {
      currentStepState = 'waiting_click';
      dialogNextIndicator.style.display = 'block';
    });
  } else {
    typeText(quizSystemText, qData.systemMessage, () => {
      currentStepState = 'waiting_click';
      dialogNextIndicator.style.display = 'block';
    });
  }
}

quizSystemBox.addEventListener('click', () => {
  const qData = quizData[currentQuestionIndex];
  
  if (currentQuestionIndex === 0) {
    const introMessages = [
      "[모닥불] \"이제부터 당신의 틈으로 들어가봅시다!\"",
      "[모닥불] \"당신은 어떤 NPC일까요?\"",
      "[모닥불] \"마을로 들어가기 전에, 네 영혼의 성별을 먼저 선택할게.\""
    ];
    if (currentStepState === 'typing') {
      skipTyping(quizSystemText, introMessages[introMsgIndex], () => {
        currentStepState = 'waiting_click';
        dialogNextIndicator.style.display = 'block';
      });
    } else if (currentStepState === 'waiting_click') {
      sound.playClick();
      if (introMsgIndex < introMessages.length - 1) {
        introMsgIndex++;
        currentStepState = 'typing';
        dialogNextIndicator.style.display = 'none';
        
        // Revert to yellow when loading the third message (index 2)
        if (introMsgIndex === 2) {
          quizSystemBox.classList.remove('pink-system');
        }
        
        typeText(quizSystemText, introMessages[introMsgIndex], () => {
          currentStepState = 'waiting_click';
          dialogNextIndicator.style.display = 'block';
        });
      } else {
        currentStepState = 'question';
        dialogNextIndicator.style.display = 'none';
        
        let formattedQ = qData.question.replace(/\*\*(.*?)\*\*/g, '<span style="color:#ff6b6b;font-weight:bold;">$1</span>');
        questionTitle.innerHTML = `<span style="color:#aaa; font-size:14px;">${qData.title}</span><br><br>${formattedQ}`;
        optionsList.innerHTML = '';
        
        qData.options.forEach((opt, idx) => {
          const optionEl = document.createElement('div');
          optionEl.className = 'option-item';
          optionEl.innerHTML = `
            <div class="option-radio"><div class="option-radio-dot"></div></div>
            <div class="option-text">${opt.text}</div>
          `;
          optionEl.addEventListener('click', () => selectOption(idx, qData.type));
          optionsList.appendChild(optionEl);
        });
        
        quizCard.style.display = 'block';
      }
    }
  } else {
    if (currentStepState === 'typing') {
      skipTyping(quizSystemText, qData.systemMessage, () => {
        currentStepState = 'waiting_click';
        dialogNextIndicator.style.display = 'block';
      });
    } else if (currentStepState === 'waiting_click') {
      sound.playClick();
      currentStepState = 'question';
      dialogNextIndicator.style.display = 'none';
      
      // Convert bold to span if any and interpolate previous choice if needed
      let rawQuestion = qData.question;
      if (rawQuestion.includes('{prev_choice}')) {
        const prevChoice = userChoices[currentQuestionIndex - 1] || '';
        rawQuestion = rawQuestion.replace('{prev_choice}', prevChoice);
      }
      let formattedQ = rawQuestion.replace(/\*\*(.*?)\*\*/g, '<span style="color:#ff6b6b;font-weight:bold;">$1</span>');
      
      questionTitle.innerHTML = `<span style="color:#aaa; font-size:14px;">${qData.title}</span><br><br>${formattedQ}`;
      optionsList.innerHTML = '';
      
      if (qData.type === 'likert') {
        likertAnswers = qData.statements.map(() => null);
        qData.statements.forEach((stmt, sIdx) => {
          const item = document.createElement('div');
          item.className = 'likert-item';
          item.innerHTML = `<div class="likert-text">${sIdx + 1}. ${stmt}</div><div class="likert-options"></div>`;
          const optWrap = item.querySelector('.likert-options');
          likertOptions.forEach((opt, oIdx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'likert-btn';
            b.id = `likert-${currentQuestionIndex}-${sIdx}-${oIdx}`;
            b.textContent = opt.text;
            b.addEventListener('click', () => {
              sound.playClick();
              likertAnswers[sIdx] = oIdx;
              optWrap.querySelectorAll('.likert-btn').forEach((el, i) => el.classList.toggle('selected', i === oIdx));
              const done = likertAnswers.every(a => a !== null);
              btnNext.disabled = !done;
              btnNext.className = done ? 'btn btn-primary' : 'btn btn-disabled';
              selectedOptions = done ? likertAnswers.slice() : [];
            });
            optWrap.appendChild(b);
          });
          optionsList.appendChild(item);
        });
      } else if (qData.type === 'essay') {
        optionsList.innerHTML = `
          <div class="essay-container">
            <textarea id="essay-input" placeholder="여기에 답변을 작성해주세요..."></textarea>
          </div>
        `;
        const essayInput = document.getElementById('essay-input');
        essayInput.addEventListener('input', () => {
          const val = essayInput.value.trim();
          if (val.length > 0) {
            btnNext.disabled = false;
            btnNext.classList.remove('btn-disabled');
            selectedOptions = [val];
          } else {
            btnNext.disabled = true;
            btnNext.classList.add('btn-disabled');
            selectedOptions = [];
          }
        });
      } else {
        qData.options.forEach((opt, idx) => {
          const optionEl = document.createElement('div');
          optionEl.className = 'option-item';
          
          if (qData.type === 'multiple') {
            optionEl.innerHTML = `
              <div class="option-checkbox"></div>
              <div class="option-text">${opt.text}</div>
            `;
          } else {
            optionEl.innerHTML = `
              <div class="option-radio"><div class="option-radio-dot"></div></div>
              <div class="option-text">${opt.text}</div>
            `;
          }
          
          optionEl.addEventListener('click', () => selectOption(idx, qData.type));
          optionsList.appendChild(optionEl);
        });
      }
      
      quizCard.style.display = 'block';
    }
  }
});

function renderEquippedItems() {
  const container = document.getElementById('equipped-items');
  if (!container) return;
  container.innerHTML = '';
  equippedItems.forEach((item, idx) => {
    if (item) {
      const el = document.createElement('div');
      el.className = 'eq-item eq-item-' + idx;
      el.textContent = item;
      container.appendChild(el);
    }
  });
}

function selectOption(index, type) {
  sound.playClick();
  const items = optionsList.querySelectorAll('.option-item');
  
  if (type === 'multiple') {
    const arrIdx = selectedOptions.indexOf(index);
    if (arrIdx > -1) {
      selectedOptions.splice(arrIdx, 1);
      items[index].classList.remove('selected');
    } else {
      const qData = quizData[currentQuestionIndex];
      const limit = qData.maxChoices || 999;
      if (selectedOptions.length >= limit) {
        alert(`최대 ${limit}개까지만 선택할 수 있습니다.`);
        return;
      }
      selectedOptions.push(index);
      items[index].classList.add('selected');
    }
    
    if (selectedOptions.length > 0) {
      btnNext.disabled = false;
      btnNext.className = 'btn btn-primary';
    } else {
      btnNext.disabled = true;
      btnNext.className = 'btn btn-disabled';
    }
  } else {
    selectedOptions = [index];
    items.forEach((item, idx) => {
      if (idx === index) item.classList.add('selected');
      else item.classList.remove('selected');
    });
    
    btnNext.disabled = false;
    btnNext.className = 'btn btn-primary';
  }
}

btnNext.addEventListener('click', () => {
  if (selectedOptions.length === 0) return;
  
  sound.playConfirm();
  const qData = quizData[currentQuestionIndex];
  
    if (qData.type === 'gender') {
    const selectedOption = qData.options[selectedOptions[0]];
    userGender = selectedOption.gender;
    userChoices[0] = selectedOption.text;
  } else if (qData.type === 'likert') {
    const parts = [];
    likertAnswers.forEach((oIdx, sIdx) => {
      const opt = likertOptions[oIdx];
      userScores[qData.typeNum] += opt.score;
      parts.push(`${qData.letter}${sIdx + 1}:${opt.text}(${opt.score})`);
    });
    userChoices[currentQuestionIndex] = parts.join(', ');
  } else if (qData.type === 'essay') {
    const prefix = (currentQuestionIndex === 4) ? "[해시태그 이유] " : "[공감 계기] ";
    userChoices[currentQuestionIndex] = prefix + selectedOptions[0];
  } else {
    const chosenTexts = [];
    // Add scores
    selectedOptions.forEach(optIdx => {
      const selectedOption = qData.options[optIdx];
      chosenTexts.push(selectedOption.text);
      if (selectedOption.item) {
         equippedItems.push(selectedOption.item);
         renderEquippedItems();
      }
      for (const [key, value] of Object.entries(selectedOption.scores)) {
        userScores[key] += value;
      }
    });
    userChoices[currentQuestionIndex] = chosenTexts.join(', ');
  }
  
  if (currentQuestionIndex + 1 < quizData.length) {
    loadQuestion(currentQuestionIndex + 1);
  } else {
    progressBar.style.width = '100%';
    if (gameCharacter) {
      gameCharacter.classList.add('walking');
      gameCharacter.style.left = '100%';
      setTimeout(() => {
        gameCharacter.classList.remove('walking');
        gameCharacter.style.display = 'none';
      }, 500);
    }
    
    // Add Celebration overlay temporarily
    quizSystemText.textContent = "[모닥불] \"수고했어! NPC 생성 완료!\"";
    quizSystemBox.style.display = 'block';
    
    setTimeout(() => {
        showResults();
    }, 1500);
  }
});

// --- Results Calculation & Rendering ---
function showResults() {
  sound.playSuccess();
  
  screenQuiz.classList.remove('active');
  document.documentElement.style.setProperty('--progress-ratio', 1);
  
  // Determine dominant enneagram type (ties: F7 > A2 > H9 > alphabetical)
  dominantType = tiePriority[0];
  let maxScore = -1;
  tiePriority.forEach(n => {
    if (userScores[n] > maxScore) {
      maxScore = userScores[n];
      dominantType = n;
    }
  });

  const details = enneaTypes[dominantType];
  resultBadge.textContent = details.badge;
  resultNpcName.textContent = `${dominantType}번 유형 · ${details.name}`;
  resultTagline.textContent = details.tagline;
  resultDescription.textContent = details.description;

  // Hide legacy sections not used by the enneagram result
  document.querySelectorAll('.meta-section, .compatibility-section').forEach(el => el.style.display = 'none');

  // 9-type score bars (max 10 points per type)
  const statsSection = document.querySelector('.stats-section');
  statsSection.querySelector('.section-title').textContent = '유형별 점수';
  const barsWrap = statsSection.querySelector('.stat-bars');
  barsWrap.innerHTML = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(n => {
    const row = document.createElement('div');
    row.className = 'ennea-bar-row' + (n === dominantType ? ' top' : '');
    row.innerHTML = `<span>${n}번 ${enneaTypes[n].name}</span>
      <div class="ennea-bar-track"><div class="ennea-bar-fill"></div></div>
      <span class="ennea-bar-val">${userScores[n]}</span>`;
    barsWrap.appendChild(row);
    setTimeout(() => {
      row.querySelector('.ennea-bar-fill').style.width = `${(userScores[n] / 10) * 100}%`;
    }, 700);
  });

  // Result image (falls back to badge if the image file is missing)
  const previewContainer = document.getElementById('result-character-preview');
  const btnDetail = document.getElementById('btn-detail');
  const img = new Image();
  img.alt = `${dominantType}번 ${details.name}`;
  img.onload = () => {
    previewContainer.innerHTML = '';
    previewContainer.appendChild(img);
    btnDetail.style.display = 'block';
  };
  img.onerror = () => {
    previewContainer.innerHTML = `<div style="font-size: 4rem; text-align: center;">${details.badge}</div>`;
    btnDetail.style.display = 'none';
  };
  img.src = getTypeImage(dominantType);

  setTimeout(() => {
    screenResult.classList.add('active');
  }, 500);
}

// Detail button click opens the illustration modal
const btnDetail = document.getElementById('btn-detail');
if (btnDetail) {
  btnDetail.addEventListener('click', () => {
    sound.playClick();
    const modal = document.getElementById('illust-modal');
    const img = document.getElementById('illust-img');
    img.src = getTypeImage(dominantType);
    modal.classList.add('active');
  });
}

// Close illustration modal click listeners - queried dynamically to prevent null reference on load
document.addEventListener('click', (e) => {
  const modal = document.getElementById('illust-modal');
  if (!modal) return;
  
  // Close when clicking close span or the dark background overlay
  if (e.target.classList.contains('close-modal') || e.target.id === 'illust-modal') {
    modal.classList.remove('active');
  }
});

function animateStatBar(barEl, valEl, targetValue) {
  barEl.style.width = '0%';
  valEl.textContent = '0%';
  
  let currentVal = 0;
  const interval = setInterval(() => {
    if (currentVal < targetValue) {
      currentVal++;
      barEl.style.width = `${currentVal}%`;
      valEl.textContent = `${currentVal}%`;
    } else {
      clearInterval(interval);
    }
  }, 12);
}


// Submit button
btnSubmit.addEventListener('click', async () => {
  sound.playClick();
  
  if (btnSubmit.disabled) return;
  
  btnSubmit.disabled = true;
  const originalText = btnSubmit.textContent;
  btnSubmit.textContent = "저장 중...";
  btnSubmit.style.opacity = "0.7";

  try {
    const npcTypeEl = document.getElementById('result-npc-name');
    const npcType = npcTypeEl ? npcTypeEl.textContent : 'Unknown';
    const itemsStr = equippedItems.filter(i => i).join(', ');

    const answersStr = userChoices.filter(c => c).join('\n');
    const isBeta = !!document.getElementById('screen-form');
    let payload;
    const nowTimestamp = new Date().toISOString(); // Current date and time in ISO format
    if (isBeta) {
      payload = {
        name: betaName ? betaName.value.trim() : "Unknown",
        age: betaAge ? betaAge.value.trim() : "Unknown",
        job: betaJob ? betaJob.value.trim() : "Unknown",
        contact: betaContact ? betaContact.value.trim() : "Unknown",
        npc_type: npcType,
        items: itemsStr,
        answers: answersStr,
        created_at: nowTimestamp
      };
    } else {
      payload = {
        npc_type: npcType,
        items: itemsStr,
        answers: answersStr,
        created_at: nowTimestamp
      };
    }
    // Route dynamically: beta_testers if form exists, standard_results if it is the standard version
    const tableName = document.getElementById('screen-form') ? 'beta_tester' : 'NPC_tester';
    const response = await fetch(`https://btnrstfbvynsmzzxwcfy.supabase.co/rest/v1/${tableName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0bnJzdGZidnluc216enh3Y2Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4OTU2OTcsImV4cCI6MjEwMDQ3MTY5N30.-fhusuRmMexuUTwUT4R9ZX1oFM5l1R57xyj3BvW5Y_Y",
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0bnJzdGZidnluc216enh3Y2Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4OTU2OTcsImV4cCI6MjEwMDQ3MTY5N30.-fhusuRmMexuUTwUT4R9ZX1oFM5l1R57xyj3BvW5Y_Y",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      let errBody = "";
      try {
        errBody = await response.text();
      } catch(e) {}
      throw new Error(`서버 응답 오류 (${response.status}): ${errBody}`);
    }

    alert("결과가 성공적으로 제출되었습니다!\n소중한 의견 감사드립니다.");
    btnSubmit.textContent = "제출 완료";
    btnSubmit.style.background = "#4CAF50"; // Green color
    btnSubmit.style.color = "#fff";
    btnSubmit.style.opacity = "1";
    // Keep it disabled so they don't submit twice
  } catch (error) {
    console.error("Submission error:", error);
    alert(`데이터 저장 중 오류가 발생했습니다.\n상세 정보: ${error.message}\n다시 시도해 주세요.`);
    btnSubmit.disabled = false;
    btnSubmit.textContent = originalText;
    btnSubmit.style.opacity = "1";
  }
});



btnStart.addEventListener('click', () => {
  sound.playConfirm();
  playIntroSequence();
});
