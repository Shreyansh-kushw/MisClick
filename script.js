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
