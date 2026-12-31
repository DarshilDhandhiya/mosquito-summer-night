import * as THREE from 'three';
import { createGlowSpriteTexture, createZzzTexture } from './textures.js';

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
    glasses = false,
    drowsy = false,
    hasPhone = false,
    hasDrink = false,
    legsExtended = true,
    sleepingInBed = false,
    biteOffset,
    biteLabel,
    drinkRate,
    awarenessRate,
    reactionTime,
  } = config;

  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.86 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor || 0x292524, roughness: 0.85 });

  let headPivot = new THREE.Group();
  let leftArm = new THREE.Group();
  let torso = new THREE.Group();
  const brows = [];
  const eyelids = [];

  if (sleepingInBed) {
    // Maya lying tucked under the comforter with her warm bare foot poking out!
    const lyingBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.0, 8, 12), shirtMat);
    lyingBody.rotation.x = Math.PI / 2;
    lyingBody.position.set(0, 0.62, 0.1);
    torso.add(lyingBody);
    group.add(torso);

    headPivot.position.set(0, 0.78, -0.78);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
    head.scale.set(0.92, 1.04, 0.96);
    headPivot.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.02, -0.04);
    hair.rotation.x = -0.35;
    headPivot.add(hair);

    // Closed peaceful eyes
    const lidMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    [-0.068, 0.068].forEach((ex) => {
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.012), lidMat);
      lid.position.set(ex, 0.03, 0.19);
      headPivot.add(lid);
    });
    group.add(headPivot);

    // Famous bare foot sticking straight out from the end of the blanket!
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.34, 6, 10), skinMat);
    leg.rotation.x = Math.PI * 0.42;
    leg.position.set(0.32, 0.66, 1.15);
    group.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skinMat);
    foot.scale.set(0.85, 1.35, 0.62);
    foot.position.set(0.32, 0.74, 1.38);
    group.add(foot);
  } else {
    // Neck + sculpted shoulders + torso
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.1, 0.18, 12), skinMat);
    neck.position.set(0, 1.24, -0.04);
    group.add(neck);

    const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 10, 14), shirtMat);
    torsoMesh.position.set(0, 0.88, 0);
    torsoMesh.rotation.x = -0.14;
    torsoMesh.castShadow = true;
    torso.add(torsoMesh);
    group.add(torso);

    // Legs & feet
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.62, 8, 12), pantsMat);
      if (legsExtended) {
        leg.rotation.x = Math.PI * 0.46;
        leg.position.set(lx, 0.56, 0.48);
      } else {
        leg.rotation.x = Math.PI * 0.16;
        leg.position.set(lx, 0.38, 0.34);
      }
      leg.castShadow = true;
      group.add(leg);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), skinMat);
      foot.scale.set(0.88, 0.62, 1.45);
      foot.position.set(lx, legsExtended ? 0.52 : 0.1, legsExtended ? 0.88 : 0.48);
      group.add(foot);
    });

    // Head & expressive face
    headPivot.position.set(0, 1.42, -0.05);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 16), skinMat);
    head.scale.set(0.92, 1.06, 0.96);
    head.castShadow = true;
    headPivot.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.066, 0.066].forEach((ex, bi) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), eyeMat);
      eye.position.set(ex, 0.015, 0.185);
      headPivot.add(eye);
      // Eyelid mesh for natural periodic blinking!
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.036, 0.016), skinMat);
      lid.position.set(ex, 0.034, 0.188);
      lid.scale.y = 0.05;
      headPivot.add(lid);
      eyelids.push(lid);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.014, 0.014), hairMat);
      brow.position.set(ex, 0.058, 0.188);
      headPivot.add(brow);
      brows.push({ mesh: brow, side: bi === 0 ? -1 : 1 });
    });

    // Nose, subtle mouth, ears
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skinMat);
    nose.scale.set(0.85, 1.15, 1.1);
    nose.position.set(0, -0.02, 0.195);
    headPivot.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x7c2d12 }));
    mouth.position.set(0, -0.078, 0.182);
    headPivot.add(mouth);
    [-0.19, 0.19].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), skinMat);
      ear.scale.set(0.45, 0.9, 0.72);
      ear.position.set(ex, 0.0, 0.0);
      headPivot.add(ear);
    });

    if (glasses) {
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.85, roughness: 0.18 });
      [-0.068, 0.068].forEach((gx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 6, 18), rimMat);
        rim.position.set(gx, 0.014, 0.196);
        headPivot.add(rim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.007, 0.007), rimMat);
      bridge.position.set(0, 0.018, 0.196);
      headPivot.add(bridge);
    }

    if (!bald) {
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.208, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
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
      const fringe = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.032, 6, 16, Math.PI * 1.15), hairMat);
      fringe.position.set(0, 0.01, -0.04);
      fringe.rotation.x = Math.PI / 2;
      fringe.rotation.z = -Math.PI * 0.07;
      headPivot.add(fringe);
    }
    group.add(headPivot);

    // Rounded shoulders connecting arms smoothly to torso + shirtsleeves + wrists
    [-0.27, 0.27].forEach((sx) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), shirtMat);
      shoulder.position.set(sx, 1.07, 0.01);
      shoulder.castShadow = true;
      group.add(shoulder);
    });

    // Arms + subtle hand spheres + optional phone / backyard cold drink
    const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.44, 8, 10), skinMat);
    lArmMesh.position.set(-0.3, 0.85, 0.14);
    lArmMesh.rotation.set(hasPhone ? 1.1 : 0.72, 0, -0.18);
    lArmMesh.castShadow = true;
    leftArm.add(lArmMesh);
    group.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.44, 8, 10), skinMat);
    rightArm.position.set(0.3, 0.85, 0.14);
    rightArm.rotation.set(hasPhone || hasDrink ? 1.05 : 0.72, 0, 0.18);
    rightArm.castShadow = true;
    group.add(rightArm);

    if (hasPhone) {
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.016), new THREE.MeshBasicMaterial({ color: 0x93c5fd }));
      phone.position.set(0, 0.94, 0.42);
      phone.rotation.x = -0.35;
      group.add(phone);
      const pLight = new THREE.PointLight(0x93c5fd, 0.45, 2.5);
      pLight.position.set(0, 1.05, 0.42);
      group.add(pLight);
    }
    if (hasDrink) {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.7, roughness: 0.2 })
      );
      can.position.set(0.32, 0.94, 0.36);
      group.add(can);
    }
  }

  // Glowing bite-mark irritation spot
  const biteGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0, depthWrite: false });
  const biteSpot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), biteGlowMat);
  biteSpot.position.copy(biteOffset);
  group.add(biteSpot);

  // Breath CO2 sprites
  const breathSprites = [];
  const warmTex = createGlowSpriteTexture('rgba(251, 191, 36, 1)');
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmTex, transparent: true, opacity: 0, depthWrite: false }));
    sp.position.set(biteOffset.x, biteOffset.y + 0.25 + i * 0.3, biteOffset.z + 0.1);
    sp.scale.setScalar(0.65);
    group.add(sp);
    breathSprites.push({ sprite: sp, phase: i * 0.9 });
  }

  // Floating "z" snores for drowsy characters
  const zSprites = [];
  if (drowsy) {
    const zTex = createZzzTexture();
    for (let i = 0; i < 3; i++) {
      const zSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: 0.75, depthWrite: false }));
      zSp.position.set(0.16 + i * 0.08, (sleepingInBed ? 1.0 : 1.55) + i * 0.18, sleepingInBed ? -0.68 : 0.12);
      zSp.scale.setScalar(0.16 + i * 0.04);
      group.add(zSp);
      zSprites.push({ sprite: zSp, phase: i * 0.65, baseY: sleepingInBed ? 1.0 : 1.58, baseZ: sleepingInBed ? -0.68 : 0.12 });
    }
  }

  const localAnchor = biteOffset.clone();

  return {
    id,
    name,
    shoutLine,
    biteLabel,
    group,
    headPivot,
    leftArm,
    torso,
    brows,
    eyelids,
    zSprites,
    drowsy,
    sleepingInBed,
    biteGlowMat,
    breathSprites,
    localAnchor,
    drinkRate,
    awarenessRate,
    reactionTime,
    awareness: 0,
    irritation: 0,
    slapCooldown: 0,
    getBiteWorldPos(out = new THREE.Vector3()) {
      out.copy(localAnchor);
      return group.localToWorld(out);
    },
    getHeadWorldPos(out = new THREE.Vector3()) {
      out.set(0, sleepingInBed ? 1.05 : 1.55, sleepingInBed ? -0.68 : -0.02);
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
      position: new THREE.Vector3(1.15, 0.02, 2.0),
      rotationY: -Math.PI / 2,
      skinColor: 0xe6b99a,
      shirtColor: 0xd6d3d1,
      pantsColor: 0x334155,
      hairColor: 0x9ca3af,
      bald: true,
      glasses: true,
      drowsy: true,
      legsExtended: true,
      biteOffset: new THREE.Vector3(0, 1.48, -0.14),
      biteLabel: 'BALD HEAD',
      drinkRate: 0.44,
      awarenessRate: 0.25,
      reactionTime: 1.15,
    }),
    createHumanNPC({
      id: 'aunty',
      name: 'AUNTY',
      shoutLine: 'Eek! Something just bit me!',
      position: new THREE.Vector3(1.2, 0.02, 0.6),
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
      position: new THREE.Vector3(1.18, 0.02, -0.82),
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
      position: new THREE.Vector3(-2.12, 0.08, -2.74),
      rotationY: 0.52,
      skinColor: 0xdcae8e,
      shirtColor: 0x475569,
      pantsColor: 0x292524,
      hairColor: 0x374151,
      drowsy: true,
      legsExtended: false,
      biteOffset: new THREE.Vector3(-0.32, 0.95, 0.14),
      biteLabel: 'SLEEPY ARM',
      drinkRate: 0.62,
      awarenessRate: 0.16,
      reactionTime: 1.35,
    }),
    createHumanNPC({
      id: 'maya',
      name: 'MAYA',
      shoutLine: 'Hey!! Who just bit my foot?!',
      position: new THREE.Vector3(-4.8, 0.02, -10.8),
      rotationY: 0,
      skinColor: 0xe3b191,
      shirtColor: 0xf472b6,
      pantsColor: 0x1e293b,
      hairColor: 0x3f2418,
      drowsy: true,
      sleepingInBed: true,
      biteOffset: new THREE.Vector3(0.32, 0.8, 1.38),
      biteLabel: 'BARE FOOT',
      drinkRate: 0.72,
      awarenessRate: 0.15,
      reactionTime: 1.4,
    }),
    createHumanNPC({
      id: 'dad',
      name: 'DAD',
      shoutLine: 'Not on my patio, little guy!',
      position: new THREE.Vector3(-5.8, 0.08, 9.75),
      rotationY: 0.52,
      skinColor: 0xdba888,
      shirtColor: 0x2563eb,
      pantsColor: 0x374151,
      hairColor: 0x2f251e,
      hasDrink: true,
      legsExtended: true,
      biteOffset: new THREE.Vector3(-0.32, 0.98, 0.14),
      biteLabel: 'PATIO ARM',
      drinkRate: 0.52,
      awarenessRate: 0.28,
      reactionTime: 1.05,
    }),
  ];

  npcs.forEach((npc) => scene.add(npc.group));

  // Giant 3D slapping hand
  const handGroup = new THREE.Group();
  handGroup.visible = false;
  const handMat = new THREE.MeshStandardMaterial({ color: 0xe2ad89, roughness: 0.6 });
  handGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.09), handMat));
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 8), handMat);
    f.position.set(-0.14 + i * 0.095, 0.35, 0);
    handGroup.add(f);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 6, 8), handMat);
  thumb.position.set(-0.27, 0.06, 0.02);
  thumb.rotation.z = 0.68;
  handGroup.add(thumb);
  scene.add(handGroup);

  const updateNPCs = (t, dt, { breathMode, feverish }) => {
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      const breathSpeed = feverish ? 2.8 : 1.5;
      npc.torso.scale.set(1 + Math.sin(t * breathSpeed + i) * 0.024, 1, 1 + Math.sin(t * breathSpeed + i) * 0.028);

      if (!npc.sleepingInBed) {
        const fidget = npc.id === 'kid' ? 0.24 : feverish ? 0.2 : 0.08;
        npc.headPivot.rotation.y = Math.sin(t * (0.9 + i * 0.23) + i) * fidget;
        npc.headPivot.rotation.x = Math.cos(t * 0.7 + i) * 0.06;
        if (npc.awareness > 0.4) {
          npc.leftArm.rotation.x = Math.sin(t * 14) * 0.2;
        }
      }

      for (const br of npc.brows) {
        br.mesh.rotation.z = br.side * npc.awareness * -0.44;
      }

      // Natural periodic eyelid blinking on awake characters
      if (npc.eyelids.length) {
        const blinkCycle = (t * 0.31 + i * 1.73) % 1.0;
        const blinking = blinkCycle > 0.96 || (npc.drowsy && npc.awareness < 0.3 && blinkCycle > 0.65);
        for (const lid of npc.eyelids) {
          lid.scale.y += ((blinking ? 1.05 : 0.05) - lid.scale.y) * 0.38;
        }
      }

      if (npc.zSprites.length) {
        const asleep = !feverish && npc.awareness < 0.35;
        for (const z of npc.zSprites) {
          const cycle = ((t * 0.65 + z.phase) % 1.8) / 1.8;
          z.sprite.position.y = z.baseY + cycle * 0.6;
          z.sprite.position.x = 0.14 + Math.sin(t * 2 + z.phase) * 0.08 + cycle * 0.14;
          z.sprite.position.z = z.baseZ;
          z.sprite.material.opacity = asleep ? Math.sin(cycle * Math.PI) * 0.85 : 0;
        }
      }

      npc.biteGlowMat.opacity = npc.irritation * (0.48 + Math.sin(t * 5) * 0.12);
      if (npc.slapCooldown > 0) npc.slapCooldown -= dt;

      for (const b of npc.breathSprites) {
        const cycle = ((t * 0.48 + b.phase) % 1.6) / 1.6;
        b.sprite.position.y = npc.localAnchor.y + 0.18 + cycle * 1.1;
        b.sprite.position.x = npc.localAnchor.x + Math.sin(t * 1.2 + b.phase) * 0.18;
        b.sprite.material.opacity = breathMode
          ? Math.sin(cycle * Math.PI) * 0.72
          : npc.irritation > 0.2
            ? Math.sin(cycle * Math.PI) * 0.24
            : 0;
        b.sprite.scale.setScalar(breathMode ? 0.48 + cycle * 0.56 : 0.35);
      }
    }
  };

  return { npcs, handGroup, updateNPCs };
}
