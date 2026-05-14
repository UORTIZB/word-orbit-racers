const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ui = {
  splash: document.getElementById("splash"),
  result: document.getElementById("result"),
  resultKicker: document.getElementById("resultKicker"),
  resultTitle: document.getElementById("resultTitle"),
  resultBody: document.getElementById("resultBody"),
  startBtn: document.getElementById("startBtn"),
  voiceBtn: document.getElementById("voiceBtn"),
  nextBtn: document.getElementById("nextBtn"),
  restartBtn: document.getElementById("restartBtn"),
  stageText: document.getElementById("stageText"),
  targetText: document.getElementById("targetText"),
  scoreText: document.getElementById("scoreText"),
  livesText: document.getElementById("livesText"),
  timeText: document.getElementById("timeText"),
  streakText: document.getElementById("streakText"),
  voiceText: document.getElementById("voiceText"),
  bestText: document.getElementById("bestText"),
  progressText: document.getElementById("progressText"),
  helpText: document.getElementById("helpText"),
  stick1: document.getElementById("stick1"),
  stick2: document.getElementById("stick2")
};

const storageKey = "word-orbit-racers-v1";

const stages = [
  {
    name: "Stage 1",
    seconds: 65,
    goal: 5,
    speed: 95,
    hazards: 0,
    tokenCount: 5,
    words: [
      { word: "APPLE", icon: "A", hint: "red fruit" },
      { word: "BLUE", icon: "B", hint: "sky color" },
      { word: "SUN", icon: "S", hint: "bright star" },
      { word: "FISH", icon: "F", hint: "swims" },
      { word: "BOOK", icon: "B", hint: "read it" }
    ]
  },
  {
    name: "Stage 2",
    seconds: 58,
    goal: 7,
    speed: 128,
    hazards: 3,
    tokenCount: 6,
    words: [
      { word: "TIGER", icon: "T", hint: "striped animal" },
      { word: "CHAIR", icon: "C", hint: "sit here" },
      { word: "WATER", icon: "W", hint: "drink it" },
      { word: "HAPPY", icon: "H", hint: "big smile" },
      { word: "TRAIN", icon: "T", hint: "runs on rails" }
    ]
  },
  {
    name: "Stage 3",
    seconds: 52,
    goal: 9,
    speed: 160,
    hazards: 5,
    tokenCount: 8,
    words: [
      { word: "JUMP", icon: "J", hint: "move up fast" },
      { word: "SHARE", icon: "S", hint: "give some" },
      { word: "LAUGH", icon: "L", hint: "funny sound" },
      { word: "WRITE", icon: "W", hint: "use a pencil" },
      { word: "LISTEN", icon: "L", hint: "use your ears" }
    ]
  }
];

const colors = {
  bg: "#071013",
  grid: "rgba(255,255,255,0.07)",
  text: "#f8fbff",
  yellow: "#ffd25e",
  teal: "#75e6d0",
  red: "#ff6b6b",
  violet: "#b7a5ff",
  green: "#8cf77e"
};

let state = makeState();
let lastTime = performance.now();
let audioContext;
let recognition;
let voiceEnabled = false;
let touchVectors = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
const keys = new Set();

function makeState() {
  const stored = readSave();
  return {
    mode: "splash",
    stageIndex: 0,
    score: 0,
    lives: 3,
    streak: 1,
    correct: 0,
    timer: stages[0].seconds,
    target: null,
    tokens: [],
    hazards: [],
    particles: [],
    floaters: [],
    stars: [],
    helpTimer: 7,
    lastHelp: "Read the target word at the top, then fly into the matching word.",
    shake: 0,
    flash: 0,
    players: [
      { x: 450, y: 360, vx: 0, vy: 0, r: 22, color: colors.yellow, name: "P1" },
      { x: 830, y: 360, vx: 0, vy: 0, r: 22, color: colors.teal, name: "P2" }
    ],
    best: stored.best || 0,
    unlockedStage: stored.unlockedStage || 1
  };
}

function readSave() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "{}");
  } catch {
    return {};
  }
}

function resize() {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!state.stars.length) {
    state.stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      s: Math.random() * 2 + 0.4,
      drift: Math.random() * 16 + 8
    }));
  }
}

function startGame() {
  state = makeState();
  state.mode = "play";
  state.stars = [];
  resize();
  loadStage(0);
  ui.splash.classList.add("hidden");
  ui.result.classList.add("hidden");
  playTone(520, 0.08, "triangle");
}

function loadStage(index) {
  state.stageIndex = index;
  const stage = stages[index];
  state.correct = 0;
  state.timer = stage.seconds;
  state.streak = 1;
  state.target = pick(stage.words);
  state.tokens = [];
  state.hazards = [];
  resetPlayers();
  spawnTokens();
  for (let i = 0; i < stage.hazards; i++) spawnHazard();
  updateHud();
}

function resetPlayers() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  state.players[0].x = w * 0.36;
  state.players[0].y = h * 0.55;
  state.players[1].x = w * 0.64;
  state.players[1].y = h * 0.55;
  for (const player of state.players) {
    player.vx = 0;
    player.vy = 0;
  }
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function spawnTokens() {
  const stage = stages[state.stageIndex];
  while (state.tokens.length < stage.tokenCount) {
    const isCorrect = state.tokens.filter((token) => token.word === state.target.word).length < 2;
    const word = isCorrect ? state.target.word : pick(stage.words.filter((item) => item.word !== state.target.word)).word;
    state.tokens.push(makeToken(word, isCorrect));
  }
}

function makeToken(word, correct) {
  const margin = 90;
  const angle = Math.random() * Math.PI * 2;
  const speed = stages[state.stageIndex].speed * (0.55 + Math.random() * 0.45);
  return {
    x: margin + Math.random() * Math.max(1, window.innerWidth - margin * 2),
    y: margin + Math.random() * Math.max(1, window.innerHeight - margin * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: 35,
    word,
    correct,
    pulse: Math.random() * Math.PI * 2
  };
}

function spawnHazard() {
  const margin = 120;
  const angle = Math.random() * Math.PI * 2;
  const speed = stages[state.stageIndex].speed * (0.7 + Math.random() * 0.5);
  state.hazards.push({
    x: margin + Math.random() * Math.max(1, window.innerWidth - margin * 2),
    y: margin + Math.random() * Math.max(1, window.innerHeight - margin * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: 24 + Math.random() * 12,
    spin: Math.random() * 6
  });
}

function update(dt) {
  if (state.mode !== "play") return;
  state.timer -= dt;
  if (state.timer <= 0) return endGame(false, "Time ran out. Try again and chase the right words earlier.");
  state.shake = Math.max(0, state.shake - dt * 18);
  state.flash = Math.max(0, state.flash - dt * 3);
  state.helpTimer = Math.max(0, state.helpTimer - dt);
  updatePlayers(dt);
  updateObjects(state.tokens, dt);
  updateObjects(state.hazards, dt);
  checkCollisions();
  updateEffects(dt);
  spawnTokens();
  updateHud();
}

function updatePlayers(dt) {
  const inputs = [
    vectorFromKeys(["ArrowLeft", "a"], ["ArrowRight", "d"], ["ArrowUp", "w"], ["ArrowDown", "s"], touchVectors[0]),
    vectorFromKeys(["j"], ["l"], ["i"], ["k"], touchVectors[1])
  ];
  state.players.forEach((player, index) => {
    const input = inputs[index];
    const accel = 850;
    player.vx += input.x * accel * dt;
    player.vy += input.y * accel * dt;
    player.vx *= Math.pow(0.02, dt);
    player.vy *= Math.pow(0.02, dt);
    const maxSpeed = 360;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > maxSpeed) {
      player.vx = (player.vx / speed) * maxSpeed;
      player.vy = (player.vy / speed) * maxSpeed;
    }
    player.x = clamp(player.x + player.vx * dt, player.r, window.innerWidth - player.r);
    player.y = clamp(player.y + player.vy * dt, player.r, window.innerHeight - player.r);
    if (Math.hypot(input.x, input.y) > 0.1) {
      addParticles(player.x - player.vx * 0.035, player.y - player.vy * 0.035, player.color, 1, 70);
    }
  });
}

function vectorFromKeys(left, right, up, down, touch) {
  let x = 0;
  let y = 0;
  if (left.some((key) => keys.has(key))) x -= 1;
  if (right.some((key) => keys.has(key))) x += 1;
  if (up.some((key) => keys.has(key))) y -= 1;
  if (down.some((key) => keys.has(key))) y += 1;
  x += touch.x;
  y += touch.y;
  const magnitude = Math.hypot(x, y);
  return magnitude > 1 ? { x: x / magnitude, y: y / magnitude } : { x, y };
}

function updateObjects(objects, dt) {
  for (const object of objects) {
    object.x += object.vx * dt;
    object.y += object.vy * dt;
    object.pulse = (object.pulse || 0) + dt * 4;
    object.spin = (object.spin || 0) + dt * 2;
    if (object.x < object.r || object.x > window.innerWidth - object.r) {
      object.vx *= -1;
      object.x = clamp(object.x, object.r, window.innerWidth - object.r);
    }
    if (object.y < object.r || object.y > window.innerHeight - object.r) {
      object.vy *= -1;
      object.y = clamp(object.y, object.r, window.innerHeight - object.r);
    }
  }
}

function checkCollisions() {
  for (const player of state.players) {
    for (let i = state.tokens.length - 1; i >= 0; i--) {
      const token = state.tokens[i];
      if (distance(player, token) < player.r + token.r) {
        state.tokens.splice(i, 1);
        token.word === state.target.word ? collectCorrect(player, token) : takeDamage(player, token, "Wrong word");
      }
    }
    for (const hazard of state.hazards) {
      if (!hazard.cooldown && distance(player, hazard) < player.r + hazard.r) {
        hazard.cooldown = 1.1;
        takeDamage(player, hazard, "Asteroid");
      }
    }
  }
  for (const hazard of state.hazards) hazard.cooldown = Math.max(0, (hazard.cooldown || 0) - 1 / 60);
}

function collectCorrect(player, token) {
  const bonus = 100 + state.streak * 25;
  state.score += bonus;
  state.correct += 1;
  state.streak += 1;
  addParticles(token.x, token.y, colors.green, 24, 220);
  addFloater(`+${bonus}`, token.x, token.y, colors.green);
  setHelp(`Nice! Now find ${state.target.word === token.word ? "the next word" : state.target.word}.`);
  playTone(680 + state.streak * 22, 0.08, "sine");
  if (state.correct >= stages[state.stageIndex].goal) {
    if (state.stageIndex < stages.length - 1) {
      state.mode = "stage-clear";
      saveProgress();
      showResult("Stage Clear", "Great work!", `You found ${state.correct} words. Stage ${state.stageIndex + 2} is unlocked.`, "Next Stage");
    } else {
      endGame(true, "You cleared every stage and saved the galaxy dictionary.");
    }
  } else {
    const previous = state.target.word;
    let next = pick(stages[state.stageIndex].words);
    while (next.word === previous && stages[state.stageIndex].words.length > 1) next = pick(stages[state.stageIndex].words);
    state.target = next;
    setHelp(`Great. New target: fly into ${state.target.word}.`);
  }
}

function takeDamage(player, object, label) {
  state.lives -= 1;
  state.streak = 1;
  state.shake = 9;
  state.flash = 1;
  player.vx *= -0.8;
  player.vy *= -0.8;
  addParticles(object.x, object.y, colors.red, 28, 260);
  addFloater(label, object.x, object.y - 8, colors.red);
  setHelp(`${label}! Only collect the word that matches Find: ${state.target.word}.`);
  playTone(140, 0.12, "sawtooth");
  if (state.lives <= 0) endGame(false, "Your racers ran out of lives. Restart and protect the streak.");
}

function voiceBonus(transcript) {
  if (state.mode !== "play") return;
  const spoken = transcript.toUpperCase().replace(/[^A-Z ]/g, " ");
  if (spoken.split(/\s+/).includes(state.target.word)) {
    state.score += 75;
    state.streak += 1;
    addFloater("Voice +75", window.innerWidth / 2, 118, colors.violet);
    setHelp(`Voice bonus! Keep flying into ${state.target.word}.`);
    addParticles(window.innerWidth / 2, 118, colors.violet, 18, 190);
    playTone(880, 0.1, "triangle");
  }
}

function updateEffects(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.15, dt);
    p.vy *= Math.pow(0.15, dt);
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    const f = state.floaters[i];
    f.life -= dt;
    f.y -= dt * 42;
    if (f.life <= 0) state.floaters.splice(i, 1);
  }
}

function addParticles(x, y, color, count, force) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * force;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.45,
      size: 2 + Math.random() * 5,
      color
    });
  }
}

function addFloater(text, x, y, color) {
  state.floaters.push({ text, x, y, color, life: 1 });
}

function endGame(won, message) {
  state.mode = won ? "won" : "lost";
  saveProgress();
  showResult(won ? "Victory" : "Game Over", won ? "Mission complete!" : "Try again!", message, "Play Again");
}

function saveProgress() {
  const nextUnlocked = Math.max(state.unlockedStage, state.stageIndex + 2);
  const record = {
    best: Math.max(state.best, state.score),
    unlockedStage: Math.min(stages.length, nextUnlocked),
    lastPlayed: new Date().toISOString()
  };
  localStorage.setItem(storageKey, JSON.stringify(record));
  state.best = record.best;
  state.unlockedStage = record.unlockedStage;
}

function showResult(kicker, title, body, buttonText) {
  ui.resultKicker.textContent = kicker;
  ui.resultTitle.textContent = title;
  ui.resultBody.textContent = `Score ${state.score}. Best ${Math.max(state.best, state.score)}. ${body}`;
  ui.nextBtn.textContent = buttonText;
  ui.result.classList.remove("hidden");
}

function nextAction() {
  ui.result.classList.add("hidden");
  if (state.mode === "stage-clear") {
    state.mode = "play";
    loadStage(state.stageIndex + 1);
  } else {
    startGame();
  }
}

function draw() {
  const xShake = (Math.random() - 0.5) * state.shake;
  const yShake = (Math.random() - 0.5) * state.shake;
  ctx.save();
  ctx.translate(xShake, yShake);
  drawBackground();
  drawPrompt();
  for (const token of state.tokens) drawToken(token);
  for (const hazard of state.hazards) drawHazard(hazard);
  for (const player of state.players) drawPlayer(player);
  for (const p of state.particles) drawParticle(p);
  for (const f of state.floaters) drawFloater(f);
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255, 75, 75, ${state.flash * 0.16})`;
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }
  ctx.restore();
}

function drawBackground() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#071013");
  gradient.addColorStop(0.52, "#10222b");
  gradient.addColorStop(1, "#171637");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  for (let x = -80; x < w + 80; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 160, h);
    ctx.stroke();
  }
  for (const star of state.stars) {
    star.y += 0.016 * star.drift;
    if (star.y > h) star.y = 0;
    ctx.fillStyle = `rgba(255,255,255,${0.32 + star.s * 0.18})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPrompt() {
  if (!state.target || state.mode === "splash") return;
  const x = window.innerWidth / 2;
  ctx.save();
  ctx.translate(x, 82);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  roundRect(-118, -44, 236, 88, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.stroke();
  ctx.fillStyle = colors.yellow;
  ctx.font = "900 38px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.target.icon, 0, -6);
  ctx.fillStyle = "#d8eef1";
  ctx.font = "700 13px Inter, system-ui, sans-serif";
  ctx.fillText(state.target.hint.toUpperCase(), 0, 25);
  ctx.restore();
}

function drawToken(token) {
  const glow = token.word === state.target.word ? 0.55 + Math.sin(token.pulse) * 0.18 : 0.16;
  ctx.save();
  ctx.translate(token.x, token.y);
  ctx.shadowBlur = token.word === state.target.word ? 24 : 8;
  ctx.shadowColor = token.word === state.target.word ? colors.green : colors.violet;
  ctx.fillStyle = token.word === state.target.word ? `rgba(140,247,126,${glow})` : "rgba(183,165,255,0.42)";
  ctx.strokeStyle = "rgba(255,255,255,0.62)";
  ctx.lineWidth = 2;
  roundRect(-token.r * 1.35, -token.r * 0.75, token.r * 2.7, token.r * 1.5, 8);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(token.word, 0, 1);
  ctx.restore();
}

function drawHazard(hazard) {
  ctx.save();
  ctx.translate(hazard.x, hazard.y);
  ctx.rotate(hazard.spin);
  ctx.fillStyle = "#5b6570";
  ctx.strokeStyle = "#f3a35a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const r = hazard.r * (0.72 + (i % 2) * 0.3);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPlayer(player) {
  ctx.save();
  ctx.translate(player.x, player.y);
  const angle = Math.atan2(player.vy, player.vx || 0.01);
  const speed = Math.hypot(player.vx, player.vy);
  ctx.rotate(angle);

  const bodyLength = player.r * 2.45;
  const bodyHeight = player.r * 1.18;
  const flameLength = player.r * (0.75 + Math.random() * 0.35) * Math.min(1, speed / 180);

  ctx.shadowColor = player.color;
  ctx.shadowBlur = 20;

  if (flameLength > 2) {
    const flameGradient = ctx.createLinearGradient(-bodyLength * 0.8 - flameLength, 0, -bodyLength * 0.55, 0);
    flameGradient.addColorStop(0, "rgba(255, 84, 72, 0)");
    flameGradient.addColorStop(0.42, "rgba(255, 126, 54, 0.9)");
    flameGradient.addColorStop(1, "rgba(255, 230, 114, 0.95)");
    ctx.fillStyle = flameGradient;
    ctx.beginPath();
    ctx.moveTo(-bodyLength * 0.62 - flameLength, 0);
    ctx.lineTo(-bodyLength * 0.55, -bodyHeight * 0.24);
    ctx.lineTo(-bodyLength * 0.55, bodyHeight * 0.24);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.beginPath();
  ctx.moveTo(-bodyLength * 0.35, -bodyHeight * 0.5);
  ctx.lineTo(-bodyLength * 0.8, -bodyHeight * 1.02);
  ctx.lineTo(-bodyLength * 0.55, -bodyHeight * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-bodyLength * 0.35, bodyHeight * 0.5);
  ctx.lineTo(-bodyLength * 0.8, bodyHeight * 1.02);
  ctx.lineTo(-bodyLength * 0.55, bodyHeight * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.moveTo(bodyLength * 0.58, 0);
  ctx.bezierCurveTo(bodyLength * 0.2, -bodyHeight * 0.7, -bodyLength * 0.42, -bodyHeight * 0.62, -bodyLength * 0.72, -bodyHeight * 0.25);
  ctx.lineTo(-bodyLength * 0.86, 0);
  ctx.lineTo(-bodyLength * 0.72, bodyHeight * 0.25);
  ctx.bezierCurveTo(-bodyLength * 0.42, bodyHeight * 0.62, bodyLength * 0.2, bodyHeight * 0.7, bodyLength * 0.58, 0);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(6, 16, 21, 0.28)";
  ctx.beginPath();
  ctx.ellipse(-bodyLength * 0.43, 0, player.r * 0.34, player.r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  const cockpitGradient = ctx.createRadialGradient(player.r * 0.18, -player.r * 0.12, 1, player.r * 0.04, 0, player.r * 0.72);
  cockpitGradient.addColorStop(0, "#ffffff");
  cockpitGradient.addColorStop(0.36, "#bff7ff");
  cockpitGradient.addColorStop(1, "#286d83");
  ctx.fillStyle = cockpitGradient;
  ctx.beginPath();
  ctx.ellipse(player.r * 0.2, 0, player.r * 0.5, player.r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#061015";
  ctx.beginPath();
  ctx.arc(-bodyLength * 0.72, 0, player.r * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#061015";
  ctx.font = "900 12px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.rotate(-angle);
  ctx.fillText(player.name, 0, 0);
  ctx.restore();
}

function drawParticle(p) {
  ctx.globalAlpha = Math.max(0, p.life * 2);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawFloater(f) {
  ctx.globalAlpha = Math.max(0, f.life);
  ctx.fillStyle = f.color;
  ctx.font = "900 20px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(f.text, f.x, f.y);
  ctx.globalAlpha = 1;
}

function updateHud() {
  const stage = stages[state.stageIndex];
  ui.stageText.textContent = stage.name;
  ui.targetText.textContent = state.target ? `Find: ${state.target.word}` : "Find the word";
  ui.scoreText.textContent = `Score ${state.score}`;
  ui.livesText.textContent = `Lives ${state.lives}`;
  ui.timeText.textContent = `${Math.max(0, Math.ceil(state.timer))}s`;
  ui.streakText.textContent = `Streak x${state.streak}`;
  ui.bestText.textContent = `Best ${Math.max(state.best, state.score)}`;
  ui.progressText.textContent = `${state.correct} / ${stage.goal}`;
  ui.voiceText.textContent = voiceEnabled ? "Voice on" : "Voice off";
  ui.helpText.textContent = state.helpTimer > 0 ? state.lastHelp : `Goal: bump into ${state.target?.word || "the target word"}. Avoid other words.`;
}

function setHelp(text) {
  state.lastHelp = text;
  state.helpTimer = 4.5;
}

function setupVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    ui.voiceText.textContent = "Voice unavailable";
    ui.voiceBtn.textContent = "Voice Unavailable";
    return;
  }
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "en-US";
  recognition.onresult = (event) => {
    const last = event.results[event.results.length - 1];
    voiceBonus(last[0].transcript);
  };
  recognition.onend = () => {
    if (voiceEnabled) recognition.start();
  };
  voiceEnabled = true;
  try {
    recognition.start();
  } catch {
    voiceEnabled = false;
    ui.voiceText.textContent = "Voice blocked";
  }
  updateHud();
}

function setupTouchStick(element, index) {
  const knob = element.querySelector("span");
  const active = new Map();
  element.style.pointerEvents = "auto";
  function setStick(clientX, clientY) {
    const rect = element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const max = rect.width * 0.32;
    const mag = Math.hypot(dx, dy);
    const nx = mag > max ? (dx / mag) * max : dx;
    const ny = mag > max ? (dy / mag) * max : dy;
    touchVectors[index] = { x: nx / max, y: ny / max };
    knob.style.transform = `translate(${nx}px, ${ny}px)`;
  }
  element.addEventListener("pointerdown", (event) => {
    active.set(event.pointerId, true);
    element.setPointerCapture(event.pointerId);
    setStick(event.clientX, event.clientY);
  });
  element.addEventListener("pointermove", (event) => {
    if (active.has(event.pointerId)) setStick(event.clientX, event.clientY);
  });
  element.addEventListener("pointerup", (event) => {
    active.delete(event.pointerId);
    touchVectors[index] = { x: 0, y: 0 };
    knob.style.transform = "translate(0, 0)";
  });
}

function playTone(frequency, duration, type) {
  try {
    audioContext ||= new AudioContext();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration + 0.02);
  } catch {
    // Audio is optional; the game still plays when a browser blocks sound.
  }
}

function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  keys.add(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  if (event.key === " " && state.mode !== "play") nextAction();
});
window.addEventListener("keyup", (event) => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
ui.startBtn.addEventListener("click", startGame);
ui.voiceBtn.addEventListener("click", setupVoice);
ui.nextBtn.addEventListener("click", nextAction);
ui.restartBtn.addEventListener("click", startGame);
setupTouchStick(ui.stick1, 0);
setupTouchStick(ui.stick2, 1);
resize();
updateHud();
requestAnimationFrame(loop);
