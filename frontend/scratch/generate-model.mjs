import fs from 'fs';
import path from 'path';

// Polyfill FileReader for Node.js
class MockFileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
}
global.FileReader = MockFileReader;

async function run() {
  const THREE = await import('three');
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');

  const scene = new THREE.Scene();
  scene.name = "Alma_Signature_Executive_Flacon_Scene";

  // Root Bottle Group
  const bottleGroup = new THREE.Group();
  bottleGroup.name = "Alma_Executive_Perfume_Bottle";

  // 1. FLACON GLASS BODY (Rounded Beveled Cuboid)
  // Width X: 1.35, Depth Z: 0.92, Height Y: 1.62
  const shape = new THREE.Shape();
  const w = 1.35, d = 0.92, r = 0.16;
  const x = -w / 2, y = -d / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + d - r);
  shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  shape.lineTo(x + r, y + d);
  shape.quadraticCurveTo(x, y + d, x, y + d - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const extrudeSettings = {
    depth: 1.62,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 2,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    curveSegments: 24
  };
  // Extrude along Z then rotate around X so Y becomes vertical
  const glassGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  glassGeom.rotateX(Math.PI / 2);
  glassGeom.center(); // Centered at (0, 0, 0), front face is at z = +0.89

  // Glass Material: Deep obsidian tinted glass with crystal transmission
  const glassMat = new THREE.MeshPhysicalMaterial({
    name: "Obsidian_Flacon_Glass",
    color: 0x18181c,
    metalness: 0.04,
    roughness: 0.03,
    transmission: 0.88,
    ior: 1.52,
    thickness: 0.85,
    specularIntensity: 1.0,
    specularColor: new THREE.Color(0xffffff),
    clearcoat: 1.0,
    clearcoatRoughness: 0.03
  });

  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  glassMesh.name = "Flacon_Glass_Hull";
  bottleGroup.add(glassMesh);

  // 1b. FLACON BEVELED SHOULDERS & NECK COLLAR JUNCTION
  const shoulderGeom = new THREE.CylinderGeometry(0.38, 0.52, 0.16, 48);
  shoulderGeom.translate(0, 0.88, 0);
  const shoulderMesh = new THREE.Mesh(shoulderGeom, glassMat);
  shoulderMesh.name = "Flacon_Glass_Shoulders";
  bottleGroup.add(shoulderMesh);

  // 2. INNER PERFUME LIQUID VOLUME (Amber Golden Extrait de Parfum)
  const liquidShape = new THREE.Shape();
  const lw = 1.15, ld = 0.72, lr = 0.12;
  const lx = -lw / 2, ly = -ld / 2;
  liquidShape.moveTo(lx + lr, ly);
  liquidShape.lineTo(lx + lw - lr, ly);
  liquidShape.quadraticCurveTo(lx + lw, ly, lx + lw, ly + lr);
  liquidShape.lineTo(lx + lw, ly + ld - lr);
  liquidShape.quadraticCurveTo(lx + lw, ly + ld, lx + lw - lr, ly + ld);
  liquidShape.lineTo(lx + lr, ly + ld);
  liquidShape.quadraticCurveTo(lx, ly + ld, lx, ly + ld - lr);
  liquidShape.lineTo(lx, ly + lr);
  liquidShape.quadraticCurveTo(lx, ly, lx + lr, ly);

  const liquidExtrudeSettings = {
    depth: 1.30,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    curveSegments: 16
  };
  const liquidGeom = new THREE.ExtrudeGeometry(liquidShape, liquidExtrudeSettings);
  liquidGeom.rotateX(Math.PI / 2);
  liquidGeom.center();
  liquidGeom.translate(0, -0.12, 0);

  const liquidMat = new THREE.MeshPhysicalMaterial({
    name: "Extrait_Amber_Liquid",
    color: 0xd48c18,
    metalness: 0.0,
    roughness: 0.06,
    transmission: 0.75,
    ior: 1.44,
    emissive: 0x3d2005,
    emissiveIntensity: 0.25,
    attenuationColor: new THREE.Color(0xec9a18),
    attenuationDistance: 0.6
  });
  const liquidMesh = new THREE.Mesh(liquidGeom, liquidMat);
  liquidMesh.name = "Extrait_Liquid_Volume";
  bottleGroup.add(liquidMesh);

  // 3. GOLD NECK ATOMIZER & COLLAR RINGS
  const goldMat = new THREE.MeshStandardMaterial({
    name: "Polished_24K_Gold",
    color: 0xf5cf78,
    metalness: 0.98,
    roughness: 0.14,
    envMapIntensity: 2.0
  });

  const collarBaseGeom = new THREE.CylinderGeometry(0.34, 0.38, 0.12, 48);
  collarBaseGeom.translate(0, 0.98, 0);
  const collarBaseMesh = new THREE.Mesh(collarBaseGeom, goldMat);
  collarBaseMesh.name = "Gold_Collar_Base";
  bottleGroup.add(collarBaseMesh);

  const collarRingGeom = new THREE.TorusGeometry(0.36, 0.035, 24, 48);
  collarRingGeom.rotateX(Math.PI / 2);
  collarRingGeom.translate(0, 0.98, 0);
  const collarRingMesh = new THREE.Mesh(collarRingGeom, goldMat);
  collarRingMesh.name = "Gold_Collar_Ring";
  bottleGroup.add(collarRingMesh);

  const nozzleGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.16, 32);
  nozzleGeom.translate(0, 1.10, 0);
  const nozzleMesh = new THREE.Mesh(nozzleGeom, goldMat);
  nozzleMesh.name = "Sprayer_Atomizer_Nozzle";
  bottleGroup.add(nozzleMesh);

  // 4. SIGNATURE TRUMPET / GOBLET GOLD CAP (Lathe Geometry matching executive.jpg)
  const capPoints = [];
  capPoints.push(new THREE.Vector2(0.28, 0.0));
  capPoints.push(new THREE.Vector2(0.38, 0.0));
  capPoints.push(new THREE.Vector2(0.42, 0.08));
  capPoints.push(new THREE.Vector2(0.34, 0.20));
  capPoints.push(new THREE.Vector2(0.38, 0.32));
  capPoints.push(new THREE.Vector2(0.48, 0.46));
  capPoints.push(new THREE.Vector2(0.60, 0.62));
  capPoints.push(new THREE.Vector2(0.70, 0.74));
  capPoints.push(new THREE.Vector2(0.68, 0.78));
  capPoints.push(new THREE.Vector2(0.54, 0.76));
  capPoints.push(new THREE.Vector2(0.0, 0.73));

  const capGeom = new THREE.LatheGeometry(capPoints, 64);
  capGeom.translate(0, 1.05, 0);
  const capMesh = new THREE.Mesh(capGeom, goldMat);
  capMesh.name = "Executive_Trumpet_Gold_Cap";
  bottleGroup.add(capMesh);

  // 5. FRONT BRAND LABEL PLAQUE (MOUNTED CLEARLY ON FRONT FACE at Z = 0.925)
  const labelGeom = new THREE.PlaneGeometry(0.92, 1.18);
  labelGeom.translate(0, -0.04, 0.925); // In front of glass face (0.89) to prevent Z-fighting
  const labelMat = new THREE.MeshStandardMaterial({
    name: "Alma_Executive_Label",
    color: 0x070707,
    metalness: 0.1,
    roughness: 0.25,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const labelMesh = new THREE.Mesh(labelGeom, labelMat);
  labelMesh.name = "Executive_Front_Label_Plaque";
  bottleGroup.add(labelMesh);

  // 5b. BACK EMBOSSED BRAND MONOGRAM (Visible during 360-degree rotation at Z = -0.925)
  const backLabelGeom = new THREE.PlaneGeometry(0.85, 1.05);
  backLabelGeom.rotateY(Math.PI);
  backLabelGeom.translate(0, -0.04, -0.925);
  const backLabelMat = new THREE.MeshStandardMaterial({
    name: "Alma_Executive_Back_Badge",
    color: 0x090909,
    metalness: 0.2,
    roughness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const backLabelMesh = new THREE.Mesh(backLabelGeom, backLabelMat);
  backLabelMesh.name = "Executive_Back_Badge_Plaque";
  bottleGroup.add(backLabelMesh);

  // 6. PORTORO BLACK & GOLD MARBLE DISPLAY PEDESTAL
  const pedestalGeom = new THREE.CylinderGeometry(1.08, 1.18, 0.18, 64);
  pedestalGeom.translate(0, -0.98, 0);
  const pedestalMat = new THREE.MeshStandardMaterial({
    name: "Portoro_Black_Gold_Marble",
    color: 0x141416,
    metalness: 0.2,
    roughness: 0.2
  });
  const pedestalMesh = new THREE.Mesh(pedestalGeom, pedestalMat);
  pedestalMesh.name = "Marble_Display_Pedestal";
  bottleGroup.add(pedestalMesh);

  // 7. AMBER ACCENT GEMSTONE ON PEDESTAL
  const gemGeom = new THREE.OctahedronGeometry(0.12, 1);
  gemGeom.scale(1.2, 0.8, 1.0);
  gemGeom.translate(-0.68, -0.84, 0.62);
  const gemMat = new THREE.MeshPhysicalMaterial({
    name: "Amber_Gemstone_Accent",
    color: 0xf59e0b,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.85,
    ior: 1.6
  });
  const gemMesh = new THREE.Mesh(gemGeom, gemMat);
  gemMesh.name = "Amber_Gemstone_Facet";
  bottleGroup.add(gemMesh);

  // Center the whole bottle vertically around origin:
  // Cap top is at 1.83, pedestal bottom is at -1.07. Center is ~0.38
  bottleGroup.position.set(0, -0.38, 0);
  scene.add(bottleGroup);

  // Export to GLB
  const exporter = new GLTFExporter();
  exporter.parse(
    scene,
    (glb) => {
      const pubPath = path.resolve('public/models/alma-perfume-bottle.glb');
      const srcPath = path.resolve('src/assets/models/alma-perfume-bottle.glb');
      fs.mkdirSync(path.dirname(pubPath), { recursive: true });
      fs.mkdirSync(path.dirname(srcPath), { recursive: true });

      const buffer = Buffer.from(glb);
      fs.writeFileSync(pubPath, buffer);
      fs.writeFileSync(srcPath, buffer);

      console.log(`Successfully generated and saved GLB model:`);
      console.log(`- ${pubPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
      console.log(`- ${srcPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
    },
    (err) => {
      console.error('Export error:', err);
    },
    { binary: true }
  );
}

run().catch(console.error);
