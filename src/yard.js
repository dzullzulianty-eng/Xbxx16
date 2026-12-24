import * as THREE from "three";
import { HOUSE } from "./layout.js";

function addBox(group, size, position, material, name = "") {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addFenceSegment(group, axis, coord, start, end, material, postMaterial) {
  if (end <= start) return;
  const length = end - start;
  const railSize = axis === "x" ? [length, 0.12, 0.12] : [0.12, 0.12, length];
  const railPos = axis === "x"
    ? [(start + end) / 2, 0.55, coord]
    : [coord, 0.55, (start + end) / 2];
  addBox(group, railSize, railPos, material, "fence-lower-rail");

  const upperPos = [...railPos];
  upperPos[1] = 1.1;
  addBox(group, railSize, upperPos, material, "fence-upper-rail");

  const spacing = 1.7;
  const count = Math.max(1, Math.floor(length / spacing));
  for (let i = 0; i <= count; i++) {
    const along = start + (length * i) / count;
    const pos = axis === "x" ? [along, 0.7, coord] : [coord, 0.7, along];
    const size = axis === "x" ? [0.14, 1.4, 0.14] : [0.14, 1.4, 0.14];
    addBox(group, size, pos, postMaterial, "fence-post");
  }
}

function addTree(group, x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x342b20, roughness: 1 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x26372a, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x1f3025, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x33402b, roughness: 1 })
  ];
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 3.6, 7), trunkMat);
  trunk.position.y = 1.8;
  trunk.castShadow = true;
  tree.add(trunk);
  for (let i = 0; i < 3; i++) {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.55 - i * 0.17, 2.7, 7), leafMats[i]);
    crown.position.y = 3.4 + i * 1.05;
    crown.castShadow = true;
    tree.add(crown);
  }
  group.add(tree);
}

function addWell(group) {
  const stone = new THREE.MeshStandardMaterial({ color: 0x68675c, roughness: 1 });
  const inner = new THREE.MeshStandardMaterial({ color: 0x111b19, roughness: 0.3 });
  const well = new THREE.Group();
  well.name = "old-well";
  well.position.set(-5.2, -0.08, -9.5);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.85, 14, 1, true), stone);
  wall.position.y = 0.42;
  wall.castShadow = true;
  wall.receiveShadow = true;
  well.add(wall);

  const water = new THREE.Mesh(new THREE.CircleGeometry(0.76, 16), inner);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.12;
  well.add(water);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.09, 8, 16), stone);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.87;
  well.add(rim);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x39291e, roughness: 0.95 });
  addBox(well, [0.13, 1.8, 0.13], [-0.95, 1.0, 0], postMat, "well-support-left");
  addBox(well, [0.13, 1.8, 0.13], [0.95, 1.0, 0], postMat, "well-support-right");
  addBox(well, [2.0, 0.14, 0.16], [0, 1.86, 0], postMat, "well-crossbar");
  group.add(well);
}

function addShed(group) {
  const shed = new THREE.Group();
  shed.name = "old-wood-shed";
  shed.position.set(6.3, -0.03, -10.0);

  const wood = new THREE.MeshStandardMaterial({ color: 0x453426, roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 1 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x292a25, roughness: 1, side: THREE.DoubleSide });

  addBox(shed, [3.0, 2.3, 2.5], [0, 1.15, 0], wood, "shed-body");
  addBox(shed, [0.95, 1.9, 0.1], [0, 0.95, 1.3], dark, "shed-door");
  const roofGeometry = new THREE.BufferGeometry();
  roofGeometry.setAttribute("position", new THREE.Float32BufferAttribute([
    -1.75, 2.25, -1.45, 0, 3.1, -1.45, 0, 3.1, 1.45, -1.75, 2.25, 1.45,
    0, 3.1, -1.45, 1.75, 2.25, -1.45, 1.75, 2.25, 1.45, 0, 3.1, 1.45
  ], 3));
  roofGeometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  roofGeometry.computeVertexNormals();
  const roofMesh = new THREE.Mesh(roofGeometry, roof);
  roofMesh.castShadow = true;
  shed.add(roofMesh);
  group.add(shed);
}

export function buildYard(scene) {
  const root = new THREE.Group();
  root.name = "yard-and-forest-edge";

  const groundMat = new THREE.MeshStandardMaterial({ color: 0x31382a, roughness: 1 });
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x514636, roughness: 1 });
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x392c20, roughness: 0.98 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x30251b, roughness: 1 });

  addBox(root, [HOUSE.yardWidth, 0.3, HOUSE.yardDepth], [0, -0.3, 0], groundMat, "yard-ground");

  // A compact dirt path leads from the front door to the gate.
  addBox(root, [1.55, 0.035, 6.2], [0, -0.125, 10.0], dirtMat, "front-dirt-path");
  addBox(root, [1.25, 0.025, 3.7], [7.0, -0.115, -8.85], dirtMat, "rear-service-path");

  // Fence perimeter. The south side intentionally leaves a 2.6 m vehicle/person gate gap.
  addFenceSegment(root, "x", -13, -15, 15, fenceMat, postMat);
  addFenceSegment(root, "x", 13, -15, -1.3, fenceMat, postMat);
  addFenceSegment(root, "x", 13, 1.3, 15, fenceMat, postMat);
  addFenceSegment(root, "z", -15, -13, 13, fenceMat, postMat);
  addFenceSegment(root, "z", 15, -13, 13, fenceMat, postMat);

  // Gate posts and a simple open gate leaf.
  addBox(root, [0.22, 1.65, 0.22], [-1.3, 0.82, 13], postMat, "front-gate-left-post");
  addBox(root, [0.22, 1.65, 0.22], [1.3, 0.82, 13], postMat, "front-gate-right-post");
  const gate = new THREE.Group();
  gate.name = "front-gate-leaf";
  gate.position.set(-1.15, 0, 13);
  addBox(gate, [0.1, 1.3, 0.1], [0, 0.65, 0], fenceMat);
  addBox(gate, [2.2, 0.1, 0.1], [1.05, 0.3, 0], fenceMat);
  addBox(gate, [2.2, 0.1, 0.1], [1.05, 1.0, 0], fenceMat);
  root.add(gate);

  addWell(root);
  addShed(root);

  const treePositions = [
    [-13.2, -10.8, 1.25], [-11.6, -5.2, 0.92], [-13.4, 2.2, 1.1],
    [-12.8, 9.2, 1.2], [-8.5, -11.6, 0.82], [-1.8, -11.8, 1.0],
    [3.0, -12.0, 1.12], [11.4, -10.4, 1.0], [13.2, -3.6, 1.2],
    [12.4, 5.5, 0.95], [12.8, 10.7, 1.15], [8.8, 11.5, 0.9],
    [-9.8, 11.4, 0.85], [-13.2, 5.6, 1.05]
  ];
  for (const [x, z, scale] of treePositions) addTree(root, x, z, scale);

  scene.add(root);
  return root;
}
