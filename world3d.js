import { LANE_X, CHUNK_LEN, CHUNK_COUNT, WORLDS, CHARACTERS, POWERUP_META } from './config.js';

const THREE = window.THREE;

export const boxGeo = new THREE.BoxGeometry(1, 1, 1);
export const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
export const sphGeo = new THREE.SphereGeometry(1, 12, 10);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffbe0b, metalness: 0.75, roughness: 0.2, emissive: 0xd97706, emissiveIntensity: 0.25 });
const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14);

export function createRunnerMesh(charId, skinId) {
  const charCfg = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];
  const skin = charCfg.skins.find(s => s.id === skinId) || charCfg.skins[0];
  const root = new THREE.Group();

  const matBody = new THREE.MeshStandardMaterial({ color: skin.body, roughness: 0.45 });
  const matAccent = new THREE.MeshStandardMaterial({ color: skin.accent, roughness: 0.35, emissive: skin.accent, emissiveIntensity: 0.15 });
  const matPants = new THREE.MeshStandardMaterial({ color: skin.pants, roughness: 0.6 });
  const matSkin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.5 });
  const matHat = new THREE.MeshStandardMaterial({ color: skin.hat, roughness: 0.4 });
  const matShoe = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 1.05;
  root.add(bodyGroup);

  const torso = new THREE.Mesh(boxGeo, matBody);
  torso.scale.set(0.68, 0.78, 0.38); torso.position.y = 0.25; torso.castShadow = true;
  bodyGroup.add(torso);

  const pack = new THREE.Mesh(boxGeo, matAccent);
  pack.scale.set(0.46, 0.52, 0.22); pack.position.set(0, 0.28, 0.26);
  bodyGroup.add(pack);

  const head = new THREE.Mesh(sphGeo, matSkin);
  head.scale.set(0.28, 0.3, 0.28); head.position.y = 0.88; head.castShadow = true;
  bodyGroup.add(head);

  const cap = new THREE.Mesh(sphGeo, matHat);
  cap.scale.set(0.31, 0.22, 0.31); cap.position.set(0, 0.98, 0);
  bodyGroup.add(cap);

  const visor = new THREE.Mesh(boxGeo, matAccent);
  visor.scale.set(0.36, 0.08, 0.24); visor.position.set(0, 0.94, -0.22);
  bodyGroup.add(visor);

  const armL = new THREE.Group();
  armL.position.set(-0.46, 0.55, 0);
  const armLMesh = new THREE.Mesh(boxGeo, matBody);
  armLMesh.scale.set(0.2, 0.62, 0.2); armLMesh.position.y = -0.26; armLMesh.castShadow = true;
  armL.add(armLMesh); bodyGroup.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.46, 0.55, 0);
  const armRMesh = new THREE.Mesh(boxGeo, matBody);
  armRMesh.scale.set(0.2, 0.62, 0.2); armRMesh.position.y = -0.26; armRMesh.castShadow = true;
  armR.add(armRMesh); bodyGroup.add(armR);

  const legL = new THREE.Group();
  legL.position.set(-0.18, -0.1, 0);
  const legLMesh = new THREE.Mesh(boxGeo, matPants);
  legLMesh.scale.set(0.24, 0.72, 0.24); legLMesh.position.y = -0.35; legLMesh.castShadow = true;
  const shoeL = new THREE.Mesh(boxGeo, matShoe);
  shoeL.scale.set(0.26, 0.16, 0.36); shoeL.position.set(0, -0.74, -0.05);
  legL.add(legLMesh, shoeL); bodyGroup.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.18, -0.1, 0);
  const legRMesh = new THREE.Mesh(boxGeo, matPants);
  legRMesh.scale.set(0.24, 0.72, 0.24); legRMesh.position.y = -0.35; legRMesh.castShadow = true;
  const shoeR = new THREE.Mesh(boxGeo, matShoe);
  shoeR.scale.set(0.26, 0.16, 0.36); shoeR.position.set(0, -0.74, -0.05);
  legR.add(legRMesh, shoeR); bodyGroup.add(legR);

  const board = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 0.45 }));
  board.scale.set(0.65, 0.12, 1.85); board.position.set(0, 0.12, 0); board.visible = false;
  root.add(board);

  const shieldSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.28, wireframe: true })
  );
  shieldSphere.position.y = 1.15; shieldSphere.visible = false;
  root.add(shieldSphere);

  const magRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
  );
  magRing.rotation.x = Math.PI / 2; magRing.position.y = 1.1; magRing.visible = false;
  root.add(magRing);

  root.userData = { bodyGroup, armL, armR, legL, legR, board, shieldSphere, magRing };
  return root;
}

export function createGuardMesh() {
  const g = new THREE.Group();
  const matUni = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
  const matCap = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const matSkin = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
  const torso = new THREE.Mesh(boxGeo, matUni);
  torso.scale.set(0.85, 0.9, 0.48); torso.position.y = 1.3; torso.castShadow = true;
  const head = new THREE.Mesh(sphGeo, matSkin);
  head.scale.set(0.32, 0.32, 0.32); head.position.y = 2.02;
  const cap = new THREE.Mesh(boxGeo, matCap);
  cap.scale.set(0.54, 0.18, 0.56); cap.position.y = 2.24;
  const legL = new THREE.Mesh(boxGeo, matCap);
  legL.scale.set(0.28, 0.8, 0.28); legL.position.set(-0.22, 0.45, 0);
  const legR = new THREE.Mesh(boxGeo, matCap);
  legR.scale.set(0.28, 0.8, 0.28); legR.position.set(0.22, 0.45, 0);
  g.add(torso, head, cap, legL, legR);
  g.userData = { legL, legR };
  return g;
}

function buildWorldProp(world, side) {
  const grp = new THREE.Group();
  const p = world.prop;
  if (['city','metro','city_night','nyc','dubai','tokyo','neon','boss'].includes(p)) {
    const h = 8 + Math.random() * 14;
    const col = p === 'dubai' ? 0xfef3c7 : ['neon','tokyo','boss'].includes(p) ? 0x1e1b4b : 0x334155;
    const b = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
    b.scale.set(4.5 + Math.random() * 2, h, 5 + Math.random() * 3);
    b.position.y = h / 2;
    grp.add(b);
    if (world.night || ['neon','tokyo','dubai','boss'].includes(p)) {
      const neonCol = p === 'boss' ? 0xffbe0b : (Math.random() > 0.5 ? 0x00f5d4 : 0xec4899);
      const strip = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: neonCol }));
      strip.scale.set(0.3, h * 0.75, 0.3);
      strip.position.set(-side * 2.3, h * 0.5, 0);
      grp.add(strip);
    }
  } else if (['pine','jungle','palm','haunted'].includes(p)) {
    const trunkCol = p === 'haunted' ? 0x27272a : 0x78350f;
    const trunk = new THREE.Mesh(cylGeo, new THREE.MeshStandardMaterial({ color: trunkCol }));
    trunk.scale.set(0.35, 3.8, 0.35); trunk.position.y = 1.9;
    grp.add(trunk);
    const leafCol = p === 'pine' ? 0xe2e8f0 : p === 'haunted' ? 0x4c1d95 : 0x16a34a;
    const top = new THREE.Mesh(p === 'pine' ? new THREE.ConeGeometry(1.8, 4.5, 7) : sphGeo, new THREE.MeshStandardMaterial({ color: leafCol }));
    if (p !== 'pine') top.scale.set(1.8, 1.5, 1.8);
    top.position.y = 4.4;
    grp.add(top);
  } else if (p === 'cactus') {
    const c = new THREE.Mesh(cylGeo, new THREE.MeshStandardMaterial({ color: 0x15803d }));
    c.scale.set(0.4, 3.6, 0.4); c.position.y = 1.8;
    grp.add(c);
  } else if (['temple','london','paris'].includes(p)) {
    const col = p === 'paris' ? 0xd6d3d1 : p === 'london' ? 0x7f1d1d : 0x78716c;
    const pil = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: col }));
    pil.scale.set(1.6, 7.5, 1.6); pil.position.y = 3.75;
    grp.add(pil);
  } else if (p === 'volcano') {
    const rock = new THREE.Mesh(new THREE.ConeGeometry(3.2, 7, 6), new THREE.MeshStandardMaterial({ color: 0x1c1917 }));
    rock.position.y = 3.5;
    const lava = new THREE.Mesh(sphGeo, new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    lava.scale.set(0.8, 0.8, 0.8); lava.position.y = 6.8;
    grp.add(rock, lava);
  } else if (p === 'coral') {
    const cor = new THREE.Mesh(cylGeo, new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0xf43f5e : 0x2dd4bf }));
    cor.scale.set(0.5, 4.2, 0.5); cor.position.y = 2.1;
    grp.add(cor);
  } else if (p === 'space') {
    const ast = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 }));
    ast.position.y = 3 + Math.random() * 5;
    grp.add(ast);
  } else {
    const pillar = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0x475569 }));
    pillar.scale.set(2, 6, 2); pillar.position.y = 3;
    grp.add(pillar);
  }
  return grp;
}

export function buildChunk(world) {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: world.ground, roughness: 0.9 }));
  ground.scale.set(42, 0.4, CHUNK_LEN); ground.position.y = -0.2; ground.receiveShadow = true;
  g.add(ground);

  const ballast = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: world.track, roughness: 0.85 }));
  ballast.scale.set(11.6, 0.14, CHUNK_LEN); ballast.position.y = 0.04; ballast.receiveShadow = true;
  g.add(ballast);

  const railMat = new THREE.MeshStandardMaterial({ color: world.rail, metalness: 0.7, roughness: 0.3 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 });

  LANE_X.forEach(lx => {
    const r1 = new THREE.Mesh(boxGeo, railMat);
    r1.scale.set(0.14, 0.12, CHUNK_LEN); r1.position.set(lx - 0.85, 0.12, 0);
    const r2 = new THREE.Mesh(boxGeo, railMat);
    r2.scale.set(0.14, 0.12, CHUNK_LEN); r2.position.set(lx + 0.85, 0.12, 0);
    g.add(r1, r2);

    for (let z = -CHUNK_LEN / 2 + 1.2; z < CHUNK_LEN / 2; z += 2.4) {
      const tie = new THREE.Mesh(boxGeo, tieMat);
      tie.scale.set(2.1, 0.08, 0.35); tie.position.set(lx, 0.08, z);
      g.add(tie);
    }
  });

  [-1, 1].forEach(side => {
    const px = side * (8.5 + Math.random() * 5.5);
    const prop = buildWorldProp(world, side);
    prop.position.set(px, 0, (Math.random() - 0.5) * 10);
    g.add(prop);
  });
  return g;
}

export function createCoinMesh(lane, y, zPos) {
  const m = new THREE.Mesh(coinGeo, coinMat);
  m.rotation.z = Math.PI / 2;
  m.position.set(LANE_X[lane], y, zPos);
  return m;
}

export function createPowerupMesh(lane, y, zPos, kind) {
  const meta = POWERUP_META[kind];
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: meta.color, emissive: meta.color, emissiveIntensity: 0.5 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.06, 8, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  g.add(core, ring);
  g.position.set(LANE_X[lane], y, zPos);
  return g;
}

export function createTrainMesh(world, lane, zPos, isMoving) {
  const len = 14 + Math.random() * 6;
  const g = new THREE.Group();
  const body = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: world.trainCol, roughness: 0.35, metalness: 0.25 }));
  body.scale.set(2.35, 3.1, len); body.position.y = 1.75; body.castShadow = true;
  g.add(body);

  const stripe = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: world.trainStripe, emissive: world.trainStripe, emissiveIntensity: 0.2 }));
  stripe.scale.set(2.4, 0.32, len + 0.05); stripe.position.y = 1.5;
  g.add(stripe);

  const win = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
  win.scale.set(1.8, 0.75, 0.12); win.position.set(0, 2.35, len / 2 + 0.02);
  g.add(win);

  if (isMoving) {
    const hlL = new THREE.Mesh(sphGeo, new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    hlL.scale.set(0.22, 0.22, 0.15); hlL.position.set(-0.7, 1.0, len / 2 + 0.06);
    const hlR = hlL.clone(); hlR.position.x = 0.7;
    g.add(hlL, hlR);
  }
  g.position.set(LANE_X[lane], 0, zPos - len / 2);
  return { mesh: g, len, z: g.position.z };
}

export function createBarrierMesh(world, lane, zPos, type) {
  const g = new THREE.Group();
  if (type === 'low_barrier') {
    const bar = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
    bar.scale.set(2.2, 0.95, 0.45); bar.position.y = 0.55; bar.castShadow = true;
    const stripe = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    stripe.scale.set(2.24, 0.22, 0.48); stripe.position.y = 0.75;
    g.add(bar, stripe);
    g.position.set(LANE_X[lane], 0, zPos);
    return { mesh: g, len: 0.6, h: 1.05 };
  }
  if (type === 'high_barrier') {
    const legL = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
    legL.scale.set(0.22, 2.8, 0.22); legL.position.set(-1.1, 1.4, 0);
    const legR = legL.clone(); legR.position.x = 1.1;
    const sign = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.2 }));
    sign.scale.set(2.45, 1.15, 0.35); sign.position.y = 2.25; sign.castShadow = true;
    g.add(legL, legR, sign);
    g.position.set(LANE_X[lane], 0, zPos);
    return { mesh: g, len: 0.5, h: 2.8 };
  }
  const pil = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: world.trainCol, roughness: 0.5 }));
  pil.scale.set(2.1, 3.4, 1.1); pil.position.y = 1.7; pil.castShadow = true;
  g.add(pil);
  g.position.set(LANE_X[lane], 0, zPos);
  return { mesh: g, len: 1.1, h: 3.4 };
}
