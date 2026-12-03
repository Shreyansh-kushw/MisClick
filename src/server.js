const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const HOST = '127.0.0.1';
const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const STATIC_FILES = {
    '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
    '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
    '/signup.html': { file: 'signup.html', type: 'text/html; charset=utf-8' },
    '/css/style.css': { file: path.join('css', 'style.css'), type: 'text/css; charset=utf-8' },
    '/js/script.js': { file: path.join('js', 'script.js'), type: 'application/javascript; charset=utf-8' },
};

function readUsers() {
    if (!fs.existsSync(USERS_FILE)) {
        return [];
    }
    const raw = fs.readFileSync(USERS_FILE, 'utf-8').trim();
    return raw ? JSON.parse(raw) : [];
}

function writeUsers(users) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function sendJson(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk;
            if (body.length > 16 * 1024) {
                reject(Object.assign(new Error('Payload too large'), { status: 413 }));
                req.destroy();
            }
        });
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch {
                reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
            }
        });
        req.on('error', reject);
    });
}

const USERNAME_REGEX = /^[A-Za-z0-9_]+$/;
const MIN_PASSWORD_LENGTH = 8;
const LOWER_MISTYPE_POOL = 'abcdefghijklmnopqrstuvwxyz ';
const UPPER_MISTYPE_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function getMistypedChar(key, isUpper) {
    if (typeof key !== 'string' || !/^[a-zA-Z ]$/.test(key)) {
        return null;
    }
    const upper = typeof isUpper === 'boolean' ? isUpper : /^[A-Z]$/.test(key);
    const pool = upper ? UPPER_MISTYPE_POOL : LOWER_MISTYPE_POOL;
    return pool[crypto.randomInt(pool.length)];
}

function validateCredentials(body) {
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password) {
        return null;
    }
    return { username, password };
}

function validateSignupRules({ username, password }) {
    if (!USERNAME_REGEX.test(username)) {
        return 'Username can only contain letters, numbers, and underscores.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
        return 'Password must be at least 8 characters.';
    }
    return null;
}

const server = http.createServer(async (req, res) => {
    const urlPath = new URL(req.url, `http://${HOST}:${PORT}`).pathname;

    if (req.method === 'GET' && STATIC_FILES[urlPath]) {
        const asset = STATIC_FILES[urlPath];
        const filePath = path.join(PUBLIC_DIR, asset.file);
        try {
            const content = fs.readFileSync(filePath);
            res.writeHead(200, { 'Content-Type': asset.type });
            res.end(content);
        } catch {
            sendJson(res, 500, { error: 'Failed to load file' });
        }
        return;
    }

    if (req.method === 'POST' && urlPath === '/api/mistype') {
        let body;
        try {
            body = await readJsonBody(req);
        } catch (err) {
            sendJson(res, err.status || 400, { error: err.message });
            return;
        }
        const char = getMistypedChar(body.key, body.isUpper);
        if (char === null) {
            sendJson(res, 400, { error: 'Key must be an alphabetical letter or space.' });
            return;
        }
        sendJson(res, 200, { char });
        return;
    }

    if (req.method === 'POST' && (urlPath === '/api/signup' || urlPath === '/api/login')) {
        let body;
        try {
            body = await readJsonBody(req);
        } catch (err) {
            sendJson(res, err.status || 400, { error: err.message });
            return;
        }

        const creds = validateCredentials(body);
        if (!creds) {
            sendJson(res, 400, { error: 'Username and password are required.' });
            return;
        }

        const users = readUsers();
        const existing = users.find((u) => u.username.toLowerCase() === creds.username.toLowerCase());

        if (urlPath === '/api/signup') {
            const ruleError = validateSignupRules(creds);
            if (ruleError) {
                sendJson(res, 400, { error: ruleError });
                return;
            }
            if (existing) {
                sendJson(res, 409, { error: 'Username already exists.' });
                return;
            }
            const { salt, hash } = hashPassword(creds.password);
            users.push({ username: creds.username, salt, hash, createdAt: new Date().toISOString() });
            writeUsers(users);
            sendJson(res, 201, { message: 'Account creation successfully, please login.' });
            return;
        }

        if (!existing || !verifyPassword(creds.password, existing.salt, existing.hash)) {
            sendJson(res, 401, { error: 'Invalid username or password.' });
            return;
        }

        sendJson(res, 200, { message: 'Login successful.' });
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
});

if (require.main === module) {
    server.listen(PORT, HOST, () => {
        console.log(`MisType server running at http://localhost:${PORT}`);
    });
}

module.exports = { server, hashPassword, verifyPassword, getMistypedChar };
