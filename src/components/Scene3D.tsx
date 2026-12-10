import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Colorway, ModelGeometryType } from '../data/catalog';

export type RenderMode = 'studio' | 'wireframe' | 'clay';
export type CameraViewPreset = '3/4' | 'front' | 'back' | 'side' | 'top';
export type ScrollBehaviorMode = 'orbit' | 'zoom';

interface Scene3DProps {
  modelType: ModelGeometryType;
  colorway: Colorway;
  renderMode?: RenderMode;
  cameraView?: CameraViewPreset;
  scrollMode?: ScrollBehaviorMode;
  autoRotate?: boolean;
  allowZoom?: boolean;
  className?: string;
}

const CAMERA_PRESETS: Record<CameraViewPreset, [number, number, number]> = {
  '3/4': [3.1, 1.25, 4.2],
  front: [0, 0.25, 5.2],
  back: [0, 0.3, -5.2],
  side: [5.2, 0.25, 0],
  top: [0, 5.2, 0.5],
};

/** Generates a subtle procedural woven textile / ripstop bump texture */
function createTextileBumpTexture(scale = 12): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Fine cross-hatch weave
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const shade = ((x + y) % 8 === 0) ? 155 : 105;
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(scale, scale);
  return tex;
}

function createMaterials(
  colorway: Colorway,
  renderMode: RenderMode,
  bumpTex: THREE.CanvasTexture
) {
  const isWire = renderMode === 'wireframe';
  const isClay = renderMode === 'clay';

  const primaryColor = isClay ? '#ded9d0' : colorway.primary;
  const secondaryColor = isClay ? '#c7c1b6' : colorway.secondary;
  const accentColor = isClay ? '#a8a196' : colorway.accent;
  const trimColor = isClay ? '#b8b1a6' : colorway.soleOrTrim;

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(primaryColor),
    roughness: isClay ? 0.85 : 0.62,
    metalness: isClay ? 0.04 : 0.08,
    sheen: isClay ? 0 : 0.9,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(secondaryColor),
    bumpMap: isClay || isWire ? null : bumpTex,
    bumpScale: 0.015,
    side: THREE.DoubleSide,
    wireframe: isWire,
  });

  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(secondaryColor),
    roughness: isClay ? 0.85 : 0.48,
    metalness: isClay ? 0.04 : 0.16,
    sheen: isClay ? 0 : 0.5,
    bumpMap: isClay || isWire ? null : bumpTex,
    bumpScale: 0.01,
    side: THREE.DoubleSide,
    wireframe: isWire,
  });

  const liningMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isClay ? '#9e978d' : '#090807'),
    roughness: 0.9,
    metalness: 0.05,
    side: THREE.DoubleSide,
    wireframe: isWire,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(trimColor),
    roughness: isClay ? 0.9 : 0.72,
    metalness: isClay ? 0.05 : 0.15,
    wireframe: isWire,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentColor),
    emissive: new THREE.Color(accentColor),
    emissiveIntensity: isClay ? 0.04 : isWire ? 0.8 : 0.28,
    roughness: 0.3,
    metalness: 0.45,
    wireframe: isWire,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isClay ? '#bcb5aa' : '#d6cfc4'),
    roughness: isClay ? 0.8 : 0.22,
    metalness: isClay ? 0.1 : 0.9,
    wireframe: isWire,
  });

  const tpuMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isClay ? '#cfcac0' : '#f3efe8'),
    roughness: isClay ? 0.8 : 0.18,
    metalness: 0.05,
    transparent: !isClay && !isWire,
    opacity: isClay || isWire ? 1 : 0.4,
    transmission: isClay || isWire ? 0 : 0.48,
    wireframe: isWire,
  });

  return { primaryMat, secondaryMat, liningMat, trimMat, accentMat, metalMat, tpuMat };
}

/**
 * Builds an anatomical ghost-mannequin tailored garment torso using a lofted
 * multi-ring BufferGeometry with realistic shoulder slope, chest curve, waist
 * taper, hip flare, and subtle vertical cloth drape folds.
 */
function createTailoredTorsoGeometry(isJacket: boolean): THREE.BufferGeometry {
  const heightSegments = 28;
  const radialSegments = 48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegments; iy++) {
    const v = iy / heightSegments; // 0 = bottom hem, 1 = neck/collar base
    const y = THREE.MathUtils.lerp(-1.05, 0.92, v);

    // Anatomical width (x) and depth (z) profile
    let rx = 0.66;
    let rz = 0.36;

    if (v < 0.15) {
      // Hem band slight taper
      rx = THREE.MathUtils.lerp(0.64, 0.68, v / 0.15);
      rz = THREE.MathUtils.lerp(0.34, 0.37, v / 0.15);
    } else if (v < 0.52) {
      // Waist taper -> ribcage
      const t = (v - 0.15) / 0.37;
      rx = THREE.MathUtils.lerp(0.68, 0.64, Math.sin(t * Math.PI) * 0.6) + t * 0.06;
      rz = THREE.MathUtils.lerp(0.37, 0.40, t);
    } else if (v < 0.84) {
      // Chest & broad shoulders
      const t = (v - 0.52) / 0.32;
      rx = THREE.MathUtils.lerp(0.70, 0.88, Math.sin(t * Math.PI * 0.5));
      rz = THREE.MathUtils.lerp(0.40, 0.41, t) - (t > 0.7 ? (t - 0.7) * 0.22 : 0);
    } else {
      // Natural shoulder slope inward to neck opening
      const t = (v - 0.84) / 0.16;
      rx = THREE.MathUtils.lerp(0.88, 0.32, Math.pow(t, 0.85));
      rz = THREE.MathUtils.lerp(0.35, 0.27, t);
    }

    for (let ix = 0; ix <= radialSegments; ix++) {
      const u = ix / radialSegments;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      // Subtle natural cloth drape folds
      const drape =
        Math.sin(theta * 5 + v * 3) * 0.014 * (1 - v * 0.5) +
        Math.cos(theta * 3 - v * 2) * 0.01;

      // Slight chest contour in front (+z), gentle spine hollow in back (-z)
      const chestContour =
        sinT > 0
          ? Math.sin(v * Math.PI) * 0.045 * sinT
          : Math.sin(v * Math.PI) * 0.02 * sinT;

      // Jacket center front slight overlap / placket crease
      const frontZipSplit =
        isJacket && sinT > 0.92 && v < 0.92 ? -0.018 : 0;

      const x = cosT * (rx + drape);
      const z = sinT * (rz + drape) + chestContour + frontZipSplit;

      // Slight collar dip at front neck
      let yOffset = 0;
      if (v > 0.9 && sinT > 0) {
        yOffset = -0.08 * sinT * ((v - 0.9) / 0.1);
      }

      positions.push(x, y + yOffset, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < radialSegments; ix++) {
      const a = iy * (radialSegments + 1) + ix;
      const b = a + radialSegments + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a naturally curved, tapered sleeve along a 3D spline curve
 * (shoulder -> upper arm -> bent elbow -> tapered wrist cuff).
 */
function createTailoredSleeveGeometry(side: -1 | 1): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.74, 0.72, 0.0),
    new THREE.Vector3(side * 0.96, 0.38, 0.02),
    new THREE.Vector3(side * 1.06, -0.08, 0.08),
    new THREE.Vector3(side * 1.08, -0.52, 0.22),
    new THREE.Vector3(side * 1.04, -0.84, 0.34),
  ]);

  const tubularSegments = 28;
  const radialSegments = 22;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Taper from armhole (0.27) -> elbow (0.21) -> wrist (0.15)
    const radius =
      t < 0.5
        ? THREE.MathUtils.lerp(0.27, 0.21, t * 2)
        : THREE.MathUtils.lerp(0.21, 0.155, (t - 0.5) * 2);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const angle = v * Math.PI * 2;
      const crease = Math.sin(angle * 4 + t * 8) * 0.008;
      const r = radius + crease;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);

      const vx = pt.x + r * (cos * N.x + sin * B.x);
      const vy = pt.y + r * (cos * N.y + sin * B.y);
      const vz = pt.z + r * (cos * N.z + sin * B.z);
      positions.push(vx, vy, vz);
      uvs.push(v, t);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildApparelGroup(
  style: 'jacket' | 'hoodie',
  colorway: Colorway,
  renderMode: RenderMode,
  bumpTex: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  const { primaryMat, secondaryMat, liningMat, trimMat, accentMat, metalMat } =
    createMaterials(colorway, renderMode, bumpTex);

  const isJacket = style === 'jacket';

  // 1. Sculpted Tailored Torso
  const torsoGeo = createTailoredTorsoGeometry(isJacket);
  const torso = new THREE.Mesh(torsoGeo, primaryMat);
  group.add(torso);

  // 2. Dark Interior Neck Hollow (ghost-mannequin depth)
  const neckHollowGeo = new THREE.CylinderGeometry(0.28, 0.25, 0.24, 24);
  const neckHollow = new THREE.Mesh(neckHollowGeo, liningMat);
  neckHollow.position.set(0, 0.85, 0);
  group.add(neckHollow);

  // 3. Curved Tailored Left & Right Sleeves + Ribbed Cuffs
  ([-1, 1] as const).forEach((side) => {
    const sleeveGeo = createTailoredSleeveGeometry(side);
    const sleeve = new THREE.Mesh(sleeveGeo, primaryMat);
    group.add(sleeve);

    const cuffGeo = new THREE.TorusGeometry(0.155, 0.032, 12, 24);
    const cuff = new THREE.Mesh(cuffGeo, trimMat);
    cuff.position.set(side * 1.04, -0.84, 0.34);
    cuff.rotation.x = Math.PI / 2 - 0.35;
    group.add(cuff);
  });

  // 4. Tailored Hem Band
  const hemGeo = new THREE.CylinderGeometry(0.65, 0.64, 0.14, 36, 1, true);
  hemGeo.scale(1.0, 1, 0.54);
  const hem = new THREE.Mesh(hemGeo, trimMat);
  hem.position.set(0, -1.03, 0);
  group.add(hem);

  if (isJacket) {
    // 5A. Asymmetric High Storm Collar
    const collarGeo = new THREE.CylinderGeometry(0.32, 0.33, 0.34, 28, 1, true, 0.25, Math.PI * 1.85);
    const collar = new THREE.Mesh(collarGeo, secondaryMat);
    collar.position.set(0, 1.02, -0.02);
    collar.rotation.y = Math.PI * 0.58;
    group.add(collar);

    // Sculpted Front Zipper Track & Storm Placket
    const placketCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.04, 0.35),
      new THREE.Vector3(0, -0.3, 0.40),
      new THREE.Vector3(0, 0.4, 0.44),
      new THREE.Vector3(0, 0.92, 0.28),
    ]);
    const zipGeo = new THREE.TubeGeometry(placketCurve, 20, 0.018, 8, false);
    const zip = new THREE.Mesh(zipGeo, metalMat);
    group.add(zip);

    // Metallic Zipper Puller
    const pullerGeo = new THREE.BoxGeometry(0.035, 0.08, 0.035);
    const puller = new THREE.Mesh(pullerGeo, metalMat);
    puller.position.set(0, 0.72, 0.38);
    puller.rotation.x = -0.3;
    group.add(puller);

    // Slanted Bonded Chest & Hand Welt Pockets
    ([-1, 1] as const).forEach((side) => {
      const weltGeo = new THREE.BoxGeometry(0.28, 0.035, 0.035);
      const chestWelt = new THREE.Mesh(weltGeo, secondaryMat);
      chestWelt.position.set(side * 0.34, 0.28, 0.39);
      chestWelt.rotation.y = side * -0.35;
      chestWelt.rotation.z = side * 0.22;
      group.add(chestWelt);

      const lowerWelt = new THREE.Mesh(weltGeo, trimMat);
      lowerWelt.position.set(side * 0.40, -0.45, 0.35);
      lowerWelt.rotation.y = side * -0.4;
      lowerWelt.rotation.z = side * 0.45;
      group.add(lowerWelt);
    });

    // Subtle Bonded Seam Accent Lines
    const seamCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.48, -0.95, 0.24),
      new THREE.Vector3(-0.46, 0.0, 0.34),
      new THREE.Vector3(-0.56, 0.68, 0.24),
    ]);
    const seamL = new THREE.Mesh(new THREE.TubeGeometry(seamCurveL, 16, 0.008, 6, false), accentMat);
    group.add(seamL);

    const seamCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.48, -0.95, 0.24),
      new THREE.Vector3(0.46, 0.0, 0.34),
      new THREE.Vector3(0.56, 0.68, 0.24),
    ]);
    const seamR = new THREE.Mesh(new THREE.TubeGeometry(seamCurveR, 16, 0.008, 6, false), accentMat);
    group.add(seamR);
  } else {
    // 5B. Sculpted Double-Layer Architectural Hood
    const hoodGeo = new THREE.SphereGeometry(0.42, 28, 22, 0, Math.PI * 1.45, 0, Math.PI * 0.82);
    hoodGeo.rotateY(Math.PI * 0.78);
    hoodGeo.scale(0.92, 1.08, 1.05);
    const hood = new THREE.Mesh(hoodGeo, primaryMat);
    hood.position.set(0, 1.08, -0.10);
    group.add(hood);

    // Kangaroo Pocket Contour
    const kPocketGeo = new THREE.CylinderGeometry(0.44, 0.48, 0.38, 24, 1, true, -Math.PI * 0.35, Math.PI * 0.7);
    const kPocket = new THREE.Mesh(kPocketGeo, secondaryMat);
    kPocket.position.set(0, -0.58, 0.08);
    group.add(kPocket);

    // Drawcords with Metallic Aglets
    [-0.1, 0.1].forEach((xOffset) => {
      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xOffset, 0.84, 0.28),
        new THREE.Vector3(xOffset * 1.1, 0.62, 0.42),
        new THREE.Vector3(xOffset * 1.15, 0.42, 0.44),
      ]);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 12, 0.012, 6, false), metalMat);
      group.add(cord);
    });
  }

  // 6. Back Architectural Details (Yoke Seam + Spine Pleat + Metallic Atelier Plate)
  const backYokeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, 0.56, -0.22),
    new THREE.Vector3(0, 0.52, -0.41),
    new THREE.Vector3(0.68, 0.56, -0.22),
  ]);
  const backYoke = new THREE.Mesh(
    new THREE.TubeGeometry(backYokeCurve, 20, 0.012, 8, false),
    secondaryMat
  );
  group.add(backYoke);

  const backSpineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.52, -0.41),
    new THREE.Vector3(0, -0.15, -0.40),
    new THREE.Vector3(0, -0.98, -0.34),
  ]);
  const backSpine = new THREE.Mesh(
    new THREE.TubeGeometry(backSpineCurve, 16, 0.01, 8, false),
    accentMat
  );
  group.add(backSpine);

  const backPlateGeo = new THREE.BoxGeometry(0.24, 0.075, 0.025);
  const backPlate = new THREE.Mesh(backPlateGeo, metalMat);
  backPlate.position.set(0, 0.72, -0.37);
  group.add(backPlate);

  // 7. Signature Woven Hem Tag
  const tagGeo = new THREE.BoxGeometry(0.16, 0.07, 0.025);
  const tag = new THREE.Mesh(tagGeo, accentMat);
  tag.position.set(0.46, -0.96, 0.27);
  tag.rotation.y = 0.45;
  group.add(tag);

  // 8. Orbital Kinetic Halo Ring
  const ringGeo = new THREE.TorusGeometry(1.62, 0.01, 12, 96);
  ringGeo.rotateX(Math.PI / 2.25);
  const ring = new THREE.Mesh(ringGeo, accentMat);
  ring.position.set(0, -1.28, 0);
  group.add(ring);

  return group;
}

/**
 * Builds an organic sculpted shoe-last upper using lofted cross-sections
 * from heel cup -> midfoot arch -> tapered rounded toe box.
 */
function createSculptedShoeLastGeometry(isBoot: boolean): THREE.BufferGeometry {
  const lengthSegs = 28;
  const radialSegs = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs; // 0 = heel (-1.25), 1 = toe (+1.3)
    const x = THREE.MathUtils.lerp(-1.22, 1.28, t);

    // Width (z) and height (y) of shoe cross-section
    let width = 0.42;
    let height = 0.38;
    let centerY = 0.05;

    if (t < 0.25) {
      // Rounded heel cup
      const k = t / 0.25;
      width = THREE.MathUtils.lerp(0.26, 0.40, Math.sin(k * Math.PI * 0.5));
      height = THREE.MathUtils.lerp(0.32, isBoot ? 0.62 : 0.42, k);
      centerY = isBoot ? THREE.MathUtils.lerp(0.18, 0.34, k) : 0.08;
    } else if (t < 0.62) {
      // Midfoot & instep
      const k = (t - 0.25) / 0.37;
      width = THREE.MathUtils.lerp(0.40, 0.46, Math.sin(k * Math.PI * 0.5));
      height = THREE.MathUtils.lerp(isBoot ? 0.62 : 0.42, 0.28, k);
      centerY = THREE.MathUtils.lerp(isBoot ? 0.34 : 0.08, -0.04, k);
    } else {
      // Sleek tapered toe box
      const k = (t - 0.62) / 0.38;
      width = THREE.MathUtils.lerp(0.46, 0.16, Math.pow(k, 1.3));
      height = THREE.MathUtils.lerp(0.28, 0.09, Math.pow(k, 1.1));
      centerY = THREE.MathUtils.lerp(-0.04, -0.14, k);
    }

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const angle = u * Math.PI * 2;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      // Flatten the bottom sole contact
      const py = sinA < 0 ? centerY + sinA * height * 0.55 : centerY + sinA * height;
      const pz = cosA * width;

      positions.push(x, py, pz);
      uvs.push(t, u);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + radialSegs + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildFootwearGroup(
  style: 'sneaker' | 'boot',
  colorway: Colorway,
  renderMode: RenderMode,
  bumpTex: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  const { primaryMat, secondaryMat, trimMat, accentMat, metalMat, tpuMat } =
    createMaterials(colorway, renderMode, bumpTex);

  const isBoot = style === 'boot';

  // 1. Sculpted Rocker Outsole
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-1.32, -0.16);
  soleShape.quadraticCurveTo(-0.6, -0.26, 0.2, -0.22);
  soleShape.quadraticCurveTo(0.95, -0.2, 1.38, -0.04);
  soleShape.quadraticCurveTo(1.42, 0.10, 1.15, 0.14);
  soleShape.quadraticCurveTo(0.3, 0.12, -0.4, 0.14);
  soleShape.quadraticCurveTo(-1.15, 0.20, -1.32, 0.04);
  soleShape.closePath();

  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.82,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  soleGeo.center();
  const soleMesh = new THREE.Mesh(soleGeo, trimMat);
  soleMesh.position.set(0, -0.42, 0);
  group.add(soleMesh);

  // 2. Organic Sculpted Shoe Upper Last
  const upperGeo = createSculptedShoeLastGeometry(isBoot);
  const upperMesh = new THREE.Mesh(upperGeo, primaryMat);
  group.add(upperMesh);

  // 3. Nitrogen Cushion Pods
  const podPositions = [-0.82, -0.32, 0.25, 0.78];
  podPositions.forEach((px, idx) => {
    const podGeo = new THREE.CapsuleGeometry(0.055, 0.15, 6, 12);
    podGeo.rotateZ(Math.PI / 2);
    const pod = new THREE.Mesh(podGeo, accentMat);
    pod.position.set(px, -0.43 + idx * 0.015, 0.48);
    group.add(pod);

    const podMirror = pod.clone();
    podMirror.position.z = -0.48;
    group.add(podMirror);
  });

  // 4. Translucent TPU Heel Exoskeleton + Back Heel Spine & Pull Tab
  const cageGeo = new THREE.TorusGeometry(0.42, 0.048, 12, 28, Math.PI * 1.15);
  cageGeo.rotateX(Math.PI / 2);
  cageGeo.rotateZ(Math.PI * 0.42);
  const cage = new THREE.Mesh(cageGeo, tpuMat);
  cage.position.set(-0.84, -0.04, 0);
  group.add(cage);

  const heelSpineGeo = new THREE.BoxGeometry(0.06, isBoot ? 0.72 : 0.45, 0.16);
  const heelSpine = new THREE.Mesh(heelSpineGeo, accentMat);
  heelSpine.position.set(-1.21, isBoot ? 0.24 : 0.06, 0);
  heelSpine.rotation.z = 0.14;
  group.add(heelSpine);

  const pullTabGeo = new THREE.TorusGeometry(0.08, 0.02, 8, 18);
  const pullTab = new THREE.Mesh(pullTabGeo, metalMat);
  pullTab.position.set(-1.08, isBoot ? 0.85 : 0.48, 0);
  pullTab.rotation.y = Math.PI / 2;
  group.add(pullTab);

  // 5. Padded Collar Ring
  const collarGeo = new THREE.TorusGeometry(0.32, 0.085, 14, 28);
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.scale(1.15, 0.82, 1.0);
  const collar = new THREE.Mesh(collarGeo, secondaryMat);
  collar.position.set(-0.62, isBoot ? 0.76 : 0.38, 0);
  collar.rotation.z = -0.15;
  group.add(collar);

  // 6. Metallic Eyelets & Cross-Laces
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const lx = THREE.MathUtils.lerp(-0.18, 0.50, t);
    const ly = THREE.MathUtils.lerp(isBoot ? 0.46 : 0.34, 0.09, t);

    const eyeletGeo = new THREE.TorusGeometry(0.032, 0.01, 8, 16);
    const leftEyelet = new THREE.Mesh(eyeletGeo, metalMat);
    leftEyelet.position.set(lx, ly, 0.26);
    leftEyelet.rotation.y = Math.PI / 2;
    group.add(leftEyelet);

    const rightEyelet = leftEyelet.clone();
    rightEyelet.position.z = -0.26;
    group.add(rightEyelet);

    const laceGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8);
    laceGeo.rotateX(Math.PI / 2);
    const lace = new THREE.Mesh(laceGeo, i === 0 ? accentMat : metalMat);
    lace.position.set(lx, ly + 0.015, 0);
    lace.rotation.y = i % 2 === 0 ? 0.22 : -0.22;
    group.add(lace);
  }

  // 7. Floating Kinetic Halo Ring
  const haloGeo = new THREE.TorusGeometry(1.68, 0.01, 12, 96);
  haloGeo.rotateX(Math.PI / 2.2);
  const halo = new THREE.Mesh(haloGeo, accentMat);
  halo.position.set(0, -0.76, 0);
  group.add(halo);

  return group;
}

export const Scene3D: React.FC<Scene3DProps> = ({
  modelType,
  colorway,
  renderMode = 'studio',
  cameraView = '3/4',
  scrollMode = 'zoom',
  autoRotate = true,
  allowZoom = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraView];
    targetCameraPosRef.current = new THREE.Vector3(preset[0], preset[1], preset[2]);
    if (controlsRef.current && cameraView !== '3/4') {
      controlsRef.current.autoRotate = false;
    } else if (controlsRef.current && cameraView === '3/4') {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [cameraView, autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();

    const initialPos = CAMERA_PRESETS[cameraView];
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(initialPos[0], initialPos[1], initialPos[2]);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = allowZoom && scrollMode === 'zoom';
    controls.enablePan = false;
    controls.autoRotate = autoRotate && cameraView === '3/4';
    controls.autoRotateSpeed = 1.4;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.5;

    const handleWheel = (e: WheelEvent) => {
      if (scrollMode !== 'orbit') return;
      e.preventDefault();
      targetCameraPosRef.current = null;
      controls.autoRotate = false;
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta -= e.deltaY * 0.0045;
      offset.setFromSpherical(spherical);
      camera.position.copy(controls.target).add(offset);
      camera.lookAt(controls.target);
    };

    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });

    const ambientLight = new THREE.AmbientLight('#f3efe8', 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#fff8ee', 2.3);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#d8d0c4', 1.0);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(colorway.accent, 5.2, 12);
    rimLight.position.set(-2.5, 2.2, -3.2);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(10, 24, colorway.accent, '#22201d');
    grid.position.y = modelType === 'jacket' || modelType === 'hoodie' ? -1.42 : -0.92;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.24;
    scene.add(grid);

    const particleCount = 45;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: colorway.accent,
      size: 0.026,
      transparent: true,
      opacity: 0.42,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const bumpTex = createTextileBumpTexture(14);
    const productGroup =
      modelType === 'sneaker' || modelType === 'boot'
        ? buildFootwearGroup(modelType, colorway, renderMode, bumpTex)
        : buildApparelGroup(modelType, colorway, renderMode, bumpTex);

    scene.add(productGroup);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      productGroup.position.y = Math.sin(elapsed * 1.35) * 0.05;
      particles.rotation.y = elapsed * 0.035;

      if (targetCameraPosRef.current) {
        camera.position.lerp(targetCameraPosRef.current, 0.1);
        if (camera.position.distanceTo(targetCameraPosRef.current) < 0.03) {
          targetCameraPosRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('wheel', handleWheel);
      controls.dispose();
      bumpTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelType, colorway, renderMode, autoRotate, allowZoom, scrollMode]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full cursor-grab active:cursor-grabbing select-none ${className}`}
      aria-label={`Interactive 3D ${modelType} viewer`}
    />
  );
};
