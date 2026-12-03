# MisType

**MisType** is a playful "impossible login" web app where creating an account is easy, but logging back in turns your password field into a test of patience and luck.

## Demo

<video src="./demo.mp4" controls width="640"></video>

[Watch demo.mp4](./demo.mp4)

## How It Works

### 1. Sign Up
On the Sign Up page (`signup.html`), you can type normally to create an account:
- **Username**: Letters, numbers, and underscores only (`A-Z`, `a-z`, `0-9`, `_`).
- **Password**: At least 8 characters.
- After a successful signup, you are redirected to the Login page with a confirmation message prompting you to log in.

### 2. Logging In (No Typing Allowed!)
On the Login page (`index.html`), the password field locks out normal typing:
- **No typing or backspacing**: You cannot type directly into the password box or press Backspace to delete mistakes.
- **No copy/paste or right-click**: Copy, cut, paste, drag-and-drop, and right-clicking are disabled on both username and password fields.
- **Show / Hide Password**: Use the eye icon inside the password box to see what characters you've built so far.
- **Build Your Password One Character at a Time**:
  - Click the **dice icon** next to the password field to generate a random character (`a-z`, `A-Z`, `0-9`, or common symbols).
  - If you want the character, click **Add** to append it to your password.
  - If you don't want it, simply click the **dice icon** again — the previous character is discarded and a new one appears.
  - Made a mistake? Your only reset option is **Clear**, which wipes the entire password field.
- **Success**: When your password matches your account, clicking **Login** shows a **Login successful!** dialog.

### 3. The 30-Discard Gamble System
Keep rejecting generated characters **30 times in a row** without adding one, and a modal dialog pops up daring you to **Gamble** (with a random taunt) or **Cancel**:
- **Win**: You earn **2 keyboard characters** — the dice button is temporarily disabled while you type any 2 characters directly from your keyboard (Backspace is still blocked!).
- **Lose**: The **last 2 characters** of your password are removed.

### 4. The 10 Mini-Games (No Draws Possible)
Every time you click **Gamble**, one of these 10 quick mini-games is chosen at random:

1. **Coin Flip** — Pick Heads or Tails and flip the coin.
2. **3-Cup Shell Game** — Track the ball as 3 cups shuffle across the screen, then pick the right cup.
3. **Timing Bar** — Stop the moving needle inside the green target zone.
4. **Safe Tile** — Pick 1 of 4 tiles (2 safe, 2 bombs) without hitting a bomb.
5. **Higher or Lower** — Guess whether the next number (`1–13`, never equal) will be higher or lower.
6. **Russian Roulette** — Spin a 6-chamber cylinder (3 loaded, 3 empty) and pull the trigger once.
7. **Odd or Even Dice** — Pick Odd or Even and roll a 6-sided die.
8. **Reaction Test** — Wait for the box to turn green (clicking early loses) and click within `350ms`.
9. **Memory Flash** — Memorize a 4-symbol code flashed for `500ms` and enter it back.
10. **Stroop Color Trap** — Click the **ink color** of the displayed word (not what the word says) within `1.5s`.

## Running the Project

Requires **Node.js** (no external packages or installation needed).

1. Start the server:
   ```bash
   npm start
   ```
   *(Or `npm run dev` to auto-restart when server files change.)*
2. Open `http://localhost:3000` in your browser.

## Project Structure

```text
MisType/
├── demo.mp4             # Demo video
├── package.json         # Start and dev scripts
├── public/              # Frontend pages, styles, and browser scripts
│   ├── index.html       # Login page + gamble modal
│   ├── signup.html      # Account registration page
│   ├── css/style.css    # Layout and mini-game styles
│   └── js/
│       ├── games.js     # The 10 zero-draw mini-games
│       └── script.js    # Form handling, restrictions, and gamble flow
├── src/
│   └── server.js        # Local web server, auth handling, and random character generator
└── data/
    └── users.json       # Saved user accounts (created automatically on first signup)
```
