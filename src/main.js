import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildHouse } from "./structure.js";
import { buildYard } from "./yard.js";
import { HOUSE, ROOMS, WALLS, OPENINGS, ROOM_CONNECTIONS, getRoomArea } from "./layout.js";

const viewport = document.getElementById("viewport");
const loadStatus = document.getElementById("loadStatus");
const errorPanel = document.getElementById("errorPanel");
const errorMessage = document.getElementById("errorMessage");

function showError(error) {
  console.error(error);
  errorPanel.hidden = false;
  errorMessage.textContent = error?.message || "Periksa koneksi internet dan dukungan WebGL browser.";
  if (loadStatus) loadStatus.textContent = "Gagal memuat scene 3D.";
}

function makeScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x30392f);
  scene.fog = new THREE.FogExp2(0x30392f, 0.0095);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 180);
  camera.position.set(22, 19, 24);
  camera.lookAt(0, 0.7, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute("aria-label", "Model 3D rumah tua dan halaman");
  viewport.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.6, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 10;
  controls.maxDistance = 48;
  controls.maxPolarAngle = Math.PI / 2.02;
  controls.screenSpacePanning = true;

  scene.add(new THREE.HemisphereLight(0xc8d3c0, 0x25251f, 1.8));
  scene.add(new THREE.AmbientLight(0xe1d8c3, 0.58));

  const sun = new THREE.DirectionalLight(0xf1dfbd, 2.3);
  sun.position.set(-10, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -23;
  sun.shadow.camera.right = 23;
  sun.shadow.camera.top = 23;
  sun.shadow.camera.bottom = -23;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 55;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x9caeac, 0.65);
  fill.position.set(12, 9, -13);
  scene.add(fill);

  return { scene, camera, renderer, controls };
}

function auditLayout() {
  const roomIds = new Set(ROOMS.map((room) => room.id));
  const validNodes = new Set([...roomIds, "yard"]);
  const doorIds = new Set(OPENINGS.filter((opening) => opening.kind === "door").map((opening) => opening.id));
  const errors = [];
  const requiredWallIds = [
    "EXT-SOUTH", "EXT-NORTH", "EXT-WEST", "EXT-EAST",
    "LIVING-BACK", "STAIRS-BACK", "DINING-REAR",
    "LIVING-FOYER", "FOYER-STAIRS", "FOYER-HALL",
    "GRANDMA-HALL", "HALL-EAST-PASSAGE", "EAST-PASSAGE-ROOMS",
    "BATH-DINING", "WEST-BEDROOM-SEPARATOR", "EAST-PASSAGE-REAR",
    "CHILD-HALL", "HALL-REAR-PASSAGE", "REAR-PASSAGE-PANTRY", "PANTRY-KITCHEN"
  ];
  const wallIds = new Set(WALLS.map((wall) => wall.id));
  for (const wallId of requiredWallIds) {
    if (!wallIds.has(wallId)) errors.push("Segmen dinding wajib tidak ditemukan: " + wallId);
  }

  for (const room of ROOMS) {
    if (!(room.x2 > room.x1 && room.z2 > room.z1)) errors.push("Ukuran ruangan tidak valid: " + room.id);
    if (room.x1 < -8.76 || room.x2 > 8.76 || room.z1 < -6.76 || room.z2 > 6.76) {
      errors.push("Ruangan melewati batas interior rumah: " + room.id);
    }
  }

  // Room rectangles must not overlap; shared edges are allowed.
  for (let i = 0; i < ROOMS.length; i++) {
    for (let j = i + 1; j < ROOMS.length; j++) {
      const a = ROOMS[i];
      const b = ROOMS[j];
      const overlapX = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
      const overlapZ = Math.min(a.z2, b.z2) - Math.max(a.z1, b.z1);
      if (overlapX > 0.01 && overlapZ > 0.01) {
        errors.push("Ruangan saling tumpang tindih: " + a.id + " / " + b.id);
      }
    }
  }

  // Every opening must belong to one wall segment with matching orientation and coordinates.
  for (const opening of OPENINGS) {
    const owners = WALLS.filter((candidate) => candidate.openingIds.includes(opening.id));
    if (owners.length !== 1) {
      errors.push("Bukaan harus dimiliki tepat satu segmen dinding: " + opening.id);
      continue;
    }
    const wall = owners[0];
    if (wall.axis !== opening.axis || Math.abs(wall.coord - opening.wall) > 0.001) {
      errors.push("Orientasi / koordinat bukaan tidak cocok: " + opening.id);
    }
    const left = opening.center - opening.width / 2;
    const right = opening.center + opening.width / 2;
    if (left < wall.start - 0.001 || right > wall.end + 0.001) {
      errors.push("Bukaan melewati batas dinding: " + opening.id);
    }
  }

  // Build an undirected room graph and ensure all rooms can be reached from the front gate.
  const adjacency = new Map([...validNodes].map((node) => [node, []]));
  for (const [from, to, doorId] of ROOM_CONNECTIONS) {
    if (!doorIds.has(doorId)) errors.push("Pintu koneksi tidak ditemukan: " + doorId);
    if (!validNodes.has(from)) errors.push("Node asal tidak dikenal: " + from);
    if (!validNodes.has(to)) errors.push("Node tujuan tidak dikenal: " + to);
    if (adjacency.has(from) && adjacency.has(to)) {
      adjacency.get(from).push(to);
      adjacency.get(to).push(from);
    }
  }

  const visited = new Set(["yard"]);
  const queue = ["yard"];
  while (queue.length) {
    const current = queue.shift();
    for (const next of adjacency.get(current) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  for (const node of validNodes) {
    if (!visited.has(node)) errors.push("Ruang tidak dapat dicapai dari halaman: " + node);
  }

  const totalDoorCount = OPENINGS.filter((opening) => opening.kind === "door").length;
  const totalWindowCount = OPENINGS.filter((opening) => opening.kind === "window").length;
  if (totalDoorCount !== 14) errors.push("Jumlah pintu berubah dari spesifikasi 14.");
  if (totalWindowCount !== 10) errors.push("Jumlah jendela berubah dari spesifikasi 10.");

  return {
    errors,
    totalDoorCount,
    totalWindowCount,
    reachableRooms: visited.size - 1,
    totalRooms: ROOMS.length
  };
}

function init() {
  const { scene, camera, renderer, controls } = makeScene();
  const yard = buildYard(scene);
  const house = buildHouse(scene);

  const audit = auditLayout();
  const totalArea = ROOMS.reduce((sum, room) => sum + getRoomArea(room), 0);

  if (audit.errors.length) {
    console.warn("Layout audit:", audit.errors);
    loadStatus.textContent = "Peringatan denah: " + audit.errors.length + " pemeriksaan perlu dilihat.";
  } else {
    loadStatus.textContent = `Lulus audit · ${audit.reachableRooms}/${audit.totalRooms} zona · ${audit.totalDoorCount} pintu · ${audit.totalWindowCount} jendela`;
  }

  console.info("Rumah Terakhir layout audit", {
    houseFootprint: HOUSE.width + " × " + HOUSE.depth + " m",
    roomAndPassageNetArea: Number(totalArea.toFixed(2)) + " m²",
    doors: audit.totalDoorCount,
    windows: audit.totalWindowCount,
    reachableRooms: audit.reachableRooms + "/" + audit.totalRooms,
    connections: ROOM_CONNECTIONS.length,
    errors: audit.errors
  });

  const initialCamera = camera.position.clone();
  const initialTarget = controls.target.clone();
  let roofVisible = true;
  let upperVisible = false;
  let transparentWalls = false;
  let labelsVisible = true;
  let topView = false;

  document.getElementById("roofToggle").addEventListener("click", () => {
    roofVisible = !roofVisible;
    house.roofGroup.visible = roofVisible;
    const button = document.getElementById("roofToggle");
    button.textContent = "Atap: " + (roofVisible ? "ON" : "OFF");
    button.classList.toggle("active", roofVisible);
  });

  document.getElementById("upperToggle").addEventListener("click", () => {
    upperVisible = !upperVisible;
    house.upperFloorGroup.visible = upperVisible;
    const button = document.getElementById("upperToggle");
    button.textContent = "Lantai atas: " + (upperVisible ? "ON" : "OFF");
    button.classList.toggle("active", upperVisible);
  });

  document.getElementById("wallToggle").addEventListener("click", () => {
    transparentWalls = !transparentWalls;
    for (const wall of house.exteriorWalls.children) {
      wall.material.transparent = transparentWalls;
      wall.material.opacity = transparentWalls ? 0.2 : 1;
      wall.material.depthWrite = !transparentWalls;
      wall.material.needsUpdate = true;
    }
    const button = document.getElementById("wallToggle");
    button.textContent = "Dinding: " + (transparentWalls ? "Transparan" : "Normal");
    button.classList.toggle("active", transparentWalls);
  });

  document.getElementById("labelToggle").addEventListener("click", () => {
    labelsVisible = !labelsVisible;
    house.labels.visible = labelsVisible;
    const button = document.getElementById("labelToggle");
    button.textContent = "Label ruang: " + (labelsVisible ? "ON" : "OFF");
    button.classList.toggle("active", labelsVisible);
  });

  document.getElementById("topToggle").addEventListener("click", () => {
    topView = !topView;
    if (topView) {
      house.roofGroup.visible = false;
      roofVisible = false;
      document.getElementById("roofToggle").textContent = "Atap: OFF";
      document.getElementById("roofToggle").classList.remove("active");
      camera.up.set(0, 0, -1);
      camera.position.set(0, 34, 0.01);
      controls.target.set(0, 0, 0);
      controls.maxPolarAngle = Math.PI;
    } else {
      camera.up.set(0, 1, 0);
      camera.position.copy(initialCamera);
      controls.target.copy(initialTarget);
      controls.maxPolarAngle = Math.PI / 2.02;
    }
    camera.lookAt(controls.target);
    controls.update();
    const button = document.getElementById("topToggle");
    button.classList.toggle("active", topView);
    button.textContent = topView ? "Kembali 3D" : "Tampak atas";
  });

  document.getElementById("resetView").addEventListener("click", () => {
    topView = false;
    camera.up.set(0, 1, 0);
    camera.position.copy(initialCamera);
    controls.target.copy(initialTarget);
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.update();
    const button = document.getElementById("topToggle");
    button.classList.remove("active");
    button.textContent = "Tampak atas";
  });

  // A tap/click opens a door; pointer movement is left to OrbitControls.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown = null;

  renderer.domElement.addEventListener("pointerdown", (event) => {
    pointerDown = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });

  renderer.domElement.addEventListener("pointerup", (event) => {
    if (!pointerDown || pointerDown.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    pointerDown = null;
    if (moved > 7) return;

    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(house.doors.children, true);
    const hit = hits.find((item) => item.object.userData.isInteractiveDoor);
    if (!hit) return;

    const pivot = hit.object.userData.doorPivot;
    if (!pivot) return;
    pivot.userData.isOpen = !pivot.userData.isOpen;
    const base = pivot.userData.baseRotation || 0;
    pivot.rotation.y = base + (pivot.userData.isOpen ? -Math.PI / 2 : 0);
    loadStatus.textContent = (pivot.userData.isOpen ? "Pintu terbuka: " : "Pintu tertutup: ") + pivot.userData.doorLabel;
  });

  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  };
  window.addEventListener("resize", resize, { passive: true });

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });

  window.addEventListener("pagehide", () => {
    renderer.setAnimationLoop(null);
    controls.dispose();
    renderer.dispose();
  }, { once: true });

  // Read-only diagnostics for browser console inspection.
  window.__RUMAH_TERAKHIR__ = Object.freeze({
    house,
    yard,
    rooms: ROOMS,
    connections: ROOM_CONNECTIONS,
    audit
  });
}

try {
  init();
} catch (error) {
  showError(error);
}
