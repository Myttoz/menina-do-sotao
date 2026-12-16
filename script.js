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
   Publicacao: so aparecem os jogos listados em LELI_CONFIG.jogosPublicos
   (config.js). No site publicado fica ['1','2']; para testar offline a
   versao completa, edite o config.js local para os 8 jogos (sem commitar
   essa alteracao — o atualizarmenina volta para 1,2 antes de publicar).
   -------------------------------------------------------------------------- */
const jogosPublicos = ((window.LELI_CONFIG && window.LELI_CONFIG.jogosPublicos) || []).map(String);
function aplicarJogosPublicos() {
  $$('[data-game]').forEach((card) => {
    if (!jogosPublicos.includes(card.dataset.game)) card.hidden = true;
  });
  const eyebrow = document.getElementById('jogosEyebrowTexto');
  if (eyebrow) eyebrow.textContent = `${jogosPublicos.length} ${jogosPublicos.length === 1 ? 'cantinho' : 'cantinhos'} para explorar`;
  const m = location.hash.match(/^#jogo-(\d)$/);
  if (m && !jogosPublicos.includes(m[1])) history.replaceState(null, '', '#jogos');
}
aplicarJogosPublicos();
window.addEventListener('hashchange', aplicarJogosPublicos);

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

/* Efeitos sonoros suaves (respeitam o mesmo botão de som do site) */
function sfx(kind) {
  if (!soundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.05;
    master.connect(ctx.destination);
    const play = (freq, type, start, dur, vol = 1) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
      osc.connect(gain).connect(master);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.02);
    };
    if (kind === 'roll') [180, 230, 160, 260].forEach((f, i) => play(f, 'square', i * 0.07, 0.05, 0.45));
    else if (kind === 'step') play(330, 'sine', 0, 0.08, 0.6);
    else if (kind === 'flip') { play(520, 'triangle', 0, 0.12); play(760, 'triangle', 0.1, 0.15); }
    else if (kind === 'choose') play(660, 'sine', 0, 0.13);
    else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => play(f, 'sine', i * 0.14, 0.24));
    else if (kind === 'snap') { play(1200, 'square', 0, 0.05, 0.6); play(1500, 'square', 0.06, 0.06, 0.5); }
    else if (kind === 'error') play(150, 'sawtooth', 0, 0.2, 0.5);
    else if (kind === 'growl') { play(82, 'sawtooth', 0, 0.3, 0.7); play(73, 'sawtooth', 0.07, 0.3, 0.5); }
    setTimeout(() => ctx.close(), 1600);
  } catch (error) {
    /* som é um extra: nunca deve quebrar a navegação */
  }
}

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

const playableGames = new Set(['1', '2', '3', '4', '5', '6', '7', '8']);

$$('.game-card').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (playableGames.has(card.dataset.game)) return;
    event.preventDefault();
    toast('Este jogo chega na próxima fase. Por enquanto, explore o layout.');
    if (soundOn) chime();
  });
});

/* --- Utilitários gerais (fora das seções de jogo) --- */
$$('[data-close-game]').forEach((button) => {
  button.addEventListener('click', () => {
    closeGame1();
    closeGame2();
    closeGame3();
    closeGame4();
    closeGame5();
    closeGame6();
    closeGame7();
    closeGame8();
  });
});

/* --- Sincronização com o link (#jogo-N) e abertura inicial --- */
function syncGame7FromHash() {
  if (location.hash === '#jogo-7') openGame7();
  else if (game7.open) closeGame7();
}

function syncGame8FromHash() {
  if (location.hash === '#jogo-8') openGame8();
  else if (game8.open) closeGame8();
}

function syncGame6FromHash() {
  if (location.hash === '#jogo-6') openGame6();
  else if (game6.open) closeGame6();
}

function syncGame1FromHash() {
  if (location.hash === '#jogo-1') openGame1();
  else if (game1.open) closeGame1();
}

function syncGame2FromHash() {
  if (location.hash === '#jogo-2') openGame2();
  else if (game2.open) closeGame2();
}

function syncGame3FromHash() {
  if (location.hash === '#jogo-3') openGame3();
if (location.hash === '#jogo-4') openGame4();
if (location.hash === '#jogo-5') openGame5();
  else if (game3.open) closeGame3();
}

function syncGame4FromHash() {
  if (location.hash === '#jogo-4') openGame4();
if (location.hash === '#jogo-5') openGame5();
  else if (game4.open) closeGame4();
}

function syncGame5FromHash() {
  if (location.hash === '#jogo-5') openGame5();
  else if (game5.open) closeGame5();
}

function syncGamesFromHash() {
  syncGame1FromHash();
  syncGame2FromHash();
  syncGame3FromHash();
  syncGame4FromHash();
  syncGame5FromHash();
  syncGame6FromHash();
  syncGame7FromHash();
  syncGame8FromHash();
}

window.addEventListener('hashchange', syncGamesFromHash);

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
  const caveCount = $('#game6CaveCount');
  caveCount.textContent = dragons.length
    ? `${dragons.length} ${dragons.length === 1 ? 'dragão guardado' : 'dragões guardados'}`
    : '';

  dragons.forEach((dragon, index) => {
    const size = DRAGON_SIZES[dragon.size] || DRAGON_SIZES.medio;
    const feelings = (dragon.feelings || []).map((feeling) => DRAGON_FEELINGS[feeling] || feeling);
    const card = document.createElement('article');
    card.className = 'dragon-card';
    card.style.animationDelay = `${index * 80}ms`;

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

const game6SizeEcho = $('#game6SizeEcho');
const GAME6_SIZE_ECHO = {
  grande: 'Que coragem falar de um dragão grande. Vamos dar um nome a ele.',
  medio: 'Nem grande, nem pequeno: dá para lidar com ele. Vamos dar um nome a ele.',
  pequeno: 'Pequeno e esperto, esse dragão. Vamos dar um nome a ele.'
};

$$('.size-card', game6).forEach((card) => {
  card.addEventListener('click', () => {
    dragonDraft = { size: card.dataset.size, feelings: new Set(), note: '', name: '' };
    game6DraftDragon.dataset.size = card.dataset.size;
    game6DraftSize.textContent = DRAGON_SIZES[card.dataset.size].label;
    $$('.chip', game6Feelings).forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
    game6Note.value = '';
    game6Name.value = '';
    game6Error.hidden = true;
    $$('.size-card', game6).forEach((c) => c.classList.toggle('size-card--picked', c === card));
    $('.size-options', game6).classList.add('size-options--chosen');
    game6SizeEcho.textContent = GAME6_SIZE_ECHO[card.dataset.size] || '';
    sfx('growl');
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
    chip.classList.remove('chip--pop');
    void chip.offsetWidth;
    chip.classList.add('chip--pop');
    sfx('choose');
  });
});

$$('#game6NameSuggest .suggest-chip').forEach((button) => {
  button.addEventListener('click', () => {
    game6Name.value = button.dataset.name;
    game6Name.focus();
    sfx('choose');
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
  sfx('growl');
});

$('#game6Add').addEventListener('click', () => {
  dragonDraft = { size: null, feelings: new Set(), note: '', name: '' };
  setGame6Step('size');
});

$('#game6Finish').addEventListener('click', () => {
  setGame6Step('finish');
  sfx('win');
  spawnConfetti('game6ConfettiStage', GAME6_CONFETTI_COLORS);
});

$('#game6SeeAll').addEventListener('click', () => {
  renderGame6Dragons();
  setGame6Step('collection');
});

/* --------------------------------------------------------------------------
   Jogo 8 · Caixa de ferramentas
   A criança monta a caixa pessoal de coragem. Guardada só no aparelho.
   -------------------------------------------------------------------------- */

const game8 = $('#game8');
const game8Body = $('#game8Body');
const game8Footer = $('#game8Footer');
const game8Steps = $$('.game-step', game8);
const game8Progress = $('#game8Progress');
const game8Status = $('#game8Status');
const game8SavedBtn = $('#game8SavedBtn');
const game8SavedCount = $('#game8SavedCount');
const game8ToolsBox = $('#game8Tools');
const game8Custom = $('#game8Custom');
const game8AddCustomBtn = $('#game8AddCustom');
const game8Error = $('#game8Error');
const game8BoxList = $('#game8BoxList');
const game8Crate = $('#game8Crate');
const game8CrateCount = $('#game8CrateCount');
const game8CrateSockets = $('#game8CrateSockets');
const game8CrateCustoms = $('#game8CrateCustoms');
const game8BreathRound = $('#game8BreathRound');
const game8Breathe = $('#game8Breathe');
const game8BreathSkip = $('#game8BreathSkip');
const game8ConfettiStage = $('#game8ConfettiStage');
const game8BreathStage = $('#game8BreathStage');
const game8BreathCue = $('#game8BreathCue');
const game8Count = $('#game8Count');
const game8ArmySlots = $('#game8ArmySlots');
const game8ArmyNumber = $('#game8ArmyNumber');
const game8CountBack = $('#game8CountBack');
const game8Music = $('#game8Music');
const game8MusicNote = $('#game8MusicNote');
const game8Write = $('#game8Write');
const game8WriteBack = $('#game8WriteBack');
const game8Notebook = $('#game8Notebook');
const game8NotebookDate = $('#game8NotebookDate');
const game8NotebookSave = $('#game8NotebookSave');
const game8NotebookError = $('#game8NotebookError');
const game8NotebookList = $('#game8NotebookList');

const TOOL8_TOOLS = [
  { id: 'breath', icon: 'i-breath', title: 'Respire devagar', hint: 'Inspire pelo nariz e solte pela boca bem devagar.' },
  { id: 'count', icon: 'i-count', title: 'Conte até 10', hint: 'Devagar, um número de cada vez.' },
  { id: 'talk', icon: 'i-talk', title: 'Fale com alguém', hint: 'Conte para alguém sobre como você se sente.' },
  { id: 'music', icon: 'i-music', title: 'Ouça uma música', hint: 'Uma que te acalme e que você goste.' },
  { id: 'pause', icon: 'i-pause', title: 'Faça uma pausa', hint: 'Pare, respire e se afaste por 1 minuto.' },
  { id: 'write', icon: 'i-pencil', title: 'Escreva o que sente', hint: 'Coloque no papel os seus sentimentos.' }
];

let toolbox = store.get('toolbox', null);
if (!toolbox || typeof toolbox !== 'object') {
  toolbox = { builtin: [], custom: [] };
}
toolbox.builtin = Array.isArray(toolbox.builtin) ? toolbox.builtin.filter((id) => TOOL8_TOOLS.some((tool) => tool.id === id)) : [];
toolbox.custom = Array.isArray(toolbox.custom)
  ? toolbox.custom
      .map((item, index) => (typeof item === 'string' ? { id: `c-seed-${index}`, text: item } : item))
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item) => ({ id: String(item.id || `c-seed-${item.text}`), text: item.text.trim().slice(0, 48) }))
  : [];

const selectedTools = new Set(toolbox.builtin);
let customTools = [...toolbox.custom];
customTools.forEach((tool) => selectedTools.add(tool.id));

let game8ReturnFocus = null;

function setGame8Step(step) {
  game8Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const showProgress = step === 'choose' || step === 'box';
  game8Progress.hidden = !showProgress;
  if (showProgress) {
    const active = step === 'box' ? 2 : 1;
    $$('span', game8Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < active);
    });
  }

  game8Footer.hidden = step !== 'choose';
  game8Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game8);
  if (heading) heading.focus({ preventScroll: true });
}

function tool8SelectedCount() {
  return TOOL8_TOOLS.filter((tool) => selectedTools.has(tool.id)).length +
    customTools.filter((tool) => selectedTools.has(tool.id)).length;
}

function updateGame8SavedButton() {
  const count = tool8SelectedCount();
  game8SavedBtn.hidden = count === 0;
  game8SavedCount.textContent = count ? `(${count})` : '';
}

const TOOL8_ICONS = Object.fromEntries(TOOL8_TOOLS.map((tool) => [tool.id, tool.icon]));

function renderGame8Crate() {
  game8CrateSockets.innerHTML = '';
  TOOL8_TOOLS.forEach((tool) => {
    const filled = selectedTools.has(tool.id);
    const slot = document.createElement('div');
    slot.className = 'socket' + (filled ? ' filled' : '');
    slot.dataset.socketId = tool.id;
    slot.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${tool.icon}"></use></svg>`;
    slot.setAttribute('role', 'img');
    slot.setAttribute('aria-label', filled ? `${tool.title} na caixa` : `${tool.title} fora da caixa`);
    game8CrateSockets.appendChild(slot);
  });
  const builtinCount = TOOL8_TOOLS.filter((tool) => selectedTools.has(tool.id)).length;
  game8CrateCount.textContent = `${builtinCount} de 6`;

  const chosenCustoms = customTools.filter((tool) => selectedTools.has(tool.id));
  game8CrateCustoms.hidden = chosenCustoms.length === 0;
  game8CrateCustoms.innerHTML = '';
  chosenCustoms.forEach((tool) => {
    const chip = document.createElement('span');
    chip.className = 'crate-custom';
    chip.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-sparkle"></use></svg>';
    chip.appendChild(document.createTextNode(tool.text));
    game8CrateCustoms.appendChild(chip);
  });
}

function renderGame8Tools() {
  renderGame8Crate();
  game8ToolsBox.innerHTML = '';

  TOOL8_TOOLS.forEach((tool) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tool-card';
    button.dataset.toolId = tool.id;
    button.setAttribute('aria-pressed', String(selectedTools.has(tool.id)));
    button.innerHTML = `
      <span class="tool-check" aria-hidden="true"><svg class="icon"><use href="#i-check"></use></svg></span>
      <span class="tool-icon" aria-hidden="true"><svg class="icon"><use href="#${tool.icon}"></use></svg></span>
      <span class="tool-title">${tool.title}</span>
      <span class="tool-hint">${tool.hint}</span>`;
    button.addEventListener('click', () => toggleTool8(tool.id));
    game8ToolsBox.appendChild(button);
  });

  customTools.forEach((tool) => {
    const card = document.createElement('div');
    card.className = 'tool-card tool-card-custom';
    card.dataset.customId = tool.id;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'tool-toggle';
    toggle.setAttribute('aria-pressed', String(selectedTools.has(tool.id)));
    toggle.setAttribute('aria-label', `Ferramenta ${tool.text}`);
    toggle.innerHTML = `
      <span class="tool-check" aria-hidden="true"><svg class="icon"><use href="#i-check"></use></svg></span>
      <span class="tool-icon" aria-hidden="true"><svg class="icon"><use href="#i-sparkle"></use></svg></span>
      <span class="tool-title"></span>
      <span class="tool-hint">Sua ideia</span>`;
    toggle.querySelector('.tool-title').textContent = tool.text;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'tool-remove';
    remove.innerHTML = '&times;';
    remove.setAttribute('aria-label', `Remover ${tool.text}`);

    toggle.addEventListener('click', () => toggleTool8(tool.id));
    remove.addEventListener('click', () => removeCustomTool8(tool.id));

    card.append(toggle, remove);
    game8ToolsBox.appendChild(card);
  });
}

function toggleTool8(id) {
  if (selectedTools.has(id)) selectedTools.delete(id);
  else selectedTools.add(id);
  game8Error.hidden = true;
  sfx('choose');
  renderGame8Tools();
  updateGame8SavedButton();
}

function addCustomTool8() {
  const text = game8Custom.value.trim().slice(0, 48);
  if (!text) {
    game8Custom.focus();
    return;
  }
  const id = `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  customTools.push({ id, text });
  selectedTools.add(id);
  game8Custom.value = '';
  game8Error.hidden = true;
  sfx('choose');
  renderGame8Tools();
  updateGame8SavedButton();
  game8Status.textContent = 'Ferramenta sua adicionada à caixa.';
}

function removeCustomTool8(id) {
  customTools = customTools.filter((tool) => tool.id !== id);
  selectedTools.delete(id);
  renderGame8Tools();
  updateGame8SavedButton();
  game8Status.textContent = 'Ferramenta sua removida.';
}

function saveToolbox8() {
  toolbox = {
    builtin: TOOL8_TOOLS.filter((tool) => selectedTools.has(tool.id)).map((tool) => tool.id),
    custom: customTools.filter((tool) => selectedTools.has(tool.id)),
    updatedAt: new Date().toISOString()
  };
  store.set('toolbox', toolbox);
  updateGame8SavedButton();
}

function renderGame8Box() {
  game8BoxList.innerHTML = '';
  const chosen = [
    ...TOOL8_TOOLS.filter((tool) => selectedTools.has(tool.id)),
    ...customTools.filter((tool) => selectedTools.has(tool.id))
  ];
  game8Breathe.hidden = !selectedTools.has('breath');
  game8Count.hidden = !selectedTools.has('count');
  const musicSelected = selectedTools.has('music');
  game8Music.hidden = !musicSelected;
  game8MusicNote.hidden = !musicSelected;
  game8Write.hidden = !selectedTools.has('write');

  chosen.forEach((tool) => {
    const item = document.createElement('li');
    item.className = 'toolbox-item';
    const icon = document.createElement('span');
    icon.className = 'tool-icon';
    icon.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${tool.icon || 'i-sparkle'}"></use></svg>`;
    const text = document.createElement('span');
    text.textContent = tool.title || tool.text;
    item.append(icon, text);
    game8BoxList.appendChild(item);
  });
}

function openGame8() {
  if (!game8 || game8.open) return;
  game8ReturnFocus = document.activeElement;
  updateGame8SavedButton();
  renderGame8Tools();
  game8.showModal();
  document.body.classList.add('game-open');
  setGame8Step('intro');
}

function closeGame8() {
  if (game8 && game8.open) game8.close();
}

game8.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  clearGame8ArmyTimer();
  if (location.hash === '#jogo-8') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game8ReturnFocus && typeof game8ReturnFocus.focus === 'function') {
    game8ReturnFocus.focus({ preventScroll: true });
  }
});

game8.addEventListener('click', (event) => {
  if (event.target === game8) closeGame8();
});

$$('[data-game8-back]', game8).forEach((button) => {
  button.addEventListener('click', () => setGame8Step(button.dataset.game8Back));
});

$('[data-game8-start]', game8).addEventListener('click', () => {
  game8Error.hidden = true;
  renderGame8Tools();
  setGame8Step('choose');
});

game8SavedBtn.addEventListener('click', () => {
  renderGame8Box();
  setGame8Step('box');
});

game8AddCustomBtn.addEventListener('click', addCustomTool8);
game8Custom.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addCustomTool8();
  }
});

$('#game8Save').addEventListener('click', () => {
  if (tool8SelectedCount() === 0) {
    game8Error.hidden = false;
    return;
  }
  saveToolbox8();
  renderGame8Box();
  game8Status.textContent = 'Caixa guardada.';
  sfx('snap');
  setGame8Step('box');
});

const GAME8_DRAGON_PHASES = [
  { cue: 'Inspire fundo…', act: 'in', duration: 3000 },
  { cue: 'Segure o ar…', act: 'hold', duration: 2000 },
  { cue: 'Solte devagar…', act: 'out', duration: 4000 }
];
let game8BreathTimers = [];

function clearGame8BreathTimers() {
  game8BreathTimers.forEach(clearTimeout);
  game8BreathTimers = [];
  game8BreathStage.classList.remove('phase-in', 'phase-out');
}

function startGame8DragonBreath() {
  clearGame8BreathTimers();
  const rounds = 2;
  let at = 0;
  for (let round = 1; round <= rounds; round += 1) {
    GAME8_DRAGON_PHASES.forEach((phase) => {
      const currentRound = round;
      game8BreathTimers.push(setTimeout(() => {
        if (phase.act === 'in') {
          game8BreathStage.classList.remove('phase-out');
          game8BreathStage.classList.add('phase-in');
        } else if (phase.act === 'out') {
          game8BreathStage.classList.remove('phase-in');
          game8BreathStage.classList.add('phase-out');
          sfx('growl');
        }
        game8BreathRound.textContent = `Rodada ${currentRound} de ${rounds}`;
        game8BreathCue.textContent = phase.cue;
      }, at));
      at += phase.duration;
    });
  }
  game8BreathTimers.push(setTimeout(() => {
    game8BreathStage.classList.remove('phase-in', 'phase-out');
    game8BreathCue.textContent = 'Você fez o dragão respirar direitinho!';
    game8BreathRound.textContent = 'Pronto!';
  }, at));
  game8BreathTimers.push(setTimeout(() => setGame8Step('box'), at + 2200));
}

game8Breathe.addEventListener('click', () => {
  setGame8Step('breathing');
  startGame8DragonBreath();
});

game8BreathSkip.addEventListener('click', () => {
  clearGame8BreathTimers();
  setGame8Step('box');
});

game8.addEventListener('close', clearGame8BreathTimers);

/* Exército: contagem progressiva automática de 1 a 10 — um guerreiro por segundo */
const GAME8_ARMY_SECONDS = 10;
const GAME8_ARMY_ORDER = ['lele', 'blue', 'brown', 'dragon'];
let armyCount = 0;
let game8ArmyTimer = null;
let game8ArmySecond = 0;

function clearGame8ArmyTimer() {
  if (game8ArmyTimer) { clearInterval(game8ArmyTimer); game8ArmyTimer = null; }
}

function game8ArmyOrder() {
  const first = (savedProfile && savedProfile.avatar && avatars[savedProfile.avatar]) ? savedProfile.avatar : null;
  return first ? [first, ...GAME8_ARMY_ORDER.filter((id) => id !== first)] : [...GAME8_ARMY_ORDER];
}

function renderGame8Army() {
  const order = game8ArmyOrder();
  game8ArmySlots.innerHTML = '';
  for (let i = 1; i <= 10; i += 1) {
    const slot = document.createElement('div');
    slot.className = 'army-slot';
    slot.setAttribute('role', 'listitem');
    if (i <= armyCount) {
      slot.classList.add('filled');
      const img = document.createElement('img');
      img.src = avatars[order[(i - 1) % order.length]] || avatars.lele;
      img.alt = '';
      slot.appendChild(img);
    } else {
      slot.textContent = String(i);
    }
    game8ArmySlots.appendChild(slot);
  }
  if (armyCount === 0) game8ArmyNumber.textContent = 'A conta vai começar…';
  else if (armyCount < GAME8_ARMY_SECONDS) game8ArmyNumber.textContent = `Guerreiro ${armyCount} do meu exército`;
  else game8ArmyNumber.textContent = 'EXÉRCIO COMPLETO!';
}

function startGame8ArmyCount() {
  clearGame8ArmyTimer();
  armyCount = 0;
  game8ArmySecond = 0;
  renderGame8Army();
  game8ArmyTimer = setInterval(() => {
    game8ArmySecond += 1;
    if (game8ArmySecond > GAME8_ARMY_SECONDS) { clearGame8ArmyTimer(); return; }
    armyCount = game8ArmySecond;
    sfx('step');
    renderGame8Army();
    if (armyCount >= GAME8_ARMY_SECONDS) {
      clearGame8ArmyTimer();
      sfx('win');
      game8ArmyNumber.textContent = 'EXÉRCIO COMPLETO!';
      game8ArmyTimer = setTimeout(() => setGame8Step('box'), 3500);
    }
  }, 1000);
}

game8Count.addEventListener('click', () => {
  startGame8ArmyCount();
  setGame8Step('counting');
});

game8CountBack.addEventListener('click', () => {
  clearGame8ArmyTimer();
  setGame8Step('box');
});


/* Meu bloquinho: páginas guardadas no aparelho */
const game8NotebookDateFmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
const game8NotebookEntryFmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
game8NotebookDate.textContent = game8NotebookDateFmt.format(new Date());

let notebook = store.get('bloco', []);
if (!Array.isArray(notebook)) notebook = [];
let notebookConfirmTimer;

function renderNotebook() {
  game8NotebookList.innerHTML = '';
  if (!notebook.length) {
    const empty = document.createElement('li');
    empty.className = 'notebook-empty';
    empty.textContent = 'Nenhuma página ainda — escreva a primeira!';
    game8NotebookList.appendChild(empty);
    return;
  }
  notebook.forEach((entry) => {
    const item = document.createElement('li');
    item.className = 'notebook-item';
    const time = document.createElement('time');
    const when = new Date(entry.createdAt);
    time.textContent = Number.isNaN(when) ? '' : game8NotebookEntryFmt.format(when);
    const text = document.createElement('p');
    text.textContent = entry.text;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'notebook-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remover esta página');
    remove.addEventListener('click', () => handleNotebookRemove(entry.id, remove));
    item.append(time, text, remove);
    game8NotebookList.appendChild(item);
  });
}

function handleNotebookRemove(id, button) {
  if (!button.classList.contains('confirm')) {
    button.classList.add('confirm');
    button.textContent = '!';
    clearTimeout(notebookConfirmTimer);
    notebookConfirmTimer = setTimeout(() => {
      button.classList.remove('confirm');
      button.textContent = '×';
    }, 4000);
    return;
  }
  notebook = notebook.filter((entry) => entry.id !== id);
  store.set('bloco', notebook);
  renderNotebook();
  game8Status.textContent = 'Página removida.';
}

game8NotebookSave.addEventListener('click', () => {
  const text = game8Notebook.value.trim();
  if (!text) {
    game8NotebookError.hidden = false;
    game8Notebook.focus();
    return;
  }
  game8NotebookError.hidden = true;
  notebook.unshift({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    text: text.slice(0, 500),
    createdAt: new Date().toISOString()
  });
  store.set('bloco', notebook);
  game8Notebook.value = '';
  sfx('choose');
  renderNotebook();
  game8Status.textContent = 'Página guardada no seu bloquinho.';
});

game8Write.addEventListener('click', () => {
  renderNotebook();
  setGame8Step('bloquinho');
});

game8WriteBack.addEventListener('click', () => setGame8Step('box'));

$('#game8Finish').addEventListener('click', () => {
  setGame8Step('finish');
  sfx('win');
  spawnConfetti('game8ConfettiStage', ['#E8C05A', '#C99A32', '#F8E1A5', '#7FB5B5', '#C4A3D4']);
});

$('#game8SeeBox').addEventListener('click', () => {
  renderGame8Box();
  setGame8Step('box');
});

/* --------------------------------------------------------------------------
   Jogo 1 · Quem sou eu?
   Autorretrato interativo (Atividade 1 do livro). Guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game1 = $('#game1');
const game1Body = $('#game1Body');
const game1Footer = $('#game1Footer');
const game1Steps = $$('.game-step', game1);
const game1Progress = $('#game1Progress');
const game1Status = $('#game1Status');
const game1SavedBtn = $('#game1SavedBtn');
const game1SavedCount = $('#game1SavedCount');
const game1Figure = $('#game1Figure');
const game1PortraitName = $('#game1PortraitName');
const game1PortraitSections = $('#game1PortraitSections');
const game1Error = $('#game1Error');

const GAME1_GROUPS = [
  { id: 'gostos', title: 'O que eu gosto', tags: [
    ['livros', 'Livros'], ['musica', 'Música'], ['brincar', 'Brincar'], ['desenhar', 'Desenhar'], ['dancar', 'Dançar'],
    ['esportes', 'Esportes'], ['animais', 'Animais'], ['jogos', 'Jogos'], ['natureza', 'Natureza'], ['historias', 'Histórias']
  ]},
  { id: 'emocoes', title: 'O que eu sinto', tags: [
    ['alegria', 'Alegria'], ['raiva', 'Raiva'], ['medo', 'Medo'], ['tristeza', 'Tristeza'],
    ['amor', 'Amor'], ['calma', 'Calma'], ['coragem', 'Coragem'], ['saudade', 'Saudade']
  ]},
  { id: 'qualidades', title: 'O que eu sou', tags: [
    ['criativo', 'Criativo(a)'], ['gentil', 'Gentil'], ['curioso', 'Curioso(a)'], ['forte', 'Forte'],
    ['inteligente', 'Inteligente'], ['engracado', 'Engraçado(a)'], ['paciente', 'Paciente'], ['amigo', 'Amigo(a)']
  ]},
  { id: 'medos', title: 'Meus medos', tags: [
    ['escuro', 'Escuro'], ['barulho', 'Barulho forte'], ['errar', 'Errar'], ['nao-aceito', 'Não ser aceito(a)'],
    ['solidao', 'Solidão'], ['monstros', 'Monstros'], ['sozinho', 'Ficar sozinho(a)'], ['tempestade', 'Tempestade']
  ]},
  { id: 'sonhos', title: 'Meus sonhos', tags: [
    ['viajar', 'Viajar'], ['amigos', 'Ter amigos'], ['ser-feliz', 'Ser feliz'], ['ajudar', 'Ajudar os outros'],
    ['talento', 'Ter um talento'], ['sorrir', 'Fazer alguém sorrir'], ['bichinho', 'Ter um bichinho'], ['vencer', 'Vencer desafios']
  ]}
];

const game1GroupById = (id) => GAME1_GROUPS.find((group) => group.id === id);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const game1ProgressSteps = { gostos: 1, emocoes: 2, qualidades: 3, medos: 4, rico: 5 };

let portrait = store.get('autorretrato', null);
if (!portrait || typeof portrait !== 'object') portrait = { figure: 'lele', groups: {} };
if (!portrait.groups || typeof portrait.groups !== 'object') portrait.groups = {};
const selectedTags = {};
GAME1_GROUPS.forEach((group) => {
  const saved = Array.isArray(portrait.groups[group.id]) ? portrait.groups[group.id].filter((item) => typeof item === 'string') : [];
  selectedTags[group.id] = new Set(saved);
});
let game1ReturnFocus = null;
let game1CurrentStep = 'intro';
const GAME1_NEXT = { gostos: 'emocoes', emocoes: 'qualidades', qualidades: 'medos', medos: 'rico' };
const game1SaveBtn = $('#game1Save');

function game1TagLabel(group, id) {
  const found = group.tags.find(([tagId]) => tagId === id);
  return found ? found[1] : id;
}

function renderGame1Group(group) {
  const container = $(`#game1${cap(group.id)}`);
  container.innerHTML = '';
  const tagIds = new Set(group.tags.map(([id]) => id));

  group.tags.forEach(([id, label]) => {
    const pressed = selectedTags[group.id].has(id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.tag = id;
    button.setAttribute('aria-pressed', String(pressed));
    button.textContent = label;
    button.addEventListener('click', () => {
      if (selectedTags[group.id].has(id)) selectedTags[group.id].delete(id);
      else selectedTags[group.id].add(id);
      button.setAttribute('aria-pressed', String(!pressed));
      game1Error.hidden = true;
      updateGame1SavedButton();
    });
    container.appendChild(button);
  });

  selectedTags[group.id].forEach((id) => {
    if (tagIds.has(id)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip chip-custom';
    button.dataset.custom = id;
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('aria-label', `Remover ${id}`);
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'icon');
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-sparkle');
    icon.appendChild(use);
    button.append(icon, document.createTextNode(id));
    button.addEventListener('click', () => {
      selectedTags[group.id].delete(id);
      renderGame1Group(group);
      updateGame1SavedButton();
    });
    container.appendChild(button);
  });
}

function renderGame1All() {
  GAME1_GROUPS.forEach(renderGame1Group);
}

function game1SelectedCount() {
  return GAME1_GROUPS.reduce((total, group) => total + selectedTags[group.id].size, 0);
}

function updateGame1SavedButton() {
  const total = game1SelectedCount();
  game1SavedBtn.hidden = total === 0;
  game1SavedCount.textContent = total ? `(${total})` : '';
}

function renderGame1Portrait() {
  const figureAvatar = savedProfile && savedProfile.avatar && avatars[savedProfile.avatar] ? savedProfile.avatar : 'lele';
  game1Figure.src = avatars[figureAvatar] || avatars.lele;
  game1Figure.alt = savedProfile && savedProfile.name ? `A figura de ${savedProfile.name}` : 'Personagem do retrato';
  game1PortraitName.textContent = (savedProfile && savedProfile.name) || 'Você';

  game1PortraitSections.innerHTML = '';
  GAME1_GROUPS.forEach((group) => {
    const chosen = [...selectedTags[group.id]].map((id) => game1TagLabel(group, id));
    if (!chosen.length) return;
    const section = document.createElement('div');
    section.className = 'portrait-section';
    const heading = document.createElement('h3');
    heading.textContent = group.title;
    const list = document.createElement('ul');
    list.className = 'portrait-chips';
    chosen.forEach((text) => {
      const item = document.createElement('li');
      item.className = 'portrait-chip';
      item.textContent = text;
      list.appendChild(item);
    });
    section.append(heading, list);
    game1PortraitSections.appendChild(section);
  });

  if (!game1PortraitSections.children.length) {
    const hint = document.createElement('p');
    hint.className = 'game-hint';
    hint.textContent = 'Nada marcado ainda — volte e escolha o que te descreve.';
    game1PortraitSections.appendChild(hint);
  }
}

function setGame1Step(step) {
  game1Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const progressStep = game1ProgressSteps[step];
  game1Progress.hidden = !progressStep;
  if (progressStep) {
    $$('span', game1Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < progressStep);
    });
  }

  const showFooter = step === 'rico' || Boolean(GAME1_NEXT[step]);
  game1Footer.hidden = !showFooter;
  game1SaveBtn.textContent = step === 'rico' ? 'Guardar meu autorretrato' : 'Continuar';
  if (step === 'rico') renderGame1Portrait();
  game1CurrentStep = step;
  game1Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game1);
  if (heading) heading.focus({ preventScroll: true });
}

function openGame1() {
  if (!game1 || game1.open) return;
  game1ReturnFocus = document.activeElement;
  updateGame1SavedButton();
  renderGame1All();
  game1.showModal();
  document.body.classList.add('game-open');
  setGame1Step('intro');
}

function closeGame1() {
  if (game1 && game1.open) game1.close();
}

game1.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-1') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game1ReturnFocus && typeof game1ReturnFocus.focus === 'function') {
    game1ReturnFocus.focus({ preventScroll: true });
  }
});

game1.addEventListener('click', (event) => {
  if (event.target === game1) closeGame1();
});

$$('[data-game1-back]', game1).forEach((button) => {
  button.addEventListener('click', () => setGame1Step(button.dataset.game1Back));
});

$('[data-game1-start]', game1).addEventListener('click', () => {
  game1Error.hidden = true;
  renderGame1All();
  setGame1Step('gostos');
});

game1SavedBtn.addEventListener('click', () => {
  setGame1Step('rico');
});

$$('[data-game1-custom]', game1).forEach((button) => {
  button.addEventListener('click', () => addGame1Custom(button.dataset.game1Custom));
});

$$('.custom-tag-row input', game1).forEach((input) => {
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const groupId = input.id.replace('game1Custom', '').toLowerCase();
      addGame1Custom(groupId);
    }
  });
});

function addGame1Custom(groupId) {
  const group = game1GroupById(groupId);
  if (!group) return;
  const input = $(`#game1Custom${cap(groupId)}`);
  const text = input.value.trim().slice(0, 40);
  if (!text) {
    input.focus();
    return;
  }
  selectedTags[groupId].add(text);
  input.value = '';
  game1Error.hidden = true;
  renderGame1Group(group);
  updateGame1SavedButton();
  game1Status.textContent = 'Ideia sua adicionada.';
}

game1SaveBtn.addEventListener('click', () => {
  if (game1CurrentStep !== 'rico') {
    const next = GAME1_NEXT[game1CurrentStep];
    if (next) setGame1Step(next);
    return;
  }
  if (game1SelectedCount() === 0) {
    game1Error.hidden = false;
    return;
  }
  const groups = {};
  GAME1_GROUPS.forEach((group) => {
    groups[group.id] = [...selectedTags[group.id]];
  });
  portrait = {
    figure: (savedProfile && savedProfile.avatar) || 'lele',
    groups,
    updatedAt: new Date().toISOString()
  };
  store.set('autorretrato', portrait);
  updateGame1SavedButton();
  game1Status.textContent = 'Autorretrato guardado.';
  setGame1Step('finish');
});

$('#game1SeePortrait').addEventListener('click', () => setGame1Step('rico'));

/* --------------------------------------------------------------------------
   Jogo 2 · O que eu preciso agora?
   Quiz do livro (Atividade 2): 5 perguntas com respostas de A a E.
   Cada letra é uma necessidade emocional: vínculo, autonomia, limites,
   emoções ou lazer. Resultado guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game2 = $('#game2');
const game2Body = $('#game2Body');
const game2Steps = $$('.game-step', game2);
const game2Progress = $('#game2Progress');
const game2Status = $('#game2Status');
const game2SavedBtn = $('#game2SavedBtn');
const game2QuizEyebrow = $('#game2QuizEyebrow');
const game2QuizQuestion = $('#game2QuizQuestion');
const game2QuizOptions = $('#game2QuizOptions');
const game2QuizBack = $('#game2QuizBack');
const game2ResultLetter = $('#game2ResultLetter');
const game2ResultName = $('#game2ResultName');
const game2ResultText = $('#game2ResultText');
const game2ResultCounts = $('#game2ResultCounts');
const game2Vignette = $('#game2Vignette');
const game2ConfettiStage = $('#game2ConfettiStage');

const GAME2_QUESTIONS = [
  { q: 'Quando fico confuso…', options: [
    ['a', 'Peço ajuda.'],
    ['b', 'Penso sozinho.'],
    ['c', 'Sigo o que é certo.'],
    ['d', 'Quero desabafar, mas não consigo.'],
    ['e', 'Me distraio.']
  ]},
  { q: 'No meu dia livre, gosto de…', options: [
    ['a', 'Estar com pessoas queridas.'],
    ['b', 'Fazer algo sozinho.'],
    ['c', 'Organizar minhas coisas.'],
    ['d', 'Criar ou falar de sentimentos.'],
    ['e', 'Fazer algo leve e divertido.']
  ]},
  { q: 'Quero que entendam que…', options: [
    ['a', 'Preciso de amor.'],
    ['b', 'Gosto de liberdade.'],
    ['c', 'Preciso de limites.'],
    ['d', 'Tenho sentimentos fortes.'],
    ['e', 'Preciso de diversão.']
  ]},
  { q: 'Quando algo dá errado…', options: [
    ['a', 'Procuro alguém.'],
    ['b', 'Tento resolver sozinho.'],
    ['c', 'Vejo o que posso aprender.'],
    ['d', 'Fico muito mexido por dentro.'],
    ['e', 'Vou fazer algo que gosto.']
  ]},
  { q: 'Quando alguém me critica…', options: [
    ['a', 'Fico inseguro.'],
    ['b', 'Quero fazer do meu jeito.'],
    ['c', 'Vejo se a crítica faz sentido.'],
    ['d', 'Me sinto mal e guardo.'],
    ['e', 'Tento esquecer e me divertir.']
  ]}
];

const GAME2_RESULTS = {
  a: { name: 'Vínculo', art: 'quiz-vinculo', text: 'Você precisa de carinho, apoio e pessoas que te façam sentir seguro.' },
  b: { name: 'Autonomia', art: 'quiz-autonomia', text: 'Você gosta de ter espaço para decidir e fazer as coisas do seu jeito.' },
  c: { name: 'Limites', art: 'quiz-limites', text: 'Você fica melhor quando tudo está claro e com regras.' },
  d: { name: 'Emoções', art: 'quiz-emocoes', text: 'Você sente intensamente e precisa colocar para fora — falando, escrevendo ou criando.' },
  e: { name: 'Lazer', art: 'quiz-lazer', text: 'Você precisa de descanso, diversão e leveza para se equilibrar.' }
};

let quiz = store.get('quiz', null);
if (!quiz || typeof quiz !== 'object' || !quiz.answers || typeof quiz.answers !== 'object') quiz = null;
let game2Answers = quiz ? { ...quiz.answers } : {};
let game2Index = 0;
let game2ReturnFocus = null;

function setGame2Step(step) {
  game2Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });
  game2Progress.hidden = step !== 'quiz';
  if (step === 'quiz') {
    $$('span', game2Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < game2Index);
    });
  }
  game2Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game2);
  if (heading) heading.focus({ preventScroll: true });
}

function updateGame2SavedButton() {
  game2SavedBtn.hidden = !quiz;
}

function renderGame2Question() {
  const question = GAME2_QUESTIONS[game2Index];
  game2QuizEyebrow.textContent = `Pergunta ${game2Index + 1} de ${GAME2_QUESTIONS.length}`;
  game2QuizQuestion.textContent = question.q;
  game2QuizBack.hidden = game2Index === 0;
  game2QuizOptions.innerHTML = '';
  question.options.forEach(([letter, text]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-option';
    button.dataset.option = letter;
    button.innerHTML = `<span class="quiz-option-letter" aria-hidden="true">${letter.toUpperCase()}</span>`;
    const label = document.createElement('span');
    label.className = 'quiz-option-text';
    label.textContent = text;
    button.appendChild(label);
    button.addEventListener('click', () => {
      game2Answers[`q${game2Index + 1}`] = letter;
      sfx('choose');
      game2Index += 1;
      if (game2Index < GAME2_QUESTIONS.length) {
        renderGame2Question();
      } else {
        finishGame2Quiz();
      }
    });
    game2QuizOptions.appendChild(button);
  });
  game2Status.textContent = `Pergunta ${game2Index + 1} de ${GAME2_QUESTIONS.length}`;
}

function renderGame2Result(data) {
  const result = GAME2_RESULTS[data.result];
  game2Vignette.src = `assets/ai/${result.art}.webp`;
  game2Vignette.alt = `Ilustração da necessidade ${result.name}`;
  game2ResultLetter.textContent = data.result.toUpperCase();
  game2ResultName.textContent = result.name;
  game2ResultText.textContent = result.text;
  game2ResultCounts.innerHTML = '';
  ['a', 'b', 'c', 'd', 'e'].forEach((letter) => {
    const count = data.counts[letter] || 0;
    const chip = document.createElement('span');
    chip.className = 'quiz-count' + (letter === data.result ? ' quiz-count-top' : '');
    chip.setAttribute('role', 'listitem');
    chip.innerHTML = `<b>${letter.toUpperCase()}</b> ${GAME2_RESULTS[letter].name} · ${count}`;
    game2ResultCounts.appendChild(chip);
  });
}

function finishGame2Quiz() {
  const counts = { a: 0, b: 0, c: 0, d: 0, e: 0 };
  Object.values(game2Answers).forEach((letter) => {
    if (counts[letter] !== undefined) counts[letter] += 1;
  });
  const result = ['a', 'b', 'c', 'd', 'e'].reduce((best, letter) => {
    return counts[letter] > counts[best] ? letter : best;
  }, 'a');
  quiz = { answers: { ...game2Answers }, counts, result, updatedAt: new Date().toISOString() };
  store.set('quiz', quiz);
  updateGame2SavedButton();
  renderGame2Result(quiz);
  game2Status.textContent = 'Quiz terminado.';
  setGame2Step('result');
}

function openGame2() {
  if (!game2 || game2.open) return;
  game2ReturnFocus = document.activeElement;
  updateGame2SavedButton();
  game2.showModal();
  document.body.classList.add('game-open');
  setGame2Step('intro');
}

function closeGame2() {
  if (game2 && game2.open) game2.close();
}

game2.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-2') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game2ReturnFocus && typeof game2ReturnFocus.focus === 'function') {
    game2ReturnFocus.focus({ preventScroll: true });
  }
});

game2.addEventListener('click', (event) => {
  if (event.target === game2) closeGame2();
});

$('[data-game2-start]', game2).addEventListener('click', () => {
  game2Index = 0;
  game2Answers = {};
  renderGame2Question();
  setGame2Step('quiz');
});

game2QuizBack.addEventListener('click', () => {
  if (game2Index === 0) return;
  game2Index -= 1;
  sfx('flip');
  renderGame2Question();
});

game2SavedBtn.addEventListener('click', () => {
  if (!quiz) return;
  renderGame2Result(quiz);
  setGame2Step('result');
});

$('#game2Refazer').addEventListener('click', () => {
  game2Index = 0;
  game2Answers = {};
  renderGame2Question();
  setGame2Step('quiz');
});

$('#game2SeeResult').addEventListener('click', () => {
  if (quiz) renderGame2Result(quiz);
  setGame2Step('result');
});

$('#game2Finish').addEventListener('click', () => {
  setGame2Step('finish');
  sfx('win');
  spawnConfetti('game2ConfettiStage', ['#AFC8F0', '#7FB5B5', '#C4A3D4', '#F3B6C8', '#F2D05A']);
});

/* --------------------------------------------------------------------------
   Jogo 3 · A chave do sótão
   Casa de 4 cômodos da confiança (Atividade 3 do livro): Porta de fora,
   Sala, Quarto e Sótão — níveis de intimidade. A criança coloca pessoas
   da vida dela em cada cômodo. Guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game3 = $('#game3');
const game3Body = $('#game3Body');
const game3Steps = $$('.game-step', game3);
const game3Progress = $('#game3Progress');
const game3Status = $('#game3Status');
const game3SavedBtn = $('#game3SavedBtn');
const game3SavedCount = $('#game3SavedCount');
const game3NameEyebrow = $('#game3NameEyebrow');
const game3NameInput = $('#game3NameInput');
const game3NameError = $('#game3NameError');
const game3RoomTitle = $('#game3RoomTitle');
const game3House = $('#game3House');
const game3ConfettiStage = $('#game3ConfettiStage');

const GAME3_ROOMS = {
  sotao: { label: 'Sótão' },
  quarto: { label: 'Quarto' },
  sala: { label: 'Sala' },
  porta: { label: 'Porta de fora' }
};

let house = store.get('house', null);
if (!Array.isArray(house)) house = [];
let houseDraft = null;   // pessoa sendo colocada/movida
let game3ReturnFocus = null;
let game3RemoveTimer;

function setGame3Step(step) {
  game3Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const showProgress = step === 'name' || step === 'room';
  game3Progress.hidden = !showProgress;
  if (showProgress) {
    const active = step === 'room' ? 2 : 1;
    $$('span', game3Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < active);
    });
  }

  game3Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game3);
  if (heading) heading.focus({ preventScroll: true });
  if (step === 'name') setTimeout(() => game3NameInput.focus({ preventScroll: true }), 60);
}

function updateGame3SavedButton() {
  game3SavedBtn.hidden = house.length === 0;
  game3SavedCount.textContent = house.length ? `(${house.length})` : '';
}

function roomCount(roomId) {
  return house.filter((person) => person.room === roomId).length;
}

function renderGame3House() {
  $$('.house-room', game3House).forEach((roomEl) => {
    const roomId = roomEl.dataset.room;
    const list = $('.room-people', roomEl);
    list.innerHTML = '';
    const people = house.filter((person) => person.room === roomId);
    roomEl.classList.toggle('room-empty', people.length === 0);

    if (!people.length) {
      const empty = document.createElement('p');
      empty.className = 'room-empty-note';
      empty.textContent = roomId === 'sotao'
        ? 'O sótão está quietinho. A chave é sua.'
        : 'Ninguém aqui ainda.';
      list.appendChild(empty);
      return;
    }

    people.forEach((person) => {
      const chip = document.createElement('span');
      chip.className = 'person-chip';
      chip.setAttribute('role', 'listitem');
      chip.style.animationDelay = `${people.indexOf(person) * 60}ms`;

      const name = document.createElement('b');
      name.textContent = person.name;
      chip.appendChild(name);

      const move = document.createElement('button');
      move.type = 'button';
      move.className = 'person-move';
      move.textContent = 'Mudar';
      move.setAttribute('aria-label', `Mudar ${person.name} de cômodo`);
      move.addEventListener('click', () => startGame3Move(person.id));
      chip.appendChild(move);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'person-remove';
      remove.textContent = 'Sair';
      remove.setAttribute('aria-label', `Tirar ${person.name} da casa`);
      remove.addEventListener('click', () => handleGame3Remove(person.id, remove));
      chip.appendChild(remove);

      list.appendChild(chip);
    });
  });
}

function startGame3Move(id) {
  const person = house.find((item) => item.id === id);
  if (!person) return;
  houseDraft = { id: person.id, name: person.name };
  game3RoomTitle.textContent = `Onde ${person.name} fica?`;
  setGame3Step('room');
  sfx('choose');
}

function handleGame3Remove(id, button) {
  if (!button.classList.contains('confirm')) {
    button.classList.add('confirm');
    button.textContent = 'Confirmar?';
    clearTimeout(game3RemoveTimer);
    game3RemoveTimer = setTimeout(() => {
      button.classList.remove('confirm');
      button.textContent = 'Sair';
    }, 4000);
    return;
  }
  house = house.filter((person) => person.id !== id);
  store.set('house', house);
  updateGame3SavedButton();
  renderGame3House();
  game3Status.textContent = 'Pessoa saiu da casa.';
}

function saveGame3Person() {
  if (!houseDraft) return;
  const existing = house.find((person) => person.id === houseDraft.id);
  if (existing) {
    existing.room = houseDraft.room;
    game3Status.textContent = `${houseDraft.name} agora está em: ${GAME3_ROOMS[houseDraft.room].label}.`;
  } else {
    house.push({ id: houseDraft.id, name: houseDraft.name, room: houseDraft.room });
    game3Status.textContent = `${houseDraft.name} entrou em: ${GAME3_ROOMS[houseDraft.room].label}.`;
  }
  store.set('house', house);
  updateGame3SavedButton();
  renderGame3House();
  houseDraft = null;
  setGame3Step('house');
  sfx('step');
}

function openGame3() {
  if (!game3 || game3.open) return;
  game3ReturnFocus = document.activeElement;
  houseDraft = null;
  updateGame3SavedButton();
  game3.showModal();
  document.body.classList.add('game-open');
  setGame3Step('intro');
}

function closeGame3() {
  if (game3 && game3.open) game3.close();
}

game3.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-3') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game3ReturnFocus && typeof game3ReturnFocus.focus === 'function') {
    game3ReturnFocus.focus({ preventScroll: true });
  }
});

game3.addEventListener('click', (event) => {
  if (event.target === game3) closeGame3();
});

$('[data-game3-start]', game3).addEventListener('click', () => {
  game3NameInput.value = '';
  game3NameEyebrow.textContent = 'Passo 1 de 2';
  game3NameError.hidden = true;
  setGame3Step('name');
});

$('[data-game3-add]', game3).addEventListener('click', () => {
  game3NameInput.value = '';
  game3NameEyebrow.textContent = 'Passo 1 de 2';
  game3NameError.hidden = true;
  setGame3Step('name');
});

$('#game3NameNext').addEventListener('click', () => {
  const name = game3NameInput.value.trim().slice(0, 24);
  if (!name) {
    game3NameError.hidden = false;
    game3NameInput.focus();
    return;
  }
  game3NameError.hidden = true;
  houseDraft = { id: `p${Date.now()}`, name };
  game3RoomTitle.textContent = `Onde ${name} fica?`;
  setGame3Step('room');
  sfx('step');
});

game3NameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    $('#game3NameNext').click();
  }
});

$$('#game3 [data-game3-back]').forEach((button) => {
  button.addEventListener('click', () => setGame3Step(button.dataset.game3Back));
});

$$('.room-card', game3).forEach((card) => {
  card.addEventListener('click', () => {
    if (!houseDraft) return;
    houseDraft.room = card.dataset.room;
    saveGame3Person();
  });
});

game3SavedBtn.addEventListener('click', () => {
  renderGame3House();
  setGame3Step('house');
});

$('#game3Finish').addEventListener('click', () => {
  setGame3Step('finish');
  sfx('win');
  spawnConfetti('game3ConfettiStage', ['#E8C05A', '#C99A32', '#AFC8F0', '#7FB5B5', '#C4A3D4']);
});

$('#game3SeeHouse').addEventListener('click', () => setGame3Step('house'));

/* --------------------------------------------------------------------------
   Jogo 4 · O que tem em meu sótão?
   Atividade 4 do livro: a criança monta a "caixinha do sótão" com itens que
   trazem conforto, segurança e alegria, e escolhe as cores do seu sótão.
   Guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game4 = $('#game4');
const game4Body = $('#game4Body');
const game4Steps = $$('.game-step', game4);
const game4Progress = $('#game4Progress');
const game4Status = $('#game4Status');
const game4SavedBtn = $('#game4SavedBtn');
const game4Items = $('#game4Items');
const game4ItemsCount = $('#game4ItemsCount');
const game4Colors = $('#game4Colors');
const game4ColorsCount = $('#game4ColorsCount');
const game4BoxInner = $('#game4BoxInner');
const game4Box = $('#game4Box');
const game4Sentence = $('#game4Sentence');
const game4ColorsSentence = $('#game4ColorsSentence');
const game4ConfettiStage = $('#game4ConfettiStage');

const GAME4_ITENS = [
  { id: 'musica', label: 'Música', word: 'música', art: 'item-musica' },
  { id: 'livros', label: 'Livros', word: 'livros', art: 'item-livros' },
  { id: 'risadas', label: 'Risas e brincadeiras', word: 'risadas', art: 'item-risadas' },
  { id: 'cores', label: 'Cores', word: 'cores', art: 'item-cores' },
  { id: 'lembrancas', label: 'Lembranças', word: 'lembranças', art: 'item-lembrancas' },
  { id: 'brinquedos', label: 'Brinquedos', word: 'brinquedos', art: 'item-brinquedos' },
  { id: 'desenhos', label: 'Desenhos', word: 'desenhos', art: 'item-desenhos' },
  { id: 'natureza', label: 'Flores e natureza', word: 'natureza', art: 'item-natureza' },
  { id: 'silencio', label: 'Momentos de calma', word: 'calma', art: 'item-silencio' },
  { id: 'companhia', label: 'Pessoas queridas', word: 'pessoas queridas', art: 'item-companhia' }
];

const GAME4_CORES = [
  { id: 'ameixa', label: 'Ameixa', hex: '#662B75' },
  { id: 'rosa', label: 'Rosa', hex: '#C082A9' },
  { id: 'dourado', label: 'Dourado', hex: '#E8C05A' },
  { id: 'verde-agua', label: 'Verde-água', hex: '#7FB5B5' },
  { id: 'azul', label: 'Azul', hex: '#5C7C99' },
  { id: 'lilas', label: 'Lilás', hex: '#AFC8F0' },
  { id: 'rosa-claro', label: 'Rosa claro', hex: '#F3B6C8' },
  { id: 'verde', label: 'Verde', hex: '#98935B' }
];

let sotao = store.get('sotao', null);
if (!sotao || typeof sotao !== 'object') sotao = null;
let game4SelectedItems = sotao && Array.isArray(sotao.items) ? [...sotao.items] : [];
let game4SelectedColors = sotao && Array.isArray(sotao.colors) ? [...sotao.colors] : [];
let game4ReturnFocus = null;

function setGame4Step(step) {
  game4Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const showProgress = step === 'itens' || step === 'cores';
  game4Progress.hidden = !showProgress;
  if (showProgress) {
    const active = step === 'cores' ? 2 : 1;
    $$('span', game4Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < active);
    });
  }

  game4Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game4);
  if (heading) heading.focus({ preventScroll: true });
}

function updateGame4SavedButton() {
  game4SavedBtn.hidden = !sotao;
}

function renderGame4Items() {
  game4Items.innerHTML = '';
  GAME4_ITENS.forEach((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'attic-item';
    button.dataset.item = item.id;
    button.setAttribute('aria-pressed', game4SelectedItems.includes(item.id) ? 'true' : 'false');

    const art = document.createElement('img');
    art.src = `assets/ai/${item.art}.webp`;
    art.alt = '';
    art.loading = 'lazy';

    const label = document.createElement('span');
    label.textContent = item.label;

    button.append(art, label);
    button.addEventListener('click', () => {
      const index = game4SelectedItems.indexOf(item.id);
      if (index >= 0) {
        game4SelectedItems.splice(index, 1);
        sfx('flip');
      } else {
        game4SelectedItems.push(item.id);
        sfx('choose');
      }
      renderGame4Items();
    });
    game4Items.appendChild(button);
  });
  const count = game4SelectedItems.length;
  game4ItemsCount.textContent = count === 0
    ? 'Escolha pelo menos 3 itens.'
    : count < 3
      ? `Faltam ${3 - count} ${3 - count === 1 ? 'item' : 'itens'} — mas você pode escolher quantos quiser.`
      : `${count} ${count === 1 ? 'item escolhido' : 'itens escolhidos'}. Pode continuar.`;
}

function renderGame4Colors() {
  game4Colors.innerHTML = '';
  GAME4_CORES.forEach((color) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'attic-color';
    button.dataset.color = color.id;
    button.setAttribute('aria-pressed', game4SelectedColors.includes(color.id) ? 'true' : 'false');
    button.style.setProperty('--swatch', color.hex);
    button.setAttribute('aria-label', color.label);

    const dot = document.createElement('span');
    dot.className = 'attic-color-dot';
    const label = document.createElement('span');
    label.className = 'attic-color-label';
    label.textContent = color.label;
    button.append(dot, label);

    button.addEventListener('click', () => {
      const index = game4SelectedColors.indexOf(color.id);
      if (index >= 0) {
        game4SelectedColors.splice(index, 1);
        sfx('flip');
      } else if (game4SelectedColors.length < 3) {
        game4SelectedColors.push(color.id);
        sfx('choose');
      } else {
        game4Status.textContent = 'Escolha no máximo 3 cores.';
        return;
      }
      renderGame4Colors();
    });
    game4Colors.appendChild(button);
  });
  const count = game4SelectedColors.length;
  game4ColorsCount.textContent = count === 0
    ? 'Escolha de 1 a 3 cores.'
    : count === 1
      ? '1 cor escolhida.'
      : `${count} cores escolhidas.`;
}

function renderGame4Box() {
  game4BoxInner.innerHTML = '';
  const chosen = GAME4_ITENS.filter((item) => game4SelectedItems.includes(item.id));
  const colorIds = game4SelectedColors.map((id) => (GAME4_CORES.find((c) => c.id === id) || {}).hex).filter(Boolean);
  if (colorIds.length) {
    game4Box.style.background = `linear-gradient(180deg, ${colorIds.join(', ')})`;
  } else {
    game4Box.style.background = '';
  }

  chosen.forEach((item, index) => {
    const figure = document.createElement('figure');
    figure.className = 'attic-box-item';
    figure.style.animationDelay = `${index * 90}ms`;
    const img = document.createElement('img');
    img.src = `assets/ai/${item.art}.webp`;
    img.alt = item.label;
    img.loading = 'lazy';
    const caption = document.createElement('figcaption');
    caption.textContent = item.label;
    figure.append(img, caption);
    game4BoxInner.appendChild(figure);
  });

  const names = chosen.map((item) => item.word);
  let sentence = 'Meu sótão é feito de…';
  if (names.length === 0) {
    sentence = 'Meu sótão ainda está vazio…';
  } else if (names.length === 1) {
    sentence = `Meu sótão é feito de ${names[0]}.`;
  } else if (names.length === 2) {
    sentence = `Meu sótão é feito de ${names[0]} e ${names[1]}.`;
  } else {
    sentence = `Meu sótão é feito de ${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}.`;
  }
  game4Sentence.textContent = sentence;

  const colorNames = game4SelectedColors
    .map((id) => (GAME4_CORES.find((c) => c.id === id) || {}).label)
    .filter(Boolean);
  game4ColorsSentence.textContent = colorNames.length
    ? `E as cores dele são ${colorNames.join(', ')}. E o seu, como é?`
    : 'E o seu, como é?';
}

function saveGame4() {
  sotao = {
    items: [...game4SelectedItems],
    colors: [...game4SelectedColors],
    updatedAt: new Date().toISOString()
  };
  store.set('sotao', sotao);
  updateGame4SavedButton();
}

function openGame4() {
  if (!game4 || game4.open) return;
  game4ReturnFocus = document.activeElement;
  updateGame4SavedButton();
  game4.showModal();
  document.body.classList.add('game-open');
  setGame4Step('intro');
}

function closeGame4() {
  if (game4 && game4.open) game4.close();
}

game4.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-4') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game4ReturnFocus && typeof game4ReturnFocus.focus === 'function') {
    game4ReturnFocus.focus({ preventScroll: true });
  }
});

game4.addEventListener('click', (event) => {
  if (event.target === game4) closeGame4();
});

$('[data-game4-start]', game4).addEventListener('click', () => {
  renderGame4Items();
  setGame4Step('itens');
});

$('#game4ItemsNext').addEventListener('click', () => {
  if (game4SelectedItems.length < 1) {
    game4ItemsCount.textContent = 'Escolha pelo menos um item para continuar.';
    return;
  }
  renderGame4Colors();
  setGame4Step('cores');
});

$('#game4ColorsNext').addEventListener('click', () => {
  if (!game4SelectedColors.length) {
    game4ColorsCount.textContent = 'Escolha pelo menos uma cor para continuar.';
    return;
  }
  saveGame4();
  renderGame4Box();
  setGame4Step('caixa');
  sfx('win');
});

$('#game4Refazer').addEventListener('click', () => {
  renderGame4Items();
  setGame4Step('itens');
});

$('#game4Finish').addEventListener('click', () => {
  setGame4Step('finish');
  sfx('win');
  spawnConfetti('game4ConfettiStage', ['#C082A9', '#E8C05A', '#7FB5B5', '#AFC8F0', '#F3B6C8']);
});

$('#game4SeeBox').addEventListener('click', () => {
  renderGame4Box();
  setGame4Step('caixa');
});

game4SavedBtn.addEventListener('click', () => {
  if (!sotao) return;
  game4SelectedItems = [...sotao.items];
  game4SelectedColors = [...sotao.colors];
  renderGame4Box();
  setGame4Step('caixa');
});

/* --------------------------------------------------------------------------
   Jogo 5 · Recadinho do Coração
   Atividade 5 do livro: escrever recadinhos de carinho, admiração ou
   agradecimento para pessoas importantes. Guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game5 = $('#game5');
const game5Body = $('#game5Body');
const game5Steps = $$('.game-step', game5);
const game5Progress = $('#game5Progress');
const game5Status = $('#game5Status');
const game5SavedBtn = $('#game5SavedBtn');
const game5SavedCount = $('#game5SavedCount');
const game5NameInput = $('#game5NameInput');
const game5NameError = $('#game5NameError');
const game5Types = $('#game5Types');
const game5Suggestions = $('#game5Suggestions');
const game5Message = $('#game5Message');
const game5Counter = $('#game5Counter');
const game5TextError = $('#game5TextError');
const game5CardArt = $('#game5CardArt');
const game5CardPara = $('#game5CardPara');
const game5CardText = $('#game5CardText');
const game5CardFrom = $('#game5CardFrom');
const game5List = $('#game5List');
const game5CollectionLead = $('#game5CollectionLead');
const game5ConfettiStage = $('#game5ConfettiStage');

const GAME5_TYPES = {
  carinho: {
    label: 'Carinho',
    art: 'recadinho-carinho',
    color: '#C082A9',
    desc: 'Dizer o que você sente por essa pessoa.',
    suggestions: [
      'Obrigado(a) por estar comigo.',
      'Você me faz sorrir.',
      'Gosto muito de você.',
      'Adoro estar com você.'
    ]
  },
  admiracao: {
    label: 'Admiração',
    art: 'recadinho-admiracao',
    color: '#8A5B8E',
    desc: 'Dizer o que você admira nessa pessoa.',
    suggestions: [
      'Você é muito especial para mim.',
      'Admiro muito a sua força.',
      'Você me faz querer ser melhor.',
      'Gosto de como você é.'
    ]
  },
  agradecimento: {
    label: 'Agradecimento',
    art: 'recadinho-agradecimento',
    color: '#7FB5B5',
    desc: 'Agradecer por algo que essa pessoa fez.',
    suggestions: [
      'Obrigado(a) por me ajudar.',
      'Obrigado(a) por ouvir quando eu precisei.',
      'Valeu por ficar comigo.',
      'Obrigado(a) por cuidar de mim.'
    ]
  }
};

let recadinhos = store.get('recadinhos', []);
if (!Array.isArray(recadinhos)) recadinhos = [];
let game5Para = '';
let game5Tipo = '';
let game5RemoveTimer;

function setGame5Step(step) {
  game5Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });

  const showProgress = step === 'para' || step === 'tipo' || step === 'texto';
  game5Progress.hidden = !showProgress;
  if (showProgress) {
    const active = step === 'para' ? 1 : step === 'tipo' ? 2 : 3;
    $$('span', game5Progress).forEach((bar, index) => {
      bar.classList.toggle('on', index < active);
    });
  }

  game5Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game5);
  if (heading) heading.focus({ preventScroll: true });
  if (step === 'para') setTimeout(() => game5NameInput.focus({ preventScroll: true }), 60);
}

function updateGame5SavedButton() {
  game5SavedBtn.hidden = recadinhos.length === 0;
  game5SavedCount.textContent = recadinhos.length ? `(${recadinhos.length})` : '';
}

function renderGame5Types() {
  game5Types.innerHTML = '';
  Object.keys(GAME5_TYPES).forEach((id) => {
    const type = GAME5_TYPES[id];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gift-type';
    button.dataset.type = id;
    button.setAttribute('aria-pressed', game5Tipo === id ? 'true' : 'false');
    button.style.setProperty('--gift-color', type.color);

    const art = document.createElement('img');
    art.src = `assets/ai/${type.art}.webp`;
    art.alt = '';
    art.loading = 'lazy';

    const title = document.createElement('strong');
    title.textContent = type.label;
    const desc = document.createElement('span');
    desc.className = 'gift-type-desc';
    desc.textContent = type.desc;

    button.append(art, title, desc);
    button.addEventListener('click', () => {
      game5Tipo = id;
      sfx('choose');
      renderGame5Types();
    });
    game5Types.appendChild(button);
  });
}

function renderGame5Suggestions() {
  game5Suggestions.innerHTML = '';
  if (!game5Tipo) return;
  GAME5_TYPES[game5Tipo].suggestions.forEach((phrase) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = phrase;
    chip.addEventListener('click', () => {
      game5Message.value = phrase;
      game5TextError.hidden = true;
      updateGame5Counter();
      game5Message.focus();
      sfx('choose');
    });
    game5Suggestions.appendChild(chip);
  });
}

function updateGame5Counter() {
  game5Counter.textContent = `${game5Message.value.length} de 180`;
}

function senderName() {
  const profile = store.get('profile', null);
  if (profile && profile.name) return profile.name;
  return 'Você';
}

function renderGame5Card() {
  const type = GAME5_TYPES[game5Tipo];
  game5CardArt.src = `assets/ai/${type.art}.webp`;
  game5CardArt.alt = `Ilustração de ${type.label.toLowerCase()}`;
  game5CardPara.textContent = game5Para;
  game5CardText.textContent = game5Message.value;
  game5CardFrom.textContent = senderName();
  const card = $('#game5Card');
  card.style.setProperty('--gift-color', type.color);
}

function renderGame5List() {
  game5List.innerHTML = '';
  updateGame5SavedButton();
  buildGame5PrintArea();
  refreshGame5PrintLink();

  if (!recadinhos.length) {
    game5CollectionLead.textContent = 'Nenhum recadinho por aqui ainda. Que tal escrever o primeiro?';
    return;
  }
  game5CollectionLead.textContent = recadinhos.length === 1
    ? 'Você entregou 1 recadinho. Que alegria!'
    : `Você entregou ${recadinhos.length} recadinhos. Cada um com uma mensagem boa!`;

  recadinhos.forEach((gift, index) => {
    const type = GAME5_TYPES[gift.tipo] || GAME5_TYPES.carinho;
    const item = document.createElement('article');
    item.className = 'gift-item';
    item.style.animationDelay = `${index * 70}ms`;
    item.style.setProperty('--gift-color', type.color);

    const art = document.createElement('img');
    art.src = `assets/ai/${type.art}.webp`;
    art.alt = '';
    art.loading = 'lazy';

    const body = document.createElement('div');
    body.className = 'gift-item-body';
    const to = document.createElement('p');
    to.className = 'gift-item-to';
    to.textContent = `Para ${gift.para}`;
    const text = document.createElement('p');
    text.className = 'gift-item-text';
    text.textContent = gift.texto;
    const kind = document.createElement('span');
    kind.className = 'gift-item-kind';
    kind.textContent = type.label;
    body.append(to, text, kind);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'gift-remove';
    remove.textContent = 'Apagar';
    remove.setAttribute('aria-label', `Apagar recadinho para ${gift.para}`);
    remove.addEventListener('click', () => handleGame5Remove(gift.id, remove));

    item.append(art, body, remove);
    game5List.appendChild(item);
  });
}

function handleGame5Remove(id, button) {
  if (!button.classList.contains('confirm')) {
    button.classList.add('confirm');
    button.textContent = 'Confirmar?';
    clearTimeout(game5RemoveTimer);
    game5RemoveTimer = setTimeout(() => {
      button.classList.remove('confirm');
      button.textContent = 'Apagar';
    }, 4000);
    return;
  }
  recadinhos = recadinhos.filter((gift) => gift.id !== id);
  store.set('recadinhos', recadinhos);
  renderGame5List();
  game5Status.textContent = 'Recadinho apagado.';
}

function startGame5() {
  game5Para = '';
  game5Tipo = '';
  game5Message.value = '';
  game5NameInput.value = '';
  game5NameError.hidden = true;
  game5TextError.hidden = true;
  updateGame5Counter();
  renderGame5Types();
  renderGame5Suggestions();
  setGame5Step('para');
}

function openGame5() {
  if (!game5 || game5.open) return;
  game5ReturnFocus = document.activeElement;
  updateGame5SavedButton();
  game5.showModal();
  document.body.classList.add('game-open');
  document.body.classList.add('game5-open');
  buildGame5PrintArea();
  refreshGame5PrintLink();
  setGame5Step('intro');
}

function closeGame5() {
  if (game5 && game5.open) game5.close();
}

game5.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  document.body.classList.remove('game5-open');
  document.body.classList.remove('printing-gifts');
  if (location.hash === '#jogo-5') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game5ReturnFocus && typeof game5ReturnFocus.focus === 'function') {
    game5ReturnFocus.focus({ preventScroll: true });
  }
});

game5.addEventListener('click', (event) => {
  if (event.target === game5) closeGame5();
});

$('[data-game5-start]', game5).addEventListener('click', startGame5);

$$('#game5 .chip[data-name]').forEach((chip) => {
  chip.addEventListener('click', () => {
    game5NameInput.value = chip.dataset.name;
    game5NameError.hidden = true;
    sfx('choose');
  });
});

game5NameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    $('#game5ParaNext').click();
  }
});

$('#game5ParaNext').addEventListener('click', () => {
  const name = game5NameInput.value.trim().slice(0, 24);
  if (!name) {
    game5NameError.hidden = false;
    game5NameInput.focus();
    return;
  }
  game5NameError.hidden = true;
  game5Para = name;
  renderGame5Types();
  setGame5Step('tipo');
});

$('#game5TipoNext').addEventListener('click', () => {
  if (!game5Tipo) {
    game5Status.textContent = 'Escolha um tipo de recadinho.';
    return;
  }
  renderGame5Suggestions();
  updateGame5Counter();
  setGame5Step('texto');
});

game5Message.addEventListener('input', () => {
  updateGame5Counter();
  if (game5Message.value.trim()) game5TextError.hidden = true;
});

$('#game5TextNext').addEventListener('click', () => {
  const text = game5Message.value.trim().slice(0, 180);
  if (!text) {
    game5TextError.hidden = false;
    game5Message.focus();
    return;
  }
  game5TextError.hidden = true;
  game5Message.value = text;
  renderGame5Card();
  setGame5Step('cartao');
});

$('#game5Deliver').addEventListener('click', () => {
  recadinhos.unshift({
    id: `g${Date.now()}`,
    para: game5Para,
    tipo: game5Tipo,
    texto: game5Message.value,
    criadoEm: new Date().toISOString()
  });
  store.set('recadinhos', recadinhos);
  updateGame5SavedButton();
  buildGame5PrintArea();
  setGame5Step('finish');
  sfx('win');
  spawnConfetti('game5ConfettiStage', ['#E98AA0', '#C082A9', '#8A5B8E', '#E8C05A', '#F3B6C8']);
});

$('#game5CardNew').addEventListener('click', startGame5);
$('#game5NewCard').addEventListener('click', startGame5);

$('#game5SeeCollection').addEventListener('click', () => {
  renderGame5List();
  setGame5Step('colecao');
});

function buildGame5PrintArea() {
  const area = $('#printArea');
  area.innerHTML = '';
  if (!recadinhos.length) {
    const aviso = document.createElement('p');
    aviso.className = 'print-empty';
    aviso.textContent = 'Nenhum recadinho para imprimir ainda.';
    area.appendChild(aviso);
    return;
  }

  const titulo = document.createElement('h1');
  titulo.className = 'print-title';
  titulo.textContent = 'Recadinhos do Coração';
  area.appendChild(titulo);

  const dica = document.createElement('p');
  dica.className = 'print-hint';
  dica.textContent = 'Recorte e entregue cada recadinho para a pessoa.';
  area.appendChild(dica);

  recadinhos.forEach((gift) => {
    const type = GAME5_TYPES[gift.tipo] || GAME5_TYPES.carinho;
    const card = document.createElement('article');
    card.className = 'print-card';
    card.style.setProperty('--gift-color', type.color);

    const art = document.createElement('img');
    art.src = `assets/ai/${type.art}.webp`;
    art.alt = '';

    const body = document.createElement('div');
    body.className = 'print-card-body';
    const to = document.createElement('p');
    to.className = 'print-card-to';
    to.textContent = `Para ${gift.para}`;
    const text = document.createElement('p');
    text.className = 'print-card-text';
    text.textContent = gift.texto;
    const from = document.createElement('p');
    from.className = 'print-card-from';
    from.textContent = `De ${senderName()}`;
    body.append(to, text, from);

    card.append(art, body);
    area.appendChild(card);
  });
}

function buildGame5PrintDocument() {
  const base = window.location.origin + '/';
  const cards = recadinhos.map((gift) => {
    const type = GAME5_TYPES[gift.tipo] || GAME5_TYPES.carinho;
    const img = base + 'assets/ai/' + type.art + '.webp';
    return `
      <article class="recadinho" style="--cor:${type.color}">
        <div class="recadinho-fundo"></div>
        <div class="recadinho-padrao"></div>
        <div class="recadinho-conteudo">
          <p class="para">Para <strong>${escapeHtml(gift.para)}</strong></p>
          <p class="texto">${escapeHtml(gift.texto)}</p>
          <p class="de">De <strong>${escapeHtml(senderName())}</strong></p>
        </div>
        <img class="brilho" src="${img}" alt="">
      </article>`;
  }).join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recadinhos do Coração</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 26px;
    background: #FDF7EC;
    color: #4A1E55;
    font-family: 'Baloo 2', 'Trebuchet MS', system-ui, sans-serif;
  }
  .topo { text-align: center; margin-bottom: 18px; }
  .topo img { width: 96px; height: 96px; object-fit: cover; border-radius: 50%; border: 3px solid #E8C05A; }
  h1 { margin: 6px 0 2px; font-size: 1.9rem; font-weight: 800; color: #662B75; }
  .dica { margin: 0 0 22px; font-size: .95rem; font-weight: 600; color: #8A5B8E; }

  .recadinho {
    position: relative;
    overflow: hidden;
    margin: 0 auto 22px;
    max-width: 660px;
    min-height: 300px;
    display: block;
    padding: 30px 34px 74px;
    border: 2.5px dashed var(--cor, #C082A9);
    border-radius: 26px;
    background: #FDF7EC;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .recadinho-fundo {
    position: absolute;
    inset: 0;
    background-image: url("${base}assets/capa-livro.webp");
    background-size: cover;
    background-position: center 22%;
    opacity: .26;
  }
  .recadinho-padrao {
    position: absolute;
    inset: 0;
    background-image: url("${base}assets/padrao-coracoes.webp");
    background-size: cover;
    background-position: center top;
    opacity: .26;
  }
  .recadinho-conteudo {
    position: relative;
    z-index: 1;
    text-align: center;
    max-width: 480px;
    margin: 0 auto;
  }
  .para {
    margin: 0 0 10px;
    font-size: 1.05rem;
    font-weight: 700;
    color: #8A5B8E;
  }
  .para strong { color: #662B75; }
  .texto {
    margin: 0 0 14px;
    padding: 16px 18px;
    border-radius: 18px;
    background: rgba(253, 247, 236, .9);
    font-size: 1.7rem;
    font-weight: 800;
    line-height: 1.32;
    color: #4A1E55;
    overflow-wrap: anywhere;
    box-shadow: 0 3px 0 rgba(102, 43, 117, .08);
  }
  .de { margin: 0; font-size: 1rem; font-weight: 700; color: #8A5B8E; }
  .de strong { color: #662B75; }
  .brilho {
    position: absolute;
    right: 18px;
    bottom: 16px;
    width: 72px;
    height: 72px;
    object-fit: cover;
    border-radius: 16px;
    border: 2px solid rgba(255, 255, 255, .85);
    transform: rotate(6deg);
    box-shadow: 0 4px 10px rgba(74, 30, 85, .18);
  }
  .sem { text-align: center; font-weight: 700; color: #8A5B8E; }
  .aviso-impressao {
    max-width: 660px; margin: 0 auto 18px; padding: 12px 14px;
    border-radius: 14px; background: #F6E8DD; color: #4A1E55;
    font-size: .95rem; text-align: center;
  }
  .acoes { max-width: 660px; margin: 0 auto; text-align: center; }
  .acoes button {
    font: inherit; font-weight: 800; cursor: pointer;
    padding: 11px 22px; border-radius: 999px; border: none;
    background: #662B75; color: #fff;
    box-shadow: 0 4px 0 #4A1E55;
  }
  @media print {
    body { padding: 0; background: #FDF7EC; }
    .aviso-impressao, .acoes { display: none !important; }
    .topo { margin-bottom: 10px; }
    .topo img { width: 70px; height: 70px; }
    h1 { font-size: 1.5rem; }
    .recadinho { min-height: 250px; padding: 24px 28px 62px; }
    .texto { font-size: 1.5rem; }
  }
  @media screen {
    body { max-width: 760px; margin: 0 auto; }
  }
</style>
</head>
<body>
  <p class="aviso-impressao">Clique em <strong>Imprimir</strong> abaixo (ou use Ctrl+P) para imprimir ou salvar em PDF. Cada recadinho tem borda tracejada: é só recortar.</p>
  <div class="topo">
    <img src="${base}assets/recadinho-livro.webp" alt="">
    <h1>Recadinhos do Coração</h1>
    <p class="dica">Recorte e entregue cada recadinho para a pessoa.</p>
  </div>
  ${cards || '<p class="sem">Nenhum recadinho para imprimir ainda.</p>'}
  <div class="acoes"><button type="button" onclick="window.print()">Imprimir</button></div>
  <script>
    setTimeout(function () { try { window.print(); } catch (e) {} }, 500);
  </script>
</body>
</html>`;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let game5PrintUrl = '';

function buildGame5PrintUrl() {
  const doc = buildGame5PrintDocument();
  const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
  if (game5PrintUrl) URL.revokeObjectURL(game5PrintUrl);
  game5PrintUrl = URL.createObjectURL(blob);
  return game5PrintUrl;
}

function refreshGame5PrintLink() {
  const link = $('#game5PrintLink');
  link.href = buildGame5PrintUrl();
  link.hidden = false;
}

function openGame5PrintPage() {
  const url = buildGame5PrintUrl();
  const win = window.open(url, '_blank');
  if (!win) {
    toast('O navegador bloqueou a janela. Toque em “Abrir a página de impressão”.');
    refreshGame5PrintLink();
  }
}

$('#game5Print').addEventListener('click', () => {
  renderGame5List();
  buildGame5PrintArea();
  openGame5PrintPage();
});

game5SavedBtn.addEventListener('click', () => {
  renderGame5List();
  setGame5Step('colecao');
});

/* --------------------------------------------------------------------------
   Jogo 7 · Como derrotar meus dragões?
   Tabuleiro de 60 casas, dado e cartas (Atividade 7 do livro).
   Regra do livro: PAR -> carta Identificando; ÍMPAR -> Derrotando;
   casa terminada em 0 -> carta Desafio antes de avançar.
   Progresso guardado só no aparelho.
   -------------------------------------------------------------------------- */

const game7 = $('#game7');
const game7Body = $('#game7Body');
const game7Footer = $('#game7Footer');
const game7Steps = $$('.game-step', game7);
const game7Position = $('#game7Position');
const game7Board = $('#game7Board');
const game7Die = $('#game7Die');
const game7DieFace = $('#game7DieFace');
const game7Live = $('#game7StatusLive');
const game7Start = $('#game7Start');
const game7Resume = $('#game7Resume');
const game7ResumeAt = $('#game7ResumeAt');
const game7Victories = $('#game7Victories');
const game7Stats = $('#game7Stats');
const game7CardVeil = $('#game7CardVeil');
const game7CardBackImg = $('#game7CardBackImg');
const game7CardPanel = $('#game7CardPanel');
const game7CardKicker = $('#game7CardKicker');
const game7CardTitle = $('#game7CardTitle');
const game7CardBody = $('#game7CardBody');
const game7CardIconUse = $('#game7CardIconUse');
const game7CardArt = $('#game7CardArt');
const game7CardIcon = $('#game7CardIcon');
const game7CardField = $('#game7CardField');
const game7CardNote = $('#game7CardNote');
const game7CardDone = $('#game7CardDone');
const game7Reset = $('#game7Reset');
const game7PlayAgain = $('#game7PlayAgain');

const GAME7_CARDS = {
  identificando: [
    { title: 'Quais são seus dragões?', body: 'Quando ele aparece? Em qual local ou perto de quem ele aparece?', icon: 'i-talk' },
    { title: 'Como me sinto?', body: 'O que eu faço quando ele aparece?', icon: 'i-talk' },
    { title: 'O que passa pela minha cabeça?', body: 'Quando ele aparece? E o que eu faria se não me sentisse dessa forma?', icon: 'i-talk' },
    { title: 'O que precisa mudar?', body: 'O que precisa mudar na sua vida para esse dragão diminuir de tamanho?', icon: 'i-talk' },
    { title: 'Quem me ajuda?', body: 'Quem me ajuda a lidar com esse dragão?', icon: 'i-talk' },
    { title: 'Fogo pelas ventas?', body: 'Quem faz com que o seu dragão solte fogo pelas ventas? O que pode acalmar o seu dragão?', icon: 'i-talk' }
  ],
  derrotando: [
    { title: 'Respire devagar', body: 'Inspire pelo nariz, bem devagar, e solte o ar pela boca bem lentamente.', icon: 'i-breath' },
    { title: 'Conte até 10', body: 'Devagar, um número de cada vez.', icon: 'i-count' },
    { title: 'Fale com alguém', body: 'Conte para alguém sobre como você se sente.', icon: 'i-talk' },
    { title: 'Escreva o que sente', body: 'Escreva sobre os seus sentimentos — coloque no papel o que você sente.', icon: 'i-pencil' },
    { title: 'Ouça uma música', body: 'Uma música que acalme você.', icon: 'i-music' },
    { title: 'Faça uma pausa segura', body: 'Pare, respire e se afaste por 1 minuto.', icon: 'i-pause' }
  ],
  desafio: [
    { title: 'Cante uma música', body: 'Cante uma música que você gosta.', icon: 'i-music' },
    { title: 'Dance sua música', body: 'Dance sua música preferida.', icon: 'i-sparkle' },
    { title: 'Imite um personagem', body: 'Imite um personagem que você goste.', icon: 'i-sparkle' },
    { title: '1 minuto sem falar', body: 'Fique 1 minuto sem falar.', icon: 'i-pause' },
    { title: 'Bolinha de papel', body: 'Sopre uma bolinha de papel até o outro lado da mesa, usando um sopro bem suave.', icon: 'i-breath' },
    { title: 'Equilíbrio de dragão', body: 'Fique em uma perna só por 5 segundos, como um dragão tentando manter o equilíbrio.', icon: 'i-sparkle' }
  ]
};

const GAME7_CARD_KIND = {
  identificando: { label: 'Identificando o Dragão', done: 'Entendi — seguir a jornada' },
  derrotando: { label: 'Derrotando o Dragão', done: 'Vou praticar!' },
  desafio: { label: 'Desafio', done: 'Já cumpri!' }
};

let battle = store.get('batalha', null);
if (!battle || typeof battle !== 'object') battle = { position: 0, victories: 0, challenges: 0 };
battle.position = Math.min(60, Math.max(0, parseInt(battle.position, 10) || 0));
battle.victories = Math.max(0, parseInt(battle.victories, 10) || 0);
battle.challenges = Math.max(0, parseInt(battle.challenges, 10) || 0);

const lastGame7Card = { identificando: -1, derrotando: -1, desafio: -1 };
let game7CurrentCardKind = null;
let game7Rolling = false;
let game7ReturnFocus = null;
let game7StartArmed = false;
let game7StartTimer;
let game7ResetArmed = false;
let game7ResetTimer;

const game7Token = () => avatars[(savedProfile && savedProfile.avatar) || 'lele'] || avatars.lele;

function game7CellNumber(row, col) {
  return row % 2 === 0 ? row * 10 + col + 1 : row * 10 + (9 - col) + 1;
}

function renderGame7Board() {
  game7Board.innerHTML = '';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 10; col++) {
      const n = game7CellNumber(row, col);
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.square = String(n);
      if (n % 10 === 0) cell.classList.add('cell--desafio');
      if (n === 60) cell.classList.add('cell--finish');
      if (n === battle.position) {
        cell.classList.add('cell--current');
        const token = document.createElement('img');
        token.className = 'token';
        token.src = game7Token();
        token.alt = '';
        cell.appendChild(token);
      }
      const number = document.createElement('span');
      number.textContent = String(n);
      cell.appendChild(number);
      game7Board.appendChild(cell);
    }
  }
  game7Position.textContent = String(battle.position);
  const journeyFill = $('#game7JourneyFill');
  if (journeyFill) journeyFill.style.width = `${(battle.position / 60) * 100}%`;
}

function setGame7DieFace(value) {
  game7DieFace.dataset.value = String(value);
}

function setGame7Step(step) {
  game7Steps.forEach((section) => {
    section.hidden = section.dataset.step !== step;
  });
  game7Footer.hidden = step !== 'board';
  if (step === 'board') renderGame7Board();
  game7Body.scrollTop = 0;
  const heading = $('.game-step:not([hidden]) h2', game7);
  if (heading) heading.focus({ preventScroll: true });
}

function updateGame7Intro() {
  const inProgress = battle.position > 0 && battle.position < 60;
  game7Resume.hidden = !inProgress;
  game7ResumeAt.textContent = inProgress ? `(casa ${battle.position})` : '';
  game7Victories.textContent = battle.victories > 0 ? `Vitórias até agora: ${battle.victories}` : '';
  game7Start.textContent = inProgress ? 'Começar de novo' : 'Começar a jornada';
}

function saveBattle() {
  battle.inProgress = battle.position > 0 && battle.position < 60;
  battle.updatedAt = new Date().toISOString();
  store.set('batalha', battle);
}

function openGame7() {
  if (!game7 || game7.open) return;
  game7ReturnFocus = document.activeElement;
  updateGame7Intro();
  game7.showModal();
  document.body.classList.add('game-open');
  setGame7Step('intro');
}

function closeGame7() {
  if (game7 && game7.open) game7.close();
}

game7.addEventListener('close', () => {
  document.body.classList.remove('game-open');
  if (location.hash === '#jogo-7') {
    history.replaceState(null, '', `${location.pathname}${location.search}#jogos`);
  }
  if (game7ReturnFocus && typeof game7ReturnFocus.focus === 'function') {
    game7ReturnFocus.focus({ preventScroll: true });
  }
});

game7.addEventListener('click', (event) => {
  if (event.target === game7) closeGame7();
});

game7Start.addEventListener('click', () => {
  const inProgress = battle.position > 0 && battle.position < 60;
  if (inProgress && !game7StartArmed) {
    game7StartArmed = true;
    game7Start.textContent = 'Apagar e começar de novo?';
    clearTimeout(game7StartTimer);
    game7StartTimer = setTimeout(() => {
      game7StartArmed = false;
      updateGame7Intro();
    }, 4000);
    return;
  }
  clearTimeout(game7StartTimer);
  game7StartArmed = false;
  battle.position = 0;
  battle.challenges = 0;
  saveBattle();
  renderGame7Board();
  setGame7Step('board');
  game7Live.textContent = 'Toque no dado para jogar.';
});

game7Resume.addEventListener('click', () => {
  setGame7Step('board');
  game7Live.textContent = `De volta à casa ${battle.position}. Toque no dado para jogar.`;
});

game7Reset.addEventListener('click', () => {
  if (!game7ResetArmed) {
    game7ResetArmed = true;
    game7Reset.textContent = 'Recomeçar?';
    clearTimeout(game7ResetTimer);
    game7ResetTimer = setTimeout(() => {
      game7ResetArmed = false;
      game7Reset.textContent = 'Recomeçar';
    }, 4000);
    return;
  }
  clearTimeout(game7ResetTimer);
  game7ResetArmed = false;
  game7Reset.textContent = 'Recomeçar';
  battle.position = 0;
  battle.challenges = 0;
  saveBattle();
  renderGame7Board();
  game7Live.textContent = 'Toque no dado para jogar.';
});

game7Die.addEventListener('click', () => {
  sfx('roll');
  rollGame7Die();
});

function rollGame7Die() {
  if (game7Rolling) return;
  game7Rolling = true;
  game7Die.disabled = true;
  game7Die.classList.add('rolling');
  let ticks = 0;
  const spinner = setInterval(() => {
    setGame7DieFace(1 + Math.floor(Math.random() * 6));
    ticks += 1;
    if (ticks >= 9) {
      clearInterval(spinner);
      const value = 1 + Math.floor(Math.random() * 6);
      setGame7DieFace(value);
      game7Die.classList.remove('rolling');
      game7Die.disabled = false;
      game7Rolling = false;
      advanceGame7(value);
    }
  }, 70);
}

function advanceGame7(value) {
  const to = Math.min(60, battle.position + value);
  game7Live.textContent = `Dado: ${value}. Avançando…`;
  const timer = setInterval(() => {
    battle.position += 1;
    saveBattle();
    renderGame7Board();
    sfx('step');
    const cell = game7Board.querySelector(`[data-square="${battle.position}"]`);
    if (cell) {
      cell.classList.remove('cell--hop');
      void cell.offsetWidth;
      cell.classList.add('cell--hop');
    }
    if (battle.position >= to) {
      clearInterval(timer);
      const landed = battle.position;
      if (landed >= 60) {
        finishGame7();
        return;
      }
      const kind = landed % 10 === 0 ? 'desafio' : value % 2 === 0 ? 'identificando' : 'derrotando';
      game7Live.textContent = `Dado: ${value}. Você caiu na casa ${landed}.`;
      showGame7Card(kind);
    }
  }, 150);
}

function pickGame7Card(kind) {
  const cards = GAME7_CARDS[kind];
  let index = Math.floor(Math.random() * cards.length);
  if (cards.length > 1) {
    while (index === lastGame7Card[kind]) {
      index = Math.floor(Math.random() * cards.length);
    }
  }
  lastGame7Card[kind] = index;
  return cards[index];
}

const GAME7_CARD_BACKS = {
  identificando: 'card-back-identificando.webp',
  derrotando: 'card-back-derrotando.webp',
  desafio: 'card-back-desafio.webp'
};

function showGame7Card(kind) {
  const card = pickGame7Card(kind);
  game7CurrentCardKind = kind;
  const meta = GAME7_CARD_KIND[kind];
  game7CardPanel.className = `card-panel card-panel--${kind}`;
  game7CardKicker.textContent = meta.label;
  game7CardIconUse.setAttribute('href', `#${card.icon}`);
  game7CardArt.src = `assets/ai/carta-${kind}.webp`;
  game7CardArt.hidden = false;
  game7CardIcon.hidden = true;
  game7CardTitle.textContent = card.title;
  game7CardBody.textContent = card.body;
  game7CardNote.value = '';
  game7CardField.hidden = kind !== 'identificando';
  game7CardDone.textContent = meta.done;

  game7CardBackImg.src = `assets/${GAME7_CARD_BACKS[kind]}`;
  game7CardBackImg.alt = `Carta ${meta.label}`;
  game7CardVeil.classList.remove('veil-out');
  game7CardVeil.hidden = false;
  game7CardPanel.hidden = true;
  game7CardPanel.classList.remove('card-reveal');

  setGame7Step('card');
  game7CardVeil.focus({ preventScroll: true });
}

game7CardVeil.addEventListener('click', () => {
  if (game7CardVeil.classList.contains('veil-out')) return;
  game7CardVeil.classList.add('veil-out');
  sfx('flip');
  setTimeout(() => {
    game7CardVeil.hidden = true;
    game7CardPanel.hidden = false;
    game7CardPanel.classList.add('card-reveal');
    game7CardTitle.focus({ preventScroll: true });
  }, 240);
});

game7CardDone.addEventListener('click', () => {
  sfx('choose');
  if (game7CurrentCardKind === 'desafio') {
    battle.challenges += 1;
    saveBattle();
  }
  if (game7CurrentCardKind === 'identificando' && game7CardNote.value.trim()) {
    game7Live.textContent = 'Registrado. Seguindo a jornada…';
  }
  setGame7Step('board');
});

function finishGame7() {
  battle.victories += 1;
  const completedChallenges = battle.challenges;
  battle.position = 60;
  battle.challenges = 0;
  battle.inProgress = false;
  battle.updatedAt = new Date().toISOString();
  store.set('batalha', battle);
  game7Stats.textContent = `Desafios cumpridos nesta jornada: ${completedChallenges}. Vitórias acumuladas: ${battle.victories}.`;
  game7Live.textContent = 'Você chegou ao fim da jornada!';
  setGame7Step('finish');
  sfx('win');
  spawnConfetti('game7ConfettiStage', GAME7_CONFETTI_COLORS);
}

const GAME7_CONFETTI_COLORS = ['#E8C05A', '#C4A3D4', '#7FB5B5', '#E9A0C0', '#A8B8E0', '#C99A32'];
const GAME6_CONFETTI_COLORS = ['#E8C05A', '#A6427A', '#E9A0C0', '#C99A32', '#F8E1A5'];

function spawnConfetti(stageId, colors) {
  const stage = document.getElementById(stageId);
  if (!stage) return;
  for (let i = 0; i < 44; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.width = `${6 + Math.random() * 8}px`;
    piece.style.height = `${9 + Math.random() * 9}px`;
    if (Math.random() < 0.35) piece.style.borderRadius = '50%';
    piece.style.animationDelay = `${Math.random() * 1.3}s`;
    stage.appendChild(piece);
    setTimeout(() => piece.remove(), 4600);
  }
}

game7PlayAgain.addEventListener('click', () => {
  battle.position = 0;
  battle.challenges = 0;
  battle.inProgress = false;
  saveBattle();
  renderGame7Board();
  setGame7Step('board');
  game7Live.textContent = 'Toque no dado para jogar.';
});

/* ===== FIM DAS SEÇÕES DE JOGO — não remover este bloco ===== */

/* --- Abertura inicial (depois das seções de jogo) --- */
updateGame1SavedButton();
updateGame2SavedButton();
updateGame3SavedButton();
updateGame4SavedButton();
updateGame5SavedButton();
updateGame8SavedButton();
if (location.hash === '#jogo-1') openGame1();
if (location.hash === '#jogo-2') openGame2();
if (location.hash === '#jogo-3') openGame3();
if (location.hash === '#jogo-4') openGame4();
if (location.hash === '#jogo-5') openGame5();
if (location.hash === '#jogo-6') openGame6();
if (location.hash === '#jogo-7') openGame7();
if (location.hash === '#jogo-8') openGame8();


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

/* Privacidade + newsletter do rodapé */
const dialogPrivacidade = document.getElementById('dialogPrivacidade');
const btnPrivacidadeLivro = document.getElementById('btnPrivacidadeLivro');
if (dialogPrivacidade && btnPrivacidadeLivro) {
  btnPrivacidadeLivro.addEventListener('click', () => dialogPrivacidade.showModal());
}
const formNewsletterLivro = document.getElementById('formNewsletterLivro');
if (formNewsletterLivro) {
  formNewsletterLivro.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const campo = formNewsletterLivro.querySelector('[name="email"]');
    const msg = document.getElementById('msgNewsletterLivro');
    if (!campo.checkValidity()) {
      msg.hidden = false;
      msg.textContent = 'Digite um e-mail válido para assinar.';
      return;
    }
    try { localStorage.setItem('mds_newsletter_email', campo.value.trim()); } catch { /* armazenamento indisponível */ }
    formNewsletterLivro.reset();
    msg.hidden = false;
    msg.textContent = 'Inscrição registrada! (demonstração local — na publicação, o aviso chega por e-mail)';
  });
}
