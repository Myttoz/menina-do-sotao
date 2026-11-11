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

const playableGames = new Set(['6']);

$$('.game-card').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (playableGames.has(card.dataset.game)) return;
    event.preventDefault();
    toast('Este jogo chega na próxima fase. Por enquanto, explore o layout.');
    if (soundOn) chime();
  });
});

/* --------------------------------------------------------------------------
   Jogo 6 · Quais são meus dragões?
   Dados ficam no localStorage, no aparelho. Nada é enviado para servidor.
   -------------------------------------------------------------------------- */

const game6 = $('#game6');
const game6Body = $('#game6Body');
const game6Footer = $('#game6Footer');
const game6Steps = $$('.game-step', game6);
const game6Progress = $('#game6Progress');
const game6Status = $('#game6Status');
const game6SavedBtn = $('#game6SavedBtn');
const game6SavedCount = $('#game6SavedCount');
const game6DraftDragon = $('#game6DraftDragon');
const game6DraftSize = $('#game6DraftSize');
const game6Feelings = $('#game6Feelings');
const game6Note = $('#game6Note');
const game6Name = $('#game6Name');
const game6Error = $('#game6Error');
const game6Grid = $('#game6DragonGrid');
const game6CollectionLead = $('#game6CollectionLead');

const DRAGON_SIZES = {
  grande: { label: 'Grande' },
  medio: { label: 'Médio' },
  pequeno: { label: 'Pequeno' }
};

const DRAGON_FEELINGS = {
  medo: 'Medo',
  tristeza: 'Tristeza',
  raiva: 'Raiva',
  preocupacao: 'Preocupação',
  vergonha: 'Vergonha',
  outro: 'Outro'
};

let dragons = store.get('dragons', []);
if (!Array.isArray(dragons)) dragons = [];
let dragonDraft = null;
let game6ReturnFocus = null;
let removeConfirmTimer;

function setGame6Step(step) {
  game6Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const showProgress = step === 'size' || step === 'details';
  game6Progress.hidden = !showProgress;
  game6Footer.hidden = step !== 'details';
  if (showProgress) {
    const active = step === 'details' ? 2 : 1;
    $$('span', game6Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < active);
    });
  }

  game6Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game6);
  if (heading) heading.focus({ preventScroll: true });
}

function updateGame6SavedButton() {
  game6SavedBtn.hidden = dragons.length === 0;
  game6SavedCount.textContent = dragons.length ? `(${dragons.length})` : '';
}

function updateGame6CollectionLead() {
  if (!dragons.length) {
    game6CollectionLead.textContent = 'Nenhum dragão por aqui ainda.';
    return;
  }
  game6CollectionLead.textContent = dragons.length === 1
    ? 'Você reconheceu 1 dragão. Dar nome a ele já é um passo importante.'
    : `Você reconheceu ${dragons.length} dragões. Dar nome a eles já é um passo importante.`;
}

function renderGame6Dragons() {
  game6Grid.innerHTML = '';
  updateGame6CollectionLead();

  dragons.forEach((dragon) => {
    const size = DRAGON_SIZES[dragon.size] || DRAGON_SIZES.medio;
    const feelings = (dragon.feelings || []).map((feeling) => DRAGON_FEELINGS[feeling] || feeling);
    const card = document.createElement('article');
    card.className = 'dragon-card';

    const image = document.createElement('img');
    image.src = 'assets/dragon-green.webp';
    image.alt = '';
    image.dataset.size = dragon.size;

    const info = document.createElement('div');
    info.className = 'dragon-info';

    const title = document.createElement('h3');
    title.textContent = dragon.name || 'Dragão sem nome';

    const sizeLabel = document.createElement('p');
    sizeLabel.className = 'dragon-size';
    sizeLabel.textContent = size.label;

    info.append(title, sizeLabel);

    if (feelings.length) {
      const feelingsBox = document.createElement('p');
      feelingsBox.className = 'dragon-feelings';
      feelings.forEach((feeling) => {
        const tag = document.createElement('span');
        tag.textContent = feeling;
        feelingsBox.appendChild(tag);
      });
      info.appendChild(feelingsBox);
    }

    if (dragon.note) {
      const note = document.createElement('p');
      note.className = 'dragon-note';
      note.textContent = dragon.note;
      info.appendChild(note);
    }

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'dragon-remove';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover ${dragon.name || 'dragão sem nome'}`);
    remove.addEventListener('click', () => handleRemoveDragon(dragon.id, remove));

    info.appendChild(remove);
    card.append(image, info);
    game6Grid.appendChild(card);
  });
}

function handleRemoveDragon(id, button) {
  if (!button.classList.contains('confirm')) {
    button.classList.add('confirm');
    button.textContent = 'Confirmar?';
    clearTimeout(removeConfirmTimer);
    removeConfirmTimer = setTimeout(() => {
      button.classList.remove('confirm');
      button.textContent = 'Remover';
    }, 4000);
    return;
  }

  dragons = dragons.filter((dragon) => dragon.id !== id);
  store.set('dragons', dragons);
  updateGame6SavedButton();
  renderGame6Dragons();
  game6Status.textContent = 'Dragão removido.';
  if (!dragons.length) setGame6Step('intro');
}

function openGame6() {
  if (!game6 || game6.open) return;
  game6ReturnFocus = document.activeElement;
  dragonDraft = null;
  updateGame6SavedButton();
  game6.showModal();
  document.body.classList.add('game-open');
  setGame6Step('intro');
}

function closeGame6() {
  if (game6 && game6.open) game6.close();
}

game6.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-6') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game6ReturnFocus && typeof game6ReturnFocus.focus === 'function') {
    game6ReturnFocus.focus({ preventScroll: true });
  }
});

game6.addEventListener('click', (event) => {
  if (event.target === game6) closeGame6();
});

$$('[data-close-game]', game6).forEach((button) => {
  button.addEventListener('click', closeGame6);
});

$$('[data-game-back]', game6).forEach((button) => {
  button.addEventListener('click', () => setGame6Step(button.dataset.gameBack));
});

$('[data-game-start]', game6).addEventListener('click', () => {
  dragonDraft = { size: null, feelings: new Set(), note: '', name: '' };
  setGame6Step('size');
});

game6SavedBtn.addEventListener('click', () => {
  renderGame6Dragons();
  setGame6Step('collection');
});

$$('.size-card', game6).forEach((card) => {
  card.addEventListener('click', () => {
    dragonDraft = { size: card.dataset.size, feelings: new Set(), note: '', name: '' };
    game6DraftDragon.dataset.size = card.dataset.size;
    game6DraftSize.textContent = DRAGON_SIZES[card.dataset.size].label;
    $$('.chip', game6Feelings).forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
    game6Note.value = '';
    game6Name.value = '';
    game6Error.hidden = true;
    setGame6Step('details');
  });
});

$$('.chip', game6Feelings).forEach((chip) => {
  chip.addEventListener('click', () => {
    if (!dragonDraft) return;
    const pressed = chip.getAttribute('aria-pressed') === 'true';
    chip.setAttribute('aria-pressed', String(!pressed));
    if (pressed) dragonDraft.feelings.delete(chip.dataset.feeling);
    else dragonDraft.feelings.add(chip.dataset.feeling);
    game6Error.hidden = true;
  });
});

$('#game6Save').addEventListener('click', () => {
  if (!dragonDraft || !dragonDraft.size) {
    setGame6Step('size');
    return;
  }

  const note = game6Note.value.trim().slice(0, 240);
  const name = game6Name.value.trim().slice(0, 30);

  if (!dragonDraft.feelings.size && !note) {
    game6Error.hidden = false;
    game6Note.focus();
    return;
  }

  dragons.unshift({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    size: dragonDraft.size,
    feelings: [...dragonDraft.feelings],
    note,
    name,
    createdAt: new Date().toISOString()
  });
  store.set('dragons', dragons);
  dragonDraft = null;
  updateGame6SavedButton();
  renderGame6Dragons();
  setGame6Step('collection');
  game6Status.textContent = 'Dragão guardado.';
});

$('#game6Add').addEventListener('click', () => {
  dragonDraft = { size: null, feelings: new Set(), note: '', name: '' };
  setGame6Step('size');
});

$('#game6Finish').addEventListener('click', () => setGame6Step('finish'));

$('#game6SeeAll').addEventListener('click', () => {
  renderGame6Dragons();
  setGame6Step('collection');
});

function syncGame6FromHash() {
  if (location.hash === '#jogo-6') openGame6();
  else if (game6.open) closeGame6();
}

window.addEventListener('hashchange', syncGame6FromHash);
updateGame6SavedButton();
if (location.hash === '#jogo-6') openGame6();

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
