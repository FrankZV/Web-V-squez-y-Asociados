/* CAROUSEL: 5 tarjetas, 3 visibles (center + 2 sides), auto-play + flechas + swipe */

const track = document.querySelector('.carousel-track');
const cards = Array.from(document.querySelectorAll('.card'));
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let currentIndex = 2; // empezar con la tarjeta central (índice 2 de 0..4)
let autoplayInterval = 3000;
let autoPlayTimer = null;

/* calcula y aplica la transform para centrar la tarjeta 'currentIndex' */
function updatePosition(animate = true) {
  const gap = parseInt(getComputedStyle(track).gap) || 28;
  const cardWidth = cards[0].offsetWidth;
  // centro del viewport: mover track para que el centro de la tarjeta esté en el centro del viewport
  const viewport = document.querySelector('.carousel-viewport');
  const viewportWidth = viewport.offsetWidth;
  const centerX = (viewportWidth / 2) - (cardWidth / 2);

  // posición de la tarjeta target desde el inicio del track
  const targetX = (cardWidth + gap) * currentIndex;
  const translateX = centerX - targetX;

  if (!animate) {
    track.style.transition = 'none';
  } else {
    track.style.transition = '';
  }
  requestAnimationFrame(() => {
    track.style.transform = `translateX(${translateX}px)`;
  });

  // aplicar clases (active / side / normal)
  cards.forEach((c, i) => {
    c.classList.remove('active', 'side');
    if (i === currentIndex) {
      c.classList.add('active');
    } else if (i === currentIndex - 1 || i === currentIndex + 1) {
      c.classList.add('side'); // laterales visibles pero difuminadas
    } else {
      // las tarjetas más externas quedan con opacidad baja
      c.style.opacity = '';
    }
  });
}

/* Autoplay */
function startAutoPlay() {
  stopAutoPlay();
  autoPlayTimer = setInterval(() => {
    moveNext();
  }, autoplayInterval);
}
function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
}

/* mover siguiente / anterior */
function moveNext() {
  currentIndex = (currentIndex + 1) % cards.length;
  updatePosition();
}
function movePrev() {
  currentIndex = (currentIndex - 1 + cards.length) % cards.length;
  updatePosition();
}

/* botones flechas */
nextBtn && nextBtn.addEventListener('click', () => {
  stopAutoPlay();
  moveNext();
  startAutoPlay();
});
prevBtn && prevBtn.addEventListener('click', () => {
  stopAutoPlay();
  movePrev();
  startAutoPlay();
});

/* resize -> recalcula posición */
window.addEventListener('resize', () => {
  updatePosition(false);
});

/* SWIPE support para móvil */
let startX = 0;
let isDown = false;
const viewport = document.querySelector('.carousel-viewport');

viewport.addEventListener('pointerdown', (e) => {
  stopAutoPlay();
  isDown = true;
  startX = e.clientX;
});
viewport.addEventListener('pointermove', (e) => {
  if (!isDown) return;
  const dx = e.clientX - startX;
  // mover el track en tiempo real (pequeña reacción)
  track.style.transform = `translateX(calc(${track.style.transform.replace('translateX(', '')} + ${dx}px))`;
});
viewport.addEventListener('pointerup', (e) => {
  if (!isDown) return;
  isDown = false;
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 50) {
    if (dx < 0) moveNext();
    else movePrev();
  }
  updatePosition();
  startAutoPlay();
});
viewport.addEventListener('pointerleave', () => {
  if (isDown) {
    isDown = false;
    updatePosition();
    startAutoPlay();
  }
});

/* inicialización */
document.addEventListener('DOMContentLoaded', () => {
  // si hay menos de 5 tarjetas, ajustar
  if (cards.length === 0) return;
  // fuerza posicion inicial
  updatePosition(false);
  startAutoPlay();
});