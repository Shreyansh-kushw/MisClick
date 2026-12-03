(() => {
    function randInt(max) {
        const buf = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / max) * max;
        let val;
        do {
            crypto.getRandomValues(buf);
            val = buf[0];
        } while (val >= limit);
        return val % max;
    }

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = randInt(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function playCoinFlip(container, { onWin, onLose }) {
        let timer = null;
        const title = el('p', 'game-title', 'Coin Flip');
        const coin = el('div', 'coin-badge', '?');
        const status = el('p', 'game-status', 'Pick Heads or Tails.');
        const actions = el('div', 'dialog-actions');
        const headsBtn = el('button', '', 'Heads');
        const tailsBtn = el('button', '', 'Tails');
        headsBtn.type = 'button';
        tailsBtn.type = 'button';
        actions.append(headsBtn, tailsBtn);
        container.append(title, coin, status, actions);

        function pick(choice) {
            headsBtn.disabled = true;
            tailsBtn.disabled = true;
            coin.classList.add('spinning');
            status.textContent = 'Flipping...';

            timer = setTimeout(() => {
                coin.classList.remove('spinning');
                const result = randInt(2) === 0 ? 'Heads' : 'Tails';
                coin.textContent = result === 'Heads' ? 'H' : 'T';
                const won = choice === result;
                status.textContent = `${result}! ${won ? 'You win!' : 'You lose!'}`;
                status.className = `game-status ${won ? 'win' : 'lose'}`;
                timer = setTimeout(() => (won ? onWin() : onLose()), 850);
            }, 550);
        }

        headsBtn.addEventListener('click', () => pick('Heads'));
        tailsBtn.addEventListener('click', () => pick('Tails'));

        return () => clearTimeout(timer);
    }

    function playHigherLower(container, { onWin, onLose }) {
        let timer = null;
        const current = 2 + randInt(11); // 2..12 so both Higher and Lower are valid
        const title = el('p', 'game-title', 'Higher or Lower (1–13)');
        const card = el('div', 'hl-card', String(current));
        const status = el('p', 'game-status', 'Will the next number be higher or lower?');
        const actions = el('div', 'dialog-actions');
        const higherBtn = el('button', '', 'Higher');
        const lowerBtn = el('button', '', 'Lower');
        higherBtn.type = 'button';
        lowerBtn.type = 'button';
        actions.append(higherBtn, lowerBtn);
        container.append(title, card, status, actions);

        function guess(direction) {
            higherBtn.disabled = true;
            lowerBtn.disabled = true;
            const pool = [];
            for (let n = 1; n <= 13; n++) {
                if (n !== current) pool.push(n);
            }
            const next = pool[randInt(pool.length)];
            card.textContent = `${current} → ${next}`;
            const won = direction === 'higher' ? next > current : next < current;
            status.textContent = `${next} is ${next > current ? 'higher' : 'lower'}! ${won ? 'You win!' : 'You lose!'}`;
            status.className = `game-status ${won ? 'win' : 'lose'}`;
            timer = setTimeout(() => (won ? onWin() : onLose()), 900);
        }

        higherBtn.addEventListener('click', () => guess('higher'));
        lowerBtn.addEventListener('click', () => guess('lower'));

        return () => clearTimeout(timer);
    }

    function playShellGame(container, { onWin, onLose }) {
        const timers = [];
        const ballCup = randInt(3);
        const slots = [0, 1, 2];
        const title = el('p', 'game-title', '3-Cup Shell Game');
        const stage = el('div', 'shell-stage');
        const status = el('p', 'game-status', 'Watch where the ball hides...');
        container.append(title, stage, status);

        const cups = [0, 1, 2].map((i) => {
            const btn = el('button', 'shell-cup');
            btn.type = 'button';
            btn.disabled = true;
            btn.style.left = `${slots[i] * 86}px`;
            btn.textContent = i === ballCup ? '●' : 'Cup';
            if (i === ballCup) btn.classList.add('revealed');
            stage.appendChild(btn);
            return btn;
        });

        function renderSlots() {
            cups.forEach((cup, i) => {
                cup.style.left = `${slots[i] * 86}px`;
            });
        }

        const totalSwaps = 5;
        timers.push(setTimeout(() => {
            cups[ballCup].classList.remove('revealed');
            cups.forEach((cup) => {
                cup.textContent = 'Cup';
            });
            status.textContent = 'Shuffling...';

            for (let step = 0; step < totalSwaps; step++) {
                timers.push(setTimeout(() => {
                    const a = randInt(3);
                    let b = randInt(2);
                    if (b >= a) b += 1;
                    [slots[a], slots[b]] = [slots[b], slots[a]];
                    renderSlots();
                }, step * 270));
            }

            timers.push(setTimeout(() => {
                status.textContent = 'Pick a cup!';
                cups.forEach((cup, idx) => {
                    cup.disabled = false;
                    cup.addEventListener('click', () => {
                        cups.forEach((c, ci) => {
                            c.disabled = true;
                            c.classList.add('revealed');
                            c.textContent = ci === ballCup ? '●' : 'Empty';
                        });
                        const won = idx === ballCup;
                        cup.classList.add(won ? 'win' : 'lose');
                        status.textContent = won ? 'Found it! You win!' : 'Wrong cup! You lose!';
                        status.className = `game-status ${won ? 'win' : 'lose'}`;
                        timers.push(setTimeout(() => (won ? onWin() : onLose()), 900));
                    });
                });
            }, totalSwaps * 270 + 120));
        }, 700));

        return () => timers.forEach(clearTimeout);
    }

    function playTimingBar(container, { onWin, onLose }) {
        let rafId = null;
        let timer = null;
        let stopped = false;

        const zoneWidth = 26;
        const zoneStart = 12 + randInt(76 - zoneWidth);
        const zoneEnd = zoneStart + zoneWidth;

        const title = el('p', 'game-title', 'Timing Bar');
        const status = el('p', 'game-status', 'Stop the marker inside the green zone!');
        const track = el('div', 'timing-track');
        const zone = el('div', 'timing-zone');
        zone.style.left = `${zoneStart}%`;
        zone.style.width = `${zoneWidth}%`;
        const needle = el('div', 'timing-needle');
        track.append(zone, needle);

        const stopBtn = el('button', '', 'Stop');
        stopBtn.type = 'button';
        container.append(title, track, status, stopBtn);

        let pos = 0;
        let dir = 1;
        let lastTime = performance.now();
        const speed = 135; // percent per second

        function tick(now) {
            if (stopped) return;
            const dt = (now - lastTime) / 1000;
            lastTime = now;
            pos += dir * speed * dt;
            if (pos >= 100) {
                pos = 100 - (pos - 100);
                dir = -1;
            } else if (pos <= 0) {
                pos = -pos;
                dir = 1;
            }
            needle.style.left = `${pos}%`;
            rafId = requestAnimationFrame(tick);
        }
        rafId = requestAnimationFrame(tick);

        function handleStop() {
            if (stopped) return;
            stopped = true;
            stopBtn.disabled = true;
            if (rafId !== null) cancelAnimationFrame(rafId);

            const won = pos >= zoneStart && pos <= zoneEnd;
            status.textContent = won ? 'Hit! You win!' : 'Missed! You lose!';
            status.className = `game-status ${won ? 'win' : 'lose'}`;
            timer = setTimeout(() => (won ? onWin() : onLose()), 850);
        }

        stopBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            handleStop();
        });
        stopBtn.addEventListener('click', handleStop);

        return () => {
            stopped = true;
            if (rafId !== null) cancelAnimationFrame(rafId);
            clearTimeout(timer);
        };
    }

    function playSafeTile(container, { onWin, onLose }) {
        let timer = null;
        const board = shuffle([true, true, false, false]);
        const title = el('p', 'game-title', 'Safe Tile');
        const status = el('p', 'game-status', 'Pick 1 of 4 tiles (2 safe, 2 bombs).');
        const grid = el('div', 'tile-grid');
        container.append(title, grid, status);

        const tiles = board.map((isSafe, idx) => {
            const btn = el('button', 'tile-btn', '?');
            btn.type = 'button';
            btn.addEventListener('click', () => {
                tiles.forEach((t, ti) => {
                    t.disabled = true;
                    t.textContent = board[ti] ? 'SAFE' : 'BOMB';
                    t.classList.add(board[ti] ? 'tile-safe' : 'tile-bomb');
                });
                btn.classList.add('tile-picked');
                const won = isSafe;
                status.textContent = won ? 'Safe! You win!' : 'Boom! You lose!';
                status.className = `game-status ${won ? 'win' : 'lose'}`;
                timer = setTimeout(() => (won ? onWin() : onLose()), 900);
            });
            grid.appendChild(btn);
            return btn;
        });

        return () => clearTimeout(timer);
    }

    function playRussianRoulette(container, { onWin, onLose }) {
        let timer = null;
        const chambers = shuffle([true, true, true, false, false, false]); // true = loaded, false = empty
        const title = el('p', 'game-title', 'Russian Roulette');
        const cylinder = el('div', 'cylinder-row');
        const dots = chambers.map(() => {
            const dot = el('span', 'chamber-dot', '?');
            cylinder.appendChild(dot);
            return dot;
        });
        const status = el('p', 'game-status', '3 loaded, 3 empty. Spin and pull the trigger!');
        const triggerBtn = el('button', '', 'Spin & Pull Trigger');
        triggerBtn.type = 'button';
        container.append(title, cylinder, status, triggerBtn);

        triggerBtn.addEventListener('click', () => {
            triggerBtn.disabled = true;
            cylinder.classList.add('spinning');
            status.textContent = 'Spinning cylinder...';

            timer = setTimeout(() => {
                cylinder.classList.remove('spinning');
                const picked = randInt(chambers.length);
                dots.forEach((dot, i) => {
                    dot.textContent = chambers[i] ? '!' : '○';
                    dot.classList.add(chambers[i] ? 'chamber-loaded' : 'chamber-empty');
                    if (i === picked) dot.classList.add('chamber-picked');
                });
                const loaded = chambers[picked];
                status.textContent = loaded ? 'BANG! Loaded chamber. You lose!' : 'Click! Empty chamber. You win!';
                status.className = `game-status ${loaded ? 'lose' : 'win'}`;
                timer = setTimeout(() => (loaded ? onLose() : onWin()), 900);
            }, 650);
        });

        return () => clearTimeout(timer);
    }

    function playOddEvenDice(container, { onWin, onLose }) {
        let timer = null;
        const title = el('p', 'game-title', 'Odd or Even Dice');
        const die = el('div', 'hl-card', '?');
        const status = el('p', 'game-status', 'Pick Odd or Even.');
        const actions = el('div', 'dialog-actions');
        const oddBtn = el('button', '', 'Odd');
        const evenBtn = el('button', '', 'Even');
        oddBtn.type = 'button';
        evenBtn.type = 'button';
        actions.append(oddBtn, evenBtn);
        container.append(title, die, status, actions);

        function roll(choice) {
            oddBtn.disabled = true;
            evenBtn.disabled = true;
            die.classList.add('spinning');
            status.textContent = 'Rolling...';

            timer = setTimeout(() => {
                die.classList.remove('spinning');
                const value = 1 + randInt(6);
                const parity = value % 2 === 1 ? 'Odd' : 'Even';
                die.textContent = String(value);
                const won = choice === parity;
                status.textContent = `Rolled ${value} (${parity})! ${won ? 'You win!' : 'You lose!'}`;
                status.className = `game-status ${won ? 'win' : 'lose'}`;
                timer = setTimeout(() => (won ? onWin() : onLose()), 850);
            }, 550);
        }

        oddBtn.addEventListener('click', () => roll('Odd'));
        evenBtn.addEventListener('click', () => roll('Even'));

        return () => clearTimeout(timer);
    }

    function playReactionTest(container, { onWin, onLose }) {
        const timers = [];
        let phase = 'waiting'; // waiting | go | done
        let goTime = 0;

        const title = el('p', 'game-title', 'Reaction Test');
        const box = el('button', 'reaction-box waiting', 'Wait for green...');
        box.type = 'button';
        const status = el('p', 'game-status', 'Click within 350ms once it turns green!');
        container.append(title, box, status);

        const delay = 1200 + randInt(1600);
        timers.push(setTimeout(() => {
            if (phase !== 'waiting') return;
            phase = 'go';
            goTime = performance.now();
            box.className = 'reaction-box go';
            box.textContent = 'CLICK NOW!';

            timers.push(setTimeout(() => {
                if (phase !== 'go') return;
                phase = 'done';
                box.disabled = true;
                box.className = 'reaction-box fail';
                box.textContent = 'Too slow!';
                status.textContent = 'Over 350ms! You lose!';
                status.className = 'game-status lose';
                timers.push(setTimeout(onLose, 850));
            }, 350));
        }, delay));

        function handlePress() {
            if (phase === 'done') return;
            if (phase === 'waiting') {
                phase = 'done';
                timers.forEach(clearTimeout);
                box.disabled = true;
                box.className = 'reaction-box fail';
                box.textContent = 'Too early!';
                status.textContent = 'Clicked too early! You lose!';
                status.className = 'game-status lose';
                timers.push(setTimeout(onLose, 850));
                return;
            }
            if (phase === 'go') {
                const elapsed = Math.round(performance.now() - goTime);
                phase = 'done';
                timers.forEach(clearTimeout);
                box.disabled = true;
                const won = elapsed <= 350;
                box.className = `reaction-box ${won ? 'success' : 'fail'}`;
                box.textContent = `${elapsed}ms`;
                status.textContent = won ? `${elapsed}ms! You win!` : `${elapsed}ms (>350ms)! You lose!`;
                status.className = `game-status ${won ? 'win' : 'lose'}`;
                timers.push(setTimeout(() => (won ? onWin() : onLose()), 850));
            }
        }

        box.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            handlePress();
        });
        box.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handlePress();
            }
        });

        return () => timers.forEach(clearTimeout);
    }

    function playMemoryFlash(container, { onWin, onLose }) {
        let timer = null;
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 4; i++) {
            code += alphabet[randInt(alphabet.length)];
        }

        const title = el('p', 'game-title', 'Memory Flash');
        const display = el('div', 'hl-card', code);
        const status = el('p', 'game-status', 'Memorize this 4-symbol code!');
        const form = el('form', 'memory-form hidden');
        const input = el('input', 'memory-input');
        input.type = 'text';
        input.maxLength = 4;
        input.autocomplete = 'off';
        input.placeholder = 'Enter code';
        input.setAttribute('aria-label', 'Enter memorized 4-symbol code');
        const submitBtn = el('button', '', 'Submit');
        submitBtn.type = 'submit';
        form.append(input, submitBtn);
        container.append(title, display, status, form);

        timer = setTimeout(() => {
            display.textContent = '????';
            status.textContent = 'Type the 4-symbol code.';
            form.classList.remove('hidden');
            input.focus();
        }, 500);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const guess = input.value.trim().toUpperCase();
            if (!guess) return;
            input.disabled = true;
            submitBtn.disabled = true;
            display.textContent = code;
            const won = guess === code;
            status.textContent = won ? 'Exact match! You win!' : `Wrong! Code was ${code}. You lose!`;
            status.className = `game-status ${won ? 'win' : 'lose'}`;
            timer = setTimeout(() => (won ? onWin() : onLose()), 900);
        });

        return () => clearTimeout(timer);
    }

    function playStroopTest(container, { onWin, onLose }) {
        const timers = [];
        let finished = false;
        const colors = [
            { name: 'Red', hex: '#d93025' },
            { name: 'Blue', hex: '#1a73e8' },
            { name: 'Green', hex: '#188038' },
            { name: 'Orange', hex: '#e37400' },
        ];
        const wordColor = colors[randInt(colors.length)];
        const inkChoices = colors.filter((c) => c.name !== wordColor.name);
        const inkColor = inkChoices[randInt(inkChoices.length)];

        const title = el('p', 'game-title', 'Stroop Color Trap');
        const wordEl = el('div', 'stroop-word', wordColor.name.toUpperCase());
        wordEl.style.color = inkColor.hex;
        const status = el('p', 'game-status', 'Click the INK color within 1.5s!');
        const grid = el('div', 'stroop-grid');

        const buttons = shuffle([...colors]).map((c) => {
            const btn = el('button', '', c.name);
            btn.type = 'button';
            btn.addEventListener('click', () => {
                if (finished) return;
                finished = true;
                timers.forEach(clearTimeout);
                buttons.forEach((b) => { b.disabled = true; });
                const won = c.name === inkColor.name;
                status.textContent = won
                    ? 'Correct ink color! You win!'
                    : `Wrong! Ink was ${inkColor.name}. You lose!`;
                status.className = `game-status ${won ? 'win' : 'lose'}`;
                timers.push(setTimeout(() => (won ? onWin() : onLose()), 850));
            });
            grid.appendChild(btn);
            return btn;
        });

        container.append(title, wordEl, status, grid);

        timers.push(setTimeout(() => {
            if (finished) return;
            finished = true;
            buttons.forEach((b) => { b.disabled = true; });
            status.textContent = `Time's up! Ink was ${inkColor.name}. You lose!`;
            status.className = 'game-status lose';
            timers.push(setTimeout(onLose, 850));
        }, 1500));

        return () => timers.forEach(clearTimeout);
    }

    const GAMES_BY_ID = {
        coinFlip: playCoinFlip,
        shellGame: playShellGame,
        timingBar: playTimingBar,
        safeTile: playSafeTile,
        higherLower: playHigherLower,
        russianRoulette: playRussianRoulette,
        oddEvenDice: playOddEvenDice,
        reactionTest: playReactionTest,
        memoryFlash: playMemoryFlash,
        stroopTest: playStroopTest,
    };
    const GAMES = Object.values(GAMES_BY_ID);

    window.MisTypeGames = {
        startGame(id, container, callbacks) {
            container.replaceChildren();
            const game = GAMES_BY_ID[id] || GAMES[randInt(GAMES.length)];
            return game(container, callbacks);
        },
        startRandomGame(container, callbacks) {
            container.replaceChildren();
            const game = GAMES[randInt(GAMES.length)];
            return game(container, callbacks);
        },
    };
})();
