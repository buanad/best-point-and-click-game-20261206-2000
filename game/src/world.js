// The world: everything the puzzle remembers. Mira, the lighthouse keeper's apprentice, has
// one evening to light the lamp before the fishing boat reaches the rocks. The arc is three
// moves: take the brass key from the desk, take the oil can from the shelf, then unlock the lamp
// room door and fill the lamp. The keeper by the fire remembers each step and his lines change
// with it, so talking to him twice never repeats the same advice.

import { FLOOR_Y, HOTSPOTS } from './config.js';

export const SCREEN_SCENE = 'scene';
export const SCREEN_ENDING = 'ending';

export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';

/** A fresh world: nothing collected, the door locked, the lamp dark, the boat still out at sea. */
export function createWorld(random) {
  const state = {
    random,
    screen: SCREEN_SCENE,
    mira: { x: 640, y: 668, facing: -1, walking: false, bob: 0 },
    target: null,
    pendingUse: null,
    hover: null,
    selectedItem: null,
    hasKey: false,
    hasOil: false,
    doorOpen: false,
    lampLit: false,
    lampOil: false,
    talked: 0,
    lampTime: 0,
    time: 0,
    message: null,
  };
  return state;
}

export function resetWorld(state) {
  const fresh = createWorld(state.random);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

/** The two inventory objects, in strip order, with the label each slot shows. */
export function inventoryOf(state) {
  return [
    { id: ITEM_KEY, label: 'Brass Key', held: state.hasKey },
    { id: ITEM_OIL, label: 'Oil Can', held: state.hasOil },
  ];
}

export function hotspotAt(state, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.rect.x && x <= spot.rect.x + spot.rect.width && y >= spot.rect.y && y <= spot.rect.y + spot.rect.height) {
      return spot;
    }
  }
  return null;
}

/** The keeper's chair: clicking him starts a chat, not a walk. */
export function keeperAt(x, y) {
  return x >= 150 && x <= 284 && y >= 380 && y <= FLOOR_Y;
}

export function walkTo(state, x, y) {
  state.target = { x: Math.max(60, Math.min(1220, x)), y: 668 };
  state.pendingUse = null;
}

/** Clicking a hotspot sends Mira to its stand point; the use itself fires when she arrives. */
export function useHotspot(state, spot) {
  state.target = { x: spot.stand.x, y: 668 };
  state.pendingUse = spot.id;
}

/** The lamp the door reveals once it stands open: the same hotspot, a new job. */
export function lampAt(x, y) {
  return x >= 1130 && x <= 1212 && y >= 330 && y <= 470;
}

/**
 * What happens when Mira arrives at the hotspot she was sent to. Returns the event name the
 * caller announces: 'took-key', 'took-oil', 'door-locked', 'door-open', 'lamp-needs-oil',
 * 'lamp-lit' or 'nothing'.
 */
export function arriveAt(state, spotId) {
  if (spotId === 'key') {
    if (state.hasKey) return 'nothing';
    state.hasKey = true;
    return 'took-key';
  }
  if (spotId === 'oil') {
    if (state.hasOil) return 'nothing';
    state.hasOil = true;
    return 'took-oil';
  }
  if (spotId === 'door') {
    if (state.doorOpen) {
      if (state.lampLit) return 'nothing';
      if (state.selectedItem === ITEM_OIL && state.hasOil) {
        state.lampLit = true;
        state.lampOil = true;
        state.screen = SCREEN_ENDING;
        return 'lamp-lit';
      }
      return 'lamp-needs-oil';
    }
    if (state.selectedItem === ITEM_KEY && state.hasKey) {
      state.doorOpen = true;
      state.selectedItem = null;
      return 'door-open';
    }
    return 'door-locked';
  }
  return 'nothing';
}

/** One fixed step of the walk: Mira moves toward her target and bobs while she walks. */
export function stepWorld(state, dt) {
  state.time += dt;
  if (state.lampLit) state.lampTime += dt;
  const mira = state.mira;
  if (state.target !== null) {
    const dx = state.target.x - mira.x;
    const step = 210 * dt;
    mira.facing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= step) {
      mira.x = state.target.x;
      mira.walking = false;
      state.target = null;
      if (state.pendingUse !== null) {
        const used = state.pendingUse;
        state.pendingUse = null;
        return arriveAt(state, used);
      }
    } else {
      mira.x += Math.sign(dx) * step;
      mira.walking = true;
      mira.bob += dt * 11;
    }
  } else {
    mira.walking = false;
  }
  return null;
}
