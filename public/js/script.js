document.addEventListener('contextmenu', (e) => e.preventDefault());

const restrictedFields = document.querySelectorAll('input[name="username"], input[name="password"]');
for (const field of restrictedFields) {
    for (const eventName of ['copy', 'cut', 'paste', 'drop']) {
        field.addEventListener(eventName, (e) => e.preventDefault());
    }
    field.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x'].includes(e.key.toLowerCase())) {
            e.preventDefault();
        }
    });
}

for (const button of document.querySelectorAll('.toggle-password')) {
    button.addEventListener('click', () => {
        const input = button.previousElementSibling;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(show));
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        button.querySelector('.icon-eye').classList.toggle('hidden', show);
        button.querySelector('.icon-eye-off').classList.toggle('hidden', !show);
    });
}

const messageEl = document.getElementById('message');

function showMessage(text, type) {
    if (!messageEl) return;
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
}

async function submitAuth(endpoint, form) {
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
    }
    return data;
}

const USERNAME_REGEX = /^[A-Za-z0-9_]+$/;
const MIN_PASSWORD_LENGTH = 8;

const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signupForm.elements.username.value.trim();
        const password = signupForm.elements.password.value;

        if (!USERNAME_REGEX.test(username)) {
            showMessage('Username can only contain letters, numbers, and underscores.', 'error');
            return;
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            showMessage('Password must be at least 8 characters.', 'error');
            return;
        }

        try {
            await submitAuth('/api/signup', signupForm);
            window.location.href = 'index.html?registered=1';
        } catch (err) {
            showMessage(err.message, 'error');
        }
    });
}

const loginForm = document.getElementById('login-form');
const loginDialog = document.getElementById('login-dialog');
const dialogClose = document.getElementById('dialog-close');

if (loginForm) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('registered') === '1') {
        showMessage('Account creation successfully, please login.', 'success');
        window.history.replaceState({}, '', window.location.pathname);
    }

    if (dialogClose && loginDialog) {
        dialogClose.addEventListener('click', () => loginDialog.close());
    }

    const loginPassword = loginForm.elements.password;
    const generateCharBtn = document.getElementById('generate-char-btn');
    const clearPasswordBtn = document.getElementById('clear-password-btn');
    const charPreview = document.getElementById('char-preview');
    const generatedCharEl = document.getElementById('generated-char');
    const addCharBtn = document.getElementById('add-char-btn');
    const gambleDialog = document.getElementById('gamble-dialog');
    const gamblePromptText = document.getElementById('gamble-prompt-text');
    const gamblePromptView = document.getElementById('gamble-prompt-view');
    const gambleGameView = document.getElementById('gamble-game-view');
    const gambleCloseBtn = document.getElementById('gamble-close-btn');
    const gambleConfirmBtn = document.getElementById('gamble-confirm-btn');
    const gambleCancelBtn = document.getElementById('gamble-cancel-btn');
    const gambleWinBtn = document.getElementById('gamble-win-btn');
    const gambleLoseBtn = document.getElementById('gamble-lose-btn');

    const GAMBLE_PROMPTS = [
        'Gamble some?',
        'Put some on the line?',
        'Whose a little girl? Give up?',
        'Ride fast, die young!',
        'Live rich or die poor!',
        'betting aint that bad!',
    ];
    const GAMBLE_TRIGGER_COUNT = 50;

    let pendingChar = null;
    let consecutiveGenerates = 0;
    let freeKeystrokesLeft = 0;

    function resetPendingChar() {
        pendingChar = null;
        if (generatedCharEl) generatedCharEl.textContent = '';
        if (charPreview) charPreview.classList.add('hidden');
    }

    function updateKeyboardAllowanceMessage() {
        if (freeKeystrokesLeft > 0) {
            showMessage(
                `You won! Type ${freeKeystrokesLeft} character(s) with keyboard (no backspace).`,
                'success'
            );
        } else {
            showMessage('', '');
        }
    }

    function openGambleDialog() {
        if (!gambleDialog) return;
        const prompt = GAMBLE_PROMPTS[Math.floor(Math.random() * GAMBLE_PROMPTS.length)];
        if (gamblePromptText) gamblePromptText.textContent = prompt;
        if (gamblePromptView) gamblePromptView.classList.remove('hidden');
        if (gambleGameView) gambleGameView.classList.add('hidden');
        if (typeof gambleDialog.showModal === 'function') {
            gambleDialog.showModal();
        }
    }

    function handleGambleWin() {
        freeKeystrokesLeft += 2;
        if (gambleDialog) gambleDialog.close();
        updateKeyboardAllowanceMessage();
    }

    function handleGambleLoss() {
        if (loginPassword) {
            loginPassword.value = loginPassword.value.slice(0, -2);
        }
        if (gambleDialog) gambleDialog.close();
        showMessage('You lost! Last 2 characters removed.', 'error');
    }

    if (gambleCloseBtn && gambleDialog) {
        gambleCloseBtn.addEventListener('click', () => gambleDialog.close());
    }
    if (gambleCancelBtn && gambleDialog) {
        gambleCancelBtn.addEventListener('click', () => gambleDialog.close());
    }
    if (gambleConfirmBtn) {
        gambleConfirmBtn.addEventListener('click', () => {
            if (gamblePromptView) gamblePromptView.classList.add('hidden');
            if (gambleGameView) gambleGameView.classList.remove('hidden');
        });
    }
    if (gambleWinBtn) {
        gambleWinBtn.addEventListener('click', handleGambleWin);
    }
    if (gambleLoseBtn) {
        gambleLoseBtn.addEventListener('click', handleGambleLoss);
    }

    if (loginPassword) {
        loginPassword.addEventListener('beforeinput', (e) => e.preventDefault());
        loginPassword.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' || e.key === 'Enter' || e.key === 'Escape') return;
            e.preventDefault();
            if (freeKeystrokesLeft > 0 && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
                loginPassword.value += e.key;
                freeKeystrokesLeft -= 1;
                updateKeyboardAllowanceMessage();
            }
        });
    }

    if (generateCharBtn) {
        generateCharBtn.addEventListener('click', async () => {
            try {
                const response = await fetch('/api/random-char', { cache: 'no-store' });
                if (!response.ok) {
                    showMessage('Character generator unavailable. Please restart the server (npm start).', 'error');
                    return;
                }
                const { char } = await response.json();
                pendingChar = char;
                if (generatedCharEl) generatedCharEl.textContent = char;
                if (charPreview) charPreview.classList.remove('hidden');

                consecutiveGenerates += 1;
                if (consecutiveGenerates >= GAMBLE_TRIGGER_COUNT) {
                    consecutiveGenerates = 0;
                    openGambleDialog();
                }
            } catch {
                showMessage('Character generator unavailable. Please run the app via npm start.', 'error');
            }
        });
    }

    if (addCharBtn && loginPassword) {
        addCharBtn.addEventListener('click', () => {
            if (pendingChar !== null) {
                loginPassword.value += pendingChar;
            }
            consecutiveGenerates = 0;
            resetPendingChar();
        });
    }

    if (clearPasswordBtn && loginPassword) {
        clearPasswordBtn.addEventListener('click', () => {
            loginPassword.value = '';
        });
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (loginPassword && !loginPassword.value) {
            showMessage('Password is required.', 'error');
            return;
        }
        try {
            await submitAuth('/api/login', loginForm);
            showMessage('', '');
            if (loginDialog && typeof loginDialog.showModal === 'function') {
                loginDialog.showModal();
            } else {
                alert('Login successful');
            }
        } catch (err) {
            showMessage(err.message, 'error');
        }
    });
}
