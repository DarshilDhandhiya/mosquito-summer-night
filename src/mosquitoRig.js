import * as THREE from 'three';

// First-person mosquito view rig attached to the camera
export function createMosquitoRig() {
  const group = new THREE.Group();
  const chitinMat = new THREE.MeshStandardMaterial({
    color: 0x161412,
    roughness: 0.42,
    metalness: 0.35,
  });
  const warmTipMat = new THREE.MeshStandardMaterial({
    color: 0x451a1a,
    emissive: 0x220505,
    roughness: 0.35,
    metalness: 0.25,
  });

  // Central tapered proboscis (needle)
  const proboscisGroup = new THREE.Group();
  const needle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0016, 0.0046, 0.24, 8),
    chitinMat
  );
  needle.rotation.x = -Math.PI * 0.46;
  needle.position.set(0, -0.072, -0.2);
  proboscisGroup.add(needle);

  const needleTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.0018, 0.04, 6),
    warmTipMat
  );
  needleTip.rotation.x = -Math.PI * 0.46;
  needleTip.position.set(0, -0.058, -0.33);
  proboscisGroup.add(needleTip);

  // Side palps flanking the needle
  [-1, 1].forEach((side) => {
    const palp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0012, 0.0024, 0.075, 6),
      chitinMat
    );
    palp.rotation.x = -Math.PI * 0.42;
    palp.rotation.z = side * -0.18;
    palp.position.set(side * 0.009, -0.105, -0.14);
    proboscisGroup.add(palp);
  });

  group.add(proboscisGroup);

  // Articulated front legs framing the lower edges cleanly
  const legs = [];
  [-1, 1].forEach((side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.082, -0.165, -0.12);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0016, 0.0022, 0.08, 6),
      chitinMat
    );
    upper.position.set(side * 0.012, 0.025, -0.025);
    upper.rotation.z = side * -0.36;
    upper.rotation.x = -0.3;
    legPivot.add(upper);

    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0011, 0.0016, 0.095, 6),
      chitinMat
    );
    lower.position.set(side * 0.02, 0.07, -0.06);
    lower.rotation.z = side * 0.12;
    lower.rotation.x = -0.45;
    legPivot.add(lower);

    group.add(legPivot);
    legs.push({ pivot: legPivot, side });
  });

  // Peripheral translucent wing blurs at upper edges
  const wingMat = new THREE.MeshBasicMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wings = [];
  [-1, 1].forEach((side) => {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), wingMat);
    w.scale.set(1.9, 0.48, 1);
    w.position.set(side * 0.24, 0.09, -0.18);
    w.rotation.z = side * -0.38;
    w.rotation.y = side * -0.22;
    group.add(w);
    wings.push({ mesh: w, side });
  });

  // Inertial sway state for silky AAA first-person feel
  let swayX = 0;
  let swayY = 0;

  const update = (t, { speed = 0, drinking = false, carriedMg = 0, yawVel = 0, pitchVel = 0 } = {}) => {
    const bloodRatio = Math.min(1, carriedMg / 8);
    // Needle plunges forward and pumps gently while drinking
    const plunge = drinking ? 0.055 + Math.sin(t * 22) * 0.006 : Math.sin(t * 4.5) * 0.003;

    // Smoothly trail behind camera turns & vertical bob
    const targetSwayX = Math.max(-0.025, Math.min(0.025, -yawVel * 0.012));
    const targetSwayY = Math.max(-0.018, Math.min(0.018, -pitchVel * 0.012));
    swayX += (targetSwayX - swayX) * 0.14;
    swayY += (targetSwayY - swayY) * 0.14;
    group.position.x = swayX;
    group.position.y = swayY;

    proboscisGroup.position.z = -plunge;
    proboscisGroup.position.y = drinking ? -0.012 : Math.sin(t * 5.2) * 0.003;
    // Slight warm crimson tint on tip as mosquito fills up
    warmTipMat.emissive.setRGB(0.16 + bloodRatio * 0.72, 0.02, 0.02);

    // Legs brace wider when landed & drinking
    for (const { pivot, side } of legs) {
      const targetRotZ = drinking ? side * 0.24 : Math.sin(t * 6 + side) * 0.04;
      const targetPosX = side * (drinking ? 0.115 : 0.082);
      pivot.rotation.z += (targetRotZ - pivot.rotation.z) * 0.16;
      pivot.position.x += (targetPosX - pivot.position.x) * 0.16;
    }

    // Wings flutter fast when flying, rest quiet when landed
    const flapSpeed = drinking ? 12 : 42 + speed * 8;
    for (const { mesh, side } of wings) {
      mesh.rotation.x = Math.sin(t * flapSpeed) * (drinking ? 0.05 : 0.36);
      mesh.position.y = 0.095 + Math.cos(t * flapSpeed) * (drinking ? 0.002 : 0.018);
      mesh.material.opacity = drinking ? 0.045 : 0.09 + Math.min(speed * 0.02, 0.08);
    }
  };

  return { group, update };
}
