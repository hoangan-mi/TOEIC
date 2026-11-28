/**
 * TOEIC Mastery - Lightweight, Fast & Focused Quiz Engine
 */

(function() {
  'use strict';

  // State
  let currentSkill = 'reading'; // 'reading' | 'listening'
  let readingUnits = [];
  let listeningSections = [];
  let currentUnit = null;
  let currentQIndex = 0;
  let userAnswers = {}; // { qId: 'A' | 'B' | 'C' | 'D' }
  let userFlags = new Set(); // Set of qIds
  let isSubmitted = false;
  let currentMode = 'practice'; // 'practice' | 'exam'
  let currentFilter = 'all'; // 'all' | 'unanswered' | 'flagged' | 'wrong'

  // Timer
  let timerInterval = null;
  let elapsedSeconds = 0;

  // DOM Elements - Header
  const btnSkillReading = document.getElementById('btnSkillReading');
  const btnSkillListening = document.getElementById('btnSkillListening');
  const unitSelect = document.getElementById('unitSelect');
  const btnPracticeMode = document.getElementById('btnPracticeMode');
  const btnExamMode = document.getElementById('btnExamMode');
  const timerDisplay = document.getElementById('timerDisplay');
  const btnThemeToggle = document.getElementById('btnThemeToggle');
  const themeIcon = document.getElementById('themeIcon');

  // Progress
  const progressText = document.getElementById('progressText');
  const currentPartBadge = document.getElementById('currentPartBadge');
  const progressBar = document.getElementById('progressBar');
  const scoreBadge = document.getElementById('scoreBadge');

  // Question Card Meta
  const qPartPill = document.getElementById('qPartPill');
  const qNumberBadge = document.getElementById('qNumberBadge');
  const qUnitTag = document.getElementById('qUnitTag');
  const btnPronounce = document.getElementById('btnPronounce');
  const btnBookmark = document.getElementById('btnBookmark');
  const flagIcon = document.getElementById('flagIcon');

  // Listening specific elements
  const listeningPhotoBox = document.getElementById('listeningPhotoBox');
  const listeningPhotoImg = document.getElementById('listeningPhotoImg');
  const listeningPlayerCard = document.getElementById('listeningPlayerCard');
  const btnAudioPlay = document.getElementById('btnAudioPlay');
  const audioPlayIcon = document.getElementById('audioPlayIcon');
  const audioPlayText = document.getElementById('audioPlayText');
  const btnAudioReplay = document.getElementById('btnAudioReplay');
  const audioCurrentTime = document.getElementById('audioCurrentTime');
  const audioDuration = document.getElementById('audioDuration');
  const audioScrubberTrack = document.getElementById('audioScrubberTrack');
  const audioScrubberFill = document.getElementById('audioScrubberFill');
  const audioSpeedSelect = document.getElementById('audioSpeedSelect');
  const nativeAudioPlayer = document.getElementById('nativeAudioPlayer');

  // Question & Options
  const qSentenceBox = document.getElementById('qSentenceBox');
  const qSentence = document.getElementById('qSentence');
  const optionBtns = document.querySelectorAll('.option-btn');
  const optA_text = document.getElementById('optA_text');
  const optB_text = document.getElementById('optB_text');
  const optC_text = document.getElementById('optC_text');
  const optD_text = document.getElementById('optD_text');
  const btnOptD = document.querySelector('.option-btn[data-opt="D"]');

  // Explanation
  const explanationBox = document.getElementById('explanationBox');
  const expCorrectTag = document.getElementById('expCorrectTag');
  const expTranscriptWrap = document.getElementById('expTranscriptWrap');
  const expTranscriptText = document.getElementById('expTranscriptText');
  const expContent = document.getElementById('expContent');
  const btnToggleExplanation = document.getElementById('btnToggleExplanation');
  const toggleExpText = document.getElementById('toggleExpText');

  // Actions
  const btnPrevQ = document.getElementById('btnPrevQ');
  const btnNextQ = document.getElementById('btnNextQ');
  const btnSubmitTest = document.getElementById('btnSubmitTest');

  // Palette
  const paletteUnitName = document.getElementById('paletteUnitName');
  const paletteGrid = document.getElementById('paletteGrid');
  const filterPills = document.querySelectorAll('.filter-pill');
  const filterWrongBtn = document.getElementById('filterWrongBtn');

  // Modals
  const scoreModal = document.getElementById('scoreModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalUnitTitle = document.getElementById('modalUnitTitle');
  const modalScorePct = document.getElementById('modalScorePct');
  const modalScoreFraction = document.getElementById('modalScoreFraction');
  const statCorrect = document.getElementById('statCorrect');
  const statWrong = document.getElementById('statWrong');
  const statSkipped = document.getElementById('statSkipped');
  const statTime = document.getElementById('statTime');
  const scoreEmoji = document.getElementById('scoreEmoji');

  const btnReviewWrong = document.getElementById('btnReviewWrong');
  const btnReviewAll = document.getElementById('btnReviewAll');
  const btnRetakeUnit = document.getElementById('btnRetakeUnit');

  // =========================================================
  // INITIALIZATION
  // =========================================================
  async function init() {
    initTheme();
    setupEventListeners();
    await loadInitialData();
    startTimer();
  }

  async function loadInitialData() {
    try {
      const [resUnits, resListening] = await Promise.all([
        fetch('/api/units').then(r => r.json()),
        fetch('/api/listening').then(r => r.json())
      ]);
      readingUnits = resUnits;
      listeningSections = resListening;

      switchSkill('reading');
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }

  // Switch between Reading and Listening Skill
  function switchSkill(skill) {
    currentSkill = skill;
    stopAudio();

    if (skill === 'reading') {
      btnSkillReading.classList.add('active');
      btnSkillListening.classList.remove('active');
      btnPronounce.style.display = 'inline-flex';

      // Populate Unit Selector
      unitSelect.innerHTML = '';
      readingUnits.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.unit_id;
        opt.textContent = `${u.title} (${u.total_questions} câu)`;
        unitSelect.appendChild(opt);
      });

      const initialUnitId = readingUnits[0]?.unit_id || 1;
      loadReadingUnit(initialUnitId);
    } else {
      btnSkillListening.classList.add('active');
      btnSkillReading.classList.remove('active');
      btnPronounce.style.display = 'none';

      // Populate Unit Selector with Listening tests/parts
      unitSelect.innerHTML = '';
      listeningSections.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.test_id;
        opt.textContent = `${s.title} (${s.total_questions} câu)`;
        unitSelect.appendChild(opt);
      });

      const initialTestId = listeningSections[0]?.test_id || 't1_all';
      loadListeningSection(initialTestId);
    }
  }

  // Load Reading Unit
  async function loadReadingUnit(unitId) {
    try {
      const res = await fetch(`/api/unit/${unitId}`);
      currentUnit = await res.json();
      resetStateForNewUnit(`reading_${unitId}`);
      unitSelect.value = unitId;
      paletteUnitName.textContent = currentUnit.title.split(':')[0];

      renderPalette();
      renderQuestion();
      updateProgress();
    } catch (err) {
      console.error('Failed to load reading unit:', err);
    }
  }

  // Load Listening Section
  async function loadListeningSection(testId) {
    try {
      const res = await fetch(`/api/listening/test/${testId}`);
      currentUnit = await res.json();
      currentUnit.isListening = true;
      resetStateForNewUnit(`listening_${testId}`);
      unitSelect.value = testId;
      paletteUnitName.textContent = currentUnit.title.split('-')[0].trim();

      renderPalette();
      renderQuestion();
      updateProgress();
    } catch (err) {
      console.error('Failed to load listening section:', err);
    }
  }

  function resetStateForNewUnit(storageKey) {
    currentQIndex = 0;
    isSubmitted = false;
    userAnswers = {};
    userFlags.clear();
    currentFilter = 'all';
    loadLocalProgress(storageKey);
    filterWrongBtn.style.display = isSubmitted || currentMode === 'practice' ? 'inline-block' : 'none';
  }

  // Render Current Question
  function renderQuestion() {
    if (!currentUnit || !currentUnit.questions.length) return;
    const q = currentUnit.questions[currentQIndex];

    stopAudio();

    // Determine part info
    const partNum = q.part_num || (currentSkill === 'reading' ? (currentUnit.unit_id === 5 ? 6 : 5) : 1);
    const partName = q.part_name || `PART ${partNum}`;

    // Meta tags
    qPartPill.textContent = `PART ${partNum}`;
    currentPartBadge.textContent = partName.toUpperCase();
    qNumberBadge.textContent = `Câu ${currentQIndex + 1} / ${currentUnit.questions.length}`;
    qUnitTag.textContent = currentUnit.title.split('(')[0].trim();

    // Option D visibility (Part 2 has only A, B, C; others have A, B, C, D)
    if (!q.options || !q.options.D) {
      btnOptD.style.display = 'none';
    } else {
      btnOptD.style.display = 'flex';
    }

    if (currentSkill === 'reading') {
      listeningPhotoBox.style.display = 'none';
      listeningPlayerCard.style.display = 'none';
      qSentenceBox.style.display = 'block';

      // Question Sentence with blank highlight
      const formattedSentence = q.question.replace(/_{3,}/g, '<span class="blank">_______</span>');
      qSentence.innerHTML = formattedSentence;

      optA_text.textContent = q.options.A || '';
      optB_text.textContent = q.options.B || '';
      optC_text.textContent = q.options.C || '';
      optD_text.textContent = q.options.D || '';
      expTranscriptWrap.style.display = 'none';
    } else {
      // LISTENING
      if (q.image) {
        listeningPhotoBox.style.display = 'flex';
        listeningPhotoImg.src = q.image;
      } else {
        listeningPhotoBox.style.display = 'none';
      }

      if (q.audio) {
        listeningPlayerCard.style.display = 'flex';
        nativeAudioPlayer.src = q.audio;
        nativeAudioPlayer.playbackRate = parseFloat(audioSpeedSelect.value) || 1.0;
        resetAudioUI();
      } else {
        listeningPlayerCard.style.display = 'none';
      }

      qSentenceBox.style.display = 'block';
      qSentence.innerHTML = q.question;

      optA_text.textContent = q.options.A || '';
      optB_text.textContent = q.options.B || '';
      optC_text.textContent = q.options.C || '';
      if (q.options.D) optD_text.textContent = q.options.D;

      if (q.transcript) {
        expTranscriptWrap.style.display = 'block';
        expTranscriptText.textContent = q.transcript;
      } else {
        expTranscriptWrap.style.display = 'none';
      }
    }

    // Flag status
    if (userFlags.has(q.id)) {
      btnBookmark.classList.add('flagged');
      flagIcon.textContent = '★';
    } else {
      btnBookmark.classList.remove('flagged');
      flagIcon.textContent = '⭐';
    }

    // Option Button States
    const userAns = userAnswers[q.id];
    optionBtns.forEach(btn => {
      const optKey = btn.getAttribute('data-opt');
      btn.className = 'option-btn';
      const iconSpan = btn.querySelector('.opt-status-icon');
      iconSpan.textContent = '';

      if (userAns === optKey) {
        btn.classList.add('selected');
      }

      if ((currentMode === 'practice' && userAns) || isSubmitted) {
        if (optKey === q.correct) {
          btn.classList.add('correct');
          iconSpan.textContent = '✓';
        } else if (userAns === optKey) {
          btn.classList.add('wrong');
          iconSpan.textContent = '✕';
        }
      }
    });

    // Explanation Box Handling
    const showExp = (currentMode === 'practice' && userAns) || isSubmitted;
    if (showExp) {
      explanationBox.classList.add('visible');
      expCorrectTag.textContent = `Đáp án đúng: ${q.correct}`;
      expContent.innerHTML = q.explanation || 'Không có giải thích chi tiết.';
      btnToggleExplanation.style.display = 'inline-flex';
      toggleExpText.textContent = 'Ẩn giải thích';
    } else {
      explanationBox.classList.remove('visible');
      btnToggleExplanation.style.display = 'none';
    }

    // Navigation buttons state
    btnPrevQ.disabled = currentQIndex === 0;
    btnNextQ.textContent = currentQIndex === currentUnit.questions.length - 1 ? 'Xem lại bài 🏁' : 'Câu tiếp ➡️';

    updatePaletteActiveState();
  }

  // Handle Option Click
  function handleSelectOption(selectedOpt) {
    if (!currentUnit) return;
    const q = currentUnit.questions[currentQIndex];

    userAnswers[q.id] = selectedOpt;
    saveLocalProgress();

    renderQuestion();
    renderPalette();
    updateProgress();
  }

  // Update Progress Bar
  function updateProgress() {
    if (!currentUnit) return;
    const total = currentUnit.questions.length;
    const answeredCount = Object.keys(userAnswers).length;
    const pct = Math.round((answeredCount / total) * 100);

    progressText.textContent = `Đã làm: ${answeredCount}/${total} câu (${pct}%)`;
    progressBar.style.width = `${pct}%`;

    if (isSubmitted || currentMode === 'practice') {
      let correctCount = 0;
      currentUnit.questions.forEach(q => {
        if (userAnswers[q.id] === q.correct) correctCount++;
      });
      scoreBadge.classList.remove('hidden');
      scoreBadge.textContent = `Đúng: ${correctCount}/${total} (${Math.round((correctCount/total)*100)}%)`;
    } else {
      scoreBadge.classList.add('hidden');
    }
  }

  // Render Palette Grid
  function renderPalette() {
    if (!currentUnit) return;
    paletteGrid.innerHTML = '';

    currentUnit.questions.forEach((q, idx) => {
      const userAns = userAnswers[q.id];
      const isFlagged = userFlags.has(q.id);
      const isCorrect = userAns === q.correct;

      if (currentFilter === 'unanswered' && userAns) return;
      if (currentFilter === 'flagged' && !isFlagged) return;
      if (currentFilter === 'wrong' && (!userAns || isCorrect)) return;

      const btn = document.createElement('button');
      btn.className = 'q-pallet-btn';
      btn.textContent = idx + 1;
      btn.title = `Câu ${idx + 1}`;

      if (idx === currentQIndex) btn.classList.add('current');
      if (isFlagged) btn.classList.add('flagged');

      if ((currentMode === 'practice' && userAns) || isSubmitted) {
        if (userAns) {
          btn.classList.add(isCorrect ? 'correct' : 'wrong');
        }
      } else if (userAns) {
        btn.classList.add('answered');
      }

      btn.addEventListener('click', () => {
        currentQIndex = idx;
        renderQuestion();
      });

      paletteGrid.appendChild(btn);
    });
  }

  function updatePaletteActiveState() {
    const btns = paletteGrid.querySelectorAll('.q-pallet-btn');
    btns.forEach(btn => {
      const num = parseInt(btn.textContent);
      if (num === currentQIndex + 1) {
        btn.classList.add('current');
      } else {
        btn.classList.remove('current');
      }
    });
  }

  // =========================================================
  // AUDIO PLAYER ENGINE
  // =========================================================
  function toggleAudio() {
    if (!nativeAudioPlayer.src) return;
    if (nativeAudioPlayer.paused) {
      nativeAudioPlayer.play();
      audioPlayIcon.textContent = '⏸️';
      audioPlayText.textContent = 'Tạm dừng';
      btnAudioPlay.classList.add('playing');
    } else {
      nativeAudioPlayer.pause();
      audioPlayIcon.textContent = '▶️';
      audioPlayText.textContent = 'Phát Audio';
      btnAudioPlay.classList.remove('playing');
    }
  }

  function stopAudio() {
    if (nativeAudioPlayer) {
      nativeAudioPlayer.pause();
      audioPlayIcon.textContent = '▶️';
      audioPlayText.textContent = 'Phát Audio';
      btnAudioPlay.classList.remove('playing');
    }
  }

  function replayAudio() {
    if (!nativeAudioPlayer.src) return;
    nativeAudioPlayer.currentTime = 0;
    nativeAudioPlayer.play();
    audioPlayIcon.textContent = '⏸️';
    audioPlayText.textContent = 'Tạm dừng';
    btnAudioPlay.classList.add('playing');
  }

  function resetAudioUI() {
    audioCurrentTime.textContent = '00:00';
    audioDuration.textContent = '00:00';
    audioScrubberFill.style.width = '0%';
    audioPlayIcon.textContent = '▶️';
    audioPlayText.textContent = 'Phát Audio';
    btnAudioPlay.classList.remove('playing');
  }

  nativeAudioPlayer.addEventListener('timeupdate', () => {
    if (nativeAudioPlayer.duration) {
      const cur = nativeAudioPlayer.currentTime;
      const dur = nativeAudioPlayer.duration;
      audioCurrentTime.textContent = formatTime(Math.floor(cur));
      audioDuration.textContent = formatTime(Math.floor(dur));
      const pct = (cur / dur) * 100;
      audioScrubberFill.style.width = `${pct}%`;
    }
  });

  nativeAudioPlayer.addEventListener('ended', () => {
    audioPlayIcon.textContent = '▶️';
    audioPlayText.textContent = 'Phát Audio';
    btnAudioPlay.classList.remove('playing');
  });

  audioScrubberTrack.addEventListener('click', (e) => {
    if (!nativeAudioPlayer.duration) return;
    const rect = audioScrubberTrack.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    nativeAudioPlayer.currentTime = pct * nativeAudioPlayer.duration;
  });

  audioSpeedSelect.addEventListener('change', (e) => {
    nativeAudioPlayer.playbackRate = parseFloat(e.target.value) || 1.0;
  });

  // =========================================================
  // TIMER
  // =========================================================
  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      elapsedSeconds++;
      const mins = Math.floor(elapsedSeconds / 60);
      const secs = elapsedSeconds % 60;
      timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }, 1000);
  }

  function formatTime(totalSecs) {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // =========================================================
  // SUBMIT TEST
  // =========================================================
  function submitTest() {
    if (!currentUnit) return;
    const total = currentUnit.questions.length;
    const answeredCount = Object.keys(userAnswers).length;

    if (answeredCount < total) {
      const confirmSubmit = confirm(`Bạn mới làm được ${answeredCount}/${total} câu. Bạn có chắc chắn muốn nộp bài không?`);
      if (!confirmSubmit) return;
    }

    isSubmitted = true;
    saveLocalProgress();

    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    currentUnit.questions.forEach(q => {
      const ans = userAnswers[q.id];
      if (!ans) skipped++;
      else if (ans === q.correct) correct++;
      else wrong++;
    });

    const pct = Math.round((correct / total) * 100);

    modalScorePct.textContent = `${pct}%`;
    modalScoreFraction.textContent = `${correct} / ${total} câu đúng`;
    statCorrect.textContent = correct;
    statWrong.textContent = wrong;
    statSkipped.textContent = skipped;
    statTime.textContent = formatTime(elapsedSeconds);
    modalUnitTitle.textContent = currentUnit.title;

    if (pct >= 85) {
      scoreEmoji.textContent = '🏆';
      modalTitle.textContent = 'Xuất Sắc! Điểm Tuyệt Vời!';
    } else if (pct >= 60) {
      scoreEmoji.textContent = '👍';
      modalTitle.textContent = 'Khá Tốt! Cần Luyện Thêm!';
    } else {
      scoreEmoji.textContent = '💪';
      modalTitle.textContent = 'Cố Lên! Hãy Ôn Lại Câu Sai!';
    }

    scoreModal.classList.add('active');
    filterWrongBtn.style.display = 'inline-block';

    renderQuestion();
    renderPalette();
    updateProgress();
  }

  // =========================================================
  // LOCAL STORAGE & PERSISTENCE
  // =========================================================
  function getStorageKey() {
    return `toeic_${currentSkill}_${currentUnit?.unit_id || currentUnit?.test_id || 'default'}`;
  }

  function saveLocalProgress() {
    if (!currentUnit) return;
    const data = {
      answers: userAnswers,
      flags: Array.from(userFlags),
      isSubmitted: isSubmitted,
      mode: currentMode
    };
    localStorage.setItem(getStorageKey(), JSON.stringify(data));
  }

  function loadLocalProgress(key) {
    const raw = localStorage.getItem(`toeic_${key}`) || localStorage.getItem(`toeic_${currentSkill}_${key}`);
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      userAnswers = data.answers || {};
      userFlags = new Set(data.flags || []);
      isSubmitted = !!data.isSubmitted;
      if (data.mode) setMode(data.mode);
    } catch (e) {
      console.warn('Failed to parse local progress:', e);
    }
  }

  function resetCurrentUnit() {
    if (!confirm('Bạn có chắc muốn làm lại từ đầu phần này?')) return;
    userAnswers = {};
    userFlags.clear();
    isSubmitted = false;
    currentQIndex = 0;
    elapsedSeconds = 0;
    saveLocalProgress();
    scoreModal.classList.remove('active');
    renderQuestion();
    renderPalette();
    updateProgress();
  }

  function setMode(mode) {
    currentMode = mode;
    if (mode === 'practice') {
      btnPracticeMode.classList.add('active');
      btnExamMode.classList.remove('active');
      filterWrongBtn.style.display = 'inline-block';
    } else {
      btnExamMode.classList.add('active');
      btnPracticeMode.classList.remove('active');
      filterWrongBtn.style.display = isSubmitted ? 'inline-block' : 'none';
    }
    renderQuestion();
    renderPalette();
    updateProgress();
  }

  // =========================================================
  // THEME
  // =========================================================
  function initTheme() {
    const savedTheme = localStorage.getItem('toeic_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('toeic_theme', newTheme);
    themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
  }

  // =========================================================
  // EVENT LISTENERS
  // =========================================================
  function setupEventListeners() {
    // Skill tab switchers
    btnSkillReading.addEventListener('click', () => switchSkill('reading'));
    btnSkillListening.addEventListener('click', () => switchSkill('listening'));

    // Unit selector change
    unitSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (currentSkill === 'reading') {
        loadReadingUnit(parseInt(val));
      } else {
        loadListeningSection(val);
      }
    });

    // Audio Player controls
    btnAudioPlay.addEventListener('click', toggleAudio);
    btnAudioReplay.addEventListener('click', replayAudio);

    // Mode change
    btnPracticeMode.addEventListener('click', () => setMode('practice'));
    btnExamMode.addEventListener('click', () => setMode('exam'));

    // Theme toggle
    btnThemeToggle.addEventListener('click', toggleTheme);

    // Option buttons
    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const opt = btn.getAttribute('data-opt');
        handleSelectOption(opt);
      });
    });

    // Question navigation
    btnPrevQ.addEventListener('click', () => {
      if (currentQIndex > 0) {
        currentQIndex--;
        renderQuestion();
      }
    });

    btnNextQ.addEventListener('click', () => {
      if (!currentUnit) return;
      if (currentQIndex < currentUnit.questions.length - 1) {
        currentQIndex++;
        renderQuestion();
      } else {
        paletteGrid.scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Bookmark / Flag
    btnBookmark.addEventListener('click', () => {
      if (!currentUnit) return;
      const q = currentUnit.questions[currentQIndex];
      if (userFlags.has(q.id)) {
        userFlags.delete(q.id);
      } else {
        userFlags.add(q.id);
      }
      saveLocalProgress();
      renderQuestion();
      renderPalette();
    });

    // Pronounce (Reading only)
    btnPronounce.addEventListener('click', () => {
      if (!('speechSynthesis' in window) || !currentUnit) return;
      const q = currentUnit.questions[currentQIndex];
      const textToSpeak = q.question.replace(/_{3,}/g, 'blank');
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    });

    // Toggle Explanation Box
    btnToggleExplanation.addEventListener('click', () => {
      const isVisible = explanationBox.classList.toggle('visible');
      toggleExpText.textContent = isVisible ? 'Ẩn giải thích' : 'Hiện giải thích';
    });

    // Submit test
    btnSubmitTest.addEventListener('click', submitTest);

    // Palette filters
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        currentFilter = pill.getAttribute('data-filter');
        renderPalette();
      });
    });

    // Modal buttons
    btnReviewAll.addEventListener('click', () => {
      scoreModal.classList.remove('active');
      currentQIndex = 0;
      renderQuestion();
    });

    btnReviewWrong.addEventListener('click', () => {
      scoreModal.classList.remove('active');
      filterPills.forEach(p => p.classList.remove('active'));
      filterWrongBtn.classList.add('active');
      currentFilter = 'wrong';
      renderPalette();
      const firstWrongIdx = currentUnit.questions.findIndex(q => userAnswers[q.id] && userAnswers[q.id] !== q.correct);
      if (firstWrongIdx !== -1) {
        currentQIndex = firstWrongIdx;
        renderQuestion();
      }
    });

    btnRetakeUnit.addEventListener('click', resetCurrentUnit);

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (scoreModal.classList.contains('active')) return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        handleSelectOption(key);
      } else if (['1', '2', '3', '4'].includes(key)) {
        const mapping = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        handleSelectOption(mapping[key]);
      } else if (e.key === 'ArrowRight') {
        if (currentUnit && currentQIndex < currentUnit.questions.length - 1) {
          currentQIndex++;
          renderQuestion();
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentQIndex > 0) {
          currentQIndex--;
          renderQuestion();
        }
      } else if (key === 'F') {
        btnBookmark.click();
      } else if (e.code === 'Space' && currentSkill === 'listening' && currentUnit?.questions[currentQIndex]?.audio) {
        e.preventDefault();
        toggleAudio();
      }
    });
  }

  window.addEventListener('DOMContentLoaded', init);
})();
