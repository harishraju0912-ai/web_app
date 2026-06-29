// Game setup & constants
const COSMIC_ITEMS = ['👾', '🚀', '🛸', '🪐', '🌙', '🌌', '☄️', '🛰️'];
let cards = [];
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let timerInterval = null;
let secondsElapsed = 0;
let gameStarted = false;

// DOM Elements
const board = document.getElementById('game-board');
const movesEl = document.getElementById('moves-count');
const pairsEl = document.getElementById('pairs-count');
const timerEl = document.getElementById('timer');
const resetButton = document.getElementById('btn-reset');
const victoryModal = document.getElementById('victory-modal');
const playAgainButton = document.getElementById('btn-play-again');
const finalTimeEl = document.getElementById('final-time');
const finalMovesEl = document.getElementById('final-moves');

// Check if running in automated test mode
const isTestMode = new URLSearchParams(window.location.search).has('test');

function initGame() {
  // Clear any existing state
  clearInterval(timerInterval);
  timerInterval = null;
  secondsElapsed = 0;
  moves = 0;
  matchedCount = 0;
  flippedCards = [];
  gameStarted = false;

  // Reset UI
  timerEl.textContent = '00:00';
  movesEl.textContent = '0';
  pairsEl.textContent = `0 / ${COSMIC_ITEMS.length}`;
  victoryModal.classList.remove('active');
  board.innerHTML = '';

  // Generate card deck (pairs of cosmic items)
  const deck = [...COSMIC_ITEMS, ...COSMIC_ITEMS];

  // Shuffle deck unless in test mode
  if (!isTestMode) {
    shuffle(deck);
  } else {
    // Stable sort in test mode so test execution can be 100% deterministic
    // Cards will be: 👾, 🚀, 🛸, 🪐, 🌙, 🌌, ☄️, 🛰️, 👾, 🚀, 🛸, 🪐, 🌙, 🌌, ☄️, 🛰️
  }

  // Create cards in DOM
  deck.forEach((item, index) => {
    const cardEl = document.createElement('div');
    cardEl.classList.add('card');
    cardEl.dataset.item = item;
    cardEl.dataset.index = index;
    cardEl.setAttribute('data-testid', `card-${index}`);
    cardEl.setAttribute('role', 'button');
    cardEl.setAttribute('aria-label', `Card ${index + 1}`);

    cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-back">✨</div>
        <div class="card-front">${item}</div>
      </div>
    `;

    cardEl.addEventListener('click', () => handleCardClick(cardEl));
    board.appendChild(cardEl);
  });
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function startTimer() {
  gameStarted = true;
  timerInterval = setInterval(() => {
    secondsElapsed++;
    const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
    const secs = String(secondsElapsed % 60).padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}`;
  }, 1000);
}

function handleCardClick(cardEl) {
  // Ignore clicks if card is already flipped/matched, or if 2 cards are currently flipped
  if (
    cardEl.classList.contains('flipped') ||
    cardEl.classList.contains('matched') ||
    flippedCards.length >= 2
  ) {
    return;
  }

  // Start timer on first card click
  if (!gameStarted) {
    startTimer();
  }

  // Flip card
  cardEl.classList.add('flipped');
  flippedCards.push(cardEl);

  if (flippedCards.length === 2) {
    moves++;
    movesEl.textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  const [card1, card2] = flippedCards;
  const match = card1.dataset.item === card2.dataset.item;

  if (match) {
    // Match found
    setTimeout(() => {
      card1.classList.add('matched');
      card2.classList.add('matched');
      matchedCount++;
      pairsEl.textContent = `${matchedCount} / ${COSMIC_ITEMS.length}`;
      flippedCards = [];

      // Check win condition
      if (matchedCount === COSMIC_ITEMS.length) {
        handleWin();
      }
    }, 300);
  } else {
    // Mismatch - flip back over
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
    }, 1000);
  }
}

function handleWin() {
  clearInterval(timerInterval);
  
  // Show stats in modal
  finalTimeEl.textContent = timerEl.textContent;
  finalMovesEl.textContent = moves;

  // Active victory modal
  setTimeout(() => {
    victoryModal.classList.add('active');
  }, 500);
}

// Event Listeners
resetButton.addEventListener('click', initGame);
playAgainButton.addEventListener('click', initGame);

// Start on load
window.addEventListener('DOMContentLoaded', initGame);
