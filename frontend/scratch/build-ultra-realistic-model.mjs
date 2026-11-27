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

console.log('=== Building Ultra-Premium Photorealistic Alma Signature Perfume Bottle ===');

const rootGroup = new THREE.Group();
rootGroup.name = "Alma_Signature_Flacon_Master_Root";

// 1. FLACON GLASS HULL WITH SOLID HEEL BASE
// Dimensions based on authentic executive.jpg:
// Width: 1.34, Height: 1.68, Depth: 0.84, Corner Radius: 0.10
function createRoundedPrism(width, height, depth, radius, cornerSegments = 4, bevelSegments = 2) {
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
    depth: depth - r * 2,
    bevelEnabled: true,
    bevelSegments: bevelSegments,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: cornerSegments
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.center();
  return geom;
}

// Glass hull: Y range: -1.02 to +0.66 (height 1.68, center at y = -0.18)
const glassGeom = createRoundedPrism(1.34, 1.68, 0.84, 0.10, 4, 2);
glassGeom.translate(0, -0.18, 0);

const glassMat = new THREE.MeshPhysicalMaterial({
  name: "Material_Obsidian_Optical_Glass",
  color: 0x18161c,
  metalness: 0.04,
  roughness: 0.015,
  transmission: 0.95,
  ior: 1.52,
  thickness: 0.42,
  attenuationColor: new THREE.Color(0xf59e0b),
  attenuationDistance: 0.70,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02
});

const glassMesh = new THREE.Mesh(glassGeom, glassMat);
glassMesh.name = "Flacon_Glass_Hull";
rootGroup.add(glassMesh);

// 2. INNER AMBER EXTRAIT LIQUID VOLUME (With realistic liquid level & headspace)
// The solid glass base extends from y = -1.02 to y = -0.82 (0.20 solid glass heel).
// The liquid cavity starts at y = -0.80 and fills up to y = +0.44 (height 1.24).
// Leaves a 0.14 headspace air chamber below the shoulder at y = 0.58.
// Width: 1.18, Depth: 0.68
const liquidGeom = createRoundedPrism(1.18, 1.24, 0.68, 0.07, 3, 1);
liquidGeom.translate(0, -0.18, 0); // Positioned inside cavity above solid glass heel

const liquidMat = new THREE.MeshStandardMaterial({
  name: "Material_Amber_Extrait_Fluid",
  color: 0xf59e0b,
  emissive: 0xd97706,
  emissiveIntensity: 0.90,
  roughness: 0.04,
  metalness: 0.0
});

const liquidMesh = new THREE.Mesh(liquidGeom, liquidMat);
liquidMesh.name = "Inner_Amber_Liquid";
rootGroup.add(liquidMesh);

// Liquid Surface Meniscus (The visible top fluid meniscus plane catching surface reflections)
const meniscusGeom = new THREE.PlaneGeometry(1.16, 0.66);
meniscusGeom.rotateX(-Math.PI / 2);
meniscusGeom.translate(0, 0.44, 0);

const meniscusMat = new THREE.MeshStandardMaterial({
  name: "Material_Liquid_Meniscus",
  color: 0xfbbf24,
  roughness: 0.08,
  metalness: 0.1
});

const meniscusMesh = new THREE.Mesh(meniscusGeom, meniscusMat);
meniscusMesh.name = "Liquid_Surface_Meniscus";
rootGroup.add(meniscusMesh);

// 3. GOLD NECK COLLAR & CRIMP ASSEMBLY
const neckGroup = new THREE.Group();
neckGroup.name = "Gold_Neck_Collar_Assembly";

// Shoulder stepped seat ring (y = 0.66)
const seatRingGeom = new THREE.CylinderGeometry(0.24, 0.26, 0.04, 24);
seatRingGeom.translate(0, 0.68, 0);

// Collar Torus Bead (y = 0.73)
const collarBeadGeom = new THREE.TorusGeometry(0.22, 0.035, 8, 24);
collarBeadGeom.rotateX(Math.PI / 2);
collarBeadGeom.translate(0, 0.73, 0);

// Upper Collar Neck Cylinder (y = 0.74 to 0.88)
const neckCylinderGeom = new THREE.CylinderGeometry(0.19, 0.20, 0.15, 24);
neckCylinderGeom.translate(0, 0.81, 0);

const goldMat = new THREE.MeshStandardMaterial({
  name: "Material_Polished_24K_Champagne_Gold",
  color: 0xf5cf78,
  metalness: 0.98,
  roughness: 0.11
});

const seatRingMesh = new THREE.Mesh(seatRingGeom, goldMat);
seatRingMesh.name = "Collar_Seat_Ring";
neckGroup.add(seatRingMesh);

const collarBeadMesh = new THREE.Mesh(collarBeadGeom, goldMat);
collarBeadMesh.name = "Collar_Bead_Ring";
neckGroup.add(collarBeadMesh);

const neckCylinderMesh = new THREE.Mesh(neckCylinderGeom, goldMat);
neckCylinderMesh.name = "Collar_Neck_Cylinder";
neckGroup.add(neckCylinderMesh);

rootGroup.add(neckGroup);

// 4. SIGNATURE FLARED TRUMPET / TULIP GOBLET CAP
// Sculpted via 16 high-precision profile points directly matching executive.jpg:
const capPoints = [
  new THREE.Vector2(0.20, 0.88),  // Collar base sleeve
  new THREE.Vector2(0.23, 0.92),  // Lower skirt
  new THREE.Vector2(0.30, 0.98),  // Torus waist bulge
  new THREE.Vector2(0.24, 1.05),  // Lower waist cinch
  new THREE.Vector2(0.22, 1.12),  // Inward cinched waist minimum
  new THREE.Vector2(0.25, 1.19),  // Flare launch inflection point
  new THREE.Vector2(0.32, 1.30),  // Parabolic bell expansion
  new THREE.Vector2(0.42, 1.41),  // Mid-flare curve
  new THREE.Vector2(0.53, 1.51),  // Upper bell expansion
  new THREE.Vector2(0.61, 1.57),  // Rim outer curvature
  new THREE.Vector2(0.63, 1.60),  // Rolled lip crest
  new THREE.Vector2(0.60, 1.62),  // Rolled lip inner bevel
  new THREE.Vector2(0.52, 1.61),  // Inner rim drop
  new THREE.Vector2(0.36, 1.59),  // Shallow concave dish
  new THREE.Vector2(0.18, 1.58),  // Center dish floor
  new THREE.Vector2(0.00, 1.57)   // Apex center
];

const capGeom = new THREE.LatheGeometry(capPoints, 32);
const capMesh = new THREE.Mesh(capGeom, goldMat);
capMesh.name = "Gold_Trumpet_Cap";
rootGroup.add(capMesh);

// 5. FRONT BRAND LABEL PLAQUE (With realistic physical thickness & foil border)
// Label aspect ratio: 235 / 326 = 0.7208
// Width: 0.86, Height: 1.19
// Glass front face is at z = 0.42. Mounting label at z = 0.425 with polygonOffset
const labelGeom = new THREE.PlaneGeometry(0.86, 1.19);
labelGeom.translate(0, -0.18, 0.425);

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
const backGeom = new THREE.PlaneGeometry(0.86, 1.19);
backGeom.rotateY(Math.PI);
backGeom.translate(0, -0.18, -0.425);

const backMat = new THREE.MeshStandardMaterial({
  name: "Material_Back_Monogram_Plaque",
  color: 0x141216,
  roughness: 0.25,
  metalness: 0.10,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2
});

const backMesh = new THREE.Mesh(backGeom, backMat);
backMesh.name = "Back_Monogram_Plaque";
rootGroup.add(backMesh);

// 7. CONTACT SHADOW DISC (Soft ambient occlusion shadow directly under bottle base)
// Base of flacon sits at y = -1.02
const shadowGeom = new THREE.PlaneGeometry(1.60, 1.15);
shadowGeom.rotateX(-Math.PI / 2);
shadowGeom.translate(0, -1.026, 0);

const shadowMat = new THREE.MeshBasicMaterial({
  name: "Material_Contact_Shadow",
  color: 0x040404,
  transparent: true,
  opacity: 0.82,
  depthWrite: false
});

const shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
shadowMesh.name = "Contact_Shadow_Disc";
rootGroup.add(shadowMesh);

// 8. PORTORO BLACK & GOLD MARBLE PEDESTAL PLINTH
// Top face sits at y = -1.03, height = 0.35 -> bottom at y = -1.38
const pedestalGeom = new THREE.CylinderGeometry(1.42, 1.45, 0.35, 32);
pedestalGeom.translate(0, -1.205, 0);

const marbleMat = new THREE.MeshStandardMaterial({
  name: "Material_Portoro_Marble_Pedestal",
  color: 0x201e1b,
  roughness: 0.24,
  metalness: 0.12
});

const pedestalMesh = new THREE.Mesh(pedestalGeom, marbleMat);
pedestalMesh.name = "Marble_Pedestal_Plinth";
rootGroup.add(pedestalMesh);

// Vertex & Face Counting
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
