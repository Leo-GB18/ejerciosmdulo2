/**
 * ==========================================================================
 * LUDO ROYALE - COMPLETE GAME ENGINE & ARCHITECTURE
 * Symmetrical 15x15 Grid, AI Decision Engine, Web Audio API & State Machine
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* --------------------------------------------------------------------------
       1. CONSTANTS & GAME DEFINITIONS
       -------------------------------------------------------------------------- */
    const PLAYERS = [
        { id: 0, name: 'Jugador Rojo', color: 'red', hex: '#ef4444', startIndex: 1, homeEndTrack: 0 },
        { id: 1, name: 'Jugador Verde', color: 'green', hex: '#22c55e', startIndex: 14, homeEndTrack: 13 },
        { id: 2, name: 'Jugador Amarillo', color: 'yellow', hex: '#eab308', startIndex: 27, homeEndTrack: 26 },
        { id: 3, name: 'Jugador Azul', color: 'blue', hex: '#3b82f6', startIndex: 40, homeEndTrack: 39 }
    ];

    const SAFE_TRACK_INDEXES = [1, 9, 14, 22, 27, 35, 40, 48];
    const TOTAL_TRACK_CELLS = 52;
    const GOAL_STEP = 56; // 0..50 on track, 51..55 in home path, 56 is Goal

    // 52 Coordinate positions on the 15x15 board (Row, Col from 0 to 14)
    const TRACK_COORDINATES = [
        [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
        [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
        [0, 7],
        [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
        [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
        [7, 14],
        [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
        [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
        [14, 7],
        [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
        [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
        [7, 0]
    ];

    // Home Stretches (5 cells each)
    const HOME_STRETCH_COORDS = {
        0: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],     // Red (Row 7, Cols 1..5)
        1: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],     // Green (Col 7, Rows 1..5)
        2: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]], // Yellow (Row 7, Cols 13..9)
        3: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]  // Blue (Col 7, Rows 13..9)
    };

    // House Base Slot coordinates (4 per player)
    const BASE_SLOT_COORDS = {
        0: [[1, 1], [1, 4], [4, 1], [4, 4]],       // Red (Top-Left)
        1: [[1, 10], [1, 13], [4, 10], [4, 13]],   // Green (Top-Right)
        2: [[10, 10], [10, 13], [13, 10], [13, 13]], // Yellow (Bottom-Right)
        3: [[10, 1], [10, 4], [13, 1], [13, 4]]    // Blue (Bottom-Left)
    };

    // Center Goal Coordinates (Center of the 3x3 goal zone)
    const CENTER_GOAL_COORD = [7, 7];

    /* --------------------------------------------------------------------------
       2. NATIVE WEB AUDIO API SYNTHESIZER
       -------------------------------------------------------------------------- */
    class SoundEngine {
        constructor() {
            this.ctx = null;
            this.enabled = true;
        }

        init() {
            if (!this.ctx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContext();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        playDiceRoll() {
            if (!this.enabled) return;
            try {
                this.init();
                const now = this.ctx.currentTime;
                for (let i = 0; i < 4; i++) {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(150 + Math.random() * 200, now + i * 0.08);
                    gain.gain.setValueAtTime(0.2, now + i * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.07);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + i * 0.08);
                    osc.stop(now + i * 0.08 + 0.08);
                }
            } catch (e) { console.warn(e); }
        }

        playTokenMove() {
            if (!this.enabled) return;
            try {
                this.init();
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.13);
            } catch (e) { console.warn(e); }
        }

        playCapture() {
            if (!this.enabled) return;
            try {
                this.init();
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.exponentialRampToValueAtTime(80, now + 0.35);
                gain.gain.setValueAtTime(0.5, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.42);
            } catch (e) { console.warn(e); }
        }

        playGoal() {
            if (!this.enabled) return;
            try {
                this.init();
                const now = this.ctx.currentTime;
                [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + i * 0.09);
                    gain.gain.setValueAtTime(0.25, now + i * 0.09);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.25);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + i * 0.09);
                    osc.stop(now + i * 0.09 + 0.26);
                });
            } catch (e) { console.warn(e); }
        }

        playVictory() {
            if (!this.enabled) return;
            try {
                this.init();
                const now = this.ctx.currentTime;
                [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + i * 0.14);
                    gain.gain.setValueAtTime(0.35, now + i * 0.14);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.6);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + i * 0.14);
                    osc.stop(now + i * 0.14 + 0.65);
                });
            } catch (e) { console.warn(e); }
        }
    }

    const sound = new SoundEngine();

    /* --------------------------------------------------------------------------
       3. GAME STATE MANAGEMENT
       -------------------------------------------------------------------------- */
    const State = {
        mode: '1p', // '1p', '2p', '4p', 'spectate'
        outRuleNumber: 6, // 6, or 5 (means 5 or 6)
        aiSpeedMs: 600, // delay for AI turns
        activePlayerIndex: 0,
        turnState: 'WAITING_ROLL', // 'WAITING_ROLL', 'ROLLING', 'SELECT_TOKEN', 'MOVING', 'GAME_OVER'
        currentDiceValue: 1,
        consecutiveSixes: 0,
        podium: [], // completed player IDs
        tokens: [], // 16 tokens total
        playerTypes: { 0: 'human', 1: 'ai', 2: 'ai', 3: 'ai' }
    };

    // Initialize Tokens
    const initTokens = () => {
        State.tokens = [];
        for (let p = 0; p < 4; p++) {
            for (let t = 0; t < 4; t++) {
                State.tokens.push({
                    id: `p${p}_t${t}`,
                    playerId: p,
                    tokenIndex: t,
                    step: -1, // -1: in Base, 0..50: on Track, 51..55: Home Stretch, 56: In Goal
                    domElement: null
                });
            }
        }
    };

    /* --------------------------------------------------------------------------
       4. BOARD RENDERING (DOM 15x15 GENERATION)
       -------------------------------------------------------------------------- */
    const boardEl = document.getElementById('ludo-board');

    // Build the 15x15 symmetrical Grid
    const renderBoardGrid = () => {
        if (!boardEl) return;
        boardEl.innerHTML = '';

        // 1. Create Base Houses
        const houses = [
            { class: 'house-red', label: 'Rojo' },
            { class: 'house-green', label: 'Verde' },
            { class: 'house-yellow', label: 'Amarillo' },
            { class: 'house-blue', label: 'Azul' }
        ];

        // 2. Create Center Goal
        const goalZone = document.createElement('div');
        goalZone.className = 'goal-center-zone';
        goalZone.innerHTML = `
            <div class="goal-triangle-red"></div>
            <div class="goal-triangle-green"></div>
            <div class="goal-triangle-yellow"></div>
            <div class="goal-triangle-blue"></div>
            <div class="goal-center-star">👑</div>
        `;
        boardEl.appendChild(goalZone);

        // Houses elements
        const houseRed = createHouseElement(0, 'house-red');
        const houseGreen = createHouseElement(1, 'house-green');
        const houseYellow = createHouseElement(2, 'house-yellow');
        const houseBlue = createHouseElement(3, 'house-blue');

        boardEl.appendChild(houseRed);
        boardEl.appendChild(houseGreen);
        boardEl.appendChild(houseYellow);
        boardEl.appendChild(houseBlue);

        // 3. Create Path Cells (excluding Houses & Center 3x3)
        for (let r = 0; r < 15; r++) {
            for (let c = 0; c < 15; c++) {
                // Skip corner 6x6 houses
                if ((r < 6 && c < 6) || (r < 6 && c >= 9) || (r >= 9 && c < 6) || (r >= 9 && c >= 9)) continue;
                // Skip center 3x3
                if (r >= 6 && r <= 8 && c >= 6 && c <= 8) continue;

                const cell = document.createElement('div');
                cell.className = 'ludo-cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.style.gridRow = r + 1;
                cell.style.gridColumn = c + 1;

                // Colorize Home Stretches and Starts
                classifyTrackCell(cell, r, c);
                boardEl.appendChild(cell);
            }
        }
    };

    const createHouseElement = (playerId, className) => {
        const house = document.createElement('div');
        house.className = `house-zone ${className}`;
        const inner = document.createElement('div');
        inner.className = 'house-inner-box';

        for (let s = 0; s < 4; s++) {
            const slot = document.createElement('div');
            slot.className = 'house-slot';
            slot.id = `slot_${playerId}_${s}`;
            inner.appendChild(slot);
        }
        house.appendChild(inner);
        return house;
    };

    const classifyTrackCell = (cell, r, c) => {
        // Red Home Stretch: r=7, c=1..5
        if (r === 7 && c >= 1 && c <= 5) cell.classList.add('cell-home-red');
        // Green Home Stretch: c=7, r=1..5
        else if (c === 7 && r >= 1 && r <= 5) cell.classList.add('cell-home-green');
        // Yellow Home Stretch: r=7, c=9..13
        else if (r === 7 && c >= 9 && c <= 13) cell.classList.add('cell-home-yellow');
        // Blue Home Stretch: c=7, r=9..13
        else if (c === 7 && r >= 9 && r <= 13) cell.classList.add('cell-home-blue');

        // Start Squares
        if (r === 6 && c === 1) cell.classList.add('cell-start-red', 'cell-safe');
        else if (r === 1 && c === 8) cell.classList.add('cell-start-green', 'cell-safe');
        else if (r === 8 && c === 13) cell.classList.add('cell-start-yellow', 'cell-safe');
        else if (r === 13 && c === 6) cell.classList.add('cell-start-blue', 'cell-safe');

        // Star Safe Squares
        if ((r === 2 && c === 6) || (r === 6 && c === 12) || (r === 12 && c === 8) || (r === 8 && c === 2)) {
            cell.classList.add('cell-safe');
        }
    };

    /* --------------------------------------------------------------------------
       5. TOKEN POSITIONING & RENDER LOOP
       -------------------------------------------------------------------------- */
    // Helper to get board coordinate for a token
    const getTokenCoordinate = (token) => {
        if (token.step === -1) {
            // In House Slot
            return BASE_SLOT_COORDS[token.playerId][token.tokenIndex];
        } else if (token.step === GOAL_STEP) {
            // In Goal Center
            return CENTER_GOAL_COORD;
        } else if (token.step <= 50) {
            // On Track
            const trackIdx = (PLAYERS[token.playerId].startIndex + token.step) % TOTAL_TRACK_CELLS;
            return TRACK_COORDINATES[trackIdx];
        } else {
            // In Home Stretch (steps 51..55 -> indexes 0..4)
            const homeIdx = token.step - 51;
            return HOME_STRETCH_COORDS[token.playerId][homeIdx];
        }
    };

    // Render / Position all tokens on the board
    const updateTokensDOM = () => {
        // Group tokens by coordinate to handle stacking
        const coordMap = new Map();

        State.tokens.forEach(token => {
            const coord = getTokenCoordinate(token);
            const key = `${coord[0]}_${coord[1]}`;
            if (!coordMap.has(key)) coordMap.set(key, []);
            coordMap.get(key).push(token);
        });

        // Ensure token elements exist
        State.tokens.forEach(token => {
            if (!token.domElement) {
                const el = document.createElement('div');
                el.className = `ludo-token token-${PLAYERS[token.playerId].color}`;
                el.dataset.tokenId = token.id;
                el.innerHTML = `<span>${token.tokenIndex + 1}</span>`;
                el.addEventListener('click', () => onTokenClicked(token));
                boardEl.appendChild(el);
                token.domElement = el;
            }
        });

        // Calculate positions based on board bounding rect
        const boardRect = boardEl.getBoundingClientRect();
        const cellSize = boardRect.width / 15;

        coordMap.forEach((tokensAtCoord, key) => {
            const [row, col] = key.split('_').map(Number);
            const count = tokensAtCoord.length;

            tokensAtCoord.forEach((token, index) => {
                const el = token.domElement;
                if (!el) return;

                let offsetX = 0;
                let offsetY = 0;
                let scale = 1;

                if (count > 1 && token.step !== -1 && token.step !== GOAL_STEP) {
                    // Small offset cluster for stacked tokens
                    scale = 0.82;
                    const angle = (index / count) * Math.PI * 2;
                    offsetX = Math.cos(angle) * (cellSize * 0.18);
                    offsetY = Math.sin(angle) * (cellSize * 0.18);
                } else if (token.step === GOAL_STEP) {
                    scale = 0.75;
                    const playerAngle = (token.playerId * Math.PI / 2) + (token.tokenIndex * 0.2);
                    offsetX = Math.cos(playerAngle) * (cellSize * 0.4);
                    offsetY = Math.sin(playerAngle) * (cellSize * 0.4);
                }

                const posX = (col * cellSize) + (cellSize * 0.09) + offsetX;
                const posY = (row * cellSize) + (cellSize * 0.09) + offsetY;

                el.style.width = `${cellSize * 0.82 * scale}px`;
                el.style.height = `${cellSize * 0.82 * scale}px`;
                el.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
            });
        });

        updatePlayerCardsStats();
    };

    window.addEventListener('resize', () => {
        requestAnimationFrame(updateTokensDOM);
    });

    /* --------------------------------------------------------------------------
       6. GAME RULES & MOVE VALIDATION
       -------------------------------------------------------------------------- */
    // Check if token can be legally moved with diceValue
    const canMoveToken = (token, diceValue) => {
        if (token.step === GOAL_STEP) return false;

        // Exiting house rule
        if (token.step === -1) {
            if (State.outRuleNumber === 5) {
                return diceValue === 5 || diceValue === 6;
            }
            return diceValue === 6;
        }

        // Moving on track or home stretch
        const targetStep = token.step + diceValue;
        if (targetStep > GOAL_STEP) return false; // Exact roll needed to reach 56

        return true;
    };

    // Get all valid movable tokens for a player with current diceValue
    const getValidMoves = (playerId, diceValue) => {
        return State.tokens.filter(t => t.playerId === playerId && canMoveToken(t, diceValue));
    };

    /* --------------------------------------------------------------------------
       7. MOVE EXECUTION & STEP-BY-STEP ANIMATION
       -------------------------------------------------------------------------- */
    const executeMove = async (token, diceValue) => {
        State.turnState = 'MOVING';
        clearSelectableHighlights();

        const player = PLAYERS[token.playerId];

        // Case 1: Exiting House
        if (token.step === -1) {
            token.step = 0;
            sound.playTokenMove();
            logEvent(`${getColoredBadge(player.color)} ${player.name} sacó la Ficha ${token.tokenIndex + 1} de casa.`);
            updateTokensDOM();
            await sleep(300);
            handleAfterMove(token, diceValue);
            return;
        }

        // Case 2: Advancing Step-by-Step
        const targetStep = token.step + diceValue;
        const initialStep = token.step;

        for (let s = initialStep + 1; s <= targetStep; s++) {
            token.step = s;
            sound.playTokenMove();
            updateTokensDOM();
            await sleep(140);
        }

        // Check if token reached the Goal
        if (token.step === GOAL_STEP) {
            sound.playGoal();
            logEvent(`🎯 ${getColoredBadge(player.color)} ¡La Ficha ${token.tokenIndex + 1} de ${player.name} llegó a la META!`);
            checkPlayerWin(player.id);
        }

        handleAfterMove(token, diceValue);
    };

    // Post-Move Evaluations: Captures & Turn Flow
    const handleAfterMove = (token, diceValue) => {
        let extraTurnGranted = false;
        let captureHappened = false;

        // Check for capture if on regular track
        if (token.step >= 0 && token.step <= 50) {
            const trackIdx = (PLAYERS[token.playerId].startIndex + token.step) % TOTAL_TRACK_CELLS;
            const isSafe = SAFE_TRACK_INDEXES.includes(trackIdx);

            if (!isSafe) {
                // Find any opponent tokens at the same track cell
                const opponentTokens = State.tokens.filter(t => {
                    if (t.playerId === token.playerId || t.step < 0 || t.step > 50) return false;
                    const oppTrackIdx = (PLAYERS[t.playerId].startIndex + t.step) % TOTAL_TRACK_CELLS;
                    return oppTrackIdx === trackIdx;
                });

                if (opponentTokens.length > 0) {
                    opponentTokens.forEach(victim => {
                        victim.step = -1; // Sent home!
                        const victimPlayer = PLAYERS[victim.playerId];
                        const attackerPlayer = PLAYERS[token.playerId];
                        logEvent(`⚔️ ${getColoredBadge(attackerPlayer.color)} ${attackerPlayer.name} CAPTURÓ la ficha de ${getColoredBadge(victimPlayer.color)} ${victimPlayer.name}!`, 'capture');
                    });
                    sound.playCapture();
                    updateTokensDOM();
                    captureHappened = true;
                    extraTurnGranted = true;
                }
            }
        }

        // Rule: Rolling a 6 awards an extra roll (unless 3 consecutive sixes penalty)
        if (diceValue === 6 && !extraTurnGranted) {
            extraTurnGranted = true;
            logEvent(`🎲 ${getColoredBadge(PLAYERS[token.playerId].color)} ¡Sacó un 6! Tiene otro turno.`);
        }

        if (extraTurnGranted && !isPlayerFinished(token.playerId)) {
            // Stay on current player's turn
            State.turnState = 'WAITING_ROLL';
            updateTurnUI();
            checkAndTriggerAITurn();
        } else {
            advanceToNextTurn();
        }
    };

    // Check if player has all 4 tokens in goal
    const isPlayerFinished = (playerId) => {
        return State.tokens.filter(t => t.playerId === playerId && t.step === GOAL_STEP).length === 4;
    };

    const checkPlayerWin = (playerId) => {
        if (isPlayerFinished(playerId) && !State.podium.includes(playerId)) {
            State.podium.push(playerId);
            const rank = State.podium.length;
            const player = PLAYERS[playerId];
            logEvent(`🏆 ${getColoredBadge(player.color)} ¡${player.name} terminó la partida en el PUESTO #${rank}!`, 'capture');

            // If 1st place or game finished
            if (rank === 1) {
                sound.playVictory();
                showVictoryModal(player);
            }
        }
    };

    /* --------------------------------------------------------------------------
       8. STATE MACHINE & TURN MANAGER
       -------------------------------------------------------------------------- */
    const advanceToNextTurn = () => {
        State.consecutiveSixes = 0;
        updateSixTrackerUI(State.activePlayerIndex, 0);

        // Find next active player who hasn't finished
        let nextPlayer = (State.activePlayerIndex + 1) % 4;
        let loops = 0;
        while (State.podium.includes(nextPlayer) && loops < 4) {
            nextPlayer = (nextPlayer + 1) % 4;
            loops++;
        }

        if (loops >= 4 || State.podium.length >= 3) {
            // Game completely over
            State.turnState = 'GAME_OVER';
            logEvent('🏁 ¡La partida ha concluido!');
            return;
        }

        State.activePlayerIndex = nextPlayer;
        State.turnState = 'WAITING_ROLL';
        updateTurnUI();
        checkAndTriggerAITurn();
    };

    // Roll Dice Action
    const rollDice = () => {
        if (State.turnState !== 'WAITING_ROLL') return;

        State.turnState = 'ROLLING';
        sound.playDiceRoll();

        const diceCube = document.getElementById('dice-cube');
        const rollBtn = document.getElementById('roll-dice-btn');
        if (rollBtn) rollBtn.disabled = true;

        if (diceCube) {
            diceCube.classList.add('rolling');
        }

        setTimeout(() => {
            const rolledValue = Math.floor(Math.random() * 6) + 1;
            State.currentDiceValue = rolledValue;

            if (diceCube) {
                diceCube.classList.remove('rolling');
                set3DDiceFace(diceCube, rolledValue);
            }

            handleDiceResult(rolledValue);
        }, 600);
    };

    // Set 3D cube rotations for 1 to 6
    const set3DDiceFace = (cube, value) => {
        const rotations = {
            1: 'rotateY(0deg)',
            2: 'rotateY(-90deg)',
            3: 'rotateX(-90deg)',
            4: 'rotateX(90deg)',
            5: 'rotateY(90deg)',
            6: 'rotateY(180deg)'
        };
        cube.style.transform = rotations[value] || 'rotateY(0deg)';
    };

    // Process Rolled Dice
    const handleDiceResult = (diceValue) => {
        const activePlayer = PLAYERS[State.activePlayerIndex];

        // Track consecutive sixes
        if (diceValue === 6) {
            State.consecutiveSixes++;
            updateSixTrackerUI(State.activePlayerIndex, State.consecutiveSixes);

            // 3 consecutive sixes penalty rule
            if (State.consecutiveSixes >= 3) {
                logEvent(`⚠️ ${getColoredBadge(activePlayer.color)} ${activePlayer.name} sacó tres 6 seguidos. ¡Pierde el turno!`, 'capture');
                State.consecutiveSixes = 0;
                updateSixTrackerUI(State.activePlayerIndex, 0);
                setTimeout(advanceToNextTurn, 900);
                return;
            }
        } else {
            State.consecutiveSixes = 0;
            updateSixTrackerUI(State.activePlayerIndex, 0);
        }

        const validMoves = getValidMoves(State.activePlayerIndex, diceValue);

        logEvent(`🎲 ${getColoredBadge(activePlayer.color)} ${activePlayer.name} sacó un ${diceValue}. (${validMoves.length} jugadas posibles)`);

        if (validMoves.length === 0) {
            logEvent(`🚫 ${activePlayer.name} no tiene movimientos válidos con ${diceValue}.`);
            setTimeout(advanceToNextTurn, 800);
            return;
        }

        // If exactly 1 valid move, auto-execute it after a short delay
        if (validMoves.length === 1 && State.playerTypes[State.activePlayerIndex] === 'human') {
            State.turnState = 'MOVING';
            setTimeout(() => executeMove(validMoves[0], diceValue), 400);
            return;
        }

        // If Human with multiple choices
        if (State.playerTypes[State.activePlayerIndex] === 'human') {
            State.turnState = 'SELECT_TOKEN';
            highlightSelectableTokens(validMoves);
            const hint = document.getElementById('dice-hint');
            if (hint) hint.textContent = 'Selecciona qué ficha deseas mover';
        } else {
            // AI Turn
            State.turnState = 'MOVING';
            setTimeout(() => executeAIMove(validMoves, diceValue), State.aiSpeedMs);
        }
    };

    /* --------------------------------------------------------------------------
       9. ARTIFICIAL INTELLIGENCE (HEURISTIC DECISION ENGINE)
       -------------------------------------------------------------------------- */
    const checkAndTriggerAITurn = () => {
        if (State.turnState !== 'WAITING_ROLL') return;

        if (State.playerTypes[State.activePlayerIndex] === 'ai') {
            const rollBtn = document.getElementById('roll-dice-btn');
            if (rollBtn) rollBtn.disabled = true;

            const hint = document.getElementById('dice-hint');
            if (hint) hint.textContent = `${PLAYERS[State.activePlayerIndex].name} (IA) está pensando...`;

            setTimeout(() => {
                rollDice();
            }, State.aiSpeedMs);
        }
    };

    // AI Heuristic Score System
    const executeAIMove = (validMoves, diceValue) => {
        let bestMove = validMoves[0];
        let highestScore = -Infinity;

        validMoves.forEach(token => {
            let score = 0;
            const currentStep = token.step;
            const targetStep = currentStep === -1 ? 0 : currentStep + diceValue;

            // Priority 1: Capture an opponent token (Score +1000)
            if (targetStep >= 0 && targetStep <= 50) {
                const targetTrackIdx = (PLAYERS[token.playerId].startIndex + targetStep) % TOTAL_TRACK_CELLS;
                const isSafe = SAFE_TRACK_INDEXES.includes(targetTrackIdx);
                if (!isSafe) {
                    const opponentCount = State.tokens.filter(t => {
                        if (t.playerId === token.playerId || t.step < 0 || t.step > 50) return false;
                        const oppTrackIdx = (PLAYERS[t.playerId].startIndex + t.step) % TOTAL_TRACK_CELLS;
                        return oppTrackIdx === targetTrackIdx;
                    }).length;
                    if (opponentCount > 0) score += 1000 * opponentCount;
                }
            }

            // Priority 2: Reach Goal or Home Stretch (Score +500)
            if (targetStep === GOAL_STEP) {
                score += 800;
            } else if (targetStep > 50) {
                score += 400 + (targetStep - 50) * 10;
            }

            // Priority 3: Move token out of house (Score +300)
            if (currentStep === -1 && targetStep === 0) {
                score += 350;
            }

            // Priority 4: Move to a Safe Square (Score +150)
            if (targetStep >= 0 && targetStep <= 50) {
                const targetTrackIdx = (PLAYERS[token.playerId].startIndex + targetStep) % TOTAL_TRACK_CELLS;
                if (SAFE_TRACK_INDEXES.includes(targetTrackIdx)) {
                    score += 150;
                }
            }

            // Priority 5: General advancement bonus
            score += targetStep * 2;

            if (score > highestScore) {
                highestScore = score;
                bestMove = token;
            }
        });

        executeMove(bestMove, diceValue);
    };

    /* --------------------------------------------------------------------------
       10. TOKEN SELECTION & UI HIGHLIGHTS
       -------------------------------------------------------------------------- */
    const highlightSelectableTokens = (tokens) => {
        clearSelectableHighlights();
        tokens.forEach(t => {
            if (t.domElement) {
                t.domElement.classList.add('selectable');
            }
        });
    };

    const clearSelectableHighlights = () => {
        document.querySelectorAll('.ludo-token.selectable').forEach(el => {
            el.classList.remove('selectable');
        });
    };

    const onTokenClicked = (token) => {
        if (State.turnState !== 'SELECT_TOKEN') return;
        if (token.playerId !== State.activePlayerIndex) return;

        if (canMoveToken(token, State.currentDiceValue)) {
            executeMove(token, State.currentDiceValue);
        }
    };

    /* --------------------------------------------------------------------------
       11. UI UPDATES, EVENT LOG & HELPERS
       -------------------------------------------------------------------------- */
    const updateTurnUI = () => {
        const player = PLAYERS[State.activePlayerIndex];
        const announcer = document.getElementById('turn-status-text');
        const turnDot = document.getElementById('turn-dot');
        const rollBtn = document.getElementById('roll-dice-btn');
        const hint = document.getElementById('dice-hint');

        if (announcer) announcer.textContent = `Turno: ${player.name}`;
        if (turnDot) {
            turnDot.style.background = player.hex;
            turnDot.style.boxShadow = `0 0 12px ${player.hex}`;
        }

        // Highlight active Player Card
        document.querySelectorAll('.player-card').forEach((card, idx) => {
            if (idx === State.activePlayerIndex) {
                card.classList.add('active-turn');
            } else {
                card.classList.remove('active-turn');
            }
        });

        const isHuman = State.playerTypes[State.activePlayerIndex] === 'human';
        if (rollBtn) {
            rollBtn.disabled = !isHuman || State.turnState !== 'WAITING_ROLL';
        }

        if (hint) {
            if (isHuman) {
                hint.textContent = 'Haz clic en el dado o presiona Espacio';
            } else {
                hint.textContent = `${player.name} (IA) está jugando...`;
            }
        }
    };

    const updatePlayerCardsStats = () => {
        PLAYERS.forEach(p => {
            const pTokens = State.tokens.filter(t => t.playerId === p.id);
            const inHome = pTokens.filter(t => t.step === -1).length;
            const onTrack = pTokens.filter(t => t.step >= 0 && t.step < GOAL_STEP).length;
            const inGoal = pTokens.filter(t => t.step === GOAL_STEP).length;

            const statHome = document.getElementById(`stat-home-p${p.id + 1}`);
            const statTrack = document.getElementById(`stat-track-p${p.id + 1}`);
            const statGoal = document.getElementById(`stat-goal-p${p.id + 1}`);

            if (statHome) statHome.textContent = `🏠 ${inHome}`;
            if (statTrack) statTrack.textContent = `🏁 ${onTrack}`;
            if (statGoal) statGoal.textContent = `🎯 ${inGoal}/4`;
        });
    };

    const updateSixTrackerUI = (playerId, count) => {
        const tracker = document.getElementById(`six-p${playerId + 1}`);
        if (!tracker) return;
        const dots = tracker.querySelectorAll('.six-dot');
        dots.forEach((d, i) => {
            if (i < count) {
                d.classList.add('filled');
                if (count === 2 && i === 1) d.classList.add('danger');
            } else {
                d.classList.remove('filled', 'danger');
            }
        });
    };

    const logEvent = (text, typeClass = '') => {
        const stream = document.getElementById('log-stream');
        if (!stream) return;
        const entry = document.createElement('div');
        entry.className = `log-entry ${typeClass}`;
        entry.innerHTML = text;
        stream.appendChild(entry);
        stream.scrollTop = stream.scrollHeight;
    };

    const getColoredBadge = (color) => {
        const icons = { red: '🔴', green: '🟢', yellow: '🟡', blue: '🔵' };
        return icons[color] || '⚪';
    };

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const showVictoryModal = (winner) => {
        const modal = document.getElementById('victory-modal');
        const winnerText = document.getElementById('winner-text');
        const podiumResults = document.getElementById('podium-results');

        if (winnerText) winnerText.textContent = `¡${winner.name.toUpperCase()} GANA LA PARTIDA!`;
        if (podiumResults) {
            podiumResults.innerHTML = `
                <div class="podium-rank-item">
                    <span>🥇 1er Lugar:</span>
                    <span style="color: ${winner.hex};">${winner.name}</span>
                </div>
            `;
        }
        if (modal) modal.classList.remove('hidden');
    };

    /* --------------------------------------------------------------------------
       12. CONTROLS, MODALS & EVENT LISTENERS
       -------------------------------------------------------------------------- */
    // Setup Modal & Mode Selection
    const setupModal = document.getElementById('setup-modal');
    const startGameBtn = document.getElementById('start-game-btn');
    const modeOptions = document.querySelectorAll('.mode-option');

    modeOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            modeOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            const radio = opt.querySelector('input');
            if (radio) {
                radio.checked = true;
                State.mode = radio.value;
            }
        });
    });

    // Out Rule Toggle Buttons
    document.querySelectorAll('#out-rule-toggle .toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#out-rule-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            State.outRuleNumber = Number(btn.getAttribute('data-value'));
        });
    });

    // AI Speed Toggle Buttons
    document.querySelectorAll('#ai-speed-toggle .toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#ai-speed-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const speed = btn.getAttribute('data-speed');
            State.aiSpeedMs = speed === 'slow' ? 1000 : speed === 'fast' ? 300 : 600;
        });
    });

    // Start Game from Modal
    if (startGameBtn) {
        startGameBtn.addEventListener('click', () => {
            // Apply Player Types based on mode
            if (State.mode === '1p') {
                State.playerTypes = { 0: 'human', 1: 'ai', 2: 'ai', 3: 'ai' };
            } else if (State.mode === '2p') {
                State.playerTypes = { 0: 'human', 1: 'ai', 2: 'human', 3: 'ai' };
            } else if (State.mode === '4p') {
                State.playerTypes = { 0: 'human', 1: 'human', 2: 'human', 3: 'human' };
            } else if (State.mode === 'spectate') {
                State.playerTypes = { 0: 'ai', 1: 'ai', 2: 'ai', 3: 'ai' };
            }

            // Update Card Labels
            PLAYERS.forEach(p => {
                const label = document.getElementById(`type-p${p.id + 1}`);
                if (label) label.textContent = State.playerTypes[p.id] === 'human' ? 'Humano' : 'IA (Bot)';
            });

            const modeTag = document.getElementById('current-mode-tag');
            if (modeTag) {
                const modeNames = {
                    '1p': '1 Humano vs 3 IAs',
                    '2p': '2 Humanos vs 2 IAs',
                    '4p': '4 Jugadores Locales',
                    'spectate': 'Espectador (4 IAs)'
                };
                modeTag.textContent = modeNames[State.mode] || 'Ludo Royale';
            }

            if (setupModal) setupModal.classList.add('hidden');
            sound.init();
            resetGame();
        });
    }

    // Reset Match / New Game
    const resetGame = () => {
        initTokens();
        State.activePlayerIndex = 0;
        State.turnState = 'WAITING_ROLL';
        State.consecutiveSixes = 0;
        State.podium = [];
        State.currentDiceValue = 1;

        const diceCube = document.getElementById('dice-cube');
        if (diceCube) set3DDiceFace(diceCube, 1);

        const victoryModal = document.getElementById('victory-modal');
        if (victoryModal) victoryModal.classList.add('hidden');

        renderBoardGrid();
        updateTokensDOM();
        updateTurnUI();
        logEvent('🎮 ¡Partida lista! El Jugador Rojo inicia.');
        checkAndTriggerAITurn();
    };

    // Button Listeners
    const rollBtn = document.getElementById('roll-dice-btn');
    const diceBox = document.getElementById('dice-clickable');

    if (rollBtn) rollBtn.addEventListener('click', rollDice);
    if (diceBox) diceBox.addEventListener('click', rollDice);

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && State.turnState === 'WAITING_ROLL' && State.playerTypes[State.activePlayerIndex] === 'human') {
            e.preventDefault();
            rollDice();
        }
    });

    const resetMatchBtn = document.getElementById('reset-match-btn');
    if (resetMatchBtn) {
        resetMatchBtn.addEventListener('click', () => {
            if (setupModal) setupModal.classList.remove('hidden');
        });
    }

    const restartGameBtn = document.getElementById('restart-game-btn');
    if (restartGameBtn) {
        restartGameBtn.addEventListener('click', () => {
            const victoryModal = document.getElementById('victory-modal');
            if (victoryModal) victoryModal.classList.add('hidden');
            if (setupModal) setupModal.classList.remove('hidden');
        });
    }

    // Sound toggle
    const soundBtn = document.getElementById('sound-btn');
    const soundIcon = document.getElementById('sound-icon');
    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            sound.enabled = !sound.enabled;
            if (soundIcon) soundIcon.textContent = sound.enabled ? '🔊' : '🔇';
            if (sound.enabled) sound.playDiceRoll();
        });
    }

    // Clear log
    const clearLogBtn = document.getElementById('clear-log-btn');
    if (clearLogBtn) {
        clearLogBtn.addEventListener('click', () => {
            const stream = document.getElementById('log-stream');
            if (stream) stream.innerHTML = '';
        });
    }

    // Rules button
    const rulesBtn = document.getElementById('rules-btn');
    if (rulesBtn) {
        rulesBtn.addEventListener('click', () => {
            logEvent(`
                📖 <strong>Reglas Clásicas de Ludo:</strong><br>
                • Sacar ${State.outRuleNumber === 6 ? '6' : '5 o 6'} para sacar una ficha de casa.<br>
                • Sacar 6 da un tiro extra.<br>
                • Tres 6 seguidos hace perder el turno.<br>
                • Caer en casilla de rival (no segura) come la ficha y da tiro extra.<br>
                • Lleva tus 4 fichas al centro para ganar!
            `, 'system-entry');
        });
    }

    // Initialize board on load
    renderBoardGrid();
    initTokens();
    updateTokensDOM();
});
