'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Flame, MapPin, RotateCcw, Share2, Trophy, Zap } from 'lucide-react';

interface Landmark {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  color: number;
}

const LANDMARKS: Landmark[] = [
  { id: 'rajwada', name: 'Rajwada Palace', subtitle: 'Historic Heart of Indore', x: 0, z: -38, color: 0xf59e0b },
  { id: 'sarafa', name: 'Sarafa Bazaar', subtitle: 'Midnight Street Food Hub', x: -55, z: -15, color: 0xec4899 },
  { id: 'chappan', name: 'Chappan Dukaan', subtitle: 'Poha-Jalebi & 56 Stalls', x: 55, z: -15, color: 0x10b981 },
  { id: 'vijaynagar', name: 'Vijay Nagar Square', subtitle: 'Nerds Room Meetup Hub', x: 55, z: 55, color: 0x6366f1 },
  { id: 'supercorridor', name: 'Super Corridor IT Hub', subtitle: 'Tech Campus & NWoC Finish', x: -55, z: 65, color: 0x06b6d4 },
];

export function IndoreGame() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});

  const [started, setStarted] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [nitro, setNitro] = useState(100);
  const [xp, setXp] = useState(0);
  const [visited, setVisited] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [nextTarget, setNextTarget] = useState<{ name: string; dist: number }>({
    name: LANDMARKS[0].name,
    dist: 38,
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
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0xbae6fd, 0.0055);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 400);

    // Lighting (Warm sunlit Indore sky)
    const hemi = new THREE.HemisphereLight(0xfffbeb, 0x334155, 1.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff7ed, 1.3);
    sun.position.set(60, 100, 40);
    sun.castShadow = true;
    scene.add(sun);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Road Grid (Asphalt avenues)
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const roadCoords = [-55, 0, 55];
    for (const c of roadCoords) {
      const roadZ = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 260), roadMat);
      roadZ.position.set(c, 0.02, 10);
      scene.add(roadZ);

      const roadX = new THREE.Mesh(new THREE.BoxGeometry(260, 0.06, 10), roadMat);
      roadX.position.set(0, 0.02, c);
      scene.add(roadX);

      for (let s = -110; s <= 120; s += 12) {
        const dashZ = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 4), stripeMat);
        dashZ.position.set(c, 0.04, s);
        scene.add(dashZ);

        const dashX = new THREE.Mesh(new THREE.BoxGeometry(4, 0.08, 0.3), stripeMat);
        dashX.position.set(s, 0.04, c);
        scene.add(dashX);
      }
    }

    // City Blocks & Trees
    const buildingPalette = [0xfde68a, 0xfecdd3, 0xc7d2fe, 0x99f6e4, 0xfed7aa];
    const blockCenters = [-28, 28, -82, 82];
    for (const bx of blockCenters) {
      for (const bz of blockCenters) {
        const h = 8 + ((Math.abs(bx * 7 + bz * 13) % 18));
        const bMat = new THREE.MeshStandardMaterial({
          color: buildingPalette[Math.abs(bx + bz) % buildingPalette.length],
          roughness: 0.7,
        });
        const b = new THREE.Mesh(new THREE.BoxGeometry(14, h, 14), bMat);
        b.position.set(bx, h / 2, bz);
        b.castShadow = true;
        scene.add(b);

        // Tree next to building
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.45, 2.4, 6),
          new THREE.MeshStandardMaterial({ color: 0x78350f })
        );
        trunk.position.set(bx + 10, 1.2, bz + 9);
        scene.add(trunk);
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(1.9, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x16a34a })
        );
        crown.position.set(bx + 10, 3.4, bz + 9);
        scene.add(crown);
      }
    }

    // 5 Iconic Indore Landmarks + Glowing Checkpoint Rings
    const checkpointRings: Array<{ lm: Landmark; ring: THREE.Mesh }> = [];
    for (const lm of LANDMARKS) {
      const group = new THREE.Group();
      group.position.set(lm.x, 0, lm.z);

      if (lm.id === 'rajwada') {
        // Rajwada Sandstone Palace Arch
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(18, 9, 5),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
        );
        wall.position.y = 4.5;
        group.add(wall);
        const topTier = new THREE.Mesh(
          new THREE.BoxGeometry(12, 4, 4),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b })
        );
        topTier.position.y = 11;
        group.add(topTier);
      } else {
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(10, 12, 10),
          new THREE.MeshStandardMaterial({ color: lm.color, roughness: 0.4 })
        );
        tower.position.y = 6;
        group.add(tower);
      }

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(6.5, 0.35, 10, 32),
        new THREE.MeshBasicMaterial({ color: lm.color })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.4;
      group.add(ring);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 24, 8),
        new THREE.MeshBasicMaterial({ color: lm.color, transparent: true, opacity: 0.35 })
      );
      beacon.position.y = 12;
      group.add(beacon);

      scene.add(group);
      checkpointRings.push({ lm, ring });
    }

    // Floating Poha-Jalebi Boosts
    const boosts: Array<{ mesh: THREE.Mesh; active: boolean; respawnAt: number }> = [];
    const boostCoords: Array<[number, number]> = [
      [0, -15], [0, 20], [-55, 25], [55, 20], [28, 0], [-28, 0], [28, -55], [-28, 55], [55, -45], [-55, -45],
    ];
    for (const [bx, bz] of boostCoords) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.1, 0),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.5 })
      );
      mesh.position.set(bx, 1.5, bz);
      scene.add(mesh);
      boosts.push({ mesh, active: true, respawnAt: 0 });
    }

    // Indore Auto-Rickshaws (Traffic)
    const autos: Array<{ group: THREE.Group; axis: 'x' | 'z'; dir: number; limit: number; speed: number }> = [];
    const autoSpawns: Array<{ x: number; z: number; axis: 'x' | 'z'; dir: number }> = [
      { x: -3, z: -80, axis: 'z', dir: 1 },
      { x: 52, z: 80, axis: 'z', dir: -1 },
      { x: -80, z: 3, axis: 'x', dir: 1 },
      { x: 80, z: -52, axis: 'x', dir: -1 },
    ];
    for (const sp of autoSpawns) {
      const ag = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.7, 3.0),
        new THREE.MeshStandardMaterial({ color: 0xfacc15 })
      );
      body.position.y = 1.05;
      ag.add(body);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.4, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      roof.position.y = 2.0;
      ag.add(roof);
      ag.position.set(sp.x, 0, sp.z);
      if (sp.axis === 'x') ag.rotation.y = sp.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      else ag.rotation.y = sp.dir > 0 ? 0 : Math.PI;
      scene.add(ag);
      autos.push({ group: ag, axis: sp.axis, dir: sp.dir, limit: 110, speed: 14 });
    }

    // Player 3D Motorcycle & Rider
    const bike = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.4, roughness: 0.3 })
    );
    chassis.position.y = 0.7;
    bike.add(chassis);

    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.25, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const frontWheel = new THREE.Mesh(wheelGeo, wheelMat);
    frontWheel.position.set(0, 0.42, -0.85);
    bike.add(frontWheel);
    const backWheel = new THREE.Mesh(wheelGeo, wheelMat);
    backWheel.position.set(0, 0.42, 0.85);
    bike.add(backWheel);

    const riderTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.75, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    riderTorso.position.set(0, 1.35, 0.15);
    riderTorso.rotation.x = 0.25;
    bike.add(riderTorso);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xa3e635 })
    );
    helmet.position.set(0, 1.9, 0.05);
    bike.add(helmet);

    bike.position.set(0, 0, 10);
    scene.add(bike);

    // Input Listeners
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

    // Game loop state
    let velocity = 0;
    let heading = 0;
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

      const maxSpeed = boosting ? 48 : 30;
      if (up) velocity += (boosting ? 42 : 24) * dt;
      else if (down) velocity -= 26 * dt;
      else velocity *= 0.96;

      velocity = Math.max(-12, Math.min(maxSpeed, velocity));
      if (boosting && Math.abs(velocity) > 2) nitroVal = Math.max(0, nitroVal - 28 * dt);
      else nitroVal = Math.min(100, nitroVal + 9 * dt);

      const steerFactor = Math.min(1, Math.abs(velocity) / 8);
      if (left) heading += 2.3 * steerFactor * dt * (velocity >= 0 ? 1 : -1);
      if (right) heading -= 2.3 * steerFactor * dt * (velocity >= 0 ? 1 : -1);

      bike.position.x -= Math.sin(heading) * velocity * dt;
      bike.position.z -= Math.cos(heading) * velocity * dt;
      bike.position.x = Math.max(-120, Math.min(120, bike.position.x));
      bike.position.z = Math.max(-120, Math.min(120, bike.position.z));
      bike.rotation.y = heading;
      bike.rotation.z = THREE.MathUtils.lerp(bike.rotation.z, (left ? 0.25 : right ? -0.25 : 0) * steerFactor, 0.15);

      frontWheel.rotation.x -= velocity * dt * 1.4;
      backWheel.rotation.x -= velocity * dt * 1.4;

      // Update Traffic
      for (const a of autos) {
        a.group.position[a.axis] += a.dir * a.speed * dt;
        if (Math.abs(a.group.position[a.axis]) > a.limit) {
          a.group.position[a.axis] = -a.dir * a.limit;
        }
        const distAuto = bike.position.distanceTo(a.group.position);
        if (distAuto < 2.6) {
          velocity = -velocity * 0.45;
          setToast('Dodged an Indore Auto! Watch the turn!');
        }
      }

      // Update Boosts
      for (const b of boosts) {
        if (!b.active && now > b.respawnAt) {
          b.active = true;
          b.mesh.visible = true;
        }
        if (b.active) {
          b.mesh.rotation.y += 2.5 * dt;
          if (bike.position.distanceTo(b.mesh.position) < 2.6) {
            b.active = false;
            b.mesh.visible = false;
            b.respawnAt = now + 10_000;
            nitroVal = Math.min(100, nitroVal + 45);
            setXp((prev) => prev + 15);
            setToast('Poha-Jalebi Boost! +15 XP & Nitro Refilled!');
          }
        }
      }

      // Check Landmarks
      let closestUnvisited: { name: string; dist: number } | null = null;
      for (const { lm, ring } of checkpointRings) {
        ring.scale.setScalar(1 + Math.sin(now * 0.004) * 0.08);
        const dx = bike.position.x - lm.x;
        const dz = bike.position.z - lm.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 7.5 && !localVisited.has(lm.id)) {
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

      // Smooth Follow Camera
      const camOffset = new THREE.Vector3(Math.sin(heading) * 9, 4.8, Math.cos(heading) * 9);
      camera.position.lerp(bike.position.clone().add(camOffset), 0.12);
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
      {/* 3D Canvas */}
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
            INDORE STREET RUSH · NERDS ROOM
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

        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-amber-300/95 px-4 py-2.5 shadow-[4px_4px_0px_0px_#0F172A]">
          <Compass className="h-4 w-4 text-slate-900" />
          <div className="text-xs font-bold text-slate-950">
            {allCompleted ? 'All Indore Landmarks Unlocked!' : `Next: ${nextTarget.name} (${nextTarget.dist}m)`}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 rounded-xl border-2 border-slate-900 bg-lime-300 px-4 py-2 text-xs font-black text-slate-950 shadow-[4px_4px_0px_0px_#0F172A]">
          {toast}
        </div>
      )}

      {/* Bottom Speedometer & Touch Controls */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
        {/* Mobile Touch Controls */}
        <div className="pointer-events-auto flex items-center gap-2 sm:hidden">
          <button
            onTouchStart={() => setTouchKey('ArrowLeft', true)}
            onTouchEnd={() => setTouchKey('ArrowLeft', false)}
            className="rounded-xl border-2 border-slate-900 bg-white/90 px-4 py-3 text-sm font-black text-slate-900"
          >
            ◀
          </button>
          <button
            onTouchStart={() => setTouchKey('ArrowUp', true)}
            onTouchEnd={() => setTouchKey('ArrowUp', false)}
            className="rounded-xl border-2 border-slate-900 bg-lime-300 px-5 py-3 text-sm font-black text-slate-900"
          >
            GAS
          </button>
          <button
            onTouchStart={() => setTouchKey('ArrowRight', true)}
            onTouchEnd={() => setTouchKey('ArrowRight', false)}
            className="rounded-xl border-2 border-slate-900 bg-white/90 px-4 py-3 text-sm font-black text-slate-900"
          >
            ▶
          </button>
          <button
            onTouchStart={() => setTouchKey('Space', true)}
            onTouchEnd={() => setTouchKey('Space', false)}
            className="rounded-xl border-2 border-slate-900 bg-amber-300 px-3 py-3 text-xs font-black text-slate-900"
          >
            NITRO
          </button>
        </div>

        <div className="hidden rounded-xl border-2 border-slate-900 bg-white/90 px-3 py-2 text-xs font-bold text-slate-800 shadow-[3px_3px_0px_0px_#0F172A] sm:block">
          Controls: <strong>WASD / Arrows</strong> to Ride · <strong>Space</strong> for Poha-Jalebi Nitro
        </div>

        <div className="pointer-events-auto rounded-2xl border-2 border-slate-900 bg-white/95 px-4 py-3 shadow-[4px_4px_0px_0px_#0F172A]">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-2xl font-black text-slate-900">{speedKmh}</span>
            <span className="text-xs font-bold text-slate-500">KM/H</span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <div className="h-2 w-24 overflow-hidden rounded-full border border-slate-900 bg-slate-200">
              <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500" style={{ width: `${nitro}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Start Overlay */}
      {!started && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-w-md rounded-3xl border-2 border-slate-900 bg-[#FFFDF7] p-6 text-center shadow-[8px_8px_0px_0px_#6366F1]">
            <span className="inline-block rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-0.5 text-xs font-black text-slate-950">
              NERDS ROOM · MIT OPEN SOURCE
            </span>
            <h1 className="mt-3 text-3xl font-black text-slate-900">Indore Street Rush</h1>
            <p className="mt-2 text-xs font-medium text-slate-600">
              Ride across 3D Indore! Visit <strong>Rajwada, Sarafa Bazaar, Chappan Dukaan, Vijay Nagar &amp; Super Corridor</strong>, grab Poha-Jalebi Nitro boosts, and dodge auto-rickshaws.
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
        <div className="absolute right-4 top-20 z-10 max-w-xs rounded-2xl border-2 border-slate-900 bg-emerald-100 p-4 shadow-[5px_5px_0px_0px_#0F172A]">
          <div className="text-sm font-black text-emerald-950">Indore Tour Complete!</div>
          <p className="mt-1 text-xs font-medium text-emerald-900">
            You hit all 5 landmarks with <strong>{xp} XP</strong>!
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
