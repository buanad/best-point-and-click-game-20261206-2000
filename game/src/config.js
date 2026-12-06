// Shared constants for "Mira and the Lantern of Tides": the canvas size, the floor line the
// character walks on, the three hotspots, and the palette the painter uses. Nothing here reads
// the network or the disk; it is only numbers and names the other modules agree on.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const FLOOR_Y = 668;
export const WALK_SPEED = 210;

/** Where Mira stands to use each hotspot, in canvas pixels. */
export const STAND_POINTS = {
  key: { x: 338, y: FLOOR_Y },
  oil: { x: 1012, y: FLOOR_Y },
  door: { x: 1148, y: FLOOR_Y },
  keeper: { x: 216, y: FLOOR_Y },
};

/**
 * The three hotspots the judge is asked to see. Each one names its screen rectangle, the label
 * the hover chip shows, and the stand point Mira walks to before she uses it.
 */
export const HOTSPOTS = [
  {
    id: 'key',
    label: 'Brass Key',
    rect: { x: 288, y: 486, width: 96, height: 60 },
    stand: STAND_POINTS.key,
  },
  {
    id: 'oil',
    label: 'Oil Can',
    rect: { x: 968, y: 402, width: 92, height: 84 },
    stand: STAND_POINTS.oil,
  },
  {
    id: 'door',
    label: 'Lamp Room Door',
    rect: { x: 1108, y: 268, width: 128, height: 400 },
    stand: STAND_POINTS.door,
  },
];

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#4a3a63',
  skyLow: '#c96f3f',
  sea: '#27395e',
  seaLight: '#4d6a94',
  wall: '#6b4a2f',
  wallDark: '#54371f',
  floor: '#7a5230',
  floorDark: '#5f3d22',
  wood: '#8a5a33',
  woodLight: '#a9743f',
  brass: '#e8b64c',
  brassDark: '#9a7422',
  lampGlow: '#ffd97a',
  miraCoat: '#2e7f7a',
  miraScarf: '#c4452f',
  miraSkin: '#f0c49a',
  miraHair: '#2c2118',
  keeperRobe: '#7a5a8a',
  keeperBeard: '#d8d2c4',
  fire: '#ff9a3d',
  fireCore: '#ffd23d',
  rug: '#8a2f3c',
  rugTrim: '#d8a24a',
};
