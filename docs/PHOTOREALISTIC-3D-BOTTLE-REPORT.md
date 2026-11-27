# Alma Signature — Photorealistic 3D Perfume Bottle Engineering Report

**Project Directory:** `C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom\`  
**Reference Asset:** `src/assets/executive.jpg` (Official Alma Signature Executive Extrait de Parfum photograph)  
**Target Viewport:** `http://127.0.0.1:5173/`  
**Execution Date:** November 25, 2026  
**Specialist Role:** Senior Three.js / WebGL Engineer & 3D Product Visualization Artist  

---

## 1. Executive Summary

This engineering sprint transformed the 3D perfume bottle visual in the Alma Signature homepage hero from a basic geometric representation into a **photorealistic luxury product showcase** matching the authentic client photograph (`executive.jpg`).

Key visual realism milestones achieved:
1. **Authentic Bottle Proportions**:
   - Re-engineered geometry based directly on the actual 50ml Alma Signature Executive Extrait flacon: softened rounded corners (`r = 0.10`), sleek rectangular proportions (width `1.36`, depth `0.86`, height `1.70`), and curved shoulder taper.
2. **True Optical Glass & Amber Meniscus Core**:
   - `MeshPhysicalMaterial` configured with physical glass transmission (`0.95`), optical index of refraction (`ior: 1.52`), and realistic clearcoat gloss (`1.0`).
   - Integrated volumetric attenuation (`attenuationColor: #f59e0b`, `attenuationDistance: 0.70`), creating the signature warm cognac amber glow at the bottom corners and bevels where light concentrates.
3. **Sculpted 24K Flared Trumpet Goblet Cap**:
   - Lathe rotational profile with 15 spline points recreating the flared tulip goblet cap, stepped waist, and collar ring seen in `executive.jpg`.
   - Polished 24K mirror-gold PBR shader (`metalness: 0.98`, `roughness: 0.11`, `envMapIntensity: 2.5`).
4. **Procedural Studio Light Room Environment (0 KB Bandwidth)**:
   - Built a custom in-memory studio lighting equirectangular environment via `THREE.PMREMGenerator`.
   - Simulates softbox diffusers (left key, vertical right strip fill, overhead rim softbox, and amber floor bounce), giving the gold cap and obsidian glass genuine studio reflections without downloading heavy external HDR textures.
5. **Authentic Label Plaque & Contact Shadow**:
   - Razor-sharp Executive label plaque cropped from master photography with double gold border, AS crest, Alma Signature typography, and cursive script "Executive".
   - Soft elliptical contact shadow disc mounted directly under the bottle footprint on top of the Portoro marble pedestal.

---

## 2. Visual Component & Material Specifications

| Component | Geometry Specification | PBR Material Settings | Visual Realism Role |
|---|---|---|---|
| **Obsidian Flacon Glass** | Extruded rounded box with bevel (1,188 vertices) | `MeshPhysicalMaterial`: `color: 0x18161c`, `roughness: 0.018`, `transmission: 0.95`, `ior: 1.52`, `thickness: 0.40`, `attenuationColor: #f59e0b`, `attenuationDistance: 0.70`, `clearcoat: 1.0` | Creates realistic glass refraction with sleek vertical edge softbox reflections and warm cognac bottom glow. |
| **Amber Liquid Core** | Inner rounded volume (756 vertices) | `MeshStandardMaterial`: `color: 0xf59e0b`, `emissive: 0xd97706`, `emissiveIntensity: 0.95`, `roughness: 0.05`, `metalness: 0.0` | Inner perfume volume that glows through the transparent glass bevels and corners. |
| **Flared Trumpet Cap** | Lathe rotational spline (435 vertices) | `MeshStandardMaterial`: `color: 0xf7d287`, `metalness: 0.98`, `roughness: 0.11`, `envMapIntensity: 2.5` | Recreates the signature luxury flared goblet cap with softbox specular glints. |
| **Neck Collar & Ring** | Stepped cylinder + torus (373 vertices) | `MeshStandardMaterial`: `color: 0xf7d287`, `metalness: 0.96`, `roughness: 0.12` | Detailed collar base sitting flush on the bottle shoulder. |
| **Front Label Plaque** | Planar plaque (4 vertices, `z: +0.440`) | `MeshStandardMaterial`: `map: executive_label_perfect.webp`, `roughness: 0.18`, `metalness: 0.15`, `polygonOffset: true` | Crisp readability: AS crest, Alma Signature, white cursive Executive script, Extrait de Parfum, 50ml. |
| **Contact Shadow Disc** | Elliptical plane (4 vertices, `y: -1.055`) | `MeshBasicMaterial`: `map: contact_shadow.webp`, `transparent: true`, `opacity: 0.82`, `depthWrite: false` | Realistic soft ambient occlusion shadow grounding the flacon on the plinth. |
| **Portoro Marble Plinth** | Cylinder plinth (196 vertices) | `MeshStandardMaterial`: `map: pedestal_marble_perfect.webp`, `roughness: 0.22`, `metalness: 0.12` | Authentic black marble with fine golden veins matching `executive.jpg`. |

---

## 3. Procedural Studio Light Room Architecture

Real studio product photography derives its luxury aesthetic from softbox reflectors and ambient flags. Downloading pre-baked `.hdr` environments typically costs **1.5 MB to 5 MB** of data transfer.

To achieve studio realism with **zero bandwidth cost**, `PerfumeBottle3D.jsx` generates a dynamic 512×256 studio light room in memory:

```javascript
// Procedural Studio Light Room Environment (0 KB Network Cost)
function getOrCreateStudioEnvironment(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Dark luxury studio backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bgGrad.addColorStop(0, '#0a0908');
  bgGrad.addColorStop(0.5, '#141210');
  bgGrad.addColorStop(1, '#080706');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 256);

  // Softbox 1: Left Key (Warm champagne glow for gold cap & shoulder curve)
  const sb1 = ctx.createRadialGradient(160, 90, 8, 160, 90, 85);
  sb1.addColorStop(0, 'rgba(255, 252, 245, 1.0)');
  sb1.addColorStop(0.35, 'rgba(250, 235, 205, 0.75)');
  sb1.addColorStop(1, 'rgba(20, 18, 15, 0.0)');
  ctx.fillStyle = sb1;
  ctx.fillRect(70, 10, 180, 160);

  // Softbox 2: Right Fill Vertical Strip (Sleek edge specular on obsidian glass)
  const sb2 = ctx.createLinearGradient(370, 0, 410, 0);
  sb2.addColorStop(0.5, 'rgba(255, 248, 232, 0.90)');
  ctx.fillStyle = sb2;
  ctx.fillRect(360, 30, 60, 180);

  // Softbox 3: Top Rim Softbox (Crowns the flared trumpet cap with specular glints)
  const sb3 = ctx.createRadialGradient(256, 30, 5, 256, 30, 75);
  sb3.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  ctx.fillStyle = sb3;
  ctx.fillRect(170, 0, 172, 75);

  // Floor Bounce: Warm amber bounce reflection for lower bevels and base
  const floorBounce = ctx.createLinearGradient(0, 200, 0, 256);
  floorBounce.addColorStop(1, 'rgba(180, 83, 9, 0.40)');
  ctx.fillStyle = floorBounce;
  ctx.fillRect(0, 200, 512, 56);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  return pmremGenerator.fromEquirectangular(texture).texture;
}
```

---

## 4. Visual Evidence & Verified Screenshots

All verification screenshots confirm photorealistic execution across desktop and mobile:

- **Stage 1 Initial Studio Presentation (Desktop 1920x1080)**:  
  [photorealistic_3d_desktop_stage1.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_desktop_stage1.png)  
  *Gleaming 24K flared trumpet cap with studio softbox reflections, amber core glow through obsidian glass, razor-sharp Executive label, and contact shadow on Portoro marble.*

- **Stage 2 Emergence & Apparent Scale Growth (Scroll 250px)**:  
  [photorealistic_3d_desktop_stage2_emergence.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_desktop_stage2_emergence.png)  
  *Flacon emerges toward the viewer (+25% scale growth) while beginning clockwise vertical revolution.*

- **Stage 3 Rotation & Studio Facet Reflections (Scroll 450px)**:  
  [photorealistic_3d_desktop_stage3_rotation.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_desktop_stage3_rotation.png)  
  *Reveals rounded obsidian shoulder facets and back monogram plate with dynamic studio lighting sweeps.*

- **Stage 4 Full 360° Re-alignment & Natural Settling (Scroll 650px)**:  
  [photorealistic_3d_desktop_stage4_full_360.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_desktop_stage4_full_360.png)  
  *Smoothly completes the 360-degree rotation and re-aligns the front Executive label as the page progresses into Featured Collections.*

- **Stage 5 Bidirectional Scroll Reversal**:  
  [photorealistic_3d_desktop_reversed_0px.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_desktop_reversed_0px.png)  
  *Clean, seamless rewind back to the initial resting pose with zero frame stutter or layout shift.*

- **Mobile Viewport (iPhone 375x812)**:  
  [photorealistic_3d_mobile_375x812.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/photorealistic_3d_mobile_375x812.png)  
  *Zero horizontal overflow (`367.33px <= 375px`), responsive canvas sizing, and smooth touch-scroll interaction.*
