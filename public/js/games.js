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

        stopBtn.addEventListener('click', () => {
            if (stopped) return;
            stopped = true;
            stopBtn.disabled = true;
            if (rafId !== null) cancelAnimationFrame(rafId);

            const won = pos >= zoneStart && pos <= zoneEnd;
            status.textContent = won ? 'Hit! You win!' : 'Missed! You lose!';
            status.className = `game-status ${won ? 'win' : 'lose'}`;
            timer = setTimeout(() => (won ? onWin() : onLose()), 850);
        });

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

    const GAMES_BY_ID = {
        coinFlip: playCoinFlip,
        shellGame: playShellGame,
        timingBar: playTimingBar,
        safeTile: playSafeTile,
        higherLower: playHigherLower,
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
