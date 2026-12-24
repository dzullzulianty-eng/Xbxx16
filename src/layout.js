// Single source of truth for the first-floor architecture.
// Coordinates: X = west/east, Z = south/north. South/front is +Z.
// Scale: 1 Three.js unit = 1 metre.

export const HOUSE = Object.freeze({
  width: 18,
  depth: 14,
  halfWidth: 9,
  halfDepth: 7,
  wallHeight: 3.2,
  exteriorWallThickness: 0.25,
  interiorWallThickness: 0.15,
  floorThickness: 0.2,
  doorHeight: 2.1,
  ceilingHeight: 3.2,
  yardWidth: 30,
  yardDepth: 26,
  lotHalfWidth: 15,
  lotHalfDepth: 13
});

export const ROOMS = Object.freeze([
  { id: "living", name: "RUANG TAMU", x1: -8.75, x2: -3.0, z1: 2.15, z2: 6.75, color: 0x594b3b },
  { id: "foyer", name: "FOYER", x1: -3.0, x2: 3.0, z1: 2.15, z2: 6.75, color: 0x665944 },
  { id: "stairs", name: "AREA TANGGA", x1: 3.0, x2: 8.75, z1: 2.15, z2: 6.75, color: 0x514a3c },
  { id: "grandma", name: "KAMAR NENEK", x1: -8.75, x2: -1.35, z1: -2.35, z2: 1.95, color: 0x625044 },
  { id: "main-hall", name: "LORONG UTAMA", x1: -1.25, x2: 1.25, z1: -6.75, z2: 1.95, color: 0x585344 },
  { id: "east-passage", name: "LORONG SAMPING", x1: 1.35, x2: 4.25, z1: -2.35, z2: 1.95, color: 0x514e40 },
  { id: "bathroom", name: "KAMAR MANDI", x1: 4.45, x2: 8.75, z1: -0.05, z2: 1.95, color: 0x505b59 },
  { id: "dining", name: "RUANG MAKAN", x1: 4.45, x2: 8.75, z1: -2.35, z2: -0.25, color: 0x6a5943 },
  { id: "child", name: "KAMAR ANAK", x1: -8.75, x2: -1.35, z1: -6.75, z2: -2.55, color: 0x594d4b },
  { id: "rear-passage", name: "LORONG BELAKANG", x1: 1.35, x2: 3.0, z1: -6.75, z2: -2.55, color: 0x514e40 },
  { id: "pantry", name: "PANTRY", x1: 3.2, x2: 5.25, z1: -6.75, z2: -2.55, color: 0x695b43 },
  { id: "kitchen", name: "DAPUR", x1: 5.45, x2: 8.75, z1: -6.75, z2: -2.55, color: 0x5e5a48 }
]);

// Every opening is cut from a wall segment before its frame and panel are placed.
// axis "x": wall runs west-east at fixed Z; centre is X.
// axis "z": wall runs south-north at fixed X; centre is Z.
export const OPENINGS = Object.freeze([
  { id: "D01", kind: "door", label: "Pintu utama", axis: "x", wall: 7, center: 0, width: 1.15, bottom: 0, height: 2.2, hinge: "left", outside: true },
  { id: "D02", kind: "door", label: "Ruang tamu – foyer", axis: "z", wall: -3, center: 4.45, width: 0.95, bottom: 0, height: 2.1 },
  { id: "D03", kind: "door", label: "Foyer – tangga", axis: "z", wall: 3, center: 4.45, width: 0.95, bottom: 0, height: 2.1 },
  { id: "D04", kind: "door", label: "Foyer – lorong utama", axis: "x", wall: 2.15, center: 0, width: 1.55, bottom: 0, height: 2.1 },
  { id: "D05", kind: "door", label: "Lorong – kamar Nenek", axis: "z", wall: -1.35, center: -0.2, width: 0.9, bottom: 0, height: 2.1 },
  { id: "D06", kind: "door", label: "Lorong – lorong samping", axis: "z", wall: 1.35, center: -0.2, width: 0.9, bottom: 0, height: 2.1 },
  { id: "D07", kind: "door", label: "Lorong samping – kamar mandi", axis: "z", wall: 4.35, center: 0.9, width: 0.85, bottom: 0, height: 2.0 },
  { id: "D08", kind: "door", label: "Lorong samping – ruang makan", axis: "z", wall: 4.35, center: -1.25, width: 0.85, bottom: 0, height: 2.1 },
  { id: "D09", kind: "door", label: "Penghubung lorong belakang", axis: "x", wall: -2.45, center: 2.2, width: 0.95, bottom: 0, height: 2.1 },
  { id: "D10", kind: "door", label: "Lorong – kamar anak", axis: "z", wall: -1.35, center: -4.65, width: 0.9, bottom: 0, height: 2.1 },
  { id: "D11", kind: "door", label: "Lorong – lorong belakang", axis: "z", wall: 1.35, center: -4.65, width: 0.9, bottom: 0, height: 2.1 },
  { id: "D12", kind: "door", label: "Lorong belakang – pantry", axis: "z", wall: 3.1, center: -4.65, width: 0.85, bottom: 0, height: 2.1 },
  { id: "D13", kind: "door", label: "Pantry – dapur", axis: "z", wall: 5.4, center: -4.65, width: 0.9, bottom: 0, height: 2.1 },
  { id: "D14", kind: "door", label: "Pintu belakang dapur", axis: "x", wall: -7, center: 7.0, width: 1.0, bottom: 0, height: 2.1, outside: true },

  { id: "W01", kind: "window", axis: "x", wall: 7, center: -6.0, width: 1.7, bottom: 1.0, height: 1.25 },
  { id: "W02", kind: "window", axis: "x", wall: 7, center: 6.0, width: 1.7, bottom: 1.0, height: 1.25 },
  { id: "W03", kind: "window", axis: "x", wall: -7, center: -5.5, width: 1.5, bottom: 1.0, height: 1.25 },
  { id: "W04", kind: "window", axis: "z", wall: -9, center: 4.45, width: 1.7, bottom: 1.0, height: 1.25 },
  { id: "W05", kind: "window", axis: "z", wall: -9, center: -0.2, width: 1.6, bottom: 1.0, height: 1.25 },
  { id: "W06", kind: "window", axis: "z", wall: -9, center: -4.65, width: 1.7, bottom: 1.0, height: 1.25 },
  { id: "W07", kind: "window", axis: "z", wall: 9, center: 4.45, width: 1.7, bottom: 1.0, height: 1.25 },
  { id: "W08", kind: "window", axis: "z", wall: 9, center: 0.9, width: 1.2, bottom: 1.65, height: 0.55 },
  { id: "W09", kind: "window", axis: "z", wall: 9, center: -1.25, width: 1.5, bottom: 1.0, height: 1.25 },
  { id: "W10", kind: "window", axis: "z", wall: 9, center: -4.65, width: 1.7, bottom: 1.0, height: 1.25 }
]);

export const WALLS = Object.freeze([
  // Exterior envelope. Openings are cut from these wall runs.
  { id: "EXT-SOUTH", axis: "x", coord: 7, start: -9, end: 9, exterior: true, openingIds: ["D01", "W01", "W02"] },
  { id: "EXT-NORTH", axis: "x", coord: -7, start: -9, end: 9, exterior: true, openingIds: ["D14", "W03"] },
  { id: "EXT-WEST", axis: "z", coord: -9, start: -7, end: 7, exterior: true, openingIds: ["W04", "W05", "W06"] },
  { id: "EXT-EAST", axis: "z", coord: 9, start: -7, end: 7, exterior: true, openingIds: ["W07", "W08", "W09", "W10"] },

  // Front row enclosure and foyer access.
  { id: "LIVING-BACK", axis: "x", coord: 2.15, start: -8.875, end: -3.0, openingIds: [] },
  { id: "STAIRS-BACK", axis: "x", coord: 2.15, start: 3.0, end: 8.875, openingIds: [] },
  { id: "LIVING-FOYER", axis: "z", coord: -3, start: 2.15, end: 6.875, openingIds: ["D02"] },
  { id: "FOYER-STAIRS", axis: "z", coord: 3, start: 2.15, end: 6.875, openingIds: ["D03"] },
  { id: "FOYER-HALL", axis: "x", coord: 2.15, start: -3, end: 3, openingIds: ["D04"] },

  // Middle room row and connecting corridors.
  { id: "GRANDMA-HALL", axis: "z", coord: -1.35, start: -2.45, end: 2.15, openingIds: ["D05"] },
  { id: "HALL-EAST-PASSAGE", axis: "z", coord: 1.35, start: -2.45, end: 2.15, openingIds: ["D06"] },
  { id: "EAST-PASSAGE-ROOMS", axis: "z", coord: 4.35, start: -2.45, end: 2.15, openingIds: ["D07", "D08"] },
  { id: "BATH-DINING", axis: "x", coord: -0.15, start: 4.35, end: 8.875, openingIds: [] },

  // Rear bedroom/service divider and service-room enclosure.
  { id: "WEST-BEDROOM-SEPARATOR", axis: "x", coord: -2.45, start: -8.875, end: -1.35, openingIds: [] },
  { id: "EAST-PASSAGE-REAR", axis: "x", coord: -2.45, start: 1.35, end: 4.35, openingIds: ["D09"] },
  { id: "DINING-REAR", axis: "x", coord: -2.45, start: 4.35, end: 8.875, openingIds: [] },
  { id: "CHILD-HALL", axis: "z", coord: -1.35, start: -6.875, end: -2.45, openingIds: ["D10"] },
  { id: "HALL-REAR-PASSAGE", axis: "z", coord: 1.35, start: -6.875, end: -2.45, openingIds: ["D11"] },
  { id: "REAR-PASSAGE-PANTRY", axis: "z", coord: 3.1, start: -6.875, end: -2.45, openingIds: ["D12"] },
  { id: "PANTRY-KITCHEN", axis: "z", coord: 5.4, start: -6.875, end: -2.45, openingIds: ["D13"] }
]);

export const ROOM_CONNECTIONS = Object.freeze([
  ["living", "foyer", "D02"],
  ["foyer", "stairs", "D03"],
  ["foyer", "main-hall", "D04"],
  ["main-hall", "grandma", "D05"],
  ["main-hall", "east-passage", "D06"],
  ["east-passage", "bathroom", "D07"],
  ["east-passage", "dining", "D08"],
  ["east-passage", "rear-passage", "D09"],
  ["main-hall", "child", "D10"],
  ["main-hall", "rear-passage", "D11"],
  ["rear-passage", "pantry", "D12"],
  ["pantry", "kitchen", "D13"],
  ["kitchen", "yard", "D14"],
  ["yard", "foyer", "D01"]
]);

export function getRoomArea(room) {
  return Number(((room.x2 - room.x1) * (room.z2 - room.z1)).toFixed(2));
}

export function getRoomCenter(room) {
  return {
    x: (room.x1 + room.x2) / 2,
    z: (room.z1 + room.z2) / 2
  };
}
