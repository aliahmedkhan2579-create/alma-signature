import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for Node.js GLTFExporter
if (typeof global.FileReader === 'undefined') {
  global.FileReader = class FileReader {
    constructor() {
      this.onloadend = null;
      this.result = null;
    }
    readAsArrayBuffer(blob) {
      if (blob.arrayBuffer) {
        blob.arrayBuffer().then((buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend({ target: this });
        });
      } else {
        const buf = Buffer.from(blob);
        this.result = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
        if (this.onloadend) this.onloadend({ target: this });
      }
    }
  };
}

console.log('--- Generating Photorealistic & Extreme Performance 3D Perfume Bottle Model ---');

const rootGroup = new THREE.Group();
rootGroup.name = "Alma_Signature_Flacon_Root";

// 1. FLACON GLASS HULL (High precision rounded rectangular prism)
// Width: 1.36, Height: 1.70, Depth: 0.86
function createRoundedBox(width, height, depth, radius, smoothness = 4) {
  const shape = new THREE.Shape();
  const w = width / 2;
  const h = height / 2;
  const r = radius;

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const extrudeSettings = {
    steps: 1,
    depth: depth - r * 2,
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: smoothness
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.center();
  return geom;
}

// Glass hull: width 1.36, height 1.70, depth 0.86, corner radius 0.10
const glassGeom = createRoundedBox(1.36, 1.70, 0.86, 0.10, 4);
glassGeom.translate(0, -0.20, 0); // Centers flacon body from y = -1.05 to y = 0.65

const glassMat = new THREE.MeshPhysicalMaterial({
  name: "Material_Obsidian_Glass",
  color: 0x111116,
  metalness: 0.05,
  roughness: 0.03,
  transmission: 0.94,
  ior: 1.52,
  thickness: 0.40,
  specularIntensity: 1.2,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02
});

const glassMesh = new THREE.Mesh(glassGeom, glassMat);
glassMesh.name = "Flacon_Glass_Hull";
rootGroup.add(glassMesh);

// 2. INNER AMBER EXTRACT LIQUID VOLUME
// Width: 1.22, Height: 1.52, Depth: 0.72, corner radius 0.08
const liquidGeom = createRoundedBox(1.22, 1.52, 0.72, 0.08, 3);
liquidGeom.translate(0, -0.22, 0); // Positioned inside glass hull

const liquidMat = new THREE.MeshStandardMaterial({
  name: "Material_Amber_Extrait_Liquid",
  color: 0xd97706,
  emissive: 0xb45309,
  emissiveIntensity: 0.60,
  roughness: 0.08,
  metalness: 0.0
});

const liquidMesh = new THREE.Mesh(liquidGeom, liquidMat);
liquidMesh.name = "Inner_Amber_Liquid";
rootGroup.add(liquidMesh);

// 3. GOLD NECK COLLAR & BASE RING
const neckGroup = new THREE.Group();
neckGroup.name = "Gold_Neck_Collar_Group";

// Torus base ring on bottle shoulder (y = 0.66)
const collarRingGeom = new THREE.TorusGeometry(0.24, 0.04, 8, 24);
collarRingGeom.rotateX(Math.PI / 2);
collarRingGeom.translate(0, 0.67, 0);

// Stepped collar cylinder (y = 0.67 to 0.88)
const collarCylinderGeom = new THREE.CylinderGeometry(0.20, 0.22, 0.20, 24);
collarCylinderGeom.translate(0, 0.77, 0);

// Merge collar parts
const goldMat = new THREE.MeshStandardMaterial({
  name: "Material_Polished_24K_Gold",
  color: 0xf5cf78,
  metalness: 0.96,
  roughness: 0.12
});

const collarRingMesh = new THREE.Mesh(collarRingGeom, goldMat);
collarRingMesh.name = "Gold_Collar_Ring";
neckGroup.add(collarRingMesh);

const collarCylinderMesh = new THREE.Mesh(collarCylinderGeom, goldMat);
collarCylinderMesh.name = "Gold_Collar_Cylinder";
neckGroup.add(collarCylinderMesh);

rootGroup.add(neckGroup);

// 4. SIGNATURE FLARED TRUMPET / TULIP GOBLET CAP
// Uses LatheGeometry for authentic continuous curves
const capPoints = [
  new THREE.Vector2(0.22, 0.88),  // Collar seating base
  new THREE.Vector2(0.25, 0.93),  // Lower rim
  new THREE.Vector2(0.31, 0.99),  // Waist ring bulge
  new THREE.Vector2(0.24, 1.07),  // Inward cinched waist
  new THREE.Vector2(0.22, 1.13),  // Waist center
  new THREE.Vector2(0.25, 1.21),  // Start of dramatic flare
  new THREE.Vector2(0.33, 1.33),  // Parabolic upward curve
  new THREE.Vector2(0.44, 1.45),  // Mid trumpet bell
  new THREE.Vector2(0.57, 1.56),  // Upper trumpet lip
  new THREE.Vector2(0.63, 1.62),  // Outer top rim edge
  new THREE.Vector2(0.60, 1.64),  // Rounded crest
  new THREE.Vector2(0.53, 1.63),  // Inner rim taper
  new THREE.Vector2(0.38, 1.61),  // Dished dome transition
  new THREE.Vector2(0.18, 1.60),  // Center dome dish
  new THREE.Vector2(0.00, 1.59)   // Apex center
];

const capGeom = new THREE.LatheGeometry(capPoints, 28);
const capMesh = new THREE.Mesh(capGeom, goldMat);
capMesh.name = "Gold_Trumpet_Cap";
rootGroup.add(capMesh);

// 5. FRONT BRAND LABEL PLAQUE
// Label aspect ratio: 235 / 326 = 0.7208
// Width: 0.88, Height: 1.22
// Glass front face is at z = 0.43 + bevel 0.10 = 0.43 (centered)
// Mounting at z = 0.440 with polygonOffset guarantees crisp rendering without clipping
const labelGeom = new THREE.PlaneGeometry(0.88, 1.22);
labelGeom.translate(0, -0.20, 0.440);

const labelMat = new THREE.MeshStandardMaterial({
  name: "Material_Front_Label_Plaque",
  color: 0xffffff,
  roughness: 0.20,
  metalness: 0.15,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2
});

const labelMesh = new THREE.Mesh(labelGeom, labelMat);
labelMesh.name = "Front_Label_Plaque";
rootGroup.add(labelMesh);

// 6. BACK MONOGRAM PLAQUE
const backGeom = new THREE.PlaneGeometry(0.88, 1.22);
backGeom.rotateY(Math.PI);
backGeom.translate(0, -0.20, -0.440);

const backMat = new THREE.MeshStandardMaterial({
  name: "Material_Back_Monogram_Plaque",
  color: 0x111116,
  roughness: 0.25,
  metalness: 0.10,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2
});

const backMesh = new THREE.Mesh(backGeom, backMat);
backMesh.name = "Back_Monogram_Plaque";
rootGroup.add(backMesh);

// 7. CONTACT SHADOW DISC (mounted right under bottle base)
// Base of flacon is at y = -1.05
const shadowGeom = new THREE.PlaneGeometry(1.65, 1.20);
shadowGeom.rotateX(-Math.PI / 2);
shadowGeom.translate(0, -1.055, 0);

const shadowMat = new THREE.MeshBasicMaterial({
  name: "Material_Contact_Shadow",
  color: 0x050505,
  transparent: true,
  opacity: 0.75,
  depthWrite: false
});

const shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
shadowMesh.name = "Contact_Shadow_Disc";
rootGroup.add(shadowMesh);

// 8. PORTORO MARBLE PEDESTAL PLINTH
// Top is at y = -1.06, height 0.35 -> bottom at y = -1.41
const pedestalGeom = new THREE.CylinderGeometry(1.45, 1.48, 0.35, 32);
pedestalGeom.translate(0, -1.235, 0);

const marbleMat = new THREE.MeshStandardMaterial({
  name: "Material_Portoro_Marble_Pedestal",
  color: 0x22201d,
  roughness: 0.25,
  metalness: 0.12
});

const pedestalMesh = new THREE.Mesh(pedestalGeom, marbleMat);
pedestalMesh.name = "Marble_Pedestal_Plinth";
rootGroup.add(pedestalMesh);

// Count total vertices and faces
let totalVertices = 0;
let totalFaces = 0;
rootGroup.traverse((child) => {
  if (child.isMesh && child.geometry) {
    const pos = child.geometry.attributes.position;
    if (pos) totalVertices += pos.count;
    if (child.geometry.index) totalFaces += child.geometry.index.count / 3;
    else if (pos) totalFaces += pos.count / 3;
    console.log(`Mesh: ${child.name.padEnd(30)} | Vertices: ${pos ? pos.count : 0}`);
  }
});

console.log(`\nTOTAL MODEL VERTICES: ${totalVertices}`);
console.log(`TOTAL MODEL FACES:    ${Math.round(totalFaces)}`);

// Export as optimized GLB
const exporter = new GLTFExporter();
exporter.parse(
  rootGroup,
  (gltf) => {
    const buffer = Buffer.from(gltf);
    const sizeKB = buffer.length / 1024;
    console.log(`\nSUCCESS! Exported GLB Size: ${sizeKB.toFixed(2)} KB (${buffer.length} bytes)`);

    const targets = [
      path.resolve('public/models/alma-perfume-bottle-opt.glb'),
      path.resolve('public/models/alma-perfume-bottle.glb'),
      path.resolve('src/assets/models/alma-perfume-bottle.glb')
    ];

    targets.forEach((target) => {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, buffer);
      console.log(`Saved to: ${target}`);
    });
  },
  (err) => {
    console.error('Export Error:', err);
  },
  { binary: true }
);
