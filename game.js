(() => {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const ui = {
    screen: document.getElementById('screen'),
    eyebrow: document.getElementById('screen-eyebrow'),
    title: document.getElementById('screen-title'),
    copy: document.getElementById('screen-copy'),
    actions: document.getElementById('screen-actions'),
    foot: document.getElementById('screen-foot'),
    toast: document.getElementById('toast'),
    prompt: document.getElementById('interaction-prompt'),
    objective: document.getElementById('objective-text'),
    levelName: document.getElementById('level-name'),
    levelIndex: document.getElementById('level-index'),
    progress: document.getElementById('level-progress'),
    artifacts: document.getElementById('artifact-count'),
    timer: document.getElementById('timer'),
    resourceLabel: document.getElementById('resource-label'),
    resource: document.getElementById('resource-count'),
    score: document.getElementById('score'),
    fragmentCount: document.getElementById('fragment-count'),
    fragments: document.getElementById('fragment-list'),
    inventory: document.getElementById('inventory-items'),
    tip: document.getElementById('journal-tip'),
    pause: document.getElementById('pause-button'),
    restart: document.getElementById('restart-button'),
    sound: document.getElementById('sound-toggle')
  };

  // --- Level Data ---
  const LEVELS = [
    {
      name: 'THE SUNKEN COURTYARD',
      time: 240,
      resources: 0,
      start: { x: 82, y: 511 },
      objective: 'Find the map scraps, then follow their directions.',
      tip: 'Stay close to the sparkling ground and press E to uncover a relic.',
      walls: [
        [0, 0, 960, 27], [0, 573, 960, 27], [0, 0, 27, 600], [933, 0, 27, 600],
        [204, 64, 32, 194], [204, 64, 226, 30], [430, 64, 30, 115],
        [333, 265, 30, 185], [333, 420, 233, 30], [536, 346, 30, 104],
        [590, 86, 34, 195], [590, 86, 230, 31], [790, 117, 30, 72],
        [740, 354, 150, 30], [740, 354, 30, 131]
      ],
      decor: [
        { type: 'pillar', x: 121, y: 122 }, { type: 'pillar', x: 505, y: 133 },
        { type: 'pillar', x: 874, y: 279 }, { type: 'pillar', x: 118, y: 348 },
        { type: 'pool', x: 460, y: 328, w: 105, h: 69 },
        { type: 'pool', x: 670, y: 190, w: 115, h: 93 },
        { type: 'moss', x: 270, y: 500, w: 88, h: 28 }, { type: 'moss', x: 660, y: 510, w: 145, h: 18 }
      ],
      fragments: [
        { x: 148, y: 235, title: 'COURTYARD SKETCH', clue: 'A crescent rests west of the broken arch. Search the quiet western nook.' },
        { x: 473, y: 514, title: 'PILGRIM’S NOTE', clue: 'Where three old pillars watch the pool, the earth keeps a secret.' }
      ],
      artifacts: [
        { x: 88, y: 231, name: 'Moonstone Scarab', clue: 0 },
        { x: 487, y: 282, name: 'Pilgrim’s Sun Seal', clue: 1 },
        { x: 841, y: 507, name: 'Verdant Temple Idol', clue: 1 }
      ],
      switches: []
    },
    {
      name: 'THE VEILED SANCTUM',
      time: 210,
      resources: 3,
      start: { x: 78, y: 522 },
      objective: 'Read the fragments. Wake the sun switch, then the moon.',
      tip: 'Three flares only. F reveals nearby secrets; switch order is hidden in the map.',
      walls: [
        [0, 0, 960, 27], [0, 573, 960, 27], [0, 0, 27, 600], [933, 0, 27, 600],
        [166, 60, 30, 175], [166, 60, 240, 30], [376, 60, 30, 88],
        [275, 300, 30, 180], [275, 450, 155, 30],
        [472, 132, 30, 186], [472, 132, 185, 30], [627, 162, 30, 156],
        [670, 357, 260, 30], [670, 357, 30, 127],
        [813, 85, 30, 121], [813, 85, 92, 30],
        [775, 251, 109, 26]
      ],
      decor: [
        { type: 'pillar', x: 109, y: 129 }, { type: 'pillar', x: 432, y: 204 },
        { type: 'pillar', x: 698, y: 137 }, { type: 'pillar', x: 874, y: 302 },
        { type: 'pool', x: 359, y: 344, w: 80, h: 82 },
        { type: 'pool', x: 694, y: 436, w: 105, h: 71 },
        { type: 'rubble', x: 516, y: 440, w: 91, h: 35 },
        { type: 'rubble', x: 84, y: 344, w: 65, h: 26 },
        { type: 'rubble', x: 853, y: 522, w: 54, h: 22 }
      ],
      fragments: [
        { x: 220, y: 252, title: 'THE SUN & THE MOON', clue: 'The sun must wake before its pale sister. Find amber first, indigo second.' },
        { x: 545, y: 532, title: 'A HUNTER’S RIDDLE', clue: 'Beyond the sealed passage, four treasures sleep: north, east, south, and west.' },
        { x: 754, y: 202, title: 'THE HIDDEN DOOR', clue: 'Two lights in the proper order loosen the gate beside the eastern wall.' }
      ],
      artifacts: [
        { x: 108, y: 480, name: 'Amber Sun Reliquary', clue: 0 },
        { x: 496, y: 87, name: 'Ivory Moon Crown', clue: 0 },
        { x: 848, y: 284, name: 'Jade Serpent Vessel', clue: 1 },
        { x: 852, y: 511, name: 'Obsidian Star Dial', clue: 2 }
      ],
      switches: [
        { x: 374, y: 222, name: 'Amber sun switch', color: '#e6ae4b', key: 'sun' },
        { x: 708, y: 220, name: 'Indigo moon switch', color: '#8b94df', key: 'moon' }
      ]
    }
  ];

  // --- Game State ---
  const state = {
    mode: 'title', levelIndex: 0, level: null, player: { x: 80, y: 510, r: 12 },
    keys: new Set(), score: 0, elapsed: 0, remaining: 0, resources: 0,
    foundArtifacts: new Set(), foundFragments: new Set(), activeSwitches: new Set(),
    inventory: [], unlocked: false, facing: 1, near: null, toastTimer: 0,
    pulse: 0, walk: 0, soundOn: false, audio: null, musicTimer: null,
    lastFragmentsKey: null, lastInventoryKey: null
  };

  // --- Screen Management ---
  function showScreen(kind, title, copy, buttons, eyebrow) {
    ui.eyebrow.textContent = eyebrow || 'A TWO-CHAPTER ADVENTURE';
    ui.title.innerHTML = title;
    ui.copy.textContent = copy;
    ui.actions.replaceChildren();
    buttons.forEach((buttonData, index) => {
      const button = document.createElement('button');
      button.className = `action-button${index ? ' secondary' : ''}`;
      button.type = 'button';
      button.textContent = buttonData.label;
      button.addEventListener('click', buttonData.action);
      ui.actions.appendChild(button);
    });
    ui.screen.classList.remove('is-hidden');
    ui.screen.dataset.kind = kind;
  }

  function hideScreen() {
    ui.screen.classList.add('is-hidden');
    ui.screen.dataset.kind = '';
  }

  function titleScreen() {
    state.mode = 'title';
    state.level = null;
    state.near = null;
    state.toastTimer = 0;
    ui.toast.classList.remove('visible');
    ui.prompt.classList.remove('visible');
    ui.pause.disabled = true;
    ui.restart.disabled = true;
    showScreen('title', 'ARTIFACT<br><span>HUNTING</span>', 'Beneath a forgotten temple, old maps whisper where its treasures sleep.', [
      { label: 'START EXPEDITION', action: levelSelect },
      { label: 'HOW TO PLAY', action: instructions }
    ], 'A TWO-CHAPTER ADVENTURE');
    ui.foot.innerHTML = 'WASD / ARROWS TO MOVE <span>·</span> E TO INTERACT';
    draw();
  }

  function instructions() {
    state.mode = 'instructions';
    showScreen('instructions', 'READ THE<br><span>RUINS</span>', 'Explore with WASD or the arrow keys. Walk up to a map scrap, relic, or switch and press E. Map clues appear in your journal; watch for a golden glimmer near buried treasure. In the Sanctum, use F to spend one of your three flares and reveal nearby secrets.', [
      { label: 'CHOOSE A LEVEL', action: levelSelect },
      { label: 'BACK', action: titleScreen }
    ], 'FIELD GUIDE / CONTROLS');
    ui.foot.innerHTML = 'MOVE <span>·</span> E INTERACT <span>·</span> F FLARE <span>·</span> ESC PAUSE';
  }

  function levelSelect() {
    state.mode = 'select';
    state.toastTimer = 0;
    ui.toast.classList.remove('visible');
    ui.prompt.classList.remove('visible');
    showScreen('select', 'CHOOSE YOUR<br><span>EXPEDITION</span>', 'Two chapters. Two very different tests of your instincts.', [
      { label: 'I  ·  SUNKEN COURTYARD', action: () => startLevel(0) },
      { label: 'II  ·  VEILED SANCTUM', action: () => startLevel(1) },
      { label: 'BACK', action: titleScreen }
    ], 'SELECT A CHAPTER');
    ui.foot.innerHTML = 'CHAPTER I <span>·</span> BEGINNER <span>·</span> CHAPTER II <span>·</span> ADVANCED';
  }

  function startLevel(index, resetScore = false) {
    if (resetScore) state.score = 0;
    state.levelIndex = index;
    state.level = LEVELS[index];
    state.mode = 'playing';
    state.elapsed = 0;
    state.remaining = state.level.time;
    state.resources = state.level.resources;
    state.foundArtifacts = new Set();
    state.foundFragments = new Set();
    state.activeSwitches = new Set();
    state.inventory = [];
    state.unlocked = false;
    state.pulse = 0;
    state.facing = 1;
    state.walk = 0;
    state.lastFragmentsKey = null;
    state.lastInventoryKey = null;
    state.player = { ...state.level.start, r: 12 };
    state.keys.clear();
    ui.pause.disabled = false;
    ui.restart.disabled = false;
    ui.objective.textContent = state.level.objective;
    canvas.setAttribute('aria-label', `${state.level.name}. Move with WASD or arrow keys. Press E to interact.`);
    ui.tip.textContent = state.level.tip;
    ui.prompt.classList.remove('visible');
    updateJournal();
    hideScreen();
    lastTime = performance.now();
    toast(index === 0 ? 'The courtyard awaits. Search for map fragments.' : 'The sanctum is sealed. Read your map before touching the switches.');
    playTone(340, .12, 'sine', .035);
  }

  function pauseGame() {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    state.keys.clear();
    ui.prompt.classList.remove('visible');
    showScreen('paused', 'TAKE A<br><span>BREATHER</span>', 'Your expedition is paused. The temple will wait.', [
      { label: 'CONTINUE', action: () => { state.mode = 'playing'; hideScreen(); lastTime = performance.now(); } },
      { label: 'RESTART LEVEL', action: () => startLevel(state.levelIndex) },
      { label: 'LEVEL SELECT', action: levelSelect }
    ], 'JOURNAL PAUSED');
    ui.foot.innerHTML = 'YOUR PROGRESS IS SAVED <span>·</span> TAKE YOUR TIME';
  }

  function completeLevel() {
    state.mode = 'victory';
    const bonus = Math.max(0, Math.floor(state.remaining)) * 4 + state.resources * 80;
    state.score += bonus;
    updateJournal();
    const last = state.levelIndex === LEVELS.length - 1;
    const copy = last
      ? `Every relic recovered. The temple’s story is yours now. Expedition score: ${state.score.toLocaleString()}.`
      : `The courtyard’s secrets are yours. You earned ${bonus.toLocaleString()} bonus points. The Sanctum is waiting.`;
    showScreen('victory', last ? 'THE HUNT<br><span>IS OVER</span>' : 'RELICS<br><span>RECOVERED</span>', copy, last ? [
      { label: 'PLAY AGAIN', action: () => startLevel(0, true) },
      { label: 'LEVEL SELECT', action: levelSelect }
    ] : [
      { label: 'NEXT LEVEL', action: () => startLevel(1) },
      { label: 'LEVEL SELECT', action: levelSelect }
    ], last ? 'EXPEDITION COMPLETE' : 'CHAPTER I COMPLETE');
    ui.foot.innerHTML = `${state.level.name} <span>·</span> COMPLETE`;
    ui.pause.disabled = true;
    ui.restart.disabled = true;
    playTone(660, .16, 'sine', .05);
    setTimeout(() => playTone(880, .28, 'sine', .04), 130);
  }

  function gameOver(reason) {
    if (state.mode !== 'playing') return;
    state.mode = 'gameover';
    state.keys.clear();
    showScreen('gameover', 'THE RUINS<br><span>CLAIM YOU</span>', reason, [
      { label: 'TRY AGAIN', action: () => startLevel(state.levelIndex) },
      { label: 'LEVEL SELECT', action: levelSelect }
    ], 'EXPEDITION ENDED');
    ui.foot.innerHTML = 'YOUR RELICS AND SCORE ARE KEPT <span>·</span> TRY A NEW APPROACH';
    ui.pause.disabled = true;
    ui.restart.disabled = true;
    playTone(150, .35, 'triangle', .05);
  }

  function toast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add('visible');
    state.toastTimer = 2.8;
  }

  // --- Journal & HUD ---
  function updateJournal() {
    const level = state.level;
    if (!level) return;
    ui.levelName.textContent = level.name;
    ui.levelIndex.textContent = `${String(state.levelIndex + 1).padStart(2, '0')} / ${String(LEVELS.length).padStart(2, '0')}`;
    const progress = (state.foundArtifacts.size / level.artifacts.length) * 100;
    ui.progress.style.width = `${progress}%`;
    if (ui.progress.parentElement) ui.progress.parentElement.setAttribute('aria-valuenow', String(Math.round(progress)));
    ui.artifacts.innerHTML = `${state.foundArtifacts.size} <i>/ ${level.artifacts.length}</i>`;
    ui.timer.textContent = formatTime(Math.ceil(state.remaining));
    ui.resourceLabel.textContent = state.levelIndex === 0 ? 'MAP FRAGMENTS' : 'LANTERN FLARES';
    ui.resource.textContent = state.levelIndex === 0 ? `${state.foundFragments.size} / ${level.fragments.length}` : `${state.resources} LEFT`;
    ui.score.textContent = String(state.score).padStart(4, '0');
    ui.fragmentCount.textContent = `${state.foundFragments.size} / ${level.fragments.length}`;
    const fragmentsKey = Array.from(state.foundFragments).sort((a, b) => a - b).join(',');
    if (fragmentsKey !== state.lastFragmentsKey) {
      state.lastFragmentsKey = fragmentsKey;
      if (!state.foundFragments.size) {
        ui.fragments.innerHTML = '<p class="empty-note">Your map is waiting to be pieced together.</p>';
      } else {
        ui.fragments.innerHTML = '';
        state.foundFragments.forEach(index => {
          const fragment = level.fragments[index];
          const card = document.createElement('article');
          card.className = 'fragment-card';
          const heading = document.createElement('strong');
          heading.textContent = `✧ ${fragment.title}`;
          const clue = document.createElement('p');
          clue.textContent = fragment.clue;
          card.append(heading, clue);
          ui.fragments.appendChild(card);
        });
      }
    }
    const items = state.inventory.slice();
    if (state.levelIndex === 1) {
      items.push(`${state.resources} ${state.resources === 1 ? 'flare' : 'flares'}`);
      if (state.activeSwitches.has('sun')) items.push('Sun switch');
      if (state.activeSwitches.has('moon')) items.push('Moon switch');
      if (state.unlocked) items.push('Secret gate open');
    }
    const inventoryKey = items.join('|');
    if (inventoryKey !== state.lastInventoryKey) {
      state.lastInventoryKey = inventoryKey;
      ui.inventory.innerHTML = '';
      if (!items.length) ui.inventory.innerHTML = '<span class="inventory-empty">Nothing packed yet</span>';
      items.forEach(item => {
        const chip = document.createElement('span');
        chip.className = 'inventory-chip';
        chip.textContent = item;
        ui.inventory.appendChild(chip);
      });
    }
  }

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, seconds);
    return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, '0')}`;
  }

  // --- Movement & Interaction ---
  function collides(x, y, radius) {
    const level = state.level;
    for (const [rx, ry, rw, rh] of level.walls) {
      if (state.unlocked && state.levelIndex === 1 && rx === 775 && ry === 251) continue;
      const closestX = Math.max(rx, Math.min(x, rx + rw));
      const closestY = Math.max(ry, Math.min(y, ry + rh));
      const dx = x - closestX, dy = y - closestY;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
    for (const [rx, ry, rw, rh] of obstacleRects()) {
      const closestX = Math.max(rx, Math.min(x, rx + rw));
      const closestY = Math.max(ry, Math.min(y, ry + rh));
      const dx = x - closestX, dy = y - closestY;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
    return false;
  }

  function obstacleRects() {
    if (state.levelIndex !== 1 || state.unlocked) return [];
    return [[775, 251, 109, 26]];
  }

  function tryMove(dx, dy) {
    const speed = 180;
    const nx = Math.max(state.player.r, Math.min(960 - state.player.r, state.player.x + dx * speed * deltaTime));
    const ny = Math.max(state.player.r, Math.min(600 - state.player.r, state.player.y + dy * speed * deltaTime));
    if (!collides(nx, state.player.y, state.player.r)) state.player.x = nx;
    if (!collides(state.player.x, ny, state.player.r)) state.player.y = ny;
    if (dx) state.facing = Math.sign(dx);
    if (dx || dy) state.walk += deltaTime * 10;
  }

  function nearestInteraction() {
    let best = null, bestDistance = 54;
    const player = state.player;
    const inspect = (item, type, index) => {
      const distance = Math.hypot(player.x - item.x, player.y - item.y);
      if (distance < bestDistance) { bestDistance = distance; best = { item, type, index }; }
    };
    state.level.fragments.forEach((fragment, i) => { if (!state.foundFragments.has(i)) inspect(fragment, 'fragment', i); });
    state.level.artifacts.forEach((artifact, i) => { if (!state.foundArtifacts.has(i)) inspect(artifact, 'artifact', i); });
    state.level.switches.forEach((switchItem, i) => { if (!state.activeSwitches.has(switchItem.key)) inspect(switchItem, 'switch', i); });
    return best;
  }

  function interact() {
    const target = state.near || nearestInteraction();
    if (!target) { toast('Nothing nearby to interact with.'); return; }
    const { item, type, index } = target;
    if (type === 'fragment') {
      state.foundFragments.add(index);
      state.inventory.push(`Map · ${index + 1}`);
      updateJournal();
      toast(`Map fragment found: ${item.title}. Read the journal clue.`);
      playTone(540, .12, 'sine', .045);
      return;
    }
    if (type === 'artifact') {
      const requiredClue = item.clue;
      if (!state.foundFragments.has(requiredClue)) {
        toast('The marks are unreadable. Find the matching map fragment first.');
        return;
      }
      if (state.levelIndex === 1 && !state.unlocked && index >= 2) {
        toast('A sealed passage blocks the relic. Solve the switch puzzle.');
        return;
      }
      state.foundArtifacts.add(index);
      state.score += state.levelIndex === 0 ? 250 : 400;
      state.inventory.push(item.name);
      updateJournal();
      toast(`${item.name} recovered! +${state.levelIndex === 0 ? 250 : 400} points.`);
      playTone(720, .13, 'triangle', .055);
      setTimeout(() => playTone(980, .19, 'sine', .04), 100);
      if (state.foundArtifacts.size === state.level.artifacts.length) completeLevel();
      return;
    }
    if (type === 'switch') activateSwitch(item);
  }

  function activateSwitch(item) {
    if (!state.foundFragments.has(0)) {
      toast('The symbols are unfamiliar. Find the Sun & Moon map fragment.');
      return;
    }
    const expected = state.activeSwitches.size === 0 ? 'sun' : 'moon';
    if (item.key !== expected) {
      state.activeSwitches.clear();
      state.inventory = state.inventory.filter(entry => entry !== 'Sun switch' && entry !== 'Moon switch');
      updateJournal();
      toast('Wrong order! The switches reset. Wake the amber sun before the indigo moon.');
      playTone(210, .2, 'square', .035);
      return;
    }
    state.activeSwitches.add(item.key);
    state.inventory.push(item.key === 'sun' ? 'Sun switch' : 'Moon switch');
    playTone(item.key === 'sun' ? 450 : 590, .2, 'sine', .045);
    if (state.activeSwitches.size === 2) {
      state.unlocked = true;
      state.inventory.push('Secret gate open');
      toast('Both lights align! The eastern secret passage is open.');
    } else {
      toast('The amber sun awakens. Now find the indigo moon switch.');
    }
    updateJournal();
  }

  function revealPulse() {
    if (state.mode !== 'playing' || state.levelIndex !== 1) return;
    if (state.resources <= 0) { toast('No flares left. Save your light for another expedition.'); return; }
    state.resources -= 1;
    state.pulse = 2.4;
    state.score += 25;
    updateJournal();
    toast('Flare lit! Nearby fragments, switches, and buried relics shimmer.');
    playTone(310, .14, 'triangle', .05);
  }

  // --- Canvas Rendering ---
  function drawFloor() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);
    gradient.addColorStop(0, '#394236');
    gradient.addColorStop(1, '#28342d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 600);
    ctx.save();
    ctx.strokeStyle = 'rgba(190, 173, 130, .095)';
    ctx.lineWidth = 1;
    for (let x = 28; x < 960; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 572); ctx.stroke();
    }
    for (let y = 28; y < 600; y += 48) {
      ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(932, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(18, 26, 21, .22)';
    for (let y = 28; y < 572; y += 96) {
      ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(932, y); ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 34; i++) {
      const x = (i * 193 + 61) % 900 + 30;
      const y = (i * 137 + 43) % 530 + 34;
      ctx.fillStyle = i % 3 ? 'rgba(218, 198, 147, .11)' : 'rgba(12, 21, 16, .24)';
      ctx.fillRect(x, y, 2 + i % 3, 2);
    }
  }

  function drawDecor() {
    for (const item of state.level.decor) {
      if (item.type === 'pillar') drawPillar(item.x, item.y);
      else if (item.type === 'pool') drawPool(item);
      else if (item.type === 'moss') {
        ctx.fillStyle = 'rgba(82, 117, 66, .32)';
        ctx.beginPath(); ctx.ellipse(item.x + item.w / 2, item.y + item.h / 2, item.w / 2, item.h / 2, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#4c4a3c';
        ctx.fillRect(item.x, item.y, item.w, item.h);
        ctx.fillStyle = '#69624b';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath(); ctx.moveTo(item.x + i * 19, item.y + item.h); ctx.lineTo(item.x + i * 19 + 10, item.y + 3 + i % 2 * 7); ctx.lineTo(item.x + i * 19 + 18, item.y + item.h); ctx.fill();
        }
      }
    }
  }

  function drawPillar(x, y) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, .4)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#1e2923';
    ctx.fillRect(x - 15, y - 10, 34, 40);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#887953';
    ctx.fillRect(x - 14, y - 11, 28, 29);
    ctx.fillStyle = '#b09a6b';
    ctx.fillRect(x - 17, y - 13, 34, 6);
    ctx.fillRect(x - 17, y + 13, 34, 6);
    ctx.fillStyle = '#6f775d';
    ctx.fillRect(x - 6, y - 10, 4, 25);
    ctx.fillStyle = 'rgba(28, 39, 29, .45)';
    ctx.fillRect(x + 5, y - 9, 5, 23);
    ctx.restore();
  }

  function drawPool(item) {
    ctx.save();
    ctx.fillStyle = '#202923';
    ctx.fillRect(item.x - 4, item.y - 4, item.w + 8, item.h + 8);
    ctx.fillStyle = '#77765a';
    ctx.fillRect(item.x - 2, item.y - 2, item.w + 4, item.h + 4);
    const pool = ctx.createLinearGradient(item.x, item.y, item.x + item.w, item.y + item.h);
    pool.addColorStop(0, '#43584b');
    pool.addColorStop(1, '#273c36');
    ctx.fillStyle = pool;
    ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.strokeStyle = 'rgba(188, 193, 145, .26)';
    ctx.beginPath();
    ctx.moveTo(item.x + 12, item.y + item.h * .38);
    ctx.quadraticCurveTo(item.x + item.w * .4, item.y + item.h * .25, item.x + item.w - 14, item.y + item.h * .44);
    ctx.stroke();
    ctx.restore();
  }

  function drawWalls() {
    for (const [x, y, w, h] of state.level.walls) {
      if (state.unlocked && state.levelIndex === 1 && x === 775 && y === 251) continue;
      ctx.fillStyle = '#222b24';
      ctx.fillRect(x - 3, y + 5, w + 6, h);
      ctx.fillStyle = '#777357';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9b8b62';
      if (w > h) ctx.fillRect(x, y, w, 5);
      else ctx.fillRect(x, y, 5, h);
      ctx.strokeStyle = 'rgba(36, 44, 34, .6)';
      ctx.lineWidth = 2;
      if (w > 50) {
        for (let bx = x + 24; bx < x + w; bx += 39) {
          ctx.beginPath(); ctx.moveTo(bx, y + 5); ctx.lineTo(bx, y + h); ctx.stroke();
        }
        if (h > 18) { ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); }
      } else if (h > 50) {
        for (let by = y + 25; by < y + h; by += 35) {
          ctx.beginPath(); ctx.moveTo(x + 5, by); ctx.lineTo(x + w, by); ctx.stroke();
        }
      }
    }
    if (state.levelIndex === 1) {
      ctx.save();
      const gateOpen = state.unlocked;
      ctx.fillStyle = gateOpen ? 'rgba(61, 110, 75, .3)' : '#242b25';
      ctx.fillRect(775, 251, 109, 26);
      ctx.strokeStyle = gateOpen ? '#87aa75' : '#bd9653';
      ctx.lineWidth = 2;
      ctx.strokeRect(775, 251, 109, 26);
      if (!gateOpen) {
        for (let x = 785; x < 882; x += 20) {
          ctx.fillStyle = '#b69b68';
          ctx.fillRect(x, 252, 5, 24);
        }
      } else {
        ctx.fillStyle = '#9ac086';
        ctx.font = '12px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✧', 775 + 109 / 2, 251 + 26 / 2);
      }
      ctx.restore();
    }
  }

  function drawMapFragments() {
    state.level.fragments.forEach((fragment, i) => {
      if (state.foundFragments.has(i)) return;
      const bob = Math.sin(state.elapsed * 2 + i) * 2;
      ctx.save();
      ctx.translate(fragment.x, fragment.y + bob);
      ctx.shadowColor = '#e0bd72';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#d7c291';
      ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(6, -9); ctx.lineTo(9, 7); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#7b6642';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, -4); ctx.moveTo(-4, 0); ctx.lineTo(3, 0); ctx.moveTo(-3, 4); ctx.lineTo(2, 4); ctx.stroke();
      ctx.restore();
    });
  }

  function drawSwitches() {
    if (state.levelIndex !== 1) return;
    state.level.switches.forEach(item => {
      const active = state.activeSwitches.has(item.key);
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.fillStyle = '#272c24';
      ctx.beginPath(); ctx.ellipse(0, 9, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = item.color;
      ctx.shadowBlur = active ? 17 : 5 + Math.sin(state.elapsed * 3) * 2;
      ctx.fillStyle = active ? item.color : '#777459';
      ctx.beginPath(); ctx.arc(0, -2, 9, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e5d6a5';
      ctx.font = '10px serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.key === 'sun' ? '☼' : '☾', 0, 2);
      ctx.restore();
    });
  }

  function drawArtifacts() {
    state.level.artifacts.forEach((artifact, i) => {
      if (state.foundArtifacts.has(i)) return;
      const distance = Math.hypot(state.player.x - artifact.x, state.player.y - artifact.y);
      const pulseActive = state.pulse > 0;
      const detectable = distance < (state.levelIndex === 0 ? 115 : 95) || pulseActive;
      if (!detectable) return;
      const alpha = pulseActive ? .6 + Math.sin(state.elapsed * 8) * .3 : Math.max(.2, 1 - distance / 140);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = '#f2d077';
      ctx.shadowBlur = 9 + Math.sin(state.elapsed * 5 + i) * 4;
      ctx.translate(artifact.x, artifact.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#e2bd65';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.fillStyle = '#fff0bd';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
      if (distance < 45 && state.near && state.near.type === 'artifact' && state.near.index === i) {
        ctx.fillStyle = '#eed8a0';
        ctx.font = '10px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✧', artifact.x, artifact.y - 17);
      }
    });
  }

  function drawPlayer() {
    const p = state.player;
    const moving = state.keys.has('ArrowUp') || state.keys.has('w') || state.keys.has('ArrowDown') || state.keys.has('s') || state.keys.has('ArrowLeft') || state.keys.has('a') || state.keys.has('ArrowRight') || state.keys.has('d');
    const bob = moving ? Math.sin(state.walk * 1.8) * 1.7 : Math.sin(state.elapsed * 2) * .7;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = 'rgba(9, 15, 11, .38)';
    ctx.beginPath(); ctx.ellipse(0, 9, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#423c30';
    ctx.beginPath(); ctx.ellipse(0, 3, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a15e3d';
    ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(-5, 5); ctx.lineTo(0, 8); ctx.lineTo(7, 4); ctx.lineTo(6, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d5b68b';
    ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#382e24';
    ctx.fillRect(-6, -12, 12, 3);
    ctx.fillRect(-3, -15, 8, 4);
    ctx.fillStyle = '#312d24';
    ctx.fillRect(state.facing > 0 ? 2 : -4, -8, 2, 2);
    ctx.fillStyle = '#d0a85f';
    ctx.fillRect(state.facing > 0 ? -6 : 5, 1, 3, 4);
    ctx.restore();
  }

  function drawLighting() {
    const darkness = state.levelIndex === 1 ? .35 : .13;
    const gradient = ctx.createRadialGradient(state.player.x, state.player.y, 52, state.player.x, state.player.y, 310);
    gradient.addColorStop(0, 'rgba(9, 14, 12, 0)');
    gradient.addColorStop(.55, `rgba(9, 14, 12, ${darkness * .35})`);
    gradient.addColorStop(1, `rgba(9, 14, 12, ${darkness})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 600);
    if (state.pulse > 0) {
      const pulseGradient = ctx.createRadialGradient(state.player.x, state.player.y, 20, state.player.x, state.player.y, 300);
      pulseGradient.addColorStop(0, 'rgba(241, 202, 117, .28)');
      pulseGradient.addColorStop(1, 'rgba(226, 180, 90, 0)');
      ctx.fillStyle = pulseGradient;
      ctx.fillRect(0, 0, 960, 600);
      const ringProgress = 1 - state.pulse / 2.4;
      ctx.save();
      ctx.strokeStyle = `rgba(241, 202, 117, ${(1 - ringProgress) * .55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.player.x, state.player.y, 24 + ringProgress * 260, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw() {
    if (!state.level) {
      ctx.fillStyle = '#27342c';
      ctx.fillRect(0, 0, 960, 600);
      ctx.fillStyle = '#354338';
      ctx.fillRect(27, 27, 906, 546);
      for (let i = 0; i < 9; i++) drawPillar(87 + i * 100, i % 2 ? 132 : 468);
      ctx.fillStyle = '#8b7b57';
      ctx.fillRect(0, 0, 960, 28); ctx.fillRect(0, 572, 960, 28); ctx.fillRect(0, 0, 28, 600); ctx.fillRect(932, 0, 28, 600);
      return;
    }
    drawFloor();
    drawDecor();
    drawWalls();
    drawMapFragments();
    drawSwitches();
    drawArtifacts();
    drawPlayer();
    drawLighting();
    state.near = nearestInteraction();
    if (state.near && state.mode === 'playing') {
      const labels = { fragment: 'Read map fragment', artifact: 'Recover hidden artifact', switch: `Activate ${state.near.item.name}` };
      ui.prompt.innerHTML = `<kbd>E</kbd> ${labels[state.near.type]}`;
      ui.prompt.classList.add('visible');
    } else ui.prompt.classList.remove('visible');
  }

  // --- Main Loop ---
  let lastTime = 0, deltaTime = 0;
  function loop(now) {
    deltaTime = Math.min((now - lastTime) / 1000 || 0, .04);
    lastTime = now;
    if (state.mode === 'playing') {
      state.elapsed += deltaTime;
      state.remaining -= deltaTime;
      state.pulse = Math.max(0, state.pulse - deltaTime);
      const x = (state.keys.has('ArrowRight') || state.keys.has('d') ? 1 : 0) - (state.keys.has('ArrowLeft') || state.keys.has('a') ? 1 : 0);
      const y = (state.keys.has('ArrowDown') || state.keys.has('s') ? 1 : 0) - (state.keys.has('ArrowUp') || state.keys.has('w') ? 1 : 0);
      const magnitude = Math.hypot(x, y) || 1;
      if (x || y) tryMove(x / magnitude, y / magnitude);
      if (state.remaining <= 0) {
        state.remaining = 0;
        updateJournal();
        gameOver('The temple timer ran out. Your discoveries are recorded, but the hunt is unfinished.');
      } else updateJournal();
    }
    if (state.toastTimer > 0 && state.mode !== 'paused') {
      state.toastTimer -= deltaTime;
      if (state.toastTimer <= 0) ui.toast.classList.remove('visible');
    }
    draw();
    requestAnimationFrame(loop);
  }

  // --- Audio & Input ---
  function playTone(frequency, duration, type, volume) {
    if (!state.soundOn) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      state.audio = state.audio || new AudioContext();
      if (state.audio.state === 'suspended') state.audio.resume();
      const oscillator = state.audio.createOscillator();
      const gain = state.audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, state.audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, state.audio.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(state.audio.destination);
      oscillator.start();
      oscillator.stop(state.audio.currentTime + duration);
    } catch (error) {
      console.warn('Sound could not be played:', error);
    }
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    ui.sound.setAttribute('aria-pressed', String(state.soundOn));
    ui.sound.querySelector('span').textContent = state.soundOn ? 'Sound on' : 'Sound off';
    if (state.soundOn) {
      playTone(440, .12, 'sine', .035);
      if (state.audio && state.audio.state === 'suspended') state.audio.resume();
    }
  }

  function setKey(event, pressed) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const controls = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'e', 'f', 'Escape', ' '];
    if (!controls.includes(key)) return;
    const inMenu = state.mode === 'title' || state.mode === 'select' || state.mode === 'instructions' || state.mode === 'victory' || state.mode === 'gameover';
    if (inMenu && key !== 'Escape') return;
    event.preventDefault();
    if (pressed) {
      if (state.keys.has(key)) return;
      state.keys.add(key);
      if (key === 'e' && state.mode === 'playing') interact();
      else if (key === 'f') revealPulse();
      else if (key === 'Escape') {
        if (state.mode === 'playing') pauseGame();
        else if (state.mode === 'paused') { state.mode = 'playing'; hideScreen(); lastTime = performance.now(); }
        else if (state.mode === 'instructions' || state.mode === 'select') titleScreen();
      } else if (key === ' ') {
        if (state.mode === 'playing') pauseGame();
        else if (state.mode === 'paused') { state.mode = 'playing'; hideScreen(); lastTime = performance.now(); }
      }
    } else state.keys.delete(key);
  }

  window.addEventListener('keydown', event => setKey(event, true));
  window.addEventListener('keyup', event => setKey(event, false));
  window.addEventListener('blur', () => state.keys.clear());
  ui.pause.addEventListener('click', pauseGame);
  ui.restart.addEventListener('click', () => { if (state.level) startLevel(state.levelIndex); });
  ui.sound.addEventListener('click', toggleSound);

  titleScreen();
  requestAnimationFrame(loop);
})();
