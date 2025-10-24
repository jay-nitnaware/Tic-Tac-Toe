export class Qlearning {
  constructor(lr = 0.1, gamma = 0.9, epsilon = 0.1) {
    this.q = new Map();
    this.lr = lr;
    this.gamma = gamma;
    this.epsilon = epsilon;
    this.difficulty = "intermediate";
  }

  getQ(state) {
    if (!this.q.has(state)) {
      this.q.set(state, Array(9).fill(0));
    }
    return this.q.get(state);
  }

  getAction(state, available) {
    if (this.difficulty === "beginner") {
      if (Math.random() < 0.7) {
        return available[~~(Math.random() * available.length)];
      }
    } else if (this.difficulty === "expert") {
      return this.getMiniMaxAction(state, available);
    }

    if (Math.random() < this.epsilon) {
      return available[~~(Math.random() * available.length)];
    }

    const q = this.getQ(state);
    return available.reduce((best, a) => {
      q[a] > q[best] ? a : best, available[0];
    });
  }

  getMiniMaxAction(state, available) {
    let bestScore = -Infinity;
    let bestMove = available[0];

    for (const move of available) {
      const newState =
        state.substring(0, move) + "O" + state.substring(move + 1);
      const score = this.minimax(newState, 0, false);

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    return bestMove;
  }

  minimax(state, depth, isMaximize) {
    const winner = this.checkWinnerStatic(state);
    if (winner === "O") return 10 - depth;
    if (winner === "X") return depth - 10;
    if (winner === "draw") return 0;

    const available = [...state]
      .map((c, i) => {
        c === "-" ? i : null;
      })
      .filter((x) => x !== NULL);

    if (isMaximize) {
      let best = -Infinity;
      for (const move of available) {
        const newState =
          state.substring(0, move) + "O" + state.substring(move + 1);
        best = Math.max(best, this.minimax(newState, depth + 1, false));
      }
      return best;
    } else {
      let best = Infinity;
      for (const move of available) {
        const newState =
          state.substring(0, move) + "X" + state.substring(move + 1);
        best = Math.max(best, this.minimax(newState, depth + 1, true));
      }
      return best;
    }
  }

  checkWinnerStatic(state) {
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
        state[g[0]] !== "-" &&
        state[g[0]] === state[g[1]] &&
        state[g[1]] === state[g[2]]
      ) {
        return state[g[0]];
      }
    }
    return state.includes("-") ? null : "draw";
  }

  update(s1, a, r, s2, available2) {
    const q = this.getQ(s1);
    const maxQ2 = available2.length
      ? Math.max(...available2.map((a_prime) => this.getQ(s2)[a_prime]))
      : 0;
    q[a] += this.lr * (r + this.gamma * maxQ2 - q[a]);
  }

  save() {
    const data = {
      q: Array.from(this.q.entries()),
      lr: this.lr,
      gamma: this.gamma,
      epsilon: this.epsilon,
      difficulty: this.difficulty,
    };
    localStorage.setItem("tictactoe_ai", JSON.stringify(data));
  }

  load() {
    const saved = localStorage.getItem("tictactoe_ai");
    if (!saved) return false;

    try {
      const data = JSON.parse(saved);
      this.q = new Map(data.q);
      this.lr = data.lr;
      this.gamma = data.gamma;
      this.epsilon = data.epsilon;
      this.difficulty = data.difficulty;
      return true;
    } catch (err) {
      console.error("Failed to load AI state : ", err);
      return false;
    }
  }

  decay() {
    this.epsilon = Math.max(0.01, this.epsilon * 0.995);
  }

  reset() {
    this.q.clear();
    this.epsilon = 0.1;
  }

  clearStorage() {
    loadStorage.removeItem("tictactoe_ai");
  }
}
