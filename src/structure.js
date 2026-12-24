import * as THREE from "three";
import { HOUSE, ROOMS, WALLS, OPENINGS } from "./layout.js";

const MATERIALS = {
  exteriorWall: new THREE.MeshStandardMaterial({ color: 0x665d4e, roughness: 0.92 }),
  interiorWall: new THREE.MeshStandardMaterial({ color: 0x827866, roughness: 0.94 }),
  floor: new THREE.MeshStandardMaterial({ color: 0x4a3829, roughness: 0.95 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x463222, roughness: 0.86 }),
  door: new THREE.MeshStandardMaterial({ color: 0x3d2b1d, roughness: 0.9 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x31251b, roughness: 0.88 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x78918a, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.46, side: THREE.DoubleSide }),
  stair: new THREE.MeshStandardMaterial({ color: 0x59432f, roughness: 0.94 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x292b27, roughness: 0.96, side: THREE.DoubleSide })
};

function box(group, size, position, material, name = "") {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function wallSpan(group, axis, coord, start, end, yBottom, yTop, thickness, material, wallId, exterior) {
  if (end - start < 0.015 || yTop - yBottom < 0.015) return null;
  const length = end - start;
  const height = yTop - yBottom;
  const size = axis === "x" ? [length, height, thickness] : [thickness, height, length];
  const pos = axis === "x"
    ? [(start + end) / 2, (yBottom + yTop) / 2, coord]
    : [coord, (yBottom + yTop) / 2, (start + end) / 2];
  const mesh = box(group, size, pos, material, wallId);
  mesh.userData.exteriorWall = Boolean(exterior);
  return mesh;
}

function addWall(group, wall, openingById, exteriorGroup) {
  const material = wall.exterior ? MATERIALS.exteriorWall : MATERIALS.interiorWall;
  const target = wall.exterior ? exteriorGroup : group;
  const thickness = wall.exterior ? HOUSE.exteriorWallThickness : HOUSE.interiorWallThickness;
  const openings = (wall.openingIds || [])
    .map((id) => openingById.get(id))
    .filter(Boolean)
    .sort((a, b) => a.center - b.center);

  let cursor = wall.start;
  for (const opening of openings) {
    const left = Math.max(wall.start, opening.center - opening.width / 2);
    const right = Math.min(wall.end, opening.center + opening.width / 2);
    if (left > cursor) {
      wallSpan(target, wall.axis, wall.coord, cursor, left, 0, HOUSE.wallHeight, thickness, material, wall.id, wall.exterior);
    }
    if (right > left) {
      const openingTop = opening.bottom + opening.height;
      if (opening.bottom > 0) {
        wallSpan(target, wall.axis, wall.coord, left, right, 0, opening.bottom, thickness, material, wall.id, wall.exterior);
      }
      if (openingTop < HOUSE.wallHeight) {
        wallSpan(target, wall.axis, wall.coord, left, right, openingTop, HOUSE.wallHeight, thickness, material, wall.id, wall.exterior);
      }
    }
    cursor = Math.max(cursor, right);
  }
  if (cursor < wall.end) {
    wallSpan(target, wall.axis, wall.coord, cursor, wall.end, 0, HOUSE.wallHeight, thickness, material, wall.id, wall.exterior);
  }
}

function addOpeningFrame(group, opening, thickness) {
  const width = opening.width;
  const height = opening.height;
  const base = opening.bottom;
  const t = 0.075;
  const depth = thickness + 0.07;
  const c = opening.center;
  const w = opening.wall;

  if (opening.axis === "x") {
    box(group, [t, height, depth], [c - width / 2, base + height / 2, w], MATERIALS.frame, opening.id + "-jamb-left");
    box(group, [t, height, depth], [c + width / 2, base + height / 2, w], MATERIALS.frame, opening.id + "-jamb-right");
    box(group, [width + t, t, depth], [c, base + height, w], MATERIALS.frame, opening.id + "-header");
    if (opening.kind === "window") {
      box(group, [width + t, t, depth], [c, base, w], MATERIALS.frame, opening.id + "-sill");
      box(group, [0.055, height - 0.1, depth * 0.3], [c, base + height / 2, w], MATERIALS.frame, opening.id + "-muntin");
    }
  } else {
    box(group, [depth, height, t], [w, base + height / 2, c - width / 2], MATERIALS.frame, opening.id + "-jamb-left");
    box(group, [depth, height, t], [w, base + height / 2, c + width / 2], MATERIALS.frame, opening.id + "-jamb-right");
    box(group, [depth, t, width + t], [w, base + height, c], MATERIALS.frame, opening.id + "-header");
    if (opening.kind === "window") {
      box(group, [depth, t, width + t], [w, base, c], MATERIALS.frame, opening.id + "-sill");
      box(group, [depth * 0.3, height - 0.1, 0.055], [w, base + height / 2, c], MATERIALS.frame, opening.id + "-muntin");
    }
  }
}

function addDoor(group, opening, wallThickness) {
  const pivot = new THREE.Group();
  const depth = 0.065;
  const height = opening.height;
  const base = opening.bottom;
  const baseRotation = opening.axis === "z" ? Math.PI / 2 : 0;

  if (opening.axis === "x") {
    pivot.position.set(opening.center - opening.width / 2, 0, opening.wall);
  } else {
    // For a Z-oriented wall, local +X points toward decreasing Z after this rotation.
    pivot.position.set(opening.wall, 0, opening.center + opening.width / 2);
  }
  pivot.rotation.y = baseRotation;
  pivot.name = "door-pivot-" + opening.id;
  pivot.userData.baseRotation = baseRotation;
  pivot.userData.isOpen = false;
  pivot.userData.doorLabel = opening.label;

  const panelMaterial = MATERIALS.door.clone();
  const panel = box(pivot, [opening.width, height - 0.035, depth], [opening.width / 2, base + (height - 0.035) / 2, 0], panelMaterial, "door-panel-" + opening.id);
  panel.userData.isInteractiveDoor = true;
  panel.userData.doorPivot = pivot;
  panel.userData.doorLabel = opening.label;

  // Three recessed-looking horizontal panels, kept deliberately simple for the blockout stage.
  const panelInset = new THREE.MeshStandardMaterial({ color: 0x563f2b, roughness: 0.9 });
  for (let i = 0; i < 3; i++) {
    box(pivot, [opening.width * 0.66, 0.34, 0.018], [opening.width * 0.5, 0.43 + i * 0.61, depth / 2 + 0.012], panelInset, "door-detail-" + opening.id + "-" + i);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshStandardMaterial({ color: 0x9b865b, metalness: 0.68, roughness: 0.34 }));
  knob.position.set(opening.width - 0.12, 0.98, depth / 2 + 0.055);
  knob.castShadow = true;
  pivot.add(knob);

  group.add(pivot);
  addOpeningFrame(group, opening, wallThickness);
  return pivot;
}

function addWindow(group, opening, exterior) {
  const thickness = exterior ? HOUSE.exteriorWallThickness : HOUSE.interiorWallThickness;
  const glass = new THREE.Mesh(
    opening.axis === "x"
      ? new THREE.BoxGeometry(opening.width - 0.15, opening.height - 0.15, 0.035)
      : new THREE.BoxGeometry(0.035, opening.height - 0.15, opening.width - 0.15),
    MATERIALS.glass
  );
  glass.position.set(
    opening.axis === "x" ? opening.center : opening.wall,
    opening.bottom + opening.height / 2,
    opening.axis === "x" ? opening.wall : opening.center
  );
  glass.name = "glass-" + opening.id;
  glass.userData.isWindow = true;
  glass.castShadow = false;
  group.add(glass);
  addOpeningFrame(group, opening, thickness);
}

function makeRoomLabel(room) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(13, 18, 14, 0.78)";
  context.fillRect(8, 8, 496, 112);
  context.fillStyle = "#e5e7d5";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "bold 34px Arial";
  context.fillText(room.name, 256, 65);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.88 }));
  const width = Math.min(4.0, Math.max(1.7, (room.x2 - room.x1) * 0.72));
  sprite.scale.set(width, width * 0.25, 1);
  sprite.position.set((room.x1 + room.x2) / 2, 0.32, (room.z1 + room.z2) / 2);
  sprite.name = "room-label-" + room.id;
  return sprite;
}

function addFloor(group) {
  box(
    group,
    [HOUSE.width - HOUSE.exteriorWallThickness, HOUSE.floorThickness, HOUSE.depth - HOUSE.exteriorWallThickness],
    [0, -HOUSE.floorThickness / 2, 0],
    MATERIALS.floor,
    "house-floor-slab"
  );

  for (const room of ROOMS) {
    const floorMaterial = new THREE.MeshStandardMaterial({ color: room.color, roughness: 0.96 });
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(room.x2 - room.x1 - 0.04, room.z2 - room.z1 - 0.04),
      floorMaterial
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((room.x1 + room.x2) / 2, 0.012, (room.z1 + room.z2) / 2);
    floor.receiveShadow = true;
    floor.name = "room-floor-" + room.id;
    group.add(floor);
  }
}

function addStairs(group) {
  const stairGroup = new THREE.Group();
  stairGroup.name = "staircase";
  const rise = 3.2 / 18;
  const tread = 0.28;
  const stairWidth = 1.15;
  const startZ = 6.2;
  const firstX = 4.05;
  const startX2 = 4.8;
  const secondZ = 3.15;

  // First flight: nine steps rise while travelling toward the rear (negative Z).
  for (let i = 0; i < 9; i++) {
    const h = rise * (i + 1);
    box(stairGroup, [stairWidth, h, tread], [firstX, h / 2, startZ - (i + 0.5) * tread], MATERIALS.stair, "stair-flight-a-" + (i + 1));
  }

  // Half-level landing turns the stair to the east.
  box(stairGroup, [1.65, 0.14, 1.15], [4.55, 1.6, secondZ + 0.38], MATERIALS.stair, "stair-landing-mid");

  // Second flight: nine steps rise toward the east.
  for (let i = 0; i < 9; i++) {
    const h = 1.6 + rise * (i + 1);
    box(stairGroup, [tread, h - 1.6, stairWidth], [startX2 + (i + 0.5) * tread, 1.6 + (h - 1.6) / 2, secondZ], MATERIALS.stair, "stair-flight-b-" + (i + 1));
  }

  const railMat = new THREE.MeshStandardMaterial({ color: 0x30271e, roughness: 0.9 });
  const postGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.86, 8);
  for (let i = 0; i <= 8; i += 2) {
    const post = new THREE.Mesh(postGeo, railMat);
    post.position.set(firstX + stairWidth / 2 + 0.08, rise * (i + 1) + 0.43, startZ - (i + 0.5) * tread);
    stairGroup.add(post);
  }
  const railA = box(stairGroup, [0.09, 0.09, 2.5], [firstX + stairWidth / 2 + 0.08, 1.2, startZ - 1.25], railMat, "stair-railing-a");
  railA.rotation.x = -Math.atan(rise / tread);

  group.add(stairGroup);
}

function addRoof(group) {
  const roofGroup = new THREE.Group();
  roofGroup.name = "roofGroup";
  const eaveY = 3.28;
  const ridgeY = 5.15;
  const halfSpan = 9.65;
  const length = 14.65;
  const z1 = -length / 2;
  const z2 = length / 2;

  const makePlane = (vertices) => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(vertices.flat());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, MATERIALS.roof);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    roofGroup.add(mesh);
  };

  makePlane([
    [-halfSpan, eaveY, z1], [0, ridgeY, z1], [0, ridgeY, z2], [-halfSpan, eaveY, z2]
  ]);
  makePlane([
    [0, ridgeY, z1], [halfSpan, eaveY, z1], [halfSpan, eaveY, z2], [0, ridgeY, z2]
  ]);

  box(roofGroup, [0.16, 0.18, length], [0, ridgeY, 0], MATERIALS.wood, "roof-ridge");
  for (const x of [-halfSpan, halfSpan]) {
    box(roofGroup, [0.13, 0.16, length], [x, eaveY, 0], MATERIALS.wood, "roof-eave");
  }

  // Gable faces close the triangular ends of the pitched roof.
  const gableMat = MATERIALS.interiorWall.clone();
  for (const z of [z1 + 0.04, z2 - 0.04]) {
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -9, 3.2, z, 9, 3.2, z, 0, ridgeY, z
    ]);
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex([0, 1, 2]);
    geometry.computeVertexNormals();
    const gable = new THREE.Mesh(geometry, gableMat);
    gable.material.side = THREE.DoubleSide;
    roofGroup.add(gable);
  }
  group.add(roofGroup);
  return roofGroup;
}


function addUpperFloor(group) {
  const upperGroup = new THREE.Group();
  upperGroup.name = "upperFloorGroup";
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x53412f, roughness: 0.94 });
  const deckThickness = 0.18;
  const deckY = 3.11;

  // Rear deck, front-west deck, and the east-side landing corridor.
  // The open rectangle between X=3.15..7.46 and Z=2.15..6.875 is the stairwell.
  box(upperGroup, [17.75, deckThickness, 9.025], [0, deckY, (-6.875 + 2.15) / 2], deckMat, "upper-deck-rear");
  box(upperGroup, [12.025, deckThickness, 4.725], [(-8.875 + 3.15) / 2, deckY, (2.15 + 6.875) / 2], deckMat, "upper-deck-front-west");
  box(upperGroup, [1.555, deckThickness, 4.725], [(7.32 + 8.875) / 2, deckY, (2.15 + 6.875) / 2], deckMat, "upper-deck-east-landing-corridor");

  // Guard rails protect the exposed sides of the stair opening. The east edge stays open
  // so the final step can meet the upper landing corridor.
  const railMat = new THREE.MeshStandardMaterial({ color: 0x30271e, roughness: 0.92 });
  const postGeo = new THREE.CylinderGeometry(0.035, 0.04, 1.0, 8);
  const addPost = (x, z) => {
    const post = new THREE.Mesh(postGeo, railMat);
    post.position.set(x, 3.72, z);
    post.castShadow = true;
    upperGroup.add(post);
  };

  for (let z = 2.35; z <= 6.7; z += 0.72) addPost(3.2, z);
  for (let x = 3.2; x <= 7.25; x += 0.78) {
    addPost(x, 2.25);
    addPost(x, 6.78);
  }
  box(upperGroup, [0.09, 0.1, 4.45], [3.2, 4.18, 4.52], railMat, "upper-stair-rail-west");
  box(upperGroup, [4.15, 0.1, 0.09], [5.22, 4.18, 2.25], railMat, "upper-stair-rail-north");
  box(upperGroup, [4.15, 0.1, 0.09], [5.22, 4.18, 6.78], railMat, "upper-stair-rail-south");

  upperGroup.visible = false;
  group.add(upperGroup);
  return upperGroup;
}

export function buildHouse(scene) {
  const root = new THREE.Group();
  root.name = "old-house";
  const roomFloors = new THREE.Group();
  roomFloors.name = "room-floors";
  const interiorWalls = new THREE.Group();
  interiorWalls.name = "interior-walls";
  const exteriorWalls = new THREE.Group();
  exteriorWalls.name = "exterior-walls";
  const openingDetails = new THREE.Group();
  openingDetails.name = "opening-frames";
  const doors = new THREE.Group();
  doors.name = "doors";
  const labels = new THREE.Group();
  labels.name = "room-labels";

  addFloor(roomFloors);

  const openingById = new Map(OPENINGS.map((opening) => [opening.id, opening]));
  for (const wall of WALLS) addWall(interiorWalls, wall, openingById, exteriorWalls);

  const doorPivots = [];
  for (const opening of OPENINGS) {
    const ownerWall = WALLS.find((wall) => wall.openingIds.includes(opening.id));
    const wallThickness = ownerWall?.exterior
      ? HOUSE.exteriorWallThickness
      : HOUSE.interiorWallThickness;

    if (opening.kind === "door") {
      const pivot = addDoor(doors, opening, wallThickness);
      doorPivots.push(pivot);
    } else {
      addWindow(openingDetails, opening, Boolean(ownerWall?.exterior));
    }
  }

  for (const room of ROOMS) labels.add(makeRoomLabel(room));

  root.add(roomFloors, interiorWalls, exteriorWalls, openingDetails, doors, labels);
  addStairs(root);
  const upperFloorGroup = addUpperFloor(root);
  const roofGroup = addRoof(root);

  // Small structural sill at the base of the exterior walls.
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x35332c, roughness: 1 });
  box(root, [18.25, 0.22, 0.28], [0, -0.02, 7.0], plinthMat, "front-stone-plinth");
  box(root, [18.25, 0.22, 0.28], [0, -0.02, -7.0], plinthMat, "rear-stone-plinth");
  box(root, [0.28, 0.22, 14.0], [-9.0, -0.02, 0], plinthMat, "west-stone-plinth");
  box(root, [0.28, 0.22, 14.0], [9.0, -0.02, 0], plinthMat, "east-stone-plinth");

  scene.add(root);
  return { root, roofGroup, upperFloorGroup, exteriorWalls, interiorWalls, labels, doors, doorPivots };
}
