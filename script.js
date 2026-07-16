// ========================================
// 掛け算トランプバトル - ゲームロジック
// ========================================

const gameState = {
    currentTurn: 1,
    maxTurns: 7,
    playerScore: 0,
    cpuScore: 0,
    playerHand: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    cpuHand: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    cpuDifficulty: 'logical',
    soundEnabled: true,
    turnActive: false,
    multiplierCard1: null,
    multiplierCard2: null,
    turnMultiplierScore: 0,
    playerSelectedCard: null,
    cpuSelectedCard: null
};

let synth = null;
let polySynth = null;

function initAudio() {
    if (!synth) {
        synth = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.04, decay: 0.15, sustain: 0.2, release: 0.6 }
        }).toDestination();

        polySynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'sine' },
            envelope: { attack: 0.08, decay: 0.2, sustain: 0.3, release: 0.8 }
        }).toDestination();

        synth.volume.value = -12;
        polySynth.volume.value = -16;
    }
}

function playSound(type) {
    if (!gameState.soundEnabled) return;
    initAudio();
    try {
        if (Tone.context.state !== 'running') {
            Tone.context.resume();
        }

        const now = Tone.now();
        if (type === 'click') {
            synth.triggerAttackRelease('C5', '16n', now);
        } else if (type === 'draw') {
            synth.triggerAttackRelease('G4', '8n', now);
            synth.triggerAttackRelease('C5', '8n', now + 0.12);
        } else if (type === 'select') {
            synth.triggerAttackRelease('D5', '16n', now);
        } else if (type === 'win') {
            polySynth.triggerAttackRelease(['C5', 'E5', 'G5'], '4n', now);
        } else if (type === 'lose') {
            synth.triggerAttackRelease('A3', '4n', now);
            synth.triggerAttackRelease('F3', '2n', now + 0.15);
        } else if (type === 'draw_turn') {
            synth.triggerAttackRelease('G3', '4n', now);
        } else if (type === 'gameover_win') {
            const notes = ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6'];
            notes.forEach((note, i) => {
                synth.triggerAttackRelease(note, '8n', now + i * 0.1);
            });
        } else if (type === 'gameover_lose') {
            const notes = ['C4', 'B3', 'A3', 'G3', 'F3', 'E3', 'D3'];
            notes.forEach((note, i) => {
                synth.triggerAttackRelease(note, '8n', now + i * 0.1);
            });
        }
    } catch (error) {
        console.log('Audio blocked', error);
    }
}

function syncSoundUI() {
    const setupStatusText = document.getElementById('setupSoundStatusText');
    const setupIcon = document.getElementById('setupSoundIcon');
    const playIcon = document.getElementById('playSoundIcon');

    if (gameState.soundEnabled) {
        setupStatusText.innerText = 'ON';
        setupStatusText.className = 'text-emerald-400 font-bold';
        setupIcon.className = 'fa-solid fa-volume-high text-indigo-400';
        playIcon.className = 'fa-solid fa-volume-high';
    } else {
        setupStatusText.innerText = 'OFF';
        setupStatusText.className = 'text-slate-500 font-bold';
        setupIcon.className = 'fa-solid fa-volume-xmark text-slate-500';
        playIcon.className = 'fa-solid fa-volume-xmark';
    }
}

function toggleSoundSetup() {
    gameState.soundEnabled = !gameState.soundEnabled;
    syncSoundUI();
    if (gameState.soundEnabled) playSound('click');
}

function toggleMute() {
    gameState.soundEnabled = !gameState.soundEnabled;
    syncSoundUI();
    if (gameState.soundEnabled) playSound('click');
}

function setDifficulty(diff) {
    playSound('click');
    gameState.cpuDifficulty = diff;

    const opts = {
        random: { btn: document.getElementById('optRandom'), ind: document.getElementById('indicatorRandom') },
        logical: { btn: document.getElementById('optLogical'), ind: document.getElementById('indicatorLogical') },
        tactical: { btn: document.getElementById('optTactical'), ind: document.getElementById('indicatorTactical') }
    };

    Object.keys(opts).forEach((key) => {
        const isTarget = key === diff;
        const o = opts[key];

        if (isTarget) {
            o.btn.className = 'w-full p-3 text-left rounded-xl border-2 border-indigo-500 bg-indigo-950/20 transition flex items-start gap-3';
            o.ind.innerHTML = '<i class="fa-solid fa-circle"></i>';
            o.ind.className = 'mt-1 flex items-center justify-center w-5 h-5 rounded-full border-2 border-indigo-500 bg-slate-900 text-[10px] text-indigo-400';
        } else {
            o.btn.className = 'w-full p-3 text-left rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-800/50 transition flex items-start gap-3';
            o.ind.innerHTML = '<i class="fa-solid fa-circle text-transparent"></i>';
            o.ind.className = 'mt-1 flex items-center justify-center w-5 h-5 rounded-full border border-slate-700 bg-slate-900 text-[10px]';
        }
    });
}

function startGame() {
    playSound('click');

    const badge = document.getElementById('currentDiffBadge');
    if (gameState.cpuDifficulty === 'random') {
        badge.innerText = 'CPU: ランダム';
        badge.className = 'text-[10px] md:text-xs font-bold px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-full text-slate-400';
    } else if (gameState.cpuDifficulty === 'logical') {
        badge.innerText = 'CPU: ロジカル';
        badge.className = 'text-[10px] md:text-xs font-bold px-2.5 py-1 bg-yellow-950/30 border border-yellow-800/30 rounded-full text-yellow-400';
    } else {
        badge.innerText = 'CPU: タクティカル';
        badge.className = 'text-[10px] md:text-xs font-bold px-2.5 py-1 bg-rose-950/30 border border-rose-800/30 rounded-full text-rose-400';
    }

    document.getElementById('setupScreen').classList.add('hidden');
    document.getElementById('playScreen').classList.remove('hidden');

    resetGameStates();
    setupNewTurn();
}

function returnToSetup() {
    playSound('click');
    document.getElementById('playScreen').classList.add('hidden');
    document.getElementById('gameOverModal').classList.add('hidden', 'opacity-0');
    document.getElementById('gameOverModal').classList.remove('opacity-100');
    document.getElementById('setupScreen').classList.remove('hidden');
}

const suits = [
    { symbol: '♠', name: 'spade', color: 'black', isPositive: true },
    { symbol: '♣', name: 'club', color: 'black', isPositive: true },
    { symbol: '♥', name: 'heart', color: 'red', isPositive: false },
    { symbol: '♦', name: 'diamond', color: 'red', isPositive: false }
];

function drawCard() {
    const suit = suits[Math.floor(Math.random() * suits.length)];
    const rank = Math.floor(Math.random() * 10) + 1;
    return {
        suit: suit,
        rank: rank,
        value: suit.isPositive ? rank : -rank
    };
}

function renderCardHTML(cardObj, frontEl) {
    const isRed = cardObj.suit.color === 'red';
    const textColor = isRed ? 'text-rose-600' : 'text-slate-900';
    const displayRank = cardObj.rank === 1 ? 'A' : cardObj.rank;
    const textSign = cardObj.value > 0 ? `+${cardObj.rank}` : `-${cardObj.rank}`;

    frontEl.className = `card-front flex flex-col justify-between p-1.5 sm:p-2 rounded-xl bg-white ${textColor} border-2 ${isRed ? 'border-rose-200' : 'border-slate-200'} h-full w-full`;
    frontEl.innerHTML = `
        <div class="flex justify-between items-center w-full leading-none">
            <span class="text-[10px] sm:text-xs font-black">${displayRank}</span>
            <span class="text-[7px] sm:text-[9px] font-bold">${cardObj.value > 0 ? '(+)' : '(-)'}</span>
        </div>
        <div class="text-center my-auto flex flex-col items-center justify-center leading-none">
            <span class="text-xl sm:text-3xl font-black">${cardObj.suit.symbol}</span>
            <span class="text-[9px] sm:text-[11px] font-bold tracking-tight mt-0.5 sm:mt-1">${textSign}</span>
        </div>
        <div class="flex justify-between items-center w-full rotate-180 leading-none">
            <span class="text-[10px] sm:text-xs font-black">${displayRank}</span>
            <span class="text-[7px] sm:text-[9px] font-bold">${cardObj.value > 0 ? '(+)' : '(-)'}</span>
        </div>
    `;
}

function renderPokerCardHTML(rank, frontEl, forceColor) {
    const displayRank = rank === 1 ? 'A' : rank === 11 ? 'J' : rank === 12 ? 'Q' : rank === 13 ? 'K' : rank;
    const isRed = forceColor === 'red';
    const suitSymbol = isRed ? '♥' : '♠';
    const textColor = isRed ? 'text-rose-600' : 'text-slate-900';
    const borderColor = isRed ? 'border-rose-200' : 'border-slate-200';

    frontEl.className = `card-front flex flex-col justify-between p-1.5 sm:p-2 rounded-xl bg-white ${textColor} border-2 ${borderColor} h-full w-full`;
    frontEl.innerHTML = `
        <div class="flex justify-between items-center w-full leading-none">
            <span class="text-[10px] sm:text-xs font-black">${displayRank}</span>
            <span class="text-[7px] sm:text-[9px] font-bold">${suitSymbol}</span>
        </div>
        <div class="text-center my-auto flex flex-col items-center justify-center leading-none">
            <span class="text-xl sm:text-2xl font-black">${displayRank}</span>
            <span class="text-[10px] sm:text-xs font-medium mt-0.5">${suitSymbol}</span>
        </div>
        <div class="flex justify-between items-center w-full rotate-180 leading-none">
            <span class="text-[10px] sm:text-xs font-black">${displayRank}</span>
            <span class="text-[7px] sm:text-[9px] font-bold">${suitSymbol}</span>
        </div>
    `;
}

function setupNewTurn() {
    if (gameState.currentTurn > gameState.maxTurns) {
        endGame();
        return;
    }

    gameState.turnActive = true;
    gameState.playerSelectedCard = null;
    gameState.cpuSelectedCard = null;

    document.getElementById('turnIndicator').innerText = `Turn ${gameState.currentTurn} / ${gameState.maxTurns}`;
    updateProgressDots();

    const pCard = document.getElementById('battlePlayerCard');
    const cCard = document.getElementById('battleCpuCard');
    pCard.classList.remove('card-flipped');
    cCard.classList.remove('card-flipped');

    document.getElementById('battlePlayerCardFront').innerHTML = '';
    document.getElementById('battleCpuCardFront').innerHTML = '';
    document.getElementById('cpuCardLabel').innerText = '';
    document.getElementById('playerCardLabel').innerText = '';

    const overlay = document.getElementById('battleResultOverlay');
    overlay.classList.add('hidden', 'opacity-0');
    overlay.classList.remove('opacity-100');

    gameState.multiplierCard1 = drawCard();
    gameState.multiplierCard2 = drawCard();
    gameState.turnMultiplierScore = gameState.multiplierCard1.value * gameState.multiplierCard2.value;

    setTimeout(() => { playSound('draw'); }, 100);

    const tc1 = document.getElementById('targetCard1');
    const tc2 = document.getElementById('targetCard2');
    tc1.classList.remove('card-flipped');
    tc2.classList.remove('card-flipped');

    document.getElementById('targetCard1Front').innerHTML = '';
    document.getElementById('targetCard2Front').innerHTML = '';
    document.getElementById('mathEquation').innerText = '山札をめくっています...';
    document.getElementById('turnScoreBadge').innerText = '0';
    document.getElementById('turnScoreBadge').className = 'text-2xl md:text-4xl font-black tracking-tight drop-shadow transition-all duration-300';
    document.getElementById('scoreLabel').innerHTML = '';

    renderCardHTML(gameState.multiplierCard1, document.getElementById('targetCard1Front'));
    renderCardHTML(gameState.multiplierCard2, document.getElementById('targetCard2Front'));

    setTimeout(() => {
        tc1.classList.add('card-flipped');
        playSound('select');
    }, 450);

    setTimeout(() => {
        tc2.classList.add('card-flipped');
        playSound('select');
        displayEquationResults();
    }, 850);

    cpuAnalyzeDecision();
    renderHandDrawer();
}

function displayEquationResults() {
    const v1 = gameState.multiplierCard1.value;
    const v2 = gameState.multiplierCard2.value;
    const sign1 = v1 > 0 ? '+' : '';
    const sign2 = v2 > 0 ? '+' : '';

    const eqDiv = document.getElementById('mathEquation');
    eqDiv.innerHTML = `
        <span class="${v1 > 0 ? 'text-emerald-400' : 'text-rose-400'}">(${sign1}${v1})</span>
        <span class="mx-1 text-slate-500">×</span>
        <span class="${v2 > 0 ? 'text-emerald-400' : 'text-rose-400'}">(${sign2}${v2})</span>
        <span class="mx-1.5 text-slate-400">=</span>
        <span class="${gameState.turnMultiplierScore >= 0 ? 'text-emerald-400' : 'text-rose-400'} font-black">
            ${gameState.turnMultiplierScore > 0 ? '+' : ''}${gameState.turnMultiplierScore}
        </span>
    `;

    const badge = document.getElementById('turnScoreBadge');
    const label = document.getElementById('scoreLabel');

    badge.innerText = `${gameState.turnMultiplierScore > 0 ? '+' : ''}${gameState.turnMultiplierScore} 点`;

    if (gameState.turnMultiplierScore > 0) {
        badge.className = 'text-2xl md:text-4xl font-black tracking-tight drop-shadow text-emerald-400 pulse-active';
        label.innerHTML = `
            <span class="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2.5 py-0.5 rounded-full text-[10px]">
                プラス得点（勝って手に入れよう！）
            </span>
        `;
    } else if (gameState.turnMultiplierScore < 0) {
        badge.className = 'text-2xl md:text-4xl font-black tracking-tight drop-shadow text-rose-400 pulse-active';
        label.innerHTML = `
            <span class="inline-flex items-center gap-1 text-rose-400 bg-rose-950/40 border border-rose-900/30 px-2.5 py-0.5 rounded-full text-[10px]">
                マイナス得点（負けて相手に押し付けよう！）
            </span>
        `;
    } else {
        badge.className = 'text-2xl md:text-4xl font-black tracking-tight drop-shadow text-slate-400';
        label.innerHTML = `
            <span class="inline-flex items-center gap-1 text-slate-400 bg-slate-900 border border-slate-700 px-2.5 py-0.5 rounded-full text-[10px]">
                引き分け（スコア変動なし）
            </span>
        `;
    }

    updateCpuReactionDialogue();
}

function cpuAnalyzeDecision() {
    if (gameState.cpuHand.length === 0) return;

    const score = gameState.turnMultiplierScore;
    let index = 0;

    if (gameState.cpuDifficulty === 'random') {
        index = Math.floor(Math.random() * gameState.cpuHand.length);
    } else if (gameState.cpuDifficulty === 'logical') {
        if (score > 0) {
            index = gameState.cpuHand.length - 1;
        } else if (score < 0) {
            index = 0;
        } else {
            index = Math.floor(gameState.cpuHand.length / 2);
        }
    } else if (gameState.cpuDifficulty === 'tactical') {
        const sorted = [...gameState.cpuHand].sort((a, b) => a - b);

        if (score === 0) {
            // 0点ターンは中盤カードを捨てる
            index = gameState.cpuHand.indexOf(sorted[Math.floor(sorted.length / 2)]);
        } else if (score > 0) {
            if (score >= 45) {
                index = gameState.cpuHand.indexOf(sorted[sorted.length - 1]);
            } else if (score >= 15) {
                const val = sorted[Math.floor(sorted.length * 0.75)] || sorted[sorted.length - 1];
                index = gameState.cpuHand.indexOf(val);
            } else {
                const val = sorted[Math.floor(sorted.length * 0.3)] || sorted[0];
                index = gameState.cpuHand.indexOf(val);
            }
        } else {
            const abs = Math.abs(score);
            if (abs >= 45) {
                index = gameState.cpuHand.indexOf(sorted[0]);
            } else if (abs >= 15) {
                const val = sorted[Math.min(1, sorted.length - 1)];
                index = gameState.cpuHand.indexOf(val);
            } else {
                const val = sorted[Math.floor(sorted.length * 0.4)] || sorted[0];
                index = gameState.cpuHand.indexOf(val);
            }
        }
    }

    gameState.cpuSelectedCard = gameState.cpuHand[index];
    document.getElementById('cpuHandEstimate').innerText = `手札残り${gameState.cpuHand.length}枚`;
}

function updateCpuReactionDialogue() {
    const text = document.getElementById('cpuThoughtText');
    const score = gameState.turnMultiplierScore;
    const diff = gameState.cpuDifficulty;

    if (diff === 'random') {
        text.innerText = '「何を出そうかな〜？完全にサイコロ振って決めてるよ！」';
    } else if (diff === 'logical') {
        if (score > 0) {
            text.innerText = '「プラスの得点だ！ボクの手札の中で一番強いヤツで勝ちを狙いに行くよ。」';
        } else if (score < 0) {
            text.innerText = '「マイナス点だね。キミに赤字を押し付けたいから、一番弱いトランプを出すよ！」';
        } else {
            text.innerText = '「得点0か。持て余してる適当なカードを減らすタイミングだね。」';
        }
    } else if (diff === 'tactical') {
        if (score === 0) {
            text.innerText = '「得点0か。温存したいカード以外を捨てておこう。」';
        } else if (score > 0) {
            if (score >= 45) {
                text.innerText = `「+${score}点は激アツ！ボクの最強トランプを切るタイミングだ。負けないよ！」`;
            } else {
                text.innerText = '「プラスの得点だけど、キミが強いカードを切ってくれるならボクは温存して諦めてもいいかな？」';
            }
        } else {
            const abs = Math.abs(score);
            if (abs >= 45) {
                text.innerText = `「うわっ、${score}点はヤバすぎる！絶対に勝たないように最弱カードを出させてもらうよ。」`;
            } else {
                text.innerText = '「ちょっとした減点だね。お互いに弱カードを読み合う心理戦の始まりだね。」';
            }
        }
    }
}

function handleHandClick(rank) {
    if (!gameState.turnActive || gameState.playerSelectedCard !== null) return;

    gameState.playerSelectedCard = rank;
    playSound('select');

    renderPokerCardHTML(rank, document.getElementById('battlePlayerCardFront'), 'black');
    renderHandDrawer();
    triggerBattleResolve();
}

function triggerBattleResolve() {
    gameState.turnActive = false;

    setTimeout(() => {
        document.getElementById('battlePlayerCard').classList.add('card-flipped');
        playSound('draw');
        document.getElementById('playerCardLabel').innerText = `あなた: ${gameState.playerSelectedCard}`;
    }, 400);

    setTimeout(() => {
        renderPokerCardHTML(gameState.cpuSelectedCard, document.getElementById('battleCpuCardFront'), 'red');
        document.getElementById('battleCpuCard').classList.add('card-flipped');
        playSound('draw');
        document.getElementById('cpuCardLabel').innerText = `CPU: ${gameState.cpuSelectedCard}`;
    }, 800);

    setTimeout(() => {
        evaluateBattleResults();
    }, 1500);
}

function evaluateBattleResults() {
    const p = gameState.playerSelectedCard;
    const c = gameState.cpuSelectedCard;
    const score = gameState.turnMultiplierScore;

    let winner = '';
    let resText = '';
    let descText = '';

    if (p > c) {
        winner = 'player';
    } else if (c > p) {
        winner = 'cpu';
    } else {
        winner = 'draw';
    }

    if (winner === 'draw') {
        resText = '引き分け（消滅）';
        descText = `二人ともトランプ「${p}」を出したため引き分けです！得点（${score > 0 ? '+' : ''}${score}点）は消滅しました。`;
        playSound('draw_turn');
    } else if (score > 0) {
        if (winner === 'player') {
            gameState.playerScore += score;
            resText = 'あなたの勝利！';
            descText = `カード勝負（${p} vs ${c}）で勝ちました！ プラス得点 <strong class="text-emerald-400">+${score} 点</strong> を獲得！`;
            playSound('win');
            animateScoreChange('player', score);
        } else {
            gameState.cpuScore += score;
            resText = 'CPUの勝利...';
            descText = `カード勝負（${p} vs ${c}）で負けました。 プラス得点 <strong class="text-rose-400">+${score} 点</strong> がCPUに渡りました。`;
            playSound('lose');
            animateScoreChange('cpu', score);
        }
    } else if (score < 0) {
        if (winner === 'player') {
            gameState.playerScore += score;
            resText = '押し付け失敗！';
            descText = `カード勝負（${p} vs ${c}）で勝ってしまったため、マイナス得点 <strong class="text-rose-400">${score} 点</strong> を受け取ってしまいました。`;
            playSound('lose');
            animateScoreChange('player', score);
        } else {
            gameState.cpuScore += score;
            resText = '押し付け成功！';
            descText = `カード勝負（${p} vs ${c}）であえて負けたため、マイナス得点 <strong class="text-emerald-400">${score} 点</strong> をCPUに押し付けました！`;
            playSound('win');
            animateScoreChange('cpu', score);
        }
    } else {
        resText = '得点なし';
        descText = 'このターンの掛け算は 0 です。スコアは双方変動しません。';
        playSound('draw_turn');
    }

    gameState.playerHand = gameState.playerHand.filter((val) => val !== p);
    gameState.cpuHand = gameState.cpuHand.filter((val) => val !== c);

    document.getElementById('playerScore').innerText = gameState.playerScore;
    document.getElementById('cpuScore').innerText = gameState.cpuScore;
    document.getElementById('cpuHandEstimate').innerText = `手札残り${gameState.cpuHand.length}枚`;

    document.getElementById('battleResultText').innerText = resText;
    document.getElementById('battleResultDetail').innerHTML = descText;

    const overlay = document.getElementById('battleResultOverlay');
    overlay.classList.remove('hidden');
    setTimeout(() => { overlay.classList.add('opacity-100'); }, 10);

    // 最終ターンなら「結果を見る」にボタン文言を変更
    const nextBtn = document.getElementById('nextTurnBtn');
    if (gameState.currentTurn >= gameState.maxTurns) {
        nextBtn.querySelector('span').innerText = '結果を見る';
    } else {
        nextBtn.querySelector('span').innerText = '次のターンへ';
    }
}

function animateScoreChange(target, score) {
    const block = target === 'player'
        ? document.getElementById('playerScoreCard')
        : document.getElementById('cpuScoreCard');
    const visualColorClass = score > 0 ? 'bg-emerald-950/40' : 'bg-rose-950/40';

    block.classList.add(visualColorClass);
    setTimeout(() => {
        block.classList.remove(visualColorClass);
    }, 1000);
}

function nextTurn() {
    playSound('click');
    gameState.currentTurn += 1;

    if (gameState.currentTurn > gameState.maxTurns) {
        endGame();
    } else {
        setupNewTurn();
    }
}

function renderHandDrawer() {
    const container = document.getElementById('playerHandContainer');
    container.innerHTML = '';

    const min = gameState.playerHand.length > 0 ? Math.min(...gameState.playerHand) : '-';
    const max = gameState.playerHand.length > 0 ? Math.max(...gameState.playerHand) : '-';

    document.getElementById('remainingHandCount').innerText = gameState.playerHand.length;
    document.getElementById('highestHandCard').innerText = max;
    document.getElementById('lowestHandCard').innerText = min;

    gameState.playerHand.forEach((rank) => {
        const isSelected = gameState.playerSelectedCard === rank;
        const displayRank = rank === 1 ? 'A' : rank === 11 ? 'J' : rank === 12 ? 'Q' : rank === 13 ? 'K' : rank;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.onclick = () => handleHandClick(rank);
        btn.disabled = gameState.playerSelectedCard !== null;
        btn.setAttribute('aria-label', `カード ${displayRank}`);

        let cardStyle = 'trump-card-hand bg-white border border-slate-300 rounded-lg flex flex-col justify-between p-1 text-slate-800 shadow hover:shadow-lg hover:-translate-y-1 transition-all duration-200 shrink-0 font-bold select-none cursor-pointer';

        if (isSelected) {
            cardStyle = 'trump-card-hand bg-indigo-950 border border-indigo-400 rounded-lg flex flex-col justify-between p-1 text-indigo-400 shadow-inner scale-95 shrink-0 opacity-40 cursor-not-allowed';
        } else if (gameState.playerSelectedCard !== null) {
            cardStyle = 'trump-card-hand bg-slate-800 border border-slate-700 rounded-lg flex flex-col justify-between p-1 text-slate-600 shrink-0 opacity-30 cursor-not-allowed';
        }

        btn.className = cardStyle;
        btn.innerHTML = `
            <div class="text-left text-[9px] sm:text-[11px] font-black leading-none">${displayRank}</div>
            <div class="text-center text-sm sm:text-base my-auto leading-none">♠</div>
            <div class="text-right text-[9px] sm:text-[11px] font-black leading-none rotate-180">${displayRank}</div>
        `;

        container.appendChild(btn);
    });
}

function updateProgressDots() {
    const container = document.getElementById('turnProgressDots');
    container.innerHTML = '';

    for (let i = 1; i <= gameState.maxTurns; i++) {
        const dot = document.createElement('div');
        dot.className = 'flex-grow h-2 rounded-full transition-all duration-300';

        if (i < gameState.currentTurn) {
            dot.classList.add('bg-slate-700');
        } else if (i === gameState.currentTurn) {
            dot.classList.add('bg-indigo-500', 'shadow-md', 'shadow-indigo-500/50');
        } else {
            // 修正: Tailwindに存在しない bg-slate-850 → bg-slate-800
            dot.classList.add('bg-slate-800');
        }
        container.appendChild(dot);
    }
}

function endGame() {
    document.getElementById('finalPlayerScore').innerText = gameState.playerScore;
    document.getElementById('finalCpuScore').innerText = gameState.cpuScore;

    const title = document.getElementById('gameOverTitle');
    const subtitle = document.getElementById('gameOverSubtitle');
    const icon = document.getElementById('gameOverIcon');

    if (gameState.playerScore > gameState.cpuScore) {
        title.innerText = 'あなたの勝利！';
        subtitle.innerText = '見事なカード選びと駆け引きで、CPUに競り勝ちました！';
        icon.className = 'w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-4xl mb-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 pulse-active';
        icon.innerHTML = '<i class="fa-solid fa-trophy"></i>';
        playSound('gameover_win');
    } else if (gameState.cpuScore > gameState.playerScore) {
        title.innerText = 'CPUの勝利！';
        subtitle.innerText = 'CPUに心理戦で先を越されました。もう一度挑んでみましょう！';
        icon.className = 'w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-4xl mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-400';
        icon.innerHTML = '<i class="fa-solid fa-robot"></i>';
        playSound('gameover_lose');
    } else {
        title.innerText = '引き分け！';
        subtitle.innerText = '完全に同点！紙一重の大激戦でした。';
        icon.className = 'w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-4xl mb-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400';
        icon.innerHTML = '<i class="fa-solid fa-scale-balanced"></i>';
        playSound('draw_turn');
    }

    const modal = document.getElementById('gameOverModal');
    modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.add('opacity-100'); }, 10);
}

function resetGameStates() {
    gameState.currentTurn = 1;
    gameState.playerScore = 0;
    gameState.cpuScore = 0;
    gameState.playerHand = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    gameState.cpuHand = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    gameState.playerSelectedCard = null;
    gameState.cpuSelectedCard = null;
    gameState.turnActive = false;
    gameState.multiplierCard1 = null;
    gameState.multiplierCard2 = null;
    gameState.turnMultiplierScore = 0;

    document.getElementById('playerScore').innerText = '0';
    document.getElementById('cpuScore').innerText = '0';
    document.getElementById('cpuHandEstimate').innerText = '手札残り13枚';
}

function resetGame() {
    playSound('click');
    const modal = document.getElementById('gameOverModal');
    modal.classList.add('opacity-0');
    modal.classList.remove('opacity-100');
    setTimeout(() => {
        modal.classList.add('hidden');
        resetGameStates();
        setupNewTurn();
    }, 300);
}

window.onload = function () {
    updateProgressDots();
};
