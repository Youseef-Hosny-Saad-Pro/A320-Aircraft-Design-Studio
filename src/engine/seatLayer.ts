import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { A320_ENVELOPE } from "../data/a320Reference";

/**
 * Passenger cabin seat layer.
 *
 * Illustrative 6-abreast economy layout (3-3 triple-seat benches, ~0.49 m pitch width,
 * 0.64 m aisle, 30 rows / 180 seats) styled after modern cobalt-blue economy triple
 * assemblies with slate-navy headrest covers, silver-grey sculpted armrests, brushed
 * aluminum under-seat pedestals, under-seat life-vest pouches with red pull-straps,
 * and under-seat IFE/power modules.
 *
 * Coordinates: +X starboard, +Y up, -Z toward the nose (seats face -Z).
 */

export const SEAT_FLOOR_Y = -0.64;
const SEAT_PITCH = 0.72;
const SEAT_WIDTH = 0.49;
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

/** Woven cobalt-blue mesh upholstery: colour + micro-knit bump texture. */
function fabricTextures(base: string, dark: string, light: string, repeat: number, stitched = true) {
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
      c.globalAlpha = 0.28;
      c.fillRect(x, y, cell - 1, cell - 1);
      b.fillStyle = over ? "#dedede" : "#2e2e2e";
      b.fillRect(x, y, cell - 1, cell - 1);
    }
  }
  c.globalAlpha = 1;

  if (stitched) {
    c.strokeStyle = "rgba(8, 22, 68, 0.22)";
    b.strokeStyle = "#222222";
    c.lineWidth = b.lineWidth = 1.2;
    for (let i = -256; i < 512; i += 32) {
      for (const g of [c, b]) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 256, 256);
        g.moveTo(i + 256, 0);
        g.lineTo(i, 256);
        g.stroke();
      }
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

function rbox(w: number, h: number, d: number, r: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 2, r);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

/** Place a rounded box in reclined backrest coordinates relative to hinge (sx, 0.44, 0.19). */
function backPart(
  w: number,
  h: number,
  d: number,
  r: number,
  sx: number,
  lx: number,
  ly: number,
  lz: number,
  tilt = -0.15,
  extraRx = 0,
  extraRy = 0,
) {
  const g = new RoundedBoxGeometry(w, h, d, 2, r);
  if (extraRx) g.rotateX(extraRx);
  if (extraRy) g.rotateY(extraRy);
  g.translate(lx, ly, lz);
  g.rotateX(tilt);
  g.translate(sx, 0.44, 0.19);
  return g;
}

/**
 * Material slots for the 3-seat triple bench:
 * 0: cobalt-blue woven seat fabric
 * 1: slate-navy antimacassar headrest cover
 * 2: sculpted silver-grey side/back shroud & boomerang armrest arms
 * 3: brushed aluminum pedestals, tubular cradle, track feet & seatbelt buckles
 * 4: silver-metallic under-seat life-vest pouches & rear tray tables
 * 5: bright red life-vest pull-straps
 * 6: charcoal IFE/power boxes, seatbelt straps & latch trim
 */
function tripleSeatGeometry(outerDir: 1 | -1): THREE.BufferGeometry {
  const pieces: Piece[] = [];
  const add = (geom: THREE.BufferGeometry, mat: number) => pieces.push({ geom, mat });

  const tilt = -0.15;

  for (const s of [-1, 0, 1] as const) {
    const sx = s * SEAT_WIDTH;

    // Seat pan cushion + sculpted front thigh bolster
    add(rbox(0.45, 0.088, 0.43, 0.028, sx, 0.432, -0.025), 0);
    add(rbox(0.445, 0.068, 0.095, 0.03, sx, 0.452, -0.205), 0);
    // Silver-grey under-pan structural shell
    add(rbox(0.42, 0.034, 0.41, 0.014, sx, 0.382, -0.015), 2);

    // Seatbelt webbing + brushed metal clasp resting across the cushion
    add(rbox(0.034, 0.012, 0.21, 0.004, sx - 0.08, 0.48, -0.01, 0.03, 0.65), 6);
    add(rbox(0.034, 0.012, 0.21, 0.004, sx + 0.08, 0.48, -0.01, 0.03, -0.65), 6);
    add(rbox(0.056, 0.018, 0.044, 0.006, sx, 0.483, -0.055), 3);

    // Reclined backrest cushion & ergonomic lumbar bolsters
    add(backPart(0.425, 0.56, 0.064, 0.028, sx, 0, 0.31, -0.015, tilt), 0);
    add(backPart(0.056, 0.4, 0.058, 0.022, sx, -0.18, 0.24, -0.035, tilt), 0);
    add(backPart(0.056, 0.4, 0.058, 0.022, sx, 0.18, 0.24, -0.035, tilt), 0);

    // Sculpted upper headrest cushion + angled lateral wings
    add(backPart(0.365, 0.17, 0.078, 0.03, sx, 0, 0.66, -0.022, tilt), 0);
    add(backPart(0.058, 0.16, 0.082, 0.022, sx, -0.175, 0.655, -0.045, tilt, 0, 0.22), 0);
    add(backPart(0.058, 0.16, 0.082, 0.022, sx, 0.175, 0.655, -0.045, tilt, 0, -0.22), 0);

    // Slate-navy leatherette antimacassar headrest cover draped over center top
    add(backPart(0.215, 0.175, 0.022, 0.008, sx, 0, 0.655, -0.064, tilt), 1);
    add(backPart(0.215, 0.026, 0.092, 0.01, sx, 0, 0.742, -0.024, tilt), 1);

    // Silver-grey molded rear backrest shell + tray table + pocket
    add(backPart(0.415, 0.62, 0.045, 0.02, sx, 0, 0.35, 0.028, tilt), 2);
    add(backPart(0.33, 0.27, 0.016, 0.007, sx, 0, 0.31, 0.055, tilt), 4);
    add(backPart(0.05, 0.02, 0.018, 0.005, sx, 0, 0.46, 0.06, tilt), 6);
    add(backPart(0.3, 0.12, 0.018, 0.008, sx, 0, 0.12, 0.056, tilt), 6);

    // Under-seat silver life-vest pouch with bright red pull-tab strap
    add(rbox(0.315, 0.185, 0.056, 0.016, sx, 0.215, -0.17), 4);
    add(rbox(0.295, 0.014, 0.01, 0.003, sx, 0.245, -0.198), 2);
    add(rbox(0.295, 0.014, 0.01, 0.003, sx, 0.175, -0.198), 2);
    add(rbox(0.032, 0.195, 0.014, 0.004, sx, 0.215, -0.201), 5);
  }

  // 4 curved armrests (outer wall, 2 shared inner, aisle) with cobalt-blue padded caps
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const ax = k * SEAT_WIDTH;
    // Swept boomerang silver armrest arm
    add(rbox(0.036, 0.036, 0.36, 0.014, ax, 0.625, 0.005, 0.05), 2);
    add(rbox(0.034, 0.18, 0.058, 0.014, ax, 0.53, 0.16, -0.25), 2);
    // Cobalt-blue padded armrest top cap
    add(rbox(0.044, 0.024, 0.31, 0.01, ax, 0.648, -0.015, 0.05), 0);
  }

  // Sculpted silver-grey outer end shroud sweeping down to the cradle frame (matching photo right flank)
  const ox = outerDir * (1.5 * SEAT_WIDTH + 0.018);
  add(rbox(0.042, 0.24, 0.44, 0.018, ox, 0.45, 0.01, -0.08), 2);
  add(rbox(0.038, 0.22, 0.09, 0.016, ox, 0.29, 0.15, 0.18), 2);

  // Inner aisle end shroud
  const ix = -outerDir * (1.5 * SEAT_WIDTH + 0.016);
  add(rbox(0.038, 0.22, 0.42, 0.016, ix, 0.45, 0.01, -0.08), 2);

  // 2 main brushed-aluminum pedestals between seats (at ±0.5 * SEAT_WIDTH) + floor track feet
  for (const px of [-0.5 * SEAT_WIDTH, 0.5 * SEAT_WIDTH]) {
    add(rbox(0.032, 0.36, 0.038, 0.008, px, 0.205, -0.115), 3);
    add(rbox(0.032, 0.36, 0.038, 0.008, px, 0.205, 0.155), 3);
    add(rbox(0.028, 0.028, 0.28, 0.008, px, 0.21, 0.02, -0.58), 3);
    // Floor rail track foot & mounting lugs
    add(rbox(0.052, 0.022, 0.35, 0.008, px, 0.012, 0.02), 3);
    add(rbox(0.068, 0.018, 0.055, 0.006, px, 0.01, -0.14), 3);
    add(rbox(0.068, 0.018, 0.055, 0.006, px, 0.01, 0.17), 3);
  }

  // Horizontal aluminum spar cross-beams tying the 3 seats & pedestals together
  for (const [by, bz] of [
    [0.145, -0.115],
    [0.34, -0.115],
    [0.34, 0.155],
  ]) {
    const beam = new THREE.CylinderGeometry(0.017, 0.017, 1.44, 10);
    beam.rotateZ(Math.PI / 2);
    beam.translate(0, by, bz);
    add(beam, 3);
  }

  // Swept tubular outer aluminum cradle loop under the outer seat (signature frame in photo)
  const cradleLoop = (xPos: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xPos, 0.34, -0.115),
      new THREE.Vector3(xPos, 0.12, -0.115),
      new THREE.Vector3(xPos, 0.055, 0.02),
      new THREE.Vector3(xPos, 0.08, 0.17),
      new THREE.Vector3(xPos, 0.34, 0.155),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.016, 8, false);
  };
  add(cradleLoop(outerDir * 1.46 * SEAT_WIDTH), 3);
  add(cradleLoop(-outerDir * 1.46 * SEAT_WIDTH), 3);

  // 2 dark charcoal under-seat IFE / power electronics modules beside the pedestals
  for (const bx of [-0.5 * SEAT_WIDTH + 0.065, 0.5 * SEAT_WIDTH - 0.065]) {
    add(rbox(0.072, 0.115, 0.17, 0.01, bx, 0.25, -0.15), 6);
  }

  const bySlot: THREE.BufferGeometry[] = [];
  for (let slot = 0; slot < 7; slot++) {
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
  /** Keep clipping planes synchronized with section view. */
  setClippingPlanes: (planes: THREE.Plane[]) => void;
  dispose: () => void;
}

export function createSeatLayer(): SeatLayerHandle {
  const group = new THREE.Group();
  group.name = "Passenger seat layer";
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

  // Royal cobalt-blue woven mesh fabric + dark slate-navy antimacassar headrest cover
  const fab = fabricTextures("#1d4cc9", "#102d86", "#4b7ef0", 4, true);
  const fabHead = fabricTextures("#35425d", "#242e44", "#506185", 2, false);

  const materials = [
    // 0: Cobalt blue woven fabric
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        ...fab,
        bumpScale: 1.5,
        roughness: 0.78,
        metalness: 0,
        sheen: 0.9,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(0x6fa2ff),
      }),
    ),
    // 1: Slate-navy leatherette headrest cover
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        ...fabHead,
        bumpScale: 0.65,
        roughness: 0.56,
        metalness: 0.04,
        sheen: 0.35,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color(0x8ba0c4),
      }),
    ),
    // 2: Sculpted silver-grey composite shroud & armrest arms
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xa4acb8,
        roughness: 0.38,
        metalness: 0.32,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
      }),
    ),
    // 3: Brushed aluminum structural pedestals, cross-beams, cradle loop & seatbelt buckles
    track(
      new THREE.MeshStandardMaterial({
        color: 0xc2cad2,
        roughness: 0.26,
        metalness: 0.9,
      }),
    ),
    // 4: Silver-metallic molded life-vest pouches & rear tray tables
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xc9d0d8,
        roughness: 0.34,
        metalness: 0.28,
        clearcoat: 0.28,
      }),
    ),
    // 5: Bright red life-vest pull-straps
    track(
      new THREE.MeshStandardMaterial({
        color: 0xc82626,
        roughness: 0.62,
        metalness: 0.05,
      }),
    ),
    // 6: Charcoal avionics/IFE boxes, seatbelt webbing & latch trim
    track(
      new THREE.MeshStandardMaterial({
        color: 0x1e242d,
        roughness: 0.65,
        metalness: 0.12,
      }),
    ),
  ];

  const geoLeft = track(tripleSeatGeometry(-1));
  const geoRight = track(tripleSeatGeometry(1));

  // Row positions: widen pitch around the overwing exit rows.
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
  const meshL = new THREE.InstancedMesh(geoLeft, materials, ROWS);
  const meshR = new THREE.InstancedMesh(geoRight, materials, ROWS);
  for (const m of [meshL, meshR]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.raycast = () => undefined;
  }
  const mat4 = new THREE.Matrix4();
  rowZ.forEach((rz, r) => {
    mat4.makeTranslation(-blockCenter, SEAT_FLOOR_Y, rz);
    meshL.setMatrixAt(r, mat4);
    mat4.makeTranslation(blockCenter, SEAT_FLOOR_Y, rz);
    meshR.setMatrixAt(r, mat4);
  });
  meshL.instanceMatrix.needsUpdate = true;
  meshR.instanceMatrix.needsUpdate = true;
  meshL.computeBoundingSphere();
  meshR.computeBoundingSphere();
  group.add(meshL, meshR);

  // Carpeted cabin floor with darker aisle runner.
  const zA = rowZ[0] - 0.9;
  const zB = rowZ[ROWS - 1] + 0.9;
  const carpet = carpetTextures();
  carpet.map?.repeat.set(5, (zB - zA) / 0.7);
  carpet.bumpMap?.repeat.set(5, (zB - zA) / 0.7);
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      ...carpet,
      bumpScale: 1.5,
      roughness: 0.95,
    }),
  );
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(3.56, zB - zA)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, SEAT_FLOOR_Y + 0.004, (zA + zB) / 2);
  floor.receiveShadow = true;
  floor.raycast = () => undefined;
  group.add(floor);

  const runnerMat = track(new THREE.MeshStandardMaterial({ color: 0x3a4658, roughness: 0.9 }));
  const runner = new THREE.Mesh(track(new THREE.PlaneGeometry(AISLE_HALF * 2 - 0.04, zB - zA)), runnerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, SEAT_FLOOR_Y + 0.008, (zA + zB) / 2);
  runner.receiveShadow = true;
  runner.raycast = () => undefined;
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
  aisleLights.frustumCulled = false;
  aisleLights.raycast = () => undefined;

  const readGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 12));
  const readLights = new THREE.InstancedMesh(readGeo, glowWarm, ROWS * 6);
  readLights.frustumCulled = false;
  readLights.raycast = () => undefined;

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
  aisleLights.instanceMatrix.needsUpdate = true;
  readLights.instanceMatrix.needsUpdate = true;
  group.add(aisleLights, readLights);

  const ceilY = SEAT_FLOOR_Y + 2.12;
  const ceil = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.012, zB - zA)), glowWarm);
  ceil.position.set(0, ceilY, (zA + zB) / 2);
  ceil.raycast = () => undefined;
  group.add(ceil);

  for (const side of [-1, 1]) {
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.018, zB - zA)), glowBlue);
    bar.position.set(side * 1.0, ceilY - 0.1, (zA + zB) / 2);
    bar.raycast = () => undefined;
    group.add(bar);
  }
  for (const ez of [exitA, exitB]) {
    for (const side of [-1, 1]) {
      const sign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.09, 0.02)), glowGreen);
      sign.position.set(side * 1.45, ceilY - 0.28, ez);
      sign.userData.exitSign = true;
      sign.raycast = () => undefined;
      group.add(sign);
    }
  }

  // Soft cabin lighting, kept at zero intensity until the layer is shown so
  // shader light count never changes.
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

  const allMaterials: THREE.Material[] = [...materials, floorMat, runnerMat, glowWarm, glowBlue, glowGreen];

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
    setClippingPlanes: (planes) => {
      for (const m of allMaterials) {
        m.clippingPlanes = planes;
        m.needsUpdate = true;
      }
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
      for (const m of [fab.map, fab.bumpMap, fabHead.map, fabHead.bumpMap, carpet.map, carpet.bumpMap]) m?.dispose();
    },
  };
}
