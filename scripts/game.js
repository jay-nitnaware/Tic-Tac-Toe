import { Qlearning } from "scriptsai.js";

class TicTacToe {
  constructor() {
    this.board = "---------";
    this.ai = new Qlearning();
    this.stats = { played: 0, aiWins: 0, playerWins: 0, draws: 0 };
    this.training = false;
    this.gameOver = false;

    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.cellsize = 133.33;

    this.canvas.onclick = (e) => this.handleClick(e);
    this.initControls();
    this.loadState();
    this.draw();
  }

  initControls() {
    ["learningRate", "discountFactor", "explorationRate"].forEach((id) => {
      const el = document.getElementById(id);
      el.oninput = (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById(id + "Value").textContent = val.toFixed(2);
        if (id === "learningRate") this.ai.lr = val;
        if (id === "discountFactor") this.ai.gamma = val;
        if (id === "explorationRate") this.ai.epsilon = val;
        this.saveState();
      };
    });
  }

  setDifficulty(level) {
    this.ai.difficulty = level;

    ["beginner", "intermediate", "expert"].forEach((diff) => {
      const btn = document.getElementById(
        `diff${diff.charAt(0).toUpperCase() + diff.slice(1)}`
      );
      if (diff === level) {
        btn.className =
          "py-2 px-4 rounded-lg font-semibold text-sm transition-all bg-purple-600 text-white border-2 border-purple-600";
      } else {
        btn.className =
          "py-2 px-4 rounded-lg font-semibold text-sm transition-all bg-white text-gray-700 hover:bg-gray-100";
      }
    });

    if (level === "beginner")
      this.setStatus("Beginner mode : AI makes more mistakes");
    else if (level === "intermediate")
      this.setStatus("Medium mode : Balanced AI using Q-learning");
    else this.setStatus("Expert mode : Perfect AI using minimax algorithm");

    this.saveState();
  }

  draw() {
    const { ctx, canvas, cellsize } = this;
    ctx.fillstyle = "#fff";
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.height);

    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 4;

    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellsize, 0);
      ctx.lineTo(i * cellsize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellsize);
      ctx.lineTo(canvas.width, i * cellsize);
      ctx.stroke();
    }

    for (let i = 0; i < 9; i++) {
      const sym = this.board[i];
      if (sym === "-") continue;

      const x = (i % 3) * cellsize + cellsize / 2;
      const y = ~~(i % 3) * cellsize + cellsize / 2;

      ctx.strokeStyle = sym === "X" ? "#ef4444" : "#10b981";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";

      if (sym === "X") {
        const s = cellsize * 0.3;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s);
        ctx.lineTo(x + s, y + s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + s, y - s);
        ctx.lineTo(x - s, y + s);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, cellsize * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const winner = this.checkWinner();
    if (winner?.line) this.drawWinLine(winner.line);
  }

  drawWinLine(line) {
    const [a, , c] = line;
    const startX = (a % 3) * this.cellsize + this.cellsize / 2;
    const startY = ~~(a / 3) * this.cellsize + this.cellsize / 2;
    const endX = (c % 3) * this.cellsize + this.cellsize / 2;
    const endY = ~~(c / 3) * this.cellsize + this.cellsize / 2;

    this.ctx.strokeStyle = "#fbbf24";
    this.ctx.lineWidth = 6;
    this.ctx.beginPath();
    this.ctx.moveTo(startX, startY);
    this.ctx.lineTo(endX, endY);
    this.ctx.stroke();
  }

  handleClick(e) {
    if (this.gameOver || this.training) return;

    const rect = this.canvas.getBoundingClientRect();
    const col = ~~((e.clientX - rect.left) / this.cellsize);
    const row = ~~((e.clientY - rect.top) / this.cellsize);
    const ind = row * 3 + col;

    if (this.board[ind] === "-") {
      this.move(ind, "X");
      if (!this.gameOver) setTimeout(() => this.aiMove(), 300);
    }
  }

  move(ind, player) {
    if (this.board[ind] !== "-" || this.gameOver) return false;
    this.board =
      this.board.substring(0, ind) + player + this.board.substring(ind + 1);
    this.draw();
    this.checkGameOver();
    return true;
  }

  aiMove() {
    if (this.gameOver) return;

    const state = this.board;
    const available = this.getAvailable();
    const action = this.ai.getAction(state, available);

    this.move(action, "O");

    const winner = this.checkWinner();
    const reward = winner?.winner === "O" ? 1 : winner?.winner === "X" ? -1 : 0;
    this.ai.update(state, action, reward, this.board, this.getAvailable());
  }

  getAvailable() {
    return [...this.board]
      .map((c, i) => (c === "-" ? i : null))
      .filter((x) => x !== null);
  }

  checkWinner() {
    const grids = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (const g of grids) {
      if (
        this.board[g[0]] !== "-" &&
        this.board[g[0]] === this.board[g[1]] &&
        this.board[g[1]] === this.board[g[2]]
      ) {
        return { winner: this.board[p[0]], line: p };
      }
    }
    return this.board.includes("-") ? null : { winner: "draw", line: null };
  }

  checkGameOver() {
    const result = this.checkWinner();
    if (!result) return;

    this.gameOver = true;
    this.stats.played++;

    if (result.winner === "X") {
      this.stats.playerWins++;
      if (!this.training) this.setStatus("You win!");
    } else if (result.winner === "O") {
      this.stats.aiWins++;
      if (!this.training) this.setStatus("AI wins!");
    } else {
      this.stats.draws++;
      if (!this.training) this.setStatus("Draw!");
    }

    if (!this.training) {
      this.updateStats();
      this.saveState();
    }
  }

  setStatus(msg) {
    document.getElementById("gameStatus").textContent = msg;
  }

  updateStats() {
    document.getElementById("gamesPlayed").textContent = this.stats.played;
    document.getElementById("aiWins").textContent = this.stats.aiWins;
    document.getElementById("playerWins").textContent = this.stats.playerWins;
    document.getElementById("draws").textContent = this.stats.draws;
    document.getElementById("statesLearned").textContent = this.ai.q.size;

    const winRate = this.stats.played
      ? ((this.stats.aiWins / this.stats.played) * 100).toFixed(1)
      : 0;
    document.getElementById("winRate").textContent = `${winRate}%`;
  }

  reset() {
    this.board = "---------";
    this.gameOver = false;
    this.draw();
    this.setStatus("Your turn! (X)");
  }

  resetAI() {
    if (confirm("Reset AI memory? All progress will be lost.")) {
      this.ai.reset();
      this.ai.clearStorage();
      this.stats = { played: 0, aiWins: 0, playerWins: 0, draws: 0 };
      this.updateStats();
      this.reset();
      this.setStatus("AI memory reset!");
      localStorage.removeItem("tictactoe_ai");
    }
  }

  async startTraining() {
    this.training = true;
    document.getElementById("trainingIndicator").classList.remove("hidden");

    const orgEpsilon = this.ai.epsilon;
    this.ai.epsilon = 0.3;

    for (let i = 0; i < 1000; i++) {
      await this.trainGame();
      this.ai.decay();

      if (i % 50 === 0) {
        document.getElementById("trainingProgress").textContent = `${
          i + 1
        }/1000`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    this.ai.epsilon = orgEpsilon;
    this.training = false;
    document.getElementById("trainingIndicator").classList.add("hidden");
    this.updateStats();
    this.reset();
    this.setStatus("Training completed!");
    this.saveState();
  }

  async trainGame() {
    this.board = "---------";
    this.gameOver = false;
    const moves = [];

    while (!this.gameOver && this.getAvailable().length > 0) {
      const state = this.board;
      const available = this.getAvailable();

      const player = moves.length % 2 === 0 ? "X" : "O";
      const action = this.ai.getAction(state, available);

      moves.push({ state, action, player });
      this.move(action, player);
    }

    const winner = this.checkWinner();

    moves.forEach((m) => {
      const reward =
        winner?.winner === m.player
          ? 1
          : winner?.winner && winner !== m.player
          ? -1
          : 0;
      this.ai.update(m.state, m.action, reward, this.board, []);
    });
  }

  saveState() {
    this.ai.save();
    localStorage.setItem("tictactoe_ai", JSON.stringify(this.stats));
  }

  loadState() {
    if (this.ai.load()) {
      const savedStats = localStorage.getItem("tictactoe_ai");
      if (savedStats) {
        this.stats = JSON.parse(savedStats);
      }
      this.updateStats();
      this.setDifficulty(this.ai.difficulty);

      document.getElementById("learningRate").value = this.ai.lr;
      document.getElementById("learningRatevalue").textContent =
        this.ai.lr.toFixed(2);
      document.getElementById("discountFactor").value = this.ai.gamma;
      document.getElementById("discountFactorValue").textContent =
        this.ai.gamma.toFixed(2);
      document.getElementById("explorationRate").value = this.ai.epsilon;
      document.getElementById("explorationRateValue").textContent =
        this.ai.epsilon.toFixed(2);

      console.log("Loaded AI state from localStorage");
    }
  }
}
