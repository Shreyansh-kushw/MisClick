document.addEventListener("DOMContentLoaded", () => {
    const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    const MIN_PASSWORD_LENGTH = 6;
    const PASSWORD_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    const elements = {
        navbar: document.querySelector(".navbar"),
        signupTab: document.getElementById("signupTab"),
        loginTab: document.getElementById("loginTab"),
        signupSection: document.getElementById("signupSection"),
        loginSection: document.getElementById("loginSection"),
        dashboardSection: document.getElementById("dashboardSection"),
        dashboardHeading: document.getElementById("dashboardHeading"),
        welcomeUserText: document.getElementById("welcomeUserText"),
        backToLoginBtn: document.getElementById("backToLoginBtn"),

        signupForm: document.getElementById("signupForm"),
        firstNameInput: document.getElementById("firstName"),
        lastNameInput: document.getElementById("lastName"),
        signupEmailInput: document.getElementById("signupEmail"),
        signupPasswordInput: document.getElementById("signupPassword"),
        confirmPasswordInput: document.getElementById("confirmPassword"),
        passwordStatus: document.getElementById("passwordStatus"),
        signupError: document.getElementById("signupError"),
        signupSuccess: document.getElementById("signupSuccess"),
        signupSuccessHeading: document.getElementById("signupSuccessHeading"),
        goToLoginBtn: document.getElementById("goToLoginBtn"),

        loginForm: document.getElementById("loginForm"),
        loginEmailInput: document.getElementById("loginEmail"),
        loginPasswordInput: document.getElementById("loginPassword"),
        clearPasswordBtn: document.getElementById("clearPasswordBtn"),
        gameSection: document.getElementById("gameSection"),
        gameGrid: document.getElementById("gameGrid"),
        gameCells: document.querySelectorAll(".game-cell"),
        checkPatternBtn: document.getElementById("checkPatternBtn"),
        characterCount: document.getElementById("characterCount"),
        generatedMessage: document.getElementById("generatedMessage"),
        loginError: document.getElementById("loginError"),
    };

    // Grid cell values: 0 = empty, 1 = O, 2 = X
    let gridState = Array(9).fill(0);

    function setMessage(element, text, type = "") {
        element.textContent = text;
        element.classList.remove("is-success", "is-error");
        if (type) {
            element.classList.add(type === "success" ? "is-success" : "is-error");
        }
    }

    function clearMessage(element) {
        setMessage(element, "");
    }

    function isValidGmail(email) {
        return GMAIL_REGEX.test(email);
    }

    function resetPasswordVisibility(container) {
        container.querySelectorAll(".eye-btn").forEach((button) => {
            const input = document.getElementById(button.dataset.target);
            input.type = "password";
            button.setAttribute("aria-pressed", "false");
            button.setAttribute("aria-label", input.id === "confirmPassword" ? "Show confirm password" : "Show password");
            button.querySelector(".icon-eye").classList.remove("hidden");
            button.querySelector(".icon-eye-off").classList.add("hidden");
        });
    }

    function clearInvalidStates(form) {
        form.querySelectorAll("input").forEach((input) => input.setAttribute("aria-invalid", "false"));
    }

    function resetSignupView() {
        elements.signupForm.reset();
        clearInvalidStates(elements.signupForm);
        resetPasswordVisibility(elements.signupForm);
        elements.signupForm.classList.remove("hidden");
        elements.signupSuccess.classList.add("hidden");
        clearMessage(elements.passwordStatus);
        clearMessage(elements.signupError);
    }

    function setGameVisibility(isOpen) {
        elements.gameSection.classList.toggle("hidden", !isOpen);
        elements.loginPasswordInput.setAttribute("aria-expanded", String(isOpen));

        if (!isOpen) {
            resetGrid();
            clearMessage(elements.generatedMessage);
        }
    }

    function switchView(viewName) {
        const isSignup = viewName === "signup";
        const isLogin = viewName === "login";
        const isDashboard = viewName === "dashboard";

        elements.navbar.classList.toggle("hidden", isDashboard);
        elements.signupSection.classList.toggle("hidden", !isSignup);
        elements.loginSection.classList.toggle("hidden", !isLogin);
        elements.dashboardSection.classList.toggle("hidden", !isDashboard);

        elements.signupTab.classList.toggle("active", isSignup);
        elements.loginTab.classList.toggle("active", isLogin);

        if (isSignup) {
            elements.signupTab.setAttribute("aria-current", "page");
            elements.loginTab.removeAttribute("aria-current");
            resetSignupView();
        } else if (isLogin) {
            elements.loginTab.setAttribute("aria-current", "page");
            elements.signupTab.removeAttribute("aria-current");
            clearInvalidStates(elements.loginForm);
            resetPasswordVisibility(elements.loginForm);
        }

        setGameVisibility(false);
        clearMessage(elements.signupError);
        clearMessage(elements.loginError);
    }

    function togglePasswordVisibility(button) {
        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);
        const isHidden = input.type === "password";
        const fieldName = targetId === "confirmPassword" ? "confirm password" : "password";

        input.type = isHidden ? "text" : "password";
        button.setAttribute("aria-pressed", String(isHidden));
        button.setAttribute("aria-label", isHidden ? `Hide ${fieldName}` : `Show ${fieldName}`);

        const eyeIcon = button.querySelector(".icon-eye");
        const eyeOffIcon = button.querySelector(".icon-eye-off");
        eyeIcon.classList.toggle("hidden", isHidden);
        eyeOffIcon.classList.toggle("hidden", !isHidden);
    }

    function updatePasswordMatchStatus() {
        const password = elements.signupPasswordInput.value;
        const confirm = elements.confirmPasswordInput.value;

        if (!confirm) {
            clearMessage(elements.passwordStatus);
            return;
        }

        if (password === confirm) {
            setMessage(elements.passwordStatus, "✓ Passwords match", "success");
        } else {
            setMessage(elements.passwordStatus, "✗ Passwords do not match", "error");
        }
    }

    function validateSignupForm() {
        const firstName = elements.firstNameInput.value.trim();
        const lastName = elements.lastNameInput.value.trim();
        const email = elements.signupEmailInput.value.trim();
        const password = elements.signupPasswordInput.value;
        const confirmPassword = elements.confirmPasswordInput.value;

        if (!firstName || !lastName) {
            return { message: "Please enter your first and last name.", field: firstName ? elements.lastNameInput : elements.firstNameInput };
        }
        if (!isValidGmail(email)) {
            return { message: "Please enter a valid @gmail.com address.", field: elements.signupEmailInput };
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            return { message: `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`, field: elements.signupPasswordInput };
        }
        if (password !== confirmPassword) {
            return { message: "Passwords do not match.", field: elements.confirmPasswordInput };
        }

        return null;
    }

    function handleSignupSubmit(event) {
        event.preventDefault();
        clearInvalidStates(elements.signupForm);

        const error = validateSignupForm();
        if (error) {
            error.field.setAttribute("aria-invalid", "true");
            setMessage(elements.signupError, error.message, "error");
            error.field.focus();
            return;
        }

        clearMessage(elements.signupError);
        elements.signupForm.classList.add("hidden");
        elements.signupSuccess.classList.remove("hidden");
        elements.signupSuccessHeading.focus();
    }

    function updateCharacterCount() {
        const count = elements.loginPasswordInput.value.length;
        elements.characterCount.textContent = `Characters generated: ${count}`;
    }

    function resetGrid() {
        gridState = Array(9).fill(0);
        elements.gameCells.forEach((cell, index) => {
            cell.textContent = "";
            cell.setAttribute("aria-label", `Cell ${index + 1}, empty`);
        });
    }

    function handleGridCellClick(event) {
        const cell = event.target.closest(".game-cell");
        if (!cell) return;

        const index = Number(cell.dataset.index);
        // Cycle empty -> O (1) -> X (2) -> O (1)
        gridState[index] = gridState[index] === 1 ? 2 : 1;

        const symbol = gridState[index] === 1 ? "O" : "X";
        cell.textContent = symbol;
        cell.setAttribute("aria-label", `Cell ${index + 1}, ${symbol}`);

        clearMessage(elements.generatedMessage);
    }

    function generateCharacterFromGrid() {
        if (gridState.includes(0)) {
            setMessage(elements.generatedMessage, "Please fill all 9 boxes first!", "error");
            return;
        }

        // Convert the 9 binary choices (O = 0, X = 1) into an integer 0..511
        const patternNumber = gridState.reduce((acc, value) => acc * 2 + (value - 1), 0);
        const generatedChar = PASSWORD_CHARS[patternNumber % PASSWORD_CHARS.length];

        elements.loginPasswordInput.value += generatedChar;
        updateCharacterCount();
        clearMessage(elements.loginError);
        setMessage(elements.generatedMessage, "✓ Character generated successfully!", "success");
        resetGrid();
    }

    function clearLoginPassword() {
        elements.loginPasswordInput.value = "";
        updateCharacterCount();
        clearMessage(elements.generatedMessage);
        clearMessage(elements.loginError);
        resetGrid();
    }

    function handleLoginSubmit(event) {
        event.preventDefault();
        clearInvalidStates(elements.loginForm);

        const email = elements.loginEmailInput.value.trim();
        const password = elements.loginPasswordInput.value;

        if (!isValidGmail(email)) {
            elements.loginEmailInput.setAttribute("aria-invalid", "true");
            setMessage(elements.loginError, "Please enter a valid @gmail.com address.", "error");
            elements.loginEmailInput.focus();
            return;
        }

        if (password.length === 0) {
            elements.loginPasswordInput.setAttribute("aria-invalid", "true");
            setMessage(elements.loginError, "Please generate your password using the Tic-Tac-Toe grid first.", "error");
            setGameVisibility(true);
            elements.gameCells[0].focus();
            return;
        }

        clearMessage(elements.loginError);

        // Replace this placeholder view transition with `window.location.href = "your-page.html";`
        // once you create your separate post-login page.
        elements.welcomeUserText.textContent = `Signed in as ${email}`;
        switchView("dashboard");
        elements.dashboardHeading.focus();
    }

    // Initialize ARIA invalid states
    clearInvalidStates(elements.signupForm);
    clearInvalidStates(elements.loginForm);

    // Event bindings
    elements.signupTab.addEventListener("click", () => switchView("signup"));
    elements.loginTab.addEventListener("click", () => switchView("login"));
    elements.goToLoginBtn.addEventListener("click", () => switchView("login"));
    elements.backToLoginBtn.addEventListener("click", () => {
        elements.loginForm.reset();
        clearLoginPassword();
        switchView("login");
    });

    document.querySelectorAll(".eye-btn").forEach((button) => {
        button.addEventListener("click", () => togglePasswordVisibility(button));
    });

    elements.signupPasswordInput.addEventListener("input", updatePasswordMatchStatus);
    elements.confirmPasswordInput.addEventListener("input", updatePasswordMatchStatus);
    elements.signupForm.addEventListener("input", (event) => {
        if (event.target.matches("input")) {
            event.target.setAttribute("aria-invalid", "false");
        }
        clearMessage(elements.signupError);
    });
    elements.signupForm.addEventListener("submit", handleSignupSubmit);

    elements.loginPasswordInput.addEventListener("click", () => setGameVisibility(true));
    elements.loginPasswordInput.addEventListener("keydown", (event) => {
        if (event.key === " ") {
            event.preventDefault();
            setGameVisibility(true);
            elements.gameCells[0].focus();
        }
    });

    elements.gameGrid.addEventListener("click", handleGridCellClick);
    elements.checkPatternBtn.addEventListener("click", generateCharacterFromGrid);
    elements.clearPasswordBtn.addEventListener("click", () => {
        elements.loginPasswordInput.setAttribute("aria-invalid", "false");
        clearLoginPassword();
    });
    elements.loginEmailInput.addEventListener("input", () => {
        elements.loginEmailInput.setAttribute("aria-invalid", "false");
        clearMessage(elements.loginError);
    });
    elements.loginForm.addEventListener("submit", handleLoginSubmit);
});
