import * as THREE from 'three';
import { createGlowSpriteTexture } from './textures.js';

function createHumanNPC(config) {
  const {
    id,
    name,
    shoutLine,
    position,
    rotationY,
    skinColor,
    shirtColor,
    pantsColor,
    hairColor,
    bald = false,
    ponytail = false,
    hasPhone = false,
    legsExtended = true,
    biteOffset,
    biteLabel,
    drinkRate,
    awarenessRate,
    reactionTime,
  } = config;

  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor || 0x292524, roughness: 0.88 });

  // Torso (slightly reclined seated posture)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 8, 12), shirtMat);
  torso.position.set(0, 0.88, 0);
  torso.rotation.x = -0.14;
  torso.castShadow = true;
  group.add(torso);

  // Legs
  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.62, 6, 10), pantsMat);
    if (legsExtended) {
      // Hilarious stiffly stretched horizontal couch legs inspired by the video!
      leg.rotation.x = Math.PI * 0.46;
      leg.position.set(lx, 0.56, 0.48);
    } else {
      leg.rotation.x = Math.PI * 0.16;
      leg.position.set(lx, 0.38, 0.34);
    }
    group.add(leg);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), skinMat);
    foot.scale.set(0.88, 0.65, 1.45);
    foot.position.set(lx, legsExtended ? 0.52 : 0.1, legsExtended ? 0.88 : 0.48);
    group.add(foot);
  });

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.38, -0.06);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), skinMat);
  head.scale.set(0.92, 1.06, 0.96);
  head.castShadow = true;
  headPivot.add(head);

  // Eyes (facing +Z locally)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  [-0.066, 0.066].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.015, 0.185);
    headPivot.add(eye);
  });

  if (!bald) {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.208, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
      hairMat
    );
    hairCap.position.set(0, 0.052, -0.02);
    headPivot.add(hairCap);

    if (ponytail) {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 6, 8), hairMat);
      tail.position.set(0, -0.04, -0.23);
      tail.rotation.x = 0.45;
      headPivot.add(tail);
    }
  } else {
    // Subtle rim of gray hair around back/sides for Grandpa
    const fringe = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.032, 6, 16, Math.PI * 1.15), hairMat);
    fringe.position.set(0, 0.01, -0.04);
    fringe.rotation.x = Math.PI / 2;
    fringe.rotation.z = -Math.PI * 0.07;
    headPivot.add(fringe);
  }
  group.add(headPivot);

  // Arms
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.42, 6, 10), skinMat);
  leftArm.position.set(-0.31, 0.86, 0.14);
  leftArm.rotation.set(hasPhone ? 1.1 : 0.72, 0, -0.18);
  group.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.42, 6, 10), skinMat);
  rightArm.position.set(0.31, 0.86, 0.14);
  rightArm.rotation.set(hasPhone ? 1.1 : 0.72, 0, 0.18);
  group.add(rightArm);

  if (hasPhone) {
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.18, 0.016),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd })
    );
    phone.position.set(0, 0.94, 0.42);
    phone.rotation.x = -0.35;
    group.add(phone);
  }

  // Glowing bite-mark irritation spot (appears as player feeds)
  const biteGlowMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const biteSpot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), biteGlowMat);
  biteSpot.position.copy(biteOffset);
  group.add(biteSpot);

  // Warm-skin & CO2 breath scent rings (illuminated in Follow Breath mode)
  const breathSprites = [];
  const warmTex = createGlowSpriteTexture('rgba(251, 191, 36, 1)');
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    sp.position.set(biteOffset.x, biteOffset.y + 0.25 + i * 0.3, biteOffset.z + 0.1);
    sp.scale.setScalar(0.65);
    group.add(sp);
    breathSprites.push({ sprite: sp, phase: i * 0.9 });
  }

  // Target anchor marker (world space computed dynamically)
  const localAnchor = biteOffset.clone();

  return {
    id,
    name,
    shoutLine,
    biteLabel,
    group,
    headPivot,
    leftArm,
    rightArm,
    torso,
    biteGlowMat,
    breathSprites,
    localAnchor,
    drinkRate,
    awarenessRate,
    reactionTime,
    awareness: 0, // 0..1
    irritation: 0, // visual redness on bite spot
    warningActive: false,
    warningTimer: 0,
    slapCooldown: 0,
    getBiteWorldPos(out = new THREE.Vector3()) {
      out.copy(localAnchor);
      return group.localToWorld(out);
    },
    getHeadWorldPos(out = new THREE.Vector3()) {
      out.set(0, 1.52, -0.02);
      return group.localToWorld(out);
    },
  };
}

export function createCharacters(scene) {
  const npcs = [
    createHumanNPC({
      id: 'grandpa',
      name: 'GRANDPA',
      shoutLine: "Huh? What? Who's there?",
      position: new THREE.Vector3(1.15, 0.02, 1.9),
      rotationY: -Math.PI / 2,
      skinColor: 0xe6b99a,
      shirtColor: 0xd6d3d1,
      pantsColor: 0x334155,
      hairColor: 0x9ca3af,
      bald: true,
      legsExtended: true,
      biteOffset: new THREE.Vector3(0, 1.44, -0.14),
      biteLabel: 'BALD HEAD',
      drinkRate: 0.44,
      awarenessRate: 0.25,
      reactionTime: 1.15,
    }),
    createHumanNPC({
      id: 'aunty',
      name: 'AUNTY',
      shoutLine: 'Eek! Something just bit me!',
      position: new THREE.Vector3(1.22, 0.02, 0.55),
      rotationY: -Math.PI / 2,
      skinColor: 0xd9a17f,
      shirtColor: 0x14b8a6,
      pantsColor: 0x1f2937,
      hairColor: 0x5b3a29,
      ponytail: true,
      legsExtended: true,
      biteOffset: new THREE.Vector3(-0.34, 0.96, 0.08),
      biteLabel: 'WARM ARM',
      drinkRate: 0.48,
      awarenessRate: 0.31,
      reactionTime: 0.98,
    }),
    createHumanNPC({
      id: 'kid',
      name: 'MARCUS',
      shoutLine: 'Bro! A mosquito just got my shoulder!',
      position: new THREE.Vector3(1.18, 0.02, -0.78),
      rotationY: -Math.PI / 2 + 0.25,
      skinColor: 0xd19471,
      shirtColor: 0x991b1b,
      pantsColor: 0x1e293b,
      hairColor: 0x1c1917,
      hasPhone: true,
      legsExtended: true,
      biteOffset: new THREE.Vector3(0.32, 1.02, 0.04),
      biteLabel: 'SHOULDER',
      drinkRate: 0.54,
      awarenessRate: 0.38,
      reactionTime: 0.85,
    }),
    createHumanNPC({
      id: 'armchair',
      name: 'UNCLE',
      shoutLine: 'Turn the lights on! Get that thing!',
      position: new THREE.Vector3(3.68, 0.02, -2.28),
      rotationY: -Math.PI / 2 - 0.55,
      skinColor: 0xdcae8e,
      shirtColor: 0x475569,
      pantsColor: 0x292524,
      hairColor: 0x374151,
      legsExtended: false,
      biteOffset: new THREE.Vector3(-0.32, 0.95, 0.14),
      biteLabel: 'SLEEPY ARM',
      drinkRate: 0.62,
      awarenessRate: 0.16,
      reactionTime: 1.35,
    }),
  ];

  npcs.forEach((npc) => scene.add(npc.group));

  // Giant 3D slapping hand attached near camera when an NPC swings
  const handGroup = new THREE.Group();
  handGroup.visible = false;
  const handMat = new THREE.MeshStandardMaterial({ color: 0xe2ad89, roughness: 0.65 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.09), handMat);
  handGroup.add(palm);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 5, 8), handMat);
    f.position.set(-0.14 + i * 0.095, 0.35, 0);
    handGroup.add(f);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 5, 8), handMat);
  thumb.position.set(-0.27, 0.06, 0.02);
  thumb.rotation.z = 0.68;
  handGroup.add(thumb);
  scene.add(handGroup);

  const updateNPCs = (t, dt, { breathMode, feverish }) => {
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      // Breathing motion & casual idle fidgeting
      const breathSpeed = feverish ? 2.8 : 1.5;
      npc.torso.scale.set(
        1 + Math.sin(t * breathSpeed + i) * 0.025,
        1,
        1 + Math.sin(t * breathSpeed + i) * 0.03
      );
      const fidget = npc.id === 'kid' ? 0.24 : feverish ? 0.2 : 0.08;
      npc.headPivot.rotation.y = Math.sin(t * (0.9 + i * 0.23) + i) * fidget;
      npc.headPivot.rotation.x = Math.cos(t * 0.7 + i) * 0.06;

      // Scratching motion when awareness rises
      if (npc.awareness > 0.4) {
        const scratchWave = Math.sin(t * 14) * 0.22;
        npc.leftArm.rotation.x = 0.9 + scratchWave;
      } else if (npc.id === 'kid') {
        npc.leftArm.rotation.x = 1.1 + Math.sin(t * 2) * 0.04;
      }

      // Cool down awareness & irritation smoothly when left alone
      npc.biteGlowMat.opacity = npc.irritation * (0.45 + Math.sin(t * 5) * 0.12);
      if (npc.slapCooldown > 0) npc.slapCooldown -= dt;

      // CO2 breath ribbons glow brightly when holding R / Right Click
      for (const b of npc.breathSprites) {
        const cycle = ((t * 0.48 + b.phase) % 1.6) / 1.6;
        b.sprite.position.y = npc.localAnchor.y + 0.18 + cycle * 1.1;
        b.sprite.position.x = npc.localAnchor.x + Math.sin(t * 1.2 + b.phase) * 0.18;
        b.sprite.material.opacity = breathMode
          ? Math.sin(cycle * Math.PI) * 0.68
          : npc.irritation > 0.2
            ? Math.sin(cycle * Math.PI) * 0.24
            : 0;
        b.sprite.scale.setScalar(breathMode ? 0.45 + cycle * 0.55 : 0.35);
      }
    }
  };

  return { npcs, handGroup, updateNPCs };
}
