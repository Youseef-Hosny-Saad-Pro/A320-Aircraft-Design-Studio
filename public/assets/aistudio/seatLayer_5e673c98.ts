import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { A320_ENVELOPE } from "../data/a320Reference";

/**
 * Passenger cabin seat layer.
 *
 * Illustrative 6-abreast economy layout (3-3, 0.43 m seats, 0.64 m aisle,
 * ~28/29 in pitch) after the A320 cabin cross-section and seating plan.
 * Seats are instanced, so the full 180-seat cabin costs only a few draw calls.
 * Coordinates: +X starboard, +Y up, -Z toward the nose (seats face -Z).
 */

export const SEAT_FLOOR_Y = -0.64;
const SEAT_PITCH = 0.72;
const SEAT_WIDTH = 0.5; // 0.43 m cushion + armrest
const AISLE_HALF = 0.32;
const ROWS = 30;
const FIRST_ROW_Z = -12.4;

type Maybe<T> = T | null;

function canvas(size: number): Maybe<[HTMLCanvasElement, CanvasRenderingContext2D]> {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  return ctx ? [c, ctx] : null;
}

function finish(tex: THREE.CanvasTexture, repeat: number, srgb: boolean) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Woven upholstery: colour + bump from the same herringbone thread pattern. */
function fabricTextures(base: string, dark: string, light: string, repeat: number) {
  const made = canvas(256);
  const bump = canvas(256);
  if (!made || !bump) return {};
  const [, c] = made;
  const [, b] = bump;
  c.fillStyle = base;
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);
  const cell = 4;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const over = ((x / cell + Math.floor(y / cell / 2)) & 1) === 0;
      c.fillStyle = over ? light : dark;
      c.globalAlpha = 0.22;
      c.fillRect(x, y, cell - 1, cell - 1);
      b.fillStyle = over ? "#d8d8d8" : "#303030";
      b.fillRect(x, y, cell - 1, cell - 1);
    }
  }
  c.globalAlpha = 1;
  // subtle large stitched diamond quilting
  c.strokeStyle = "rgba(0,0,0,0.18)";
  b.strokeStyle = "#101010";
  c.lineWidth = b.lineWidth = 1.5;
  for (let i = -256; i < 512; i += 64) {
    for (const g of [c, b]) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 256, 256);
      g.moveTo(i + 256, 0);
      g.lineTo(i, 256);
      g.stroke();
    }
  }
  return {
    map: finish(new THREE.CanvasTexture(made[0]), repeat, true),
    bumpMap: finish(new THREE.CanvasTexture(bump[0]), repeat, false),
  };
}

function carpetTextures() {
  const made = canvas(256);
  const bump = canvas(256);
  if (!made || !bump) return {};
  const [, c] = made;
  const [, b] = bump;
  c.fillStyle = "#26303c";
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = rand();
    c.fillStyle = `rgba(${70 + v * 60},${90 + v * 60},${120 + v * 70},0.35)`;
    c.fillRect(x, y, 2, 2);
    b.fillStyle = `rgb(${90 + v * 120},${90 + v * 120},${90 + v * 120})`;
    b.fillRect(x, y, 2, 2);
  }
  c.strokeStyle = "rgba(120,160,210,0.22)";
  c.lineWidth = 2;
  for (let i = 0; i < 256; i += 32) {
    c.strokeRect(i, i, 32, 32);
  }
  return {
    map: finish(new THREE.CanvasTexture(made[0]), 1, true),
    bumpMap: finish(new THREE.CanvasTexture(bump[0]), 1, false),
  };
}

type Piece = { geom: THREE.BufferGeometry; mat: number };

function rbox(w: number, h: number, d: number, r: number, x: number, y: number, z: number, rx = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 4, r);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  return g;
}

/** Material slots: 0 fabric, 1 headrest cover, 2 plastic, 3 metal, 4 tray, 5 accent. */
function seatGeometry(armSide: 1 | -1): THREE.BufferGeometry {
  const pieces: Piece[] = [];
  const add = (geom: THREE.BufferGeometry, mat: number) => pieces.push({ geom, mat });
  const baseY = 0.0; // relative to floor
  // seat pan and cushion
  add(rbox(0.43, 0.075, 0.45, 0.03, 0, baseY + 0.43, -0.02), 0);
  add(rbox(0.41, 0.045, 0.43, 0.02, 0, baseY + 0.39, -0.02), 2);
  // front lip bolster
  add(rbox(0.42, 0.06, 0.07, 0.028, 0, baseY + 0.455, -0.2), 0);
  // backrest shell and cushion (leaning back toward +Z)
  const tilt = -0.14;
  add(rbox(0.41, 0.6, 0.075, 0.035, 0, baseY + 0.78, 0.235, tilt), 2);
  add(rbox(0.375, 0.52, 0.055, 0.03, 0, baseY + 0.8, 0.2, tilt), 0);
  // lumbar bolsters
  add(rbox(0.05, 0.36, 0.06, 0.022, -0.17, baseY + 0.72, 0.185, tilt), 0);
  add(rbox(0.05, 0.36, 0.06, 0.022, 0.17, baseY + 0.72, 0.185, tilt), 0);
  // headrest with cover and side wings
  add(rbox(0.33, 0.15, 0.085, 0.035, 0, baseY + 1.1, 0.17, tilt), 1);
  add(rbox(0.05, 0.14, 0.09, 0.02, -0.17, baseY + 1.08, 0.135, tilt - 0.1), 1);
  add(rbox(0.05, 0.14, 0.09, 0.02, 0.17, baseY + 1.08, 0.135, tilt - 0.1), 1);
  add(rbox(0.1, 0.11, 0.05, 0.02, 0, baseY + 1.04, 0.225, tilt), 2);
  // seat-back tray table and latch (on the rear face, which faces the next row)
  add(rbox(0.33, 0.28, 0.015, 0.008, 0, baseY + 0.74, 0.282, tilt), 4);
  add(rbox(0.05, 0.02, 0.02, 0.006, 0, baseY + 0.9, 0.295, tilt), 5);
  // seat-back pocket
  add(rbox(0.3, 0.12, 0.02, 0.01, 0, baseY + 0.55, 0.285, tilt), 5);
  // armrest on one side with support post
  const ax = armSide * 0.235;
  add(rbox(0.045, 0.04, 0.4, 0.016, ax, baseY + 0.64, 0.02), 2);
  add(rbox(0.035, 0.2, 0.06, 0.012, ax, baseY + 0.52, 0.17), 2);
  // legs / spreader and track feet
  for (const lz of [-0.12, 0.17]) {
    const leg = new THREE.CylinderGeometry(0.014, 0.018, 0.4, 10);
    leg.translate(0.17 * armSide, baseY + 0.2, lz);
    add(leg, 3);
    const leg2 = leg.clone();
    leg2.translate(-0.34 * armSide, 0, 0);
    add(leg2, 3);
  }
  const beam = new THREE.CylinderGeometry(0.016, 0.016, 0.5, 10);
  beam.rotateZ(Math.PI / 2);
  beam.translate(0, baseY + 0.3, 0.02);
  add(beam, 3);
  const foot = rbox(0.46, 0.025, 0.06, 0.01, 0, baseY + 0.012, 0.17);
  add(foot, 3);
  const foot2 = rbox(0.46, 0.025, 0.06, 0.01, 0, baseY + 0.012, -0.12);
  add(foot2, 3);

  const bySlot: THREE.BufferGeometry[] = [];
  for (let slot = 0; slot < 6; slot++) {
    const list = pieces
      .filter((p) => p.mat === slot)
      .map((p) => (p.geom.index ? p.geom.toNonIndexed() : p.geom));
    if (list.length) bySlot.push(mergeGeometries(list, false)!);
    else bySlot.push(new THREE.BoxGeometry(0.001, 0.001, 0.001).toNonIndexed());
  }
  const merged = mergeGeometries(bySlot, true)!;
  merged.computeBoundingSphere();
  return merged;
}

export interface SeatLayerHandle {
  group: THREE.Group;
  /** Animate subtle light breathing and keep intensities in sync with visibility. */
  update: (time: number, visible: boolean) => void;
  dispose: () => void;
}

export function createSeatLayer(): SeatLayerHandle {
  const group = new THREE.Group();
  group.name = "Passenger seat layer";
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

  const fab = fabricTextures("#1d4f8f", "#0d2a52", "#5f96d6", 3);
  const fabHead = fabricTextures("#9fb6d0", "#5d7391", "#d4e3f5", 3);
  const materials = [
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        ...fab,
        bumpScale: 1.4,
        roughness: 0.82,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color(0x7fb2ff),
      }),
    ),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        ...fabHead,
        bumpScale: 1.2,
        roughness: 0.78,
        sheen: 1,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(0xffffff),
      }),
    ),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2a3037,
        roughness: 0.42,
        metalness: 0.1,
        clearcoat: 0.6,
        clearcoatRoughness: 0.35,
      }),
    ),
    track(new THREE.MeshStandardMaterial({ color: 0xaeb7bf, roughness: 0.28, metalness: 1 })),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0x7d868e,
        roughness: 0.36,
        metalness: 0.05,
        clearcoat: 0.4,
      }),
    ),
    track(new THREE.MeshStandardMaterial({ color: 0x151a20, roughness: 0.7, metalness: 0.05 })),
  ];

  const geoLeft = track(seatGeometry(1));
  const geoRight = track(seatGeometry(-1));

  // Row positions: widen the pitch around the overwing exit rows.
  const rowZ: number[] = [];
  let z = FIRST_ROW_Z;
  const exitA = A320_ENVELOPE.overwingExitFwdZ;
  const exitB = A320_ENVELOPE.overwingExitAftZ;
  for (let r = 0; r < ROWS; r++) {
    if (r > 0) {
      z += SEAT_PITCH;
      const prev = z - SEAT_PITCH;
      if (prev < exitA - 0.5 && z >= exitA - 0.5) z += 0.28;
      if (prev < exitB + 0.5 && z >= exitB + 0.5) z += 0.28;
    }
    rowZ.push(z);
  }

  const blockCenter = AISLE_HALF + SEAT_WIDTH * 1.5;
  const meshL = new THREE.InstancedMesh(geoLeft, materials, ROWS * 3);
  const meshR = new THREE.InstancedMesh(geoRight, materials, ROWS * 3);
  for (const m of [meshL, meshR]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
  }
  const mat4 = new THREE.Matrix4();
  rowZ.forEach((rz, r) => {
    for (let s = 0; s < 3; s++) {
      const off = (s - 1) * SEAT_WIDTH;
      mat4.makeTranslation(-blockCenter + off, SEAT_FLOOR_Y, rz);
      meshL.setMatrixAt(r * 3 + s, mat4);
      mat4.makeTranslation(blockCenter + off, SEAT_FLOOR_Y, rz);
      meshR.setMatrixAt(r * 3 + s, mat4);
    }
  });
  group.add(meshL, meshR);

  // Carpeted cabin floor with a darker aisle runner.
  const zA = rowZ[0] - 0.9;
  const zB = rowZ[ROWS - 1] + 0.9;
  const carpet = carpetTextures();
  carpet.map?.repeat.set(5, (zB - zA) / 0.7);
  carpet.bumpMap?.repeat.set(5, (zB - zA) / 0.7);
  const floor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.6, zB - zA)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        ...carpet,
        bumpScale: 1.5,
        roughness: 0.95,
      }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, SEAT_FLOOR_Y + 0.004, (zA + zB) / 2);
  floor.receiveShadow = true;
  group.add(floor);

  const runner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(AISLE_HALF * 2 - 0.04, zB - zA)),
    track(new THREE.MeshStandardMaterial({ color: 0x3a4658, roughness: 0.9 })),
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, SEAT_FLOOR_Y + 0.008, (zA + zB) / 2);
  runner.receiveShadow = true;
  group.add(runner);

  // Emissive hardware: aisle path lights, overhead reading lights, ceiling strips, exit signs.
  const glowWarm = track(
    new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xfff0d0, emissiveIntensity: 2.2 }),
  );
  const glowBlue = track(
    new THREE.MeshStandardMaterial({ color: 0x0a1a30, emissive: 0x58b4ff, emissiveIntensity: 2.8 }),
  );
  const glowGreen = track(
    new THREE.MeshStandardMaterial({ color: 0x06210f, emissive: 0x39ff7a, emissiveIntensity: 2.6 }),
  );

  const stripGeo = track(new THREE.BoxGeometry(0.022, 0.012, 0.16));
  const aisleLights = new THREE.InstancedMesh(stripGeo, glowBlue, ROWS * 2);
  const readGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 16));
  const readLights = new THREE.InstancedMesh(readGeo, glowWarm, ROWS * 6);
  const readY = 1.28;
  rowZ.forEach((rz, r) => {
    mat4.makeTranslation(-AISLE_HALF + 0.02, SEAT_FLOOR_Y + 0.016, rz + 0.1);
    aisleLights.setMatrixAt(r * 2, mat4);
    mat4.makeTranslation(AISLE_HALF - 0.02, SEAT_FLOOR_Y + 0.016, rz + 0.1);
    aisleLights.setMatrixAt(r * 2 + 1, mat4);
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        const x = side * blockCenter + (s - 1) * SEAT_WIDTH * side * 0.9;
        mat4.makeTranslation(x, SEAT_FLOOR_Y + readY + 0.45, rz + 0.1);
        readLights.setMatrixAt(r * 6 + (side < 0 ? 0 : 3) + s, mat4);
      }
    }
  });
  group.add(aisleLights, readLights);

  const ceilY = SEAT_FLOOR_Y + 2.12;
  const ceilGeo = track(new THREE.BoxGeometry(0.2, 0.012, zB - zA));
  const ceil = new THREE.Mesh(ceilGeo, glowWarm);
  ceil.position.set(0, ceilY, (zA + zB) / 2);
  group.add(ceil);
  for (const side of [-1, 1]) {
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.018, zB - zA)), glowBlue);
    bar.position.set(side * 1.0, ceilY - 0.1, (zA + zB) / 2);
    group.add(bar);
  }
  for (const ez of [exitA, exitB]) {
    for (const side of [-1, 1]) {
      const sign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.09, 0.02)), glowGreen);
      sign.position.set(side * 1.45, ceilY - 0.28, ez);
      sign.userData.exitSign = true;
      group.add(sign);
    }
  }

  // Soft cabin lighting, kept at zero intensity until the layer is shown so
  // the shader light count (and hence material compilation) never changes.
  const lights: THREE.PointLight[] = [];
  const lightZs = [-11, -6.5, -2, 2.5, 7];
  for (const lz of lightZs) {
    const l = new THREE.PointLight(0xffe6c0, 0, 9, 1.6);
    l.position.set(0, SEAT_FLOOR_Y + 1.7, lz);
    group.add(l);
    lights.push(l);
  }
  const accent = new THREE.PointLight(0x4aa8ff, 0, 7, 1.8);
  accent.position.set(0, SEAT_FLOOR_Y + 0.35, -4);
  group.add(accent);
  lights.push(accent);

  group.visible = false;
  const base = lights.map((l) => (l === accent ? 6 : 9));
  return {
    group,
    update: (time, visible) => {
      group.visible = visible;
      const pulse = 0.96 + Math.sin(time * 0.0016) * 0.04;
      lights.forEach((l, i) => {
        l.intensity = visible ? base[i] * pulse : 0;
      });
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
      for (const m of [fab.map, fab.bumpMap, fabHead.map, fabHead.bumpMap, carpet.map, carpet.bumpMap]) m?.dispose();
    },
  };
}
