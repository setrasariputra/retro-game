const gameLinks = {
  1: document.querySelector('a.card[data-key="1"]'),
  2: document.querySelector('a.card[data-key="2"]'),
};

if (location.protocol === 'file:') {
  for (const card of Object.values(gameLinks)) {
    if (!card) continue;
    const href = card.getAttribute('href');
    if (href && href.endsWith('/')) card.setAttribute('href', href + 'index.html');
  }
}

window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const card = gameLinks[e.key];
  if (!card) return;
  e.preventDefault();
  window.location.href = card.getAttribute('href');
});

document.querySelectorAll('.card--soon').forEach((card) => {
  card.addEventListener('click', () => {
    card.classList.remove('nudge');
    void card.offsetWidth;
    card.classList.add('nudge');
  });

  card.addEventListener('animationend', () => {
    card.classList.remove('nudge');
  });
});
