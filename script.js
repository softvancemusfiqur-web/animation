const allCards = Array.from(document.querySelectorAll('.card'));
const VISIBLE_COUNT = 3;

let visibleCards = [];
let hiddenCards = [];
let usedCards = [];
let isHovered = false;



const backImages = Array.from({ length: 30 }, (_, i) => `https://picsum.photos/320/220?random=${101 + i}`);

function getRandomBackImage() {
  const index = Math.floor(Math.random() * backImages.length);
  return backImages[index];
}

function setRandomBack(card) {
  const back = card.querySelector('.card-back > img');
  if(!back) return;
  back.src = getRandomBackImage(); // assign URL directly
  back.style.objectFit = 'cover';
  back.style.width = '100%';
  back.style.height = '100%';
}

function addNewCardToStack(card) {
  setRandomBack(card); // assign random back image
  card.classList.add('is-visible');
}

const wait = ms => new Promise(r => setTimeout(r, ms));

/* Set stack transforms dynamically (Z, Y, scale, X offset) */
function updateStackTransforms() {
  visibleCards.forEach((card, index) => {
    let z = 0, scale = 1, y = 0, x = 0;
    if (index === 0) { z = 0; scale = 1; y = 0; x = 0; }           // top
    if (index === 1) { z = -100; scale = 0.96; y = -40; x = 40; }  // middle
    if (index === 2) { z = -200; scale = 0.92; y = -80; x = 80; } // bottom

    card.style.transform = `translateZ(${z}px) translateY(${y}px) translateX(${x}px) scale(${scale})`;
    card.style.zIndex = VISIBLE_COUNT - index;
    card.style.opacity = 1;
  });
}

/* Reset a card before adding to viewport */
function resetCard(card) {
  card.classList.remove('flip', 'exit', 'is-visible');
  card.style.opacity = 0;
}

/* Pick a random hidden card */
function getRandomHiddenCard() {
  if(hiddenCards.length === 0) {
    // recycle used cards
    hiddenCards = [...usedCards];
    usedCards = [];
  }
  const index = Math.floor(Math.random() * hiddenCards.length);
  return hiddenCards.splice(index, 1)[0];
}

/* Initialize first 3 visible cards */
function initVisibleCards() {
  visibleCards = allCards.slice(0, VISIBLE_COUNT);
  hiddenCards = allCards.slice(VISIBLE_COUNT);
  usedCards = [];

  visibleCards.forEach(card => {
    card.classList.add('is-visible');
    setRandomBack(card);
  });
  updateStackTransforms();
}

/* Animate the top card and shift stack */
async function animateTopCard() {
  const topCard = visibleCards[0];

  // Wait if paused before starting flip
  while (isHovered) await new Promise(r => setTimeout(r, 50));

  // Flip + move forward
  topCard.classList.add('flip');
  await wait(700);

  // Wait if paused before hold
  while (isHovered) await new Promise(r => setTimeout(r, 50));
  await wait(300);

  // Wait if paused before exit
  while (isHovered) await new Promise(r => setTimeout(r, 50));
  topCard.classList.add('exit');
  await wait(600);

  // Remove top card
  topCard.classList.remove('flip', 'exit', 'is-visible');
  visibleCards.shift();
  usedCards.push(topCard);

  // Recycle hidden cards if empty
  if (hiddenCards.length === 0) {
    hiddenCards = [...usedCards];
    usedCards = [];
  }

  // Add new random card
  const newCard = getRandomHiddenCard();
  resetCard(newCard);
  setRandomBack(newCard);
  newCard.classList.add('is-visible');
  visibleCards.push(newCard);

  // Update stack positions
  updateStackTransforms();
  await wait(200);
}


allCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    isHovered = true; // stop animation
  });

  card.addEventListener('mouseleave', () => {
    isHovered = false; // resume animation
  });
});



/* Loop forever */
async function loopCards() {
  while (true) {
    // wait if paused
    while (isHovered) {
      await new Promise(r => setTimeout(r, 100));
    }

    await animateTopCard();
  }
}


/* On page load */
window.addEventListener('load', async () => {
  initVisibleCards();
  await wait(1000);
  loopCards();
});
