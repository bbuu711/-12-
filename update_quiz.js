const fs = require('fs');
let code = fs.readFileSync('script.js', 'utf8');

// 1. Replace quizData
const startDataMarker = '// --- Quiz Data ---';
const endDataMarker = '// --- Archetype Mapping ---';

const newQuizDataStr = `// --- Quiz Data ---
const quizData = [
  {
    type: 'single',
    systemMessage: "[모닥불] \\"당신이 게임 속 NPC가 된다면 어떤 캐릭터일까요?\\\\n첫 번째 질문부터 차근차근 시작해보자.\\"",
    title: "STEP 1. NPC 성격 설정",
    question: "Q. NPC마다 성격에 따라 대사와 행동이 달라집니다.\\\\n가장 나와 가까운 것을 선택해주세요.",
    options: [
      { text: "처음 보는 사람에게도 먼저 말을 건다.", scores: { social: 3, emotional: 1 } },
      { text: "친해질 때까지 상대를 지켜보는 편이다.", scores: { rational: 3, orderly: 1 } },
      { text: "새로운 일이 생기면 일단 도전해본다.", scores: { emotional: 3, social: 1 } },
      { text: "계획보다 즉흥적으로 움직인다.", scores: { emotional: 2, rational: 2 } }
    ]
  },
  {
    type: 'single',
    systemMessage: "[모닥불] \\"음, 그렇구나.\\\\n그럼 평소엔 주로 어디서 시간을 보내?\\"",
    title: "STEP 2. NPC의 일상 (1/2)",
    question: "가장 많은 시간을 보내는 곳",
    options: [
      { text: "학교", scores: { social: 2, orderly: 2 } },
      { text: "회사", scores: { rational: 3, orderly: 1 } },
      { text: "집", scores: { emotional: 3, orderly: 1 } },
      { text: "기타", scores: { social: 1, emotional: 1 } }
    ]
  },
  {
    type: 'single',
    systemMessage: "[모닥불] \\"바쁜 일상이네.\\\\n그럼 쉴 때는 주로 뭐 해?\\"",
    title: "STEP 2. NPC의 일상 (2/2)",
    question: "쉬는 날에는 주로 어떻게 시간을 보내나요?",
    options: [
      { text: "친구를 만난다.", scores: { social: 4 } },
      { text: "집에서 쉰다(넷플릭스 등).", scores: { emotional: 3, orderly: 1 } },
      { text: "새로운 곳을 간다.", scores: { emotional: 2, social: 2 } },
      { text: "취미를 즐긴다.", scores: { rational: 2, orderly: 2 } }
    ]
  },
  {
    type: 'single',
    systemMessage: "[모닥불] \\"이제 너라는 NPC의 '메인 퀘스트'를 알아볼 차례야.\\"",
    title: "STEP 3. 메인 키워드",
    question: "현재 당신 NPC에게 해당하는\\\\n메인 키워드는 무엇인가요?",
    options: [
      { text: "진로/취업", scores: { rational: 3, orderly: 2 }, item: "⚙️" },
      { text: "인간관계", scores: { social: 4, emotional: 1 }, item: "💌" },
      { text: "연애", scores: { emotional: 4, social: 1 }, item: "🎨" },
      { text: "경제", scores: { rational: 4, orderly: 1 }, item: "🏆" },
      { text: "기타", scores: { emotional: 1, rational: 1 }, item: "🛌" }
    ]
  },
  {
    type: 'multiple',
    systemMessage: "[모닥불] \\"아하, 그렇구나.\\\\n그럼 이제 네가 숨기고 있는 히든 설정을 엿볼까? (여러 개 골라도 돼)\\"",
    title: "STEP 4. 💬 NPC 회복 시 공개되는 설정",
    question: "플레이어의 틈을 고쳐주면 공개되는 당신 NPC의 히든 설정입니다.\\\\n가장 어울리는 설정을 선택해주세요. (중복 선택 가능)",
    options: [
      { text: "🌿 마음을 다스리는 나만의 방법이 있다.", scores: { orderly: 3, rational: 1 } },
      { text: "🎨 남들과 다른 취향이나 스타일이 있다.", scores: { emotional: 3, social: 1 } },
      { text: "🧭 소중하게 지키는 가치가 있다.", scores: { rational: 2, orderly: 2 } },
      { text: "🔒 아직 누구에게도 말하지 못한 비밀이 있다.", scores: { emotional: 4 } }
    ]
  },
  {
    type: 'single',
    systemMessage: "[모닥불] \\"마지막이야.\\\\n아무도 모르는 네 마음속 '틈'을 들여다볼게.\\"",
    title: "STEP 5. 마음속 ‘틈’",
    question: "모든 NPC에게는 플레이어가 쉽게 볼 수 없는 **‘틈’**이 존재합니다.\\\\n가장 공감되는 문장을 선택해주세요.",
    options: [
      { text: "항상 괜찮은 척하지만 혼자 생각이 많다.", scores: { emotional: 3, rational: 2 } },
      { text: "쉬고 싶지만 계속 달려야 할 것 같다.", scores: { orderly: 4, rational: 1 } },
      { text: "남들의 기대에 맞추려고 노력하는 편이다.", scores: { social: 4, orderly: 1 } },
      { text: "진짜 내 모습을 아직 잘 모르겠다.", scores: { emotional: 4, social: 1 } },
      { text: "사람들과 함께 있어도 가끔 외롭다.", scores: { social: 3, emotional: 2 } }
    ]
  }
];

`;

const startDataIdx = code.indexOf(startDataMarker);
const endDataIdx = code.indexOf(endDataMarker);
code = code.substring(0, startDataIdx) + newQuizDataStr + code.substring(endDataIdx);

// 2. Replace loadQuestion logic
const startLogicMarker = '// Load Question step';
const endLogicMarker = '// --- Results Calculation & Rendering ---';

const newLogicStr = `// Load Question step
let currentStepState = 'typing'; // typing -> waiting_click -> question
let selectedOptions = []; // Array to store multiple selections

function loadQuestion(index) {
  currentQuestionIndex = index;
  selectedOptions = [];
  btnNext.disabled = true;
  btnNext.className = 'btn btn-disabled';
  
  const qData = quizData[index];
  
  // Update progress bar
  const percentage = (index / quizData.length) * 100;
  progressBar.style.width = \`\${percentage}%\`;
  progressText.textContent = \`\${index + 1} / \${quizData.length}\`;
  document.documentElement.style.setProperty('--progress-ratio', index / (quizData.length - 1));
  
  // Move character
  if (gameCharacter) {
    gameCharacter.classList.add('walking');
    gameCharacter.style.left = \`\${percentage}%\`;
    setTimeout(() => {
      gameCharacter.classList.remove('walking');
    }, 500);
  }

  quizCard.style.display = 'none';
  dialogNextIndicator.style.display = 'none';
  currentStepState = 'typing';
  
  typeText(quizSystemText, qData.systemMessage, () => {
    currentStepState = 'waiting_click';
    dialogNextIndicator.style.display = 'block';
  });
}

quizSystemBox.addEventListener('click', () => {
  const qData = quizData[currentQuestionIndex];
  
  if (currentStepState === 'typing') {
    skipTyping(quizSystemText, qData.systemMessage, () => {
      currentStepState = 'waiting_click';
      dialogNextIndicator.style.display = 'block';
    });
  } else if (currentStepState === 'waiting_click') {
    sound.playClick();
    currentStepState = 'question';
    dialogNextIndicator.style.display = 'none';
    
    // Convert bold to span if any
    let formattedQ = qData.question.replace(/\\*\\*(.*?)\\*\\*/g, '<span style="color:#ff6b6b;font-weight:bold;">$1</span>');
    
    questionTitle.innerHTML = \`<span style="color:#aaa; font-size:14px;">\${qData.title}</span><br><br>\${formattedQ}\`;
    optionsList.innerHTML = '';
    
    qData.options.forEach((opt, idx) => {
      const optionEl = document.createElement('div');
      optionEl.className = 'option-item';
      
      if (qData.type === 'multiple') {
        optionEl.innerHTML = \`
          <div class="option-checkbox"></div>
          <div class="option-text">\${opt.text}</div>
        \`;
      } else {
        optionEl.innerHTML = \`
          <div class="option-radio"><div class="option-radio-dot"></div></div>
          <div class="option-text">\${opt.text}</div>
        \`;
      }
      
      optionEl.addEventListener('click', () => selectOption(idx, qData.type));
      optionsList.appendChild(optionEl);
    });
    
    quizCard.style.display = 'block';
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
  
  // Add scores
  selectedOptions.forEach(optIdx => {
    const selectedOption = qData.options[optIdx];
    if (selectedOption.item) {
       equippedItems.push(selectedOption.item);
       renderEquippedItems();
    }
    for (const [key, value] of Object.entries(selectedOption.scores)) {
      userScores[key] += value;
    }
  });
  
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
    quizSystemText.textContent = "[모닥불] \\"수고했어! NPC 생성 완료!\\"";
    quizSystemBox.style.display = 'block';
    
    setTimeout(() => {
        showResults();
    }, 1500);
  }
});

`;

const startLogicIdx = code.indexOf(startLogicMarker);
const endLogicIdx = code.indexOf(endLogicMarker);
code = code.substring(0, startLogicIdx) + newLogicStr + code.substring(endLogicIdx);

fs.writeFileSync('script.js', code, 'utf8');
console.log('Successfully updated script.js');
