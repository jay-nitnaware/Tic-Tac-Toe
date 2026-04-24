# 🎮 Tic-Tac-Toe AI — Q-Learning & Minimax

An interactive, browser-based Tic-Tac-Toe game featuring an AI opponent powered by **Q-Learning (Reinforcement Learning)** and a **Minimax algorithm** for expert-level play. Built entirely with vanilla JavaScript and styled with Tailwind CSS — no backend, no dependencies to install.

![Game Preview](https://img.shields.io/badge/Language-JavaScript-yellow?logo=javascript) ![Tailwind CSS](https://img.shields.io/badge/Styled_with-Tailwind_CSS-38bdf8?logo=tailwindcss) ![Status](https://img.shields.io/badge/Status-Active-brightgreen)

---

## ✨ Features

- **Reinforcement Learning AI** — The AI uses Q-Learning to learn and improve from self-play training sessions
- **Minimax Algorithm** — Expert difficulty employs perfect minimax search for unbeatable play
- **Three Difficulty Levels** — Beginner (random bias), Intermediate (Q-Learning), Expert (Minimax)
- **Tunable AI Parameters** — Adjust Learning Rate (α), Discount Factor (γ), and Exploration Rate (ε) in real time via sliders
- **AI Self-Training** — Trigger 1000 training games on demand; watch the AI improve against itself
- **Persistent AI Memory** — AI Q-table is saved to `localStorage` so it remembers what it has learned between sessions
- **Live Stats Dashboard** — Tracks games played, AI wins, player wins, and draws
- **Canvas-based Board** — Smooth rendering via HTML5 Canvas with hover effects
- **Responsive UI** — Works on desktop and mobile browsers

---

## 🗂️ Project Structure

```
Tic-Tac-Toe/
├── game.html          # Main entry point — full UI with Tailwind CSS
└── scripts/
    ├── ai.js          # Q-Learning agent (Qlearning class) + Minimax logic
    ├── game.js        # TicTacToe class — board state, rendering, game loop
    └── main.js        # Entry point — bootstraps TicTacToe on DOM load
```

---

## 🧠 How the AI Works

### Q-Learning (Beginner / Intermediate)
The AI maintains a **Q-table** mapping board states to action values. After each move, it applies the Bellman equation to update its knowledge:

```
Q(s, a) ← Q(s, a) + α * [r + γ * max Q(s', a') - Q(s, a)]
```

| Parameter | Symbol | Default | Effect |
|-----------|--------|---------|--------|
| Learning Rate | α | 0.1 | How fast the AI updates its Q-values |
| Discount Factor | γ | 0.9 | How much the AI values future rewards |
| Exploration Rate | ε | 0.1 | Probability of choosing a random move (exploration vs exploitation) |

- **Beginner** — 70% random moves; ignores Q-table most of the time
- **Intermediate** — ε-greedy policy using the Q-table; balances exploration and exploitation
- **Expert** — Full Minimax search; guarantees optimal play (never loses)

### Persistence
The Q-table and all hyperparameters are serialized to `localStorage` under the key `tictactoe_ai`, so the AI retains its learned policy across browser sessions.

---

## 🚀 Getting Started

Since this is a pure front-end project, no installation is required.

### Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/jay-nitnaware/Tic-Tac-Toe.git
   cd Tic-Tac-Toe
   ```

2. **Open in a browser**
   ```bash
   # Option 1 — Direct open (may block ES modules)
   open game.html

   # Option 2 — Serve locally (recommended)
   npx serve .
   # Then visit http://localhost:3000/game.html
   ```

   > **Note:** Because the scripts use ES6 `import/export` modules, open `game.html` through a local HTTP server rather than the `file://` protocol to avoid CORS errors.

---

## 🎮 How to Play

1. Open `game.html` in your browser.
2. **You are X** — click any cell on the canvas to make your move.
3. The AI responds as **O**.
4. Use the controls panel on the right to:
   - **New Game** — Reset the board
   - **Train AI (1000 games)** — Let the AI self-play 1000 games to improve
   - **Reset AI Memory** — Clear the Q-table and start fresh
   - **Difficulty** — Switch between Beginner, Medium, and Expert
   - **Sliders** — Fine-tune Learning Rate, Discount Factor, and Exploration Rate

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| HTML5 Canvas | Game board rendering |
| Vanilla JavaScript (ES6 Modules) | Game logic, AI, and UI |
| Tailwind CSS (CDN) | Responsive styling |
| localStorage | Persistent AI memory |

---