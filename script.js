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
    title: "STEP 1 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 친구들이 나에게 의지할 때 기분이 좋다.","나는 타인의 호감을 얻기 위해 노력한다."]
  },
  {
    type: 'likert',
    typeNum: 3,
    letter: 'B',
    systemMessage: "[모닥불] \"잘하고 있어. 다음 질문이야.\"",
    title: "STEP 2 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["성공만이 애정을 획득할 수 있다고 믿는다.","과정보다 결과를 중시한다."]
  },
  {
    type: 'likert',
    typeNum: 4,
    letter: 'C',
    systemMessage: "[모닥불] \"음... 흥미로운데? 계속 가보자.\"",
    title: "STEP 3 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["다른 사람들과는 다른 독특한 감정을 가지고 있다.","이방인처럼 느낄 때가 많다."]
  },
  {
    type: 'likert',
    typeNum: 5,
    letter: 'D',
    systemMessage: "[모닥불] \"벌써 절반 가까이 왔어!\"",
    title: "STEP 4 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나의 관심사는 나를 둘러싼 세계를 이해하는 것이다.","나는 시간이나 돈을 아끼는 경향이 있다."]
  },
  {
    type: 'likert',
    typeNum: 6,
    letter: 'E',
    systemMessage: "[모닥불] \"네 NPC의 윤곽이 조금씩 보이기 시작해.\"",
    title: "STEP 5 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 모든 일에서 안정을 중요하게 생각한다.","나는 명확한 지침이 있을 때 일의 능률이 오른다."]
  },
  {
    type: 'likert',
    typeNum: 7,
    letter: 'F',
    systemMessage: "[모닥불] \"조금만 더 힘내!\"",
    title: "STEP 6 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 여러 가지 일들을 즐기며 새로운 경험을 갈망한다.","나는 한 가지 일에 정착하기가 어렵다."]
  },
  {
    type: 'likert',
    typeNum: 8,
    letter: 'G',
    systemMessage: "[모닥불] \"거의 다 왔어.\"",
    title: "STEP 7 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 늘 강해야 된다고 생각한다.","나는 다른 사람들이 말하기 어려워하는 것을 이야기한다."]
  },
  {
    type: 'likert',
    typeNum: 9,
    letter: 'H',
    systemMessage: "[모닥불] \"마지막 직전이야!\"",
    title: "STEP 8 / 9",
    question: "다음 문장이 나와 얼마나 비슷한가요?",
    statements: ["나는 안전한 해결책을 원하고 되도록 갈등을 피한다.","나는 감정의 동요가 많지 않은 원만한 사람이다."]
  },
  {
    type: 'likert',
    typeNum: 1,
    letter: 'I',
    systemMessage: "[모닥불] \"마지막 질문이야!\"",
    title: "STEP 9 / 9",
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

// Result images (place files at assets/types/type{N}.png)
function getTypeImage(n) {
  return `/assets/types/type${n}.${n <= 2 ? 'png' : 'jpg'}`;
}

// --- Per-type result details (narrative, strengths, weaknesses, tips, compatibility) ---
const enneaDetail = {
  "1": {
    "story": "마을 광장의 시계탑이 1분이라도 어긋나면 가장 먼저 사다리를 들고 올라가는 NPC입니다. 마법사의 장난으로 엉망이 된 마을에서도 '그래도 옳은 방식이 있다'고 믿으며 묵묵히 질서를 되찾아 갑니다. 스스로에게 가장 엄격하지만, 그만큼 마을 사람들이 믿고 기대는 든든한 기준점입니다.",
    "pros": [
      "원칙이 분명하고 약속을 끝까지 지킨다",
      "책임감이 강해 맡은 일을 완성도 있게 해낸다",
      "정직하고 공정해서 주변의 신뢰를 얻는다"
    ],
    "cons": [
      "스스로와 타인에게 지나치게 엄격할 수 있다",
      "'옳은 방식'만 고집해 융통성이 부족해진다",
      "실수에 대한 자책과 분노를 속으로 쌓아둔다"
    ],
    "overcome": [
      "'충분히 좋다'는 기준을 정해두고, 80%에서 멈추는 연습을 해보세요.",
      "하루에 한 가지는 '규칙 없이' 즐기는 시간을 만들어 보세요.",
      "다른 사람의 방식도 '틀린 것'이 아니라 '다른 것'이라고 한 번 더 생각해 보세요."
    ],
    "perfect": 2,
    "perfectDesc": "따뜻한 공감으로 굳은 마음을 풀어주고, 원칙을 함께 지켜주는 든든한 파트너예요.",
    "worst": 7,
    "worstDesc": "즉흥적이고 자유로운 태도가 규칙과 약속을 중요하게 여기는 당신의 인내심을 시험해요."
  },
  "2": {
    "story": "마을 사람들의 표정만 보고도 오늘의 기분을 알아채는 NPC입니다. 아픈 이웃에게 수프를 끓여 가고, 길 잃은 여행자에게 먼저 손을 내밉니다. 누군가 의지해 올 때 가장 빛나지만, 정작 자신의 마음은 마을 가장 뒷줄에 세워두곤 합니다.",
    "pros": [
      "공감 능력이 뛰어나 사람들이 편하게 마음을 연다",
      "따뜻하고 헌신적이어서 곁에 있으면 든든하다",
      "상대가 필요한 것을 먼저 알아차린다"
    ],
    "cons": [
      "거절을 못해 스스로를 소진시키기 쉽다",
      "도움을 준 뒤 인정받지 못하면 서운함을 크게 느낀다",
      "타인의 호감에 따라 기분이 흔들린다"
    ],
    "overcome": [
      "도움을 주기 전에 '내가 정말 원하는 일인가?'를 한 번 물어보세요.",
      "하루에 한 번, 나를 위한 작은 선물을 해보세요.",
      "'아니오'라고 말해도 관계가 끊기지 않는다는 걸 작은 일부터 확인해 보세요."
    ],
    "perfect": 8,
    "perfectDesc": "당신의 헌신을 알아봐 주고, 든든하게 지켜주는 힘이 있어요.",
    "worst": 5,
    "worstDesc": "거리를 두는 태도가 '나를 밀어내나?' 하는 서운함으로 다가올 수 있어요."
  },
  "3": {
    "story": "마을 축제의 우승 트로피를 가장 먼저 노리는 NPC입니다. 목표가 정해지면 계획을 세우고 누구보다 빠르게 달려가 결과로 증명해 냅니다. 반짝이는 성공 뒤에는 '성과가 없어도 나는 사랑받을 수 있을까?'라는 작은 물음이 숨어 있습니다.",
    "pros": [
      "목표 설정력과 추진력이 뛰어나다",
      "효율적이고 적응력이 좋아 어디서든 빛난다",
      "주변을 동기부여하는 에너지가 있다"
    ],
    "cons": [
      "결과와 평가에 지나치게 얽매일 수 있다",
      "쉬는 것에 죄책감을 느껴 번아웃이 오기 쉽다",
      "진짜 감정보다 보여지는 모습을 우선할 때가 있다"
    ],
    "overcome": [
      "성과와 상관없이 즐거웠던 일을 하루에 하나씩 적어보세요.",
      "'오늘은 아무것도 증명하지 않는 날'을 정해 쉬어 보세요.",
      "가까운 사람에게 완벽하지 않은 모습을 조금씩 보여주세요."
    ],
    "perfect": 6,
    "perfectDesc": "성과 뒤의 불안을 알아주고, 흔들림 없이 곁을 지켜주는 신뢰의 파트너예요.",
    "worst": 4,
    "worstDesc": "과정과 감정의 깊이를 원하는 상대와 결과 중심인 당신이 엇갈리기 쉬워요."
  },
  "4": {
    "story": "마을 언덕에서 홀로 노을을 바라보며 시를 쓰는 NPC입니다. 다른 사람들과는 다른 결의 감정을 지녔다고 느끼고, 때로는 이방인처럼 외롭지만 그 섬세함이 마을에 깊은 울림을 남깁니다. 평범함 속에서도 자신만의 의미를 찾아내는 이야기꾼입니다.",
    "pros": [
      "감수성이 풍부하고 표현력이 뛰어나다",
      "진정성을 중요하게 여겨 깊은 관계를 맺는다",
      "독창적인 시선으로 새로운 아름다움을 발견한다"
    ],
    "cons": [
      "감정에 깊이 빠져 기분 기복이 커질 수 있다",
      "남과 비교하며 '나에게는 무언가 부족하다'고 느끼기 쉽다",
      "평범한 일상을 지루하게 느낀다"
    ],
    "overcome": [
      "감정을 글이나 그림으로 기록해 한 발짝 떨어져서 바라보세요.",
      "내가 이미 가진 것 세 가지를 매일 적어보세요.",
      "기분이 가라앉을 땐 산책 같은 가벼운 루틴으로 몸을 먼저 움직여 보세요."
    ],
    "perfect": 5,
    "perfectDesc": "깊은 내면의 세계를 존중해 주고, 혼자만의 시간도 이해해 줘요.",
    "worst": 3,
    "worstDesc": "성과와 이미지를 앞세우는 모습이 진정성 없이 느껴져 마음이 멀어질 수 있어요."
  },
  "5": {
    "story": "마을 도서관 가장 안쪽 책상에서 사라진 마법의 조각을 연구하는 NPC입니다. 세상을 이해하기 위해 한 발짝 물러서 관찰하고, 아끼는 시간과 에너지를 꼭 필요한 곳에만 씁니다. 말수는 적지만 마을의 비밀을 가장 많이 알고 있는 지식의 수집가입니다.",
    "pros": [
      "분석력과 집중력이 뛰어나다",
      "차분하고 객관적이어서 위기에도 흔들리지 않는다",
      "혼자서도 깊이 몰입해 전문성을 쌓는다"
    ],
    "cons": [
      "감정 표현이 적어 거리감 있어 보일 수 있다",
      "준비가 될 때까지 행동을 미루는 경향이 있다",
      "에너지가 소진되면 사람들과 단절되기 쉽다"
    ],
    "overcome": [
      "아는 것을 작은 대화나 글로 먼저 나눠보세요.",
      "완벽히 준비되지 않아도 '일단 해보기'를 하나 정해 실천해 보세요.",
      "내 감정을 한 단어로라도 소리 내어 말해 보세요."
    ],
    "perfect": 4,
    "perfectDesc": "말하지 않아도 마음의 깊이를 알아봐 주고, 서로의 공간을 존중해요.",
    "worst": 2,
    "worstDesc": "적극적으로 다가오는 감정 표현이 부담스럽게 느껴질 수 있어요."
  },
  "6": {
    "story": "마을 입구의 성문을 매일 점검하는 NPC입니다. 만약의 상황을 미리 떠올리고 대비하는 덕분에 마을은 늘 안전하고, 명확한 지침이 있을 때 누구보다 성실하게 움직입니다. 신뢰하는 사람에게는 끝까지 의리를 지키는 마을의 든든한 수호자입니다.",
    "pros": [
      "책임감과 성실함이 뛰어나다",
      "위험을 미리 살펴 대비하는 신중함이 있다",
      "한번 믿은 사람에게 끝까지 의리를 지킨다"
    ],
    "cons": [
      "불안한 상상으로 결정을 오래 미룰 수 있다",
      "권위나 지침에 지나치게 의존하거나 반발한다",
      "타인의 의도를 의심해 스스로 지칠 때가 있다"
    ],
    "overcome": [
      "걱정을 적어두고 '실제로 일어날 확률'을 따져보세요.",
      "내 판단이 옳았던 경험을 떠올리며 스스로를 믿는 연습을 해보세요.",
      "신뢰할 수 있는 한두 사람과 고민을 나누는 습관을 가져보세요."
    ],
    "perfect": 9,
    "perfectDesc": "차분하고 편안한 분위기로 불안을 가라앉혀 주는 안식처 같은 존재예요.",
    "worst": 7,
    "worstDesc": "계획 없이 움직이는 즉흥성이 당신의 불안을 키울 수 있어요."
  },
  "7": {
    "story": "마을 곳곳에서 새로운 모험과 축제를 찾아다니는 NPC입니다. 한곳에 오래 머무르기는 어렵지만, 가는 곳마다 웃음과 설렘을 남기고 다닙니다. 반짝이는 웃음 뒤에는 지루함과 고통을 피하고 싶은 마음이 조용히 숨어 있습니다.",
    "pros": [
      "긍정적이고 에너지가 넘쳐 분위기를 밝힌다",
      "호기심이 많아 아이디어와 선택지가 풍부하다",
      "위기에서도 가능성을 먼저 보는 낙관성이 있다"
    ],
    "cons": [
      "싫증을 빨리 내서 시작만 하고 마무리가 약할 수 있다",
      "불편한 감정과 문제를 회피하기 쉽다",
      "한 번에 너무 많은 일을 벌여 산만해진다"
    ],
    "overcome": [
      "하나를 끝까지 해보는 '완주 목표'를 작게라도 정해 보세요.",
      "불편한 감정이 올라올 때 도망가지 말고 3분만 머물러 보세요.",
      "새로운 일을 벌이기 전에 지금 하고 있는 일부터 정리해 보세요."
    ],
    "perfect": 5,
    "perfectDesc": "깊이 있는 이야기로 호기심을 채워주고, 들뜬 마음을 차분히 받아줘요.",
    "worst": 6,
    "worstDesc": "자꾸 확인하고 걱정하는 모습이 자유로움을 구속하는 것처럼 느껴져요."
  },
  "8": {
    "story": "마을의 가장 위험한 길목에 가장 먼저 나서는 NPC입니다. 약해 보이는 순간을 허락하지 않고 늘 강해야 한다고 믿으며, 모두가 말하기 어려워하는 진실도 거침없이 꺼냅니다. 거친 겉모습 아래에는 소중한 사람을 반드시 지키겠다는 따뜻한 마음이 있습니다.",
    "pros": [
      "결단력과 추진력이 강하고 위기에 앞장선다",
      "솔직하고 정의로워 신뢰를 준다",
      "약한 사람을 보호하는 든든한 리더십이 있다"
    ],
    "cons": [
      "강한 표현으로 의도치 않게 상처를 줄 수 있다",
      "약함을 드러내지 못해 혼자 짊어지기 쉽다",
      "통제하려는 태도가 갈등을 키울 수 있다"
    ],
    "overcome": [
      "말하기 전에 '지금 이 표현이 꼭 필요한가?'를 한 번 점검해 보세요.",
      "믿을 수 있는 사람에게 힘든 점을 한 가지씩 털어놓아 보세요.",
      "결정을 내리기 전에 다른 사람의 의견을 끝까지 들어보세요."
    ],
    "perfect": 2,
    "perfectDesc": "당신의 강한 면 뒤에 있는 여린 마음까지 따뜻하게 감싸줘요.",
    "worst": 1,
    "worstDesc": "서로 '내가 옳다'는 기준이 강해 정면으로 부딪히기 쉬워요."
  },
  "9": {
    "story": "마을 분수대 옆 벤치에서 모두의 이야기를 들어주는 NPC입니다. 갈등이 생기면 슬며시 분위기를 풀어주고, 어떤 상황에서도 마음의 평온을 지켜냅니다. 때로는 내 의견을 뒤로 미루다 무엇을 원하는지 잊기도 하지만, 곁에 있으면 누구나 편안해지는 마을의 쉼터입니다.",
    "pros": [
      "포용력이 크고 누구와도 편안하게 어울린다",
      "갈등을 중재하고 조화를 이끌어낸다",
      "감정이 안정적이어서 곁에 있으면 평온하다"
    ],
    "cons": [
      "갈등이 싫어 내 의견을 숨기고 미룰 수 있다",
      "결정을 미루거나 현실에 안주하려는 경향이 있다",
      "화가 나도 표현하지 않다가 한꺼번에 쌓일 수 있다"
    ],
    "overcome": [
      "메뉴나 장소 같은 작은 선택부터 내 의견을 먼저 말해 보세요.",
      "'나는 무엇을 원하지?'를 하루 한 번 스스로에게 물어보세요.",
      "불편한 감정이 쌓이기 전에 짧게라도 그때그때 표현해 보세요."
    ],
    "perfect": 6,
    "perfectDesc": "한결같이 믿음직한 태도로 마음의 안정을 주고, 천천히 함께 걸어가 줘요.",
    "worst": 3,
    "worstDesc": "빠른 속도와 성과 압박이 당신의 페이스를 흔들어 놓을 수 있어요."
  }
};

// Preload hero sprites for the quiz stage
['hero_walk'].forEach(n => { const im = new Image(); im.src = `assets/${n}.png`; });

// Radar chart (single combined graph of the 9 type scores)
function renderRadar(container, scores, topType) {
  const W = 400, H = 340, cx = 200, cy = 170, R = 105, N = 9;
  const pt = (i, r) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const poly = (r) => Array.from({ length: N }, (_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  const typeOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  let svg = `<svg viewBox="0 0 ${W} ${H}" class="radar-svg" role="img" aria-label="유형별 점수 레이더 차트">`;
  [2, 4, 6, 8, 10].forEach(lv => {
    svg += `<polygon points="${poly((lv / 10) * R)}" class="radar-grid"/>`;
  });
  typeOrder.forEach((_, i) => {
    const [x, y] = pt(i, R);
    svg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-axis"/>`;
  });
  const dataPts = typeOrder.map((t, i) => pt(i, (scores[t] / 10) * R).map(v => v.toFixed(1)).join(',')).join(' ');
  svg += `<g class="radar-data"><polygon points="${dataPts}" class="radar-area"/>`;
  typeOrder.forEach((t, i) => {
    const [x, y] = pt(i, (scores[t] / 10) * R);
    svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${t === topType ? 5 : 3.5}" class="radar-dot${t === topType ? ' top' : ''}"/>`;
  });
  svg += `</g>`;
  typeOrder.forEach((t, i) => {
    const [lx, ly] = pt(i, R + 24);
    const c = Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / N);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    svg += `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anchor}" class="radar-label${t === topType ? ' top' : ''}">${t}번 ${enneaTypes[t].name}</text>`;
    svg += `<text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchor}" class="radar-score${t === topType ? ' top' : ''}">${scores[t]}점</text>`;
  });
  svg += `</svg>`;
  container.innerHTML = svg;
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

// --- Quiz stage hero: walking + items collected from answers ---
const heroItemsByType = { 1: '🕰️', 2: '💘', 3: '🏆', 4: '🪞', 5: '📜', 6: '🔮', 7: '🎈', 8: '⚔️', 9: '🍀' };
// Item slots around the hero, as % of the hero box (center points)
const heroItemSlots = [[118, 24], [-18, 30], [122, 54], [-22, 58], [98, 0], [2, 4], [116, 84], [-16, 86], [50, -6]];
const HERO_SIDE_MARGIN = 54; // px reserved on each side so floating items never get clipped
let heroVisible = false;
let heroItemCount = 0;
let heroWalkTimer = null;

// Convert quiz progress (0-100) into a left% that keeps the hero AND its items inside the stage
function stageLeftPct(progress) {
  const stage = document.getElementById('quiz-stage');
  if (!stage || !stage.clientWidth) return '35%';
  const half = Math.min(50, ((gameCharacter.offsetWidth / 2 + HERO_SIDE_MARGIN) / stage.clientWidth) * 100);
  return `${half + (100 - 2 * half) * (progress / 100)}%`;
}

function heroWalkTo(leftValue, ms) {
  gameCharacter.style.setProperty('--walk-ms', ms + 'ms');
  gameCharacter.classList.remove('cheer');
  gameCharacter.classList.add('walking');
  void gameCharacter.offsetWidth; // make sure the transition starts from the current spot
  gameCharacter.style.left = leftValue;
  clearTimeout(heroWalkTimer);
  heroWalkTimer = setTimeout(() => gameCharacter.classList.remove('walking'), ms);
}

// Hero enters from the left edge of the stage (after gender selection)
function showHero() {
  heroVisible = true;
  gameCharacter.style.setProperty('--walk-ms', '0ms');
  gameCharacter.style.display = 'block';
  gameCharacter.style.left = '-30%';
  void gameCharacter.offsetWidth;
}

function addHeroItem(typeNum, stepScore) {
  if (!heroVisible || heroItemCount >= heroItemSlots.length) return;
  const wrap = document.getElementById('hero-items');
  const [x, y] = heroItemSlots[heroItemCount];
  heroItemCount++;
  const el = document.createElement('div');
  el.className = 'hero-item' + (stepScore >= 10 ? ' rare' : '');
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.innerHTML = `<span style="animation-delay:${(heroItemCount % 4) * 0.4}s">${heroItemsByType[typeNum]}</span>`;
  wrap.appendChild(el);
  equippedItems.push(heroItemsByType[typeNum]);
}
function startQuiz() {
  screenIntro.classList.remove('active');
  
  setTimeout(() => {
    screenQuiz.classList.add('active');
    
    // Put the hero on the top-half stage, hidden until gender is chosen
    document.getElementById('quiz-stage').appendChild(gameCharacter);
    gameCharacter.style.display = 'none';
    gameCharacter.style.transform = 'translateX(-50%)';
    let heroItems = document.getElementById('hero-items');
    if (!heroItems) {
      heroItems = document.createElement('div');
      heroItems.id = 'hero-items';
      heroItems.className = 'hero-items';
      gameCharacter.appendChild(heroItems);
    }
    heroItems.innerHTML = '';
    heroItemCount = 0;
    heroVisible = false;
    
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
  
  // Move character (hidden during the gender step)
  if (gameCharacter && heroVisible) {
    const entering = gameCharacter.style.left === '-30%';
    heroWalkTo(stageLeftPct(percentage), entering ? 1600 : 900);
  }

  quizCard.style.display = 'none';
  screenQuiz.classList.remove('asking');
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
        screenQuiz.classList.add('asking');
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
        screenQuiz.classList.add('asking');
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
    showHero();
  } else if (qData.type === 'likert') {
    const parts = [];
    likertAnswers.forEach((oIdx, sIdx) => {
      const opt = likertOptions[oIdx];
      userScores[qData.typeNum] += opt.score;
      parts.push(`${qData.letter}${sIdx + 1}:${opt.text}(${opt.score})`);
    });
    userChoices[currentQuestionIndex] = parts.join(', ');
    // Strong agreement (score 8+ out of 10) drops a type item next to the hero
    const stepScore = likertAnswers.reduce((s, oIdx) => s + likertOptions[oIdx].score, 0);
    if (stepScore >= 8) {
      const t = qData.typeNum;
      setTimeout(() => addHeroItem(t, stepScore), 450);
    }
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
    if (gameCharacter && heroVisible) {
      heroWalkTo(stageLeftPct(100), 900);
      setTimeout(() => gameCharacter.classList.add('cheer'), 950);
    }
    
    // Add Celebration overlay temporarily
    quizSystemText.textContent = "[모닥불] \"수고했어! NPC 생성 완료!\"";
    quizCard.style.display = 'none';
    screenQuiz.classList.remove('asking');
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

  // Narrative, strengths/weaknesses, tips, compatibility
  const dt = enneaDetail[dominantType];
  resultDescription.textContent = dt.story;
  const fillList = (id, items) => {
    const ul = document.getElementById(id);
    ul.innerHTML = '';
    items.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  };
  fillList('result-pros', dt.pros);
  fillList('result-cons', dt.cons);
  fillList('result-overcome', dt.overcome);
  resultCompatPerfect.textContent = `${dt.perfect}번 ${enneaTypes[dt.perfect].name}`;
  document.getElementById('result-compat-perfect-desc').textContent = dt.perfectDesc;
  resultCompatWorst.textContent = `${dt.worst}번 ${enneaTypes[dt.worst].name}`;
  document.getElementById('result-compat-worst-desc').textContent = dt.worstDesc;

  // Combined radar chart of all 9 scores
  renderRadar(document.getElementById('result-radar'), userScores, dominantType);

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

    const scoreSummary = '[점수] ' + [1,2,3,4,5,6,7,8,9].map(n => `${n}번:${userScores[n]}`).join(', ');
    const answersStr = userChoices.filter(c => c).join('\n') + '\n' + scoreSummary;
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
    // Results table in the new Supabase project
    const tableName = 'NPC_tester';
    const SUPABASE_URL = 'https://dbgwxhcseumuclpkbhdg.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_PdnUuN1J7xDkzuh_WAscMg_hwfPpAgS';
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${tableName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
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
