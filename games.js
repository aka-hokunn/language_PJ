/* ==========================================
   🌈 FunWords - Game Engines
   All game logic and mechanics
   ========================================== */

// ===== Game State =====
let currentGame = null;
let gameState = {
    score: 0,
    lives: 3,
    currentQuestion: 0,
    totalQuestions: 10,
    timer: 60,
    timerInterval: null,
    correctAnswers: 0,
    startTime: null,
    category: 'animals',
    words: [],
    isEnded: false
};

// ===== Safe Escaping Helpers =====
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeJsStr(str) {
    return String(str ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, ' ');
}

// ===== Utility Functions =====
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function getWordsForCategorySpec(catSpec) {
    const spec = String(catSpec || gameState.category || 'animals').trim();
    if (!spec || spec === 'all') {
        const all = [];
        Object.values(VOCABULARY).forEach(w => all.push(...w));
        return all;
    }

    const codes = spec.split(',').map(s => s.trim()).filter(Boolean);
    const collected = [];
    const seen = new Set();

    codes.forEach(code => {
        const list = VOCABULARY[code];
        if (Array.isArray(list)) {
            list.forEach(w => {
                const k = String(w.en || '').toLowerCase();
                if (k && !seen.has(k)) {
                    seen.add(k);
                    collected.push(w);
                }
            });
        }
    });

    // Nếu chủ đề tùy chỉnh mới tạo chưa có từ riêng trong VOCABULARY chung, ưu tiên dùng từ của Unit hiện tại
    if (collected.length === 0 && Array.isArray(gameState.unitWords) && gameState.unitWords.length > 0) {
        return [...gameState.unitWords];
    }

    if (collected.length === 0) {
        Object.values(VOCABULARY).forEach(w => collected.push(...w));
    }
    return collected;
}

function getRandomWords(count, category, allowDuplicates = false) {
    let pool = [];
    if (gameState.customWords && gameState.customWords.length > 0) {
        pool = [...gameState.customWords];
    } else {
        pool = getWordsForCategorySpec(category || gameState.category);
    }
    if (pool.length === 0) {
        Object.values(VOCABULARY).forEach(w => pool.push(...w));
    }
    if (pool.length >= count) {
        return shuffle(pool).slice(0, count);
    }
    if (!allowDuplicates) {
        // Bổ sung thêm từ vựng theo chủ đề để đủ số lượng thẻ mà không bị trùng lặp
        const backupPool = getWordsForCategorySpec(category || gameState.category);
        const existingEns = new Set(pool.map(w => String(w.en || '').toLowerCase()));
        let extraWords = shuffle(backupPool.filter(w => !existingEns.has(String(w.en || '').toLowerCase())));
        if (pool.length + extraWords.length < count) {
            const globalWords = Object.values(VOCABULARY).flat();
            const moreWords = shuffle(globalWords.filter(w => !existingEns.has(String(w.en || '').toLowerCase()) && !extraWords.some(ew => ew.en.toLowerCase() === w.en.toLowerCase())));
            extraWords = [...extraWords, ...moreWords];
        }
        const combined = [...pool, ...extraWords];
        return combined.slice(0, count);
    }
    // Nếu từ vựng ít hơn số lượng yêu cầu và cho phép lặp, lặp lại danh sách từ vựng để đủ vòng chơi
    const result = [];
    while (result.length < count && pool.length > 0) {
        result.push(...shuffle(pool));
    }
    return result.slice(0, count);
}

// ===== Sentence Scramble Helpers (Xếp Từ Thành Câu) =====
function tokenizeSentenceForScramble(rawSentence) {
    const trimmed = String(rawSentence || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) {
        return { tokens: [], punct: '.', cleanSentence: '' };
    }
    const punctMatch = trimmed.match(/([.!?]+)$/);
    const punct = punctMatch ? punctMatch[1].charAt(0) : '.';
    const withoutEndPunct = trimmed.replace(/[.!?]+$/, '').trim();

    const tokens = withoutEndPunct
        .split(/\s+/)
        .map(tok => tok.replace(/^["'“”‘’([,;:]+|[,;:"'“”‘’)\]]+$/g, ''))
        .filter(Boolean);

    return {
        tokens,
        punct,
        cleanSentence: tokens.length > 0 ? `${tokens.join(' ')}${punct}` : ''
    };
}

function shuffleWordsForScramble(tokens) {
    if (!Array.isArray(tokens) || tokens.length <= 1) return [...(tokens || [])];
    const originalLower = tokens.map(t => t.toLowerCase()).join(' ');
    const hasDistinctWords = new Set(tokens.map(t => t.toLowerCase())).size > 1;
    let attempt = shuffle(tokens);
    if (hasDistinctWords) {
        for (let tries = 0; tries < 12; tries++) {
            if (attempt.map(t => t.toLowerCase()).join(' ') !== originalLower) break;
            attempt = shuffle(tokens);
        }
        // Nếu 2 từ ngẫu nhiên vẫn trùng thứ tự thì đảo ngược trực tiếp để đảm bảo luôn khác câu gốc
        if (attempt.map(t => t.toLowerCase()).join(' ') === originalLower) {
            attempt = [...tokens].reverse();
        }
    }
    return attempt;
}

function buildScrambleSentenceItem(wordObj) {
    const enRaw = String(wordObj?.en || wordObj?.word_en || '').trim();
    const viRaw = String(wordObj?.vi || wordObj?.word_vi || '').trim();
    const emoji = wordObj?.emoji || '⭐';
    const exRaw = String(wordObj?.example || '').trim();

    let candidateSentence = '';
    let isDirectSentence = false;

    // Trường hợp giáo viên nhập trực tiếp cả câu vào trường Từ Tiếng Anh
    if (!exRaw && enRaw.split(/\s+/).filter(Boolean).length >= 3) {
        candidateSentence = enRaw;
        isDirectSentence = true;
    } else if (exRaw && tokenizeSentenceForScramble(exRaw).tokens.length >= 2) {
        candidateSentence = exRaw;
    } else {
        const lower = enRaw.toLowerCase();
        const uncountable = new Set(['water', 'milk', 'rice', 'bread', 'soup', 'tea', 'coffee', 'juice', 'meat', 'rain', 'snow', 'wind', 'grass', 'music', 'people', 'clothes', 'shoes', 'socks']);
        if (uncountable.has(lower) || lower.endsWith('s')) {
            candidateSentence = `I can see ${lower}.`;
        } else {
            const article = /^[aeiou]/.test(lower) ? 'an' : 'a';
            candidateSentence = `This is ${article} ${lower}.`;
        }
    }

    const parsed = tokenizeSentenceForScramble(candidateSentence);
    return {
        en: enRaw || parsed.cleanSentence,
        vi: viRaw,
        emoji,
        sentence: parsed.cleanSentence,
        tokens: parsed.tokens,
        punct: parsed.punct,
        isDirectSentence
    };
}

function buildFillBlankQuestionsFromWords(wordList) {
    if (!Array.isArray(wordList) || wordList.length === 0) return [];
    const distractorPool = [
        ...wordList.map(w => String(w.en || '').trim()).filter(Boolean),
        ...getWordsForCategorySpec(gameState.category).map(w => String(w.en || '').trim()).filter(Boolean),
        'cat', 'dog', 'apple', 'book', 'sun', 'car'
    ];

    return wordList.map(w => {
        const target = String(w.en || '').trim();
        const example = String(w.example || '').trim();
        let sentence = '';
        let answer = target;

        if (example) {
            const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`\\b(${escaped}(?:s|es)?)\\b`, 'i');
            const match = example.match(regex);
            if (match) {
                answer = match[1];
                sentence = example.replace(regex, '___');
            }
        }
        if (!sentence || !sentence.includes('___')) {
            const lower = target.toLowerCase();
            const article = /^[aeiou]/.test(lower) ? 'an' : 'a';
            sentence = lower.endsWith('s') ? `Look at the ___.` : `This is ${article} ___.`;
            answer = lower;
        }

        const uniqueDistractors = [];
        const usedLower = new Set([answer.toLowerCase()]);
        for (const cand of shuffle(distractorPool)) {
            const cLower = cand.toLowerCase();
            if (!usedLower.has(cLower)) {
                usedLower.add(cLower);
                uniqueDistractors.push(answer[0] === answer[0]?.toUpperCase() && answer[0] !== answer[0]?.toLowerCase()
                    ? cand.charAt(0).toUpperCase() + cand.slice(1).toLowerCase()
                    : cand.toLowerCase());
                if (uniqueDistractors.length >= 3) break;
            }
        }

        return {
            sentence,
            answer,
            options: [answer, ...uniqueDistractors],
            hint: `${w.emoji || '💡'} ${w.vi || ''}`.trim()
        };
    });
}

function updateGameUI() {
    document.getElementById('gpScore').textContent = gameState.score;
    document.getElementById('gpLives').textContent = gameState.lives;
    document.getElementById('gpTimer').textContent = gameState.timer;
    const total = Math.max(1, gameState.totalQuestions || 1);
    const progress = Math.min(100, (gameState.currentQuestion / total) * 100);
    document.getElementById('gpProgress').style.width = progress + '%';
    document.getElementById('gpProgressText').textContent = `${gameState.currentQuestion}/${gameState.totalQuestions}`;
}

function startTimer() {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = setInterval(() => {
        if (gameState.isEnded) {
            clearInterval(gameState.timerInterval);
            return;
        }
        gameState.timer--;
        document.getElementById('gpTimer').textContent = gameState.timer;
        if (gameState.timer <= 0) {
            clearInterval(gameState.timerInterval);
            endGame();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(gameState.timerInterval);
    if (gameState.catcherInterval) {
        clearInterval(gameState.catcherInterval);
        gameState.catcherInterval = null;
    }
    // Xóa các từ rơi còn sót lại trong Word Catcher và hiệu ứng điểm nổi
    document.querySelectorAll('.falling-word, .floating-score-float').forEach(e => e.remove());
    // Hủy lắng nghe phím tắt thẻ ghi nhớ
    if (window.flashcardKeyHandler) {
        window.removeEventListener('keydown', window.flashcardKeyHandler);
        window.flashcardKeyHandler = null;
    }
}

function resetGameState() {
    gameState.score = 0;
    gameState.lives = 3;
    gameState.currentQuestion = 0;
    gameState.timer = 60;
    gameState.correctAnswers = 0;
    gameState.streak = 0;
    gameState.startTime = Date.now();
    gameState.words = [];
    gameState.mistakes = [];
    gameState.isEnded = false;
    stopTimer();
}

// ===== Humorous Cartoon Reactions & Motivating Messages =====
const CORRECT_REACTIONS = [
    { emoji: '🐱‍👓', text: 'Tuyệt đỉnh nóc kịch trần! +10⭐' },
    { emoji: '🦄', text: 'Kỳ lân thả tim: Bé quá siêu! ✨' },
    { emoji: '🐒', text: 'Khỉ con vỗ tay bôm bốp! 👏' },
    { emoji: '🦖', text: 'Khủng long gầm vang: Xuất sắc! 🌟' },
    { emoji: '🐼', text: 'Gấu trúc nhảy hiphop mừng bé! 💃' },
    { emoji: '🚀', text: 'Tên lửa vút bay: Thông minh quá! 🚀' },
    { emoji: '🦁', text: 'Sư tử nhí vẫy đuôi khen ngợi! 👑' },
    { emoji: '🐬', text: 'Cá heo tung tăng: Chuẩn không cần chỉnh! 🌊' }
];

const WRONG_REACTIONS = [
    { emoji: '🍌', text: 'Úi chà chà! Trượt vỏ chuối mất tiêu! 🍌' },
    { emoji: '😵‍💫', text: 'Mắt quay chong chóng! Bé nhìn kỹ lại nha! 👀' },
    { emoji: '🐶', text: 'Cún cưng gãi tai: Gần đúng rồi, cố lên! 🐶' },
    { emoji: '🐢', text: 'Rùa con bảo: Chậm lại một tí xíu nào bé ơi! 🐢' },
    { emoji: '🧅', text: 'Hành tây nháy mắt: Suýt trúng phóc rồi đó! 🧅' },
    { emoji: '🐸', text: 'Ếch ộp nhảy nhầm lá sen! Thử lại nha! 🐸' }
];

function showComboBanner(streak) {
    const existing = document.querySelector('.combo-banner-popup');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.className = 'combo-banner-popup';
    const praise = streak >= 5 ? '🌈 BẤT KHẢ CHIẾN BẠI!' :
                   streak === 4 ? '🌟 SIÊU SAO NHÍ!' :
                   streak === 3 ? '⚡ TỐC ĐỘ ÁNH SÁNG!' : '🔥 ĐANG NÓNG LÊN RỒI!';
    banner.innerHTML = `<span>🔥</span><span>COMBO x${streak}! ${praise}</span>`;
    document.body.appendChild(banner);
    setTimeout(() => {
        if (banner.parentNode) banner.remove();
    }, 1200);
}

function showFeedback(correct, word) {
    if (gameState.isEnded) return;
    if (!correct && word && word.en) {
        gameState.mistakes = gameState.mistakes || [];
        if (!gameState.mistakes.some(item => item.en === word.en)) {
            gameState.mistakes.push({ en: word.en, vi: word.vi || '' });
        }
    }
    if (correct) {
        gameState.streak = (gameState.streak || 0) + 1;
        gameState.score += 10;
        gameState.correctAnswers++;
        if (gameState.streak >= 2) {
            if (window.soundEngine) window.soundEngine.playSfx('combo');
            showComboBanner(gameState.streak);
        } else {
            if (window.soundEngine) window.soundEngine.playSfx('correct');
        }
        if (gameState.streak === 2 || gameState.streak === 4 || gameState.streak === 6) {
            setTimeout(() => { if (!gameState.isEnded && typeof window.speakCheer === 'function') window.speakCheer(); }, 350);
        }
    } else {
        gameState.streak = 0;
        gameState.lives--;
        if (window.soundEngine) window.soundEngine.playSfx('wrong');
        if (gameState.lives <= 0) {
            setTimeout(() => endGame(), 600);
        }
    }
    updateGameUI();

    // Hiển thị Cartoon Feedback Card hài hước, kích thích cảm xúc các em nhỏ
    const overlay = document.createElement('div');
    overlay.className = 'feedback-overlay';

    const reactionList = correct ? CORRECT_REACTIONS : WRONG_REACTIONS;
    const reaction = reactionList[Math.floor(Math.random() * reactionList.length)];
    const cardClass = correct ? 'correct-card' : 'wrong-card';
    const avatarClass = correct ? 'bounce-spin' : 'wobble-fall';
    const bubbleClass = correct ? 'correct-bubble' : 'wrong-bubble';

    const flyingEmojis = correct ? ['✨', '⭐', '🎉', '💫', '💖'] : ['💦', '🍌', '💫', '❓'];
    const flyingHtml = flyingEmojis.map((em, i) => {
        const angle = (i / flyingEmojis.length) * 2 * Math.PI;
        const dist = 85 + Math.random() * 45;
        const tx = Math.cos(angle) * dist + 'px';
        const ty = Math.sin(angle) * dist + 'px';
        const rot = (Math.random() * 60 - 30) + 'deg';
        return `<span class="flying-emoji-item" style="--tx:${tx}; --ty:${ty}; --rot:${rot}; top:40%; left:45%;">${em}</span>`;
    }).join('');

    overlay.innerHTML = `
        <div class="feedback-cartoon-card ${cardClass}">
            <div class="cartoon-avatar ${avatarClass}">${reaction.emoji}</div>
            <div class="cartoon-bubble ${bubbleClass}">${reaction.text}</div>
            <div class="cartoon-flying-emojis">${flyingHtml}</div>
        </div>
    `;

    document.body.appendChild(overlay);
    setTimeout(() => {
        overlay.remove();
    }, 950);
}

function endGame() {
    if (gameState.isEnded) return;
    gameState.isEnded = true;
    stopTimer();
    if (window.soundEngine && typeof window.soundEngine.stopBgm === 'function') {
        window.soundEngine.stopBgm();
    }
    const timeTaken = Math.round((Date.now() - (gameState.startTime || Date.now())) / 1000);
    const totalStars = gameState.correctAnswers >= gameState.totalQuestions ? 3 :
                       gameState.correctAnswers >= gameState.totalQuestions * 0.7 ? 2 :
                       gameState.correctAnswers >= gameState.totalQuestions * 0.4 ? 1 : 0;

    const isGreat = totalStars >= 2;
    if (window.soundEngine) {
        window.soundEngine.playSfx(isGreat ? 'win' : 'correct');
    }

    // Update result modal
    const emojiEl = document.getElementById('resultEmoji');
    const titleEl = document.getElementById('resultTitle');
    const msgEl = document.getElementById('resultMessage');
    const scoreEl = document.getElementById('resultScore');
    const correctEl = document.getElementById('resultCorrect');
    const timeEl = document.getElementById('resultTime');

    if (emojiEl) emojiEl.textContent = isGreat ? '🎉' : '😊';
    if (titleEl) titleEl.textContent = isGreat ? 'Tuyệt Vời!' : 'Cố Gắng Hơn Nhé!';
    if (msgEl) msgEl.textContent = isGreat ? `Bạn đã hoàn thành xuất sắc! Giỏi lắm!` : 'Đừng nản chí, hãy thử lại nhé!';
    if (scoreEl) scoreEl.textContent = gameState.score;
    if (correctEl) correctEl.textContent = `${gameState.correctAnswers}/${gameState.totalQuestions}`;
    if (timeEl) timeEl.textContent = `${timeTaken}s`;
    const reviewEl = document.getElementById('resultReview');
    const bestEl = document.getElementById('resultBest');
    if (bestEl) bestEl.textContent = '';
    if (reviewEl) {
        const mistakes = gameState.mistakes || [];
        reviewEl.innerHTML = mistakes.length
            ? `<h3>Ôn lại từ chưa đúng</h3>${mistakes.map(item => `<div class="review-word"><strong>${escapeHtml(item.en)}</strong><span>${escapeHtml(item.vi)}</span></div>`).join('')}`
            : '';
    }

    // Show stars
    const starsContainer = document.getElementById('resultStars');
    if (starsContainer) {
        starsContainer.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const star = document.createElement('span');
            star.className = 'result-star';
            star.textContent = i < totalStars ? '⭐' : '☆';
            star.style.animationDelay = `${0.2 + i * 0.2}s`;
            starsContainer.appendChild(star);
        }
    }

    // Update total stars and game stats (Lưu đồng thời vào LocalStorage và MySQL Database)
    const newScore = gameState.score || 0;
    const newWords = gameState.correctAnswers || 0;

    const currentStars = parseInt(localStorage.getItem('totalStars') || '0');
    localStorage.setItem('totalStars', currentStars + newScore);
    const totalStarsEl = document.getElementById('totalStars');
    if (totalStarsEl) totalStarsEl.textContent = currentStars + newScore;

    const gamesPlayed = parseInt(localStorage.getItem('gamesPlayed') || '0');
    localStorage.setItem('gamesPlayed', gamesPlayed + 1);

    const wordsLearned = parseInt(localStorage.getItem('wordsLearned') || '0');
    localStorage.setItem('wordsLearned', wordsLearned + newWords);

    // Gửi lên server để lưu vĩnh viễn vào cơ sở dữ liệu MySQL
    if (typeof fetch !== 'undefined') {
        (async () => {
            try {
                const apiBase = (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) ? '' : 'http://localhost:3000';
                const res = await fetch(`${apiBase}/api/user-stats/record-game`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        score: newScore,
                        wordsCount: newWords,
                        gameId: currentGame,
                        correctAnswers: gameState.correctAnswers,
                        totalQuestions: gameState.totalQuestions,
                        stars: totalStars,
                        unitId: gameState.currentUnitId || null,
                        partId: gameState.currentPartId || null
                    })
                });
                if (res.ok) {
                    const json = await res.json();
                    if (json.success && json.data) {
                        if (typeof window !== 'undefined' && window.applyUserStats) window.applyUserStats(json.data);
                        const bestNode = document.getElementById('resultBest');
                        if (bestNode && json.bestScore) bestNode.textContent = `Kỷ lục trò này: ⭐ ${json.bestScore}`;
                        if (typeof loadUnitProgress === 'function') loadUnitProgress();
                    }
                }
            } catch (e) {
                console.warn('Lỗi lưu thành tích vào MySQL:', e);
            }
        })();
    }

    // Update result buttons for teaching mode
    const buttonsContainer = document.querySelector('#resultModal .result-buttons');
    if (buttonsContainer) {
        if (gameState.isTeachingMode) {
            buttonsContainer.innerHTML = `
                <button class="btn btn-primary" onclick="replayGame()">🔄 Dạy lại lượt này</button>
                <button class="btn btn-secondary" onclick="nextTeachingPart()">➡️ Part tiếp theo</button>
                <button class="btn btn-ghost" onclick="exitTeachingMode()">📚 Về danh sách Unit</button>
            `;
        } else {
            buttonsContainer.innerHTML = `
                <button class="btn btn-primary" onclick="replayGame()">🔄 Chơi lại</button>
                <button class="btn btn-secondary" onclick="closeResultModal(); showPage('games')">📋 Trò chơi khác</button>
            `;
        }
    }

    // Show modal with confetti
    const resultModal = document.getElementById('resultModal');
    if (resultModal) resultModal.classList.add('show');
    if (isGreat && typeof launchConfetti === 'function') launchConfetti();
}

function closeResultModal() {
    const rm = document.getElementById('resultModal');
    if (rm) rm.classList.remove('show');
}
window.closeResultModal = closeResultModal;

function replayGame() {
    closeResultModal();
    if (currentGame) startGame(currentGame, { keepLesson: true });
}

function nextTeachingPart() {
    document.getElementById('resultModal').classList.remove('show');
    if (!gameState.isTeachingMode || !gameState.currentUnitId || !gameState.currentPartId) {
        showPage('curriculum');
        return;
    }
    const unit = UNITS_DATA.find(u => Number(u.id) === Number(gameState.currentUnitId));
    if (!unit || !unit.parts) {
        showPage('curriculum');
        return;
    }
    const currentIndex = unit.parts.findIndex(p => Number(p.id) === Number(gameState.currentPartId));
    if (currentIndex !== -1 && currentIndex < unit.parts.length - 1) {
        const nextPart = unit.parts[currentIndex + 1];
        launchPartGame(unit.id, nextPart.id);
    } else {
        showToast('🎉 Chúc mừng bạn và các em đã hoàn thành toàn bộ bài học trong Unit này!', 'success');
        exitTeachingMode();
    }
}

// ===== GAME 1: Word Match =====
function initWordMatch() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '🎯 Nối Từ';
    
    const desiredCount = (gameState.customWords && gameState.customWords.length >= 2)
        ? Math.min(6, gameState.customWords.length)
        : 5;
    const words = getRandomWords(desiredCount);
    gameState.words = words;
    gameState.totalQuestions = words.length;
    gameState.timer = 90;

    const shuffledVi = shuffle(words.map((w, origIdx) => ({ vi: w.vi, en: w.en, origIdx })));

    let selectedEn = null;
    let selectedEnIndex = null;
    let matchedCount = 0;
    let isEvaluating = false;

    container.innerHTML = `
        <div class="match-game">
            <div class="match-prompt">
                <h3>Nối từ tiếng Anh với nghĩa tiếng Việt</h3>
                <p>Chọn một từ tiếng Anh, sau đó chọn nghĩa tiếng Việt tương ứng</p>
            </div>
            <div class="match-columns">
                <div class="match-column">
                    <div class="match-column-title">🇬🇧 Tiếng Anh</div>
                    ${words.map((w, i) => `
                        <div class="match-item en-item" data-word="${escapeHtml(w.en)}" data-index="${i}" onclick="selectMatchItem(this, 'en')">
                            ${w.emoji || '⭐'} ${escapeHtml(w.en)}
                        </div>
                    `).join('')}
                </div>
                <div class="match-column">
                    <div class="match-column-title">🇻🇳 Tiếng Việt</div>
                    ${shuffledVi.map((w, i) => `
                        <div class="match-item vi-item" data-word="${escapeHtml(w.en)}" data-index="${i}" onclick="selectMatchItem(this, 'vi')">
                            ${escapeHtml(w.vi)}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    window.selectMatchItem = function(el, type) {
        if (gameState.isEnded || isEvaluating || el.classList.contains('matched')) return;

        if (type === 'en') {
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            container.querySelectorAll('.en-item').forEach(e => e.classList.remove('selected'));
            el.classList.add('selected');
            selectedEn = el.dataset.word;
            selectedEnIndex = el.dataset.index;
        } else if (type === 'vi') {
            if (!selectedEn) {
                if (window.soundEngine) window.soundEngine.playSfx('boing');
                return;
            }
            const isCorrect = (el.dataset.word.toLowerCase() === selectedEn.toLowerCase());
            isEvaluating = true;
            
            if (isCorrect) {
                el.classList.add('correct', 'matched');
                const matchedEn = container.querySelector(`.en-item[data-index="${selectedEnIndex}"]`);
                if (matchedEn) matchedEn.classList.add('correct', 'matched');
                matchedCount++;
                gameState.currentQuestion = matchedCount;
                showFeedback(true);
                
                container.querySelectorAll('.en-item').forEach(e => e.classList.remove('selected'));
                selectedEn = null;
                selectedEnIndex = null;
                isEvaluating = false;

                if (matchedCount >= words.length) {
                    setTimeout(() => endGame(), 500);
                }
            } else {
                el.classList.add('wrong');
                showFeedback(false, words.find(item => item.en.toLowerCase() === selectedEn.toLowerCase()));
                setTimeout(() => {
                    el.classList.remove('wrong');
                    container.querySelectorAll('.en-item').forEach(e => e.classList.remove('selected'));
                    selectedEn = null;
                    selectedEnIndex = null;
                    isEvaluating = false;
                }, 500);
            }
            updateGameUI();
        }
    };

    startTimer();
    updateGameUI();
}

// ===== GAME 2: Spelling Bee =====
function initSpelling() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '🐝 Đánh Vần';
    
    const hasCustom = gameState.customWords && gameState.customWords.length > 0;
    const count = hasCustom ? Math.min(10, gameState.customWords.length) : 8;
    const words = getRandomWords(count, null, !hasCustom);
    gameState.words = words;
    gameState.totalQuestions = words.length;
    gameState.timer = 120;
    let currentWordIndex = 0;
    let isProcessing = false;
    let autoNextTimer = null;

    function showSpellingWord(index) {
        if (autoNextTimer) {
            clearTimeout(autoNextTimer);
            autoNextTimer = null;
        }
        isProcessing = false;

        if (gameState.isEnded) return;
        if (index >= words.length) {
            endGame();
            return;
        }

        const word = words[index];
        const rawChars = word.en.split('');
        let letterInputIndex = 0;

        const charElementsHtml = rawChars.map((char) => {
            if (char === ' ') {
                return `<span class="letter-space" title="Dấu cách">&nbsp;</span>`;
            } else if (char === '-') {
                return `<span class="letter-hyphen">-</span>`;
            } else if (!/[a-zA-Z]/i.test(char)) {
                return `<span class="letter-hyphen">${escapeHtml(char)}</span>`;
            } else {
                const idx = letterInputIndex++;
                return `
                    <input type="text" class="letter-box" maxlength="1" data-index="${idx}"
                        oninput="handleSpellingInput(event, ${idx})"
                        onkeydown="handleSpellingKeydown(event, ${idx})"
                        onkeyup="handleSpellingKeyup(event, ${idx})"
                        onclick="this.select()">
                `;
            }
        }).join('');

        const safeSpeakWord = escapeJsStr(word.en);

        container.innerHTML = `
            <div class="spelling-game">
                <div class="spelling-prompt">
                    <div class="spelling-emoji">${word.emoji || '⭐'}</div>
                    <div class="spelling-meaning">${escapeHtml(word.vi)}</div>
                    <div class="spelling-hint">"${escapeHtml(word.example || '')}"</div>
                    <button class="spelling-listen-btn" onclick="speakWord('${safeSpeakWord}')">
                        🔊 Nghe phát âm
                    </button>
                </div>

                <div class="spelling-input-area" id="spellingInputArea">
                    ${charElementsHtml}
                </div>

                <!-- Thanh điều khiển: Kiểm tra, Câu tiếp theo, Gợi ý, Làm lại -->
                <div class="spelling-action-bar">
                    <button type="button" class="spelling-act-btn btn-hint" onclick="hintSpellingLetter()" title="Gợi ý 1 chữ cái">
                        💡 Gợi Ý
                    </button>
                    <button type="button" class="spelling-act-btn btn-clear" onclick="clearSpellingInputs()" title="Xóa để gõ lại">
                        🔄 Làm Lại
                    </button>
                    <button type="button" class="spelling-act-btn btn-check" id="spellingCheckBtn" onclick="checkSpellingAnswer()" title="Kiểm tra đáp án (Phím Enter)">
                        ✅ Kiểm Tra
                    </button>
                    <button type="button" class="spelling-act-btn btn-next" id="spellingNextBtn" onclick="nextSpellingWord()" title="Bỏ qua hoặc chuyển sang từ tiếp theo">
                        Câu Tiếp ➔
                    </button>
                </div>

                <!-- Bàn phím ảo trên màn hình -->
                <div class="spelling-keyboard" id="spellingKeyboard">
                    ${'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(l => `
                        <button class="key-btn" onclick="pressKey('${l}')">${l}</button>
                    `).join('')}
                    <button class="key-btn backspace" onclick="pressBackspace()">⌫ Xóa</button>
                </div>
            </div>
        `;

        setTimeout(() => {
            const firstInput = container.querySelector('.letter-box');
            if (firstInput) firstInput.focus();
        }, 100);

        setTimeout(() => { if (!gameState.isEnded) speakWord(word.en); }, 400);
    }

    window.checkSpellingAnswer = function(isAuto = false) {
        if (gameState.isEnded) return;
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        if (inputs.length === 0 || isProcessing) return;

        const targetWord = words[currentWordIndex];
        if (!targetWord) return;

        const correct = targetWord.en.toLowerCase().replace(/[^a-z]/gi, '');
        const answer = inputs.map(inp => (inp.value || '').toLowerCase()).join('');

        if (!isAuto && answer.length < correct.length) {
            const firstEmpty = inputs.find(inp => !inp.value);
            if (firstEmpty) {
                firstEmpty.focus();
                firstEmpty.classList.add('wrong');
                setTimeout(() => firstEmpty.classList.remove('wrong'), 500);
            }
            if (window.soundEngine) window.soundEngine.playSfx('click');
            return;
        }

        isProcessing = true;

        if (answer === correct) {
            inputs.forEach(inp => {
                inp.disabled = true;
                inp.classList.add('correct');
            });
            showFeedback(true);
            gameState.currentQuestion++;
            updateGameUI();

            const nextBtn = document.getElementById('spellingNextBtn');
            if (nextBtn) {
                nextBtn.classList.add('highlight-next');
                nextBtn.textContent = 'Câu Tiếp ➔ 🎉';
            }

            setTimeout(() => { if (!gameState.isEnded) speakWord(targetWord.en); }, 300);

            // Tự động chuyển câu sau 1.3 giây nếu người chơi không tự bấm
            autoNextTimer = setTimeout(() => {
                window.nextSpellingWord(true);
            }, 1300);
        } else {
            inputs.forEach((inp, i) => {
                if (inp.value.toLowerCase() !== correct[i]) {
                    inp.classList.add('wrong');
                }
            });
            showFeedback(false, targetWord);

            setTimeout(() => {
                if (gameState.isEnded) return;
                inputs.forEach(inp => {
                    inp.classList.remove('wrong');
                });
                const firstWrong = inputs.find((inp, i) => inp.value.toLowerCase() !== correct[i]) || inputs[0];
                if (firstWrong) {
                    firstWrong.focus();
                    firstWrong.select();
                }
                isProcessing = false;
                updateGameUI();
            }, 700);
        }
    };

    window.nextSpellingWord = function(fromCorrect = false) {
        if (autoNextTimer) {
            clearTimeout(autoNextTimer);
            autoNextTimer = null;
        }
        if (gameState.isEnded) return;

        if (!fromCorrect) {
            gameState.currentQuestion++;
            updateGameUI();
        }

        currentWordIndex++;
        showSpellingWord(currentWordIndex);
    };

    window.hintSpellingLetter = function() {
        if (isProcessing || gameState.isEnded) return;
        const targetWord = words[currentWordIndex];
        if (!targetWord) return;

        const correct = targetWord.en.toLowerCase().replace(/[^a-z]/gi, '');
        const inputs = Array.from(container.querySelectorAll('.letter-box'));

        for (let i = 0; i < inputs.length; i++) {
            if ((inputs[i].value || '').toLowerCase() !== correct[i]) {
                inputs[i].value = correct[i];
                inputs[i].classList.add('hint-glow');
                setTimeout(() => inputs[i].classList.remove('hint-glow'), 600);
                if (window.soundEngine) window.soundEngine.playSfx('pop');
                
                if (i === inputs.length - 1 || inputs.every(inp => inp.value)) {
                    setTimeout(() => window.checkSpellingAnswer(true), 200);
                } else if (i < inputs.length - 1) {
                    inputs[i + 1].focus();
                }
                break;
            }
        }
    };

    window.clearSpellingInputs = function() {
        if (isProcessing || gameState.isEnded) return;
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        inputs.forEach(inp => {
            inp.value = '';
            inp.classList.remove('correct', 'wrong');
            inp.disabled = false;
        });
        if (inputs[0]) inputs[0].focus();
        if (window.soundEngine) window.soundEngine.playSfx('click');
    };

    window.handleSpellingKeydown = function(e, index) {
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        const input = inputs[index];
        if (!input) return;

        if (e.key === 'Enter') {
            e.preventDefault();
            window.checkSpellingAnswer();
        } else if (e.key === 'Backspace') {
            if (window.soundEngine) window.soundEngine.playSfx('click');
            if (index > 0 && !input.value) {
                e.preventDefault();
                inputs[index - 1].value = '';
                inputs[index - 1].focus();
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            inputs[index - 1].focus();
        } else if (e.key === 'ArrowRight' && index < inputs.length - 1) {
            inputs[index + 1].focus();
        }
    };

    window.handleSpellingKeyup = function() {};

    window.handleSpellingInput = function(e, index) {
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        const input = inputs[index];
        if (!input || isProcessing) return;
        
        if (input.value) {
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            input.value = input.value.slice(-1);
            if (index < inputs.length - 1) {
                inputs[index + 1].focus();
            }
        }

        const allFilled = inputs.length > 0 && inputs.every(inp => inp.value);
        if (allFilled) {
            window.checkSpellingAnswer(true);
        }
    };

    window.pressKey = function(letter) {
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        const emptyInput = inputs.find(inp => !inp.value && !inp.disabled);
        if (emptyInput) {
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            emptyInput.value = letter.toLowerCase();
            const idx = parseInt(emptyInput.dataset.index);
            const event = typeof Event === 'function' ? new Event('input') : {};
            window.handleSpellingInput(event, idx);
        }
    };

    window.pressBackspace = function() {
        const inputs = Array.from(container.querySelectorAll('.letter-box'));
        const filledInputs = inputs.filter(inp => inp.value && !inp.disabled);
        if (filledInputs.length > 0) {
            if (window.soundEngine) window.soundEngine.playSfx('click');
            const lastFilled = filledInputs[filledInputs.length - 1];
            lastFilled.value = '';
            lastFilled.focus();
        }
    };

    showSpellingWord(0);
    startTimer();
    updateGameUI();
}

// ===== GAME 3: Sentence Word Arrangement (Xếp Từ Thành Câu) =====
function initScramble() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '🧩 Xếp Từ';

    let sentenceItems = [];
    const hasCustomWords = gameState.customWords && gameState.customWords.length > 0;
    if (hasCustomWords) {
        const picked = getRandomWords(Math.min(10, gameState.customWords.length), null, false);
        sentenceItems = picked.map(buildScrambleSentenceItem);
    } else if (gameState.customQuestions && gameState.customQuestions.length > 0) {
        sentenceItems = shuffle([...gameState.customQuestions]).slice(0, 8).map(q => {
            const fullSentence = String(q.sentence || '').replace(/___+/g, q.answer || '');
            const parsed = tokenizeSentenceForScramble(fullSentence);
            return {
                en: q.answer || fullSentence,
                vi: q.hint || '',
                emoji: '📝',
                sentence: parsed.cleanSentence,
                tokens: parsed.tokens,
                punct: parsed.punct,
                isDirectSentence: true
            };
        });
    } else {
        const words = getRandomWords(8, null, false);
        sentenceItems = words.map(buildScrambleSentenceItem);
    }

    // Lọc đảm bảo mọi câu đều có ít nhất 2 từ trở lên để sắp xếp
    sentenceItems = sentenceItems.filter(item => item.tokens && item.tokens.length >= 2);
    if (sentenceItems.length === 0) {
        sentenceItems = [
            buildScrambleSentenceItem({ en: 'Cat', vi: 'Con mèo', emoji: '🐱', example: 'The cat is sleeping.' }),
            buildScrambleSentenceItem({ en: 'Apple', vi: 'Quả táo', emoji: '🍎', example: 'I eat an apple every day.' })
        ];
    }

    gameState.words = sentenceItems;
    gameState.totalQuestions = sentenceItems.length;
    gameState.timer = 150;

    let currentIndex = 0;
    let selectedWords = []; // [{ word, bankIndex }]
    let currentScrambledBank = [];
    let isScrambleLocked = false;
    let autoNextScrambleTimer = null;

    function renderAnswerTray(item) {
        const answerArea = document.getElementById('scrambleAnswer');
        if (!answerArea) return;

        if (selectedWords.length === 0) {
            answerArea.innerHTML = `
                <div class="scramble-empty-placeholder">
                    👆 Nhấn chọn các từ có sẵn bên dưới để sắp xếp thành câu đúng (${item.tokens.length} từ)
                </div>
                <span class="scramble-punct-badge">${escapeHtml(item.punct)}</span>
            `;
        } else {
            answerArea.innerHTML = `
                ${selectedWords.map((sw, placedIdx) => `
                    <button type="button" class="scramble-placed-word" data-placed-index="${placedIdx}" onclick="removeScrambleWord(${placedIdx})" title="Nhấn để bỏ từ này xuống">
                        ${escapeHtml(sw.word)}
                    </button>
                `).join('')}
                <span class="scramble-punct-badge">${escapeHtml(item.punct)}</span>
            `;
        }
    }

    function showScrambleSentence(index) {
        if (autoNextScrambleTimer) {
            clearTimeout(autoNextScrambleTimer);
            autoNextScrambleTimer = null;
        }
        isScrambleLocked = false;

        if (gameState.isEnded) return;
        if (index >= sentenceItems.length) {
            endGame();
            return;
        }

        const item = sentenceItems[index];
        currentScrambledBank = shuffleWordsForScramble(item.tokens);
        selectedWords = [];

        const clueHtml = item.isDirectSentence
            ? `Gợi ý nghĩa: <strong>${escapeHtml(item.vi || 'Hãy sắp xếp thành câu hoàn chỉnh')}</strong>`
            : `Từ khóa: <strong>${escapeHtml(item.en)}</strong> ${item.vi ? `(${escapeHtml(item.vi)})` : ''}`;

        container.innerHTML = `
            <div class="scramble-game sentence-scramble-mode">
                <div class="scramble-prompt">
                    <div class="scramble-hint-emoji">${item.emoji || '🧩'}</div>
                    <div class="scramble-meaning">${clueHtml}</div>
                    <p class="scramble-instruction">Sắp xếp các từ có sẵn bên dưới thành câu tiếng Anh đúng:</p>
                    <button type="button" class="spelling-listen-btn" onclick="speakScrambleCurrentSentence()">
                        🔊 Nghe câu mẫu
                    </button>
                </div>

                <div class="scramble-answer-area scramble-sentence-tray" id="scrambleAnswer"></div>

                <div class="scramble-words-bank" id="scrambleWords">
                    ${currentScrambledBank.map((wordToken, i) => `
                        <button type="button" class="scramble-word-btn" data-word-index="${i}" onclick="selectScrambleWord(this)">
                            ${escapeHtml(wordToken)}
                        </button>
                    `).join('')}
                </div>

                <div class="spelling-action-bar scramble-action-bar">
                    <button type="button" class="spelling-act-btn btn-hint" onclick="hintScrambleWord()" title="Gợi ý từ đúng tiếp theo">
                        💡 Gợi Ý Từ
                    </button>
                    <button type="button" class="spelling-act-btn btn-clear" onclick="clearScrambleWords()" title="Xếp lại câu từ đầu">
                        🔄 Xếp Lại
                    </button>
                    <button type="button" class="spelling-act-btn btn-check" id="scrambleCheckBtn" onclick="checkScrambleSentence()" title="Kiểm tra câu vừa ghép">
                        ✅ Kiểm Tra
                    </button>
                    <button type="button" class="spelling-act-btn btn-next" id="scrambleNextBtn" onclick="nextScrambleSentence()" title="Chuyển sang câu tiếp theo">
                        Câu Tiếp ➔
                    </button>
                </div>
            </div>
        `;

        renderAnswerTray(item);
    }

    window.speakScrambleCurrentSentence = function() {
        const item = sentenceItems[currentIndex];
        if (item && item.sentence && typeof speakWord === 'function') {
            speakWord(item.sentence);
        }
    };

    window.selectScrambleWord = function(btn) {
        if (gameState.isEnded || isScrambleLocked || !btn || btn.classList.contains('used')) return;
        const item = sentenceItems[currentIndex];
        if (!item) return;

        const bankIndex = parseInt(btn.dataset.wordIndex, 10);
        const wordToken = currentScrambledBank[bankIndex];
        if (wordToken === undefined) return;

        if (window.soundEngine) window.soundEngine.playSfx('pop');
        btn.classList.add('used');
        selectedWords.push({ word: wordToken, bankIndex });
        renderAnswerTray(item);

        // Tự động kiểm tra ngay khi người chơi đã xếp hết các từ có sẵn
        if (selectedWords.length === item.tokens.length) {
            window.checkScrambleSentence(true);
        }
    };

    window.removeScrambleWord = function(placedIndex) {
        if (gameState.isEnded || isScrambleLocked) return;
        const item = sentenceItems[currentIndex];
        if (!item || placedIndex < 0 || placedIndex >= selectedWords.length) return;

        if (window.soundEngine) window.soundEngine.playSfx('boing');
        const [removed] = selectedWords.splice(placedIndex, 1);
        if (removed !== undefined) {
            const btn = container.querySelector(`.scramble-word-btn[data-word-index="${removed.bankIndex}"]`);
            if (btn) btn.classList.remove('used');
        }
        renderAnswerTray(item);
    };

    window.clearScrambleWords = function() {
        if (gameState.isEnded || isScrambleLocked) return;
        const item = sentenceItems[currentIndex];
        if (!item) return;

        selectedWords = [];
        container.querySelectorAll('.scramble-word-btn').forEach(b => b.classList.remove('used'));
        renderAnswerTray(item);
        if (window.soundEngine) window.soundEngine.playSfx('click');
    };

    window.hintScrambleWord = function() {
        if (gameState.isEnded || isScrambleLocked) return;
        const item = sentenceItems[currentIndex];
        if (!item) return;

        // Giữ lại phần đầu đã xếp đúng, gỡ từ đầu tiên bị xếp sai (nếu có)
        let mismatchIdx = -1;
        for (let i = 0; i < selectedWords.length; i++) {
            if (selectedWords[i].word.toLowerCase() !== item.tokens[i].toLowerCase()) {
                mismatchIdx = i;
                break;
            }
        }
        if (mismatchIdx !== -1) {
            const removedItems = selectedWords.splice(mismatchIdx);
            removedItems.forEach(rem => {
                const b = container.querySelector(`.scramble-word-btn[data-word-index="${rem.bankIndex}"]`);
                if (b) b.classList.remove('used');
            });
        }

        const nextPos = selectedWords.length;
        if (nextPos >= item.tokens.length) return;

        const neededLower = item.tokens[nextPos].toLowerCase();
        const availableBtn = Array.from(container.querySelectorAll('.scramble-word-btn')).find(b => {
            if (b.classList.contains('used')) return false;
            const idx = parseInt(b.dataset.wordIndex, 10);
            return String(currentScrambledBank[idx] || '').toLowerCase() === neededLower;
        });

        if (availableBtn) {
            window.selectScrambleWord(availableBtn);
        }
    };

    window.checkScrambleSentence = function(isAuto = false) {
        if (gameState.isEnded || isScrambleLocked) return;
        const item = sentenceItems[currentIndex];
        if (!item) return;

        if (!isAuto && selectedWords.length < item.tokens.length) {
            if (typeof showToast === 'function') {
                showToast(`👆 Hãy chọn đủ ${item.tokens.length} từ để tạo thành câu hoàn chỉnh nhé!`, 'info');
            }
            if (window.soundEngine) window.soundEngine.playSfx('boing');
            return;
        }

        isScrambleLocked = true;
        const userSentenceLower = selectedWords.map(sw => sw.word).join(' ').toLowerCase();
        const targetSentenceLower = item.tokens.join(' ').toLowerCase();

        const placedEls = container.querySelectorAll('.scramble-placed-word');

        if (userSentenceLower === targetSentenceLower) {
            // Hiển thị chuẩn hoa/thường đẹp mắt khi đúng
            placedEls.forEach((el, idx) => {
                el.textContent = item.tokens[idx];
                el.classList.add('correct');
            });
            showFeedback(true);
            gameState.currentQuestion++;
            updateGameUI();

            const nextBtn = document.getElementById('scrambleNextBtn');
            if (nextBtn) {
                nextBtn.classList.add('highlight-next');
                nextBtn.textContent = 'Câu Tiếp ➔ 🎉';
            }

            setTimeout(() => {
                if (!gameState.isEnded && typeof speakWord === 'function') {
                    speakWord(item.sentence);
                }
            }, 250);

            autoNextScrambleTimer = setTimeout(() => {
                window.nextScrambleSentence(true);
            }, 1200);
        } else {
            placedEls.forEach((el, idx) => {
                if (!item.tokens[idx] || selectedWords[idx]?.word.toLowerCase() !== item.tokens[idx].toLowerCase()) {
                    el.classList.add('wrong');
                }
            });
            showFeedback(false, { en: item.sentence, vi: item.vi || item.en });
            updateGameUI();

            setTimeout(() => {
                if (gameState.isEnded) return;
                selectedWords = [];
                container.querySelectorAll('.scramble-word-btn').forEach(b => b.classList.remove('used'));
                renderAnswerTray(item);
                isScrambleLocked = false;
            }, 750);
        }
    };

    window.nextScrambleSentence = function(fromCorrect = false) {
        if (autoNextScrambleTimer) {
            clearTimeout(autoNextScrambleTimer);
            autoNextScrambleTimer = null;
        }
        if (gameState.isEnded) return;

        if (!fromCorrect) {
            gameState.currentQuestion++;
            updateGameUI();
        }
        currentIndex++;
        showScrambleSentence(currentIndex);
    };

    showScrambleSentence(0);
    startTimer();
    updateGameUI();
}

// ===== GAME 4: Flashcards =====
function initFlashcards() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '🃏 Thẻ Ghi Nhớ';
    
    const hasCustom = gameState.customWords && gameState.customWords.length > 0;
    const count = hasCustom ? Math.min(15, gameState.customWords.length) : 10;
    const words = getRandomWords(count, null, !hasCustom);
    gameState.words = words;
    gameState.totalQuestions = words.length;
    gameState.timer = 300; // 5 minutes
    let currentCardIndex = 0;
    let isFlipped = false;

    if (window.flashcardKeyHandler) {
        window.removeEventListener('keydown', window.flashcardKeyHandler);
    }
    window.flashcardKeyHandler = function(e) {
        if (gameState.isEnded) return;
        if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();
            flipCard();
        } else if (e.key === 'ArrowRight' || e.key === 'y' || e.key === 'Y') {
            e.preventDefault();
            flashcardAnswer(true);
        } else if (e.key === 'ArrowLeft' || e.key === 'n' || e.key === 'N') {
            e.preventDefault();
            flashcardAnswer(false);
        }
    };
    window.addEventListener('keydown', window.flashcardKeyHandler);

    function showCard(index) {
        if (gameState.isEnded) return;
        if (index >= words.length) {
            endGame();
            return;
        }

        const word = words[index];
        isFlipped = false;

        container.innerHTML = `
            <div class="flashcard-game">
                <div class="flashcard-counter">Thẻ ${index + 1} / ${words.length}</div>
                <div class="flashcard-wrapper" onclick="flipCard()">
                    <div class="flashcard" id="flashcard">
                        <div class="flashcard-front">
                            <div class="fc-emoji">${word.emoji || '⭐'}</div>
                            <div class="fc-word">${escapeHtml(word.en)}</div>
                            <div class="fc-tap-hint">👆 Nhấn để lật thẻ</div>
                        </div>
                        <div class="flashcard-back">
                            <div class="fc-meaning">${escapeHtml(word.vi)}</div>
                            <div class="fc-phonetic">${escapeHtml(word.phonetic || '')}</div>
                            <div class="fc-example">"${escapeHtml(word.example || '')}"</div>
                        </div>
                    </div>
                </div>
                <div class="flashcard-controls">
                    <button class="fc-btn dont-know" onclick="flashcardAnswer(false)">
                        😅 Chưa nhớ
                    </button>
                    <button class="fc-btn know" onclick="flashcardAnswer(true)">
                        😊 Đã nhớ!
                    </button>
                </div>
                <div class="flashcard-shortcuts-hint">
                    ⌨️ Phím tắt giáo viên: <strong>[Phím Cách]</strong> Lật thẻ &nbsp;|&nbsp; <strong>[←]</strong> Chưa nhớ &nbsp;|&nbsp; <strong>[→]</strong> Đã nhớ
                </div>
            </div>
        `;
    }

    window.flipCard = function() {
        if (gameState.isEnded) return;
        const card = document.getElementById('flashcard');
        if (card) {
            if (window.soundEngine) window.soundEngine.playSfx('whoosh');
            card.classList.toggle('flipped');
            isFlipped = !isFlipped;
            if (isFlipped && words[currentCardIndex]) {
                speakWord(words[currentCardIndex].en);
            }
        }
    };

    window.flashcardAnswer = function(knew) {
        if (gameState.isEnded) return;
        if (knew) {
            showFeedback(true);
        } else {
            const missed = words[currentCardIndex];
            if (missed && missed.en) {
                gameState.mistakes = gameState.mistakes || [];
                if (!gameState.mistakes.some(item => item.en === missed.en)) {
                    gameState.mistakes.push({ en: missed.en, vi: missed.vi || '' });
                }
            }
            if (window.soundEngine) window.soundEngine.playSfx('boing');
            if (typeof showToast === 'function') {
                showToast('🌱 Không sao hết! Xem lại một chút là nhớ liền nè!', 'info');
            }
        }
        gameState.currentQuestion = currentCardIndex + 1;
        updateGameUI();
        currentCardIndex++;
        showCard(currentCardIndex);
    };

    showCard(0);
    startTimer();
    updateGameUI();
}

// ===== GAME 5: Fill in the Blank =====
function initFillBlank() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '📝 Điền Từ';
    
    let sourceQuestions = [];
    if (gameState.customQuestions && gameState.customQuestions.length > 0) {
        sourceQuestions = gameState.customQuestions;
    } else if (gameState.customWords && gameState.customWords.length > 0) {
        // Nếu giáo viên chọn từ có sẵn trong Unit cho Part Điền Từ, tự sinh câu hỏi từ danh sách từ đã chọn!
        sourceQuestions = buildFillBlankQuestionsFromWords(gameState.customWords);
    } else {
        const catWords = getWordsForCategorySpec(gameState.category);
        if (gameState.isTeachingMode && catWords.length > 0) {
            sourceQuestions = buildFillBlankQuestionsFromWords(catWords);
        } else {
            sourceQuestions = FILL_BLANK_DATA;
        }
    }

    if (!sourceQuestions || sourceQuestions.length === 0) {
        sourceQuestions = [
            { sentence: 'The ___ is playing with a ball.', answer: 'cat', options: ['cat', 'dog', 'fish', 'bird'], hint: 'Con mèo 🐱' },
            { sentence: 'I eat an ___ every day.', answer: 'apple', options: ['apple', 'orange', 'banana', 'lemon'], hint: 'Quả táo 🍎' }
        ];
    }
    const questions = shuffle([...sourceQuestions]).slice(0, Math.min(8, sourceQuestions.length));
    gameState.totalQuestions = questions.length;
    gameState.timer = 120;
    let currentQIndex = 0;
    let currentShuffledOptions = [];

    function showQuestion(index) {
        if (gameState.isEnded) return;
        if (index >= questions.length) {
            endGame();
            return;
        }

        const q = questions[index];
        currentShuffledOptions = shuffle([...(q.options || [])].map(o => String(o).trim()).filter(Boolean));
        const safeSentenceHtml = escapeHtml(q.sentence).replace('___', `<span class="fillblank-blank" id="blankSlot">___</span>`);

        container.innerHTML = `
            <div class="fillblank-game">
                <div class="fillblank-sentence">
                    ${safeSentenceHtml}
                </div>
                <div class="fillblank-hint">${escapeHtml(q.hint || '')}</div>
                <div class="fillblank-options">
                    ${currentShuffledOptions.map((opt, optIdx) => `
                        <button class="fillblank-option" data-opt-idx="${optIdx}" onclick="selectFillBlankByIdx(this, ${optIdx})">
                            ${escapeHtml(opt)}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    window.selectFillBlankByIdx = function(btn, optIdx) {
        if (gameState.isEnded) return;
        const q = questions[currentQIndex];
        if (!q) return;
        const selected = currentShuffledOptions[optIdx] || '';
        window.selectFillBlankOption(btn, selected, q.answer);
    };

    window.selectFillBlankOption = function(btn, selected, correct) {
        if (gameState.isEnded) return;
        if (window.soundEngine) window.soundEngine.playSfx('pop');
        const options = container.querySelectorAll('.fillblank-option');
        options.forEach(o => o.style.pointerEvents = 'none');

        const blank = document.getElementById('blankSlot');
        if (blank) {
            blank.textContent = selected;
            blank.classList.add('filled');
        }

        const isCorrect = (String(selected).trim().toLowerCase() === String(correct).trim().toLowerCase());

        if (isCorrect) {
            btn.classList.add('correct');
            if (blank) blank.classList.add('correct');
            showFeedback(true);
        } else {
            btn.classList.add('wrong');
            if (blank) blank.classList.add('wrong');
            options.forEach(o => {
                if (o.textContent.trim().toLowerCase() === String(correct).trim().toLowerCase()) {
                    o.classList.add('correct');
                }
            });
            showFeedback(false, { en: correct, vi: 'Đáp án đúng' });
        }

        gameState.currentQuestion++;
        updateGameUI();
        currentQIndex++;
        setTimeout(() => {
            if (!gameState.isEnded) showQuestion(currentQIndex);
        }, 1200);
    };

    showQuestion(0);
    startTimer();
    updateGameUI();
}

// ===== GAME 6: Word Catcher =====
function initWordCatcher() {
    const container = document.getElementById('gameplayContainer');
    document.getElementById('gameplayTitle').textContent = '🎮 Bắt Từ';
    
    gameState.totalQuestions = 10;
    gameState.timer = 60;
    let caughtCount = 0;
    let activeWords = [];

    function getAvailableWords() {
        if (gameState.customWords && gameState.customWords.length > 0) {
            return gameState.customWords;
        }
        return getWordsForCategorySpec(gameState.category);
    }

    function getTargetWord() {
        const words = getAvailableWords();
        return shuffle(words)[0];
    }

    function startCatcherGame() {
        let currentTarget = getTargetWord();
        const availableWords = getAvailableWords();
        if (!currentTarget) return;

        function updateTargetPrompt() {
            const promptEl = container.querySelector('.wordcatcher-prompt');
            if (promptEl && currentTarget) {
                promptEl.innerHTML = `Bắt từ: <span class="target-word bounce-pop">${currentTarget.emoji || '⭐'} ${escapeHtml(currentTarget.vi)}</span>`;
            }
        }
        
        container.innerHTML = `
            <div class="wordcatcher-game" id="catcherArea">
                <div class="wordcatcher-prompt">
                    Bắt từ: <span class="target-word">${currentTarget.emoji || '⭐'} ${escapeHtml(currentTarget.vi)}</span>
                </div>
                <div class="wordcatcher-clouds">
                    <span class="cloud" style="top: 10px; left: 10%; animation-delay: 0s;">☁️</span>
                    <span class="cloud" style="top: 30px; left: 50%; animation-delay: 5s;">☁️</span>
                    <span class="cloud" style="top: 15px; left: 80%; animation-delay: 10s;">☁️</span>
                </div>
            </div>
        `;

        const catcherArea = document.getElementById('catcherArea');
        
        function spawnWord() {
            if (gameState.isEnded || gameState.timer <= 0 || caughtCount >= gameState.totalQuestions) return;

            const isTarget = Math.random() < 0.4;
            let otherWords = availableWords.filter(w => w.en.toLowerCase() !== currentTarget.en.toLowerCase());
            if (otherWords.length === 0) {
                otherWords = Object.values(VOCABULARY).flat().filter(w => w.en.toLowerCase() !== currentTarget.en.toLowerCase());
            }
            const word = isTarget || otherWords.length === 0 ? currentTarget : shuffle(otherWords)[0];
            
            const fallingWord = document.createElement('div');
            fallingWord.className = 'falling-word';
            fallingWord.textContent = word.en;

            const safeWidth = Math.max(300, (catcherArea ? catcherArea.clientWidth : 320) || 320);
            const maxLeft = Math.max(20, safeWidth - 110);
            const leftPos = Math.floor(10 + Math.random() * maxLeft);
            fallingWord.style.left = leftPos + 'px';
            fallingWord.style.setProperty('--fall-duration', (3 + Math.random() * 2.5) + 's');
            
            fallingWord.onclick = function() {
                if (gameState.isEnded || gameState.timer <= 0 || caughtCount >= gameState.totalQuestions) return;
                if (fallingWord.classList.contains('clicked')) return;
                fallingWord.classList.add('clicked');

                if (word.en.toLowerCase() === currentTarget.en.toLowerCase()) {
                    fallingWord.classList.add('correct-catch');

                    const floatScore = document.createElement('div');
                    floatScore.className = 'floating-score-float';
                    floatScore.textContent = '+10 ⭐';
                    floatScore.style.left = fallingWord.style.left;
                    floatScore.style.top = Math.max(10, fallingWord.offsetTop - 20) + 'px';
                    if (catcherArea) catcherArea.appendChild(floatScore);
                    setTimeout(() => { if (floatScore.parentNode) floatScore.remove(); }, 850);

                    showFeedback(true);
                    caughtCount++;
                    gameState.currentQuestion = caughtCount;
                    updateGameUI();

                    if (caughtCount >= gameState.totalQuestions) {
                        stopTimer();
                        setTimeout(() => endGame(), 500);
                    } else {
                        const nextPool = availableWords.filter(w => w.en.toLowerCase() !== currentTarget.en.toLowerCase());
                        currentTarget = nextPool.length > 0 ? shuffle(nextPool)[0] : getTargetWord();
                        updateTargetPrompt();
                    }
                } else {
                    fallingWord.classList.add('wrong-catch');

                    const flopEl = document.createElement('div');
                    flopEl.className = 'floating-score-float';
                    flopEl.style.color = '#FF4757';
                    flopEl.textContent = 'Oops! 🍌';
                    flopEl.style.left = fallingWord.style.left;
                    flopEl.style.top = Math.max(10, fallingWord.offsetTop - 20) + 'px';
                    if (catcherArea) catcherArea.appendChild(flopEl);
                    setTimeout(() => { if (flopEl.parentNode) flopEl.remove(); }, 850);

                    showFeedback(false, currentTarget);
                    updateGameUI();
                }
                setTimeout(() => { if (fallingWord.parentNode) fallingWord.remove(); }, 400);
            };

            if (catcherArea) catcherArea.appendChild(fallingWord);
            activeWords.push(fallingWord);

            setTimeout(() => {
                if (fallingWord.parentNode) fallingWord.remove();
            }, 6000);
        }

        gameState.catcherInterval = setInterval(spawnWord, 1200);
        spawnWord();
    }

    startCatcherGame();
    startTimer();
    updateGameUI();
}

// ===== Start Game Router =====
function startGame(gameId, options = {}) {
    currentGame = gameId;
    if (!options.keepLesson) {
        gameState.isTeachingMode = false;
        gameState.customWords = null;
        gameState.customQuestions = null;
        gameState.unitWords = null;
        gameState.currentUnitId = null;
        gameState.currentPartId = null;
        gameState.currentPart = null;
    }
    resetGameState();
    showPage('gameplay');

    if (window.soundEngine && typeof window.soundEngine.startBgm === 'function') {
        window.soundEngine.startBgm(gameId);
    }
    if (typeof updateBgmUI === 'function' && window.soundEngine) {
        updateBgmUI(window.soundEngine.musicEnabled);
    }

    setTimeout(() => {
        if (gameState.isEnded) return;
        switch(gameId) {
            case 'wordmatch': initWordMatch(); break;
            case 'spelling': initSpelling(); break;
            case 'scramble': initScramble(); break;
            case 'flashcards': initFlashcards(); break;
            case 'fillblank': initFillBlank(); break;
            case 'wordcatcher': initWordCatcher(); break;
            default: initWordMatch();
        }
    }, 300);
}
