// Stato Globale
const state = {
    passengers: [
        { id: 1, name: 'Matteo', emoji: '🧑🏻‍🦱', image: './assets/matteo_cartoon.png', completed: false, missionId: 'quiz' },
        { id: 2, name: 'Valentina', emoji: '👩🏻', image: './assets/valentina_cartoon.png', completed: false, missionId: 'sfogliatelle' },
        { id: 3, name: 'Elena', emoji: '👩🏻', image: './assets/elena_cartoon.png', completed: false, missionId: 'cruciverba' },
        { id: 4, name: 'Carlo', emoji: '🧗‍♂️', image: './assets/carlo_cartoon.png', completed: false, missionId: 'valuta' },
        { id: 5, name: 'Lorenzo', emoji: '🧔🏻‍♂️', image: './assets/lorenzo_cartoon.png', completed: false, missionId: 'placeholder' },
        { id: 6, name: 'Alessandra', emoji: '👩🏻', image: './assets/alessandra_cartoon.png', completed: false, missionId: 'placeholder' },
        { id: 7, name: 'Anna', emoji: '👩🏻', image: './assets/anna_cartoon.png', completed: false, missionId: 'placeholder' },
        { id: 8, name: 'Michele', emoji: '👨🏻', image: './assets/michele_cartoon.png', completed: false, missionId: 'placeholder' }
    ],
    selectedPassengerId: null
};

// Helper per Avatar
function getAvatarHTML(passenger, customStyle = "") {
    if (passenger.image) {
        return `<img src="${passenger.image}" alt="${passenger.name}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; ${customStyle}">`;
    }
    return `<span style="${customStyle}">${passenger.emoji}</span>`;
}

// Referenze DOM
const elements = {
    passengerList: document.getElementById('passenger-list'),
    missionContainer: document.getElementById('mission-container'),
    finalScreen: document.getElementById('final-screen')
};

// Inizializzazione
function init() {
    renderPassengers();

    // Gestione Splash Screen PickMe
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        if (splash) {
            splash.style.opacity = '0';
            setTimeout(() => {
                splash.style.display = 'none';
                document.getElementById('main-app').classList.remove('hidden');
            }, 500); // tempo per la transizione css opacity
        }
    }, 1500);
}

// Rendering lista passeggeri
function renderPassengers() {
    elements.passengerList.innerHTML = '';
    
    // Nel nuovo design PickMe mostriamo tutti i passeggeri
    state.passengers.forEach(passenger => {
        const card = document.createElement('div');
        
        let cardClass = 'passenger-card';
        if (state.selectedPassengerId === passenger.id) cardClass += ' active';
        if (passenger.completed) cardClass += ' aboard';
        
        card.className = cardClass;
        
        // Se non è completato, la card è cliccabile e seleziona la missione
        if (!passenger.completed) {
            card.onclick = () => selectPassenger(passenger.id);
        }
        
        card.innerHTML = `
            <div class="p-avatar" style="overflow:hidden;">${getAvatarHTML(passenger)}</div>
            <div class="p-info">
                <div class="p-name">${passenger.name}</div>
                <div class="p-sub">Destinazione: Festa di Laurea 🎓</div>
            </div>
            <div class="p-badge">${passenger.completed ? '✅ Aboard!' : 'PICK ME 🛺'}</div>
        `;
        
        elements.passengerList.appendChild(card);
    });

    // Controllo fine globale
    if (state.passengers.every(p => p.completed)) {
        setTimeout(showFinalScreen, 1000); // 1 sec di delay prima globale
    }
}

// Selezione passeggero
function selectPassenger(id) {
    if (state.selectedPassengerId === id) return; // Già selezionato
    
    state.selectedPassengerId = id;
    renderPassengers(); // Ri-renderizza per aggiornare classe 'active'
    
    const passenger = state.passengers.find(p => p.id === id);
    loadMission(passenger);
}

// ==========================================
// MISSION LOGIC
// ==========================================

// --- QUIZ (Mission 1) ---
const quizData = [
    { text: "Il clacson è uno strumento di cortesia per avvisare di un sorpasso?", correct: true },
    { text: "Se sono in curva in montagna con doppia corsia posso sorpassare?", correct: true },
    { text: "I pullman hanno un limite di velocità di 80 km orari?", correct: false },
    { text: "Se un pedone sta per attraversare devo fermarmi?", correct: false },
    { text: "L'inversione a U può essere eseguita in qualunque posto?", correct: true }
];
let currentQuizIndex = 0;
let quizErrors = 0;

function renderQuiz() {
    const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
    if (!passenger) return;

    if (currentQuizIndex >= quizData.length) {
        // Quiz finito (5 domande)
        // Massimo 1 errore consentito (quindi errori <= 1)
        const passed = quizErrors <= 1;
        
        let title = passed ? "🎉 Patente Ottenuta!" : "😱 Bocciati!";
        let msg = passed 
            ? `Siete un team perfetto! Errori commessi: <strong>${quizErrors}</strong> / 1 max.`
            : `Avete fatto <strong>${quizErrors}</strong> errori (massimo 1 consentito).`;

        showMissionOutro(title, msg, passed, passenger);
        return;
    }

    // Turno: le domande pari (0, 2, 4) sono per Giorgia, le dispari (1, 3) per lo sfidante
    const isGiorgiaTurn = currentQuizIndex % 2 === 0;
    const currentAvatarHTML = isGiorgiaTurn
        ? `<img src="./assets/giorgia_cartoon.png" alt="Giorgia" style="width:70px;height:70px;object-fit:cover;border-radius:50%;border:3px solid var(--color-gold);">` 
        : `<div style="width:70px;height:70px;border-radius:50%;overflow:hidden;display:inline-block;">${getAvatarHTML(passenger)}</div>`;
    const currentName = isGiorgiaTurn ? 'Giorgia' : passenger.name;

    const q = quizData[currentQuizIndex];
    document.getElementById('quiz-content').innerHTML = `
        <div class="quiz-progress">
            <div class="quiz-progress-bar" style="width: ${(currentQuizIndex / quizData.length) * 100}%"></div>
        </div>
        <div class="quiz-turn-indicator" style="text-align:center; margin-bottom:1rem;">
            <div style="margin-bottom:0.5rem;">${currentAvatarHTML}</div>
            <h3 class="cartoon-text" style="color:var(--color-blue); text-shadow:none;">Tocca a ${currentName}!</h3>
        </div>
        <div class="quiz-question-card">
            <div class="quiz-question-text">${q.text}</div>
            <div class="quiz-buttons">
                <button class="btn-tf btn-true" onclick="answerQuiz(true)">VERO</button>
                <button class="btn-tf btn-false" onclick="answerQuiz(false)">FALSO</button>
            </div>
        </div>
    `;
}

function answerQuiz(answer) {
    if (answer !== quizData[currentQuizIndex].correct) {
        quizErrors++;
    }
    currentQuizIndex++;
    renderQuiz();
}

function resetQuiz() {
    currentQuizIndex = 0;
    quizErrors = 0;
    renderQuiz();
}

// --- SFIDA SFOGLIATELLE (Mission 2) ---
function chooseSfogliatella(choice) {
    document.getElementById('sfogliatelle-content').innerHTML = `
        <div style="text-align:center; font-size:4rem; animation:popOut 0.5s reverse;">😋</div>
        <h2 class="cartoon-text" style="color:var(--color-orange); text-align:center;">Ottima scelta! (${choice})</h2>
        <p style="text-align:center; margin-top:1rem;">Hai fatto il pieno di energie per il viaggio.</p>
    `;
    document.getElementById('btn-complete-mission').disabled = false;
}

// --- CRUCIVERBA (Mission 3) ---
// cwSolution è la griglia completa con lettere e spazi
// cwPlaced è la lista di parole posizionate con r, c, d (0=orizzontale, 1=verticale)
const cwSolution = [
    [
        " ",
        " ",
        " ",
        "Z",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        "A",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        "I",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        "N",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        "G",
        "I",
        "O",
        "R",
        "G",
        "I",
        "A",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        "N",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        "G",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        "E",
        "L",
        "N",
        "O",
        "S",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "C",
        " ",
        "E",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "I",
        " ",
        "S",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "O",
        "R",
        "E",
        "C",
        "C",
        "H",
        "I",
        "E",
        " ",
        " ",
        " "
    ],
    [
        "F",
        " ",
        " ",
        "O",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "E",
        " ",
        " ",
        "G",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "C",
        " ",
        " ",
        "E",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        "A",
        " ",
        " ",
        "N",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        "E",
        " ",
        " ",
        " ",
        "B",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        "R",
        " ",
        " ",
        " ",
        "I",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        "F",
        "A",
        "R",
        "N",
        "E",
        "S",
        "I",
        "N",
        "A"
    ],
    [
        " ",
        " ",
        " ",
        " ",
        "U",
        " ",
        " ",
        "C",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        " ",
        "M",
        " ",
        " ",
        "O",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        "T",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        "T",
        " ",
        " ",
        " "
    ],
    [
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        " ",
        "O",
        " ",
        " ",
        " "
    ]
];

// Parole posizionate nella griglia (da cw_data_utf8.json placed array)
const cwPlaced = [
    { word: "FARNESINA", clue: "Mentre a Dubai il tempo passava, lei un aiuto invano cercava. Chiamava Roma per informazioni, ma riceveva solo delusioni. Chissà cosa quell'ente combina, la risposta è...", r: 17, c: 2, d: 0 },
    { word: "BISCOTTO",  clue: "Mentre la glassa decora il Natale, sfoggi il tuo 'level' internazionale. Purtroppo una vittima c'è stata ed è il...", r: 15, c: 7, d: 1 },
    { word: "COGENERA",  clue: "Dopo l'inglese che ti dava pena nera, ad aprile inizia qui la tua carriera. Sette lettere per il luogo che ti aspetta fiera", r: 10, c: 3, d: 1 },
    { word: "ORECCHIE",  clue: "La tua mamma poteva farti alta ma ha deciso di darti proprio delle belle...", r: 10, c: 0, d: 0 },
    { word: "CIOFECA",   clue: "Una cosa che non metteresti mai al collo", r: 8,  c: 0, d: 1 },
    { word: "INGLESE",   clue: "Alle superiori ti faceva penare, verbi e parole da ricordare. Tu dicevi: 'Non fa per me!', ma proprio con lui ti laurei… cos'è?", r: 4,  c: 2, d: 1 },
    { word: "GIORGIA",   clue: "Ammettere uno sbaglio è una brutta bestia, chi è la persona che di più non lo accetta?", r: 4,  c: 1, d: 0 },
    { word: "ZAINO",     clue: "Se ti guardo da dietro si vede solo lui e non te", r: 0,  c: 3, d: 1 },
    { word: "ELNOS",     clue: "Quel posto che assolutamente off limits durante il weekend. Mamma mia quanta gente.", r: 7,  c: 1, d: 0 },
    { word: "RUM",       clue: "Il regalo per tua mamma, scuro e prelibato: una sera a casa tua… l'abbiamo terminato", r: 17, c: 4, d: 1 }
];

// Stato del cruciverba interattivo
let cwActiveClueIndex = 0;    // indice in cwClueList (lista navigabile)
let cwClueList = [];           // array { word, clue, r, c, d, number } ordinato
let cwActiveCells = [];        // celle evidenziate
let cwDirection = 0;           // 0 = orizzontale attivo, 1 = verticale

function buildCwClueList() {
    // costruisce lista con indici numeri in ordine di apparizione (riga per riga, poi colonna)
    let numbered = [];
    const cellNumMap = {};
    let counter = 1;

    // sort placed: prima per riga, poi per colonna
    const sorted = [...cwPlaced].sort((a, b) => a.r !== b.r ? a.r - b.r : a.c - b.c);
    sorted.forEach(p => {
        const key = p.r + '_' + p.c;
        if (!cellNumMap[key]) cellNumMap[key] = counter++;
        numbered.push({ ...p, number: cellNumMap[key] });
    });
    return { clueList: numbered, cellNumMap };
}

function renderCrossword() {
    const { clueList, cellNumMap } = buildCwClueList();
    cwClueList = clueList;
    cwActiveClueIndex = 0;

    const cwContainer = document.getElementById('cw-grid');
    const cols = cwSolution[0].length;
    const rows = cwSolution.length;
    const cellSize = Math.max(22, Math.min(32, Math.floor(270 / cols)));

    cwContainer.innerHTML = '';
    cwContainer.style.gridTemplateColumns = `repeat(${cols}, ${cellSize}px)`;
    cwContainer.style.gridTemplateRows = `repeat(${rows}, ${cellSize}px)`;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const char = cwSolution[r][c];
            if (char === ' ') {
                const blk = document.createElement('div');
                blk.className = 'cw-cell empty';
                blk.style.cssText = `width:${cellSize}px;height:${cellSize}px;`;
                cwContainer.appendChild(blk);
            } else {
                const num = cellNumMap[r + '_' + c];
                const wrapper = document.createElement('div');
                wrapper.className = 'cw-cell-wrapper';
                wrapper.style.cssText = `width:${cellSize}px;height:${cellSize}px;position:relative;`;

                if (num) {
                    const numSpan = document.createElement('span');
                    numSpan.className = 'cw-cell-num';
                    numSpan.textContent = num;
                    wrapper.appendChild(numSpan);
                }

                const inp = document.createElement('input');
                inp.type = 'text';
                inp.className = 'cw-cell input-cell';
                inp.setAttribute('data-r', r);
                inp.setAttribute('data-c', c);
                inp.maxLength = 1;
                inp.style.cssText = `width:${cellSize}px;height:${cellSize}px;font-size:${Math.max(10, cellSize - 12)}px;padding:0;position:absolute;top:0;left:0;`;

                let _cwBackspace = false;
                inp.addEventListener('keydown', function(e) {
                    if (e.key === 'Backspace') {
                        _cwBackspace = true;
                        if (this.value === '') {
                            e.preventDefault();
                            cwRetreatFocus(r, c);
                        }
                        // if value is non-empty, let browser clear it; input event will fire without advancing
                    } else {
                        _cwBackspace = false;
                    }
                });
                inp.addEventListener('input', function() {
                    this.value = this.value.toUpperCase();
                    checkCrossword();
                    // Only auto-advance when actually typing a letter, not when deleting
                    if (!_cwBackspace) {
                        cwAdvanceFocus(r, c);
                    }
                    _cwBackspace = false;
                });
                inp.addEventListener('focus', function() {
                    cwSelectCellClue(r, c);
                });

                wrapper.appendChild(inp);
                cwContainer.appendChild(wrapper);
            }
        }
    }

    cwHighlightClue(0);
    cwUpdateCluePanel();
}

function cwSelectCellClue(r, c) {
    // find clues that pass through this cell
    const matching = cwClueList.filter(cl => {
        if (cl.d === 0) return cl.r === r && c >= cl.c && c < cl.c + cl.word.length;
        else            return cl.c === c && r >= cl.r && r < cl.r + cl.word.length;
    });
    if (matching.length === 0) return;
    // prefer same direction as current, else switch
    const sameDir = matching.find(cl => cl.d === cwDirection);
    const chosen = sameDir || matching[0];
    cwDirection = chosen.d;
    const idx = cwClueList.indexOf(chosen);
    cwActiveClueIndex = idx;
    cwHighlightClue(idx);
    cwUpdateCluePanel();
}

function cwHighlightClue(idx) {
    // remove previous highlights
    document.querySelectorAll('.cw-cell.cw-highlighted, .cw-cell.cw-active').forEach(el => {
        el.classList.remove('cw-highlighted', 'cw-active');
    });
    if (!cwClueList[idx]) return;
    const cl = cwClueList[idx];
    cwActiveCells = [];
    for (let i = 0; i < cl.word.length; i++) {
        const r = cl.d === 0 ? cl.r : cl.r + i;
        const c = cl.d === 0 ? cl.c + i : cl.c;
        const inp = document.querySelector(`.input-cell[data-r="${r}"][data-c="${c}"]`);
        if (inp) {
            inp.classList.add('cw-highlighted');
            cwActiveCells.push(inp);
        }
    }
    // focus first empty cell
    const firstEmpty = cwActiveCells.find(i => !i.value);
    if (firstEmpty) setTimeout(() => firstEmpty.focus(), 50);
    else if (cwActiveCells[0]) setTimeout(() => cwActiveCells[0].focus(), 50);
}

function cwAdvanceFocus(r, c) {
    if (!cwClueList[cwActiveClueIndex]) return;
    const cl = cwClueList[cwActiveClueIndex];
    let nextR, nextC;
    if (cl.d === 0) { nextR = r; nextC = c + 1; }
    else            { nextR = r + 1; nextC = c; }
    const next = document.querySelector(`.input-cell[data-r="${nextR}"][data-c="${nextC}"]`);
    if (next) next.focus();
}

function cwRetreatFocus(r, c) {
    if (!cwClueList[cwActiveClueIndex]) return;
    const cl = cwClueList[cwActiveClueIndex];
    let prevR, prevC;
    if (cl.d === 0) { prevR = r; prevC = c - 1; }
    else            { prevR = r - 1; prevC = c; }
    const prev = document.querySelector(`.input-cell[data-r="${prevR}"][data-c="${prevC}"]`);
    if (prev) { prev.focus(); prev.value = ''; }
}

function cwNavigate(delta) {
    cwActiveClueIndex = (cwActiveClueIndex + delta + cwClueList.length) % cwClueList.length;
    cwDirection = cwClueList[cwActiveClueIndex].d;
    cwHighlightClue(cwActiveClueIndex);
    cwUpdateCluePanel();
}

function cwUpdateCluePanel() {
    const cl = cwClueList[cwActiveClueIndex];
    if (!cl) return;
    const dirLabel = cl.d === 0 ? '↔ ORIZZONTALE' : '↕ VERTICALE';
    const dirColor = cl.d === 0 ? 'var(--color-blue)' : 'var(--color-green)';
    const panel = document.getElementById('cw-clue-panel');
    if (!panel) return;
    panel.innerHTML = `
        <div class="cw-nav-bar">
            <button class="cw-nav-btn" onclick="cwNavigate(-1)">◀</button>
            <div class="cw-clue-display">
                <span class="cw-clue-dir" style="color:${dirColor};">${dirLabel}</span>
                <span class="cw-clue-num">${cl.number}.</span>
                <span class="cw-clue-text">${cl.clue}</span>
            </div>
            <button class="cw-nav-btn" onclick="cwNavigate(1)">▶</button>
        </div>
        <div class="cw-clue-progress">${cwActiveClueIndex + 1} / ${cwClueList.length}</div>
    `;
}

function checkCrossword() {
    const inputs = document.querySelectorAll('.input-cell');
    let allCorrect = true;
    let totalFilled = 0;
    
    inputs.forEach(input => {
        const r = parseInt(input.getAttribute('data-r'));
        const c = parseInt(input.getAttribute('data-c'));
        const expected = cwSolution[r][c];
        if (input.value.toUpperCase() === expected) {
            input.classList.add('correct');
            if (input.value) totalFilled++;
        } else {
            input.classList.remove('correct');
            allCorrect = false;
        }
    });
    
    if (inputs.length > 0 && allCorrect && totalFilled === inputs.length) {
        completaCruciverba();
    }
}

function completaCruciverba() {
    const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
    showMissionOutro("Cruciverba Risolto! 📝", "Avete scovato tutte le parole nascoste insieme!", true, passenger);
}


// --- SFIDA VALUTA (Mission 2) ---
function checkValuta() {
    const euroVal = parseFloat(document.getElementById('euro-val').value);
    const gVal = parseFloat(document.getElementById('sfida-giorgia').value);
    const sVal = parseFloat(document.getElementById('sfida-sfidante').value);
    
    if (isNaN(euroVal) || isNaN(gVal) || isNaN(sVal)) {
        document.getElementById('valuta-result').innerHTML = `<p style="color:red; text-align:center;">Inserisci tutti i valori prima di continuare!</p>`;
        return;
    }
    
    const exchangeRate = 330;
    const correctVal = euroVal * exchangeRate;
    const gDiff = Math.abs(gVal - correctVal);
    const sDiff = Math.abs(sVal - correctVal);
    
    const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
    
    let winText, winIcon;
    const giorgiaAvatarHTML = `<img src="./assets/giorgia_cartoon.png" alt="Giorgia" style="width:50px;height:50px;object-fit:cover;border-radius:50%;vertical-align:middle;border:2px solid gold;">`;
    const sfidanteAvatarHTML = passenger ? `<div style="width:50px;height:50px;display:inline-block;vertical-align:middle;border-radius:50%;overflow:hidden;border:2px solid var(--color-orange);">${getAvatarHTML(passenger)}</div>` : '🏆';
    if (gDiff < sDiff) {
        winText = `Vince Giorgia! ${giorgiaAvatarHTML}`;
        winIcon = '🎉';
    } else if (sDiff < gDiff) {
        winText = `Vince lo Sfidante! ${sfidanteAvatarHTML}`;
        winIcon = '😱';
    } else {
        winText = 'Pareggio Esatto! 🤝';
        winIcon = '🤝';
    }
    
    const detail = `Importo corretto: <strong>${correctVal.toFixed(2)} LKR</strong><br>
        <small style="color:#666;">Errore Giorgia: ${gDiff.toFixed(2)} | Errore Sfidante: ${sDiff.toFixed(2)}</small>`;

    showMissionOutro(`${winIcon} ${winText}`, detail, true, passenger);
}

// --- MISSIONE ZAINO (Mission 3) ---
let zainoTimer = null;
let zainoTimeLeft = 90;

function startZainoMission() {
    zainoTimeLeft = 90;
    const timerDisplay = document.getElementById('zaino-timer');
    if (!timerDisplay) return;

    if (zainoTimer) clearInterval(zainoTimer);

    zainoTimer = setInterval(() => {
        zainoTimeLeft--;
        timerDisplay.innerText = zainoTimeLeft + "s";
        
        if (zainoTimeLeft <= 0) {
            clearInterval(zainoTimer);
            const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
            showMissionOutro("Bocciati! 😱", "Tempo scaduto! Non siete riusciti a preparare gli zaini.", false, passenger);
        }
    }, 1000);
}

function stopZainoTimer() {
    if (zainoTimer) {
        clearInterval(zainoTimer);
        zainoTimer = null;
        if (zainoTimeLeft > 0) {
            const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
            showMissionOutro("Zaini Pronti! 🎒", `Avete impellicolato tutto con ${zainoTimeLeft}s di anticipo!`, true, passenger);
        }
    }
}

// --- MISSIONE REGALO (Mission 8) ---
let regaloTimer = null;
let regaloTimeLeft = 90;

function startRegaloMission() {
    regaloTimeLeft = 90;
    const timerDisplay = document.getElementById('regalo-timer');
    if (!timerDisplay) return;

    if (regaloTimer) clearInterval(regaloTimer);

    regaloTimer = setInterval(() => {
        regaloTimeLeft--;
        timerDisplay.innerText = regaloTimeLeft + "s";
        
        if (regaloTimeLeft <= 0) {
            clearInterval(regaloTimer);
            const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
            showMissionOutro("Bocciati! 😱", "Tempo scaduto! Non siete riusciti a scartare il regalo in tempo.", false, passenger);
        }
    }, 1000);
}

function stopRegaloTimer() {
    if (regaloTimer) {
        clearInterval(regaloTimer);
        regaloTimer = null;
        if (regaloTimeLeft > 0) {
            const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
            showMissionOutro("Regalo Scartato! 🎁", `L'avete aperto con ${regaloTimeLeft}s di anticipo!`, true, passenger);
        }
    }
}

// --- MISSIONE SNACK (Mission 4) ---
let snackState = {
    giorgiaChoice: null,
    sfidanteChoice: null,
    turn: 'giorgia'
};

function pickSnack(side) {
    const status = document.getElementById('snack-status');
    const challenger = state.passengers.find(p => p.id === state.selectedPassengerId);

    if (snackState.turn === 'giorgia') {
        snackState.giorgiaChoice = side;
        document.getElementById(`avatar-${side}`).innerHTML = `<img src="./assets/giorgia_cartoon.png" alt="Giorgia" style="width:40px;height:40px;object-fit:cover;border-radius:50%;">`;
        status.innerText = `Ora tocca a ${challenger.name}!`;
        snackState.turn = 'sfidante';
    } else if (snackState.turn === 'sfidante') {
        if (snackState.giorgiaChoice === side) {
             alert("Snack già scelto! Scegline un altro.");
             return;
        }
        snackState.sfidanteChoice = side;
        document.getElementById(`avatar-${side}`).innerHTML = `<div style="width:40px;height:40px;margin:0 auto;border-radius:50%;overflow:hidden;">${getAvatarHTML(challenger)}</div>`;
        
        // Risultato: Sinistra è piccante
        const spicySide = 'left';
        let winnerMsg = "";
        
        if (snackState.giorgiaChoice === spicySide) {
            winnerMsg = `OH NO! Giorgia ha mangiato piccante! 🌶️ Vince ${challenger.name}!`;
        } else {
            winnerMsg = `OH NO! ${challenger.name} ha mangiato piccante! 🌶️ Vince Giorgia!`;
        }
        
        status.innerHTML = `<h2 class="cartoon-text">${winnerMsg}</h2>`;
        snackState.turn = 'done';
        
        setTimeout(() => {
            showMissionOutro("Sfida Piccante Completata! 🌶️", winnerMsg, true, challenger);
        }, 1500);
    }
}

// --- MISSIONE ELEFANTI (Mission 5) ---
let elephantCount = 0;
function foundElephant() {
    elephantCount++;
    document.getElementById('elephant-counter').innerText = elephantCount;
    
    if (elephantCount >= 5) {
        document.getElementById('elephant-counter-wrap').innerHTML = `<h2 class="cartoon-text text-success">Tutti gli elefanti trovati! 🐘💚</h2>`;
        setTimeout(() => {
            const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
            showMissionOutro("Trovati! 🐘", "Bravissimi, avete visto tutti i 5 elefanti nascosti!", true, passenger);
        }, 1000);
    }
}

// --- MISSIONE SCIMMIA (Mission 6) ---
let scimmieHitStatus = [null, null, null]; // traccia chi ha colpito ciascuna scimmia

function hitScimmia(index, player) {
    if (scimmieHitStatus[index] !== null) return; // Scimmia già colpita
    
    scimmieHitStatus[index] = player;
    const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
    
    // Aggiorna UI scimmia
    const scimmiaDiv = document.getElementById(`scimmia-${index}`);
    scimmiaDiv.innerHTML = `<span style="font-size:4rem; position:absolute;">❌</span><span style="font-size:4rem; opacity:0.3;">🐒</span>`;
    
    // Mostra avatar di chi l'ha colpita
    const clickerDiv = document.getElementById(`scimmia-clicker-${index}`);
    const avatarInner = player === 'giorgia'
        ? `<img src="./assets/giorgia_cartoon.png" alt="Giorgia" style="width:44px;height:44px;object-fit:cover;border-radius:50%;border:2px solid gold;">`
        : `<div style="width:44px;height:44px;margin:0 auto;display:inline-block;vertical-align:middle;border-radius:50%;overflow:hidden;line-height:1;">${getAvatarHTML(passenger)}</div>`;
    clickerDiv.innerHTML = `<div style="animation: bounce 0.5s; display:flex; justify-content:center; align-items:center;">${avatarInner}</div>`;
    
    // Controllo fine partita
    const hitsCount = scimmieHitStatus.filter(x => x !== null).length;
    if (hitsCount === 3) {
        const gHits = scimmieHitStatus.filter(x => x === 'giorgia').length;
        const sHits = scimmieHitStatus.filter(x => x === 'sfidante').length;
        
        const statusDiv = document.getElementById('scimmia-status');
        let title = "Sfida Scimmie Terminata!";
        let msg = "";
        
        if (gHits > sHits) {
            msg = `Giorgia ha colpito più scimmie (${gHits}-val)! Vinci tu! 🎉`;
            statusDiv.innerHTML = `<h2 class="cartoon-text text-success" style="color:var(--color-green);">${msg}</h2>`;
        } else {
            msg = `${passenger.name} ha colpito più scimmie (${sHits}-val)! Vinci tu! 😱`;
            statusDiv.innerHTML = `<h2 class="cartoon-text text-success" style="color:var(--color-orange);">${msg}</h2>`;
        }
        
        setTimeout(() => {
            showMissionOutro(title, msg, true, passenger);
        }, 1500);
    }
}

// --- ORDINE MISSIONI GLOBALE ---
const globalMissionSequence = [
    'quiz',
    'valuta',
    'zaino',
    'snack',
    'elefanti',
    'scimmia',
    'cruciverba',
    'regalo'
];

// ==========================================
// Setup Dettagli Missioni per Intro
const missionDetails = {
    'quiz': { title: 'Quiz Patente del Tuk-Tuk', icon: '🚦', type: 'Collaborazione', class: 'collab', desc: 'Rispondete assieme alle domande! Massimo 1 errore consentito.' },
    'valuta': { title: 'Cambio Valuta (EUR-LKR)', icon: '💱', type: 'Duello', class: 'duel', desc: 'Indovina il tasso di cambio esatto contro lo sfidante!' },
    'zaino': { title: 'Impellicola lo Zaino', icon: '🎒', type: 'Collaborazione', class: 'collab', desc: 'Fermate il timer prima che scada per impellicolare tutto!' },
    'snack': { title: 'Sfida allo Snack Piccante', icon: '🌶️', type: 'Duello', class: 'duel', desc: 'Scegliete uno snack a turno... evitate quello piccante!' },
    'elefanti': { title: 'Trova gli Elefanti!', icon: '🐘', type: 'Collaborazione', class: 'collab', desc: 'Guardatevi attorno e trovate 5 elefanti nascosti.' },
    'scimmia': { title: 'Maledetta Scimmia!', icon: '🐵', type: 'Duello', class: 'duel', desc: 'Sii il più veloce a colpire le scimmie che appaiono!' },
    'cruciverba': { title: 'Il Gran Cruciverba', icon: '📝', type: 'Collaborazione', class: 'collab', desc: 'Giorgia è l\'unica che può aiutarti a risolverlo!' },
    'regalo': { title: 'Scarta il Regalo!', icon: '🎁', type: 'Collaborazione', class: 'collab', desc: 'Aprite il regalo assieme prima che scada il tempo!' },
    'placeholder': { title: 'Missione Segreta', icon: '🛺', type: 'In Arrivo', class: 'collab', desc: 'Missione in fase di caricamento...' }
};

// ==========================================
// Caricamento Missione Intro
function loadMission(passenger) {
    const hadActiveMission = elements.missionContainer.querySelector('#active-mission-wrap') !== null;
    
    elements.missionContainer.innerHTML = ''; // Svuota
    elements.missionContainer.classList.remove('empty-state');
    
    const missionWrap = document.createElement('div');
    missionWrap.id = 'active-mission-wrap';
    missionWrap.className = hadActiveMission ? 'mission-content' : 'mission-content anim-slide-in';
    
    const completedCount = state.passengers.filter(p => p.completed).length;
    let currentMissionId = globalMissionSequence[completedCount] || 'placeholder';
    const detail = missionDetails[currentMissionId];
    
    missionWrap.innerHTML = `
        <div class="mission-intro-screen">
            <div class="intro-icon">${detail.icon}</div>
            <h1 class="intro-title">${detail.title}</h1>
            <div class="intro-type-badge ${detail.class}">${detail.type}</div>
            <p class="intro-desc">${detail.desc}</p>
            <button class="btn-start-mission" onclick="startMission('${currentMissionId}')">INIZIA GIOCO</button>
        </div>
    `;
    
    elements.missionContainer.appendChild(missionWrap);
}

// Avvio Gioco (Passaggio da Intro a Corpo Missione)
function startMission(missionId) {
    const passenger = state.passengers.find(p => p.id === state.selectedPassengerId);
    if(!passenger) return;
    
    const missionWrap = document.getElementById('active-mission-wrap');
    if (!missionWrap) return;

    let missionHTML = '';
    let isMissionDisabled = true;

    const currentMissionId = missionId;

    if (currentMissionId === 'quiz') {
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🚦 Quiz Patente del Tuk-Tuk</div>
            </div>
            <div class="mission-body quiz-container" id="quiz-content">
                <!-- Injected via JS -->
            </div>
        `;
    }
    else if (currentMissionId === 'sfogliatelle') {
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🥐 Sfida Sfogliatelle</div>
            </div>
            <div class="mission-body">
                <p class="cartoon-text" style="color:var(--color-blue); font-size:1.5rem; text-shadow:1px 1px 0 #000;">Quale sfogliatella scegli per il viaggio?</p>
                <div class="sfogliatelle-container" id="sfogliatelle-content">
                    <div class="sfogliatella-card" onclick="chooseSfogliatella('Arancione')">
                        <div class="sfogliatella-img">🥟</div>
                        <div class="sfogliatella-name">Tripla Crema</div>
                    </div>
                    <div class="sfogliatella-card" onclick="chooseSfogliatella('Dorata')">
                        <div class="sfogliatella-img">🥐</div>
                        <div class="sfogliatella-name">Classica Dorata</div>
                    </div>
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'cruciverba') {
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">📝 Il Gran Cruciverba</div>
            </div>
            <div class="mission-body cw-mission-body">
                <p class="cartoon-text" style="color:var(--color-blue); text-shadow:none; text-align:center; font-size:0.95rem; margin-bottom:0.5rem;">📌 Collaborate con Giorgia per risolvere il cruciverba!</p>
                <div class="cw-grid-scroll">
                    <div class="crossword-grid" id="cw-grid"></div>
                </div>
                <div id="cw-clue-panel" class="cw-clue-panel"></div>
                <div id="cw-success-msg"></div>
            </div>
        `;
    }
    else if (currentMissionId === 'valuta') {
        isMissionDisabled = true;
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">💱 Cambio Valuta (EUR-LKR)</div>
            </div>
            <div class="mission-body">
                <div style="text-align:center; margin-bottom:1rem;">
                    <span style="font-size:2.5rem; font-weight:bold;">€ ➔ LKR</span>
                </div>
                <div style="width:100%; max-width:300px; margin-bottom:1.5rem;">
                   <label style="font-weight:bold; display:block; text-align:center;">Inserisci cifra in Euro (€)</label>
                   <input type="number" id="euro-val" style="width:100%; padding:10px; font-size:1.5rem; text-align:center; border:3px solid #000; border-radius:10px;" placeholder="es. 10">
                </div>
                
                <p class="cartoon-text" style="color:var(--color-blue); font-size:1.2rem; text-shadow:none; text-align:center;">
                    Indovinate l'importo corretto in Rupie!
                </p>
                
                <div style="display:flex; gap:1.5rem; margin-top:1rem; width:100%; justify-content:center;">
                    <div style="text-align:center;">
                        <div style="width:60px;height:60px;margin:0 auto 5px;"><img src="./assets/giorgia_cartoon.png" alt="Giorgia" style="width:100%;height:100%;object-fit:cover;border-radius:50%;border:3px solid var(--color-gold);"></div>
                        <label style="display:block; font-weight:bold;">Giorgia</label>
                        <input type="number" id="sfida-giorgia" style="width:120px; padding:10px; font-size:1.2rem; text-align:center; border:3px solid #000; border-radius:10px;" placeholder="LKR">
                    </div>
                    <div style="align-self:center; font-size:2rem; font-weight:bold;">VS</div>
                    <div style="text-align:center;">
                        <div style="width:60px; height:60px; margin:0 auto; margin-bottom:5px; border-radius:50%; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                        <label style="display:block; font-weight:bold;">${passenger.name}</label>
                        <input type="number" id="sfida-sfidante" style="width:120px; padding:10px; font-size:1.2rem; text-align:center; border:3px solid #000; border-radius:10px;" placeholder="LKR">
                    </div>
                </div>
                <button class="complete-btn" style="width:auto; margin-top:2rem; background-color:var(--color-blue);" onclick="checkValuta()">Conferma e Calcola</button>
                <div id="valuta-result" style="margin-top:2rem; width:100%;"></div>
            </div>
        `;
    }
    else if (currentMissionId === 'zaino') {
        isMissionDisabled = true;
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🎒 Impellicola lo Zaino!</div>
            </div>
            <div class="mission-body">
                <div style="font-size:6rem; margin-bottom:1rem;">🎒</div>
                <div id="zaino-status" style="text-align:center;">
                    <p style="font-size:1.5rem; font-weight:bold;">COLLABORAZIONE!</p>
                    <p>Avete 90 secondi per insacchettare gli zaini.</p>
                    <div id="zaino-timer" style="font-size:4rem; color:var(--color-orange); font-weight:bold; margin:1rem 0;">90s</div>
                    <button class="complete-btn" style="background:var(--color-blue);" onclick="stopZainoTimer()">FISSA IL TEMPO! ⏱️</button>
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'snack') {
        isMissionDisabled = true;
        snackState = { giorgiaChoice: null, sfidanteChoice: null, turn: 'giorgia' };
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🌶️ Sfida allo Snack Piccante</div>
            </div>
            <div class="mission-body">
                <h2 id="snack-status" class="cartoon-text" style="color:var(--color-blue); text-shadow:none; margin-bottom:1.5rem; text-align:center;">Tocca a Giorgia scegliere!</h2>
                <div style="display:flex; gap:2rem;">
                    <div style="text-align:center;">
                        <div id="avatar-left" style="height:40px; margin-bottom:5px;"></div>
                        <div class="snack-card" onclick="pickSnack('left')" style="width:120px; height:120px; background:#fff; border:4px solid #000; border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:4rem; cursor:pointer;">🍯</div>
                    </div>
                    <div style="text-align:center;">
                        <div id="avatar-right" style="height:40px; margin-bottom:5px;"></div>
                        <div class="snack-card" onclick="pickSnack('right')" style="width:120px; height:120px; background:#fff; border:4px solid #000; border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:4rem; cursor:pointer;">🍯</div>
                    </div>
                </div>
                <p style="margin-top:2rem; font-style:italic;">Uno dei due è piccantissimo... chi lo troverà?</p>
            </div>
        `;
    }
    else if (currentMissionId === 'elefanti') {
        isMissionDisabled = true;
        elephantCount = 0;
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🐘 Trova gli Elefanti!</div>
            </div>
            <div class="mission-body">
                <p class="cartoon-text" style="color:var(--color-blue); text-shadow:none; text-align:center;">Collaborate per trovare 5 elefanti nascosti nella giungla!</p>
                <div id="elephant-counter-wrap" style="text-align:center; margin-top:2rem;">
                    <div style="font-size:3rem;">Elefanti trovati: <span id="elephant-counter" style="font-weight:bold; color:var(--color-green);">0</span> / 5</div>
                    <div style="font-size:8rem; cursor:pointer; margin-top:1rem; animation: bounce 1.5s infinite;" onclick="foundElephant()">🌳🐘🌳</div>
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'scimmia') {
        isMissionDisabled = true;
        scimmieHitStatus = [null, null, null];
        
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🐵 Maledetta Scimmia!</div>
            </div>
            <div class="mission-body">
                <p class="cartoon-text" style="color:var(--color-blue); text-shadow:none; text-align:center;">Colpisci le scimmie! Chi ne colpisce di più vince!</p>
                
                <div id="scimmia-status" style="display:flex; justify-content:center; align-items:center; margin-bottom:1rem; min-height:30px; gap:8px;">
                    <span style="font-weight:bold; font-size:1.2rem; display:flex; align-items:center; gap:5px;">👸🏻 Giorgia</span> 
                    <span style="font-weight:bold; font-size:1.2rem; margin:0 5px;">VS</span> 
                    <span style="font-weight:bold; font-size:1.2rem; display:flex; align-items:center; gap:5px;"><div style="width:30px;height:30px;border-radius:50%;overflow:hidden;">${getAvatarHTML(passenger)}</div> ${passenger.name}</span>
                </div>

                <div style="display:flex; justify-content:space-between; gap:10px; margin-top:1rem;">
                    ${[0, 1, 2].map(i => `
                        <div style="flex:1; text-align:center; border:2px dashed #ccc; padding:10px; border-radius:10px;">
                            <div id="scimmia-${i}" style="height:80px; display:flex; justify-content:center; align-items:center; position:relative; margin-bottom:10px;">
                                <span style="font-size:4rem;">🐒</span>
                            </div>
                            <!-- Pulsanti chi colpsice -->
                            <div id="scimmia-clicker-${i}" style="height:40px; margin-bottom:10px; display:flex; justify-content:center; align-items:center;">
                                <!-- avatar apparirà qui -->
                            </div>
                            <div style="display:flex; gap:5px; justify-content:center;">
                                <button style="flex:1; padding:5px; font-size:1.5rem; background:var(--color-green); border:2px solid #000; border-radius:5px; cursor:pointer; display:flex; justify-content:center; align-items:center;" onclick="hitScimmia(${i}, 'giorgia')">👸🏻</button>
                                <button style="flex:1; padding:5px; font-size:1.5rem; background:var(--color-orange); border:2px solid #000; border-radius:5px; cursor:pointer; display:flex; justify-content:center; align-items:center;" onclick="hitScimmia(${i}, 'sfidante')"><div style="width:30px;height:30px;pointer-events:none;border-radius:50%;overflow:hidden;">${getAvatarHTML(passenger)}</div></button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'cruciverba') {
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">📝 Il Gran Cruciverba</div>
            </div>
            <div class="mission-body">
                <p class="cartoon-text" style="color:var(--color-blue); text-shadow:none; text-align:center;">Collabora con Giorgia! È l'unica che può aiutarti a risolverlo!</p>
                <div class="crossword-container">
                    <div class="crossword-grid" id="cw-grid"></div>
                    <div class="cw-clues">
                        <h3>Orizzontali</h3>
                        <ul style="font-size: 0.9rem; text-align: left;">
                            <li><b>FARNESINA</b>: Mentre a Dubai il tempo passava, lei un aiuto invano cercava...</li><li><b>ORECCHIE</b>: La tua mamma poteva farti alta... proprio delle belle...</li><li><b>GIORGIA</b>: Ammettere uno sbaglio... persona che non lo accetta</li><li><b>ELNOS</b>: Quel posto off limits durante il weekend...</li>
                        </ul>
                        <h3>Verticali</h3>
                        <ul style="font-size: 0.9rem; text-align: left;">
                            <li><b>BISCOTTO</b>: Mentre la glassa decora il Natale... sfoggi il tuo level...</li><li><b>COGENERA</b>: Dopo l'inglese che ti dava pena nera...</li><li><b>CIOFECA</b>: Una cosa che non metteresti mai al collo</li><li><b>INGLESE</b>: Alle superiori ti faceva penare... proprio con lui ti laurei...</li><li><b>ZAINO</b>: Se ti guardo da dietro si vede solo lui e non te</li><li><b>RUM</b>: Il regalo per tua mamma... terminato</li>
                        </ul>
</div>
                    <div id="cw-success-msg"></div>
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'regalo') {
        isMissionDisabled = true;
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🎁 Scarta il Regalo!</div>
            </div>
            <div class="mission-body">
                <div style="font-size:6rem; margin-bottom:1rem; text-align:center; animation: tuktukRock 0.5s infinite alternate;">🎁</div>
                <div id="regalo-status" style="text-align:center;">
                    <p style="font-size:1.5rem; font-weight:bold;">COLLABORAZIONE!</p>
                    <p>Avete 90 secondi per scartare assieme il regalo.</p>
                    <div id="regalo-timer" style="font-size:4rem; color:var(--color-orange); font-weight:bold; margin:1rem 0;">90s</div>
                    <button class="complete-btn" style="background:var(--color-blue);" onclick="stopRegaloTimer()">REGALO SCARTATO! ✨</button>
                </div>
            </div>
        `;
    }
    else if (currentMissionId === 'placeholder') {
        isMissionDisabled = false; // Facilmente completabile per test
        missionHTML = `
            <div class="mission-header">
                <div class="p-avatar" style="width:50px; height:50px; overflow:hidden;">${getAvatarHTML(passenger)}</div>
                <div class="mission-title">🛺 Missione in arrivo… Stay tuned!</div>
            </div>
            <div class="mission-body">
                <div style="font-size: 5rem; animation: bounce 1s infinite alternate;">🛺❓</div>
                <p class="cartoon-text" style="color:var(--color-black); margin-top:2rem; font-size: 1.5rem; text-shadow:none;">In attesa di istruzioni...</p>
            </div>
        `;
    }

    missionWrap.innerHTML = missionHTML;
    
    // Test solo per il placeholder
    if (currentMissionId === 'placeholder') {
        missionWrap.innerHTML += `
            <button id="btn-complete-mission" class="complete-btn" onclick="completeCurrentMission()">✅ MISSIONE COMPLETATA! 🎉</button>
        `;
    }
    elements.missionContainer.appendChild(missionWrap);

    // Post-render init
    if (currentMissionId === 'quiz') {
        currentQuizIndex = 0;
        quizErrors = 0;
        renderQuiz();
    } else if (currentMissionId === 'cruciverba') {
        renderCrossword();
    } else if (currentMissionId === 'zaino') {
        startZainoMission();
    } else if (currentMissionId === 'regalo') {
        startRegaloMission();
    }
}

// ==========================================
// OUTRO MISSIONE (schermata di esito)
// ==========================================
function showMissionOutro(title, msg, isSuccess, passenger) {
    const missionWrap = document.getElementById('active-mission-wrap');
    if (!missionWrap) return;

    if (isSuccess) playSuccessSound();

    const outroDiv = document.createElement('div');
    outroDiv.className = 'mission-outro-screen';
    outroDiv.innerHTML = `
        <div class="outro-result">${isSuccess ? '🎉🏆🎉' : '😰😱😰'}</div>
        <h1 class="cartoon-text" style="color: ${isSuccess ? 'var(--color-green)' : 'var(--color-red)'}; font-size:clamp(2rem, 8vw, 3.5rem); margin-bottom:1rem;">
            ${title}
        </h1>
        <p class="outro-text" style="font-size:clamp(1rem, 3vw, 1.5rem);">${msg}</p>
        <button class="btn-start-mission" style="background:var(--color-orange);" onclick="completeCurrentMission()">CHIUDI MISSIONE 🛺</button>
    `;

    missionWrap.style.position = 'relative';
    missionWrap.appendChild(outroDiv);
    
    if (isSuccess) createConfetti();
}

// Completamento Missione
function completeCurrentMission() {
    if (!state.selectedPassengerId) return;
    
    const passengerIndex = state.passengers.findIndex(p => p.id === state.selectedPassengerId);
    if (passengerIndex === -1) return;
    
    // Suono opzionale
    playSuccessSound();
    
    // Effetti particellari stile GSAP o CSS
    createConfetti();
    
    // In questa versione PickMe, segniamo come completato e la card sbiadirà
    state.passengers[passengerIndex].completed = true;
    state.selectedPassengerId = null;
    
    // Re-render
    renderPassengers();
    resetMissionPanel();
}

// Reset Pannello Missione
function resetMissionPanel() {
    elements.missionContainer.className = 'mission-container empty-state';
    elements.missionContainer.innerHTML = `
        <div class="empty-message-wrap anim-slide-in">
            <h2 class="cartoon-text">🛺 Ottimo lavoro!</h2>
            <p class="cartoon-text">Seleziona un altro passeggero per la prossima missione!</p>
        </div>
    `;
}

// Mostra Schermata Finale
function showFinalScreen() {
    // Svuota lista se necessario o fai apparire popup overlay
    elements.finalScreen.classList.remove('hidden');
    
    elements.finalScreen.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; text-align:center;">
            <h1 class="cartoon-text text-success" style="font-size:4rem; margin-bottom:1rem; animation: popOut 1s;">🎉 CONGRATULAZIONI DOTTORE! 🎓</h1>
            <p style="font-size:1.5rem; background:rgba(255,255,255,0.8); padding:1rem; border-radius:15px; border:3px solid var(--color-black); margin-bottom:2rem;">Tutte le missioni completate a bordo del Tuk-Tuk Express!</p>
            <img src="./assets/tuktuk.png" alt="Tuk-Tuk Finale" style="width:300px; max-width:90%; animation: bounce 1.5s infinite alternate;">
            <button class="complete-btn" style="margin-top:2rem; width:auto;" onclick="resetApp()">Ricomincia l'avventura</button>
        </div>
    `;
    
    createConfetti();
    createConfetti();
    createConfetti();
}

// Utility: Confetti (molto basico)
function createConfetti() {
    for (let i = 0; i < 30; i++) {
        const confetto = document.createElement('div');
        confetto.style.position = 'absolute';
        confetto.style.width = '10px';
        confetto.style.height = '10px';
        confetto.style.backgroundColor = ['#FF6B35', '#2D6A4F', '#F5C518', '#023E8A'][Math.floor(Math.random()*4)];
        confetto.style.left = Math.random() * 100 + 'vw';
        confetto.style.top = '-10px';
        confetto.style.zIndex = '9999';
        confetto.style.borderRadius = '50%';
        document.body.appendChild(confetto);
        
        // Anima caduta
        if (typeof gsap !== 'undefined') {
            gsap.to(confetto, {
                y: window.innerHeight,
                x: '+=' + (Math.random() * 200 - 100),
                rotation: Math.random() * 360,
                duration: 1 + Math.random(),
                onComplete: () => confetto.remove()
            });
        }
    }
}

// Suono 
function playSuccessSound() {
    // Placeholder audio (es. campanello tuk-tuk)
    // const audio = new Audio('percorso-audio.mp3'); 
    // audio.play().catch(e => console.log('Audio non supportato in autoplay', e));
}

// Ripristino Totale App
function resetApp() {
    // 1. Reset stato passeggeri
    state.passengers.forEach(p => p.completed = false);
    state.selectedPassengerId = null;

    // 2. Nascondi schermata finale se aperta
    elements.finalScreen.classList.add('hidden');
    
    // 3. Reset Mission Panel all'empty state
    elements.missionContainer.className = 'mission-container empty-state';
    elements.missionContainer.innerHTML = `
        <div class="empty-message-wrap anim-slide-in">
            <h2 class="cartoon-text">🛺 Sali a bordo!</h2>
            <p class="cartoon-text">Seleziona un passeggero per iniziare la tua missione!</p>
        </div>
    `;

    // 4. Ri-renderizza i passeggeri (rimuove segni di spunta e riabilita click)
    renderPassengers();
}

// Avvia APP
document.addEventListener('DOMContentLoaded', init);
