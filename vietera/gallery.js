const popup = document.querySelector('.card-popup');
const popupCard = popup.querySelector('.popup-card');
const cardInner = popup.querySelector('.popup-card-inner');
const cardSlot = popup.querySelector('.popup-card-slot');
const frontImage = popup.querySelector('.popup-front');
const meaning = popup.querySelector('.popup-meaning');
const closeButton = popup.querySelector('.popup-close');
let previousFocus;
let travelAnimation;
let spinAnimation;

function animateCard(from, to, direction) {
  for (const animation of [travelAnimation, spinAnimation]) {
    if (animation && animation.playState !== 'idle') {
      try { animation.commitStyles(); } catch {}
      animation.cancel();
    }
  }
  const forward = direction === 'forward';
  const halfway = {
    left: forward ? from.left : to.left,
    top: forward ? from.top : to.top,
    width: forward ? from.width : to.width,
    height: forward ? from.height : to.height
  };
  const start = forward ? from : to;
  const finish = forward ? to : from;
  travelAnimation = popupCard.animate([
    { left: `${start.left}px`, top: `${start.top}px`, width: `${start.width}px`, height: `${start.height}px`, offset: 0 },
    { ...halfway, offset: 0.25 },
    { left: `${finish.left}px`, top: `${finish.top}px`, width: `${finish.width}px`, height: `${finish.height}px`, offset: 1 }
  ], { duration: 1500, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  const firstTurn = forward ? 0 : 360;
  spinAnimation = cardInner.animate([
    { transform: `rotateY(${firstTurn}deg)`, offset: 0 },
    { transform: `rotateY(${firstTurn + 180}deg)`, offset: 0.25 },
    { transform: `rotateY(${firstTurn + 360}deg)`, offset: 1 }
  ], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
  return Promise.all([travelAnimation.finished, spinAnimation.finished]).catch(() => undefined);
}

function resetPopupCard() {
  travelAnimation?.cancel();
  spinAnimation?.cancel();
  popupCard.style.cssText = '';
  cardInner.style.transform = '';
}

async function closePopup() {
  if (!popup.classList.contains('is-open') || popup.classList.contains('is-closing')) return;
  popup.classList.add('is-closing');
  popup.classList.remove('is-open');
  document.body.classList.remove('popup-visible');
  const origin = previousFocus.getBoundingClientRect();
  const destination = cardSlot.getBoundingClientRect();
  await animateCard(origin, destination, 'backward');
  previousFocus.classList.remove('is-selected');
  popup.classList.remove('is-closing');
  popup.setAttribute('aria-hidden', 'true');
  resetPopupCard();
  previousFocus.focus();
}

document.querySelectorAll('.flip-card').forEach(card => {
  card.addEventListener('click', async () => {
    if (popup.classList.contains('is-open')) return;
    previousFocus = card;
    const origin = card.getBoundingClientRect();
    frontImage.src = card.dataset.large;
    frontImage.alt = card.querySelector('img').alt;
    meaning.textContent = card.querySelector('.card-meaning').textContent;
    popupCard.style.left = `${origin.left}px`;
    popupCard.style.top = `${origin.top}px`;
    popupCard.style.width = `${origin.width}px`;
    popupCard.style.height = `${origin.height}px`;
    card.classList.add('is-selected');
    popup.classList.add('is-open');
    popup.setAttribute('aria-hidden', 'false');
    document.body.classList.add('popup-visible');
    closeButton.focus();
    await new Promise(requestAnimationFrame);
    await animateCard(origin, cardSlot.getBoundingClientRect(), 'forward');
  });
});

closeButton.addEventListener('click', closePopup);
popup.addEventListener('click', event => {
  if (event.target === popup) closePopup();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && popup.classList.contains('is-open')) closePopup();
});
