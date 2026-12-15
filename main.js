import { LANE_X, CHUNK_LEN, CHUNK_COUNT, WORLDS, CHARACTERS, POWERUP_META, DAILY_REWARDS } from './config.js';
import { defaultSave, loadSave, writeSave } from './save.js';
import { AudioEngine } from './audio.js';
import {
  boxGeo, createRunnerMesh, createGuardMesh, buildChunk,
  createCoinMesh, createPowerupMesh, createTrainMesh, createBarrierMesh
} from './world3d.js';

const THREE = window.THREE;

let save = loadSave();
let gameState = 'LOADING';
let activeWorld = WORLDS[0];
let run = {};

const audio = new AudioEngine(() => save, () => gameState);

// Scene & Renderer Setup
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 5.2, 9.5);

const renderer = new THREE.WebGLRenderer({ antialias: save.settings.quality === 'high', powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, save.settings.quality === 'high' ? 2 : 1));
renderer.shadowMap.enabled = save.settings.quality === 'high';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
dirLight.position.set(12, 24, 14);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 90;
dirLight.shadow.camera.left = -20;
dirLight.shadow.camera.right = 20;
dirLight.shadow.camera.top = 20;
dirLight.shadow.camera.bottom = -20;
scene.add(dirLight);

const skyMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.BackSide });
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(180, 16, 12), skyMat);
scene.add(skyDome);

let playerMesh = createRunnerMesh(save.selectedChar, save.selectedSkin[save.selectedChar] || 'red');
scene.add(playerMesh);
const guardMesh = createGuardMesh();
guardMesh.position.set(0, 0, 3.8);
scene.add(guardMesh);

const trackGroup = new THREE.Group();
scene.add(trackGroup);

const chunks = [];
const obstacles = [];
const coins = [];
const powerupItems = [];
const particles = [];

function rebuildPlayerMesh() {
  const pos = playerMesh.position.clone();
  scene.remove(playerMesh);
  const sk = save.selectedSkin[save.selectedChar] || CHARACTERS.find(c => c.id === save.selectedChar).skins[0].id;
  playerMesh = createRunnerMesh(save.selectedChar, sk);
  playerMesh.position.copy(pos);
  scene.add(playerMesh);
}

function applyWorldTheme(worldId) {
  activeWorld = WORLDS[worldId - 1] || WORLDS[0];
  scene.fog = new THREE.FogExp2(activeWorld.fog, 0.011);
  skyMat.color.setHex(activeWorld.skyTop);
  ambientLight.color.setHex(activeWorld.ambient);
  ambientLight.intensity = activeWorld.night ? 0.55 : 0.72;
  dirLight.color.setHex(activeWorld.dir);

  while (trackGroup.children.length) trackGroup.remove(trackGroup.children[0]);
  chunks.length = 0;
  for (let i = 0; i < CHUNK_COUNT; i++) {
    const c = buildChunk(activeWorld);
    c.position.z = 12 - i * CHUNK_LEN;
    trackGroup.add(c);
    chunks.push(c);
  }
}

function spawnCoin(lane, y, zPos) {
  const m = createCoinMesh(lane, y, zPos);
  scene.add(m);
  coins.push({ mesh: m, lane, y, z: zPos, collected: false });
}

function spawnPowerupItem(lane, y, zPos, kind) {
  const g = createPowerupMesh(lane, y, zPos, kind);
  scene.add(g);
  powerupItems.push({ mesh: g, lane, y, z: zPos, kind, collected: false });
}

function spawnRow(zPos) {
  const w = activeWorld;
  const lanes = [0, 1, 2];
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }
  const numEvents = Math.random() < w.obsFreq ? 2 : 1;
  let trainCount = 0;

  for (let k = 0; k < numEvents; k++) {
    const lane = lanes[k];
    if (Math.random() < w.trainFreq && trainCount < 2) {
      trainCount++;
      const isMoving = Math.random() < w.movingChance;
      const t = createTrainMesh(w, lane, zPos, isMoving);
      if (isMoving && Math.random() < 0.5) audio.playTrainHorn();
      scene.add(t.mesh);
      obstacles.push({ mesh: t.mesh, lane, type: isMoving ? 'train_moving' : 'train_static', z: t.z, len: t.len, h: 3.3, moving: isMoving, passed: false, isTrain: true });
    } else {
      const r = Math.random();
      const type = r < 0.36 ? 'low_barrier' : r < 0.7 ? 'high_barrier' : 'tall_pillar';
      const b = createBarrierMesh(w, lane, zPos, type);
      scene.add(b.mesh);
      obstacles.push({ mesh: b.mesh, lane, type, z: zPos, len: b.len, h: b.h, moving: false, passed: false, isTrain: false });
    }
  }

  const freeLane = lanes[numEvents] !== undefined ? lanes[numEvents] : lanes[0];
  if (Math.random() < 0.75) {
    for (let c = 0; c < 4; c++) spawnCoin(freeLane, 1.0, zPos - c * 2.6);
  }
  if (Math.random() < 0.14) {
    const kinds = Object.keys(POWERUP_META);
    spawnPowerupItem(freeLane, 1.35, zPos - 5, kinds[Math.floor(Math.random() * kinds.length)]);
  }
}

function spawnBurst(x, y, z, color, count = 10) {
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(boxGeo, mat);
    m.scale.set(0.18, 0.18, 0.18);
    m.position.set(x, y, z);
    scene.add(m);
    particles.push({ mesh: m, vx: (Math.random() - 0.5) * 8, vy: Math.random() * 6 + 1, vz: (Math.random() - 0.5) * 8, life: 0, maxLife: 0.45 + Math.random() * 0.25 });
  }
}

function clearWorldEntities() {
  obstacles.forEach(o => scene.remove(o.mesh)); obstacles.length = 0;
  coins.forEach(c => scene.remove(c.mesh)); coins.length = 0;
  powerupItems.forEach(p => scene.remove(p.mesh)); powerupItems.length = 0;
  particles.forEach(p => scene.remove(p.mesh)); particles.length = 0;
}

function resetRunState(worldId, endless = false) {
  clearWorldEntities();
  applyWorldTheme(worldId);
  const w = WORLDS[worldId - 1];
  run = {
    worldId, endless, lane: 1, targetX: LANE_X[1], x: LANE_X[1], y: 0, vy: 0,
    isJumping: false, isSliding: false, slideTimer: 0, speed: w.baseSpd,
    distance: 0, score: 0, coins: 0, coinCombo: 0, trainsDodged: 0,
    crashedOnce: false, spawnDist: 0, stepTimer: 0, shakeTimer: 0, guardZ: 4.5,
    activePU: { jetpack: 0, sneakers: 0, magnet: 0, multiplier: 0, hoverboard: 0, shield: 0 }
  };
  playerMesh.position.set(0, 0, 0);
  playerMesh.rotation.set(0, 0, 0);
  guardMesh.position.set(0, 0, 4.5);
  for (let z = -35; z >= -155; z -= 24) spawnRow(z);
  updateHUD();
}

function startRun(worldId) {
  save.selectedLevel = worldId;
  writeSave(save);
  resetRunState(worldId, false);
  gameState = 'PLAYING';
  showScreen('hud-screen');
  audio.startMusic(worldId);
}

function activatePowerup(kind) {
  const lv = save.powerupLevels[kind] || 1;
  const dur = POWERUP_META[kind].baseDur + (lv - 1) * 2;
  run.activePU[kind] = dur;
  audio.playPowerup();
  spawnBurst(run.x, run.y + 1.2, 0, POWERUP_META[kind].color, 14);
  if (kind === 'jetpack') {
    run.isSliding = false; run.isJumping = false;
    trackMission('jetpack', 1);
    for (let i = 0; i < 14; i++) spawnCoin(Math.floor(Math.random() * 3), 6.2, -16 - i * 3.5);
  }
  showToast(`${POWERUP_META[kind].ico} ${POWERUP_META[kind].name} Activated!`);
}

function useManualHoverboard() {
  if (gameState !== 'PLAYING' || run.activePU.hoverboard > 0) return;
  if (save.hoverboards <= 0) { showToast('No Hoverboards left! Buy more in Shop.'); return; }
  save.hoverboards--;
  writeSave(save);
  activatePowerup('hoverboard');
  updateHUD();
}

function handleCollision(obs) {
  if (run.activePU.hoverboard > 0) {
    run.activePU.hoverboard = 0; audio.playShieldBreak();
    spawnBurst(run.x, run.y + 1, obs.z, 0xec4899, 22);
    scene.remove(obs.mesh); obs.z = 999; run.shakeTimer = 0.25;
    showToast('🛹 Hoverboard absorbed the crash!');
    return;
  }
  if (run.activePU.shield > 0) {
    run.activePU.shield = 0; audio.playShieldBreak();
    spawnBurst(run.x, run.y + 1, obs.z, 0x3b82f6, 22);
    scene.remove(obs.mesh); obs.z = 999; run.shakeTimer = 0.25;
    showToast('🛡️ Shield absorbed the crash!');
    return;
  }
  run.crashedOnce = true; audio.playCrash(); audio.stopMusic();
  spawnBurst(run.x, run.y + 1, 0, 0xff006e, 26);
  run.shakeTimer = 0.4; gameState = 'GAMEOVER';

  const finalScore = Math.floor(run.score);
  const isNewBest = finalScore > save.highScore;
  if (isNewBest) save.highScore = finalScore;
  if (run.distance > save.bestDistance) save.bestDistance = Math.floor(run.distance);
  save.coins += run.coins;
  save.leaderboard.push({ name: CHARACTERS.find(c => c.id === save.selectedChar).name, score: finalScore, world: activeWorld.name, dist: Math.floor(run.distance) });
  save.leaderboard.sort((a, b) => b.score - a.score);
  save.leaderboard = save.leaderboard.slice(0, 10);
  writeSave(save);

  document.getElementById('go-score').textContent = finalScore.toLocaleString();
  document.getElementById('go-dist').textContent = `${Math.floor(run.distance)}m`;
  document.getElementById('go-coins').textContent = `+${run.coins}`;
  document.getElementById('go-trains').textContent = run.trainsDodged;
  document.getElementById('go-new-best').style.display = isNewBest ? 'block' : 'none';
  showScreen('gameover-screen');
}

function triggerLevelComplete() {
  gameState = 'LEVELCOMPLETE';
  audio.stopMusic(); audio.playLevelComplete();
  const w = activeWorld;
  let firstTimeBonus = 0;
  if (!save.completedLevels.includes(w.id)) {
    save.completedLevels.push(w.id);
    firstTimeBonus = w.reward;
    save.coins += firstTimeBonus;
  }
  if (w.id >= save.unlockedLevels && w.id < 20) save.unlockedLevels = w.id + 1;
  if (!run.crashedOnce) trackMission('clean', 1);
  updateAchievementProgress();
  writeSave(save);

  document.getElementById('lc-world-name').textContent = `World ${w.id}: ${w.name}`;
  document.getElementById('lc-reward-text').textContent = firstTimeBonus > 0
    ? `🎁 First Clear Bonus: +${firstTimeBonus} Coins!`
    : `✅ World Re-cleared! (+${run.coins} Run Coins)`;
  document.getElementById('btn-next-level').style.display = w.id < 20 ? 'inline-flex' : 'none';
  showScreen('levelcomplete-screen');
}

function trackMission(type, amount) {
  let newlyReady = false;
  save.missions.forEach(m => {
    if (!m.claimed && m.type === type) {
      m.prog = Math.min(m.target, m.prog + amount);
      if (m.prog >= m.target) newlyReady = true;
    }
  });
  if (newlyReady) updateBadges();
}

function updateAchievementProgress() {
  save.achievements.forEach(a => {
    if (['a_world5','a_world10','a_world20'].includes(a.id)) a.prog = save.unlockedLevels;
    if (a.id === 'a_chars3') a.prog = save.unlockedChars.length;
  });
}

function moveLane(dir) {
  if (gameState !== 'PLAYING') return;
  const next = Math.max(0, Math.min(2, run.lane + dir));
  if (next !== run.lane) { run.lane = next; run.targetX = LANE_X[next]; audio.playLane(); }
}
function doJump() {
  if (gameState !== 'PLAYING' || run.activePU.jetpack > 0 || run.isJumping) return;
  run.isJumping = true; run.isSliding = false;
  run.vy = run.activePU.sneakers > 0 ? 18.5 : 13.8;
  audio.playJump();
}
function doSlide() {
  if (gameState !== 'PLAYING' || run.activePU.jetpack > 0) return;
  if (run.isJumping) run.vy = Math.min(run.vy, -24);
  run.isSliding = true; run.slideTimer = 0.65;
  audio.playSlide();
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (gameState === 'PLAYING') pauseGame();
    else if (gameState === 'PAUSED') resumeGame();
    return;
  }
  if (gameState !== 'PLAYING') return;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLane(-1);
  else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveLane(1);
  else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') { e.preventDefault(); doJump(); }
  else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') doSlide();
  else if (e.key === 'h' || e.key === 'H') useManualHoverboard();
});

let touchStartX = 0, touchStartY = 0;
renderer.domElement.addEventListener('touchstart', (e) => {
  if (e.touches.length) { touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; }
}, { passive: true });
renderer.domElement.addEventListener('touchend', (e) => {
  if (gameState !== 'PLAYING' || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
  if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (dy < 0) doJump();
  else doSlide();
}, { passive: true });

let lastTime = performance.now();
let animClock = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  animClock += dt;

  if (gameState === 'MENU') {
    chunks.forEach(c => {
      c.position.z += 9 * dt;
      if (c.position.z > CHUNK_LEN + 10) c.position.z -= CHUNK_COUNT * CHUNK_LEN;
    });
    animateCharacter(animClock, false, false, false);
    camera.position.set(Math.sin(animClock * 0.4) * 1.4, 3.6, 7.2);
    camera.lookAt(0, 1.4, -4);
    renderer.render(scene, camera);
    return;
  }

  if (gameState !== 'PLAYING') {
    renderer.render(scene, camera);
    return;
  }

  const w = activeWorld;
  run.speed = Math.min(w.maxSpd, run.speed + dt * 0.38);
  const dz = run.speed * dt;
  run.distance += dz * 0.55;
  const mult = run.activePU.multiplier > 0 ? 2 : 1;
  run.score += dz * 1.5 * mult;
  trackMission('dist', dz * 0.55);

  if (!run.endless && run.distance >= w.target) { triggerLevelComplete(); return; }

  chunks.forEach(c => {
    c.position.z += dz;
    if (c.position.z > CHUNK_LEN + 12) c.position.z -= CHUNK_COUNT * CHUNK_LEN;
  });

  run.spawnDist += dz;
  if (run.spawnDist >= 24) { run.spawnDist = 0; spawnRow(-155); }

  Object.keys(run.activePU).forEach(k => {
    if (run.activePU[k] > 0) run.activePU[k] = Math.max(0, run.activePU[k] - dt);
  });

  run.x += (run.targetX - run.x) * Math.min(1, dt * 15);
  if (run.activePU.jetpack > 0) {
    run.y += (6.2 - run.y) * Math.min(1, dt * 6);
    run.vy = 0;
    if (Math.random() < 0.45) spawnBurst(run.x, run.y + 0.5, 0.3, 0xf97316, 1);
  } else {
    if (run.isJumping) {
      run.y += run.vy * dt; run.vy -= 36 * dt;
      if (run.y <= 0) { run.y = 0; run.vy = 0; run.isJumping = false; }
    } else if (run.y > 0) {
      run.y += run.vy * dt; run.vy -= 36 * dt;
      if (run.y <= 0) { run.y = 0; run.vy = 0; }
    }
    if (run.isSliding) {
      run.slideTimer -= dt;
      if (run.slideTimer <= 0) run.isSliding = false;
    }
  }

  playerMesh.position.set(run.x, run.y, 0);
  animateCharacter(animClock, run.isJumping, run.isSliding, run.activePU.jetpack > 0);
  playerMesh.userData.board.visible = run.activePU.hoverboard > 0;
  playerMesh.userData.shieldSphere.visible = run.activePU.shield > 0;
  playerMesh.userData.magRing.visible = run.activePU.magnet > 0;
  if (run.activePU.magnet > 0) playerMesh.userData.magRing.rotation.z += dt * 4;

  if (!run.isJumping && !run.isSliding && run.activePU.jetpack <= 0) {
    run.stepTimer += dt * (run.speed / 20);
    if (run.stepTimer >= 0.28) { run.stepTimer = 0; audio.playStep(); }
  }

  const targetGuardZ = 3.6 + Math.min(3.5, (run.speed - w.baseSpd) * 0.2);
  run.guardZ += (targetGuardZ - run.guardZ) * dt * 2;
  guardMesh.position.set(run.x * 0.85, 0, run.guardZ);
  guardMesh.userData.legL.rotation.x = Math.sin(animClock * 16) * 0.7;
  guardMesh.userData.legR.rotation.x = -Math.sin(animClock * 16) * 0.7;

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.z += o.moving ? dz * 1.45 : dz;
    o.mesh.position.z = o.z;
    const halfLen = o.len / 2;
    if (!o.passed && o.z - halfLen > 1.2) {
      o.passed = true;
      if (o.isTrain) { run.trainsDodged++; trackMission('trains', 1); }
    }
    if (run.activePU.jetpack <= 0 && Math.abs(o.z) < halfLen + 0.55 && Math.abs(run.x - LANE_X[o.lane]) < 1.15) {
      let hit = false;
      if (o.type === 'low_barrier') { if (run.y < 0.85) hit = true; }
      else if (o.type === 'high_barrier') { if (!run.isSliding && run.y < 2.6) hit = true; }
      else { if (run.y < o.h - 0.35) hit = true; }
      if (hit) { handleCollision(o); if (gameState !== 'PLAYING') return; }
    }
    if (o.z > 24) { scene.remove(o.mesh); obstacles.splice(i, 1); }
  }

  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.z += dz; c.mesh.rotation.x += dt * 4;
    if (run.activePU.magnet > 0 && c.z > -18 && c.z < 4) {
      c.mesh.position.x += (run.x - c.mesh.position.x) * dt * 10;
      c.mesh.position.y += (run.y + 1.1 - c.mesh.position.y) * dt * 10;
      c.z += (0 - c.z) * dt * 10;
    }
    c.mesh.position.z = c.z;
    if (!c.collected && Math.abs(c.z) < 1.15 && Math.hypot(c.mesh.position.x - run.x, c.mesh.position.y - (run.y + 1.0)) < 1.35) {
      c.collected = true;
      const val = run.activePU.multiplier > 0 ? 2 : 1;
      run.coins += val; run.score += 15 * val; run.coinCombo++;
      trackMission('coins', val); audio.playCoin(run.coinCombo);
      spawnBurst(c.mesh.position.x, c.mesh.position.y, 0, 0xffbe0b, 5);
      scene.remove(c.mesh); coins.splice(i, 1); continue;
    }
    if (c.z > 12) { scene.remove(c.mesh); coins.splice(i, 1); }
  }

  for (let i = powerupItems.length - 1; i >= 0; i--) {
    const p = powerupItems[i];
    p.z += dz; p.mesh.position.z = p.z; p.mesh.rotation.y += dt * 2.5;
    p.mesh.position.y = p.y + Math.sin(animClock * 4) * 0.2;
    if (!p.collected && Math.abs(p.z) < 1.2 && Math.abs(p.mesh.position.x - run.x) < 1.25 && Math.abs(p.mesh.position.y - (run.y + 1.0)) < 1.5) {
      p.collected = true; activatePowerup(p.kind);
      scene.remove(p.mesh); powerupItems.splice(i, 1); continue;
    }
    if (p.z > 12) { scene.remove(p.mesh); powerupItems.splice(i, 1); }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life += dt; pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt;
    pt.vy -= 14 * dt; pt.mesh.scale.setScalar(Math.max(0.01, 0.18 * (1 - pt.life / pt.maxLife)));
    if (pt.life >= pt.maxLife) { scene.remove(pt.mesh); particles.splice(i, 1); }
  }

  let shakeX = 0, shakeY = 0;
  if (run.shakeTimer > 0 && save.settings.shake) {
    run.shakeTimer -= dt; shakeX = (Math.random() - 0.5) * 0.45; shakeY = (Math.random() - 0.5) * 0.45;
  }
  camera.position.x += (run.x * 0.65 - camera.position.x) * Math.min(1, dt * 8) + shakeX;
  camera.position.y += (run.y + 4.8 - camera.position.y) * Math.min(1, dt * 7) + shakeY;
  camera.position.z = 8.8;
  camera.lookAt(run.x * 0.4, run.y + 1.5, -10);

  updateHUD();
  renderer.render(scene, camera);
}

function animateCharacter(t, jumping, sliding, flying) {
  const u = playerMesh.userData;
  if (flying) {
    u.bodyGroup.rotation.x = -0.85; u.bodyGroup.position.y = 1.1;
    u.armL.rotation.x = -2.4; u.armR.rotation.x = -2.4; u.legL.rotation.x = 0.2; u.legR.rotation.x = -0.2;
  } else if (sliding) {
    u.bodyGroup.rotation.x = 1.05; u.bodyGroup.position.y = 0.48;
    u.armL.rotation.x = -0.5; u.armR.rotation.x = -0.5; u.legL.rotation.x = -0.3; u.legR.rotation.x = -0.3;
  } else if (jumping) {
    u.bodyGroup.rotation.x = 0; u.bodyGroup.position.y = 1.05;
    u.armL.rotation.x = -2.2; u.armR.rotation.x = -2.2; u.legL.rotation.x = 0.65; u.legR.rotation.x = -0.45;
  } else {
    const spd = 14;
    u.bodyGroup.rotation.x = 0.14; u.bodyGroup.position.y = 1.05 + Math.abs(Math.sin(t * spd)) * 0.12;
    u.armL.rotation.x = Math.sin(t * spd) * 0.9; u.armR.rotation.x = -Math.sin(t * spd) * 0.9;
    u.legL.rotation.x = -Math.sin(t * spd) * 0.95; u.legR.rotation.x = Math.sin(t * spd) * 0.95;
  }
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  syncMenuStats();
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function syncMenuStats() {
  document.getElementById('menu-coins').textContent = save.coins.toLocaleString();
  document.getElementById('menu-highscore').textContent = save.highScore.toLocaleString();
  document.getElementById('menu-boards').textContent = save.hoverboards;
  document.querySelectorAll('.sync-coins').forEach(el => el.textContent = save.coins.toLocaleString());
  const w = WORLDS[save.selectedLevel - 1] || WORLDS[0];
  document.getElementById('menu-world-badge').textContent = `World ${w.id}: ${w.name} (${w.target}m)`;
  const ch = CHARACTERS.find(c => c.id === save.selectedChar) || CHARACTERS[0];
  const skId = save.selectedSkin[ch.id] || ch.skins[0].id;
  const sk = ch.skins.find(s => s.id === skId) || ch.skins[0];
  document.getElementById('menu-char-badge').textContent = `Runner: ${ch.name} • ${sk.name}`;
  document.getElementById('btn-mute-menu').textContent = save.settings.muted ? '🔇 Muted' : '🔊 Sound';
  document.getElementById('btn-mute-hud').textContent = save.settings.muted ? '🔇' : '🔊';
  updateBadges();
}

function updateBadges() {
  const hasMission = save.missions.some(m => !m.claimed && m.prog >= m.target) || save.achievements.some(a => !a.claimed && a.prog >= a.target);
  document.getElementById('badge-missions').classList.toggle('show', hasMission);
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('badge-daily').classList.toggle('show', save.daily.lastDate !== today);
}

function updateHUD() {
  if (!run || !activeWorld) return;
  document.getElementById('hud-score').textContent = Math.floor(run.score).toLocaleString();
  document.getElementById('hud-mult').textContent = run.activePU.multiplier > 0 ? 'x2' : 'x1';
  document.getElementById('hud-coins').textContent = run.coins;
  document.getElementById('hud-boards').textContent = save.hoverboards;
  document.getElementById('hud-speed').textContent = `${Math.round(run.speed * 2.2)} km/h`;

  if (run.endless) {
    document.getElementById('hud-dist').textContent = `${Math.floor(run.distance)}m (Endless)`;
    document.getElementById('hud-prog').style.width = '100%';
  } else {
    document.getElementById('hud-dist').textContent = `${Math.floor(run.distance)}m / ${activeWorld.target}m`;
    document.getElementById('hud-prog').style.width = `${Math.min(100, (run.distance / activeWorld.target) * 100)}%`;
  }
  const activeM = save.missions.find(m => !m.claimed) || save.missions[0];
  document.getElementById('hud-mission-pill').textContent = `🎯 ${activeM.title}: ${Math.floor(activeM.prog)}/${activeM.target}`;

  const puWrap = document.getElementById('hud-powerups');
  puWrap.innerHTML = '';
  Object.keys(run.activePU).forEach(k => {
    const rem = run.activePU[k];
    if (rem > 0) {
      const meta = POWERUP_META[k];
      const maxD = meta.baseDur + ((save.powerupLevels[k] || 1) - 1) * 2;
      const div = document.createElement('div');
      div.className = 'pu-pill';
      div.innerHTML = `<span>${meta.ico} ${meta.name} (${rem.toFixed(1)}s)</span><div class="pu-bar"><div class="pu-bar-fill" style="width:${Math.min(100, (rem / maxD) * 100)}%"></div></div>`;
      puWrap.appendChild(div);
    }
  });
}

function renderWorlds() {
  const grid = document.getElementById('worlds-grid');
  grid.innerHTML = '';
  WORLDS.forEach(w => {
    const unlocked = w.id <= save.unlockedLevels;
    const cleared = save.completedLevels.includes(w.id);
    const selected = w.id === save.selectedLevel;
    const card = document.createElement('div');
    card.className = `card ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.75rem;font-weight:800;color:var(--accent);">WORLD ${w.id}</span>
        <span>${cleared ? '✅' : unlocked ? '🔓' : '🔒'}</span>
      </div>
      <div class="card-title">${w.name}</div>
      <div class="card-sub">${w.sub}</div>
      <div style="font-size:0.78rem;color:var(--primary);font-weight:700;">Goal: ${w.target}m • Reward: ${w.reward} 🪙</div>
    `;
    const btn = document.createElement('button');
    btn.className = `btn btn-sm ${selected ? 'btn-accent' : 'btn-glass'}`;
    btn.textContent = !unlocked ? `Clear World ${w.id - 1}` : selected ? 'Selected (Play)' : 'Select World';
    btn.disabled = !unlocked;
    btn.onclick = () => {
      audio.playClick(); save.selectedLevel = w.id; writeSave(save);
      applyWorldTheme(w.id); renderWorlds(); syncMenuStats();
    };
    card.appendChild(btn); grid.appendChild(card);
  });
}

function renderChars() {
  const grid = document.getElementById('chars-grid');
  grid.innerHTML = '';
  CHARACTERS.forEach(ch => {
    const unlocked = save.unlockedChars.includes(ch.id);
    const selected = save.selectedChar === ch.id;
    const activeSkinId = save.selectedSkin[ch.id] || ch.skins[0].id;
    const card = document.createElement('div');
    card.className = `card ${selected ? 'selected' : ''}`;
    const swRow = document.createElement('div');
    swRow.className = 'swatch-row';
    ch.skins.forEach(sk => {
      const sw = document.createElement('div');
      sw.className = `swatch ${activeSkinId === sk.id ? 'active' : ''}`;
      sw.style.background = `#${sk.body.toString(16).padStart(6, '0')}`;
      sw.title = sk.name;
      sw.onclick = () => {
        if (!unlocked) return;
        audio.playClick(); save.selectedSkin[ch.id] = sk.id; save.selectedChar = ch.id;
        writeSave(save); rebuildPlayerMesh(); renderChars(); syncMenuStats();
      };
      swRow.appendChild(sw);
    });
    card.innerHTML = `<div class="card-title">${ch.name} ${selected ? '✓' : ''}</div><div class="card-sub">${ch.role}</div>`;
    card.appendChild(swRow);
    const btn = document.createElement('button');
    btn.className = `btn btn-sm ${selected ? 'btn-accent' : unlocked ? 'btn-glass' : 'btn-play'}`;
    btn.style.marginTop = '6px';
    if (unlocked) {
      btn.textContent = selected ? 'Selected' : 'Equip Runner';
      btn.onclick = () => { audio.playClick(); save.selectedChar = ch.id; writeSave(save); rebuildPlayerMesh(); renderChars(); syncMenuStats(); };
    } else {
      btn.textContent = `Unlock (${ch.cost} 🪙)`;
      btn.onclick = () => {
        if (save.coins < ch.cost) { showToast('Not enough coins!'); return; }
        audio.playPowerup(); save.coins -= ch.cost; save.unlockedChars.push(ch.id);
        save.selectedChar = ch.id; save.selectedSkin[ch.id] = ch.skins[0].id;
        updateAchievementProgress(); writeSave(save); rebuildPlayerMesh(); renderChars(); syncMenuStats();
        showToast(`🎉 Unlocked ${ch.name}!`);
      };
    }
    card.appendChild(btn); grid.appendChild(card);
  });
}

function renderShop() {
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';
  const hbCard = document.createElement('div');
  hbCard.className = 'card';
  hbCard.innerHTML = `<div class="card-title">🛹 Hoverboard Pack (+3)</div><div class="card-sub">Activate mid-run [H] to surf & survive a crash. Owned: <b>${save.hoverboards}</b></div>`;
  const hbBtn = document.createElement('button');
  hbBtn.className = 'btn btn-accent btn-sm'; hbBtn.textContent = 'Buy 3 Boards (250 🪙)';
  hbBtn.onclick = () => {
    if (save.coins < 250) { showToast('Need 250 coins!'); return; }
    audio.playCoin(3); save.coins -= 250; save.hoverboards += 3;
    writeSave(save); renderShop(); syncMenuStats(); showToast('🛹 +3 Hoverboards purchased!');
  };
  hbCard.appendChild(hbBtn); grid.appendChild(hbCard);

  Object.keys(POWERUP_META).forEach(k => {
    const m = POWERUP_META[k];
    const lv = save.powerupLevels[k] || 1;
    const cost = lv * 350;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-title">${m.ico} ${m.name} (Lv.${lv}/5)</div><div class="card-sub">${m.desc}<br>Duration: <b>${m.baseDur + (lv - 1) * 2}s</b></div>`;
    const btn = document.createElement('button');
    btn.className = 'btn btn-glass btn-sm';
    if (lv >= 5) { btn.textContent = 'MAX LEVEL'; btn.disabled = true; }
    else {
      btn.textContent = `Upgrade (${cost} 🪙)`;
      btn.onclick = () => {
        if (save.coins < cost) { showToast(`Need ${cost} coins!`); return; }
        audio.playPowerup(); save.coins -= cost; save.powerupLevels[k] = lv + 1;
        writeSave(save); renderShop(); syncMenuStats(); showToast(`${m.ico} ${m.name} upgraded to Lv.${lv + 1}!`);
      };
    }
    card.appendChild(btn); grid.appendChild(card);
  });
}

let activeMTab = 'daily';
function renderMissions() {
  const list = document.getElementById('missions-list');
  list.innerHTML = '';
  const items = activeMTab === 'daily' ? save.missions : save.achievements;
  items.forEach(item => {
    const ready = !item.claimed && item.prog >= item.target;
    const row = document.createElement('div');
    row.className = 'card'; row.style.flexDirection = 'row'; row.style.justifyContent = 'space-between'; row.style.alignItems = 'center';
    row.innerHTML = `<div><div class="card-title">${item.title}</div><div class="card-sub">${item.desc} • Progress: <b>${Math.floor(item.prog)}/${item.target}</b></div></div>`;
    const btn = document.createElement('button');
    btn.className = `btn btn-sm ${ready ? 'btn-play' : 'btn-glass'}`;
    btn.textContent = item.claimed ? 'Claimed ✓' : ready ? `Claim +${item.reward} 🪙` : `${item.reward} 🪙`;
    btn.disabled = !ready;
    btn.onclick = () => {
      audio.playLevelComplete(); item.claimed = true; save.coins += item.reward;
      writeSave(save); renderMissions(); syncMenuStats(); showToast(`🎁 Claimed +${item.reward} Coins!`);
    };
    row.appendChild(btn); list.appendChild(row);
  });
}

function renderDaily() {
  const grid = document.getElementById('daily-grid');
  grid.innerHTML = '';
  const today = new Date().toISOString().slice(0, 10);
  const canClaim = save.daily.lastDate !== today;
  const nextIdx = save.daily.streak % 7;
  DAILY_REWARDS.forEach((d, idx) => {
    const el = document.createElement('div');
    el.className = `daily-day ${idx < nextIdx ? 'claimed' : ''} ${(idx === nextIdx && canClaim) ? 'current' : ''}`;
    el.innerHTML = `<div style="font-weight:800;color:var(--accent);">Day ${d.day}</div><div style="font-size:1.5rem;">${idx === 6 ? '👑' : '🎁'}</div><div style="font-size:0.75rem;font-weight:700;">${d.label}</div>`;
    grid.appendChild(el);
  });
  const btn = document.getElementById('btn-claim-daily');
  btn.disabled = !canClaim;
  btn.textContent = canClaim ? `Claim Day ${nextIdx + 1} Reward` : 'Already Claimed Today ✓';
}

function renderLeaderboard() {
  const list = document.getElementById('leaderboard-list');
  list.innerHTML = '';
  save.leaderboard.forEach((entry, i) => {
    const row = document.createElement('div');
    row.className = 'card'; row.style.flexDirection = 'row'; row.style.justifyContent = 'space-between'; row.style.alignItems = 'center';
    row.innerHTML = `<div><div class="card-title">#${i + 1} ${entry.name}</div><div class="card-sub">${entry.world} • ${entry.dist}m</div></div><div style="font-size:1.15rem;font-weight:900;color:var(--primary);">${entry.score.toLocaleString()}</div>`;
    list.appendChild(row);
  });
}

function pauseGame() {
  if (gameState !== 'PLAYING') return;
  gameState = 'PAUSED';
  document.getElementById('pause-world-info').textContent = `World ${activeWorld.id}: ${activeWorld.name}`;
  showScreen('pause-screen');
}
function resumeGame() {
  if (gameState !== 'PAUSED') return;
  gameState = 'PLAYING'; showScreen('hud-screen');
}

document.getElementById('btn-play').onclick = () => { audio.playClick(); startRun(save.selectedLevel); };
document.getElementById('btn-pause').onclick = () => { audio.playClick(); pauseGame(); };
document.getElementById('btn-resume').onclick = () => { audio.playClick(); resumeGame(); };
document.getElementById('btn-restart-pause').onclick = () => { audio.playClick(); startRun(save.selectedLevel); };
document.getElementById('btn-quit-pause').onclick = () => { audio.playClick(); audio.stopMusic(); gameState = 'MENU'; showScreen('main-menu'); };
document.getElementById('btn-settings-pause').onclick = () => { audio.playClick(); showScreen('settings-screen'); };
document.getElementById('btn-settings-menu').onclick = () => { audio.playClick(); showScreen('settings-screen'); };
document.getElementById('btn-retry').onclick = () => { audio.playClick(); startRun(save.selectedLevel); };
document.getElementById('btn-go-menu').onclick = () => { audio.playClick(); gameState = 'MENU'; showScreen('main-menu'); };
document.getElementById('btn-next-level').onclick = () => { audio.playClick(); startRun(Math.min(20, save.selectedLevel + 1)); };
document.getElementById('btn-continue-endless').onclick = () => {
  audio.playClick(); run.endless = true; gameState = 'PLAYING'; showScreen('hud-screen'); audio.startMusic(save.selectedLevel);
};
document.getElementById('btn-lc-menu').onclick = () => { audio.playClick(); gameState = 'MENU'; showScreen('main-menu'); };
document.getElementById('btn-use-board').onclick = () => useManualHoverboard();

document.querySelectorAll('[data-open]').forEach(btn => {
  btn.onclick = () => {
    audio.playClick();
    const target = btn.getAttribute('data-open');
    if (target === 'worlds-screen') renderWorlds();
    if (target === 'chars-screen') renderChars();
    if (target === 'shop-screen') renderShop();
    if (target === 'missions-screen') renderMissions();
    if (target === 'daily-screen') renderDaily();
    if (target === 'leaderboard-screen') renderLeaderboard();
    showScreen(target);
  };
});

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => { audio.playClick(); showScreen(gameState === 'PAUSED' ? 'pause-screen' : 'main-menu'); };
});

document.querySelectorAll('[data-mtab]').forEach(btn => {
  btn.onclick = () => {
    audio.playClick(); activeMTab = btn.getAttribute('data-mtab');
    document.querySelectorAll('[data-mtab]').forEach(b => b.classList.toggle('active', b === btn));
    renderMissions();
  };
});

document.getElementById('btn-claim-daily').onclick = () => {
  const today = new Date().toISOString().slice(0, 10);
  if (save.daily.lastDate === today) return;
  const reward = DAILY_REWARDS[save.daily.streak % 7];
  save.coins += reward.coins; save.hoverboards += reward.boards;
  save.daily.lastDate = today; save.daily.streak++;
  writeSave(save); audio.playLevelComplete(); renderDaily(); syncMenuStats();
  showToast(`🎁 Claimed ${reward.label}!`);
};

function toggleMute() {
  audio.init(); save.settings.muted = !save.settings.muted; audio.applyVolumes(); writeSave(save);
  document.getElementById('set-mute-btn').textContent = save.settings.muted ? 'On' : 'Off';
  syncMenuStats();
}
document.getElementById('btn-mute-menu').onclick = toggleMute;
document.getElementById('btn-mute-hud').onclick = toggleMute;
document.getElementById('set-mute-btn').onclick = toggleMute;

document.getElementById('set-music').value = save.settings.musicVol;
document.getElementById('set-music').oninput = (e) => { audio.init(); save.settings.musicVol = parseFloat(e.target.value); audio.applyVolumes(); writeSave(save); };
document.getElementById('set-sfx').value = save.settings.sfxVol;
document.getElementById('set-sfx').oninput = (e) => { audio.init(); save.settings.sfxVol = parseFloat(e.target.value); audio.applyVolumes(); writeSave(save); };
document.getElementById('set-quality-btn').textContent = save.settings.quality === 'high' ? 'High' : 'Low';
document.getElementById('set-quality-btn').onclick = (e) => {
  save.settings.quality = save.settings.quality === 'high' ? 'low' : 'high';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, save.settings.quality === 'high' ? 2 : 1));
  renderer.shadowMap.enabled = save.settings.quality === 'high';
  e.target.textContent = save.settings.quality === 'high' ? 'High' : 'Low';
  writeSave(save);
};
document.getElementById('set-shake-btn').textContent = save.settings.shake ? 'On' : 'Off';
document.getElementById('set-shake-btn').onclick = (e) => { save.settings.shake = !save.settings.shake; e.target.textContent = save.settings.shake ? 'On' : 'Off'; writeSave(save); };
document.getElementById('btn-reset-save').onclick = () => {
  save = defaultSave(); writeSave(save); applyWorldTheme(1); rebuildPlayerMesh(); syncMenuStats();
  showToast('Save data reset.'); showScreen('main-menu');
};

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.onload = () => {
  applyWorldTheme(save.selectedLevel);
  const bar = document.getElementById('load-bar');
  const txt = document.getElementById('load-text');
  let p = 0;
  const boot = setInterval(() => {
    p += 25; bar.style.width = `${p}%`;
    if (p === 50) txt.textContent = 'Building 20 3D Worlds...';
    if (p === 75) txt.textContent = 'Synthesizing Audio & Runners...';
    if (p >= 100) { clearInterval(boot); gameState = 'MENU'; showScreen('main-menu'); requestAnimationFrame(animate); }
  }, 160);
};
