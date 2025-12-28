/*
  memory-game.js
  Online Memory Game that fetches random images from Picsum.photos API.
  Builds a simple flip-and-match card memory challenge.
*/

document.addEventListener('DOMContentLoaded', () => {
  const GAME_SIZE = 12; // must be even (6 pairs)
  const PAIRS = GAME_SIZE / 2;
  const board = document.getElementById('gameBoard');
  const messageEl = document.getElementById('gameMessage');
  const startBtn = document.getElementById('startBtn');
  const resetBtn = document.getElementById('resetBtn');
  const movesEl = document.getElementById('movesCount');
  const timerEl = document.getElementById('timerCount');

  let cards = [];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let matches = 0;
  let moves = 0;
  let timer = null;
  let seconds = 0;

  async function fetchPicsumList(limit = 100) {
    try {
      const res = await fetch(`https://picsum.photos/v2/list?page=${Math.floor(Math.random() * 10) + 1}&limit=${limit}`);
      if (!res.ok) throw new Error('Failed to fetch images');
      return await res.json();
    } catch (e) {
      console.error('Error fetching picsum list:', e);
      return [];
    }
  }

  function pickRandomImages(list, count) {
    const shuffled = list.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  function buildCardsFromImages(images) {
    const pairItems = images.map((img, idx) => ({
      id: `img-${img.id}`,
      pairId: idx,
      src: `https://picsum.photos/id/${img.id}/200/200`,
      author: img.author || ''
    }));
    const duplicated = pairItems.concat(pairItems.map(item => ({ ...item })));
    return duplicated.sort(() => 0.5 - Math.random());
  }

  function renderBoard() {
    board.innerHTML = '';
    cards.forEach((card, idx) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'memory-card';
      cardEl.dataset.pair = card.pairId;
      cardEl.innerHTML = `
        <div class="card-inner">
          <div class="card-front"><img src="${card.src}" alt="img-${idx}" loading="lazy"></div>
          <div class="card-back"><i class="fas fa-brain"></i></div>
        </div>
      `;
      cardEl.addEventListener('click', onCardClick);
      board.appendChild(cardEl);
    });
  }

  function startTimer() {
    clearInterval(timer);
    seconds = 0;
    timerEl.textContent = '0s';
    timer = setInterval(() => {
      seconds++;
      timerEl.textContent = `${seconds}s`;
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  function resetGameState() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    matches = 0;
    moves = 0;
    movesEl.textContent = moves;
    stopTimer();
  }

  function onCardClick(e) {
    if (lockBoard) return;
    const el = e.currentTarget;
    if (el === firstCard) return;

    el.classList.add('flipped');

    if (!firstCard) {
      firstCard = el;
      if (moves === 0 && matches === 0) startTimer();
      return;
    }

    secondCard = el;
    lockBoard = true;
    moves++;
    movesEl.textContent = moves;

    const isMatch = firstCard.dataset.pair === secondCard.dataset.pair;
    if (isMatch) {
      disableCard(firstCard);
      disableCard(secondCard);
      matches++;
      resetSelection();
      if (matches === PAIRS) {
        stopTimer();
        messageEl.textContent = `🎉 You won! Moves: ${moves}, Time: ${seconds}s`;
      }
    } else {
      setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetSelection();
      }, 800);
    }
  }

  function disableCard(cardEl) {
    cardEl.classList.add('matched');
    cardEl.removeEventListener('click', onCardClick);
  }

  function resetSelection() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
  }

  async function initGame() {
    messageEl.textContent = 'Loading images...';
    resetGameState();
    const list = await fetchPicsumList(100);
    if (list.length === 0) {
      messageEl.textContent = 'Unable to load images. Check your internet connection.';
      return;
    }
    const selected = pickRandomImages(list, PAIRS);
    cards = buildCardsFromImages(selected);
    renderBoard();
    messageEl.textContent = 'Game ready — click any card to start!';
  }

  function startGame() {
    resetGameState();
    cards = cards.sort(() => 0.5 - Math.random());
    renderBoard();
    messageEl.textContent = 'Game started — find pairs!';
    startTimer();
  }

  startBtn.addEventListener('click', startGame);
  resetBtn.addEventListener('click', initGame);

  initGame();
});
