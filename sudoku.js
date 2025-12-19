// generator
class SudokuGenerator 
{
    constructor() 
    {
        this.grid = [];
        this.solution = null;
        this.solveSteps = [];
    }

    initGrid() 
    {
        this.grid = Array.from({ length: 9 }, () => Array(9).fill(0));
    }

    isValid(row, col, num) 
    {
        for (let i = 0; i < 9; i++) 
        {
            if (this.grid[row][i] === num) return false;
            if (this.grid[i][col] === num) return false;
        }

        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;

        for (let i = 0; i < 3; i++) 
        {
            for (let j = 0; j < 3; j++) 
            {
                if (this.grid[boxRow + i][boxCol + j] === num) return false;
            }
        }
        return true;
    }

    shuffle(arr) 
    {
        return arr.sort(() => Math.random() - 0.5);
    }

    solve() 
    {
        for (let r = 0; r < 9; r++) 
        {
            for (let c = 0; c < 9; c++) 
            {
                if (this.grid[r][c] === 0) 
                {
                    for (let n of this.shuffle([1,2,3,4,5,6,7,8,9])) 
                    {
                        if (this.isValid(r, c, n)) 
                        {
                            this.grid[r][c] = n;
                            this.solveSteps.push({r, c, n});
                            if (this.solve()) return true;
                            this.grid[r][c] = 0;
                            this.solveSteps.pop();
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    createPuzzle(level) 
    {
        this.initGrid();
        this.solve();
        this.solution = this.grid.map(r => [...r]);

        const clues = { easy: 40, medium: 30, hard: 25, expert: 20 };
        const puzzle = this.solution.map(r => [...r]);
        const cells = this.shuffle([...Array(81).keys()]);

        for (let i = 0; i < 81 - clues[level]; i++) 
        {
            const idx = cells[i];
            puzzle[Math.floor(idx / 9)][idx % 9] = 0;
        }
        return puzzle;
    }

    solveFromGrid(grid) 
    {
        this.grid = grid.map(r => [...r]);
        this.solveSteps = [];
        this.solve();
        return this.solveSteps;
    }
}

// game state
const generator = new SudokuGenerator();
let currentPuzzle, solution, originalPuzzle;
let selectedCell = null;
let timer, startTime, errors = 0;

// function
function newGame(level) 
{
    currentPuzzle = generator.createPuzzle(level);
    solution = generator.solution;
    originalPuzzle = currentPuzzle.map(r => [...r]);
    errors = 0;

    document.getElementById('errors').textContent = 0;
    document.getElementById('difficulty').textContent = level.toUpperCase();

    startTimer();
    renderGrid();
    showMsg('New puzzle generated!', 'info');
}

function renderGrid() 
{
    const grid = document.getElementById('grid');
    grid.innerHTML = '';

    for (let r = 0; r < 9; r++) 
    {
        for (let c = 0; c < 9; c++) 
        {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;

            const blockRow = Math.floor(r / 3);
            const blockCol = Math.floor(c / 3);
            if ((blockRow + blockCol) % 2 === 1) 
            {
                cell.classList.add('dark-block');
            }

            if (currentPuzzle[r][c]) 
            {
                cell.textContent = currentPuzzle[r][c];
                if (originalPuzzle[r][c]) 
                {
                    cell.classList.add('fixed');
                }
                else if (currentPuzzle[r][c] !== solution[r][c]) 
                {
                    cell.classList.add('error');
                }
            }

            cell.onclick = () => selectCell(r, c);
            grid.appendChild(cell);
        }
    }

    if (selectedCell) 
    {
        const selectedElement = document.querySelector(`[data-row="${selectedCell.r}"][data-col="${selectedCell.c}"]`);
        if (selectedElement) selectedElement.classList.add('selected');
    }
}

function selectCell(r, c) 
{
    if (originalPuzzle[r][c]) return;
    selectedCell = { r, c };

    document.querySelectorAll('.cell').forEach(c => c.classList.remove('selected'));
    document.querySelector(`[data-row="${r}"][data-col="${c}"]`).classList.add('selected');
}

document.addEventListener('keydown', e => 
{
    if (!selectedCell) return;
    const n = parseInt(e.key);
    const { r, c } = selectedCell;

    if (n >= 1 && n <= 9) 
    {
        currentPuzzle[r][c] = n;
        if (currentPuzzle[r][c] !== solution[r][c]) 
        {
            errors++;
            document.getElementById('errors').textContent = errors;
            showMsg('Wrong number!', 'error');
        }
        renderGrid();
        checkWin();
    }
});

// ===== Timer & Messages =====
function startTimer() 
{
    clearInterval(timer);
    startTime = Date.now();
    timer = setInterval(() => 
    {
        const t = Math.floor((Date.now() - startTime) / 1000);
        document.getElementById('timer').textContent =
                `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
    }, 1000);
}

function checkWin() 
{
    for (let r = 0; r < 9; r++) 
    {
        for (let c = 0; c < 9; c++) 
        {
            if (currentPuzzle[r][c] !== solution[r][c]) return;
        }
    }
    clearInterval(timer);
    showMsg('Congratulations! You solved the puzzle!', 'success');
}

function showMsg(msg, type) 
{
    const m = document.getElementById('message');
    m.textContent = msg;
    m.className = `message show ${type}`;
    setTimeout(() => m.className = 'message', 3000);
}

// ===== Theme Functions =====
function changeTheme() 
{
    const theme = document.getElementById('theme-select').value;
    document.body.className = theme;
    renderGrid(); 
}

// ===== Solve Functions =====
function solvePuzzle() 
{
    const steps = generator.solveFromGrid(currentPuzzle);
    let stepIndex = 0;
    const interval = setInterval(() => 
    {
        if (stepIndex < steps.length) 
        {
            const { r, c, n } = steps[stepIndex];
            currentPuzzle[r][c] = n;
            renderGrid();
            stepIndex++;
        } 
        else 
        {
            clearInterval(interval);
            showMsg('Puzzle solved!', 'success');
        }
    }, 100); 
}

// Start game
newGame('easy');