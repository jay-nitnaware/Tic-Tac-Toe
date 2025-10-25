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
}