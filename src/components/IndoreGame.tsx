'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Flame, MapPin, RotateCcw, Share2, Smartphone, Trophy, Zap } from 'lucide-react';
import indoreMap from '@/data/indoreMap.json';

interface Landmark {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  color: number;
}

interface RoadCorridor {
  name: string;
  points: number[][];
}

const LANDMARKS = indoreMap.landmarks as Landmark[];
const ROADS = indoreMap.roads as RoadCorridor[];

function buildHumanoid(shirtColor: number, pantsColor: number, skinColor = 0xd99b72): THREE.Group {
  const person = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.24), shirtMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  person.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), skinMat);
  head.position.y = 1.62;
  person.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x111827 })
  );
  hair.position.y = 1.64;
  person.add(hair);

  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 8), shirtMat);
  leftArm.position.set(-0.3, 1.14, 0);
  person.add(leftArm);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 8), shirtMat);
  rightArm.position.set(0.3, 1.14, 0);
  person.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.68, 8), pantsMat);
  leftLeg.position.set(-0.12, 0.52, 0);
  person.add(leftLeg);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.68, 8), pantsMat);
  rightLeg.position.set(0.12, 0.52, 0);
  person.add(rightLeg);

  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.22), shoeMat);
  lShoe.position.set(-0.12, 0.12, 0.04);
  person.add(lShoe);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.22), shoeMat);
  rShoe.position.set(0.12, 0.12, 0.04);
  person.add(rShoe);

  return person;
}

function buildAutoRickshaw(): THREE.Group {
  const auto = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 });

  // Lower yellow body
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 1.9), yellowMat);
  rearBody.position.set(0, 0.72, 0.25);
  rearBody.castShadow = true;
  auto.add(rearBody);

  // Front nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.95), yellowMat);
  nose.position.set(0, 0.7, -0.95);
  auto.add(nose);

  // Sloped windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.1), glassMat);
  windshield.position.set(0, 1.42, -0.78);
  windshield.rotation.x = 0.32;
  auto.add(windshield);

  // Black canopy roof + pillars
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 2.35), blackMat);
  roof.position.set(0, 1.88, 0.02);
  auto.add(roof);
  const backCurtain = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.85, 0.14), blackMat);
  backCurtain.position.set(0, 1.42, 1.12);
  auto.add(backCurtain);

  // Headlight
  const headlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 0.82, -1.44);
  auto.add(headlight);

  // 3 Wheels (1 front, 2 rear)
  const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14);
  wGeo.rotateZ(Math.PI / 2);
  const fWheel = new THREE.Mesh(wGeo, blackMat);
  fWheel.position.set(0, 0.32, -1.05);
  auto.add(fWheel);
  const rlWheel = new THREE.Mesh(wGeo, blackMat);
  rlWheel.position.set(-0.88, 0.32, 0.75);
  auto.add(rlWheel);
  const rrWheel = new THREE.Mesh(wGeo, blackMat);
  rrWheel.position.set(0.88, 0.32, 0.75);
  auto.add(rrWheel);

  // Driver silhouette inside
  const driverHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  driverHead.position.set(0, 1.45, -0.35);
  auto.add(driverHead);

  return auto;
}

function buildDetailedBikeAndRider(): {
  bike: THREE.Group;
  frontWheel: THREE.Group;
  backWheel: THREE.Group;
} {
  const bike = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.55, roughness: 0.25 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.9 });

  const makeWheel = () => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 10, 22), tireMat);
    tire.rotation.y = Math.PI / 2;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 14), chromeMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    return wg;
  };

  const frontWheel = makeWheel();
  frontWheel.position.set(0, 0.46, -0.95);
  bike.add(frontWheel);

  const backWheel = makeWheel();
  backWheel.position.set(0, 0.46, 0.92);
  bike.add(backWheel);

  // Engine & Frame
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.58), darkMetal);
  engine.position.set(0, 0.55, 0.05);
  bike.add(engine);

  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.68), frameMat);
  tank.position.set(0, 0.95, -0.22);
  tank.rotation.x = -0.14;
  bike.add(tank);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.78), darkMetal);
  seat.position.set(0, 0.88, 0.36);
  bike.add(seat);

  // Front Forks & Handlebars
  const forkL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), chromeMat);
  forkL.position.set(-0.14, 0.82, -0.78);
  forkL.rotation.x = 0.35;
  bike.add(forkL);
  const forkR = forkL.clone();
  forkR.position.x = 0.14;
  bike.add(forkR);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 8), darkMetal);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.18, -0.58);
  bike.add(handlebar);

  // Headlight + Tail-light + Exhaust
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  headlight.position.set(0, 1.02, -0.82);
  bike.add(headlight);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.12;
  exhaust.position.set(0.24, 0.42, 0.52);
  bike.add(exhaust);

  // Articulated Humanoid Rider
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  const denimMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, metalness: 0.3, roughness: 0.25 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.1 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), jacketMat);
  torso.position.set(0, 1.28, 0.18);
  torso.rotation.x = 0.38;
  torso.castShadow = true;
  bike.add(torso);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), helmetMat);
  helmet.position.set(0, 1.72, -0.02);
  bike.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.18), visorMat);
  visor.position.set(0, 1.71, -0.15);
  bike.add(visor);

  // Arms reaching to handlebars
  for (const side of [-1, 1]) {
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.38, 8), jacketMat);
    upperArm.position.set(side * 0.26, 1.38, -0.05);
    upperArm.rotation.x = 1.05;
    upperArm.rotation.z = side * -0.22;
    bike.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.36, 8), jacketMat);
    forearm.position.set(side * 0.31, 1.24, -0.36);
    forearm.rotation.x = 1.35;
    bike.add(forearm);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.42, 8), denimMat);
    thigh.position.set(side * 0.21, 0.9, 0.14);
    thigh.rotation.x = -0.85;
    bike.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.42, 8), denimMat);
    shin.position.set(side * 0.23, 0.62, 0.06);
    shin.rotation.x = 0.22;
    bike.add(shin);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.24), darkMetal);
    boot.position.set(side * 0.23, 0.42, 0.02);
    bike.add(boot);
  }

  return { bike, frontWheel, backWheel };
}

export function IndoreGame() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const tiltSteerRef = useRef<number>(0);

  const [started, setStarted] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [nitro, setNitro] = useState(100);
  const [xp, setXp] = useState(0);
  const [visited, setVisited] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [nextTarget, setNextTarget] = useState<{ name: string; dist: number }>({
    name: LANDMARKS[0].name,
    dist: 40,
  });
  const [bestXp, setBestXp] = useState(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('indore_rush_best') || '0');
      if (saved > 0) setBestXp(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (xp > bestXp) {
      setBestXp(xp);
      try {
        localStorage.setItem('indore_rush_best', String(xp));
      } catch {}
    }
  }, [xp, bestXp]);

  // Device Tilt-to-Steer (Gyroscope)
  useEffect(() => {
    if (!tiltEnabled) {
      tiltSteerRef.current = 0;
      return;
    }
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== 'number') return;
      // gamma: -90 (left) to +90 (right)
      const clamped = Math.max(-35, Math.min(35, e.gamma));
      tiltSteerRef.current = Math.abs(clamped) < 4 ? 0 : -clamped / 30;
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [tiltEnabled]);

  const toggleTilt = async () => {
    if (tiltEnabled) {
      setTiltEnabled(false);
      return;
    }
    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DOE && typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          setToast('Motion permission denied by browser');
          return;
        }
      } catch {
        setToast('Motion sensor not supported on this device');
        return;
      }
    }
    setTiltEnabled(true);
    setToast('Tilt-to-Steer ON! Tilt phone left/right to steer');
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError('WebGL is not available in this browser environment.');
      return;
    }

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93c5fd);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0038);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 500);

    const hemi = new THREE.HemisphereLight(0xfffbeb, 0x334155, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff7ed, 1.35);
    sun.position.set(80, 130, 60);
    sun.castShadow = true;
    scene.add(sun);

    // Rich textured city ground (not plain flat green)
    const canvasTex = document.createElement('canvas');
    canvasTex.width = 128;
    canvasTex.height = 128;
    const ctx = canvasTex.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#d6d3d1';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillRect(64, 64, 64, 64);
      ctx.strokeStyle = '#94a3b8';
      ctx.strokeRect(0, 0, 64, 64);
      ctx.strokeRect(64, 64, 64, 64);
    }
    const groundTex = new THREE.CanvasTexture(canvasTex);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(60, 60);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Render Real Indore Road Corridors + Raised Curbs + Streetlights
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const buildingPalette = [0xfef3c7, 0xfecdd3, 0xe0e7ff, 0xccfbf1, 0xffedd5];

    for (const corridor of ROADS) {
      for (let i = 0; i < corridor.points.length - 1; i++) {
        const [x1, z1] = corridor.points[i];
        const [x2, z2] = corridor.points[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        const mx = (x1 + x2) / 2;
        const mz = (z1 + z2) / 2;

        const seg = new THREE.Group();
        seg.position.set(mx, 0, mz);
        seg.rotation.y = angle;

        // Sidewalks
        const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(15, 0.12, len + 8), curbMat);
        sidewalk.position.y = 0.05;
        seg.add(sidewalk);

        // Asphalt road
        const asphalt = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.16, len + 8), roadMat);
        asphalt.position.y = 0.06;
        seg.add(asphalt);

        // Center dashes + streetlights + buildings along corridor
        for (let s = -len / 2 + 6; s < len / 2 - 4; s += 14) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 5), stripeMat);
          dash.position.set(0, 0.07, s);
          seg.add(dash);

          // Streetlamp on alternating sides
          const side = Math.floor(s) % 28 === 0 ? 1 : -1;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5.2, 6), poleMat);
          pole.position.set(side * 6.4, 2.6, s);
          seg.add(pole);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), bulbMat);
          bulb.position.set(side * 6.0, 5.1, s);
          seg.add(bulb);

          // Detailed multi-story Indore building with roof & windows
          const bh = 7 + (Math.abs(Math.round(s * 3 + i * 7)) % 14);
          const bColor = buildingPalette[Math.abs(Math.round(s + i)) % buildingPalette.length];
          const bldg = new THREE.Mesh(
            new THREE.BoxGeometry(9, bh, 9),
            new THREE.MeshStandardMaterial({ color: bColor, roughness: 0.7 })
          );
          bldg.position.set(side * 14, bh / 2, s);
          bldg.castShadow = true;
          seg.add(bldg);

          const windowBand = new THREE.Mesh(
            new THREE.BoxGeometry(9.15, bh * 0.6, 7.2),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.5 })
          );
          windowBand.position.set(side * 14, bh * 0.55, s);
          seg.add(windowBand);
        }

        scene.add(seg);
      }
    }

    // 5 Real Indore Landmarks
    const checkpointRings: Array<{ lm: Landmark; ring: THREE.Mesh }> = [];
    for (const lm of LANDMARKS) {
      const group = new THREE.Group();
      group.position.set(lm.x, 0, lm.z);

      if (lm.id === 'rajwada') {
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(20, 9, 6),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
        );
        base.position.y = 4.5;
        group.add(base);
        const mid = new THREE.Mesh(
          new THREE.BoxGeometry(14, 5, 5),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 })
        );
        mid.position.y = 11.5;
        group.add(mid);
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(4.5, 5, 4),
          new THREE.MeshStandardMaterial({ color: 0xb45309 })
        );
        crown.rotation.y = Math.PI / 4;
        crown.position.y = 16.5;
        group.add(crown);
      } else {
        const plaza = new THREE.Mesh(
          new THREE.CylinderGeometry(8, 8.5, 0.4, 16),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })
        );
        plaza.position.y = 0.2;
        group.add(plaza);
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(10, 13, 10),
          new THREE.MeshStandardMaterial({ color: lm.color, roughness: 0.35 })
        );
        tower.position.y = 6.5;
        group.add(tower);
      }

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(7.2, 0.4, 10, 32),
        new THREE.MeshBasicMaterial({ color: lm.color })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.45;
      group.add(ring);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 28, 8),
        new THREE.MeshBasicMaterial({ color: lm.color, transparent: true, opacity: 0.32 })
      );
      beacon.position.y = 14;
      group.add(beacon);

      scene.add(group);
      checkpointRings.push({ lm, ring });
    }

    // Sidewalk Humanoid Population around Landmarks
    const pedestrians: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; phase: number }> = [];
    const shirtPalette = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7];
    for (let i = 0; i < 18; i++) {
      const lm = LANDMARKS[i % LANDMARKS.length];
      const angle = (i * 1.7) % (Math.PI * 2);
      const px = lm.x + Math.cos(angle) * 11;
      const pz = lm.z + Math.sin(angle) * 11;
      const person = buildHumanoid(shirtPalette[i % shirtPalette.length], 0x1e293b);
      person.position.set(px, 0, pz);
      scene.add(person);
      pedestrians.push({ mesh: person, baseX: px, baseZ: pz, phase: i * 0.9 });
    }

    // Realistic Auto-Rickshaws patrolling corridors
    const autos: Array<{
      group: THREE.Group;
      x1: number;
      z1: number;
      x2: number;
      z2: number;
      t: number;
      dir: number;
      speed: number;
    }> = [];
    for (let i = 0; i < ROADS.length; i++) {
      const pts = ROADS[i].points;
      if (pts.length < 2) continue;
      const [x1, z1] = pts[0];
      const [x2, z2] = pts[pts.length - 1];
      const auto = buildAutoRickshaw();
      scene.add(auto);
      autos.push({ group: auto, x1, z1, x2, z2, t: (i * 0.25) % 1, dir: 1, speed: 0.08 });
    }

    // Poha-Jalebi Boosts along corridors
    const boosts: Array<{ mesh: THREE.Mesh; active: boolean; respawnAt: number }> = [];
    for (const corridor of ROADS) {
      for (const pt of corridor.points) {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.15, 0),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.6 })
        );
        mesh.position.set(pt[0], 1.5, pt[1]);
        scene.add(mesh);
        boosts.push({ mesh, active: true, respawnAt: 0 });
      }
    }

    // Detailed Motorcycle + Humanoid Rider (spawn near Rajwada -> MG Road)
    const { bike, frontWheel, backWheel } = buildDetailedBikeAndRider();
    bike.position.set(-45, 0, 26);
    scene.add(bike);

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let velocity = 0;
    let heading = -Math.PI / 2;
    let nitroVal = 100;
    const localVisited = new Set<string>();
    let prevTime = performance.now();
    let hudTick = 0;
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const keys = keysRef.current;
      const up = keys['KeyW'] || keys['ArrowUp'];
      const down = keys['KeyS'] || keys['ArrowDown'];
      const left = keys['KeyA'] || keys['ArrowLeft'];
      const right = keys['KeyD'] || keys['ArrowRight'];
      const boosting = (keys['Space'] || keys['ShiftLeft']) && nitroVal > 2;

      const maxSpeed = boosting ? 54 : 34;
      if (up) velocity += (boosting ? 46 : 26) * dt;
      else if (down) velocity -= 28 * dt;
      else velocity *= 0.96;

      velocity = Math.max(-14, Math.min(maxSpeed, velocity));
      if (boosting && Math.abs(velocity) > 2) nitroVal = Math.max(0, nitroVal - 26 * dt);
      else nitroVal = Math.min(100, nitroVal + 9 * dt);

      const steerFactor = Math.min(1, Math.abs(velocity) / 7);
      const keySteer = (left ? 1 : 0) - (right ? 1 : 0);
      const combinedSteer = Math.abs(keySteer) > 0 ? keySteer : tiltSteerRef.current;
      heading += 2.3 * combinedSteer * steerFactor * dt * (velocity >= 0 ? 1 : -1);

      bike.position.x -= Math.sin(heading) * velocity * dt;
      bike.position.z -= Math.cos(heading) * velocity * dt;
      bike.position.x = Math.max(-210, Math.min(210, bike.position.x));
      bike.position.z = Math.max(-210, Math.min(210, bike.position.z));
      bike.rotation.y = heading;
      bike.rotation.z = THREE.MathUtils.lerp(bike.rotation.z, combinedSteer * 0.28 * steerFactor, 0.15);

      frontWheel.rotation.x -= velocity * dt * 1.5;
      backWheel.rotation.x -= velocity * dt * 1.5;

      // Animate Auto-Rickshaws
      for (const a of autos) {
        a.t += a.dir * a.speed * dt;
        if (a.t > 1) {
          a.t = 1;
          a.dir = -1;
        } else if (a.t < 0) {
          a.t = 0;
          a.dir = 1;
        }
        const ax = THREE.MathUtils.lerp(a.x1, a.x2, a.t);
        const az = THREE.MathUtils.lerp(a.z1, a.z2, a.t);
        a.group.position.set(ax, 0, az);
        const dx = (a.x2 - a.x1) * a.dir;
        const dz = (a.z2 - a.z1) * a.dir;
        a.group.rotation.y = Math.atan2(-dx, -dz);

        if (bike.position.distanceTo(a.group.position) < 2.5) {
          velocity = -velocity * 0.45;
          setToast('Dodged an Indore Auto-Rickshaw!');
        }
      }

      // Animate Pedestrians gently walking
      for (const p of pedestrians) {
        const offset = Math.sin(now * 0.0015 + p.phase) * 2.5;
        p.mesh.position.x = p.baseX + offset;
        p.mesh.rotation.y = Math.cos(now * 0.0015 + p.phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      // Boosts
      for (const b of boosts) {
        if (!b.active && now > b.respawnAt) {
          b.active = true;
          b.mesh.visible = true;
        }
        if (b.active) {
          b.mesh.rotation.y += 2.5 * dt;
          if (bike.position.distanceTo(b.mesh.position) < 2.8) {
            b.active = false;
            b.mesh.visible = false;
            b.respawnAt = now + 10_000;
            nitroVal = Math.min(100, nitroVal + 45);
            setXp((prev) => prev + 15);
            setToast('Poha-Jalebi Boost! +15 XP & Nitro Refilled!');
          }
        }
      }

      // Checkpoints
      let closestUnvisited: { name: string; dist: number } | null = null;
      for (const { lm, ring } of checkpointRings) {
        ring.scale.setScalar(1 + Math.sin(now * 0.004) * 0.08);
        const dist = Math.hypot(bike.position.x - lm.x, bike.position.z - lm.z);
        if (dist < 8.5 && !localVisited.has(lm.id)) {
          localVisited.add(lm.id);
          setVisited(Array.from(localVisited));
          setXp((prev) => prev + 50);
          setToast(`Reached ${lm.name}! +50 XP`);
        }
        if (!localVisited.has(lm.id)) {
          if (!closestUnvisited || dist < closestUnvisited.dist) {
            closestUnvisited = { name: lm.name, dist: Math.round(dist) };
          }
        }
      }

      const camOffset = new THREE.Vector3(Math.sin(heading) * 8.5, 4.4, Math.cos(heading) * 8.5);
      camera.position.lerp(bike.position.clone().add(camOffset), 0.14);
      camera.lookAt(bike.position.x, bike.position.y + 1.5, bike.position.z);

      hudTick++;
      if (hudTick % 5 === 0) {
        setSpeedKmh(Math.round(Math.abs(velocity) * 2.4));
        setNitro(Math.round(nitroVal));
        if (closestUnvisited) setNextTarget(closestUnvisited);
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const setTouchKey = (code: string, active: boolean) => {
    keysRef.current[code] = active;
  };

  const allCompleted = visited.length === LANDMARKS.length;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-200 select-none">
      <div ref={mountRef} className="h-full w-full" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 p-6 text-center text-white">
          <p className="max-w-md text-sm">{webglError}</p>
        </div>
      )}

      {/* Top HUD */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto rounded-2xl border-2 border-slate-900 bg-white/95 px-4 py-2.5 shadow-[4px_4px_0px_0px_#0F172A]">
          <div className="flex items-center gap-2 text-xs font-black text-indigo-700">
            <Flame className="h-4 w-4 text-orange-500" />
            INDORE STREET RUSH · REAL GPS MAP
          </div>
          <div className="mt-1 flex items-center gap-4 text-sm font-black text-slate-900">
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-4 w-4 text-amber-500" /> {xp} XP
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <MapPin className="h-4 w-4" /> {visited.length}/{LANDMARKS.length} Landmarks
            </span>
            <span className="text-xs font-semibold text-slate-500">Best: {bestXp} XP</span>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            onClick={toggleTilt}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 px-3 py-2 text-xs font-black shadow-[3px_3px_0px_0px_#0F172A] ${
              tiltEnabled ? 'bg-lime-300 text-slate-950' : 'bg-white/95 text-slate-800'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Tilt Steer: {tiltEnabled ? 'ON' : 'OFF'}
          </button>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-amber-300/95 px-4 py-2.5 shadow-[4px_4px_0px_0px_#0F172A]">
            <Compass className="h-4 w-4 text-slate-900" />
            <div className="text-xs font-bold text-slate-950">
              {allCompleted ? 'All Indore Landmarks Unlocked!' : `Next: ${nextTarget.name} (${nextTarget.dist}m)`}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 rounded-xl border-2 border-slate-900 bg-lime-300 px-4 py-2 text-xs font-black text-slate-950 shadow-[4px_4px_0px_0px_#0F172A]">
          {toast}
        </div>
      )}

      {/* Bottom Controls: Left/Right cleanly separated on Left; Gas/Nitro + Speedometer on Right */}
      <div className="pointer-events-none absolute bottom-5 left-4 right-4 flex items-end justify-between gap-4">
        {/* Bottom-Left: Steering Controls */}
        <div className="flex flex-col gap-2">
          <div className="pointer-events-auto flex items-center gap-4">
            <button
              onMouseDown={() => setTouchKey('ArrowLeft', true)}
              onMouseUp={() => setTouchKey('ArrowLeft', false)}
              onMouseLeave={() => setTouchKey('ArrowLeft', false)}
              onTouchStart={() => setTouchKey('ArrowLeft', true)}
              onTouchEnd={() => setTouchKey('ArrowLeft', false)}
              className="rounded-2xl border-2 border-slate-900 bg-white/95 px-6 py-4 text-base font-black text-slate-900 shadow-[4px_4px_0px_0px_#0F172A] active:translate-y-0.5"
            >
              ◀ LEFT
            </button>
            <button
              onMouseDown={() => setTouchKey('ArrowRight', true)}
              onMouseUp={() => setTouchKey('ArrowRight', false)}
              onMouseLeave={() => setTouchKey('ArrowRight', false)}
              onTouchStart={() => setTouchKey('ArrowRight', true)}
              onTouchEnd={() => setTouchKey('ArrowRight', false)}
              className="rounded-2xl border-2 border-slate-900 bg-white/95 px-6 py-4 text-base font-black text-slate-900 shadow-[4px_4px_0px_0px_#0F172A] active:translate-y-0.5"
            >
              RIGHT ▶
            </button>
          </div>
          <div className="hidden rounded-xl border-2 border-slate-900 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-slate-800 sm:block">
            Keyboard: <strong>WASD / Arrows</strong> · <strong>Space</strong> Nitro
          </div>
        </div>

        {/* Bottom-Right: Speedometer + Gas/Nitro spaced apart */}
        <div className="flex flex-col items-end gap-3">
          <div className="pointer-events-auto rounded-2xl border-2 border-slate-900 bg-white/95 px-4 py-2.5 shadow-[4px_4px_0px_0px_#0F172A]">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-2xl font-black text-slate-900">{speedKmh}</span>
              <span className="text-xs font-bold text-slate-500">KM/H</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <div className="h-2 w-24 overflow-hidden rounded-full border border-slate-900 bg-slate-200">
                <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500" style={{ width: `${nitro}%` }} />
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-4">
            <button
              onMouseDown={() => setTouchKey('Space', true)}
              onMouseUp={() => setTouchKey('Space', false)}
              onMouseLeave={() => setTouchKey('Space', false)}
              onTouchStart={() => setTouchKey('Space', true)}
              onTouchEnd={() => setTouchKey('Space', false)}
              className="rounded-2xl border-2 border-slate-900 bg-amber-300 px-5 py-4 text-sm font-black text-slate-950 shadow-[4px_4px_0px_0px_#0F172A] active:translate-y-0.5"
            >
              NITRO ⚡
            </button>
            <button
              onMouseDown={() => setTouchKey('ArrowUp', true)}
              onMouseUp={() => setTouchKey('ArrowUp', false)}
              onMouseLeave={() => setTouchKey('ArrowUp', false)}
              onTouchStart={() => setTouchKey('ArrowUp', true)}
              onTouchEnd={() => setTouchKey('ArrowUp', false)}
              className="rounded-2xl border-2 border-slate-900 bg-lime-400 px-7 py-4 text-base font-black text-slate-950 shadow-[4px_4px_0px_0px_#0F172A] active:translate-y-0.5"
            >
              GAS ▲
            </button>
          </div>
        </div>
      </div>

      {/* Start Overlay */}
      {!started && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-w-md rounded-3xl border-2 border-slate-900 bg-[#FFFDF7] p-6 text-center shadow-[8px_8px_0px_0px_#6366F1]">
            <span className="inline-block rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-0.5 text-xs font-black text-slate-950">
              NERDS ROOM · REAL INDORE MAP
            </span>
            <h1 className="mt-3 text-3xl font-black text-slate-900">Indore Street Rush</h1>
            <p className="mt-2 text-xs font-medium text-slate-600">
              Ride across Indore&apos;s real MG Road, AB Road &amp; Super Corridor! Visit{' '}
              <strong>Rajwada, Sarafa, Chappan Dukaan, Vijay Nagar &amp; Super Corridor</strong>, dodge 3-wheeler autos, and toggle <strong>Tilt Steer</strong> on mobile.
            </p>
            <button
              onClick={() => setStarted(true)}
              className="mt-5 w-full rounded-xl border-2 border-slate-900 bg-indigo-600 py-3 text-sm font-black text-white shadow-[4px_4px_0px_0px_#0F172A] hover:bg-indigo-500"
            >
              Start Riding →
            </button>
          </div>
        </div>
      )}

      {/* Victory Banner */}
      {allCompleted && (
        <div className="absolute right-4 top-24 z-10 max-w-xs rounded-2xl border-2 border-slate-900 bg-emerald-100 p-4 shadow-[5px_5px_0px_0px_#0F172A]">
          <div className="text-sm font-black text-emerald-950">Indore Tour Complete!</div>
          <p className="mt-1 text-xs font-medium text-emerald-900">
            You hit all 5 Indore landmarks with <strong>{xp} XP</strong>!
          </p>
          <div className="mt-3 flex gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `I just toured all 5 Indore landmarks in Indore Street Rush with ${xp} XP! Play free: https://nerds-room.github.io/indore-street-rush`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border-2 border-slate-900 bg-emerald-400 px-3 py-1.5 text-xs font-black text-slate-950"
            >
              <Share2 className="h-3 w-3" /> Share
            </a>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-bold text-slate-900"
            >
              <RotateCcw className="h-3 w-3" /> Replay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
