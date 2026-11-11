/* ==========================================================================
   A Menina do Sótão · preferências e perfil local (sem servidor)
   ========================================================================== */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const PREFIX = 'lele:v1:';
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (error) {
      /* modo privado / armazenamento cheio: o layout continua funcionando */
    }
  }
};

/* --------------------------------------------------------------------------
   Modo calmo
   -------------------------------------------------------------------------- */

const calmBtn = $('#calmBtn');
let calm = Boolean(store.get('calm', false));

function applyCalm(value) {
  calm = value;
  document.body.classList.toggle('calm', calm);
  calmBtn.setAttribute('aria-pressed', String(calm));
  calmBtn.setAttribute('aria-label', calm ? 'Desativar modo calmo' : 'Ativar modo calmo');
}

applyCalm(calm);
calmBtn.addEventListener('click', () => {
  applyCalm(!calm);
  store.set('calm', calm);
});

/* --------------------------------------------------------------------------
   Tamanho do texto (3 níveis)
   -------------------------------------------------------------------------- */

const fontBtn = $('#fontBtn');
let fontLevel = Number(store.get('font', 0)) || 0;

function applyFont(level) {
  fontLevel = level % 3;
  document.documentElement.dataset.font = String(fontLevel);
  fontBtn.setAttribute(
    'aria-label',
    fontLevel === 0 ? 'Aumentar o texto' : fontLevel === 1 ? 'Aumentar mais o texto' : 'Voltar ao texto normal'
  );
}

applyFont(fontLevel);
fontBtn.addEventListener('click', () => {
  applyFont(fontLevel + 1);
  store.set('font', fontLevel);
});

/* --------------------------------------------------------------------------
   Som (desligado por padrão; feedback suave opcional)
   -------------------------------------------------------------------------- */

const soundBtn = $('#soundBtn');
let soundOn = Boolean(store.get('sound', false));

function applySound(value) {
  soundOn = value;
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  soundBtn.setAttribute('aria-label', soundOn ? 'Desativar sons' : 'Ativar sons');
}

function chime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.32);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
    osc.addEventListener('ended', () => ctx.close());
  } catch (error) {
    /* som é um extra: nunca deve quebrar a navegação */
  }
}

applySound(soundOn);
soundBtn.addEventListener('click', () => {
  applySound(!soundOn);
  store.set('sound', soundOn);
  if (soundOn) chime();
});

/* --------------------------------------------------------------------------
   Perfil local: nome + companheiro, salvo só neste aparelho
   -------------------------------------------------------------------------- */

const avatars = {
  lele: 'assets/pawn-lele.webp',
  dragon: 'assets/pawn-dragon.webp',
  blue: 'assets/pawn-blue.webp',
  brown: 'assets/pawn-brown.webp'
};

const profileChipImg = $('#profileChipImg');
const profileName = $('#profileName');
const nameInput = $('#name');
const profileForm = $('#profileForm');
const toastEl = $('#toast');
const cantinhoAvatar = $('.avatar-ring img');
let toastTimer;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

function renderProfile(profile) {
  if (!profile) {
    profileName.textContent = 'Cantinho';
    profileChipImg.src = avatars.lele;
    if (cantinhoAvatar) cantinhoAvatar.src = avatars.lele;
    return;
  }
  profileName.textContent = profile.name;
  profileChipImg.src = avatars[profile.avatar] || avatars.lele;
  if (cantinhoAvatar) cantinhoAvatar.src = avatars[profile.avatar] || avatars.lele;
}

const savedProfile = store.get('profile', null);
renderProfile(savedProfile);

if (savedProfile) {
  nameInput.value = savedProfile.name;
  const savedAvatar = $(`input[name="avatar"][value="${savedProfile.avatar}"]`);
  if (savedAvatar) savedAvatar.checked = true;
}

profileForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().slice(0, 20);

  if (!name) {
    nameInput.classList.remove('shake');
    void nameInput.offsetWidth;
    nameInput.classList.add('shake');
    nameInput.focus();
    toast('Escreva um nome ou apelido para continuar.');
    return;
  }

  const checked = $('input[name="avatar"]:checked');
  const profile = { name, avatar: checked ? checked.value : 'lele' };
  store.set('profile', profile);
  renderProfile(profile);
  toast(`Oi, ${name}! Seu cantinho está guardado.`);
});

$$('input[name="avatar"]').forEach((input) => {
  input.addEventListener('change', () => {
    if (cantinhoAvatar) cantinhoAvatar.src = avatars[input.value] || avatars.lele;
  });
});

/* --------------------------------------------------------------------------
   Jogos: nesta fase, todos mostram o aviso de "em breve".
   Quando um jogo for implementado, basta adicionar o número em playableGames.
   -------------------------------------------------------------------------- */

const playableGames = new Set();

$$('.game-card').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (playableGames.has(card.dataset.game)) return;
    event.preventDefault();
    toast('Este jogo chega na próxima fase. Por enquanto, explore o layout.');
    if (soundOn) chime();
  });
});

/* --------------------------------------------------------------------------
   Navegação inferior: destaca a seção visível
   -------------------------------------------------------------------------- */

const navLinks = $$('.bottom-nav a');
const sections = ['inicio', 'jogos', 'cantinho', 'livro']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function setActiveNav(id) {
  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function updateActiveNav() {
  if (!sections.length) return;
  const marker = window.scrollY + 140;
  let current = sections[0];
  sections.forEach((section) => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    if (top <= marker) current = section;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = sections[sections.length - 1];
  }
  setActiveNav(current.id);
}

let navTicking = false;
window.addEventListener(
  'scroll',
  () => {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => {
      updateActiveNav();
      navTicking = false;
    });
  },
  { passive: true }
);
window.addEventListener('resize', updateActiveNav);
navLinks.forEach((link) => {
  link.addEventListener('click', () => setActiveNav(link.getAttribute('href').slice(1)));
});
updateActiveNav();
