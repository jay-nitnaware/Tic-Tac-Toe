import {Qlearning} from "scripts\ai.js"

class TicTacToe{
    constructor(){
        this.board = "---------";
        this.ai = new Qlearning();
        this.stats = {played : 0, aiWins : 0, playerWins : 0, draws : 0};
        this.training = false;
        this.gameOver = false;

        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.cellsize = 133.33;

        this.canvas.onclick = e => this.handleClick(e);
        this.initControls();
        this.loadState();
        this.draw();
    }

    initControls(){
        ["learningRate", "discountFactor", "explorationRate"].forEach(id => {
            const el = document.getElementById(id);
            el.oninput = e => {
                const val = parseFloat(e.target.value);
                document.getElementById(id + "Value").textContent = val.toFixed(2);
                if(id === "learningRate") this.ai.lr = val;
                if(id === "discountFactor") this.ai.gamma = val;
                if(id === "explorationRate") this.ai.epsilon = val;
                this.saveState();
            };
        });
    }

    setDifficulty(level){
        this.ai.difficulty = level;

        ["beginner", "intermediate", "expert"].forEach(diff => {
            const btn = document.getElementById(`diff${diff.charAt(0).toUpperCase() + diff.slice(1)}`);
            if(diff === level){
                btn.className = 'py-2 px-4 rounded-lg font-semibold text-sm transition-all bg-purple-600 text-white border-2 border-purple-600';
            }
            else{
                btn.className = 'py-2 px-4 rounded-lg font-semibold text-sm transition-all bg-white text-gray-700 hover:bg-gray-100';
            }
        });

        if(level === "beginner") this.setStatus("Beginner mode : AI makes more mistakes");
        else if(level === "intermediate") this.setStatus("Medium mode : Balanced AI using Q-learning");
        else this.setStatus("Expert mode : Perfect AI using minimax algorithm");

        this.saveState();
    }

    draw(){
        const {ctx, canvas, cellsize} = this;
        ctx.fillstyle = "#fff";
        ctx.fillRect(0, 0, canvas.clientWidth, canvas.height);

        ctx.strokeStyle = "#8b5cf6";
        ctx.lineWidth = 4;

        for(let i = 1; i < 3; i++){
            ctx.beginPath();
            ctx.moveTo(i * cellsize, 0);
            ctx.lineTo(i * cellsize, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * cellsize);
            ctx.lineTo(canvas.width, i * cellsize);
            ctx.stroke();
        }

        for(let i = 0; i < 9; i++){
            const sym = this.board[i];
            if(sym === "-") continue;

            const x = (i % 3) * cellsize + cellsize / 2;
            const y = ~~(i % 3) * cellsize + cellsize / 2;

            ctx.strokeStyle = sym === "X" ? "#ef4444" : "#10b981";
            ctx.lineWidth = 8;
            ctx.lineCap = "round";

            if(sym === "X"){
                const s = cellsize * 0.3;
                ctx.beginPath();
                ctx.moveTo(x - s, y - s);
                ctx.lineTo(x + s, y + s);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + s, y - s);
                ctx.lineTo(x - s, y + s);
                ctx.stroke();
            }
            else{
                ctx.beginPath();
                ctx.arc(x, y, cellsize * 0.3, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        const winner = this.checkWinner();
        if(winner?.line) this.drawWinLine(winner.line);
    }

    drawWinLine(line){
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

    handleClick(e){
        if(this.gameOver || this.training) return;

        const rect = this.canvas.getBoundingClientRect();
        const col = ~~((e.clientX - rect.left) / this.cellsize);
        const row = ~~((e.clientY - rect.top) / this.cellsize);
        const ind = row * 3 + col;

        if(this.board[ind] === "-"){
            this.move(ind, "X");
            if(!this.gameOver) setTimeout(() => this.aiMove(), 300);
        }
    }

    move(ind, player){
        if(this.board[ind] !== "-" || this.gameOver) return false;
        this.board = this.board.substring(0, ind) + player + this.board.substring(ind + 1);
        this.draw();
        this.checkGameOver();
        return true;
    }

    aiMove(){
        if(this.gameOver) return;

        const state = this.board;
        const available = this.getAvailable();
        const action = this.ai.getAction(state, available);

        this.move(action, "O");

        const winner = this.checkWinner();
        const reward = winner?.winner === "O" ? 1 : winner?.winner === "X" ? -1 : 0;
        this.ai.update(state, action, reward, this.board, this.getAvailable());
    }
}