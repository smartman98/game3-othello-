const SIZE = 8;
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

const boardEl = document.getElementById('board');
const blackCountEl = document.getElementById('black-count');
const whiteCountEl = document.getElementById('white-count');
const turnIndicatorEl = document.getElementById('turn-indicator');
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restart-btn');

let board = [];
let currentPlayer = BLACK;
let gameOver = false;

function createEmptyBoard() {
  const grid = [];
  for (let row = 0; row < SIZE; row++) {
    grid.push(new Array(SIZE).fill(EMPTY));
  }
  return grid;
}

function inBounds(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
}

function getFlipsForMove(row, col, player, targetBoard) {
  const opponent = player === BLACK ? WHITE : BLACK;
  const allFlips = [];

  for (const [dRow, dCol] of DIRECTIONS) {
    const lineFlips = [];
    let r = row + dRow;
    let c = col + dCol;

    while (inBounds(r, c) && targetBoard[r][c] === opponent) {
      lineFlips.push([r, c]);
      r += dRow;
      c += dCol;
    }

    if (lineFlips.length > 0 && inBounds(r, c) && targetBoard[r][c] === player) {
      allFlips.push(...lineFlips);
    }
  }

  return allFlips;
}

function getValidMoves(player, targetBoard) {
  const moves = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (targetBoard[row][col] !== EMPTY) continue;
      const flips = getFlipsForMove(row, col, player, targetBoard);
      if (flips.length > 0) {
        moves.push({ row, col, flips });
      }
    }
  }
  return moves;
}

function setupBoard() {
  board = createEmptyBoard();
  board[3][3] = WHITE;
  board[3][4] = BLACK;
  board[4][3] = BLACK;
  board[4][4] = WHITE;
  currentPlayer = BLACK;
  gameOver = false;
  messageEl.hidden = true;
  render();
}

function countDiscs() {
  let black = 0;
  let white = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === BLACK) black += 1;
      if (cell === WHITE) white += 1;
    }
  }
  return { black, white };
}

function render() {
  boardEl.innerHTML = '';
  const validMoves = gameOver ? [] : getValidMoves(currentPlayer, board);
  const validKeys = new Set(validMoves.map(m => `${m.row}-${m.col}`));

  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = row;
      cell.dataset.col = col;

      if (validKeys.has(`${row}-${col}`)) {
        cell.classList.add('valid-move');
      }

      if (board[row][col] !== EMPTY) {
        const piece = document.createElement('div');
        piece.className = `piece ${board[row][col] === BLACK ? 'black' : 'white'}`;
        cell.appendChild(piece);
      }

      boardEl.appendChild(cell);
    }
  }

  const { black, white } = countDiscs();
  blackCountEl.textContent = black;
  whiteCountEl.textContent = white;
  turnIndicatorEl.textContent = gameOver ? '게임 종료' : (currentPlayer === BLACK ? '흑돌 차례' : '백돌 차례');
}

function endGameIfNeeded() {
  const blackMoves = getValidMoves(BLACK, board);
  const whiteMoves = getValidMoves(WHITE, board);

  if (blackMoves.length === 0 && whiteMoves.length === 0) {
    gameOver = true;
    const { black, white } = countDiscs();
    let resultText;
    if (black > white) resultText = `흑돌 승리! (${black} : ${white})`;
    else if (white > black) resultText = `백돌 승리! (${black} : ${white})`;
    else resultText = `무승부! (${black} : ${white})`;
    messageEl.textContent = resultText;
    messageEl.hidden = false;
    return true;
  }
  return false;
}

function switchTurnIfNeeded() {
  const nextPlayer = currentPlayer === BLACK ? WHITE : BLACK;
  const nextMoves = getValidMoves(nextPlayer, board);

  if (nextMoves.length > 0) {
    currentPlayer = nextPlayer;
    messageEl.hidden = true;
  } else {
    const currentMoves = getValidMoves(currentPlayer, board);
    if (currentMoves.length > 0) {
      messageEl.textContent = `${nextPlayer === BLACK ? '흑돌' : '백돌'}이 둘 자리가 없어 패스합니다.`;
      messageEl.hidden = false;
    }
  }
}

function handleBoardClick(event) {
  if (gameOver) return;

  const cell = event.target.closest('.cell');
  if (!cell) return;

  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);

  if (board[row][col] !== EMPTY) return;

  const flips = getFlipsForMove(row, col, currentPlayer, board);
  if (flips.length === 0) return;

  board[row][col] = currentPlayer;
  for (const [r, c] of flips) {
    board[r][c] = currentPlayer;
  }

  if (!endGameIfNeeded()) {
    switchTurnIfNeeded();
  }
  render();
}

boardEl.addEventListener('click', handleBoardClick);
restartBtn.addEventListener('click', setupBoard);

setupBoard();
