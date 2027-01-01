import * as THREE from 'three';
import { createWingTexture } from './textures.js';

// High-detail first-person mosquito view rig with banded Aedes-style legs & iridescent veined wings
export function createMosquitoRig() {
  const group = new THREE.Group();
  const chitinMat = new THREE.MeshStandardMaterial({
    color: 0x1a1715,
    roughness: 0.32,
    metalness: 0.55,
  });
  const silverBandMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.38,
    metalness: 0.45,
  });
  const warmTipMat = new THREE.MeshStandardMaterial({
    color: 0x451a1a,
    emissive: 0x220505,
    roughness: 0.25,
    metalness: 0.35,
  });

  // Central tapered proboscis (needle) + delicate sensory palps
  const proboscisGroup = new THREE.Group();
  const needle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0014, 0.0042, 0.24, 10),
    chitinMat
  );
  needle.rotation.x = -Math.PI * 0.46;
  needle.position.set(0, -0.072, -0.2);
  proboscisGroup.add(needle);

  const needleTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.0016, 0.042, 8),
    warmTipMat
  );
  needleTip.rotation.x = -Math.PI * 0.46;
  needleTip.position.set(0, -0.058, -0.33);
  proboscisGroup.add(needleTip);

  // Subtle side palps & feathery antennae
  [-1, 1].forEach((side) => {
    const palp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0011, 0.0022, 0.072, 6),
      chitinMat
    );
    palp.rotation.x = -Math.PI * 0.42;
    palp.rotation.z = side * -0.18;
    palp.position.set(side * 0.008, -0.105, -0.14);
    proboscisGroup.add(palp);

    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0007, 0.0014, 0.09, 6),
      silverBandMat
    );
    ant.rotation.x = -Math.PI * 0.38;
    ant.rotation.z = side * -0.52;
    ant.position.set(side * 0.024, -0.092, -0.125);
    proboscisGroup.add(ant);
  });

  group.add(proboscisGroup);

  // Banded silver-and-black articulated front legs framing bottom edges cleanly
  const legs = [];
  [-1, 1].forEach((side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.088, -0.168, -0.12);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0021, 0.078, 8), chitinMat);
    upper.position.set(side * 0.012, 0.024, -0.024);
    upper.rotation.z = side * -0.38;
    upper.rotation.x = -0.3;
    legPivot.add(upper);

    // Crisp silver knee band
    const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0017, 0.014, 8), silverBandMat);
    band1.position.set(side * 0.022, 0.052, -0.044);
    band1.rotation.z = side * -0.15;
    band1.rotation.x = -0.38;
    legPivot.add(band1);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.0015, 0.092, 8), chitinMat);
    lower.position.set(side * 0.02, 0.072, -0.062);
    lower.rotation.z = side * 0.14;
    lower.rotation.x = -0.45;
    legPivot.add(lower);

    const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0012, 0.012, 8), silverBandMat);
    band2.position.set(side * 0.016, 0.092, -0.076);
    band2.rotation.z = side * 0.14;
    band2.rotation.x = -0.45;
    legPivot.add(band2);

    group.add(legPivot);
    legs.push({ pivot: legPivot, side });
  });

  // Delicate veined iridescent wing blurs
  const wingTex = createWingTexture();
  const wingMat = new THREE.MeshBasicMaterial({
    map: wingTex,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wings = [];
  [-1, 1].forEach((side) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.095), wingMat);
    w.position.set(side * 0.25, 0.092, -0.185);
    w.rotation.z = side * -0.36;
    w.rotation.y = side * -0.2;
    group.add(w);
    wings.push({ mesh: w, side });
  });

  // Inertial sway state for silky AAA first-person feel
  let swayX = 0;
  let swayY = 0;

  const update = (t, { speed = 0, drinking = false, carriedMg = 0, yawVel = 0, pitchVel = 0 } = {}) => {
    const bloodRatio = Math.min(1, carriedMg / 8);
    const plunge = drinking ? 0.055 + Math.sin(t * 22) * 0.006 : Math.sin(t * 4.5) * 0.003;

    const targetSwayX = Math.max(-0.025, Math.min(0.025, -yawVel * 0.012));
    const targetSwayY = Math.max(-0.018, Math.min(0.018, -pitchVel * 0.012));
    swayX += (targetSwayX - swayX) * 0.14;
    swayY += (targetSwayY - swayY) * 0.14;
    group.position.x = swayX;
    group.position.y = swayY;

    proboscisGroup.position.z = -plunge;
    proboscisGroup.position.y = drinking ? -0.012 : Math.sin(t * 5.2) * 0.003;
    warmTipMat.emissive.setRGB(0.18 + bloodRatio * 0.78, 0.02, 0.02);

    for (const { pivot, side } of legs) {
      const targetRotZ = drinking ? side * 0.24 : Math.sin(t * 6 + side) * 0.04;
      const targetPosX = side * (drinking ? 0.118 : 0.088);
      pivot.rotation.z += (targetRotZ - pivot.rotation.z) * 0.16;
      pivot.position.x += (targetPosX - pivot.position.x) * 0.16;
    }

    const flapSpeed = drinking ? 12 : 44 + speed * 8;
    for (const { mesh } of wings) {
      mesh.rotation.x = Math.sin(t * flapSpeed) * (drinking ? 0.05 : 0.36);
      mesh.position.y = 0.095 + Math.cos(t * flapSpeed) * (drinking ? 0.002 : 0.018);
      mesh.material.opacity = drinking ? 0.08 : 0.22 + Math.min(speed * 0.03, 0.14);
    }
  };
  return { group, update };
}
